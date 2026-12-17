"""Export paired generated clean photos and lettered covers without content cropping."""

import argparse
import hashlib
import json
from pathlib import Path
import runpy

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "editorial" / "combinations"
SOURCES = PUBLIC / "sources"
RECEIPT = SOURCES / "editorial-covers.json"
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


def publish(batch, clean, cover, titles):
    cells = len(BATCHES[batch])
    if len(titles) != cells:
        raise ValueError(f"{batch} needs exactly {cells} outfit titles.")
    images = [Image.open(path).convert("RGB") for path in (clean, cover)]
    for image in images:
        if image.width * 4 != image.height * 3 or image.width % 2 or image.height % 2:
            raise ValueError("Both source sheets must have even dimensions and exact 3:4 framing. Regenerate; do not crop or stretch.")
        if image.width < 1000:
            raise ValueError("Use full-resolution generated sheets.")
    if images[0].size != images[1].size:
        raise ValueError("Paired sheets must have identical dimensions.")
    receipt = json.loads(RECEIPT.read_text("utf-8")) if RECEIPT.exists() else {
        "edition": "paired-editorial-covers",
        "scope": "57 current owned compositions, including both hems, owned layers and the new white-waffle/lilac/denim composition. Historical unowned studies retain legacy art and identities.",
        "method": "Generated four-panel 3:4 sheets, paired clean-gallery and lettered-preview editions. Exact quadrant extraction and uniform 600x800 export only. No subject cropping, letter hiding, CSS cover overlays, blurred gutters or runtime generation.",
        "lettering": "VALET / de / CHAMBERE follows the supplied artwork brief; existing application identity remains Valet de chambre. Headlines name the pictured outfit, not a generic Texture after dark slogan.",
        "limits": "Fictional adults and approximate garments, not actual fit, likeness or calibrated colour. Paired generation edits may alter small photographic details. Shoes and sets are styling, not inventory.",
        "qualification": "Art-authoring inspection only. Application checks, browser qualification, deployment monitoring and new PDF production/review remain owner-deferred.",
        "batches": {},
    }
    family = ("henley" if batch == "brown-waffle" else "half-sleeve" if batch.endswith("half-sleeve")
              else "skater" if batch.startswith("layered-") or batch == "white-lilac-denim" else "single-top")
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
        image.save(retained, lossless=True, method=6)
        entry["sources"][edition] = {
            "path": f"sources/{retained.name}", "sha256": sha(retained),
            "inputSHA256": sha(source), "size": list(image.size),
        }
        output = PUBLIC / folder
        output.mkdir(exist_ok=True)
        for cell, (identity, title) in enumerate(zip(BATCHES[batch], titles)):
            col, row = cell % 2, cell // 2
            box = (0, 0, image.width, image.height) if cells == 1 else (
                col * image.width // 2, row * image.height // 2,
                (col + 1) * image.width // 2, (row + 1) * image.height // 2)
            panel = image.crop(box).resize((600, 800), Image.Resampling.LANCZOS)
            path = output / f"{identity}.webp"
            panel.save(path, quality=93, method=6)
            entry["outputs"].append({
                "path": f"{folder}/{path.name}", "title": title, "edition": edition,
                "cell": cell, "crop": list(box), "size": [600, 800], "sha256": sha(path),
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
    print(f"{batch}: {cells} paired outfits exported; {len(receipt['batches'])}/{len(BATCHES)} batches.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--batch", required=True, choices=BATCHES)
    parser.add_argument("--clean", required=True, type=Path)
    parser.add_argument("--cover", required=True, type=Path)
    parser.add_argument("--titles", required=True, nargs="+")
    args = parser.parse_args()
    publish(args.batch, args.clean.resolve(strict=True), args.cover.resolve(strict=True), args.titles)
