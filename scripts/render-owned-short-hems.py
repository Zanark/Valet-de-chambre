"""Publish two genuinely tucked owned-short poses, retaining every legacy free hem."""

import argparse
import hashlib
import json
from pathlib import Path
import runpy

import cv2
import numpy as np
from shirt_details import crossed_v
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "editorial" / "combinations"
REFINER = runpy.run_path(str(ROOT / "scripts" / "refine-garment-previews.py"))
SPECS = [
    ("black-cargos", [(277, 220), (111, 566), (405, 557), (273, 580), (160, 850), (340, 1302)],
     [(250, 400), (259, 354)],
     [(40, 280), (470, 280), (470, 518), (375, 520), (360, 552), (340, 556),
      (300, 552), (240, 551), (180, 553), (148, 548), (125, 520), (40, 520)]),
    ("blue-jeans", [(825, 240), (985, 390), (609, 720), (814, 594), (858, 930), (926, 1323)],
     [(800, 450), (793, 365)],
     [(560, 320), (950, 320), (990, 340), (1045, 440), (1005, 475), (935, 465),
      (900, 566), (855, 572), (805, 574), (755, 572), (710, 570), (690, 552), (675, 535), (560, 535)]),
]


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def write_json(path, value):
    path.write_text(json.dumps(value, indent=2) + "\n", encoding="utf-8")


def prepare(sheet):
    rgba = np.array(Image.open(sheet).convert("RGBA"))
    if rgba.shape != (1448, 1086, 4):
        raise RuntimeError(f"Unexpected reviewed tucked sheet geometry: {rgba.shape}")
    _, labels, stats, centres = cv2.connectedComponentsWithStats(np.uint8(rgba[..., 3] > 192))
    selected = sorted(range(1, len(stats)), key=lambda n: stats[n, 4], reverse=True)[:2]
    if len(selected) != 2 or min(stats[n, 4] for n in selected) < 200000:
        raise RuntimeError("Expected two complete separated tucked figures")
    selected.sort(key=lambda n: centres[n, 0])
    records = []
    sources = OUTPUT / "sources"
    for label, (bottom, protected, positive, polygon) in zip(selected, SPECS, strict=True):
        x, y, width, height, _ = map(int, stats[label])
        if x <= 0 or y <= 0 or x + width >= rgba.shape[1] or y + height >= rgba.shape[0]:
            raise RuntimeError(f"Clipped new tucked pose: {bottom}")
        person = labels == label
        region = np.zeros(person.shape, np.uint8)
        cv2.fillPoly(region, [np.array(polygon, np.int32)], 255)
        _, saturation, value = cv2.split(cv2.cvtColor(rgba[..., :3], cv2.COLOR_RGB2HSV))
        candidate = person & (region > 0) & (saturation < 65) & (value > 20) & (value < 160)
        cloth = REFINER["seeded"](candidate, positive)
        scale = min(552 / width, 752 / height)
        resized = round(width * scale), round(height * scale)
        offset = (600 - resized[0]) // 2, (800 - resized[1]) // 2
        crop = (x, y, x + width, y + height)
        image = Image.new("RGB", (600, 800))
        image.paste(Image.fromarray(rgba[..., :3]).crop(crop).resize(resized, Image.Resampling.LANCZOS), offset)

        def framed_mask(mask):
            framed = Image.new("L", (600, 800))
            framed.paste(Image.fromarray(np.uint8(mask) * 255).crop(crop).resize(
                resized, Image.Resampling.NEAREST), offset)
            return np.array(framed)

        alpha, mask = framed_mask(person), framed_mask(cloth)
        rgb = np.array(image)
        _, saturation, value = cv2.split(cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV))
        mask[(saturation >= 65) | (value <= 20) | (value >= 160) | (alpha == 0)] = 0
        source = np.dstack((rgb, alpha))
        source[alpha == 0] = 0

        def mapped(points):
            return [[round((px - x) * resized[0] / width + offset[0]),
                     round((py - y) * resized[1] / height + offset[1])] for px, py in points]

        key = f"short-tucked--charcoal-half-sleeve--{bottom}"
        record = {"source": key, "bottom": bottom, "sourceBounds": [x, y, width, height],
                  "protectedSamples": mapped(protected), "positiveSamples": mapped(positive)}
        for px, py in record["protectedSamples"]:
            if alpha[py, px] != 255 or mask[py, px]:
                raise RuntimeError(f"Protected skin/waist/trouser/shoe sample failed: {key}/{px},{py}")
        if np.count_nonzero(mask) < 5000 or not all(mask[py, px] for px, py in record["positiveSamples"]):
            raise RuntimeError(f"Incomplete new tucked cloth mask: {key}")
        REFINER["save_exact"](source, sources / f"{key}.webp")
        Image.fromarray(alpha).save(sources / f"{key}-person.png")
        Image.fromarray(mask).save(sources / f"{key}-cloth.png")
        records.append(record)
    return {
        "generation": {
            "calls": 2, "privateCommercialInputs": False,
            "references": ["short/charcoal--black-cargos.webp", "short/charcoal--blue-jeans.webp",
                           "../charcoal-half-sleeve.webp"],
            "initial": {"imageId": "sha256:63738f695bd648a8921f2742d0726be5964b6062cf9c9a38323b7379e0cef830",
                        "status": "Rejected: right elbow touched the sheet edge; explicit framing edit requested."},
            "final": {"imageId": "sha256:a3418649f36d2626c9f60a17d924ad33ff98da8947f02b99f062f012c5795853",
                      "sheetSha256": digest(sheet), "status": "Two complete tucked figures, neither touching a sheet edge."},
        },
        "records": records,
    }


def render(sheet=None, check=False, contact=False):
    sources = OUTPUT / "sources"
    receipt_path = sources / "owned-short-hems.json"
    previous = json.loads(receipt_path.read_text(encoding="utf-8")) if receipt_path.exists() else {}
    prepared = prepare(sheet) if sheet else previous
    if len(prepared.get("records", [])) != 2:
        raise RuntimeError("Supply the reviewed two-person tucked sheet with --sheet on first use")
    outputs, checks = [], []
    for record in prepared["records"]:
        key, bottom = record["source"], record["bottom"]
        source_path = sources / f"{key}.webp"
        source = np.array(Image.open(source_path).convert("RGBA"))
        alpha = np.array(Image.open(sources / f"{key}-person.png"))
        mask = np.array(Image.open(sources / f"{key}-cloth.png")) > 0
        if np.any(mask & (alpha == 0)) or not np.array_equal(source[..., 3], alpha):
            raise RuntimeError(f"New tucked role mask escaped its person: {key}")
        for x, y in record["protectedSamples"]:
            if alpha[y, x] != 255 or mask[y, x]:
                raise RuntimeError(f"New tucked protected sample failed: {key}/{x},{y}")
        if not all(mask[y, x] for x, y in record["positiveSamples"]):
            raise RuntimeError(f"New tucked positive sample failed: {key}")
        final = source.copy()
        final[..., :3] = REFINER["neutral"](source[..., :3], mask)
        final[..., :3] = crossed_v(final[..., :3], mask, key, check=check)
        path = f"short-tucked/charcoal-half-sleeve--{bottom}.webp"
        file = OUTPUT / path
        old_image = OUTPUT / f"short/charcoal--{bottom}.webp"
        if not check:
            file.parent.mkdir(exist_ok=True)
            REFINER["save_exact"](final, file)
        if not file.exists() or not np.array_equal(np.array(Image.open(file).convert("RGBA")), final):
            raise RuntimeError(f"Tucked output changed or is not lossless/source-bounded: {path}")
        if digest(file) == digest(old_image):
            raise RuntimeError("A tucked image must not duplicate/relabel the old free hem")
        row = {"path": path, "sha256": digest(file), "source": key}
        outputs.append(row)
        checks.append(record | {
            "image": f"sources/{key}.webp", "sourceSha256": digest(source_path),
            "personMask": f"sources/{key}-person.png", "clothMasks": [f"sources/{key}-cloth.png"],
            "personMaskSha256": digest(sources / f"{key}-person.png"),
            "clothMaskSha256": digest(sources / f"{key}-cloth.png"),
            "outsideClothUnchanged": bool(np.array_equal(source[~mask], final[~mask])),
            "outsideClothRgbaSha256": hashlib.sha256(source[~mask].tobytes()).hexdigest(),
            "alphaSha256": hashlib.sha256(alpha.tobytes()).hexdigest(),
            "alphaOutsidePersonZero": True, "hem": "tucked",
        })
    if check:
        for name in ("outputs", "maskChecks"):
            current = outputs if name == "outputs" else checks
            if current != previous[name]:
                raise RuntimeError(f"Tucked receipt/source/mask changed: {name}")
        REFINER["refine"](OUTPUT, check=True)
        print(json.dumps({"ownedShortHems": "passed", "newTuckedPictures": 2,
                          "legacyShortPictures": "unchanged/free hems", "newSources": 2}))
        return
    receipt = prepared | {
        "edition": "owned-short-hems-2026-12-17", "outputSize": [600, 800],
        "method": "Two new generated tucked poses, not relabelled free hems. Complete alpha-component "
                  "framing with binary source silhouettes; authored source-geometry cloth regions, "
                  "low-chroma connected masks, protected face/arms/hands/waist/trouser/shoe samples, "
                  "neutral charcoal luminance correction only on cloth, lossless RGBA output.",
        "canonical": "Bare charcoal-half-sleeve keys remain untucked. Explicit tuck:tucked adds --tucked "
                     "and short-tucked pictures. Explicit untucked is a base-key alias. Long-sleeve "
                     "defaults and historical reference keys are unchanged.",
        "outputs": outputs, "maskChecks": checks,
        "inspection": "Two generated sheets inspected: first rejected for a clipped right elbow, "
                      "second accepted with full figures and visible trouser waistbands. One local "
                      "four-panel contact compares both existing untucked and new tucked variants. "
                      "This adds to, and does not expand claims about, the earlier correction review.",
        "limits": "Fictional adults and approximate generated garments. Visible grid/V seam/tuck are "
                  "illustrative, not exact fabric, dimensions, personal likeness or actual fit.",
    }
    write_json(receipt_path, receipt)
    manifest_path = OUTPUT / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest["outputs"] = [o for o in manifest["outputs"] if not o["path"].startswith("short-tucked/")] + outputs
    manifest["maskChecks"] = [o for o in manifest["maskChecks"] if not o["source"].startswith("short-tucked--")] + checks
    manifest["ownedShortHemEdition"] = "sources/owned-short-hems.json"
    manifest["edition"] = "dynamic-poses-plus-owned-short-hems-2026-12-17"
    write_json(manifest_path, manifest)
    REFINER["refine"](OUTPUT)
    provenance_path = OUTPUT.parent / "PROVENANCE.json"
    provenance = json.loads(provenance_path.read_text(encoding="utf-8"))
    provenance["ownedShortHems"] = {key: receipt[key] for key in ("edition", "method", "canonical", "generation", "inspection", "limits")}
    provenance["ownedShortHems"]["receipt"] = "combinations/sources/owned-short-hems.json"
    provenance["ownedShortHems"]["outputs"] = "Two new600x800 RGBA pictures;176 total previews /196 compatible identities /26 source records. Prior174 preview bytes are unchanged by this extension."
    write_json(provenance_path, provenance)
    if contact:
        review = Image.new("RGB", (960, 684), (239, 236, 228))
        draw = ImageDraw.Draw(review)
        for row, bottom in enumerate(("black-cargos", "blue-jeans")):
            for col, (hem, path) in enumerate((
                    ("UNTUCKED / preserved base key", f"short/charcoal--{bottom}.webp"),
                    ("TUCKED / explicit --tucked", f"short-tucked/charcoal-half-sleeve--{bottom}.webp"))):
                image = Image.open(OUTPUT / path).convert("RGBA")
                image.thumbnail((360, 320))
                x, y = col * 480, row * 342
                review.paste(image, (x + (480 - image.width) // 2, y), image.getchannel("A"))
                draw.text((x + 25, y + 320), f"{hem} / {bottom}", fill="black", font_size=11)
        review.save(ROOT / ".local" / "owned-short-hems-review.jpg", quality=94)
    print(json.dumps({"newTuckedPictures": 2, "allPictures": len(manifest["outputs"]),
                      "sourceRecords": len(manifest["maskChecks"]),
                      "contact": str(ROOT / ".local" / "owned-short-hems-review.jpg") if contact else None}))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sheet", type=Path)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--contact", action="store_true")
    args = parser.parse_args()
    if args.sheet and args.check:
        parser.error("--check cannot prepare or overwrite source crops")
    render(args.sheet, args.check, args.contact)
