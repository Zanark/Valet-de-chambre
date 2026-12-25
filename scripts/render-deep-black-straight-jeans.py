"""Recolour the reviewed plain-grey denim product; preserve its non-cargo geometry."""

from hashlib import sha256
import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / ".local" / "garment-onboarding" / "deep-black-straight-jeans"
SOURCE = ROOT / "public" / "editorial" / "garments" / "transparent" / "light-grey-jeans.webp"
ID = "deep-black-straight-jeans"


def main():
    source_hash = sha256(SOURCE.read_bytes()).hexdigest()
    if source_hash != "157a2d118982d7a42edca8f93cbbc434634714797cccd04df7e057266855284b":
        raise ValueError("Reviewed plain-denim source changed.")
    source = Image.open(SOURCE).convert("RGBA")
    pixels = np.array(source, dtype=np.uint8)
    selected = pixels[:, :, 3] > 0
    rgb = pixels[:, :, :3].astype(float) / 255
    linear = np.where(rgb <= .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4)
    light = linear @ np.array([.2126, .7152, .0722])
    reference = np.median(light[pixels[:, :, 3] == 255])
    target = np.array([23, 24, 25]) / 255
    target = np.where(target <= .04045, target / 12.92, ((target + .055) / 1.055) ** 2.4)
    corrected = np.clip((light / reference)[:, :, None] * target, 0, 1)
    corrected = np.where(corrected <= .0031308, corrected * 12.92, 1.055 * corrected ** (1 / 2.4) - .055)
    pixels[:, :, :3][selected] = np.round(corrected[selected] * 255).astype(np.uint8)
    product = Image.fromarray(pixels)
    transparent = WORK / "transparent"
    transparent.mkdir(parents=True, exist_ok=True)
    product.save(transparent / f"{ID}.webp", "WEBP", lossless=True, quality=100, method=6, exact=True)
    output_hash = sha256((transparent / f"{ID}.webp").read_bytes()).hexdigest()
    (transparent / "manifest.json").write_text(json.dumps({
        "garments": [{"id": ID, "path": f"{ID}.webp", "sha256": output_hash}]
    }, indent=2) + "\n")
    opaque = Image.new("RGBA", (600, 800), "#f1eee8")
    opaque.alpha_composite(product)
    opaque.convert("RGB").save(WORK / f"{ID}.webp", "WEBP", lossless=True, quality=100, method=6)
    (WORK / "product-source.json").write_text(json.dumps({
        "source": str(SOURCE.relative_to(ROOT)), "sourceSHA256": source_hash,
        "method": "Linear-light luminance-preserving colour derivative to approximate #171819. Alpha and all plain-denim pocket, seam and leg geometry retained; no new cargo pockets.",
        "limits": "Owner confirms relaxed straight construction like grey/light-blue jeans. This reused photographic product is not a photograph of the actual owned deep-black jeans. Size, fibre, dimensions and exact wash/dye remain unknown.",
        "transparentSHA256": output_hash,
        "alphaUnchanged": bool(np.array_equal(pixels[:, :, 3], np.array(source)[:, :, 3])),
    }, indent=2) + "\n")
    print(output_hash)


if __name__ == "__main__":
    main()
