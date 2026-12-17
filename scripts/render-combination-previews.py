"""Render explicit single/two-top studies from generated, public-safe sources."""

import argparse
import hashlib
import json
import runpy
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "editorial"
legacy = runpy.run_path(str(ROOT / "scripts" / "render-layered-previews.py"))
recolour, compose, polygon = (legacy[name] for name in ("recolour", "compose", "polygon"))
COLOURS = legacy["COLOURS"]
TEXTURES = legacy["TEXTURES"]
OUTERS = {name.removesuffix("-tee"): colour for name, colour in COLOURS.items()} | {
    "brown": "#65503e", "olive": "#4d5744", "grey": "#c9cbcd",
}
# Traces use the reviewed 340px-wide contact crops, starting at source y=100.
OUTLINES = {
    ("brown-waffle", "black-cargos"): [(145, 35), (97, 63), (59, 140), (108, 157), (113, 257), (235, 257), (225, 161), (263, 154), (242, 81), (226, 57), (197, 38), (191, 48), (180, 53), (165, 51), (153, 46)],
    ("olive-ribbed", "black-cargos"): [(126, 37), (85, 59), (50, 151), (96, 163), (100, 250), (238, 248), (226, 154), (277, 124), (242, 53), (184, 29), (180, 40), (168, 50), (146, 52)],
    ("grey-ribbed", "black-cargos"): [(124, 37), (97, 53), (80, 75), (63, 155), (111, 168), (108, 262), (231, 262), (225, 156), (266, 134), (238, 63), (206, 40), (175, 27), (171, 40), (151, 52), (134, 47)],
    ("brown-waffle", "blue-jeans"): [(146, 53), (124, 60), (110, 76), (91, 163), (118, 173), (107, 253), (200, 255), (216, 156), (267, 143), (244, 75), (219, 50), (193, 38), (181, 50), (165, 56)],
    ("olive-ribbed", "blue-jeans"): [(141, 49), (114, 62), (92, 84), (69, 158), (111, 169), (104, 256), (219, 257), (226, 155), (277, 134), (249, 76), (226, 56), (188, 39), (183, 48), (165, 56), (151, 54)],
    ("grey-ribbed", "blue-jeans"): [(124, 52), (97, 67), (80, 103), (66, 164), (113, 175), (99, 255), (231, 255), (230, 152), (270, 133), (241, 74), (214, 54), (173, 41), (167, 49), (149, 57), (134, 53)],
}


def outer_mask(rgb, name, bottom):
    outline = [(round(x * 512 / 340), 100 + round(y * 512 / 340)) for x, y in OUTLINES[name, bottom]]
    region = polygon(rgb.shape, outline) > 0
    hue, saturation, value = cv2.split(cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV))
    cloth = (saturation < 60) & (value < 170) & (value > 8)
    skin = (hue < 28) & (saturation > 40)
    olive = (hue > 30) & (hue < 95) & (saturation > 25)
    mask = np.uint8(region & cloth & ~skin & ~olive) * 255
    if np.count_nonzero(mask) < 20000:
        raise RuntimeError(f"Incomplete outer mask: {name}/{bottom}")
    return mask


def single_mask(rgb):
    hue, saturation, value = cv2.split(cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV))
    region = (hue > 92) & (hue < 136) & (saturation > 100) & (value > 25)
    region[:130] = False
    region[580:] = False
    count, labels, stats, _ = cv2.connectedComponentsWithStats(np.uint8(region))
    if count < 2:
        raise RuntimeError("Missing blue single-top cloth")
    largest = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
    mask = np.uint8(labels == largest) * 255
    if np.count_nonzero(mask) < 30000:
        raise RuntimeError("Incomplete single-top cloth")
    return mask


def main(args):
    destination = PUBLIC / "combinations"
    manifest_path = destination / "manifest.json"
    if manifest_path.exists() and json.loads(manifest_path.read_text(encoding="utf-8")).get("edition", "").startswith("dynamic-poses"):
        raise RuntimeError("Historical renderer cannot replace dynamic poses; use render-dynamic-previews.py")
    for sub in ("long", "short", "layered", "sources"):
        (destination / sub).mkdir(parents=True, exist_ok=True)
    records, checks, review = [], [], []

    def save(image, stem):
        path = destination / f"{stem}.webp"
        image.save(path, quality=94, method=5)
        records.append({"path": f"{stem}.webp", "sha256": hashlib.sha256(path.read_bytes()).hexdigest()})

    for bottom, source, textured in [
        ("black-cargos", args.cargo, args.textured_cargo),
        ("blue-jeans", args.denim, args.textured_denim),
    ]:
        sheet = Image.open(source).convert("RGB")
        textured_sheet = Image.open(textured).convert("RGB")
        if sheet.size != (1536, 1024) or textured_sheet.size != (1536, 1024):
            raise RuntimeError("Expected 1536 by 1024 generated sheets")
        for index, mode in enumerate(("long", "short")):
            rgb = np.array(sheet.crop((index * 768, 0, (index + 1) * 768, 1024)))
            mask = single_mask(rgb)
            source_key = f"{mode}--{bottom}"
            Image.fromarray(rgb).save(destination / "sources" / f"{source_key}.webp", lossless=True, method=5)
            Image.fromarray(mask).save(destination / "sources" / f"{source_key}-cloth.png")
            palette = COLOURS if mode == "long" else OUTERS
            for name, colour in palette.items():
                result = recolour(rgb, mask, colour)
                if not np.array_equal(result[mask == 0], rgb[mask == 0]):
                    raise RuntimeError("Recolouring escaped the single-top cloth")
                image = compose(result, None)
                save(image, f"{mode}/{name}--{bottom}")
                if name in ("white-tee", "sand-tee", "red"):
                    review.append((f"{mode}/{name}/{bottom}", image))
                if mode == "short" and bottom == "black-cargos" and name == "charcoal":
                    ImageOps.fit(Image.fromarray(result), (341, 512), centering=(.5, .15)).save(
                        PUBLIC / "reference-short-tee.webp", quality=94, method=5)
            marked = rgb.copy()
            marked[mask > 0] = (230, 55, 170)
            review.append((f"MASK {source_key}", compose(marked, None)))
            checks.append({"source": source_key, "clothPixels": int(np.count_nonzero(mask)), "outsideClothUnchanged": True})
        for index, name in enumerate(TEXTURES):
            rgb = np.array(textured_sheet.crop((index * 512, 0, (index + 1) * 512, 1024)))
            image = compose(rgb, None)
            save(image, f"long/{name}--{bottom}")
            review.append((f"long/{name}/{bottom}", image))

        for name in ["smooth", *TEXTURES]:
            key = f"{name}--{bottom}"
            rgb = np.array(Image.open(PUBLIC / "layered" / f"{key}.webp").convert("RGB"))
            person_path = PUBLIC / "layered" / f"{key}-person.png"
            person = np.array(Image.open(person_path)) if person_path.exists() else None
            inner = np.array(Image.open(PUBLIC / "layered" / f"{key}-inner.png")) if name == "smooth" else None
            outer = np.array(Image.open(PUBLIC / "layered" / f"{key}-outer.png")) if name == "smooth" else outer_mask(rgb, name, bottom)
            if inner is not None and np.any((inner > 0) & (outer > 0)):
                raise RuntimeError("Inner and outer masks overlap")
            Image.fromarray(outer).save(destination / "sources" / f"{key}-outer.png")
            for top, inner_colour in (COLOURS.items() if name == "smooth" else [(name, None)]):
                base = recolour(rgb, inner, inner_colour) if inner_colour else rgb
                for colour, hex_value in OUTERS.items():
                    result = recolour(base, outer, hex_value) if colour != "charcoal" else base
                    if not np.array_equal(result[outer == 0], base[outer == 0]):
                        raise RuntimeError("Outer colour changed inner, skin or background")
                    image = compose(result, person)
                    save(image, f"layered/{top}--{bottom}--{colour}")
                    if colour == "white" and (name != "smooth" or top == "red-tee"):
                        review.append((f"layered/{top}/white/{bottom}", image))
            marked = rgb.copy()
            marked[outer > 0] = (230, 55, 170)
            review.append((f"OUTER MASK {key}", compose(marked, person)))
            checks.append({"source": key, "outerPixels": int(np.count_nonzero(outer)),
                           "masksDisjoint": True, "outsideOuterUnchanged": True})
    if len(records) != 160:
        raise RuntimeError(f"Expected 160 outputs, got {len(records)}")
    manifest = {
        "method": "Four new generated sheets supply single-top silhouettes and native waffle/ribbed singles. Eight historical layered crops supply two-top studies. Local linear-light cloth-only recolouring; no runtime generation.",
        "casting": {"newSingles": "Prompted as fictional adult Indian male models with dusky medium-deep brown skin; no skin recolouring.",
                    "historicalLayers": "Predate that casting direction; not relabelled as compliant."},
        "ownership": "10 owned garments, 16 owned single-top pairings. Short-sleeve garment/colours and footwear are styling trials, not additional owned inventory.",
        "outputSize": [600, 800], "outputs": records, "maskChecks": checks,
        "sourceSheetSha256": {name: hashlib.sha256(path.read_bytes()).hexdigest() for name, path in vars(args).items()},
    }
    (destination / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    contact = Image.new("RGB", (6 * 200, ((len(review) + 5) // 6) * 290), (225, 222, 214))
    draw = ImageDraw.Draw(contact)
    for index, (label, image) in enumerate(review):
        x, y = index % 6 * 200, index // 6 * 290
        contact.paste(image.resize((200, 267)), (x, y))
        draw.text((x + 2, y + 269), label, fill="black", font_size=8)
    path = ROOT / ".local" / "combination-review.jpg"
    contact.save(path, quality=92)
    print(f"Rendered {len(records)} explicit combinations. Review: {path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    for option in ("cargo", "denim", "textured-cargo", "textured-denim"):
        parser.add_argument(f"--{option}", type=Path, required=True)
    main(parser.parse_args())
