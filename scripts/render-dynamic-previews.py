"""Rebuild pose-specific static previews from reviewed generated source crops."""

import argparse
import hashlib
import json
from pathlib import Path
import runpy

import cv2
import numpy as np
from PIL import Image, ImageDraw

from raster_colour import linear, srgb

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "editorial" / "combinations"
PALETTE = runpy.run_path(str(ROOT / "scripts" / "render-layered-previews.py"))["COLOURS"]
OUTERS = {name.removesuffix("-tee"): colour for name, colour in PALETTE.items()} | {
    "charcoal": "#484848", "brown": "#65503e", "olive": "#4d5744", "grey": "#c9cbcd",
}
PAPER = (225, 222, 214)
SIZE = (600, 800)
TEXTURES = ("brown-waffle", "olive-ribbed", "grey-ribbed")
# Coordinates refer to the reviewed 1536x1024 sheets, before per-person framing.
SHEETS = {
    "a": [
        ("long", "smooth", "blue-jeans", [(270, 105), (130, 480), (440, 515)], [(270, 290)]),
        ("long", "smooth", "black-cargos", [(760, 105), (599, 410), (930, 491)], [(760, 290)]),
        ("short", "smooth", "black-cargos", [(1290, 105), (1100, 430), (1433, 428), (1308, 626)], [(1280, 350)]),
    ],
    "b": [
        ("short", "smooth", "blue-jeans", [(315, 120), (105, 405), (470, 250)], [(300, 330)]),
        ("layered", "smooth", "blue-jeans", [(775, 100), (570, 530), (900, 170)], [(620, 389), (760, 330)]),
        ("layered", "smooth", "black-cargos", [(1340, 122), (1050, 525), (1480, 430)], [(1120, 390), (1300, 330)]),
    ],
    "c": [
        ("long", "brown-waffle", "black-cargos", [(275, 110), (150, 120), (452, 515), (269, 42), (259, 729)], []),
        ("long", "olive-ribbed", "black-cargos", [(790, 115), (519, 492), (934, 423)], []),
        ("long", "grey-ribbed", "black-cargos", [(1280, 115), (1397, 135), (1109, 515)], []),
    ],
    "d": [
        ("long", "brown-waffle", "blue-jeans", [(315, 110), (200, 145), (451, 520)], []),
        ("long", "olive-ribbed", "blue-jeans", [(820, 120), (548, 490), (998, 319)], []),
        ("long", "grey-ribbed", "blue-jeans", [(1300, 115), (1147, 540), (1428, 235)], []),
    ],
    "e": [
        ("layered", "brown-waffle", "black-cargos", [(270, 100), (130, 120), (446, 533), (74, 208), (448, 423)], [(270, 330)]),
        ("layered", "olive-ribbed", "black-cargos", [(784, 100), (539, 529), (930, 434), (584, 419), (942, 380)], [(790, 320)]),
        ("layered", "grey-ribbed", "black-cargos", [(1297, 108), (1119, 593), (1485, 214), (1123, 470), (1440, 188)], [(1280, 330)]),
    ],
    "f": [
        ("layered", "brown-waffle", "blue-jeans", [(270, 110), (152, 140), (418, 540), (84, 230), (415, 450)], [(270, 330)]),
        ("layered", "olive-ribbed", "blue-jeans", [(790, 125), (535, 510), (958, 297), (571, 431), (941, 331)], [(790, 320)]),
        ("layered", "grey-ribbed", "blue-jeans", [(1308, 120), (1055, 540), (1439, 205), (1110, 424), (1432, 257)], [(1280, 330)]),
    ],
}


def key_for(mode, top, bottom):
    return f"{mode}--{top}--{bottom}"


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def person_components(rgb):
    hue, saturation, value = cv2.split(cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV))
    background = (hue >= 135) & (hue <= 175) & (saturation >= 100) & (value >= 175)
    _, labels, stats, centres = cv2.connectedComponentsWithStats(np.uint8(~background))
    largest = sorted(range(1, len(stats)), key=lambda n: stats[n, cv2.CC_STAT_AREA], reverse=True)[:3]
    if len(largest) != 3 or min(stats[n, cv2.CC_STAT_AREA] for n in largest) < 50000:
        raise RuntimeError("Expected three separated complete people, not panel-width clipping")
    return [(np.uint8(labels == n) * 255, stats[n]) for n in sorted(largest, key=lambda n: centres[n, 0])]


def prepare_sheet(path, specifications, destination):
    rgb = np.array(Image.open(path).convert("RGB"))
    if rgb.shape != (1024, 1536, 3):
        raise RuntimeError(f"Unexpected sheet size: {path.name}/{rgb.shape}")
    records = []
    for (person, stats), (mode, top, bottom, protected, positive) in zip(person_components(rgb), specifications):
        x, y, width, height, _ = map(int, stats)
        if x == 0 or y == 0 or x + width >= 1536 or y + height >= 1024:
            raise RuntimeError(f"Clipped source figure: {path.name}/{mode}/{top}")
        scale = min(552 / width, 752 / height)
        resized = (round(width * scale), round(height * scale))
        offset = ((600 - resized[0]) // 2, (800 - resized[1]) // 2)
        # Isolate the actual connected figure, not a third that may clip a moving foot.
        alpha = person[..., None] / 255
        isolated = np.uint8(np.round(rgb * alpha + np.array(PAPER) * (1 - alpha)))
        crop = Image.fromarray(isolated).crop((x, y, x + width, y + height))
        frame = Image.new("RGB", SIZE, PAPER)
        frame.paste(crop.resize(resized, Image.Resampling.LANCZOS), offset)
        silhouette = Image.new("L", SIZE)
        silhouette.paste(Image.fromarray(person).crop((x, y, x + width, y + height)).resize(
            resized, Image.Resampling.NEAREST), offset)
        key = key_for(mode, top, bottom)
        frame.save(destination / f"{key}.webp", lossless=True, method=5)
        silhouette.save(destination / f"{key}-person.png")

        def mapped(points):
            return [[round((px - x) * resized[0] / width + offset[0]),
                     round((py - y) * resized[1] / height + offset[1])] for px, py in points]

        records.append({"source": key, "mode": mode, "top": top, "bottom": bottom,
                        "protectedSamples": mapped(protected), "positiveSamples": mapped(positive)})
    return records


def fabric_mask(rgb, person, role):
    hue, saturation, value = cv2.split(cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV))
    if role == "outer":
        core = (hue >= 108) & (hue <= 130) & (saturation >= 155) & (value >= 18)
        core[490:] = False
        _, labels, stats, _ = cv2.connectedComponentsWithStats(np.uint8(core & person))
        if len(stats) < 2:
            raise RuntimeError("Missing cobalt outer garment")
        seed = np.uint8(labels == 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        neighbourhood = cv2.dilate(seed, np.ones((5, 5), np.uint8)) > 0
        mask = neighbourhood & (hue >= 100) & (hue <= 130) & (saturation > 25) & person
    else:
        core = (hue >= 35) & (hue <= 95) & (saturation >= 100) & (value > 25) & person
        core[520:] = False
        _, labels, stats, _ = cv2.connectedComponentsWithStats(np.uint8(core))
        retained = np.flatnonzero(stats[:, cv2.CC_STAT_AREA] >= 50)
        seed = np.uint8(np.isin(labels, retained[retained != 0]))
        neighbourhood = cv2.dilate(seed, np.ones((5, 5), np.uint8)) > 0
        mask = neighbourhood & (hue >= 35) & (hue <= 95) & (saturation > 25) & (value > 12) & person
    result = np.uint8(mask) * 255
    if np.count_nonzero(result) < (1200 if role == "inner" else 6000):
        raise RuntimeError(f"Incomplete {role} fabric mask")
    return result


def recolour(rgb, mask, colour):
    source = linear(rgb)
    luminance = source @ np.array([.2126, .7152, .0722])
    reference = np.median(luminance[mask > 0])
    if reference <= 0:
        raise RuntimeError("Invalid garment exposure")
    shading = (luminance / reference) ** .7
    target = np.array([int(colour[i:i + 2], 16) for i in (1, 3, 5)])
    base = linear(target) * .68
    replacement = base * shading[..., None] / (1 + base * (shading[..., None] - 1))
    result = rgb.copy()
    result[mask > 0] = srgb(replacement)[mask > 0]
    if not np.array_equal(result[mask == 0], rgb[mask == 0]):
        raise RuntimeError("Recolouring escaped the garment")
    return result


def render(args):
    destination = args.output
    manifest_path = destination / "manifest.json"
    previous = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.exists() else {}
    sources = destination / "sources"
    for folder in (sources, *(destination / mode for mode in ("long", "short", "layered"))):
        folder.mkdir(parents=True, exist_ok=True)
    if args.sheets:
        records = []
        for sheet, specifications in SHEETS.items():
            records.extend(prepare_sheet(args.sheets / f"{sheet}.png", specifications, sources))
        (sources / "dynamic-sources.json").write_text(json.dumps({
            "sheets": {name: digest(args.sheets / f"{name}.png") for name in SHEETS},
            "records": records,
        }, indent=2) + "\n", encoding="utf-8")
    prepared = json.loads((sources / "dynamic-sources.json").read_text(encoding="utf-8"))
    outputs, checks, review = [], [], []
    alpha = None

    def save(rgb, path):
        if alpha is None:
            raise RuntimeError("Missing subject alpha")
        image = Image.fromarray(rgb).convert("RGBA")
        image.putalpha(alpha)
        file = destination / f"{path}.webp"
        image.save(file, quality=94, method=5)
        outputs.append({"path": f"{path}.webp", "sha256": digest(file), "source": key})
        return image

    for record in prepared["records"]:
        key, mode, top, bottom = (record[k] for k in ("source", "mode", "top", "bottom"))
        rgb = np.array(Image.open(sources / f"{key}.webp").convert("RGB"))
        person = np.array(Image.open(sources / f"{key}-person.png")) > 0
        alpha = Image.fromarray(np.uint8(person) * 255)
        roles = (["inner", "outer"] if top == "smooth" else ["outer"]) if mode == "layered" else (
            ["cloth"] if top == "smooth" else [])
        masks = {role: fabric_mask(rgb, person, role) for role in roles}
        if len(masks) == 2 and np.any((masks["inner"] > 0) & (masks["outer"] > 0)):
            raise RuntimeError(f"Overlapping inner and outer: {key}")
        for x, y in record["protectedSamples"]:
            if not person[y, x] or alpha.getpixel((x, y)) != 255 or any(mask[y, x] for mask in masks.values()):
                raise RuntimeError(f"Protected skin/hand sample failed: {key}/{x},{y}")
        if len(record["positiveSamples"]) != len(masks):
            raise RuntimeError(f"Missing authored positive samples: {key}")
        for (x, y), mask in zip(record["positiveSamples"], masks.values()):
            if not mask[y, x]:
                raise RuntimeError(f"Missing positive fabric sample: {key}/{x},{y}")
        for role, mask in masks.items():
            Image.fromarray(mask).save(sources / f"{key}-{role}.png")
        marked = rgb.copy()
        for role, mask in masks.items():
            marked[mask > 0] = (230, 160, 30) if role == "inner" else (160, 70, 180)
        review.append((f"MASK {key}", Image.fromarray(marked)))
        variant_palette = PALETTE if top == "smooth" and mode != "short" else (
            OUTERS if mode == "short" else {top: None})
        for name, colour in variant_palette.items():
            base = recolour(rgb, masks["inner" if mode == "layered" else "cloth"], colour) if colour else rgb
            for outer, outer_colour in (OUTERS.items() if mode == "layered" else [(None, None)]):
                result = recolour(base, masks["outer"], outer_colour) if outer_colour else base
                stem = f"{mode}/{name}--{bottom}" + (f"--{outer}" if outer else "")
                image = save(result, stem)
                if (mode == "layered" and outer in ("charcoal", "white") and name in ("red-tee", *TEXTURES)) or (
                    mode != "layered" and name in ("white-tee", *TEXTURES)):
                    review.append((stem, image))
        checks.append(record | {"image": f"sources/{key}.webp", "personMask": f"sources/{key}-person.png",
                                "clothMasks": [f"sources/{key}-{role}.png" for role in roles],
                                "outsideClothUnchanged": True, "masksDisjoint": True,
                                "alphaOutsidePersonZero": True})
    if len(outputs) != 160 or len(checks) != 18:
        raise RuntimeError(f"Incomplete generation: {len(outputs)} outputs/{len(checks)} sources")
    generated_sources = {record["source"] for record in checks}
    retained_outputs = [record for record in previous.get("outputs", [])
                        if record["path"].split("/")[0] not in ("long", "short", "layered")]
    retained_checks = [record for record in previous.get("maskChecks", [])
                       if record["source"] not in generated_sources]
    manifest = previous | {
        "edition": "dynamic-poses-separated-stage-2026-12-17",
        "method": "Six generated sheets,18 pose-specific sources. Connected-person framing, source-specific chroma keys and separate cloth masks; local linear-light recolouring. No runtime generation.",
        "casting": "Prompted as fictional adult Indian male models with natural dusky/brown skin. No skin recolouring, personal likeness or fit claim.",
        "ownership": "Ten owned garments, sixteen base pairs. The separately owned charcoal-half-sleeve does not migrate historical short/outer reference identities. Footwear is not inventory.",
        "outputSize": list(SIZE), "outputs": outputs + retained_outputs, "maskChecks": checks + retained_checks,
        "sourceSheetSha256": prepared["sheets"],
        "alpha": "Exact source-specific person silhouette; protected hands, hair and skin remain opaque. Background, shadow and display lighting are separate browser layers.",
    }
    (destination / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    if destination.resolve() == PUBLIC.resolve():
        runpy.run_path(str(ROOT / "scripts" / "refine-garment-previews.py"))["refine"](destination)
    contact = Image.new("RGB", (6 * 200, ((len(review) + 5) // 6) * 286), PAPER)
    draw = ImageDraw.Draw(contact)
    for index, (label, image) in enumerate(review):
        x, y = index % 6 * 200, index // 6 * 286
        thumbnail = image.resize((200, 267))
        contact.paste(thumbnail, (x, y), thumbnail.getchannel("A") if thumbnail.mode == "RGBA" else None)
        draw.text((x + 2, y + 269), label, fill="black", font_size=8)
    review_path = ROOT / ".local" / "dynamic-pose-review.jpg"
    contact.save(review_path, quality=94)
    print(json.dumps({"outputs": len(outputs), "sources": len(checks), "review": str(review_path)}))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sheets", type=Path, help="Initial six reviewed PNG sheets a through f")
    parser.add_argument("--output", type=Path, default=PUBLIC)
    render(parser.parse_args())
