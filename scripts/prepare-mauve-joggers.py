"""Derive the owner's same-fit mauve colour from the reviewed grey cargo product."""

from datetime import datetime
from hashlib import sha256
import json
from pathlib import Path
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
PRODUCTS = ROOT / "public" / "editorial" / "garments"
WORK = ROOT / ".local" / "garment-onboarding" / "mauve-cargo-joggers"
ID = "mauve-cargo-joggers"
COLOUR = "#8c7686"
SOURCE_HASH = "b658f8440374a1bb0bb44bc606351af4ec1d61c8173b06f7b4d96989c78cbfaa"


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def save(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2) + "\n", encoding="utf-8")


def raster(path, image):
    temporary = path.with_suffix(".candidate" + path.suffix)
    image.save(temporary, **({"format": "WEBP", "lossless": True, "quality": 100,
                              "method": 6, "exact": True} if path.suffix == ".webp" else {}))
    if path.exists() and digest(path) != digest(temporary):
        temporary.unlink()
        raise ValueError(f"Refusing to overwrite changed immutable output: {path}")
    temporary.replace(path)


def main():
    WORK.mkdir(parents=True, exist_ok=True)
    source = PRODUCTS / "revisions" / "grey-cargo-joggers-clean-v2-transparent.webp"
    if digest(source) != SOURCE_HASH:
        raise ValueError("Restore the exact reviewed grey same-fit source; do not substitute another cut.")
    before = {str(path.relative_to(ROOT)): digest(path) for path in PRODUCTS.rglob("*")
              if path.is_file() and path.suffix in (".webp", ".png")}
    pixels = np.array(Image.open(source).convert("RGBA"))
    original = pixels.copy()
    rgb = pixels[:, :, :3].astype(float) / 255
    linear = np.where(rgb <= .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4)
    luminance = linear @ np.array([.2126, .7152, .0722])
    reference = float(np.median(luminance[pixels[:, :, 3] == 255]))
    target = np.array(tuple(bytes.fromhex(COLOUR[1:])), dtype=float) / 255
    target = np.where(target <= .04045, target / 12.92, ((target + .055) / 1.055) ** 2.4)
    shading = (luminance / reference) ** .8
    replacement = target * shading[:, :, None] / (1 + target * (shading[:, :, None] - 1))
    srgb = np.where(replacement <= .0031308, replacement * 12.92,
                    1.055 * np.maximum(replacement, 0) ** (1 / 2.4) - .055)
    hardware = np.zeros(luminance.shape, dtype=bool)
    for left, top, right, bottom in ((280, 110, 295, 147), (307, 110, 324, 147)):
        patch = rgb[top:bottom, left:right]
        hardware[top:bottom, left:right] = (np.ptp(patch, axis=2) < .08) & (patch.mean(axis=2) > .65)
    cloth = (pixels[:, :, 3] > 0) & ~hardware
    pixels[:, :, :3][cloth] = np.rint(np.clip(srgb, 0, 1) * 255).astype(np.uint8)[cloth]
    assert np.array_equal(pixels[:, :, 3], original[:, :, 3])
    assert np.array_equal(pixels[~cloth], original[~cloth])
    cutout = Image.fromarray(pixels)
    native = PRODUCTS / "sources" / f"{ID}-colour-v1.png"
    transparent = PRODUCTS / "transparent" / f"{ID}.webp"
    opaque = PRODUCTS / f"{ID}.webp"
    raster(native, cutout)
    raster(transparent, cutout)
    background = Image.new("RGBA", cutout.size, "white")
    background.alpha_composite(cutout)
    raster(opaque, background.convert("RGB"))
    stage = WORK / "outline-input"
    stage.mkdir(exist_ok=True)
    shutil.copy2(transparent, stage / transparent.name)
    save(stage / "manifest.json", {"garments": [{"id": ID, "path": transparent.name, "sha256": digest(transparent)}]})
    output = WORK / "outline-output"
    subprocess.run([sys.executable, str(ROOT / "scripts" / "render-garment-outlines.py"),
                    "--source", str(stage), "--output", str(output)], check=True)
    outlined = PRODUCTS / "outlined" / f"{ID}.webp"
    raster(outlined, Image.open(output / outlined.name))
    outline = json.loads((output / "manifest.json").read_text(encoding="utf-8"))["garments"][0]
    method = ("Local linear-light colour-only derivative of the reviewed grey cargo-jogger product, "
              "not new AI generation or an actual-owned photograph. Owner confirms existing fit; "
              "supplied pictures establish colour only. Approximate dusty mauve #8c7686, median "
              "opaque-cloth luminance, exponent0.8 and bounded channel mapping. Baggy two-plus-one "
              "pockets, drawstring waist, gathered cuffs, folds, seams, original alpha and bounded "
              "neutral aglet highlights retained. No blur, vector art, person or invented construction.")
    opaque_entry = {"id": ID, "path": opaque.name, "width": 600, "height": 800,
                    "sha256": digest(opaque), "source": f"sources/{native.name}",
                    "sourceSHA256": digest(native), "method": method}
    transparent_entry = {"id": ID, "path": transparent.name, "width": 600, "height": 800,
                         "sha256": digest(transparent), "source": f"../sources/{native.name}",
                         "sourceSHA256": digest(native), "opaqueSourceSHA256": digest(opaque), "method": method}
    for directory, entry in (("", opaque_entry), ("transparent", transparent_entry), ("outlined", outline)):
        path = PRODUCTS / directory / "manifest.json"
        manifest = json.loads(path.read_text(encoding="utf-8"))
        manifest["garments"] = [old for old in manifest["garments"] if old["id"] != ID] + [entry]
        if not directory:
            manifest["sources"] = [old for old in manifest["sources"] if old["path"] != f"sources/{native.name}"] + [
                {"path": f"sources/{native.name}", "sha256": digest(native),
                 "width": 600, "height": 800, "method": method}]
        save(path, manifest)
    revision_path = ROOT / "src" / "editorial-image-revisions.json"
    revisions = json.loads(revision_path.read_text(encoding="utf-8"))
    for prefix, entry in (("garments", opaque_entry), ("garments/transparent", transparent_entry), ("garments/outlined", outline)):
        revisions[f"{prefix}/{ID}"] = entry["sha256"][:12]
    save(revision_path, revisions)
    changed = [path for path, old in before.items() if not (ROOT / path).exists() or digest(ROOT / path) != old]
    if changed:
        raise ValueError(f"Historical raster changed: {changed}")
    receipt = {"schemaVersion": 1, "garmentId": ID, "createdAt": datetime.now().astimezone().isoformat(),
               "colour": COLOUR, "method": method, "source": {"path": str(source.relative_to(PRODUCTS)), "sha256": SOURCE_HASH},
               "derivative": {"path": f"sources/{native.name}", "sha256": digest(native),
                              "alphaUnchanged": True, "unmaskedPixelsUnchanged": True,
                              "hardwarePixelsProtected": int(hardware.sum())},
               "assets": {"opaque": opaque_entry, "transparent": transparent_entry, "outlined": outline},
               "review": {"state": "pending", "humanAcceptance": "not established"},
               "limits": ["Supplied commercial models, tops and footwear are not inventory.",
                          "Only colour changes; retain the existing owner-confirmed baggy two-plus-one-pocket construction.",
                          "Size, fibre, weight, dimensions, dye calibration and personal fit unknown.",
                          "No new model editorial, personal stars or pose verification."]}
    save(PRODUCTS / "sources" / f"{ID}-colour-v1.json", receipt)
    save(WORK / "product-preparation.json", {**receipt, "oldRasterCount": len(before), "oldRastersChanged": changed})
    sheet = Image.new("RGB", (1800, 880), "#d8d8d8")
    draw = ImageDraw.Draw(sheet)
    for index, (label, file, backdrop) in enumerate((
            ("Opaque photographic colour variant", opaque, "#f5f4ef"),
            ("Original alpha on dark", transparent, "#232323"),
            ("White contour on light", outlined, "#f5f4ef"))):
        tile = Image.new("RGBA", (600, 800), backdrop)
        tile.alpha_composite(Image.open(file).convert("RGBA"))
        sheet.paste(tile.convert("RGB"), (600 * index, 48))
        draw.text((600 * index + 16, 16), label, fill="#141414")
    draw.text((16, 860), "Dusty mauve #8c7686 | Owner-confirmed existing fit; colour only | Generated-source approximation", fill="#141414")
    sheet.save(WORK / "product-review.png")
    print(json.dumps({"garmentId": ID, "assets": receipt["assets"], "historicalRastersPreserved": len(before),
                      "alphaUnchanged": True, "unmaskedPixelsUnchanged": True}))


if __name__ == "__main__":
    main()
