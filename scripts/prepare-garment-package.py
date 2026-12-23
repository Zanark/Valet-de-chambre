"""Reproduce reviewed photographic product derivatives and masked colour templates."""

import argparse
from hashlib import sha256
import importlib.util
import json
from pathlib import Path
import subprocess

import numpy as np
from PIL import Image, ImageDraw, __version__ as pillow_version

_outline = importlib.util.spec_from_file_location("garment_outline", Path(__file__).with_name("render-garment-outlines.py"))
_module = importlib.util.module_from_spec(_outline)
_outline.loader.exec_module(_module)
outlined_product = _module.outlined_product


ROOT = Path(__file__).resolve().parents[1]


def hashed(path):
    return sha256(path.read_bytes()).hexdigest()


def linear(value):
    return np.where(value <= .04045, value / 12.92, ((value + .055) / 1.055) ** 2.4)


def recolour(photo, masks, colours, checked=None, colour_scale=.68, preserve_top_pattern=False, retain_top=False):
    original = np.asarray(photo.convert("RGBA"))
    output = original.copy()
    luminance = linear(original[:, :, :3].astype(float) / 255) @ np.array([.2126, .7152, .0722])
    union = np.zeros(original.shape[:2], dtype=bool)
    for role in ("top", "outer", "bottom"):
        if role == "top" and retain_top:
            continue
        if role not in masks:
            continue
        if role == "top" and preserve_top_pattern:
            continue
        mask = masks[role]
        weight = np.asarray(mask.convert("RGB"))[:, :, 0].astype(float) / 255
        samples = luminance[weight > 128 / 255]
        if samples.size < 1000:
            raise ValueError(f"Too few photographic mask samples: {role}")
        reference = np.sort(samples)[len(samples) // 2]
        if reference <= 0:
            raise ValueError(f"Unusable photographic exposure: {role}")
        colour = colours[role]
        target = linear(np.array([int(colour[index:index + 2], 16) for index in (1, 3, 5)]) / 255) * colour_scale
        if role == "outer" and checked:
            identity, palette = checked
            y, x = np.indices(luminance.shape)
            column, row = x // 23 % 4, y // 23 % 4
            if identity == "grey-red-checked-shirt":
                index = np.where((x % 46 < 2) | (y % 46 < 2), 3,
                                 np.where(column % 2 == row % 2, np.where(column % 2 == 1, 2, 1), 0))
            else:
                index = np.where(column == row, 0, np.where((column + row) % 3 == 0, 2,
                                 np.where(column % 2 == row % 2, 3, 1)))
            target = linear(np.array([[int(value[i:i + 2], 16) for i in (1, 3, 5)] for value in palette]) / 255)[index] * colour_scale
        shading = (luminance / reference) ** .7
        replacement = np.clip(target * shading[:, :, None] / (1 + target * (shading[:, :, None] - 1)), 0, 1)
        srgb = np.floor(255 * np.where(replacement <= .0031308, replacement * 12.92, 1.055 * replacement ** (1 / 2.4) - .055) + .5)
        rgb = original[:, :, :3] * (1 - weight[:, :, None]) + srgb * weight[:, :, None]
        active = weight > 0
        output[:, :, :3][active] = np.floor(rgb[active] + .5).astype(np.uint8)
        union |= weight > 0
    if not np.array_equal(output[~union], original[~union]) or not np.array_equal(output[:, :, 3], original[:, :, 3]):
        raise ValueError("Recolouring changed unmasked pixels or photograph alpha.")
    return Image.fromarray(output)


def prepare(request, output, draft=False):
    manifest = request["manifest"]
    output.mkdir(parents=True, exist_ok=True)
    source = ROOT / manifest["product"]["path"]
    with Image.open(source) as image:
        if image.size != (600, 800) or image.mode != "RGBA" or image.getchannel("A").getextrema() != (0, 255):
            raise ValueError("Product must be a reviewed 600x800 RGBA raster with transparent margins and opaque fabric.")
        if any(image.getpixel(point)[3] for point in [(0, 0), (599, 0), (0, 799), (599, 799)]):
            raise ValueError("Product corners must be transparent.")
        transparent = image.copy()
    opaque = Image.new("RGBA", (600, 800), "#f3f2ef")
    opaque.alpha_composite(transparent)
    for name, image in [("opaque", opaque.convert("RGB")), ("transparent", transparent), ("outlined", outlined_product(transparent))]:
        image.save(output / f"{name}.webp", "WEBP", lossless=True, quality=100, method=6, exact=True)
    owned = {item["id"]: item for item in request["inventory"]}
    owned[manifest["garment"]["id"]] = manifest["garment"]
    registered = json.loads((ROOT / "src/outfit-photo-templates.json").read_text(encoding="utf-8"))
    checks = json.loads((ROOT / "src/checked-overshirts.json").read_text(encoding="utf-8"))
    rendered = {}
    metadata = []
    preview_root = output / "previews"
    preview_root.mkdir(exist_ok=True)
    for recipe in request["recipes"]:
        base = registered[recipe["template"]]
        photo_path = ROOT / "public" / base["photo"]
        if hashed(photo_path) != base["sha256"]:
            raise ValueError("Registered photographic base hash changed.")
        paths = dict(base["masks"])
        if recipe["smoothHenley"]:
            paths["top"] = base["smoothHenleyTopMask"]
        composition = "--".join(recipe["garmentIds"]) + f"--{recipe['hem'] or 'layered'}"
        if composition not in rendered:
            with Image.open(photo_path) as image:
                if image.size != (600, 800):
                    raise ValueError("Photographic bases must be 600x800.")
                photo = image.convert("RGBA")
            masks = {}
            for role, path in paths.items():
                with Image.open(ROOT / "public" / path) as image:
                    if image.size != (600, 800):
                        raise ValueError("Photographic masks must match their base.")
                    masks[role] = image.copy()
            ids = recipe["garmentIds"]
            if owned[ids[0]].get("texture") == "grouped-stripes" and not base.get("preserveTopPattern"):
                raise ValueError("Grouped-stripe shirts require a pattern-preserving photographic base.")
            colours = {role: owned[ids[-1 if role == "bottom" else 1 if role == "outer" else 0]]["color"] for role in masks}
            outer_id = ids[1] if len(ids) == 3 else None
            result = recolour(photo, masks, colours,
                              (outer_id, checks[outer_id]["palette"]) if outer_id in checks else None,
                              colour_scale=base.get("colourScale", .68),
                              preserve_top_pattern=base.get("preserveTopPattern", False),
                              retain_top=base.get("retainTopPhotograph", False))
            path = preview_root / f"{composition}.png"
            result.save(path, "PNG")
            rendered[composition] = (result, path)
        metadata.append({
            "key": recipe["key"], "garmentIds": recipe["garmentIds"], "hem": recipe["hem"],
            "template": recipe["template"], "photo": base["photo"], "photoSHA256": base["sha256"],
            "masks": {role: {"path": path, "sha256": hashed(ROOT / "public" / path)} for role, path in paths.items()},
            "previewSHA256": hashed(rendered[composition][1]),
            "limits": base["limits"],
            **({"preserveTopPattern": True} if base.get("preserveTopPattern") else {}),
            **({"retainTopPhotograph": True} if base.get("retainTopPhotograph") else {}),
        })
    template_receipt = {
        "schemaVersion": 1, "garmentId": manifest["garment"]["id"],
        "method": "Registered style/hem photographic bases; garment-only linear-light masked recolouring matching the browser. Unmasked RGBA unchanged.",
        "limits": "Reused fictional model photographs, approximate colour/base fabric and cut, not new dedicated editorials or exact worn fit. No new board rasters stored on the website.",
        "pillow": pillow_version, "numpy": np.__version__, "compositions": metadata,
    }
    (output / "templates.json").write_text(json.dumps(template_receipt, indent=2) + "\n", encoding="utf-8", newline="\n")
    tiles = [("OPAQUE PRODUCT", opaque), ("TRANSPARENT PRODUCT", transparent), ("OUTLINED PRODUCT", outlined_product(transparent))]
    tiles += [(key, image) for key, (image, _) in rendered.items()]
    width, height, columns = 200, 300, 6
    sheet = Image.new("RGB", (columns * width, ((len(tiles) + columns - 1) // columns) * height), "#ddd8cf")
    draw = ImageDraw.Draw(sheet)
    for index, (label, image) in enumerate(tiles):
        x, y = (index % columns) * width, (index // columns) * height
        tile = image.copy()
        tile.thumbnail((190, 250))
        sheet.paste(tile, (x + (width - tile.width) // 2, y), tile if tile.mode == "RGBA" else None)
        words = label.replace("--", "\n").splitlines()
        draw.multiline_text((x + 4, y + 252), "\n".join(words[:4]), fill="black", font_size=10, spacing=0)
    sheet.save(output / "review.png")
    hashes = {name: hashed(output / ("templates.json" if name == "templates" else f"{name}.webp")) for name in ("opaque", "transparent", "outlined", "templates")}
    if not draft and hashes != manifest["review"]["outputs"]:
        raise ValueError(f"Generated bytes differ from visually reviewed output. Actual hashes: {json.dumps(hashes)}")
    receipt = {
        "schemaVersion": 1, "status": "unreviewed" if draft else "reviewed",
        "manifestSha256": request["manifestSha256"], "outputs": hashes,
        "compositions": len(metadata), "distinctPreviews": len(rendered),
        "newDedicatedEditorials": 0, "sourceProvenance": manifest["product"]["provenance"],
    }
    (output / "prepared.json").write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(receipt))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--id", required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--draft", action="store_true", help="Produce unqualified local review material; cannot publish.")
    args = parser.parse_args()
    result = subprocess.run(["node", str(ROOT / "scripts/onboard-garment.mjs"), "describe", "--request", args.id],
                            cwd=ROOT, check=True, capture_output=True, text=True, encoding="utf-8")
    prepare(json.loads(result.stdout), args.output.resolve(), args.draft)


if __name__ == "__main__":
    main()
