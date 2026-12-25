"""Stage a same-fit sand product and hash chain without changing shared assets."""

from datetime import datetime
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / ".local" / "garment-onboarding" / "sand-cargo-joggers"
ID = "sand-cargo-joggers"
COLOUR = "#b09a7c"
SOURCE = ROOT / "public" / "editorial" / "garments" / "revisions" / "grey-cargo-joggers-clean-v2-transparent.webp"
SOURCE_HASH = "b658f8440374a1bb0bb44bc606351af4ec1d61c8173b06f7b4d96989c78cbfaa"
REFERENCE = Path(r"C:\Users\mishrad\AppData\Local\Temp\copilot-image-1d51b8.png")
REFERENCE_HASH = "4433c3f9163737038ebbf4af61ba41bad5a96eeebf50766f05837ea84e21a732"


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def save(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2) + "\n", encoding="utf-8")


def raster(path, image):
    path.parent.mkdir(parents=True, exist_ok=True)
    candidate = path.with_suffix(".candidate" + path.suffix)
    image.save(candidate, **({"format": "WEBP", "lossless": True, "quality": 100,
                             "method": 6, "exact": True} if path.suffix == ".webp" else {}))
    if path.exists() and digest(path) != digest(candidate):
        candidate.unlink()
        raise ValueError(f"Refusing to replace changed immutable output: {path}")
    candidate.replace(path)


def derive(source):
    original = np.array(source.convert("RGBA"))
    if original.shape != (800, 600, 4):
        raise ValueError("Expected reviewed native600x800 source, not a resized substitute.")
    pixels = original.copy()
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
    if not np.array_equal(pixels[:, :, 3], original[:, :, 3]) or not np.array_equal(pixels[~cloth], original[~cloth]):
        raise ValueError("Colour derivative changed alpha or protected non-cloth pixels.")
    return Image.fromarray(pixels), int(hardware.sum())


def main():
    if not SOURCE.exists() or digest(SOURCE) != SOURCE_HASH:
        raise ValueError("Parent must restore exact reviewed grey source; this script never restores assets.")
    if not REFERENCE.exists() or digest(REFERENCE) != REFERENCE_HASH:
        raise ValueError("Colour reference missing or changed; do not silently replace owner evidence.")
    WORK.mkdir(parents=True, exist_ok=True)
    reference_copy = WORK / "sand-colour-reference.png"
    if reference_copy.exists() and digest(reference_copy) != REFERENCE_HASH:
        raise ValueError("Private reference copy changed.")
    reference_copy.write_bytes(REFERENCE.read_bytes())
    with Image.open(SOURCE) as source:
        cutout, protected = derive(source)
    products = WORK / "products"
    native = products / "sources" / f"{ID}-colour-v1.png"
    transparent = products / "transparent" / f"{ID}.webp"
    opaque = products / f"{ID}.webp"
    raster(native, cutout)
    raster(transparent, cutout)
    background = Image.new("RGBA", cutout.size, "white")
    background.alpha_composite(cutout)
    raster(opaque, background.convert("RGB"))
    method = ("Local linear-light colour-only derivative of reviewed grey cargo-jogger product; "
              "owner confirms same fit. Sand reference is colour-only, not construction. "
              "Approximate #b09a7c, opaque-cloth median luminance, exponent0.8 and bounded channel "
              "mapping retain folds, seams, baggy two-plus-one pockets, gathered cuffs, waist, "
              "original alpha and neutral aglet highlights. No blur, person or invented construction. "
              "Not new AI generation or a photograph of the actual owned garment.")
    opaque_entry = {"id": ID, "path": opaque.name, "width": 600, "height": 800,
                    "sha256": digest(opaque), "source": f"sources/{native.name}",
                    "sourceSHA256": digest(native), "method": method}
    transparent_entry = {"id": ID, "path": transparent.name, "width": 600, "height": 800,
                         "sha256": digest(transparent), "source": f"../sources/{native.name}",
                         "sourceSHA256": digest(native), "opaqueSourceSHA256": digest(opaque), "method": method}
    save(products / "transparent" / "manifest.json", {"garments": [transparent_entry]})
    subprocess.run([sys.executable, str(ROOT / "scripts" / "render-garment-outlines.py"),
                    "--source", str(products / "transparent"), "--output", str(products / "outlined")], check=True)
    outlined = products / "outlined" / f"{ID}.webp"
    outline = json.loads((outlined.parent / "manifest.json").read_text(encoding="utf-8"))["garments"][0]
    save(products / "manifest.json", {"garments": [opaque_entry], "sources": [{
        "path": f"sources/{native.name}", "sha256": digest(native), "width": 600, "height": 800, "method": method}]})
    additions = {"opaque": opaque_entry, "transparent": transparent_entry, "outlined": outline}
    revisions = {f"garments{suffix}/{ID}": entry["sha256"][:12]
                 for suffix, entry in (("", opaque_entry), ("/transparent", transparent_entry), ("/outlined", outline))}
    save(WORK / "shared-asset-additions.json", {"assets": additions, "revisions": revisions})
    save(products / "sources" / f"{ID}-colour-v1.json", {
        "schemaVersion": 1, "garmentId": ID, "colour": COLOUR, "method": method,
        "source": {"path": "revisions/grey-cargo-joggers-clean-v2-transparent.webp", "sha256": SOURCE_HASH},
        "derivative": {"path": f"sources/{native.name}", "sha256": digest(native),
                       "alphaUnchanged": True, "unmaskedPixelsUnchanged": True,
                       "hardwarePixelsProtected": protected},
        "assets": additions, "revisions": revisions,
        "review": {"state": "pending", "humanAcceptance": "not established"},
    })
    receipt = {
        "schemaVersion": 1, "garmentId": ID, "requestStartedAt": "2026-12-25T20:11:14.794+05:30",
        "preparedAt": datetime.now().astimezone().isoformat(), "colour": COLOUR, "method": method,
        "source": {"path": str(SOURCE.relative_to(ROOT)), "sha256": SOURCE_HASH},
        "privateColourReference": {"path": str(reference_copy.relative_to(ROOT)), "sha256": REFERENCE_HASH,
                                  "scope": "Colour only; people, top, footwear and non-cargo cut are not garment evidence."},
        "derivative": {"path": str(native.relative_to(ROOT)), "sha256": digest(native),
                       "alphaUnchanged": True, "unmaskedPixelsUnchanged": True,
                       "hardwarePixelsProtected": protected},
        "assets": additions, "revisions": revisions,
        "review": {"state": "pending", "humanAcceptance": "not established"},
        "integration": {"sharedRegistration": False, "publicAssetsInstalled": False,
                        "fullQualificationRun": False, "published": False},
        "limits": ["Unknown size, fibre, weight, dimensions, calibrated dye and personal fit.",
                   "Sixteen exact untucked compositions; no new layered cosplay, generic shirt or shacket support.",
                   "No personal rating or new dedicated editorial. Exact saved3/5 and separate authority gate retained.",
                   "Pose checks paused; no uniqueness claim."],
    }
    save(WORK / "product-preparation.json", receipt)
    sheet = Image.new("RGB", (1800, 880), "#d8d8d8")
    draw = ImageDraw.Draw(sheet)
    for index, (label, file, backdrop) in enumerate((
            ("Opaque colour derivative", opaque, "#f5f4ef"),
            ("Transparent on dark", transparent, "#232323"),
            ("White contour on light", outlined, "#f5f4ef"))):
        tile = Image.new("RGBA", (600, 800), backdrop)
        with Image.open(file) as image:
            tile.alpha_composite(image.convert("RGBA"))
        sheet.paste(tile.convert("RGB"), (600 * index, 48))
        draw.text((600 * index + 16, 16), label, fill="#141414")
    draw.text((16, 860), "Sand #b09a7c | Existing same-fit baggy cargo geometry | Colour reference only | Photographic-source approximation", fill="#141414")
    sheet.save(WORK / "product-review.png")
    print(json.dumps({"garmentId": ID, "assets": additions, "revisions": revisions,
                      "sharedFilesWritten": False, "review": "pending"}))


if __name__ == "__main__":
    main()
