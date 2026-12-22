"""Prepare only the six explicitly authored Sweatshirts masters and their derivatives."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import shutil

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
WORK = ROOT / ".local" / "garment-onboarding" / "sweatshirts"


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def save_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2) + "\n", encoding="utf-8")


def mask_from_polygon(rgb, points, family, role):
    polygon = np.zeros((800, 600), np.uint8)
    cv2.fillPoly(polygon, [np.array(points, np.int32)], 255)
    inner = cv2.erode(polygon, np.ones((31, 31), np.uint8))
    outer = cv2.dilate(polygon, np.ones((65, 65), np.uint8))
    hue, saturation, value = cv2.split(cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV))
    if role == "top":
        colour = (saturation < 48) & (value > 65) & (value < 240) if family.startswith("oversized") else (
            (hue >= 20) & (hue <= 85) & (saturation >= 12) & (saturation < 150) & (value < 185))
    elif family.endswith("denim"):
        colour = (hue >= 96) & (hue <= 131) & (saturation > 40) & (value < 220)
    else:
        colour = (saturation < 110) & (value < 115)
    classes = np.where(outer > 0, cv2.GC_PR_BGD, cv2.GC_BGD).astype(np.uint8)
    classes[polygon > 0] = cv2.GC_PR_FGD
    classes[(inner > 0) & colour] = cv2.GC_FGD
    skin = (hue < 26) & (saturation > 30) & (value > 100) & (rgb[:, :, 0] > rgb[:, :, 1] * 1.06)
    if role == "top":
        rows, columns = np.indices((800, 600))
        exposed = np.ones((800, 600), dtype=bool) if family.startswith("oversized") else (
            (rows < 163) | ((rows > 390) if family.endswith("cargo-jogger")
                           else (rows > 300) & ((columns < 180) | (columns > 430))))
        classes[skin & exposed] = cv2.GC_BGD
    cv2.grabCut(rgb, classes, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK)
    mask = np.uint8((classes == cv2.GC_FGD) | (classes == cv2.GC_PR_FGD)) * 255
    count, labels, stats, _ = cv2.connectedComponentsWithStats(mask)
    largest = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
    mask = np.uint8(labels == largest) * 255
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    return mask


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--masters", type=Path, default=WORK / "masters")
    parser.add_argument("--templates-only", action="store_true")
    args = parser.parse_args()
    WORK.mkdir(parents=True, exist_ok=True)
    product_dir = PUBLIC / "editorial" / "garments"
    transparent = product_dir / "transparent"
    source_entries = json.loads((product_dir / "sweatshirts-provenance.json").read_text(encoding="utf-8"))["garments"] if args.templates_only else []
    products = [
        ("grey-oversized-sweatshirt", "grey-product.png", "#999796", False),
        ("black-oversized-sweatshirt", "grey-product.png", "#202022", True),
        ("olive-sweatshirt", "olive-product.png", "#535945", False),
        ("mocha-bisque-sweatshirt", "olive-product.png", "#79503d", True),
        ("pink-clay-sweatshirt", "olive-product.png", "#c4aaa6", True),
    ]
    if args.templates_only:
        products = []
    for garment_id, master_name, colour, recolour in products:
        master = args.masters / master_name
        image = Image.open(master).convert("RGB").resize((600, 800), Image.Resampling.LANCZOS)
        rgb = np.array(image)
        foreground = np.uint8(np.min(rgb, axis=2) < 225) * 255
        count, labels, stats, _ = cv2.connectedComponentsWithStats(foreground)
        largest = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
        alpha = np.uint8(labels == largest) * 255
        contours, _ = cv2.findContours(alpha, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        cv2.drawContours(alpha, contours, -1, 255, cv2.FILLED)
        if recolour:
            target = np.array(tuple(bytes.fromhex(colour[1:])), dtype=np.float64)
            luminance = rgb @ np.array([.2126, .7152, .0722])
            reference = np.median(luminance[alpha > 0])
            shading = (np.maximum(luminance, 1) / reference) ** .82
            recoloured = np.uint8(np.clip(target[None, None, :] * shading[:, :, None], 0, 255))
            rgb = np.where(alpha[:, :, None] > 0, recoloured, rgb)
            image = Image.fromarray(rgb)
        opaque = product_dir / f"{garment_id}.webp"
        image.save(opaque, "WEBP", quality=94, method=6)
        cutout = image.convert("RGBA")
        cutout.putalpha(Image.fromarray(alpha))
        target = transparent / f"{garment_id}.webp"
        cutout.save(target, "WEBP", lossless=True, quality=100, method=6, exact=True)
        source_entries.append({
            "id": garment_id, "path": target.name, "sha256": digest(target),
            "master": master_name, "masterSHA256": digest(master),
            "method": "Local colour-only derivative of generated same-construction product; not a new generation." if recolour
            else "Text-conditioned generated realistic product approximation; manually grounded in supplied listing views, not reference-image conditioned or actual-owned photography.",
            "colour": colour, "opaqueSHA256": digest(opaque), "opaqueSourceSHA256": digest(opaque),
        })
    existing = json.loads((transparent / "manifest.json").read_text(encoding="utf-8"))
    ids = {entry["id"] for entry in source_entries}
    existing["garments"] = [entry for entry in existing["garments"] if entry["id"] not in ids] + source_entries
    save_json(transparent / "manifest.json", existing)
    opaque_manifest_path = product_dir / "manifest.json"
    opaque_manifest = json.loads(opaque_manifest_path.read_text(encoding="utf-8"))
    source_paths = {}
    for master_name in ("grey-product.png", "olive-product.png"):
        relative = f"sources/sweatshirt-{master_name}"
        destination = product_dir / relative
        shutil.copy2(args.masters / master_name, destination)
        source_paths[master_name] = relative
        opaque_manifest["sources"] = [entry for entry in opaque_manifest["sources"] if entry["path"] != relative] + [{
            "path": relative, "sha256": digest(destination),
            "width": Image.open(destination).width, "height": Image.open(destination).height,
            "tool": "image_generation",
            "provenance": "Text-conditioned generated public-safe garment-only native master. Supplied listing views inspected but not uploaded. No actual-owned photography.",
        }]
    opaque_manifest["garments"] = [entry for entry in opaque_manifest["garments"] if entry["id"] not in ids] + [
        {"id": entry["id"], "path": entry["path"], "width": 600, "height": 800, "sha256": entry["opaqueSHA256"],
         "source": source_paths[entry["master"]], "sourceMasterSHA256": entry["masterSHA256"], "method": entry["method"]}
        for entry in source_entries
    ]
    save_json(opaque_manifest_path, opaque_manifest)
    scope = WORK / "outline-input"
    scope.mkdir(exist_ok=True)
    for entry in source_entries:
        shutil.copy2(transparent / entry["path"], scope / entry["path"])
    save_json(scope / "manifest.json", {"garments": source_entries})
    templates_path = ROOT / "src" / "outfit-photo-templates.json"
    templates = json.loads(templates_path.read_text(encoding="utf-8"))
    configurations = [
        ("oversized-cargo-jogger", "courtyard.png",
         [(154,142),(179,143),(182,173),(224,166),(246,156),(278,165),(305,163),(344,176),(374,184),(397,219),(415,291),(437,389),(438,415),(417,421),(406,401),(390,351),(379,348),(381,414),(217,408),(216,307),(201,269),(178,262),(149,247),(136,226),(135,188)],
         [(220,405),(377,411),(386,461),(401,526),(421,661),(413,699),(371,708),(351,653),(327,596),(298,533),(265,584),(237,633),(190,705),(148,688),(162,650),(191,567),(210,476)]),
        ("relaxed-cargo-denim", "conservatory.png",
         [(258,137),(287,145),(321,139),(351,153),(376,161),(399,191),(416,240),(435,290),(456,318),(434,335),(413,316),(399,285),(383,270),(383,380),(225,380),(227,286),(213,303),(194,321),(174,323),(162,302),(189,275),(203,238),(215,188),(229,163)],
         [(228,379),(381,376),(391,448),(403,541),(429,712),(380,740),(354,700),(328,593),(307,519),(287,574),(275,669),(264,718),(219,725),(209,688),(212,603),(220,499)]),
        ("oversized-cargo-denim", "gallery.png",
         [(220,122),(242,134),(277,133),(302,119),(333,140),(358,154),(379,180),(398,227),(426,279),(458,324),(485,345),(473,365),(451,364),(429,342),(406,316),(391,293),(374,265),(358,270),(358,385),(215,388),(217,301),(210,257),(192,249),(164,246),(142,234),(121,213),(112,189),(115,165),(133,145),(172,126),(185,110),(206,117)],
         [(216,385),(358,386),(366,444),(384,510),(419,668),(438,710),(403,726),(371,703),(343,644),(316,565),(286,498),(272,557),(287,659),(303,711),(255,725),(230,698),(217,614),(205,528),(208,444)]),
        ("relaxed-cargo-jogger", "loft.png",
         [(255,131),(275,142),(312,137),(339,132),(366,153),(388,170),(402,205),(413,260),(435,317),(461,365),(441,395),(419,381),(399,344),(384,308),(374,283),(372,393),(208,392),(206,323),(195,331),(182,365),(158,399),(132,380),(149,344),(165,303),(177,245),(193,197),(208,169),(229,151)],
         [(208,393),(371,392),(381,443),(398,508),(421,592),(462,675),(446,711),(408,709),(380,653),(354,605),(325,551),(285,491),(260,529),(262,601),(264,673),(249,712),(211,712),(200,667),(200,587),(198,499)]),
    ]
    base_records = []
    review = []
    for family, master_name, top_polygon, bottom_polygon in configurations:
        master = args.masters / master_name
        image = Image.open(master).convert("RGB").resize((600, 800), Image.Resampling.LANCZOS)
        rgb = np.array(image)
        source_dir = PUBLIC / "editorial" / "sweatshirt-templates"
        source_dir.mkdir(exist_ok=True)
        photo = source_dir / f"{family}.webp"
        image.save(photo, "WEBP", lossless=True, quality=100, method=6)
        masks = {}
        overlay = rgb.copy()
        occupied = np.zeros((800, 600), dtype=bool)
        for role, polygon, tint in [("top", top_polygon, [255, 40, 100]), ("bottom", bottom_polygon, [40, 190, 255])]:
            mask = mask_from_polygon(rgb, polygon, family, role)
            mask[occupied] = 0
            occupied |= mask > 0
            path = source_dir / f"{family}-{role}.png"
            Image.fromarray(mask).save(path)
            masks[role] = path.relative_to(PUBLIC).as_posix()
            overlay[mask > 0] = (.55 * overlay[mask > 0] + .45 * np.array(tint)).astype(np.uint8)
        key = f"sweatshirt-{family}"
        templates[key] = {
            "family": f"sweatshirt-{'oversized' if family.startswith('oversized') else 'relaxed'}-untucked",
            "photo": photo.relative_to(PUBLIC).as_posix(), "sha256": digest(photo), "masks": masks,
            "limits": "REUSABLE SWEATSHIRT CONSTRUCTION PREVIEW / Base cut, knit, pocket placement and leg width remain approximate, not exact owned fit. Unmasked pixels unchanged.",
        }
        base_records.append({
            "key": key, "master": master_name, "masterSHA256": digest(master),
            "photo": templates[key]["photo"], "sha256": digest(photo),
            "masks": {role: {"path": path, "sha256": digest(PUBLIC / path)} for role, path in masks.items()},
            "method": "New text-conditioned reusable style/construction base, not an exact-outfit editorial; independent native master. Full frame downsampled without cropping; lossless base. Future variants recolour garment masks only.",
        })
        review.extend([image, Image.fromarray(overlay)])
    save_json(templates_path, templates)
    style_path = PUBLIC / "editorial" / "styles" / "sweatshirts-courtyard.webp"
    style_path.parent.mkdir(exist_ok=True)
    Image.open(args.masters / "courtyard.png").convert("RGB").save(style_path, "WEBP", quality=95, method=6)
    revisions_path = ROOT / "src" / "editorial-image-revisions.json"
    revisions = json.loads(revisions_path.read_text(encoding="utf-8"))
    for entry in source_entries:
        revisions[f"garments/{entry['id']}"] = entry["opaqueSHA256"][:12]
        revisions[f"garments/transparent/{entry['id']}"] = entry["sha256"][:12]
    revisions["styles/sweatshirts-courtyard"] = digest(style_path)[:12]
    save_json(revisions_path, revisions)
    sheet = Image.new("RGB", (4 * 300, 2 * 420), "#ddd")
    draw = ImageDraw.Draw(sheet)
    for i, image in enumerate(review):
        x, y = (i // 2) * 300, (i % 2) * 420
        sheet.paste(image.resize((300, 400)), (x, y))
        draw.text((x + 4, y + 402), configurations[i // 2][0], fill="black")
    sheet.save(WORK / "base-mask-review.jpg", quality=94)
    save_json(product_dir / "sweatshirts-provenance.json", {
        "requestStartedAt": "2026-12-22T06:26:10.069Z",
        "garments": source_entries, "bases": base_records,
        "familyThumbnail": {"path": style_path.relative_to(PUBLIC).as_posix(), "sha256": digest(style_path)},
        "limits": "Generated approximations, not actual-owned product photos, fibre verification, body scan or fit prediction. Two product generation calls, three colour-only derivatives, four reusable family/construction photographic bases, zero dedicated exact-outfit editorials. No private listing images uploaded; source master briefs manually grounded in inspected supplied views.",
    })
    print("Prepared five photographic products, four construction bases, eight masks and one shared family thumbnail.")


if __name__ == "__main__":
    main()
