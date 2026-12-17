"""Add the requested lighter olive study without changing existing outfit pixels."""

import argparse
import hashlib
import json
from pathlib import Path
import runpy

import numpy as np
from PIL import Image, ImageDraw
from shirt_details import NECKLINES

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "editorial" / "combinations"
COLOUR = "#71664f"
recolour = runpy.run_path(str(ROOT / "scripts" / "render-dynamic-previews.py"))["recolour"]
save_exact = runpy.run_path(str(ROOT / "scripts" / "refine-garment-previews.py"))["save_exact"]


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def render(check=False):
    manifest_path = OUTPUT / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    originals = [o for o in manifest["outputs"] if not o["path"].endswith("--light-olive.webp")]
    before_hashes = {o["path"]: digest(OUTPUT / o["path"]) for o in originals}
    records, outputs, contact = [], [], []
    for bottom in ("black-cargos", "blue-jeans"):
        entry = next(o for o in originals if o["path"] == f"layered/white-tee--{bottom}--charcoal.webp")
        mask_path = OUTPUT / "sources" / f"{entry['source']}-outer.png"
        source = OUTPUT / entry["path"]
        target = OUTPUT / f"layered/white-tee--{bottom}--light-olive.webp"
        before = np.array(Image.open(source).convert("RGBA"))
        mask = np.array(Image.open(mask_path)) > 0
        after = before.copy()
        after[..., :3] = recolour(before[..., :3], np.uint8(mask) * 255, COLOUR)
        if not np.array_equal(before[~mask], after[~mask]) or not np.array_equal(before[..., 3], after[..., 3]):
            raise RuntimeError("Olive correction escaped the outer mask")
        if check:
            if not np.array_equal(np.array(Image.open(target).convert("RGBA")), after):
                raise RuntimeError(f"Olive preview differs: {bottom}")
        else:
            save_exact(after, target)
        outputs.append({"path": target.relative_to(OUTPUT).as_posix(), "sha256": digest(target), "source": entry["source"]})
        records.append({"path": outputs[-1]["path"], "sha256": digest(target), "input": entry["path"],
                        "inputSha256": digest(source), "mask": mask_path.relative_to(OUTPUT).as_posix(),
                        "maskSha256": digest(mask_path), "alphaUnchanged": True, "outsideMaskRgbaUnchanged": True})
        contact.extend((Image.fromarray(before), Image.fromarray(after)))
    card_source = OUTPUT.parent / "reference-short-tee.webp"
    card = np.array(Image.open(card_source).convert("RGBA"))
    card_mask = np.array(Image.open(OUTPUT / "sources" / "collection--reference-short-tee-neutral-charcoal.png")) > 0
    card[..., :3] = recolour(card[..., :3], np.uint8(card_mask) * 255, COLOUR)
    card_target = OUTPUT.parent / "light-olive-half-sleeve-reference.webp"
    if check:
        if not np.array_equal(np.array(Image.open(card_target).convert("RGBA")), card):
            raise RuntimeError("Olive reference card differs")
    else:
        save_exact(card, card_target)
    if any(digest(OUTPUT / path) != value for path, value in before_hashes.items()):
        raise RuntimeError("An existing preview changed")
    receipt = {"edition": "product-reference-olive-2026-12-17", "colour": COLOUR,
               "supersedes": "The initial pale-green study in bfc95f4; the owner supplied actual shirt references and requested the shared crossed V stitching.",
               "method": "Shared linear-light, luminance-preserving recolouring on the existing outer-only masks; exact lossless RGBA.",
               "ownership": "Requested colour preview only. No new owned garment; old dark olive and charcoal retained.",
               "outputs": records, "unchangedByOliveRecolour": before_hashes,
               "referenceCard": {"path": card_target.name, "sha256": digest(card_target)},
               "limits": "Approximate illustrated colour, not calibrated cloth, fit or owner likeness."}
    if not check:
        old_count = len(manifest["outputs"]) - len(originals)
        manifest["outputs"] = originals + outputs
        manifest["compatibleIdentities"] += len(outputs) - old_count
        manifest["distinctPreviewImages"] = len(manifest["outputs"])
        manifest["lightOliveEdition"] = "sources/light-olive.json"
        manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        (OUTPUT / "sources" / "light-olive.json").write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
        neckline_path = OUTPUT / "sources" / "crossed-v.json"
        neckline = json.loads(neckline_path.read_text(encoding="utf-8"))
        neckline["outputs"] = [
            {"path": o["path"], "sha256": o["sha256"]}
            for o in manifest["outputs"] if o["source"] in NECKLINES
            and (o["path"].startswith(("short/", "short-tucked/", "layered/white-tee--")))
            and ("charcoal" in o["path"] or o["path"].endswith("--light-olive.webp"))
        ]
        neckline["cards"] = [
            {"path": name, "sha256": digest(OUTPUT.parent / name)}
            for name in ("charcoal-half-sleeve.webp", "reference-short-tee.webp", card_target.name)
        ]
        neckline_path.write_text(json.dumps(neckline, indent=2) + "\n", encoding="utf-8")
        by_path = {o["path"]: o["sha256"] for o in manifest["outputs"]}
        for name in ("neutral-cloth.json", "owned-short-hems.json"):
            stage_path = OUTPUT / "sources" / name
            stage = json.loads(stage_path.read_text(encoding="utf-8"))
            stage["crossedVEdition"] = "crossed-v.json"
            for entry in stage["outputs"]:
                entry["sha256"] = by_path[entry["path"]]
            for entry in outputs:
                if entry["path"] in stage.get("unchangedOutputs", {}):
                    stage["unchangedOutputs"][entry["path"]] = entry["sha256"]
            stage_path.write_text(json.dumps(stage, indent=2) + "\n", encoding="utf-8")
        provenance_path = OUTPUT.parent / "PROVENANCE.json"
        provenance = json.loads(provenance_path.read_text(encoding="utf-8"))
        provenance["lightOliveStudy"] = {
            "receipt": "combinations/sources/light-olive.json", "script": "scripts/render-olive-outer.py",
            "ownership": receipt["ownership"], "method": receipt["method"],
            "referenceCorrection": "Six supplied private product views show a muted brown-khaki olive and crossed V stitching below the crew neck on both colours. Commercial-photo pixels are not published.",
            "necklineReceipt": "combinations/sources/crossed-v.json",
        }
        provenance_path.write_text(json.dumps(provenance, indent=2) + "\n", encoding="utf-8")
        sheet = Image.new("RGB", (900, 330), "#eeeae1")
        draw = ImageDraw.Draw(sheet)
        for i, image in enumerate(contact):
            image.thumbnail((225, 300))
            sheet.paste(image, (225 * i, 24), image)
            draw.text((225 * i + 8, 6), ("Cargo" if i < 2 else "Denim") + (" / charcoal" if i % 2 == 0 else " / light olive"), fill="#222222")
        (ROOT / ".local").mkdir(exist_ok=True)
        sheet.save(ROOT / ".local" / "light-olive-review.jpg")
    print(json.dumps({"check": check, "newPreviews": len(outputs), "existingPreviewsUnchanged": len(originals), "colour": COLOUR}))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    render(parser.parse_args().check)
