"""Make transparent product stickers from the supplied front/back photo layouts."""

import argparse
from hashlib import sha256
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_fill_holes, distance_transform_edt, gaussian_filter


RELEASE = "graphic-stickers-v1"
WEB_ROOT = f"editorial/garments/{RELEASE}"
POSE_WIDTH, POSE_HEIGHT = 882, 1152
CANVAS = 960, 1280
OFFSET = 39, -46
SOURCES = {
    "berserk-red-graphic-tee": ("c64853", "04dd2c7c01426306347af400341845880dfda9c667c3423eba84ec7ea13f946e"),
    "chainsaw-white-graphic-tee": ("92ac75", "c6c6ede655f7008d0be45c9b2f9ae8a2572a799fba8ff067fe8ac4ce507bc183"),
    "green-red-lineart-graphic-tee": ("a40a23", "9013a2dff82897647b2100826ebbbfd4ce8cec88db5770027db638f7c21810b9"),
    "berserk-monochrome-graphic-tee": ("c9c23f", "59b912139b176b832d92c4a1eb8c093125ff705be76c568f8e3390763e47de22"),
    "van-gogh-skull-graphic-tee": ("74caf9", "3e80a1e29c61dc8e17be516f22f957984ad7d8e2b16f441ac1b594b46bfc4000"),
}
GARUDA = "garuda-graphic-tee"
GARUDA_SOURCE = "14bdc013b63479d13b16c389138d0a4997442992eb5b457672d980a2aa7f3c98"
GARUDA_INK = {
    "front": ((149, 418, 287, 482), (447, 350, 132, 58)),
    "left-sleeve": ((20, 448, 110, 551), (286, 421, 80, 78)),
    "right-sleeve": ((373, 447, 488, 555), (653, 417, 94, 80)),
}
DETAILS = {
    "front": (0, 278, 488, 908),
    "back": (440, 278, 882, 908),
}
# Follow the photographed overlap; both sides keep their complete print.
FRONT_EDGE = [(0, 0), (442, 0), (442, 434), (452, 459), (459, 487), (467, 519),
              (475, 550), (487, 585), (461, 601), (428, 617), (424, 923), (424, 1152), (0, 1152)]


def source(root, garment_id):
    file_id, expected = SOURCES[garment_id]
    path = root / f"copilot-image-{file_id}.png"
    if sha256(path.read_bytes()).hexdigest() != expected:
        raise ValueError(f"Unexpected supplied photograph for {garment_id}")
    with Image.open(path) as image:
        if image.height != POSE_HEIGHT or image.width not in (POSE_WIDTH, POSE_WIDTH + 1):
            raise ValueError(f"Unexpected source dimensions for {garment_id}")
        return np.array(image.convert("RGB"))[:, :POSE_WIDTH].copy()


def silhouette(rgb, threshold=145):
    candidates = (rgb.min(axis=2) < threshold).astype("uint8")
    candidates[:280] = 0
    candidates[896:] = 0
    _, labels, stats, _ = cv2.connectedComponentsWithStats(candidates, 8)
    piece = labels == stats[1:, cv2.CC_STAT_AREA].argmax() + 1
    return binary_fill_holes(piece).astype("uint8")


def dark_silhouette(rgb, guide):
    native = silhouette(rgb).astype(bool)
    # A line printed flush to the hem can appear lighter than the fabric.
    # Fill enclosed narrow print valleys using the other exact matching poses.
    support = (guide > 0) & (rgb.min(axis=2) < 210)
    closed = cv2.morphologyEx((native | support).astype("uint8"), cv2.MORPH_CLOSE,
                              cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
    # Recover a shallow bright hem notch only inside the matching pose envelope.
    candidates = closed | (guide & cv2.dilate(closed, np.ones((7, 7), np.uint8)))
    return candidates.astype("uint8")


def white_silhouette(rgb, guide):
    # The four dark shirts give a tight trimap even against the white tee's pale studio.
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))
    foreground = cv2.erode(guide, kernel).astype(bool)
    region = cv2.dilate(guide, kernel).astype(bool)
    labels = np.where(guide, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype("uint8")
    labels[foreground] = cv2.GC_FGD
    labels[~region] = cv2.GC_BGD
    cv2.setNumThreads(2)
    cv2.setRNGSeed(0)
    cv2.grabCut(rgb, labels, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK)
    mask = np.isin(labels, (cv2.GC_FGD, cv2.GC_PR_FGD))
    gray = rgb.mean(axis=2)
    local_variation = gaussian_filter(gray ** 2, 2) - gaussian_filter(gray, 2) ** 2
    mask |= (guide > 0) & (local_variation > 8)
    return binary_fill_holes(mask).astype("uint8")


def cutout(rgb, mask):
    signed = distance_transform_edt(mask) - distance_transform_edt(1 - mask)
    # Feather only the outside garment boundary, never the source RGB or the printed interior.
    alpha = np.rint(np.clip((signed + 1.5) / 3, 0, 1) * 255).astype("uint8")
    return Image.fromarray(np.dstack((rgb, alpha)))


def sticker(image):
    pixels = np.array(image)
    alpha = pixels[:, :, 3]
    distance = distance_transform_edt(alpha < 128)
    ring = np.clip((9 - distance) / 2, 0, 1)
    white = np.full(pixels.shape, 255, dtype=np.uint8)
    white[:, :, 3] = np.rint(ring * 255).astype("uint8")
    return Image.alpha_composite(Image.fromarray(white), image)


def record(directory, name, image):
    path = directory / name
    image.save(path, "WEBP", lossless=True, quality=100, method=4, exact=True)
    return {"path": f"{WEB_ROOT}/{name}", "sha256": sha256(path.read_bytes()).hexdigest(), "width": image.width, "height": image.height}


def render_garuda(reference, output):
    if sha256(reference.read_bytes()).hexdigest() != GARUDA_SOURCE:
        raise ValueError("Unexpected Garuda reference")
    with Image.open(reference) as image:
        if image.size != (POSE_WIDTH, POSE_HEIGHT):
            raise ValueError("Unexpected Garuda source dimensions")
        rgb = np.array(image.convert("RGB"))
    mask = silhouette(rgb, 210)
    front_area = Image.new("L", (POSE_WIDTH, POSE_HEIGHT))
    ImageDraw.Draw(front_area).polygon(FRONT_EDGE, fill=255)
    front_area = np.array(front_area) > 0
    rgba = cutout(rgb, mask)
    canvas = Image.new("RGBA", CANVAS)
    canvas.paste(rgba, OFFSET)
    studio = Image.new("RGBA", CANVAS, "#f3f2ef")
    studio.alpha_composite(canvas)
    output.mkdir(parents=True, exist_ok=True)
    editions = {
        "opaque": record(output, f"{GARUDA}-studio.webp", studio.convert("RGB")),
        "transparent": record(output, f"{GARUDA}-transparent.webp", canvas),
        "outlined": record(output, f"{GARUDA}-sticker.webp", sticker(canvas)),
    }
    for side, bounds in DETAILS.items():
        pixels = np.array(rgba)
        pixels[:, :, 3] *= front_area if side == "front" else ~front_area
        editions[side] = record(output, f"{GARUDA}-{side}.webp", Image.fromarray(pixels).crop(bounds))
    fragments = []
    for kind, (crop, box) in GARUDA_INK.items():
        x, y, right, bottom = crop
        region = np.s_[y:bottom, x:right]
        ink_rgb = rgb[region]
        red, _, blue = ink_rgb.astype(np.int16).transpose(2, 0, 1)
        light = ink_rgb.max(axis=2)
        ink = (mask[region] > 0) & front_area[region] & (((blue - red > 8) & (light > 68)) | (light > 126))
        fragment = Image.fromarray(np.dstack((ink_rgb, ink.astype(np.uint8) * 255)))
        if not fragment.getbbox():
            raise ValueError(f"Missing Garuda ink: {kind}")
        name = f"{GARUDA}-{kind}.png"
        path = output / name
        fragment.save(path, optimize=True)
        fragments.append({
            "path": f"editorial/graphic-templates/artwork/{name}",
            "sha256": sha256(path.read_bytes()).hexdigest(), "sourceSHA256": GARUDA_SOURCE,
            "sourceCrop": list(crop), "box": list(box),
        })
    return {
        "product": {
            "id": GARUDA, "revision": RELEASE, "layout": "front-left-back-right",
            "sourceSHA256": GARUDA_SOURCE, "sourceGeometry": [POSE_WIDTH, POSE_HEIGHT],
            "canvasOffset": list(OFFSET), "sideCrops": {side: list(box) for side, box in DETAILS.items()},
            "method": "Lossless local extraction of the supplied Garuda product pair; no artwork redraw, colour correction or image resizing.",
            "limits": "Front and back retain their visible source print and fabric shading at native scale. The white sticker contour is not piping; separate crops do not reconstruct overlapped fabric. Garment-only product reference, not actual fit, fabric or size evidence.",
            "editions": editions,
        },
        "fragments": fragments,
    }


def render(input_root, output):
    output.mkdir(parents=True, exist_ok=True)
    images = {id: source(input_root, id) for id in SOURCES}
    guide = np.logical_or.reduce([silhouette(image).astype(bool) for id, image in images.items()
                                 if id != "chainsaw-white-graphic-tee"]).astype("uint8")
    side_mask = Image.new("L", (POSE_WIDTH, POSE_HEIGHT))
    ImageDraw.Draw(side_mask).polygon(FRONT_EDGE, fill=255)
    front_area = np.array(side_mask).astype(bool)
    garments = []
    for id, rgb in images.items():
        mask = white_silhouette(rgb, guide) if id == "chainsaw-white-graphic-tee" else dark_silhouette(rgb, guide)
        rgba = cutout(rgb, mask)
        canvas = Image.new("RGBA", CANVAS)
        canvas.paste(rgba, OFFSET)
        outline = sticker(canvas)
        studio = Image.new("RGBA", CANVAS, "#f3f2ef")
        studio.alpha_composite(canvas)
        editions = {
            "opaque": record(output, f"{id}-studio.webp", studio.convert("RGB")),
            "transparent": record(output, f"{id}-transparent.webp", canvas),
            "outlined": record(output, f"{id}-sticker.webp", outline),
        }
        for side, bounds in DETAILS.items():
            rgba_side = np.array(rgba)
            rgba_side[:, :, 3] *= front_area if side == "front" else ~front_area
            editions[side] = record(output, f"{id}-{side}.webp", Image.fromarray(rgba_side).crop(bounds))
        limits = ("Source print, fabric shading and pose remain unchanged at native pixel scale. Only the outside garment boundary "
                  "is isolated; the white edge is a sticker treatment, not piping. The side details keep the source overlap, "
                  "not reconstructed hidden fabric. The source is a product reference, not actual fit, fabric or size evidence.")
        garments.append({
            "id": id, "revision": RELEASE, "layout": "front-left-back-right",
            "sourceSHA256": SOURCES[id][1], "sourceGeometry": [POSE_WIDTH, POSE_HEIGHT],
            "canvasOffset": list(OFFSET), "sideCrops": {side: list(box) for side, box in DETAILS.items()},
            "method": "Lossless local edit of the owner-provided photographed product pair. No print regeneration, retouching, colour correction or image resizing.",
            "limits": limits, "editions": editions,
        })
        print(f"{id}: {int(mask.sum()):,} garment pixels; native lossless product and both sides")
    return {"schemaVersion": 1, "garmentIds": list(SOURCES), "garments": garments}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--references", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--garment", choices=[GARUDA], help="Render only the new Garuda reference file.")
    args = parser.parse_args()
    manifest = render_garuda(args.references, args.output) if args.garment else render(args.references, args.output)
    (args.output / ("garuda.json" if args.garment else "products.json")).write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
