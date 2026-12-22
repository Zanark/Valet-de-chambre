"""Prepare only the Raimon product and reusable Fire Tornado base."""

import argparse
import importlib.util
from pathlib import Path
import shutil
import subprocess
import sys

from PIL import Image, ImageDraw, ImageOps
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
    work = ROOT / ".local" / "garment-onboarding" / "raimon-jersey"
    work.mkdir(parents=True, exist_ok=True)
    garment_id = "raimon-jersey"
    records = {}
    cutout, placement = assets.product_cutout(args.product)
    opaque = Image.new("RGB", (600, 800), "#ece9e1")
    opaque.paste(cutout, mask=cutout.getchannel("A"))
    revisions_path = ROOT / "src" / "editorial-image-revisions.json"
    revisions = assets.read_json(revisions_path)
    master = products / "sources" / "raimon-product.png"
    master.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(args.product, master)
    for edition, image in [("", opaque), ("transparent", cutout)]:
        folder = products / edition
        folder.mkdir(parents=True, exist_ok=True)
        path = folder / f"{garment_id}.webp"
        image.save(path, "WEBP", lossless=True, exact=True, method=6)
        manifest_path = folder / "manifest.json"
        manifest = assets.read_json(manifest_path)
        record = {"id": garment_id, "path": path.name, "width": 600, "height": 800,
                  "sha256": assets.digest(path),
                  "method": "New reference-conditioned generated garment-only product, aspect-preserving cutout; not a photograph of the actual owned garment."}
        if edition:
            record["opaqueSourceSHA256"] = assets.digest(products / path.name)
        else:
            record.update({"source": master.relative_to(products).as_posix(),
                           "sourceMasterSHA256": assets.digest(master), "outputPlacement": placement})
            manifest["sources"] = [entry for entry in manifest["sources"] if entry["path"] != record["source"]] + [{
                "path": record["source"], "sha256": assets.digest(master),
                "width": Image.open(master).width, "height": Image.open(master).height,
                "tool": "image_generation", "imageId": f"sha256:{assets.digest(master)}",
                "references": [], "promptSummary": "Reference-conditioned yellow/blue collared Raimon football jersey, front, garment only.",
                "provenance": "Generated public-safe garment-only approximation; supplied retail references stay private.",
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
    outline_manifest_path = products / "outlined" / "manifest.json"
    outline_manifest = assets.read_json(outline_manifest_path)
    outline_manifest["garments"] = [entry for entry in outline_manifest["garments"] if entry["id"] != garment_id] + [outline_record]
    assets.save_json(outline_manifest_path, outline_manifest)
    shutil.copy2(outlined / outline_record["path"], products / "outlined" / outline_record["path"])
    revisions[f"garments/outlined/{garment_id}"] = outline_record["sha256"][:12]
    frame, source_size, subject_size, offset = assets.base_frame(args.photo)
    base_dir = public / "editorial" / "cosplay-templates"
    base_dir.mkdir(parents=True, exist_ok=True)
    photo = base_dir / "goenji-shuuya.webp"
    frame.save(photo, "WEBP", lossless=True, exact=True, method=6)
    # Native-master garment outline: exclude hands, shoes, jersey and open sky between the legs.
    points = [(299, 333), (313, 322), (330, 306), (350, 289), (367, 277),
              (385, 264), (406, 251), (428, 239), (440, 227), (451, 221),
              (458, 229), (458, 237), (445, 254), (433, 268), (419, 282),
              (408, 293), (396, 306), (388, 320), (378, 335), (366, 350),
              (352, 363), (348, 376), (349, 386), (354, 395), (366, 399),
              (374, 410), (381, 425), (384, 439), (389, 453), (391, 466),
              (394, 478), (394, 487), (381, 499), (369, 494), (359, 481),
              (350, 469), (342, 452), (337, 438), (325, 435), (315, 432),
              (304, 427), (294, 419), (288, 410), (282, 403), (286, 379),
              (291, 354), (295, 337)]
    polygons = [[(round(x * source_size[0] / 600), round(y * source_size[1] / 800)) for x, y in points]]
    mask = assets.garment_mask(frame, polygons, source_size, subject_size, offset)
    rgb = np.asarray(frame, dtype=float)
    coverage = np.asarray(mask, dtype=float)
    # Fire and hot reflected highlights keep their original colour, not the trouser dye.
    coverage *= np.clip((140 - rgb.mean(axis=2)) / 35, 0, 1)
    coverage[(rgb[:, :, 0] > 130) & (rgb[:, :, 0] > rgb[:, :, 1] * 1.8)] = 0
    mask = Image.fromarray(np.uint8(coverage))
    mask_path = base_dir / "goenji-shuuya-bottom.png"
    mask.save(mask_path)
    key = "cosplay-goenji-shuuya"
    templates_path = ROOT / "src" / "outfit-photo-templates.json"
    templates = assets.read_json(templates_path)
    templates[key] = {"family": f"{key}-untucked", "photo": photo.relative_to(public).as_posix(),
                      "sha256": assets.digest(photo), "masks": {"bottom": mask_path.relative_to(public).as_posix()},
                      "limits": "REUSABLE FIRE TORNADO PREVIEW / Fixed yellow/blue jersey and unmasked face, limbs, shoes, football, fire and grass retained. Baggy gathered-cuff cargo-jogger geometry remains even for denim selections; selected product boards show the actual reference. Fabric, chest artwork, pockets, dye and fit approximate. Standalone untucked jersey, no inner. Football, fire and shoes are display props, not inventory. Not a new dedicated exact-outfit editorial or actual-wear evidence."}
    assets.save_json(templates_path, templates)
    assets.save_json(revisions_path, revisions)
    assets.save_json(products / "raimon-provenance.json", {
        "requestStartedAt": "2026-12-22T23:07:16.476+05:30",
        "garment": records, "outlined": outline_record,
        "base": {**templates[key], "nativeDimensions": source_size,
                 "nativeMasterSHA256": assets.digest(args.photo), "bottomMaskSHA256": assets.digest(mask_path)},
        "ownerDirection": "Later request supersedes indoor sports-hall studies: football, airborne Fire Tornado and green grass football field.",
        "scope": "One generated garment-only product, one reusable fictional-adult photographic construction base, ten bottom-colour previews; zero new exact-outfit editorials, no personal ratings inferred.",
    })
    overlay = frame.convert("RGBA")
    tint = Image.new("RGBA", (600, 800), (40, 190, 255, 100))
    tint.putalpha(mask.point(lambda value: value * 100 // 255))
    overlay.alpha_composite(tint)
    sheet = Image.new("RGB", (1000, 670), "#e8e4dc")
    draw = ImageDraw.Draw(sheet)
    for index, (label, image) in enumerate([
        ("Product / opaque", opaque), ("Product / white contour", Image.open(products / "outlined" / outline_record["path"])),
        ("Fire Tornado / construction", frame), ("Bottom mask / review", overlay),
    ]):
        image = image.convert("RGBA")
        thumb = ImageOps.contain(image, (250, 625), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (index * 250 + (250 - thumb.width) // 2, 0), thumb)
        draw.text((index * 250 + 3, 632), label, fill="black")
    sheet.save(work / "product-base-review.jpg", quality=95)
    print("Prepared Raimon only; inspect the product editions, semantic bottom mask and actual rendered palettes before qualification.")


if __name__ == "__main__":
    main()
