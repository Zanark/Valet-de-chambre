"""Publish generated full-room panels without extracting people or repainting clothes.

Legacy cutout renderers remain for historical art. This separate namespace is
never an input to their colour masks or hand-drawn neckline pipeline.
"""

import argparse
import hashlib
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "editorial"
OUTPUT = PUBLIC / "combinations" / "editorial"
SOURCES = PUBLIC / "combinations" / "sources"
RECEIPT = SOURCES / "editorial-scenes.json"
BOTTOMS = ("black-cargos", "blue-jeans")
LONGS = ("white-tee", "sand-tee", "charcoal-tee", "lilac-tee", "red-tee",
         "brown-waffle", "grey-ribbed")
HALVES = ("charcoal-half-sleeve", "olive-half-sleeve")


def single(top, half=False):
    hems = ("untucked", "tucked") if half else ("tucked", "untucked")
    return [f"{top}--{bottom}--{hem}" for hem in hems for bottom in BOTTOMS]


def layered(*tops):
    return [f"{top}--{bottom}--charcoal" for top in tops for bottom in BOTTOMS]


BATCHES = {
    **{top: single(top) for top in LONGS},
    **{top: single(top, half=True) for top in HALVES},
    "layered-white": [
        *layered("white-tee"),
        *(f"white-tee--{bottom}--light-olive" for bottom in BOTTOMS),
    ],
    "layered-warm": layered("sand-tee", "brown-waffle"),
    "layered-cool": layered("charcoal-tee", "lilac-tee"),
    "layered-detail": layered("red-tee", "grey-ribbed"),
}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def render(batch, source):
    OUTPUT.mkdir(parents=True, exist_ok=True)
    sheet = Image.open(source).convert("RGB")
    if min(sheet.size) < 800:
        raise ValueError("A full-resolution generated sheet is required.")
    retained = SOURCES / f"editorial-{batch}.webp"
    sheet.save(retained, lossless=True, method=6)
    receipt = json.loads(RECEIPT.read_text("utf-8")) if RECEIPT.exists() else {
        "edition": "owned-room-editorials-2026-12-18",
        "method": "Reference-conditioned generation of complete opaque rooms, then individual panel cropping and aspect-preserving resizing. No body extraction, recolouring, drawn neckline overlays or runtime AI.",
        "scope": "All supported owned catalogue pictures. Historical unowned colour studies retain legacy art and identities.",
        "brief": "Fictional adult brown-skinned Indian male models. Every panel has its own set, pose and dynamic lighting. Preserve exact selected tops, trousers and hem. White sneakers and furnishings are reference styling, not inventory. Crew-neck half sleeves use small tonal crossed-V stitching aligned to the collar, not a V-neck opening or floating X. Product references guide approximate colour and construction, not calibrated dye, sizing, personal likeness or fit.",
        "references": "Owner-supplied charcoal, khaki-olive and grey-white product views stay private and are not copied into this source package. Other garment references are prior generated studies.",
        "review": "Generated contact sheets inspected during authoring. No browser qualification or owner acceptance; application validation and deployment observation remain owner-deferred.",
        "batches": {},
        "outputs": [],
    }
    new_outputs = []
    for cell, identity in enumerate(BATCHES[batch]):
        col, row = cell % 2, cell // 2
        # Remove generated contact-sheet dividers, not the room or silhouette.
        box = (col * sheet.width // 2 + 4, row * sheet.height // 2 + 4,
               (col + 1) * sheet.width // 2 - 4,
               (row + 1) * sheet.height // 2 - 4)
        panel = sheet.crop(box)
        panel = panel.resize((600, round(panel.height * 600 / panel.width)),
                             Image.Resampling.LANCZOS)
        path = OUTPUT / f"{identity}.webp"
        panel.save(path, quality=92, method=6)
        new_outputs.append({
            "path": f"editorial/{path.name}", "sha256": sha(path),
            "source": f"editorial-{batch}", "cell": cell,
            "crop": list(box), "size": list(panel.size),
        })
        if batch in HALVES and cell == 0:
            w, h = panel.size
            card = panel.crop((round(w * .14), round(h * .10),
                               round(w * .86), round(h * .57)))
            card.save(PUBLIC / f"{batch}.webp", quality=94, method=6)
    receipt["batches"][batch] = {
        "path": f"sources/{retained.name}", "sha256": sha(retained),
        "inputSHA256": sha(source), "size": list(sheet.size),
        "cellOrder": "top-left, top-right, bottom-left, bottom-right",
        "outputs": BATCHES[batch],
    }
    replaced = {item["path"] for item in new_outputs}
    receipt["outputs"] = sorted([
        *(item for item in receipt["outputs"] if item["path"] not in replaced),
        *new_outputs,
    ], key=lambda item: item["path"])
    RECEIPT.write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    print(f"{batch}: published four full-room photographs; {len(receipt['outputs'])}/52 authored.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--batch", required=True, choices=BATCHES)
    parser.add_argument("--sheet", required=True, type=Path)
    args = parser.parse_args()
    render(args.batch, args.sheet.resolve(strict=True))
