"""Encode the standing portrait and its source-aligned head/bow-tie depth layer."""

import argparse
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import binary_fill_holes


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("source", type=Path, help="Original generated 1024 x 1536 portrait")
source = parser.parse_args().source
output = Path(__file__).resolve().parents[1] / "public" / "editorial"
portrait = Image.open(source).convert("RGB")
if portrait.size != (1024, 1536):
    raise ValueError("The authored foreground bounds require a 1024 x 1536 source")

for width in (1024, 640):
    portrait.resize((width, width * 3 // 2), Image.Resampling.LANCZOS).save(
        output / f"butler-cover-{width}.webp", quality=92, method=6
    )

rgb = np.array(Image.open(output / "butler-cover-1024.webp").convert("RGB"))
mask = np.zeros(rgb.shape[:2], dtype=np.uint8)
head_outline = np.array([
    (430, 145), (440, 112), (455, 85), (482, 62), (510, 52),
    (545, 53), (575, 73), (595, 100), (601, 128), (589, 163),
    (584, 190), (574, 214), (560, 232), (543, 250), (524, 267),
    (510, 280), (492, 274), (470, 260), (453, 244), (438, 221),
    (425, 194), (421, 167),
], dtype=np.int32)
cv2.fillPoly(mask, [head_outline], cv2.GC_PR_FGD)
cv2.ellipse(mask, (510, 170), (47, 64), 0, 0, 360, cv2.GC_FGD, -1)
cv2.circle(mask, (515, 110), 25, cv2.GC_FGD, -1)
cv2.setRNGSeed(7)
cv2.grabCut(
    rgb, mask, None,
    np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK,
)
_, components = cv2.connectedComponents(np.isin(mask, (1, 3)).astype(np.uint8))
face_component = components[180, 500]
if not face_component:
    raise RuntimeError("The foreground segmentation did not retain the butler's face")
alpha = binary_fill_holes(components == face_component).astype(np.uint8) * 255
bow_tie_outline = np.array([
    (446, 278), (462, 281), (476, 287), (486, 286), (518, 279),
    (518, 285), (521, 286), (520, 300), (514, 318), (510, 329),
    (500, 327), (489, 321), (482, 309), (476, 309), (463, 321),
    (450, 328), (446, 329), (443, 311), (444, 294),
], dtype=np.int32)
cv2.fillPoly(alpha, [bow_tie_outline], 255)
rgb[alpha == 0] = 0
foreground = Image.fromarray(rgb).convert("RGBA")
foreground.putalpha(Image.fromarray(alpha))
foreground.save(output / "butler-foreground.png", optimize=True)

noise = np.random.default_rng(7).normal(128, 28, (128, 128)).clip(0, 255).astype(np.uint8)
Image.fromarray(noise).save(output / "grain.png", optimize=True)
print("Encoded standing portrait, foreground depth layer and static grain.")
