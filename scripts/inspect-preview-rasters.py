"""Decode each local model-preview asset once and check masks against their bases."""

from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import sys

from PIL import Image, ImageChops


def inspect(root, paths, mask_pairs):
    root = Path(root).resolve()
    assets, mask_checks = {}, {}
    channels = {}
    mask_paths = {pair["mask"] for pair in mask_pairs}
    photo_paths = {pair["photo"] for pair in mask_pairs}
    for name in paths:
        try:
            path = (root / name).resolve()
            if not path.is_relative_to(root) or not path.is_file():
                raise ValueError("not a file inside public")
            contents = path.read_bytes()
            with Image.open(BytesIO(contents)) as image:
                if image.format not in {"WEBP", "PNG", "JPEG", "AVIF"} or image.n_frames != 1:
                    raise ValueError("not a supported single-frame photographic raster")
                image.load()
                assets[name] = dict(width=image.width, height=image.height, sha256=sha256(contents).hexdigest())
                if "A" in image.getbands() and not image.getchannel("A").getbbox():
                    assets[name]["transparentOnly"] = True
                if name in mask_paths or name in photo_paths:
                    red, green, blue = image.convert("RGB").split()
                    if name in mask_paths:
                        channels[name, "mask"] = red.point(lambda value: 255 if value > 128 else 0)
                    if name in photo_paths:
                        bright = ImageChops.lighter(red, ImageChops.lighter(green, blue))
                        channels[name, "photo"] = bright.point(lambda value: 255 if value else 0)
        except (OSError, ValueError, Image.DecompressionBombError) as error:
            assets[name] = {"error": str(error)}
    for pair in mask_pairs:
        mask = channels.get((pair["mask"], "mask"))
        photo = channels.get((pair["photo"], "photo"))
        if mask is None or photo is None or mask.size != photo.size:
            continue  # The route reports decoding and geometry separately.
        foreground = mask.histogram()[255]
        illuminated = ImageChops.multiply(mask, photo).histogram()[255]
        if foreground == 0 or illuminated * 2 < foreground:
            mask_checks[pair["id"]] = "mask has no usable lit fabric for the renderer's exposure calculation"
    return {"assets": assets, "maskChecks": mask_checks}


if __name__ == "__main__":
    request = json.load(sys.stdin)
    json.dump(inspect(request["root"], request["paths"], request["maskPairs"]), sys.stdout)
