"""Cloth-local crossed collar stitching on the six displayed half-sleeve poses."""

import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

SOURCES = Path(__file__).resolve().parents[1] / "public" / "editorial" / "combinations" / "sources"
NECKLINES = {
    "layered--smooth--black-cargos": ((370, 171), (402, 179), (380, 204)),
    "layered--smooth--blue-jeans": ((281, 161), (316, 165), (296, 190)),
    "short--smooth--black-cargos": ((289, 162), (324, 165), (306, 191)),
    "short--smooth--blue-jeans": ((308, 148), (341, 153), (323, 180)),
    "short-tucked--charcoal-half-sleeve--black-cargos": ((294, 153), (328, 157), (309, 183)),
    "short-tucked--charcoal-half-sleeve--blue-jeans": ((300, 147), (335, 149), (317, 178)),
    "collection--reference-short-tee": ((161, 112), (181, 114), (170, 131)),
}


def draw_crossed_v(rgb, cloth, points):
    left, right, crossing = (np.array(point, dtype=float) for point in points)
    if not all(cloth[int(y), int(x)] for x, y in (left, right, crossing)):
        raise RuntimeError(f"Crossed V anchors must remain on cloth: {points}")
    height, width = cloth.shape
    scale = 4
    shadow = Image.new("L", (width * scale, height * scale))
    thread = Image.new("L", shadow.size)
    dark, light = ImageDraw.Draw(shadow), ImageDraw.Draw(thread)
    for start in (left, right):
        direction = crossing - start
        length = np.linalg.norm(direction)
        end = crossing + direction / length * 5
        line = [tuple(start * scale), tuple(end * scale)]
        dark.line(line, fill=255, width=7)
        for step in np.arange(0, length + 5, 3.2):
            a = start + direction / length * step
            b = start + direction / length * min(step + 1.7, length + 5)
            light.line([tuple(a * scale), tuple(b * scale)], fill=255, width=3)
    coverage = np.array(shadow.resize((width, height), Image.Resampling.LANCZOS)) / 255 * cloth
    stitches = np.array(thread.resize((width, height), Image.Resampling.LANCZOS)) / 255 * cloth
    result = rgb.astype(float) * (1 - coverage[..., None] * .38 + stitches[..., None] * .10)
    return np.uint8(np.clip(np.rint(result), 0, 255))


def crossed_v(rgb, cloth, key, check=False):
    points = NECKLINES[key]
    record_path = SOURCES / "crossed-v.json"
    receipt = json.loads(record_path.read_text(encoding="utf-8")) if record_path.exists() else {
        "edition": "product-reference-crossed-v-2026-12-17",
        "method": "Two cloth-coloured stitch legs cross below the crew neck; not a V-neck opening. Original generated collar patches make repeat rendering non-accumulative.",
        "limits": "Locally drawn approximate stitching, not commercial-photo pixels or exact garment reconstruction.",
        "records": {},
    }
    bounds = (min(p[0] for p in points) - 8, min(p[1] for p in points) - 8,
              max(p[0] for p in points) + 9, points[2][1] + 14)
    patch_path = SOURCES / f"{key}-before-crossed-v.png"
    mask_sha = hashlib.sha256(np.uint8(cloth).tobytes()).hexdigest()
    existing = receipt["records"].get(key)
    if existing:
        if existing["bounds"] != list(bounds) or existing["clothMaskSha256"] != mask_sha:
            raise RuntimeError(f"Collar geometry changed; its authored input must be renewed: {key}")
        if hashlib.sha256(patch_path.read_bytes()).hexdigest() != existing["patchSha256"]:
            raise RuntimeError(f"Original collar patch changed: {key}")
    else:
        if check:
            raise RuntimeError(f"Missing authored collar input: {key}")
        Image.fromarray(rgb).crop(bounds).save(patch_path)
        receipt["records"][key] = {
            "patch": patch_path.name, "bounds": bounds, "anchors": points,
            "patchSha256": hashlib.sha256(patch_path.read_bytes()).hexdigest(),
            "clothMaskSha256": mask_sha,
        }
        record_path.write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    base = rgb.copy()
    x0, y0, x1, y1 = bounds
    region = base[y0:y1, x0:x1]
    on_cloth = cloth[y0:y1, x0:x1]
    original = np.array(Image.open(patch_path).convert("RGB"))
    region[on_cloth] = original[on_cloth]
    return draw_crossed_v(base, cloth, points)
