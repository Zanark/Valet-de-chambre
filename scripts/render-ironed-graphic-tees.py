"""Fresh ironed garment-only products with deterministic supplied print transfer."""
from hashlib import sha256
import json
from pathlib import Path
import shutil

import numpy as np
from PIL import Image, ImageOps, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
PRIVATE = ROOT / ".local" / "garment-onboarding" / "graphic-tees"
STAGE = PRIVATE / "ironed-v2"
PUBLIC = ROOT / "public" / "editorial" / "garments" / "ironed-graphic-v2"
IDS = [
    "berserk-red-graphic-tee", "chainsaw-white-graphic-tee",
    "berserk-monochrome-graphic-tee", "green-red-lineart-graphic-tee",
    "van-gogh-skull-graphic-tee",
]
# Native crop rectangles include only print-bearing fabric. No ink is generated.
ART = {
    IDS[0]: [
        ("bd7f07", [86, 350, 299, 502], 0, 318, 292, "dark"),
        ("8b2a45", [165, 245, 469, 716], 0, 315, 247, "dark"),
    ],
    IDS[1]: [
        ("c27824", [268, 326, 364, 452], 0, 94, 280, "light"),
        ("dc29b5", [58, 224, 329, 610], 0, 306, 238, "light"),
    ],
    IDS[2]: [
        ("3bd4c4", [342, 602, 505, 719], 90, 105, 285, "dark"),
        ("4384ba", [225, 345, 535, 828], 0, 300, 242, "dark"),
    ],
    IDS[3]: [
        ("f29b5c", [160, 249, 191, 269], 0, 62, 294, "green"),
        ("ab601f", [244, 170, 419, 479], 0, 284, 230, "dark"),
    ],
}


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def immutable_write(image, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    candidate = STAGE / path.name
    image.save(candidate, "WEBP", lossless=True, quality=100, method=1, exact=True)
    if path.exists() and digest(path) != digest(candidate):
        raise ValueError(f"Immutable output collision; use a new edition: {path}")
    if not path.exists():
        shutil.copyfile(candidate, path)
    return {"path": path.relative_to(ROOT / "public").as_posix(), "sha256": digest(path),
            "width": image.width, "height": image.height}


def extract_art(source, crop, rotation, mode):
    image = source.convert("RGB").crop(crop).rotate(rotation, expand=True)
    pixels = np.asarray(image)
    maximum = pixels.max(axis=2).astype(int)
    minimum = pixels.min(axis=2).astype(int)
    if mode == "light":
        ink = minimum < 220
    elif mode == "green":
        ink = ((pixels[..., 1].astype(int) > pixels[..., 0].astype(int) + 8) & (maximum > 75)) | (maximum > 115)
    else:
        ink = (maximum > 115) | ((maximum - minimum > 28) & (maximum > 65))
    if crop == [165, 245, 469, 716]:
        border = np.zeros(ink.shape, dtype=bool)
        border[:150, 265:] = True
        border[:65, 245:] = True
        ink[border & (minimum > 220) & (maximum - minimum < 15)] = False
    result = image.convert("RGBA")
    # Binary alpha keeps every retained source ink RGB unchanged; no text repairs.
    result.putalpha(Image.fromarray((ink * 255).astype(np.uint8)))
    return result


def prepare():
    STAGE.mkdir(parents=True, exist_ok=True)
    (STAGE / "artwork").mkdir(exist_ok=True)
    records, private_sources = [], []
    bases = {}
    base_records = {}
    for color in ("black", "white"):
        path = STAGE / f"blank-{color}-front-back.png"
        image = Image.open(path).convert("RGB")
        if image.size != (1536, 1024):
            raise ValueError("Expected the reviewed native blank photographic diptych.")
        bases[color] = [image.crop((0, 0, 768, 1024)), image.crop((768, 0, 1536, 1024))]
        target = PUBLIC / f"blank-{color}-front-back.png"
        target.parent.mkdir(parents=True, exist_ok=True)
        if target.exists() and digest(target) != digest(path):
            raise ValueError("Immutable generated-master collision.")
        if not target.exists():
            shutil.copyfile(path, target)
        base_records[color] = {"path": target.relative_to(ROOT / "public").as_posix(),
                              "sha256": digest(target), "width": 1536, "height": 1024,
                              "method": "New text-to-image garment-only ironed photographic blank; no private photo upload."}
    for identifier, specs in ART.items():
        color = "white" if identifier == IDS[1] else "black"
        side_images, fragments = [], []
        for index, (token, crop, rotation, width, top, mode) in enumerate(specs):
            side = ("front", "back")[index]
            path = PRIVATE / f"copilot-image-{token}.png"
            with Image.open(path) as source:
                native = extract_art(source, crop, rotation, mode)
            correction = "-ink-v3" if identifier == IDS[3] and side == "front" else ""
            native_path = STAGE / "artwork" / f"{identifier}-{side}{correction}.png"
            native.save(native_path)
            resized = native.resize((width, round(native.height * width / native.width)), Image.Resampling.LANCZOS)
            composed = bases[color][index].convert("RGBA")
            center = 390 if index == 0 else 383
            left = center - resized.width // 2
            composed.alpha_composite(resized, (left, top))
            fragments.append({"side": side, "sourceSHA256": digest(path), "crop": crop,
                              "rotationCounterclockwise": rotation, "nativeFragmentSHA256": digest(native_path),
                              "placement": [left, top, resized.width, resized.height],
                              "horizontalCenter": center,
                              "method": "Deterministic source RGB transfer with binary ink alpha; proportional resize only. No generated print or lettering."})
            private_sources.append({"id": identifier, "side": side, "privateSource": str(path.resolve()),
                                    "printablePNG": str(native_path.resolve()), **fragments[-1]})
            if identifier == IDS[0]:
                source = PRIVATE / "copilot-image-bd7f07.png"
                with Image.open(source) as photograph:
                    sleeve = extract_art(photograph, [382, 357, 450, 480], 0, "dark")
                pixels = np.asarray(sleeve).copy()
                red, green, blue = (pixels[..., channel].astype(float) for channel in range(3))
                pixels[..., 3] = np.where((red > green * 1.3) & (red > blue * 1.3), pixels[..., 3], 0)
                sleeve = Image.fromarray(pixels)
                sleeve_path = STAGE / "artwork" / f"{identifier}-{side}-sleeve.png"
                sleeve.save(sleeve_path)
                sleeve = sleeve.resize((47, 85), Image.Resampling.LANCZOS)
                position = (645, 400) if index == 0 else (85, 400)
                composed.alpha_composite(sleeve, position)
                fragments.append({"side": side, "part": "sleeve", "sourceSHA256": digest(source),
                                  "crop": [382, 357, 450, 480], "nativeFragmentSHA256": digest(sleeve_path),
                                  "placement": [*position, 47, 85]})
                private_sources.append({"id": identifier, "side": side, "part": "sleeve",
                                        "printablePNG": str(sleeve_path.resolve()), **fragments[-1]})
            side_images.append(composed.convert("RGB"))
        # Crop only blank photographic margins, never sleeve/collar/hem, then contain.
        combined = Image.new("RGB", (600, 800), "#f4f4f3")
        for image, y in zip(side_images, [0, 400]):
            clipped = image.crop((0, 120 if color == "black" else 85, 768, 940))
            panel = ImageOps.contain(clipped, (576, 382), Image.Resampling.LANCZOS)
            combined.paste(panel, ((600 - panel.width) // 2, y + (400 - panel.height) // 2))
        correction = "-ink-v3" if identifier == IDS[3] else ""
        editions = {"product": immutable_write(combined, PUBLIC / f"{identifier}-both{correction}.webp"),
                    "front": immutable_write(side_images[0], PUBLIC / f"{identifier}-front{correction}.webp"),
                    "back": immutable_write(side_images[1], PUBLIC / f"{identifier}-back.webp")}
        records.append({"id": identifier, "revision": "ironed-graphic-v3-restored-neutral-ink" if correction else "ironed-graphic-v2", "layout": "front-above-back",
                        "generatedBlank": base_records[color], "printFragments": fragments, "editions": editions,
                        "limits": "Fresh ironed photographic construction is approximate. Retained ink RGB is not redrawn or recoloured; proportional resampling and binary alpha extraction are not a pixel-identical reconstruction of the complete original print. Original source print creases, perspective, low resolution and edge clipping cannot be recovered. No claimed exact sizing or fabric fibre. No white outline."})
    fixed_source = STAGE / "van-gogh-owner-approved-6803ca.png"
    fixed = Image.open(fixed_source).convert("RGB")
    if fixed.size != (1536, 1024):
        raise ValueError("Expected exact owner-approved Van Gogh diptych.")
    target = PUBLIC / "van-gogh-owner-approved-6803ca.png"
    if target.exists() and digest(target) != digest(fixed_source):
        raise ValueError("Immutable owner-approved master collision.")
    if not target.exists():
        shutil.copyfile(fixed_source, target)
    vg_sides = [fixed.crop((0, 0, 768, 1024)), fixed.crop((768, 0, 1536, 1024))]
    vg_editions = {
        "product": {"path": target.relative_to(ROOT / "public").as_posix(), "sha256": digest(target),
                    "width": 1536, "height": 1024},
        "front": immutable_write(vg_sides[0], PUBLIC / f"{IDS[4]}-front.webp"),
        "back": immutable_write(vg_sides[1], PUBLIC / f"{IDS[4]}-back.webp"),
    }
    # Native crop for the separate model worker; never repaint the owner-approved text.
    vg_front_art = extract_art(fixed, [300, 299, 480, 402], 0, "dark")
    vg_front_path = STAGE / "artwork" / f"{IDS[4]}-front.png"
    vg_front_art.save(vg_front_path)
    private_sources.append({"id": IDS[4], "side": "front", "privateSource": str(fixed_source.resolve()),
                            "printablePNG": str(vg_front_path.resolve()), "sourceSHA256": digest(fixed_source),
                            "crop": [300, 299, 480, 402],
                            "method": "Exact approved master crop / binary ink alpha for separate local model transfer; product remains unchanged approved master."})
    records.append({"id": IDS[4], "revision": "owner-fixed-6803ca-v3", "layout": "front-left-back-right",
                    "editions": vg_editions, "fixedPhotograph": True,
                    "sourceSHA256": digest(fixed_source), "sideCrops": [[0, 0, 768, 1024], [768, 0, 1536, 1024]],
                    "limits": "Exact owner-approved supplied diptych retained byte-for-byte. Front/back editions are lossless native half crops only, no resize, generation, redraw, text repair, colour change or outline. This is approved artwork, not proof of actual garment photography, fibre or fit."})
    manifest = {"schemaVersion": 1, "garmentIds": IDS, "garments": records, "blankSources": base_records,
                "scope": "Five product references only. No outfit/rating/group/key change; no model template or editorial. Style activity image is a separate parent-owned asset."}
    (ROOT / "src" / "graphic-tees-ironed-products.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    (STAGE / "artwork-manifest.json").write_text(json.dumps(private_sources, indent=2) + "\n", encoding="utf-8")
    (STAGE / "receipt.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    sheet = Image.new("RGB", (1500, 850), "#f4f4f3")
    for index, record in enumerate(records):
        for row, side in enumerate(("front", "back")):
            path = ROOT / "public" / record["editions"][side]["path"]
            image = ImageOps.contain(Image.open(path), (300, 400))
            sheet.paste(image, (index * 300 + (300 - image.width) // 2, row * 425 + 25))
            ImageDraw.Draw(sheet).text((index * 300 + 4, row * 425 + 3), f"{record['id']} / {side}", fill="black")
    sheet.save(STAGE / "side-review.jpg")
    print("Rendered four new unoutlined ironed source-art products plus exact approved Van Gogh master/crops.")


if __name__ == "__main__":
    prepare()
