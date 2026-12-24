"""Derive the five owner-confirmed Olive-cut sweatshirt colours without changing old art."""

from hashlib import sha256
import json
from pathlib import Path
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
PRODUCTS = PUBLIC / "editorial" / "garments"
WORK = ROOT / ".local" / "garment-onboarding" / "sweatshirt-colours-20261224"


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def save(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2) + "\n", encoding="utf-8")


def extend_manifest(path, additions):
    manifest = json.loads(path.read_text(encoding="utf-8"))
    ids = {entry["id"] for entry in additions}
    manifest["garments"] = [entry for entry in manifest["garments"] if entry["id"] not in ids] + additions
    save(path, manifest)


def main():
    config = json.loads((ROOT / "src" / "sweatshirt-colours.json").read_text(encoding="utf-8"))
    WORK.mkdir(parents=True, exist_ok=True)
    base = PRODUCTS / "transparent" / "olive-sweatshirt.webp"
    expected = "83226e469286f9d5282e27b83c6b6370e3ec6f43ae5063f269debe82bc89e602"
    if digest(base) != expected:
        raise ValueError("Restore the reviewed Olive transparent source; do not substitute another cut.")
    source = Image.open(base).convert("RGBA")
    rgba = np.array(source)
    rgb, alpha = rgba[:, :, :3], rgba[:, :, 3]
    luminance = rgb @ np.array([.2126, .7152, .0722])
    reference = np.median(luminance[alpha == 255])
    shading = (np.maximum(luminance, 1) / reference) ** .82
    opaque_rows, transparent_rows = [], []
    staging = WORK / "outline-input"
    staging.mkdir(exist_ok=True)
    for product in config["products"]:
        garment_id = product["id"]
        target = np.array(tuple(bytes.fromhex(product["color"][1:])), dtype=np.float64)
        coloured = np.uint8(np.clip(target[None, None, :] * shading[:, :, None], 0, 255))
        pixels = np.where(alpha[:, :, None] > 0, coloured, rgb)
        cutout = Image.fromarray(np.dstack((pixels, alpha)), "RGBA")
        transparent = PRODUCTS / "transparent" / f"{garment_id}.webp"
        cutout.save(transparent, "WEBP", lossless=True, quality=100, method=6, exact=True)
        opaque = PRODUCTS / f"{garment_id}.webp"
        Image.fromarray(pixels, "RGB").save(opaque, "WEBP", lossless=True, quality=100, method=6)
        method = "Local colour-only derivative of the reviewed generated Olive sweatshirt product. Owner confirms the same construction; supplied new pictures establish colour only. Shading and alpha retained, not a new AI generation or actual-owned photograph."
        transparent_rows.append({
            "id": garment_id, "path": transparent.name, "sha256": digest(transparent),
            "opaqueSourceSHA256": digest(opaque), "opaqueSHA256": digest(opaque),
            "colour": product["color"], "method": method,
            "base": "olive-sweatshirt.webp", "baseSHA256": expected,
        })
        opaque_rows.append({
            "id": garment_id, "path": opaque.name, "width": 600, "height": 800,
            "sha256": digest(opaque), "source": "sources/sweatshirt-olive-product.png",
            "sourceMasterSHA256": "49977f46246c52dd54088126ce270faf52ed384c6d2f2b8b1f0136c675ea8122",
            "method": method, "colourBaseSHA256": expected,
        })
        shutil.copy2(transparent, staging / transparent.name)
    save(staging / "manifest.json", {"garments": transparent_rows})
    outlined = WORK / "outline-output"
    subprocess.run([sys.executable, str(ROOT / "scripts" / "render-garment-outlines.py"),
                    "--source", str(staging), "--output", str(outlined)], check=True)
    outline_manifest = json.loads((outlined / "manifest.json").read_text(encoding="utf-8"))
    revisions_path = ROOT / "src" / "editorial-image-revisions.json"
    revisions = json.loads(revisions_path.read_text(encoding="utf-8"))
    for product, opaque, transparent, outline in zip(config["products"], opaque_rows, transparent_rows, outline_manifest["garments"]):
        garment_id = product["id"]
        shutil.copy2(outlined / outline["path"], PRODUCTS / "outlined" / outline["path"])
        revisions[f"garments/{garment_id}"] = opaque["sha256"][:12]
        revisions[f"garments/transparent/{garment_id}"] = transparent["sha256"][:12]
        revisions[f"garments/outlined/{garment_id}"] = outline["sha256"][:12]
    extend_manifest(PRODUCTS / "manifest.json", opaque_rows)
    extend_manifest(PRODUCTS / "transparent" / "manifest.json", transparent_rows)
    extend_manifest(PRODUCTS / "outlined" / "manifest.json", outline_manifest["garments"])
    save(revisions_path, revisions)
    save(PRODUCTS / "sweatshirt-colours-provenance.json", {
        "requestStartedAt": "2026-12-24T07:17:40.415+05:30",
        "constructionSource": config["constructionSource"], "baseSHA256": expected,
        "method": opaque_rows[0]["method"], "garments": opaque_rows,
        "transparent": transparent_rows, "outlined": outline_manifest["garments"],
        "limits": "Colours and geometry are approximate. No supplied commercial photograph was republished; its models, brands, fit, undershirts, trousers and shoes are not inventory. No new model editorial, fabric verification or personal fit claim.",
    })
    sheet = Image.new("RGB", (1250, 1020), "#eeeeea")
    draw = ImageDraw.Draw(sheet)
    for column, product in enumerate(config["products"]):
        image = Image.open(PRODUCTS / "outlined" / f"{product['id']}.webp").convert("RGBA")
        for row, background in enumerate(["#f3f0e9", "#232323"]):
            tile = Image.new("RGBA", (250, 500), background)
            tile.alpha_composite(image.resize((250, 333), Image.Resampling.LANCZOS), (0, 80))
            sheet.paste(tile.convert("RGB"), (column * 250, row * 510))
            draw.text((column * 250 + 8, row * 510 + 8), product["name"], fill="#111111" if row == 0 else "#eeeeee")
    sheet.save(WORK / "products-light-dark.jpg", quality=96)
    print(f"Prepared {len(config['products'])} Olive-cut products in three editions; old rasters untouched.")


if __name__ == "__main__":
    main()
