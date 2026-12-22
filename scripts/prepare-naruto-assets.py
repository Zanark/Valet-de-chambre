"""Prepare one Naruto or Kakashi product and its unchanged shared photograph."""

import argparse
import importlib.util
from pathlib import Path
import shutil
import subprocess
import sys

from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("cosplay_assets", ROOT / "scripts" / "prepare-cosplay-assets.py")
assets = importlib.util.module_from_spec(spec)
spec.loader.exec_module(assets)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--product", type=Path, required=True)
    parser.add_argument("--photo", type=Path, required=True)
    parser.add_argument("--look", choices=["naruto", "kakashi"], default="naruto")
    args = parser.parse_args()
    look = assets.read_json(ROOT / "src" / f"{args.look}-style.json")
    public = ROOT / "public"
    products = public / "editorial" / "garments"
    work = ROOT / ".local" / "garment-onboarding" / look["garmentId"]
    work.mkdir(parents=True, exist_ok=True)
    garment_id = look["garmentId"]
    cutout, placement = assets.product_cutout(args.product)
    opaque = Image.new("RGB", (600, 800), "#ece9e1")
    opaque.paste(cutout, mask=cutout.getchannel("A"))
    revisions_path = ROOT / "src" / "editorial-image-revisions.json"
    revisions = assets.read_json(revisions_path)
    master = products / "sources" / f"{args.look}-product.png"
    master.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(args.product, master)
    records = {}
    for edition, image in [("", opaque), ("transparent", cutout)]:
        folder = products / edition
        folder.mkdir(parents=True, exist_ok=True)
        path = folder / f"{garment_id}.webp"
        image.save(path, "WEBP", lossless=True, exact=True, method=6)
        manifest_path = folder / "manifest.json"
        manifest = assets.read_json(manifest_path)
        record = {"id": garment_id, "path": path.name, "width": 600, "height": 800,
                  "sha256": assets.digest(path),
                  "method": "Reference-conditioned generated garment-only jacket; aspect-preserving cutout, not the actual owned garment photograph."}
        if edition:
            record["opaqueSourceSHA256"] = assets.digest(products / path.name)
        else:
            record.update({"source": master.relative_to(products).as_posix(),
                           "sourceMasterSHA256": assets.digest(master), "outputPlacement": placement})
            manifest["sources"] = [entry for entry in manifest["sources"] if entry["path"] != record["source"]] + [{
                "path": record["source"], "sha256": assets.digest(master),
                "width": Image.open(master).width, "height": Image.open(master).height,
                "tool": "image_generation", "imageId": f"sha256:{assets.digest(master)}",
                "references": [], "promptSummary": (
                    "Face-free reference-conditioned orange/black closed zip bomber jacket, garment only; no front red spiral."
                    if args.look == "naruto" else
                    "Face-free reference-conditioned sage/navy hooded zip jacket, flat printed vest graphics, actual diagonal zip hip pockets, red upper-sleeve spirals; garment only."),
                "provenance": "Generated public-safe product approximation; original retail references remain private.",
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
    photo = public / "editorial" / "cosplay-templates" / f"{args.look}.webp"
    frame.save(photo, "WEBP", lossless=True, exact=True, method=6)
    templates_path = ROOT / "src" / "outfit-photo-templates.json"
    templates = assets.read_json(templates_path)
    key = f"cosplay-{args.look}"
    templates[key] = {
        "family": f"{key}-untucked", "photo": photo.relative_to(public).as_posix(),
        "sha256": assets.digest(photo), "masks": {}, "fixedPhotograph": True,
        "limits": (
            "ONE UNCHANGED NARUTO PHOTOGRAPH / Owner-directed exception: selecting either owned black cargo item never recolours or changes this image. Corrected crossed two-finger hand sign and foreground smoke are retained exactly. The pictured gathered-cuff joggers are not the straight cargo jeans' actual geometry; selected product boards show the chosen garment. Jacket fabric, details, dyes and personal fit remain approximate. Closed zipped jacket, free hem, no visible inner. Smoke and shoes are display styling, not inventory. Not a new dedicated exact-outfit editorial or actual-wear evidence."
            if args.look == "naruto" else
            f"ONE UNCHANGED KAKASHI PHOTOGRAPH / {look['note']} Not a new dedicated exact-outfit editorial or actual-wear evidence."),
    }
    assets.save_json(templates_path, templates)
    assets.save_json(revisions_path, revisions)
    assets.save_json(products / f"{args.look}-provenance.json", {
        "requestStartedAt": "2026-12-23T00:04:35.608+05:30" if args.look == "naruto" else "2026-12-23T00:59:22.607+05:30",
        "garment": records, "outlined": outline_record,
        "base": {**templates[key], "nativeDimensions": source_size,
                 "nativeMasterSHA256": assets.digest(args.photo)},
        "ownerCorrections": [
            "The original hand seal was rejected. Cross both extended index/middle-finger pairs like the replacement drawing.",
            "Smoke must visibly pass between camera and model, not remain only behind or at frame edges.",
            "For Naruto only, select existing black cargo items without changing the photograph; no separate image variants.",
        ] if args.look == "naruto" else [
            "Owner explicitly confirms that the supplied sage/navy jacket has a hood.",
            "Requested lower-face mask, supplied airborne pose, blue sparks from the right hand, other eye shut and scarred eye open with red Sharingan.",
            "Like Naruto, both existing black cargo choices share one unchanged photograph; no separate image variants.",
        ],
        "scope": "One generated garment-only product, one unchanged shared fictional-adult photographic preview, two selectable black cargos; zero new exact-outfit editorials or personal ratings.",
        "poseUniqueness": "Paused by owner; not checked.",
    })
    sheet = Image.new("RGB", (1050, 500), "#e8e4dc")
    draw = ImageDraw.Draw(sheet)
    for index, (label, image) in enumerate([
        ("Product / opaque", opaque),
        ("Product / transparent", cutout),
        ("Product / white contour", Image.open(products / "outlined" / outline_record["path"])),
        (f"One fixed {look['name']} photo", frame),
    ]):
        image = image.convert("RGBA")
        thumb = ImageOps.contain(image, (260, 460), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (index * 262 + (260 - thumb.width) // 2, 0), thumb)
        draw.text((index * 262 + 2, 466), label, fill="black")
    sheet.save(work / "product-fixed-photo-review.jpg", quality=95)
    print(f"Prepared {look['name']} only: review the product editions and unchanged photo. No recolouring masks or pose-uniqueness checks.")


if __name__ == "__main__":
    main()
