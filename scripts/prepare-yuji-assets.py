"""Prepare only the owned Yuji product and its bottom-masked reusable photo."""
import argparse
import importlib.util
from pathlib import Path
import shutil
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageOps
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("cosplay_assets", ROOT / "scripts" / "prepare-cosplay-assets.py")
assets = importlib.util.module_from_spec(spec)
spec.loader.exec_module(assets)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--product", type=Path, required=True)
    parser.add_argument("--photo", type=Path, required=True)
    args = parser.parse_args()
    public = ROOT / "public"
    products = public / "editorial" / "garments"
    work = ROOT / ".local" / "garment-onboarding" / "yuji-itadori-hoodie"
    work.mkdir(parents=True, exist_ok=True)
    garment_id = "yuji-itadori-hoodie"
    cutout, placement = assets.product_cutout(args.product)
    opaque = Image.new("RGB", (600, 800), "#ece9e1")
    opaque.paste(cutout, mask=cutout.getchannel("A"))
    revisions_path = ROOT / "src" / "editorial-image-revisions.json"
    revisions = assets.read_json(revisions_path)
    master = products / "sources" / "yuji-product.png"
    master.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(args.product, master)
    records = {}
    method = "Face-free reference-conditioned generated garment-only navy/red pullover hoodie; aspect-preserving cutout, not the actual owned garment photograph."
    for edition, image in [("", opaque), ("transparent", cutout)]:
        folder = products / edition
        path = folder / f"{garment_id}.webp"
        image.save(path, "WEBP", lossless=True, exact=True, method=6)
        manifest_path = folder / "manifest.json"
        manifest = assets.read_json(manifest_path)
        record = {"id": garment_id, "path": path.name, "width": 600, "height": 800,
                  "sha256": assets.digest(path), "method": method}
        if edition:
            record["opaqueSourceSHA256"] = assets.digest(products / path.name)
        else:
            record.update({"source": master.relative_to(products).as_posix(),
                           "sourceMasterSHA256": assets.digest(master), "outputPlacement": placement})
            manifest["sources"] = [entry for entry in manifest["sources"] if entry["path"] != record["source"]] + [{
                "path": record["source"], "sha256": assets.digest(master),
                "width": Image.open(master).width, "height": Image.open(master).height,
                "tool": "image_generation", "imageId": f"sha256:{assets.digest(master)}",
                "references": [], "promptSummary": "Navy pullover, red actual hood/high wrap neck, two gold neck buttons plus separate gold left-chest button, kangaroo pocket, navy hem and red cuff accents; no zip/drawstrings.",
                "provenance": "Generated public-safe garment approximation; face-free retail construction references remain private.",
            }]
        manifest["garments"] = [entry for entry in manifest["garments"] if entry["id"] != garment_id] + [record]
        assets.save_json(manifest_path, manifest)
        records[edition or "opaque"] = record
        revisions[f"garments/{edition + '/' if edition else ''}{garment_id}"] = assets.digest(path)[:12]
    outline_input = work / "outline-input"
    outline_input.mkdir(exist_ok=True)
    shutil.copy2(products / "transparent" / f"{garment_id}.webp", outline_input)
    assets.save_json(outline_input / "manifest.json", {"garments": [records["transparent"]]})
    outlined = work / "outlined"
    subprocess.run([sys.executable, str(ROOT / "scripts" / "render-garment-outlines.py"),
                    "--source", str(outline_input), "--output", str(outlined)], check=True)
    outline_record = assets.read_json(outlined / "manifest.json")["garments"][0]
    manifest_path = products / "outlined" / "manifest.json"
    manifest = assets.read_json(manifest_path)
    manifest["garments"] = [entry for entry in manifest["garments"] if entry["id"] != garment_id] + [outline_record]
    assets.save_json(manifest_path, manifest)
    shutil.copy2(outlined / outline_record["path"], products / "outlined" / outline_record["path"])
    revisions[f"garments/outlined/{garment_id}"] = outline_record["sha256"][:12]
    frame, source_size, _, _ = assets.base_frame(args.photo)
    photo = public / "editorial" / "cosplay-templates" / "yuji-itadori.webp"
    frame.save(photo, "WEBP", lossless=True, exact=True, method=6)
    # Follow the full trouser silhouette without crossing the hoodie hem, fists or shoes.
    mask = Image.new("L", (600, 800))
    ImageDraw.Draw(mask).polygon([
        (218, 378), (238, 383), (268, 392), (298, 396), (326, 392), (352, 384),
        (371, 371), (387, 378), (399, 393), (413, 400), (430, 414), (447, 434),
        (462, 451), (469, 470), (484, 488), (490, 506), (502, 525), (512, 547),
        (518, 560), (531, 579), (534, 589), (528, 599), (533, 606), (527, 619),
        (521, 626), (518, 637), (498, 640), (486, 636), (481, 625), (466, 616),
        (458, 604), (453, 583), (447, 564), (441, 548), (432, 532), (416, 516),
        (400, 504), (380, 489), (361, 473), (344, 457), (329, 448), (315, 439),
        (299, 445), (289, 457), (280, 470), (269, 486), (257, 501), (246, 518),
        (235, 536), (222, 555), (209, 572), (194, 588), (182, 609), (173, 628),
        (155, 644), (138, 650), (129, 652), (128, 661), (116, 667), (104, 663),
        (91, 658), (78, 652), (71, 644), (65, 635), (63, 624), (67, 606),
        (75, 591), (89, 576), (101, 559), (111, 544), (121, 529), (131, 514),
        (144, 510), (148, 495), (154, 479), (159, 460), (170, 444), (178, 429),
        (192, 417), (201, 404), (208, 391),
    ], fill=255)
    seed = np.array(mask)
    kernel = np.ones((19, 19), np.uint8)
    classes = np.full(seed.shape, cv2.GC_BGD, np.uint8)
    classes[cv2.dilate(seed, kernel) > 0] = cv2.GC_PR_BGD
    classes[seed > 0] = cv2.GC_PR_FGD
    classes[cv2.erode(seed, kernel) > 0] = cv2.GC_FGD
    cv2.grabCut(np.array(frame), classes, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    refined = np.uint8((classes == cv2.GC_FGD) | (classes == cv2.GC_PR_FGD)) * 255
    refined[:405] = np.minimum(refined[:405], seed[:405])
    mask = Image.fromarray(refined).filter(ImageFilter.GaussianBlur(.6))
    mask_path = photo.with_name("yuji-itadori-bottom-mask.png")
    mask.convert("RGB").save(mask_path)
    limits = ("BOTTOM-ONLY MASKED REUSABLE PREVIEW / Navy/red hoodie, three gold buttons, kangaroo pocket, "
              "healed facial scars, both clenched fists with cyan/blue black-ink energy and every unmasked pixel remain unchanged. "
              "Only selected owned black or dark-indigo trousers are recoloured. Retained baggy jogger volume, gathered cuffs "
              "and pocket geometry are not the straight cargo jeans' exact construction; selected garment boards show actual references. "
              "Unisex hoodie, fictional adult Indian male model only. Fibre, size, colour, drape and personal fit remain approximate. "
              "Energy, scars and shoes are presentation styling, not inventory or clothing-score evidence. "
              "Not a new exact-outfit editorial, personal likeness or actual-wear evidence.")
    templates_path = ROOT / "src" / "outfit-photo-templates.json"
    templates = assets.read_json(templates_path)
    templates["cosplay-yuji-itadori"] = {
        "family": "cosplay-yuji-itadori-untucked", "photo": photo.relative_to(public).as_posix(),
        "sha256": assets.digest(photo), "masks": {"bottom": mask_path.relative_to(public).as_posix()},
        "limits": limits,
    }
    assets.save_json(templates_path, templates)
    assets.save_json(revisions_path, revisions)
    assets.save_json(products / "yuji-provenance.json", {
        "requestStartedAt": "2026-12-23T01:31:59.824+05:30",
        "garment": records, "outlined": outline_record,
        "base": {**templates["cosplay-yuji-itadori"], "nativeDimensions": source_size,
                 "nativeMasterSHA256": assets.digest(args.photo), "bottomMaskSHA256": assets.digest(mask_path)},
        "scope": "One generated garment-only product and one bottom-masked reusable male photographic preview; three owned black/dark indigo cargo pairings, no new exact-outfit editorials or inferred private ratings.",
        "poseUniqueness": "Paused by owner; not checked.",
    })
    sheet = Image.new("RGB", (1050, 500), "#e8e4dc")
    draw = ImageDraw.Draw(sheet)
    for index, (label, image) in enumerate([
        ("Product / opaque", opaque), ("Product / white contour", Image.open(products / "outlined" / outline_record["path"])),
        ("Reusable male photo", frame), ("Bottom-only mask", mask),
    ]):
        image = image.convert("RGBA")
        thumb = ImageOps.contain(image, (260, 460), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (index * 262 + (260 - thumb.width) // 2, 0), thumb)
        draw.text((index * 262 + 2, 466), label, fill="black")
    sheet.save(work / "product-template-mask-review.jpg", quality=95)
    print("Prepared Yuji product and bottom-only photographic template; visual review required.")


if __name__ == "__main__":
    main()
