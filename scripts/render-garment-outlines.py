"""Build reviewed-source product cutouts with smoothed alpha and a white contour."""

import argparse
from hashlib import sha256
import json
from pathlib import Path

from PIL import Image, ImageFilter


def outlined_product(source):
    if source.mode != "RGBA" or source.size != (600, 800):
        raise ValueError("Expected a 600x800 RGBA garment source.")
    alpha = source.getchannel("A")
    if alpha.getextrema() != (0, 255):
        raise ValueError("Expected both transparent margins and opaque fabric.")
    # Only the silhouette changes; fabric pixels are neither blurred nor recoloured.
    smooth = alpha.filter(ImageFilter.MedianFilter(17)).filter(ImageFilter.GaussianBlur(3))
    smooth = smooth.point(lambda value: max(0, min(255, round((value - 72) * 255 / 112))))
    # Gaussian expansion is round, unlike square-kernel dilation at collar corners.
    contour = smooth.filter(ImageFilter.GaussianBlur(4))
    contour = contour.point(lambda value: max(0, min(255, round(value * 255 / 24))))
    bounds = contour.getbbox()
    if bounds is None or min(bounds[:2]) < 1 or bounds[2] >= 600 or bounds[3] >= 800:
        raise ValueError("White contour would clip the product frame.")
    product = source.copy()
    product.putalpha(smooth)
    white = Image.new("RGBA", source.size, "white")
    white.putalpha(contour)
    white.alpha_composite(product)
    shadow_alpha = contour.filter(ImageFilter.GaussianBlur(9)).point(lambda value: round(value * .3))
    shadow = Image.new("RGBA", source.size)
    shifted = Image.new("L", source.size)
    shifted.paste(shadow_alpha, (0, 10))
    shadow.putalpha(shifted)
    shadow.alpha_composite(white)
    return shadow


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    root = Path(__file__).resolve().parents[1]
    parser.add_argument("--source", type=Path, default=root / "public" / "editorial" / "garments" / "transparent")
    args = parser.parse_args()
    source_root = args.source
    manifest = json.loads((source_root / "manifest.json").read_text(encoding="utf-8"))
    args.output.mkdir(parents=True, exist_ok=True)
    entries = []
    for entry in manifest["garments"]:
        path = source_root / entry["path"]
        source_hash = sha256(path.read_bytes()).hexdigest()
        if source_hash != entry["sha256"]:
            raise ValueError(f"Unmatched source hash: {entry['id']}")
        with Image.open(path) as source:
            result = outlined_product(source.convert("RGBA"))
        output = args.output / f"{entry['id']}.webp"
        result.save(output, "WEBP", lossless=True, quality=100, method=6, exact=True)
        entries.append({
            "id": entry["id"], "path": output.name, "width": 600, "height": 800,
            "sha256": sha256(output.read_bytes()).hexdigest(),
            "source": f"../transparent/{entry['path']}", "sourceSHA256": source_hash,
        })
    receipt = {
        "schemaVersion": 1,
        "method": "17px median / 3px Gaussian silhouette regularisation with a72..184 alpha ramp; round4px Gaussian white-contour expansion with a0..24 ramp; soft black shadow at30% alpha,9px blur and10px vertical offset, all at native600x800. Fabric RGB unchanged; contour and shadow composited beneath. Lossless WebP.",
        "limits": [
            "Generated garment-only photographic approximations, not actual owned-garment photographs.",
            "Contour is a presentation treatment, not garment piping, construction, extra fabric or sizing.",
            "Historical opaque and transparent rasters remain unchanged; private photo overrides bypass this derivative.",
        ],
        "garments": entries,
    }
    (args.output / "manifest.json").write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    print(f"Rendered {len(entries)} outlined garment rasters to {args.output}")


if __name__ == "__main__":
    main()
