"""Recolour the source garment, preserving its folds and excluding skin."""

from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1] / "public" / "editorial"
COLOURS = {
    "charcoal-tee": "#474944", "white-tee": "#eeeef0", "sand-tee": "#c4a16d",
    "lilac-tee": "#d3bfdd", "red-tee": "#b73540",
}
SOURCES = {
    "blue-jeans": {
        "image": "story-1200.webp", "crop": (80, 0, 640, 800),
        "bounds": (140, 60, 480, 345), "seed": (330, 200),
        "core": [(270, 165), (300, 150), (355, 145), (390, 160),
                 (405, 220), (410, 260), (355, 288), (310, 307), (290, 280)],
        "include": [(176, 115), (184, 115), (194, 118), (204, 118),
                    (211, 119), (211, 126), (209, 136), (210, 146),
                    (212, 154), (209, 152), (201, 143), (192, 133),
                    (183, 125)],
        "exclude": [],
    },
    "black-cargos": {
        "image": "movement-1600.webp", "crop": (725, 0, 1525, 900),
        "bounds": (1000, 105, 1365, 493), "seed": (1130, 360),
        "core": [(1080, 284), (1110, 279), (1138, 264), (1175, 246),
                 (1195, 274), (1170, 308), (1170, 335), (1207, 357),
                 (1213, 414), (1220, 448), (1180, 466), (1114, 470),
                 (1090, 450), (1081, 420), (1052, 350)],
        "include": [],
        "exclude": [(1000, 105), (1150, 105), (1134, 217), (1135, 229),
                    (1140, 239), (1131, 242), (1131, 251), (1129, 256),
                    (1127, 258), (1125, 260), (1123, 262), (1121, 264),
                    (1115, 266), (1106, 268), (1095, 270),
                    (1084, 270), (1074, 269), (1064, 264), (1057, 264),
                    (1050, 267), (1040, 273), (1020, 276), (1000, 285)],
    },
}


def garment_mask(rgb, name, spec):
    hue, saturation, value = cv2.split(cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV))
    labels = np.full(rgb.shape[:2], cv2.GC_BGD, dtype=np.uint8)
    left, top, right, bottom = spec["bounds"]
    region = np.zeros_like(labels, dtype=bool)
    region[top:bottom, left:right] = True
    labels[region] = cv2.GC_PR_BGD
    if name == "blue-jeans":
        fabric = (hue >= 120) & (saturation >= 8)
    else:
        fabric = ((hue <= 7) | (hue >= 174)) & (saturation >= 65)
    labels[region & fabric] = cv2.GC_PR_FGD
    core = np.zeros_like(labels)
    cv2.fillPoly(core, [np.array(spec["core"], dtype=np.int32)], 1)
    labels[region & (core > 0)] = cv2.GC_FGD
    if name == "blue-jeans":
        skin = (hue >= 9) & (hue <= 32) & (saturation >= 60)
        labels[region & skin] = cv2.GC_BGD
    else:
        sleeve = np.array([(1025, 291), (1040, 282), (1060, 282), (1080, 287),
                           (1100, 306), (1166, 310), (1167, 328), (1090, 336),
                           (1050, 330), (1027, 312)], dtype=np.int32)
        cv2.fillPoly(labels, [sleeve], cv2.GC_FGD)
        skin = (hue >= 9) & (hue <= 32) & (saturation >= 60) & (value >= 75)
        labels[region & skin & (labels != cv2.GC_FGD)] = cv2.GC_BGD
        labels[100:235, 1010:1140] = cv2.GC_BGD
    cv2.setRNGSeed(7)
    cv2.grabCut(rgb, labels, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    foreground = np.isin(labels, [cv2.GC_FGD, cv2.GC_PR_FGD]).astype(np.uint8)
    _, components, stats, _ = cv2.connectedComponentsWithStats(foreground)
    x, y = spec["seed"]
    component = components[y, x]
    if component == 0:
        raise RuntimeError(f"No garment component at {name}'s verified seed")
    retained = np.flatnonzero(stats[:, cv2.CC_STAT_AREA] >= 80)
    retained = retained[retained != 0]
    foreground = np.isin(components, retained).astype(np.uint8) * 255
    if name == "black-cargos":
        foreground[100:235, 1010:1140] = 0
        foreground[region & skin & (core == 0)] = 0
    for key, colour in [("include", 255), ("exclude", 0)]:
        if spec[key]:
            cv2.fillPoly(foreground, [np.array(spec[key], dtype=np.int32)], colour)
    exterior = foreground.copy()
    cv2.floodFill(exterior, None, (0, 0), 255)
    return foreground | cv2.bitwise_not(exterior)


def linear(rgb):
    value = rgb / 255.0
    return np.where(value <= .04045, value / 12.92, ((value + .055) / 1.055) ** 2.4)


def srgb(value):
    value = np.clip(value, 0, 1)
    return np.uint8(np.round(255 * np.where(value <= .0031308, value * 12.92, 1.055 * value ** (1 / 2.4) - .055)))


def render():
    output = ROOT / "looks"
    masks = ROOT / "masks"
    output.mkdir(exist_ok=True)
    masks.mkdir(exist_ok=True)
    for bottom, spec in SOURCES.items():
        image = Image.open(ROOT / spec["image"]).convert("RGB")
        rgb = np.array(image)
        mask = garment_mask(rgb, bottom, spec)
        Image.fromarray(mask).save(masks / f"{bottom}.png")
        source = linear(rgb)
        luminance = source @ np.array([.2126, .7152, .0722])
        reference = np.median(luminance[mask > 0])
        if reference <= 0:
            raise RuntimeError(f"Invalid garment exposure for {bottom}")
        shading = (luminance / reference) ** .7
        alpha = mask[..., None] / 255.0
        for top, colour in COLOURS.items():
            target = np.array([int(colour[i:i + 2], 16) for i in (1, 3, 5)])
            base = linear(target) * .68
            replacement = base * shading[..., None] / (1 + base * (shading[..., None] - 1))
            result = srgb(source * (1 - alpha) + replacement * alpha)
            ImageOps.pad(Image.fromarray(result).crop(spec["crop"]), (600, 800),
                         color=image.getpixel((0, 0))).save(
                output / f"{top}--{bottom}.webp", quality=95, method=6)


if __name__ == "__main__":
    render()
