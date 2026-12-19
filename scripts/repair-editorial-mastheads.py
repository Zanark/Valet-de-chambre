"""Stage lossless, word-local masthead corrections; never overwrite source art."""

import argparse
import hashlib
import json
import os
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


SMALL_WORDS = {
    "brown-waffle--black-cargos--tucked": (410, 135, 575, 157),
    "brown-waffle--black-cargos--untucked": (410, 129, 577, 153),
    "brown-waffle--blue-jeans--tucked": (386, 132, 565, 157),
    "brown-waffle--blue-jeans--untucked": (388, 128, 564, 152),
}


def lettering(image, identity):
    rgb = np.asarray(image)
    small = identity in SMALL_WORDS
    if small:
        search = SMALL_WORDS[identity]
        minimum_height = 10
    else:
        layered = identity.endswith(("--charcoal", "--light-olive"))
        blue = "--blue-jeans--" in identity
        if layered:
            search = (83, 87, 493, 160) if blue else (76, 87, 495, 160)
        elif identity.endswith("--cloud-white"):
            search = (73, 87, 526, 165)
        else:
            search = (72, 87, 535, 165) if blue else (84, 87, 542, 165)
        minimum_height = 35
    left, top, right, bottom = search
    crop = rgb[top:bottom, left:right]
    light = cv2.cvtColor(crop, cv2.COLOR_RGB2GRAY)
    contrast = cv2.morphologyEx(light, cv2.MORPH_TOPHAT, np.ones((21, 21), dtype="uint8"))
    ink = ((light > 175) & (contrast > 12)).astype("uint8")
    count, labels, stats, _ = cv2.connectedComponentsWithStats(ink)
    selected = np.zeros(ink.shape, dtype="uint8")
    boxes = []
    for label in range(1, count):
        x, y, width, height, area = map(int, stats[label])
        if minimum_height <= height <= (30 if small else 75) and 3 <= width <= (35 if small else 95) and area >= (8 if small else 35):
            selected[labels == label] = 255
            boxes.append([x + left, y + top, width, height])
    if len(boxes) < 4:
        raise ValueError(f"Insufficient isolated masthead glyphs: {boxes}")
    box = list(search) if small else [
        left, max(top, int(np.median([item[1] for item in boxes])) - 3),
        right, min(bottom, int(np.median([item[1] + item[3] for item in boxes])) + 3)]
    mask = np.zeros(rgb.shape[:2], dtype="uint8")
    mask[top:bottom, left:right] = ink * 255
    mask = cv2.dilate(mask, np.ones((3, 3), dtype="uint8"))
    colours = rgb[top:bottom, left:right][selected > 0]
    colour = tuple(int(value) for value in np.percentile(colours, 85, axis=0))
    return box, mask, colour, boxes


def font_at(height):
    path = ROOT / "public" / "fonts" / "bodoni-moda-normal.woff2"
    size = 10
    while True:
        font = ImageFont.truetype(str(path), size)
        box = font.getbbox("CHAMBRE")
        if box[3] - box[1] > height:
            break
        chosen = font
        size += 1
    return chosen


def draw_word(image, region, colour, small):
    left, top, right, bottom = region
    font = font_at(min(bottom - top - 6, 18 if small else 65))
    text = "CHAMBRE"
    lengths = [font.getlength(char) for char in text]
    tracking = (right - left - 6 - sum(lengths)) / (len(text) - 1)
    if tracking < -2:
        raise ValueError(f"Correct lettering cannot fit its original word region: {region}")
    ink = Image.new("L", image.size)
    draw = ImageDraw.Draw(ink)
    x = left + 3
    y = top + 3 - font.getbbox(text)[1]
    for char, length in zip(text, lengths):
        draw.text((x, y), char, font=font, fill=255, stroke_width=1, stroke_fill=255)
        x += length + tracking
    bounds = ink.getbbox()
    if not bounds or not (left <= bounds[0] < bounds[2] <= right and top <= bounds[1] < bounds[3] <= bottom):
        raise ValueError(f"Correct lettering exceeds its original word region: {bounds}, {region}")
    return ink, colour


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--model-directory", type=Path, required=True)
    args = parser.parse_args()
    output = args.output.resolve()
    output.relative_to(ROOT / ".local")
    output.mkdir(parents=True, exist_ok=True)
    os.environ["U2NET_HOME"] = str(args.model_directory.resolve(strict=True))
    os.environ["OMP_NUM_THREADS"] = "4"
    from rembg import new_session, remove

    session = new_session("u2net", providers=["CPUExecutionProvider"])
    source = ROOT / "public" / "editorial" / "combinations" / "covers"
    quality = json.loads((ROOT / "src" / "editorial-quality.json").read_text())["assets"]
    receipt = {"masthead": "VALET de CHAMBRE", "replacementWord": "CHAMBRE",
               "method": "Original cover, native dimensions; deterministic Bodoni word only. Lossless output with exact decoded pixel equality outside the declared original-word region. Original VALET/de, headline, room, pose and shoes retained; salient foreground occludes lettering without relocating a person or room.",
               "rendererSHA256": sha(Path(__file__)),
               "fontSHA256": sha(ROOT / "public" / "fonts" / "bodoni-moda-normal.woff2"),
               "modelSHA256": sha(args.model_directory / "u2net.onnx"), "outputs": []}
    for path in sorted(source.glob("*.webp")):
        name = f"combinations/covers/{path.stem}"
        if name in quality:
            receipt["outputs"].append({"name": name, "retainedCorrectEdition": quality[name]})
            continue
        image = Image.open(path).convert("RGB")
        original = np.asarray(image)
        small = path.stem in SMALL_WORDS
        region, old_ink, colour, glyphs = lettering(image, path.stem)
        print(path.stem, region, len(glyphs), flush=True)
        mask_path = output / f"{path.stem}.foreground.png"
        mask_receipt = mask_path.with_suffix(".json")
        mask_inputs = {"sourceSHA256": sha(path), "modelSHA256": receipt["modelSHA256"]}
        if mask_path.exists():
            saved = json.loads(mask_receipt.read_text(encoding="utf-8"))
            if saved != {**mask_inputs, "maskSHA256": sha(mask_path)}:
                raise ValueError(f"Cached foreground no longer matches the original cover/model: {path.name}")
            foreground = np.asarray(Image.open(mask_path).convert("L"))
        else:
            foreground = np.asarray(remove(image, session=session, only_mask=True))
            Image.fromarray(foreground).save(mask_path)
            mask_receipt.write_text(json.dumps({**mask_inputs, "maskSHA256": sha(mask_path)}) + "\n", encoding="utf-8")
        protected = (foreground > 128).astype("uint8")
        _, labels, stats, _ = cv2.connectedComponentsWithStats(protected)
        body = int(labels[min(image.height - 1, image.height // 2), image.width // 2])
        if body == 0:
            body = int(1 + np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        protected = (labels == body).astype("uint8")
        # Header occlusion is only the central head, never a salient window or plant.
        protected[:, :160] = 0
        protected[:, 410:] = 0
        protected[old_ink > 0] = 0
        old_ink[protected > 0] = 0
        left, top, right, bottom = region
        permitted = np.zeros(original.shape[:2], dtype="uint8")
        permitted[top:bottom, left:right] = 255
        old_ink &= permitted
        repaired = cv2.inpaint(original, old_ink, 3, cv2.INPAINT_TELEA)
        replacement, colour = draw_word(image, region, colour, small)
        new_ink = np.asarray(replacement).copy()
        new_ink[protected > 0] = 0
        result = Image.fromarray(repaired)
        result.paste(Image.new("RGB", image.size, colour), mask=Image.fromarray(new_ink))
        target = output / path.name
        result.save(target, lossless=True, method=6)
        decoded = np.asarray(Image.open(target).convert("RGB"))
        different = np.any(original != decoded, axis=2)
        outside = int(np.count_nonzero(different & (permitted == 0)))
        if outside:
            raise ValueError(f"Photographic pixels changed outside the word region: {path.name}")
        receipt["outputs"].append({
            "name": name, "path": f"editorial/brand/v1/{path.name}",
            "source": {"path": str(path.relative_to(ROOT)).replace("\\", "/"), "sha256": sha(path)},
            "sha256": sha(target), "width": image.width, "height": image.height,
            "wordRegion": region, "outsideRegionDifferingPixels": outside,
            "sourceGlyphs": glyphs, "foregroundSHA256": sha(mask_path),
            "originalLetteringMaskSHA256": hashlib.sha256(old_ink.tobytes()).hexdigest(),
            "deterministicLetteringBounds": list(replacement.getbbox()),
        })
    (output / "render.json").write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    print(f"Staged {sum('path' in item for item in receipt['outputs'])} lossless word repairs; source files untouched.")


if __name__ == "__main__":
    main()
