"""Transfer reviewed product fabric onto the existing button-through photographs."""

from hashlib import sha256
import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


def hashed(path):
    return sha256(path.read_bytes()).hexdigest()


def transfer(photo, mask, product):
    original = np.asarray(photo.convert("RGBA"))
    weights = np.asarray(mask.convert("L"), dtype=float) / 255
    rgb = original[:, :, :3].astype(float)
    luminance = rgb @ np.array([.2126, .7152, .0722])
    reference = np.median(luminance[weights > .5])
    # This raster swatch contains three actual grouped stripes from the public-safe
    # product, not drawn stripe lines. No private source photograph is an input.
    swatch = np.asarray(product.convert("RGB").crop((160, 370, 242, 514)).resize((37, 65), Image.Resampling.LANCZOS))
    y, x = np.indices(weights.shape)
    # Follow the photographed forearms rather than printing vertical lines across
    # the sleeve bends. The torso and its full-length placket keep their own grain.
    shift = np.where(x < 239, (y - 230) * .10, np.where(x > 370, -(y - 230) * .08, 0))
    fabric = swatch[y % swatch.shape[0], np.floor(x + shift).astype(int) % swatch.shape[1]].astype(float)
    shading = np.clip(luminance / reference, .22, 1.8) ** .8
    replacement = np.clip(fabric * shading[:, :, None], 0, 255)
    # Native placket/buttons, collar rim, cuff seams and patch-pocket stitching
    # remain photographic detail through the base's light/shadow modulation.
    result = original.copy()
    result[:, :, :3] = np.floor(rgb * (1 - weights[:, :, None]) + replacement * weights[:, :, None] + .5).astype("uint8")
    if not np.array_equal(result[weights == 0], original[weights == 0]):
        raise ValueError("Fabric transfer changed unmasked pixels.")
    return Image.fromarray(result)


def main():
    source = ROOT / "onboarding/requests/navy-striped-mandarin-shirt/product.png"
    product = Image.open(source)
    registry_path = ROOT / "src/outfit-photo-templates.json"
    registry = json.loads(registry_path.read_text(encoding="utf-8"))
    receipts = []
    for kind in ("jeans", "pleated"):
        donor = registry[f"mandarin-button-through-{kind}"]
        photo_path = ROOT / "public" / donor["photo"]
        mask_path = ROOT / "public" / donor["masks"]["top"]
        if hashed(photo_path) != donor["sha256"]:
            raise ValueError("Construction donor hash changed.")
        name = f"mandarin-grouped-stripe-button-through-{kind}"
        relative = f"editorial/templates/mandarin/{name}.webp"
        target = ROOT / "public" / relative
        result = transfer(Image.open(photo_path), Image.open(mask_path), product)
        result.save(target, "WEBP", lossless=True, quality=100, method=6, exact=True)
        registry[name] = {
            "family": "mandarin-grouped-stripe-button-through",
            "photo": relative, "sha256": hashed(target), "masks": donor["masks"],
            "preserveTopPattern": True,
            "limits": "Reviewed public-safe navy product raster fabric transferred only within the native button-through shirt mask. Grouped narrow blue stripes and woven shading are retained unchanged by runtime and Actions preparation, not flattened into a solid recolour. Native band collar, full shirt-length buttons, single patch chest pocket, cuff and untucked hem remain photographic construction. Stripe spacing, direction at seams, embroidery, weave, dimensions and personal fit are approximations, not an actual owned-garment photograph. Only trousers are recoloured. " + donor["limits"],
        }
        receipts.append({
            "template": name, "productSHA256": hashed(source), "donor": donor["photo"],
            "donorSHA256": donor["sha256"], "shirtMaskSHA256": hashed(mask_path),
            "output": relative, "outputSHA256": hashed(target),
            "method": "Raster product fabric transfer modulated by native photographic garment luminance; every unmasked RGBA pixel unchanged.",
        })
    registry_path.write_text(json.dumps(registry, indent=2) + "\n", encoding="utf-8", newline="\n")
    path = ROOT / "public/editorial/templates/mandarin/navy-grouped-stripe-provenance.json"
    path.write_text(json.dumps({"schemaVersion": 1, "templates": receipts}, indent=2) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
