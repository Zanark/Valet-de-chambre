"""Neutralise only approved grey/charcoal cloth; retain decoded protected pixels."""

import argparse
import hashlib
import io
import json
from pathlib import Path
import runpy

import cv2
import numpy as np
from PIL import Image, ImageDraw

from raster_colour import linear, srgb
from shirt_details import NECKLINES, crossed_v, draw_crossed_v

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "editorial" / "combinations"
GREY_SEEDS = {
    "long--grey-ribbed--black-cargos": [(300, 230)],
    "long--grey-ribbed--blue-jeans": [(300, 230)],
    "layered--grey-ribbed--black-cargos": [(260, 154), (415, 155), (165, 360)],
    "layered--grey-ribbed--blue-jeans": [(322, 151), (451, 215), (168, 329)],
    "untucked--grey-ribbed--black-cargos": [(300, 230)],
    "untucked--grey-ribbed--blue-jeans": [(300, 230)],
}
OWNERSHIP = ("Ten current owned garments / sixteen base pairs: eight tops and two bottoms. "
             "The charcoal-half-sleeve is separately confirmed, size unknown. Historical "
             "reference-short-tee and outer-colour selections remain independent references; "
             "olive ownership is withdrawn. Footwear is not inventory.")


def sha(data):
    return hashlib.sha256(data).hexdigest()


def digest(path):
    return sha(path.read_bytes())


def write_json(path, value):
    path.write_text(json.dumps(value, indent=2) + "\n", encoding="utf-8")


def neutral(rgb, mask):
    result = rgb.copy()
    luminance = linear(rgb[mask]) @ np.array([.2126, .7152, .0722])
    result[mask] = srgb(np.repeat(luminance[:, None], 3, axis=1))
    return result


def seeded(mask, seeds):
    _, labels = cv2.connectedComponents(np.uint8(mask))
    selected = [int(labels[y, x]) for x, y in seeds]
    if 0 in selected:
        raise RuntimeError(f"Authored cloth seed missed its source component: {seeds}")
    return np.isin(labels, selected)


def grey_mask(rgb, person, key):
    _, saturation, value = cv2.split(cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV))
    candidate = person & (saturation < 55) & (value > 80)
    candidate[445:] = False
    if key == "untucked--grey-ribbed--blue-jeans":
        # A low-chroma denim highlight touches the hanging hem in this source.
        yy, xx = np.indices(candidate.shape)
        candidate &= (xx < 245) | (yy < 389 + (xx - 245) * 13 / 140)
    mask = seeded(candidate, GREY_SEEDS[key])
    if mask.sum() < 1000:
        raise RuntimeError(f"Incomplete neutral grey cloth: {key}")
    return mask


def pixels_digest(rgba, mask):
    return sha(rgba[~mask].tobytes())


def save_exact(rgba, path):
    Image.fromarray(rgba).save(path, lossless=True, exact=True, method=5)
    decoded = np.array(Image.open(path).convert("RGBA"))
    if not np.array_equal(decoded, rgba):
        raise RuntimeError(f"Lossless protected-pixel round trip failed: {path.name}")


def collection_image(sources, destination):
    key = "short--smooth--black-cargos"
    rgb = np.array(Image.open(sources / f"{key}.webp").convert("RGB"))
    mask = np.array(Image.open(sources / f"{key}-cloth.png")) > 0
    pipeline = runpy.run_path(str(ROOT / "scripts" / "render-dynamic-previews.py"))
    cloth = neutral(pipeline["recolour"](rgb, np.uint8(mask) * 255, "#484848"), mask)
    # Original illustrative grid and collar detail, not pixels from a stock photo.
    yy, xx = np.indices(mask.shape)
    grid = ((xx % 3 == 0) | (yy % 3 == 0)) & mask
    cloth[grid] = np.clip(cloth[grid].astype(np.int16) - 2, 0, 255).astype(np.uint8)
    cloth = draw_crossed_v(cloth, mask, NECKLINES[key])
    ys, xs = np.nonzero(mask)
    image = Image.fromarray(np.dstack((cloth, np.uint8(mask) * 255)))
    crop = image.crop((int(xs.min()) - 10, int(ys.min()) - 10,
                       int(xs.max()) + 11, int(ys.max()) + 11))
    crop.thumbnail((301, 400), Image.Resampling.LANCZOS)
    card = Image.new("RGBA", (341, 512), (246, 241, 231, 255))
    card.alpha_composite(crop, ((341 - crop.width) // 2, (512 - crop.height) // 2))
    path = destination / "charcoal-half-sleeve.webp"
    save_exact(np.array(card), path)
    return {
        "path": path.name, "sha256": digest(path), "source": f"combinations/sources/{key}.webp",
        "sourceSha256": digest(sources / f"{key}.webp"),
        "clothMask": f"combinations/sources/{key}-cloth.png",
        "method": "Garment-only alpha extraction from an existing public-safe generated source, "
                  "neutral charcoal recolouring, locally drawn fine grid and crossed V stitching on cloth only, "
                  "then isolated on ivory. No model, skin, trousers, brand or commercial-photo pixels. "
                  "Interpretive cut/texture details, not a reconstruction of actual fabric.",
    }


def reference_card(sources, destination, old, check):
    path = destination / "reference-short-tee.webp"
    before_bytes = path.read_bytes()
    before = np.array(Image.open(io.BytesIO(before_bytes)).convert("RGBA"))
    mask_path = sources / "collection--reference-short-tee-neutral-charcoal.png"
    if mask_path.exists():
        mask = np.array(Image.open(mask_path)) > 0
    else:
        rgb = before[..., :3].astype(np.int16)
        _, saturation, value = cv2.split(cv2.cvtColor(before[..., :3], cv2.COLOR_RGB2HSV))
        yy, xx = np.indices(value.shape)
        skin = (rgb[..., 0] > rgb[..., 1] + 8) & (rgb[..., 0] > rgb[..., 2] + 12)
        candidate = ((yy >= 88) & (yy <= 260) & (xx >= 85) & (xx <= 258)
                     & (saturation < 65) & (value < 120) & ~skin)
        mask = seeded(candidate, [(170, 170)])
        if mask.sum() < 19000:
            raise RuntimeError("Incomplete historical reference-card cloth")
        if check:
            raise RuntimeError("Missing historical reference-card cloth mask")
        Image.fromarray(np.uint8(mask) * 255).save(mask_path)
    protected = [(170, 70), (155, 90), (109, 210), (171, 300), (20, 20)]
    if any(mask[y, x] for x, y in protected):
        raise RuntimeError("Reference-card mask reached skin, trousers or backdrop")
    after = before.copy()
    after[..., :3] = neutral(before[..., :3], mask)
    after[..., :3] = crossed_v(after[..., :3], mask, "collection--reference-short-tee", check=check)
    outside, alpha = pixels_digest(before, mask), sha(before[..., 3].tobytes())
    if old and sha(before_bytes) == old["sha256"]:
        if outside != old["outsideMaskRgbaSha256"] or alpha != old["alphaSha256"]:
            raise RuntimeError("Reference-card protected original pixels changed")
    if check:
        if not old or sha(before_bytes) != old["sha256"] or not np.array_equal(before, after):
            raise RuntimeError("Reference-card correction is missing or changed")
        return old
    if not np.array_equal(before, after):
        save_exact(after, path)
    return {
        "path": path.name, "sha256": digest(path),
        "beforeSha256": old["beforeSha256"] if old and sha(before_bytes) == old["sha256"] else sha(before_bytes),
        "mask": f"combinations/sources/{mask_path.name}", "maskSha256": digest(mask_path),
        "outsideMaskRgbaSha256": outside, "alphaSha256": alpha,
        "protectedSamples": protected, "outsideMaskUnchangedAfterDecode": pixels_digest(after, mask) == outside,
        "method": "Historical generated model card: connected charcoal shirt component only, "
                  "bounded above the trouser waist and excluding skin. Neutral luminance correction "
                  "and locally drawn crossed V stitching; outside-cloth pixels and alpha unchanged.",
    }


def refine(output=OUTPUT, contact=False, check=False):
    sources = output / "sources"
    manifest_path = output / "manifest.json"
    receipt_path = sources / "neutral-cloth.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    previous = json.loads(receipt_path.read_text(encoding="utf-8")) if receipt_path.exists() else {}
    old_collection = {o["path"]: o for o in previous.get("collection", [])}
    if check:
        for entry in previous.get("masks", []):
            if digest(output / entry["path"]) != entry["sha256"] or digest(
                    sources / f"{entry['source']}.webp") != entry["sourceSha256"]:
                raise RuntimeError(f"Original source or neutral mask changed: {entry['source']}/{entry['role']}")
        old_card = old_collection.get("reference-short-tee.webp")
        if old_card and digest(output.parent / old_card["mask"]) != old_card["maskSha256"]:
            raise RuntimeError("Historical reference-card cloth mask changed")
    old_outputs = {o["path"]: o for o in previous.get("outputs", [])}
    checks = {record["source"]: record for record in manifest["maskChecks"]}
    for key in GREY_SEEDS.keys() & checks.keys():
        rgb = np.array(Image.open(sources / f"{key}.webp").convert("RGB"))
        person = np.array(Image.open(sources / f"{key}-person.png")) > 0
        grey_mask(rgb, person, key)
    masks, mask_records, records = {}, {}, []
    expected_unchanged = {}
    for entry in manifest["outputs"]:
        path, key = entry["path"], entry["source"]
        selected = []
        if "grey-ribbed" in key:
            selected.append("grey")
        if path.startswith(("short/charcoal--", "short-tucked/charcoal-half-sleeve--")) or (path.startswith("layered/") and path.endswith("--charcoal.webp")):
            selected.append("charcoal")
        if not selected:
            expected_unchanged[path] = digest(output / path)
            if expected_unchanged[path] != entry["sha256"]:
                raise RuntimeError(f"Unrelated preview changed outside its manifest: {path}")
            continue
        mask_paths = []
        for role in selected:
            mask_id = f"{key}--{role}"
            if mask_id not in masks:
                source = sources / f"{key}.webp"
                rgb = np.array(Image.open(source).convert("RGB"))
                person = np.array(Image.open(sources / f"{key}-person.png")) > 0
                original_role = "outer" if key.startswith("layered--") else "cloth"
                mask = grey_mask(rgb, person, key) if role == "grey" else (
                    np.array(Image.open(sources / f"{key}-{original_role}.png")) > 0)
                positive = GREY_SEEDS[key] if role == "grey" else (
                    checks[key]["positiveSamples"][-1:])
                cloth_samples = checks[key]["protectedSamples"][-2:] if (
                    role == "grey" and key.startswith("layered--grey-ribbed--")) else []
                protected_samples = [point for point in checks[key]["protectedSamples"] if point not in cloth_samples]
                for x, y in protected_samples:
                    if mask[y, x] or not person[y, x]:
                        raise RuntimeError(f"Protected skin/hand sample failed: {mask_id}/{x},{y}")
                if not all(mask[y, x] for x, y in cloth_samples):
                    raise RuntimeError(f"Previously protected grey inner cloth was missed: {mask_id}")
                if np.any(mask & ~person) or not all(mask[y, x] for x, y in positive):
                    raise RuntimeError(f"Fabric/alpha bounds failed: {mask_id}")
                mask_path = sources / f"{key}-neutral-{role}.png"
                if not check:
                    Image.fromarray(np.uint8(mask) * 255).save(mask_path)
                elif not mask_path.exists() or not np.array_equal(np.array(Image.open(mask_path)) > 0, mask):
                    raise RuntimeError(f"Neutral mask differs from authored source: {mask_id}")
                masks[mask_id] = mask
                ys, xs = np.nonzero(mask)
                mask_records[mask_id] = {
                    "source": key, "role": role, "sourceSha256": digest(source),
                    "path": f"sources/{mask_path.name}", "sha256": digest(mask_path),
                    "pixels": int(mask.sum()), "bounds": [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1],
                    "positiveSamples": positive, "protectedSamples": protected_samples,
                    "previousOuterOnlyProtectedInnerClothSamples": cloth_samples,
                    "protectedSamplesOutsideMask": True, "insidePerson": True,
                }
            mask_paths.append(mask_id)
        mask = np.logical_or.reduce([masks[mask_id] for mask_id in mask_paths])
        image_path = output / path
        before_bytes = image_path.read_bytes()
        before = np.array(Image.open(io.BytesIO(before_bytes)).convert("RGBA"))
        after = before.copy()
        after[..., :3] = neutral(before[..., :3], mask)
        if key in NECKLINES and (path.startswith(("short/", "short-tucked/")) or path.startswith("layered/white-tee--")):
            after[..., :3] = crossed_v(after[..., :3], mask, key, check=check)
        outside = pixels_digest(before, mask)
        alpha = sha(before[..., 3].tobytes())
        old = old_outputs.get(path)
        if old and sha(before_bytes) == old["sha256"]:
            if outside != old["outsideMaskRgbaSha256"] or alpha != old["alphaSha256"]:
                raise RuntimeError(f"Protected pixels no longer match recorded originals: {path}")
        if check:
            if not old or sha(before_bytes) != old["sha256"] or not np.array_equal(before, after):
                raise RuntimeError(f"Missing, changed or non-neutral corrected output: {path}")
            continue
        if not np.array_equal(before[~mask], after[~mask]) or not np.array_equal(before[..., 3], after[..., 3]):
            raise RuntimeError(f"Correction escaped cloth/changed alpha: {path}")
        if not np.array_equal(before, after):
            save_exact(after, image_path)
        records.append({
            "path": path, "source": key, "masks": mask_paths,
            "beforeSha256": old["beforeSha256"] if old and sha(before_bytes) == old["sha256"] else sha(before_bytes),
            "sha256": digest(image_path), "outsideMaskRgbaSha256": outside, "alphaSha256": alpha,
            "outsideMaskUnchangedAfterDecode": pixels_digest(np.array(Image.open(image_path).convert("RGBA")), mask) == outside,
            "changedPixels": old["changedPixels"] if old and sha(before_bytes) == old["sha256"] else int(np.any(before != after, axis=2).sum()),
        })
        entry["sha256"] = digest(image_path)
    reference = reference_card(sources, output.parent, old_collection.get("reference-short-tee.webp"), check)
    if check:
        for path, digest_before in previous.get("unchangedOutputs", {}).items():
            if digest(output / path) != digest_before:
                raise RuntimeError(f"Unrelated garment/preview changed: {path}")
        for path in previous.get("collection", []):
            if digest(output.parent / path["path"]) != path["sha256"]:
                raise RuntimeError(f"Collection image changed: {path['path']}")
        print(json.dumps({"check": "passed", "correctedPreviews": len(old_outputs),
                          "unchangedPreviews": len(expected_unchanged), "sourceMasks": len(masks),
                          "protected": "Every decoded RGBA pixel outside the union of approved cloth masks; complete alpha."}))
        return
    collection = collection_image(sources, output.parent)
    receipt = {
        "edition": "neutral-cloth-and-owned-half-sleeve-2026-12-17",
        "method": "Existing decoded final previews, not a full-scene re-render. "
                  "Grey source-connected low-chroma cloth only (HSV saturation<55,value>80; "
                  "authored seeds and one free-hem boundary); existing exact role masks for "
                  "charcoal short/outer cloth only. Linear-light luminance to neutral RGB, "
                  "then lossless/exact-alpha WebP. No skin/trouser/other-garment desaturation.",
        "ownership": OWNERSHIP,
        "limits": "Untucked owned charcoal pairs reuse historical generated smooth short-sleeve "
                  "silhouettes. Fine grid and V seam are confirmed descriptive evidence, not "
                  "verified details of those pictures. Explicit tucked identities use the additional "
                  "generated studies recorded in owned-short-hems.json. Existing original generated sources, "
                  "all historical keys and private records are retained.",
        "outputs": records, "masks": list(mask_records.values()),
        "unchangedOutputs": expected_unchanged, "collection": [collection, reference],
        "inspection": "Source geometry inspected for all six grey poses and both short poses; "
                      "one compact local contact contains six grey corrections, two charcoal singles, "
                      "two smooth-inner charcoal layers, the new garment-only Collection card "
                      "and the corrected historical reference card. "
                      "No claim of visual inspection of all174 previews.",
    }
    write_json(receipt_path, receipt)
    manifest["ownership"] = OWNERSHIP
    manifest["neutralClothEdition"] = "sources/neutral-cloth.json"
    manifest["compatibleIdentities"] = 194 + sum(o["path"].startswith("short-tucked/") or o["path"].endswith("--light-olive.webp") for o in manifest["outputs"])
    manifest["distinctPreviewImages"] = len(manifest["outputs"])
    write_json(manifest_path, manifest)
    untucked_path = sources / "untucked-sources.json"
    if untucked_path.exists():
        untucked = json.loads(untucked_path.read_text(encoding="utf-8"))
        by_path = {o["path"]: o for o in manifest["outputs"]}
        for entry in untucked["outputs"]:
            entry["sha256"] = by_path[entry["path"]]["sha256"]
        untucked["neutralClothEdition"] = "neutral-cloth.json"
        untucked["ownership"] = OWNERSHIP
        write_json(untucked_path, untucked)
    provenance_path = output.parent / "PROVENANCE.json"
    provenance = json.loads(provenance_path.read_text(encoding="utf-8"))
    provenance["edition"] = ("issue-10-owned-short-hem-variants" if manifest.get("ownedShortHemEdition")
                             else "issue-09-owned-half-sleeve-cloth-only-correction")
    provenance["garmentCorrection"] = {
        "created": "2026-12-17", "script": "scripts/refine-garment-previews.py",
        "receipt": "combinations/sources/neutral-cloth.json", "ownership": OWNERSHIP,
        "method": receipt["method"], "collection": [collection, reference], "inspection": receipt["inspection"],
        "privateReferences": "Nine stock-reference originals remain ignored in .local/product-references; "
                             "none uploaded, copied into public or used as output pixels. Four inspected "
                             "locally: charcoal copilot-image-16098e.png (front), copilot-image-0eea6d.png "
                             "(back); grey copilot-image-3d8589.png (front/detail) and copilot-image-11c165.png "
                             "(side). No claim of inspecting the remaining five.",
        "assessment": "Two new owned-pair editorial assessments; historical reference selections/assessments "
                      "are not promoted or migrated. Existing recommendation rankings and eligibility are unchanged.",
    }
    provenance["disclosure"] = ("Fictional generated models and approximate garment illustrations, not owner photographs, "
                               "personal likenesses, try-ons or evidence of fit. " + OWNERSHIP
                               + " Current corrections and garment-only artwork: garmentCorrection; older entries below retain historical production facts.")
    write_json(provenance_path, provenance)
    if contact:
        selected = [f"long/grey-ribbed--{bottom}.webp" for bottom in ("black-cargos", "blue-jeans")]
        selected += [f"untucked/grey-ribbed--{bottom}.webp" for bottom in ("black-cargos", "blue-jeans")]
        selected += [f"layered/grey-ribbed--{bottom}--charcoal.webp" for bottom in ("black-cargos", "blue-jeans")]
        selected += [f"short/charcoal--{bottom}.webp" for bottom in ("black-cargos", "blue-jeans")]
        selected += [f"layered/white-tee--{bottom}--charcoal.webp" for bottom in ("black-cargos", "blue-jeans")]
        review = [(path, output / path) for path in selected if (output / path).exists()]
        review.append(("Collection / charcoal-half-sleeve", output.parent / collection["path"]))
        review.append(("Historical reference / cloth only", output.parent / reference["path"]))
        sheet = Image.new("RGB", (880, 3 * 324), (239, 236, 228))
        draw = ImageDraw.Draw(sheet)
        for index, (label, path) in enumerate(review):
            image = Image.open(path).convert("RGBA")
            image.thumbnail((220, 294))
            x, y = index % 4 * 220, index // 4 * 324
            sheet.paste(image, (x + (220 - image.width) // 2, y), image.getchannel("A"))
            draw.text((x + 2, y + 296), label.replace("--", "\n"), fill="black", font_size=8)
        review_path = ROOT / ".local" / "garment-essential-review.jpg"
        sheet.save(review_path, quality=94)
    print(json.dumps({"correctedPreviews": len(records), "unchangedPreviews": len(expected_unchanged),
                      "sourceMasks": len(masks), "collection": collection["path"],
                      "contact": str(ROOT / ".local" / "garment-essential-review.jpg") if contact else None}))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=OUTPUT)
    parser.add_argument("--contact", action="store_true")
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    refine(args.output, args.contact, args.check)
