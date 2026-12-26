"""Check a Collection raster's transparency and white contour, not its visual subject."""

import json
from pathlib import Path
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps


def morph(solid, radius, filter_type):
    mask = Image.fromarray(solid.astype(np.uint8) * 255)
    return np.asarray(mask.filter(filter_type(2 * radius + 1))) > 0


def coverage(matched, sample):
    return np.count_nonzero(matched & sample) / max(1, np.count_nonzero(sample))


def exterior(solid):
    # Only frame-connected background borders the outside sticker edge.
    mask = ImageOps.expand(Image.fromarray(solid.astype(np.uint8) * 255), border=1, fill=0)
    ImageDraw.floodfill(mask, (0, 0), 127)
    return np.asarray(mask)[1:-1, 1:-1] == 127


def raster_errors(path, expected_size=None):
    with Image.open(path) as image:
        format_for_suffix = {".png": "PNG", ".webp": "WEBP"}
        if image.format != format_for_suffix.get(path.suffix) or image.n_frames != 1:
            return ["expected one still PNG or WebP matching the path extension"]
        width, height = image.size
        if expected_size is not None and image.size != expected_size:
            return [f"decoded dimensions {width}x{height} disagree with the current product manifest"]
        if min(image.size) < 128 or max(image.size) > 4096 or width * height > 4_194_304:
            return [f"unsupported product dimensions {width}x{height}"]
        image = image.convert("RGBA")

    native = np.asarray(image)
    alpha = native[:, :, 3]
    solid = alpha >= 232
    empty = np.mean(alpha == 0)
    if empty < .03 or solid.mean() < .03:
        return ["expected real zero-alpha background and an opaque silhouette (at least 3% each)"]
    if (alpha[[0, -1], :].max() > 32 or alpha[:, [0, -1]].max() > 32
            or np.any(alpha[np.ix_([0, -1], [0, -1])])):
        return ["silhouette or background reaches the frame; only a faint shadow may touch its border"]

    # Measure near-white contour width on a common scale, but test feathering in the original pixels.
    scale = 800 / max(width, height)
    normalized_size = (round(width * scale), round(height * scale))
    normalized = np.asarray(image.resize(normalized_size, Image.Resampling.LANCZOS))
    opaque = normalized[:, :, 3] >= 232
    outside = exterior(opaque)
    edge = opaque & morph(outside, 2, ImageFilter.MaxFilter)
    rgb = normalized[:, :, :3]
    white = (rgb.min(axis=2) >= 238) & (np.ptp(rgb, axis=2) <= 12)
    white_coverage = coverage(white, edge)
    errors = []
    if white_coverage < .90:
        errors.append(f"white sticker contour covers only {white_coverage:.0%} of the two-pixel rim (need 90%)")
    else:
        y, x = np.where(edge)
        center_x, center_y = (x.min() + x.max()) // 2, (y.min() + y.max()) // 2
        for ys in [slice(None, center_y + 1), slice(center_y + 1, None)]:
            for xs in [slice(None, center_x + 1), slice(center_x + 1, None)]:
                sample = edge[ys, xs]
                if np.count_nonzero(sample) >= 40 and coverage(white[ys, xs], sample) < .80:
                    errors.append("white sticker contour has a local gap (need 80% coverage in each occupied quadrant)")
                    break
            if errors:
                break

    native_outside = outside if normalized_size == image.size else exterior(solid)
    native_edge = solid & morph(native_outside, 1, ImageFilter.MaxFilter)
    feathered = ((alpha >= 48) & (alpha <= 216) & (native[:, :, :3].min(axis=2) >= 155)
                 & native_outside & morph(solid, 2, ImageFilter.MaxFilter))
    if np.count_nonzero(feathered) < .30 * np.count_nonzero(native_edge):
        errors.append("white sticker edge lacks a translucent anti-aliased transition")
    return errors


def main():
    # Direct paths are useful for draft pixel checks; the release guard supplies manifest dimensions via stdin.
    records = ([{"path": value} for value in sys.argv[1:]] if len(sys.argv) > 1 else json.load(sys.stdin))
    failed = False
    for record in records:
        path = Path(record["path"])
        expected_size = (record["width"], record["height"]) if "width" in record else None
        try:
            errors = raster_errors(path, expected_size)
        except (OSError, ValueError, Image.DecompressionBombError) as error:
            errors = [f"cannot decode raster: {error}"]
        for error in errors:
            print(f"{record.get('label', path)}: {error}", file=sys.stderr)
        failed |= bool(errors)
    if failed:
        raise SystemExit(1)
    print(f"Collection raster checks passed for {len(records)} product(s); visual quality is not inferred.")


if __name__ == "__main__":
    main()
