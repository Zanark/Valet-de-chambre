"""Export reviewed photo panels, preserving their aspect ratio inside 3:4 frames."""

import argparse
import hashlib
import json
from pathlib import Path
import runpy

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "editorial" / "combinations"
SOURCES = PUBLIC / "sources"
RECEIPT = SOURCES / "editorial-covers.json"
LAYOUT = SOURCES / "editorial-panel-layouts.json"
BATCHES = runpy.run_path(str(Path(__file__).with_name("render-editorial-scenes.py")))["BATCHES"]
BATCHES["white-half-sleeve"] = [
    f"white-half-sleeve--{bottom}--{hem}"
    for hem in ("untucked", "tucked") for bottom in ("black-cargos", "blue-jeans")
]
BATCHES["white-lilac-denim"] = ["lilac-tee--blue-jeans--cloud-white"]
CASTING = {
    "single-top": "Single-top casual",
    "henley": "Henley casual",
    "skater": "Skater fashion",
    "half-sleeve": "Oversized Half Sleeve",
}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def panel_boxes(batch, edition, source, image):
    layout = json.loads(LAYOUT.read_text("utf-8"))["batches"][batch][edition]
    if sha(source) not in (layout["sha256"], layout["inputSHA256"]) or list(image.size) != layout["size"]:
        raise ValueError(f"{batch}/{edition}: source changed; review its panel boundaries before exporting.")
    boxes = layout["boxes"]
    if len(boxes) != len(BATCHES[batch]):
        raise ValueError(f"{batch}/{edition}: missing reviewed panel boundaries.")
    for box in boxes:
        if len(box) != 4 or any(type(value) is not int for value in box):
            raise ValueError(f"{batch}/{edition}: panel boundaries must be four integer coordinates.")
        left, top, right, bottom = box
        if not (0 <= left < right <= image.width and 0 <= top < bottom <= image.height):
            raise ValueError(f"{batch}/{edition}: panel boundary is outside the source.")
    for i, a in enumerate(boxes):
        for b in boxes[i + 1:]:
            if max(a[0], b[0]) < min(a[2], b[2]) and max(a[1], b[1]) < min(a[3], b[3]):
                raise ValueError(f"{batch}/{edition}: reviewed panels overlap.")
    return boxes


def frame_panel(image, box):
    cropped = image.crop(box)
    content = ImageOps.contain(cropped, (600, 800), Image.Resampling.LANCZOS)
    left, top = (600 - content.width) // 2, (800 - content.height) // 2
    panel = Image.new("RGB", (600, 800), cropped.getpixel((0, 0)))
    panel.paste(content, (left, top))
    return panel, [left, top, left + content.width, top + content.height]


def publish(batch, clean, cover, titles):
    cells = len(BATCHES[batch])
    if len(titles) != cells:
        raise ValueError(f"{batch} needs exactly {cells} outfit titles.")
    presentation = SOURCES / "editorial-presentations.json"
    if presentation.exists():
        active = {row["path"] for row in json.loads(presentation.read_text("utf-8"))["outputs"]}
        affected = {f"{folder}/{identity}.webp" for identity in BATCHES[batch] for folder in ("editorial", "covers")}
        if active & affected:
            raise ValueError(f"{batch}: active photographic/brand replacements exist; historical sheets must not overwrite them.")
    images = [Image.open(path).convert("RGB") for path in (clean, cover)]
    for image in images:
        if image.width * 4 != image.height * 3 or image.width % 2 or image.height % 2:
            raise ValueError("Both source sheets must have even dimensions and exact 3:4 framing. Regenerate; do not crop or stretch.")
        if image.width < 1000:
            raise ValueError("Use full-resolution generated sheets.")
    if images[0].size != images[1].size:
        raise ValueError("Paired sheets must have identical dimensions.")
    boxes = {edition: panel_boxes(batch, edition, source, image)
             for edition, source, image in zip(("clean", "cover"), (clean, cover), images)}
    receipt = json.loads(RECEIPT.read_text("utf-8")) if RECEIPT.exists() else {
        "edition": "paired-editorial-covers",
        "scope": "57 current owned compositions, including both hems, owned layers and the new white-waffle/lilac/denim composition. Historical unowned studies retain legacy art and identities.",
        "lettering": "VALET de CHAMBRE is the exact current masthead. Qualify deterministic lettering with render-editorial-brand.py; generated text is not trusted.",
        "limits": "Fictional adults and approximate garments, not actual fit, likeness or calibrated colour. Paired generation edits may alter small photographic details. Shoes and sets are styling, not inventory.",
        "qualification": "Art-authoring inspection only. Application checks, browser qualification, deployment monitoring and new PDF production/review remain owner-deferred.",
        "batches": {},
    }
    family = ("henley" if batch == "brown-waffle" else "half-sleeve" if batch.endswith("half-sleeve")
              else "skater" if batch.startswith("layered-") or batch == "white-lilac-denim" else "single-top")
    receipt["method"] = "Source-hash-bound, reviewed individual panel boundaries; no equal-quadrant assumption. Aspect-preserving contain inside 600x800 with a small solid edge-colour inset, never stretching or fill-cropping the subject."
    receipt["framing"] = {"path": "sources/editorial-panel-layouts.json", "sha256": sha(LAYOUT)}
    receipt["casting"] = {
        "brief": "Four distinct fictional adult Indian male models, one per application style family. Nationality is an explicit fictional brief, not inferred from appearance.",
        "referenceSHA256": "b5422b16b7e8bc837d3a9a512b00508953075dfdde6bd11cb8f7fe41bbcaaca2",
        "path": "sources/editorial-casting.webp",
        "sha256": sha(SOURCES / "editorial-casting.webp"),
        "order": "Top left Single-top; top right Henley; bottom left Skater; bottom right Oversized Half Sleeve.",
    }
    entry = {"titles": titles, "cast": family, "style": CASTING[family], "sources": {}, "outputs": []}
    for edition, source, image, folder in zip(("clean", "cover"), (clean, cover), images, ("editorial", "covers")):
        retained = SOURCES / f"cover-{batch}-{edition}.webp"
        input_sha = sha(source)
        previous = receipt.get("batches", {}).get(batch, {}).get("sources", {}).get(edition)
        if source.resolve() != retained.resolve():
            image.save(retained, lossless=True, method=6)
        entry["sources"][edition] = {
            "path": f"sources/{retained.name}", "sha256": sha(retained),
            "inputSHA256": previous["inputSHA256"] if previous and input_sha == previous["sha256"] else input_sha,
            "size": list(image.size),
        }
        output = PUBLIC / folder
        output.mkdir(exist_ok=True)
        for cell, (identity, title) in enumerate(zip(BATCHES[batch], titles)):
            box = boxes[edition][cell]
            panel, content_box = frame_panel(image, box)
            path = output / f"{identity}.webp"
            panel.save(path, quality=93, method=6)
            entry["outputs"].append({
                "path": f"{folder}/{path.name}", "title": title, "edition": edition,
                "cell": cell, "crop": list(box), "contentBox": content_box,
                "size": [600, 800], "sha256": sha(path),
            })
            if batch == "white-half-sleeve" and edition == "clean" and cell == 0:
                panel.crop((108, 144, 492, 656)).save(
                    PUBLIC.parent / "white-half-sleeve.webp", quality=94, method=6)
    receipt["batches"][batch] = entry
    count = sum(len(group["titles"]) for group in receipt["batches"].values())
    receipt["scope"] = f"{count} of 57 current owned compositions have paired clean/cover pictures. Historical unowned studies retain earlier art and identities."
    RECEIPT.write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    catalogue = {
        f"combinations/{item['path'][:-5]}": item["title"]
        for group in receipt["batches"].values() for item in group["outputs"]
        if item["edition"] == "clean"
    }
    (ROOT / "src" / "editorial-cover-catalogue.json").write_text(
        json.dumps(dict(sorted(catalogue.items())), indent=2) + "\n", encoding="utf-8")
    revisions = {
        f"combinations/{item['path'][:-5]}": item["sha256"][:12]
        for group in receipt["batches"].values() for item in group["outputs"]
    }
    revisions["white-half-sleeve"] = sha(PUBLIC.parent / "white-half-sleeve.webp")[:12]
    (ROOT / "src" / "editorial-image-revisions.json").write_text(
        json.dumps(dict(sorted(revisions.items())), indent=2) + "\n", encoding="utf-8")
    print(f"{batch}: {cells} paired outfits exported; {len(receipt['batches'])}/{len(BATCHES)} batches.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--reexport", action="store_true", help="Re-export retained sheets using reviewed, hash-bound layouts.")
    parser.add_argument("--batch", choices=BATCHES)
    parser.add_argument("--clean", type=Path)
    parser.add_argument("--cover", type=Path)
    parser.add_argument("--titles", nargs="+")
    args = parser.parse_args()
    if args.reexport:
        if any((args.batch, args.clean, args.cover, args.titles)):
            parser.error("--reexport cannot be combined with batch inputs.")
        batches = json.loads(RECEIPT.read_text("utf-8"))["batches"]
        for batch, entry in batches.items():
            publish(batch, PUBLIC / entry["sources"]["clean"]["path"],
                    PUBLIC / entry["sources"]["cover"]["path"], entry["titles"])
    else:
        if not all((args.batch, args.clean, args.cover, args.titles)):
            parser.error("Provide --batch, --clean, --cover and --titles, or use --reexport.")
        publish(args.batch, args.clean.resolve(strict=True), args.cover.resolve(strict=True), args.titles)
