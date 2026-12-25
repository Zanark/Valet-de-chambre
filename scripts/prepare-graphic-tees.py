"""Local print-preserving product composites; no network or private-source publication."""
import argparse
from hashlib import sha256
import importlib.util
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parents[1]
PRIVATE = ROOT / ".local" / "garment-onboarding" / "graphic-tees"
BASE = ROOT / "public" / "editorial" / "garments" / "transparent" / "navy-half-sleeve.webp"
# Crop only print-bearing fabric. Rectangles never include a person, hand or hanger.
PRINTS = {
    "berserk-red-graphic-tee": [
        ("bd7f07", [86, 350, 299, 502], 0, [199, 287, 402, 432], "dark"),
        ("8b2a45", [165, 245, 469, 716], 0, [187, 241, 415, 572], "dark"),
    ],
    "chainsaw-white-graphic-tee": [
        ("c27824", [268, 326, 364, 452], 0, [331, 287, 390, 365], "light"),
        ("dc29b5", [58, 224, 329, 610], 0, [190, 239, 412, 570], "light"),
    ],
    "berserk-monochrome-graphic-tee": [
        ("3bd4c4", [342, 602, 505, 719], 90, [263, 306, 338, 406], "dark"),
        ("4384ba", [225, 345, 535, 828], 0, [188, 241, 414, 565], "dark"),
    ],
    "green-red-lineart-graphic-tee": [
        ("f29b5c", [160, 249, 191, 269], 0, [334, 291, 363, 310], "dark"),
        ("ab601f", [244, 170, 419, 479], 0, [198, 238, 410, 568], "dark"),
    ],
    "van-gogh-skull-graphic-tee": [
        ("60f670", [306, 410, 474, 526], 0, [252, 301, 356, 373], "dark"),
        ("379145", [96, 179, 633, 1200], 0, [192, 243, 411, 573], "dark"),
    ],
}


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def photographic_base(source, light):
    rgba = np.asarray(source.convert("RGBA")).copy()
    rgb = rgba[..., :3].astype(float)
    value = rgb @ np.array([0.2126, 0.7152, 0.0722])
    # Only the blank product is colour-corrected. Supplied print RGB is never recoloured.
    value = np.clip(value * 0.6, 12, 90) if not light else np.clip(204 + value * 0.35, 200, 247)
    rgba[..., :3] = np.repeat(value[..., None], 3, axis=2).astype(np.uint8)
    return Image.fromarray(rgba)


def print_fragment(image, box, rotation, mode):
    fragment = image.convert("RGB").crop(box).rotate(rotation, expand=True)
    pixels = np.asarray(fragment)
    # Extract the actual ink colours, retaining photograph creases and print degradation.
    channel_max = pixels.max(axis=2).astype(float)
    channel_min = pixels.min(axis=2).astype(float)
    if mode == "dark":
        alpha = np.clip((channel_max - 64) * 255 / 40, 0, 255)
    else:
        alpha = np.clip((245 - channel_min) * 255 / 45, 0, 255)
    result = fragment.convert("RGBA")
    # The high-right corner of the first back print sits beside white studio background.
    if box == [165, 245, 469, 716]:
        border = np.zeros(alpha.shape, dtype=bool)
        border[:150, 265:] = True
        border[:65, 245:] = True
        alpha[border & (channel_min > 220) & (channel_max - channel_min < 15)] = 0
    result.putalpha(Image.fromarray(alpha.astype(np.uint8)))
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=PRIVATE)
    parser.add_argument("--output", type=Path, default=PRIVATE / "products")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    spec = importlib.util.spec_from_file_location("outlines", ROOT / "scripts" / "render-garment-outlines.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    base = Image.open(BASE).convert("RGBA")
    if base.size != (600, 800):
        raise ValueError("Expected reviewed 600x800 smooth photographic product.")
    products, sources = [], []
    for identifier, sides in PRINTS.items():
        side_images, fragments = [], []
        for side, (token, crop, rotation, placement, mode) in zip(["front", "back"], sides):
            source_path = args.source / f"copilot-image-{token}.png"
            with Image.open(source_path) as photograph:
                fragment = print_fragment(photograph, crop, rotation, mode)
            fragment_path = args.output / f"{identifier}-{side}-print.png"
            fragment.save(fragment_path)
            composed = photographic_base(base, identifier == "chainsaw-white-graphic-tee")
            fragment = fragment.resize((placement[2] - placement[0], placement[3] - placement[1]), Image.Resampling.LANCZOS)
            composed.alpha_composite(fragment, (placement[0], placement[1]))
            if identifier == "berserk-red-graphic-tee":
                sleeve_source = args.source / "copilot-image-bd7f07.png"
                with Image.open(sleeve_source) as sleeve_photo:
                    sleeve = print_fragment(sleeve_photo, [382, 357, 450, 480], 0, "dark")
                sleeve_pixels = np.asarray(sleeve).copy()
                red, green, blue = (sleeve_pixels[..., index].astype(float) for index in range(3))
                sleeve_pixels[..., 3] = np.where((red > green * 1.3) & (red > blue * 1.3),
                                                 sleeve_pixels[..., 3], 0)
                sleeve = Image.fromarray(sleeve_pixels)
                sleeve = sleeve.resize((47, 85), Image.Resampling.LANCZOS)
                composed.alpha_composite(sleeve, (464 if side == "front" else 85, 287))
                fragments.append({"side": side, "part": "sleeve", "sourceSha256": digest(sleeve_source),
                                  "crop": [382, 357, 450, 480], "placement": [464 if side == "front" else 85, 287, 47, 85]})
            side_images.append(composed)
            fragments.append({"side": side, "sourceSha256": digest(source_path), "crop": crop,
                              "rotationCounterclockwise": rotation, "placement": placement,
                              "fragmentSha256": digest(fragment_path)})
            sources.append({"id": identifier, "side": side, "privateOriginal": str(source_path.resolve()),
                            **fragments[-1]})
        combined = Image.new("RGBA", (600, 800))
        for image, y in zip(side_images, [8, 408]):
            # Both sides use equal scale. No side replaces or creates an inventory identity.
            scaled = image.resize((420, 560), Image.Resampling.LANCZOS).crop((22, 108, 399, 448))
            combined.alpha_composite(scaled, ((600 - scaled.width) // 2, y + 18))
        opaque = Image.new("RGB", combined.size, "#efeeeb")
        opaque.paste(combined, mask=combined.getchannel("A"))
        editions = {"opaque": opaque, "transparent": combined, "outlined": module.outlined_product(combined),
                    "front": side_images[0], "back": side_images[1]}
        record = {"id": identifier, "width": 600, "height": 800, "layout": "front-above-back",
                  "revision": "graphic-print-composite-v1", "baseSha256": digest(BASE),
                  "method": "Exact local photographed print extraction / smooth photographic garment-template composite",
                  "fragments": fragments, "editions": {}}
        for edition, image in editions.items():
            directory = args.output / edition
            directory.mkdir(exist_ok=True)
            path = directory / f"{identifier}.webp"
            image.save(path, "WEBP", lossless=True, quality=100, exact=True, method=1)
            public_route = f"editorial/garments/{'' if edition == 'opaque' else edition + '/'}{identifier}.webp"
            record["editions"][edition] = {"path": public_route, "sha256": digest(path)}
        products.append(record)
    manifest = {
        "schemaVersion": 1, "garments": products,
        "base": {"path": "editorial/garments/transparent/navy-half-sleeve.webp", "sha256": digest(BASE)},
        "limits": "Photographic product-template composites, not actual owned-garment or worn-fit photographs. Retained smooth base construction and front-collar geometry on the back are approximate. Supplied print colours, creases and source resolution limits retained; no new detail is invented. No persons, private backgrounds, hands, hangers or EXIF. No remote image service.",
    }
    (ROOT / "src" / "graphic-tees-products.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    (PRIVATE / "asset-receipt.json").write_text(json.dumps({**manifest, "sources": sources}, indent=2) + "\n", encoding="utf-8")
    contact = Image.new("RGB", (1500, 800), "#efeeeb")
    for index, product in enumerate(products):
        image = Image.open(args.output / "opaque" / f"{product['id']}.webp")
        contact.paste(image.resize((300, 400)), (index * 300, 60))
        ImageDraw.Draw(contact).text((index * 300 + 4, 10), product["id"], fill="black")
    contact.save(PRIVATE / "product-review.jpg")
    print(f"Staged {len(products)} both-side products / 25 editions; public/shared files unchanged.")


if __name__ == "__main__":
    main()
