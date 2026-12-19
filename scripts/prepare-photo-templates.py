"""Register reusable historical photographs; prepare trouser-only colour masks."""

import hashlib
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / "public" / "editorial" / "combinations" / "sources"
OUTPUT = ROOT / "public" / "editorial" / "template-masks"
OUTPUT.mkdir(exist_ok=True)
historical = json.loads((SOURCES / "dynamic-sources.json").read_text())["records"]
samples = {record["source"]: record for record in historical}
templates = {}

for family, prefix in [
    ("full-tucked", "long--smooth"),
    ("full-untucked", "untucked--smooth"),
    ("henley-tucked", "long--brown-waffle"),
    ("henley-untucked", "untucked--brown-waffle"),
    ("half-tucked", "short-tucked--charcoal-half-sleeve"),
    ("half-untucked", "short--smooth"),
    ("skater", "layered--smooth"),
    ("skater-henley", "layered--brown-waffle"),
]:
    for kind, bottom in [("jeans", "blue-jeans"), ("cargo", "black-cargos")]:
        stem = f"{prefix}--{bottom}"
        photo = SOURCES / f"{stem}.webp"
        rgb = np.array(Image.open(photo).convert("RGB"))
        person = np.array(Image.open(SOURCES / f"{stem}-person.png").convert("L")) > 128
        assert rgb.shape == (800, 600, 3) and person.shape == (800, 600)
        masks = {}
        if "smooth" in prefix or family == "half-tucked":
            roles = ["inner", "outer"] if family == "skater" else ["cloth"]
            for role in roles:
                path = SOURCES / f"{stem}-{role}.png"
                assert path.exists()
                masks["outer" if role == "outer" else "top"] = str(path.relative_to(ROOT / "public")).replace("\\", "/")
        elif family == "skater-henley":
            masks["outer"] = f"editorial/combinations/sources/{stem}-outer.png"
        occupied = np.zeros(person.shape, dtype=bool)
        for path in masks.values():
            mask = np.array(Image.open(ROOT / "public" / path).convert("L"))
            assert mask.shape == person.shape and not np.any(occupied & (mask > 0))
            occupied |= mask > 0
        hue, saturation, value = cv2.split(cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV))
        rows = np.arange(800)[:, None]
        colour = ((hue >= 90) & (hue <= 135) & (saturation > 30)) if kind == "jeans" else ((saturation < 90) & (value < 150))
        skin = (hue < 30) & (saturation > 35)
        bottom_mask = np.uint8(person & ~occupied & ~skin & colour & (rows > 290)) * 255
        record = samples.get(stem, {})
        for x, y in record.get("protectedSamples", []):
            cv2.circle(bottom_mask, (x, y), 18, 0, -1)
        count, labels, stats, _ = cv2.connectedComponentsWithStats(bottom_mask)
        retained = [index for index in range(1, count) if stats[index, cv2.CC_STAT_AREA] > 300]
        bottom_mask = np.uint8(np.isin(labels, retained)) * 255
        assert np.count_nonzero(bottom_mask) > 2000, stem
        assert not np.any((bottom_mask > 0) & occupied)
        path = OUTPUT / f"{family}-{kind}-bottom.png"
        Image.fromarray(bottom_mask).save(path)
        masks["bottom"] = str(path.relative_to(ROOT / "public")).replace("\\", "/")
        templates[f"{family}-{kind}"] = {
            "family": family,
            "photo": str(photo.relative_to(ROOT / "public")).replace("\\", "/"),
            "sha256": hashlib.sha256(photo.read_bytes()).hexdigest(),
            "masks": masks,
            "limits": "Reused historical fictional model; masked colour approximation. Base fabric, pose and geometry are retained, not an exact garment or fit prediction.",
        }

assert len(templates) == 16
assert len({base["sha256"] for base in templates.values()}) == 16
(ROOT / "src" / "outfit-photo-templates.json").write_text(json.dumps(templates, indent=2) + "\n")
print("Registered 16 distinct existing photographic bases and 16 small trouser masks; no AI or per-outfit raster generation.")
