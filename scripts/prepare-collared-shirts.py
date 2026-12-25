"""Extract only owned-shirt pixels from the owner's local photographs; no upload."""

import argparse
from hashlib import sha256
import importlib.util
import json
from pathlib import Path

import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
PRIVATE = ROOT / ".local" / "garment-onboarding" / "collared-shirts"
PRODUCTS = ROOT / "public" / "editorial" / "garments"
SOURCES = {
    "black-white-checked-collared-shirt": {
        "file": "copilot-image-018e21.png",
        "polygon": [(578, 90), (622, 84), (625, 101), (660, 106), (718, 122), (748, 144),
                    (758, 169), (1000, 208), (1047, 194), (1070, 180), (1092, 187),
                    (1095, 218), (1083, 255), (1050, 256), (1027, 269), (811, 286),
                    (818, 330), (848, 578), (866, 659), (841, 683), (676, 716),
                    (560, 717), (413, 692), (421, 610), (431, 411), (432, 326),
                    (396, 306), (334, 355), (259, 387), (247, 407), (250, 450),
                    (270, 485), (318, 526), (335, 548), (304, 567), (246, 580),
                    (229, 556), (236, 534), (217, 490), (207, 444), (209, 397),
                    (218, 365), (238, 340), (343, 256), (405, 205), (451, 178),
                    (471, 156), (515, 141), (551, 118), (570, 104)],
        "neck_hole": [(589, 90), (622, 88), (625, 133), (604, 133), (593, 114)],
        "limits": "Actual photographed black/white checks, spread collar and full button-through front retained. Sleeves remain in the owner's laid-out positions; no studio geometry reconstruction. Fine background fringe and photographic wrinkles are not garment construction.",
    },
    "washed-blue-snap-collared-shirt": {
        "file": "copilot-image-a53ee9.png",
        "polygon": [(574, 17), (599, 21), (615, 18), (625, 23), (650, 0),
                    (658, 0), (658, 41), (710, 64), (785, 86), (817, 96),
                    (834, 133), (937, 241), (1064, 334), (1094, 354), (1123, 354),
                    (1149, 369), (1146, 391), (1129, 405), (1145, 437), (1132, 459),
                    (1107, 474), (1085, 471), (1065, 456), (1039, 445), (1041, 420),
                    (1017, 394), (990, 380), (891, 320), (850, 282), (831, 223),
                    (845, 348), (881, 566), (913, 659), (894, 686), (790, 717),
                    (626, 719), (478, 709), (405, 697), (383, 669), (395, 619),
                    (410, 399), (425, 262), (402, 250), (385, 276), (352, 316),
                    (345, 335), (338, 353), (330, 373), (300, 390), (287, 378),
                    (280, 344), (286, 316), (276, 302), (274, 282), (286, 269),
                    (306, 265), (312, 217), (335, 177), (345, 167), (416, 145),
                    (448, 125), (485, 113), (525, 78), (564, 45), (567, 23)],
        "neck_hole": [],
        "limits": "Actual washed-blue cotton appearance, orange stitching, two flap pockets and open full-length press-stud front retained; visible stud halves are not ordinary buttons. Small plastic-hanger areas within the neckline are locally inpainted from neighboring photograph pixels, not recovered actual fabric. The supplied overview clips the rear collar tip and lowest hem edge: extraction cannot recover unseen fabric. Rolled cuffs and open placket are photographic presentation, not additional supported outfit variants.",
    },
}


def extract(source, spec):
    photo = source.convert("RGB").rotate(90, expand=True)
    if photo.size != (1280, 720):
        raise ValueError("Expected the reviewed 720x1280 supplied photograph.")
    mask = Image.new("L", photo.size)
    draw = ImageDraw.Draw(mask)
    draw.polygon(spec["polygon"], fill=255)
    if spec["neck_hole"]:
        draw.polygon(spec["neck_hole"], fill=0)
    pixels = np.asarray(photo)
    # Remove only the vivid plastic hanger visible inside the neck region.
    neck = np.zeros((720, 1280), dtype=bool)
    neck[:180, 555:685] = True
    red, green, blue = (pixels[:, :, index].astype(int) for index in range(3))
    plastic = neck & (((green > red * 1.25) & (green > blue * 1.25) & (green > 95))
                      | ((red > 150) & (green > 130) & (blue < 105)))
    alpha = np.asarray(mask).copy()
    if spec["neck_hole"]:
        alpha[plastic] = 0
    else:
        repair = cv2.dilate(plastic.astype(np.uint8) * 255, np.ones((3, 3), np.uint8))
        repair[144:160, 619:651] = 255
        repaired = cv2.inpaint(pixels, repair, 5, cv2.INPAINT_TELEA)
        photo = Image.fromarray(repaired)
    mask = Image.fromarray(alpha).filter(ImageFilter.MinFilter(3))
    components, labels, stats, _ = cv2.connectedComponentsWithStats(
        (np.asarray(mask) > 0).astype(np.uint8), connectivity=8)
    if components > 1:
        largest = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
        mask = Image.fromarray(np.where(labels == largest, np.asarray(mask), 0).astype(np.uint8))
    bounds = mask.getbbox()
    if bounds is None:
        raise ValueError("Empty garment extraction.")
    garment = photo.convert("RGBA")
    garment.putalpha(mask)
    garment = garment.crop(bounds)
    garment.thumbnail((536, 716), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (600, 800))
    canvas.alpha_composite(garment, ((600 - garment.width) // 2, (800 - garment.height) // 2))
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=PRIVATE)
    args = parser.parse_args()
    PRIVATE.mkdir(parents=True, exist_ok=True)
    module_spec = importlib.util.spec_from_file_location("outlines", ROOT / "scripts" / "render-garment-outlines.py")
    module = importlib.util.module_from_spec(module_spec)
    module_spec.loader.exec_module(module)
    entries = []
    for identifier, spec in SOURCES.items():
        path = args.source / spec["file"]
        with Image.open(path) as source:
            transparent = extract(source, spec)
        opaque = Image.new("RGB", transparent.size, "#efeeeb")
        opaque.paste(transparent, mask=transparent.getchannel("A"))
        editions = {"opaque": opaque, "transparent": transparent,
                    "outlined": module.outlined_product(transparent)}
        record = {"id": identifier, "method": "privacy-safe supplied-photo raster extraction",
                  "revision": "collared-photo-extraction-v3", "width": 600, "height": 800,
                  "limits": spec["limits"], "editions": {}}
        for name, image in editions.items():
            directory = PRODUCTS if name == "opaque" else PRODUCTS / name
            directory.mkdir(parents=True, exist_ok=True)
            output = directory / f"{identifier}.webp"
            image.save(output, "WEBP", lossless=True, quality=100, method=6, exact=True)
            record["editions"][name] = {
                "path": output.relative_to(ROOT / "public").as_posix(),
                "sha256": sha256(output.read_bytes()).hexdigest(),
            }
        entries.append(record)
    public = {"schemaVersion": 1, "garments": entries,
              "limits": "Garment-only local photographic derivatives, not new generated studio photographs. No person, room, hanger or original EXIF is published. Exact unseen fabric, sizing, drape and worn fit are not reconstructed."}
    (ROOT / "src" / "collared-shirts-products.json").write_text(json.dumps(public, indent=2) + "\n", encoding="utf-8")
    private = {**public, "sources": [
        {"file": spec["file"], "sha256": sha256((args.source / spec["file"]).read_bytes()).hexdigest()}
        for spec in SOURCES.values()
    ]}
    (PRIVATE / "asset-receipt.json").write_text(json.dumps(private, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(entries, indent=2))


if __name__ == "__main__":
    main()
