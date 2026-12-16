"""Prepare generated layered studies; recolour only the smooth inner layer."""

import argparse
import hashlib
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageOps

from raster_colour import linear, srgb

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "editorial"
COLOURS = {
    "charcoal-tee": "#474944", "white-tee": "#eeeef0", "sand-tee": "#c4a16d",
    "lilac-tee": "#d3bfdd", "red-tee": "#b73540",
}
PAPER = (225, 222, 214)
TEXTURES = ["brown-waffle", "olive-ribbed", "grey-ribbed"]


def polygon(shape, points):
    mask = np.zeros(shape[:2], np.uint8)
    cv2.fillPoly(mask, [np.array(points, np.int32)], 255)
    return mask


def components(mask, minimum=30):
    _, labels, stats, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8))
    retained = np.flatnonzero(stats[:, cv2.CC_STAT_AREA] >= minimum)
    return np.isin(labels, retained[retained != 0]).astype(np.uint8) * 255


def person_mask(rgb):
    height, width = rgb.shape[:2]
    hue, saturation, value = cv2.split(cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV))
    cyan = (hue >= 78) & (hue <= 104) & (saturation > 180) & (value > 160)
    mask = components(~cyan, 1000)
    if np.count_nonzero(mask) < width * height * .15:
        raise RuntimeError("The person mask lost the model")
    return mask


def layer_masks(rgb, bottom, person):
    height, width = rgb.shape[:2]
    hue, saturation, value = cv2.split(cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV))
    region = np.zeros((height, width), np.uint8)
    if bottom == "blue-jeans":
        sleeves = [
            [(220, 327), (313, 327), (287, 505), (220, 512)],
            [(478, 290), (538, 279), (565, 464), (506, 470)],
        ]
        collar = [(329, 155), (341, 167), (361, 175), (380, 176), (402, 165), (407, 153), (416, 151), (409, 172), (383, 184), (357, 183), (334, 172), (325, 162)]
    else:
        sleeves = [
            [(189, 310), (264, 325), (250, 477), (191, 483)],
            [(438, 323), (510, 325), (526, 502), (479, 510)],
        ]
        collar = [(318, 156), (328, 170), (351, 180), (378, 184), (394, 178), (399, 163), (405, 166), (402, 185), (382, 193), (352, 190), (325, 179), (313, 164)]
    for outline in [*sleeves, collar]:
        region |= polygon(rgb.shape, outline)
    fabric = (saturation < 62) & (value > 115)
    inner = components((region > 0) & fabric & (person > 0))
    exterior = inner.copy()
    cv2.floodFill(exterior, None, (0, 0), 255)
    inner |= cv2.bitwise_not(exterior)
    inner[person == 0] = 0
    outer_outline = (
        [(329, 154), (321, 171), (269, 199), (249, 226), (224, 337), (242, 344),
         (298, 357), (301, 341), (296, 470), (350, 465), (449, 459), (495, 454),
         (481, 327), (500, 317), (555, 294), (519, 203), (482, 177), (408, 150),
         (402, 165), (381, 181), (357, 179), (339, 170)]
        if bottom == "blue-jeans" else
        [(317, 157), (299, 166), (241, 190), (223, 217), (183, 317), (203, 328),
         (253, 348), (260, 333), (256, 479), (320, 482), (391, 482), (453, 481),
         (445, 348), (477, 350), (519, 333), (492, 271), (473, 213), (455, 201),
         (403, 168), (399, 179), (378, 188), (349, 183), (325, 171)]
    )
    outer_region = polygon(rgb.shape, outer_outline)
    outer = components((outer_region > 0) & (saturation < 60) & (value < 145) & (value > 25) & (person > 0))
    outer[inner > 0] = 0
    if np.count_nonzero(inner) < 4000 or np.count_nonzero(outer) < 12000:
        raise RuntimeError(f"Missing fabric in smooth/{bottom}: inner={np.count_nonzero(inner)}, outer={np.count_nonzero(outer)}")
    return inner, outer


def recolour(rgb, mask, colour):
    source = linear(rgb)
    luminance = source @ np.array([.2126, .7152, .0722])
    reference = np.median(luminance[mask > 0])
    if reference <= 0:
        raise RuntimeError("Invalid inner-layer exposure")
    shading = (luminance / reference) ** .7
    target = np.array([int(colour[i:i + 2], 16) for i in (1, 3, 5)])
    base = linear(target) * .68
    replacement = base * shading[..., None] / (1 + base * (shading[..., None] - 1))
    result = rgb.copy()
    result[mask > 0] = srgb(replacement)[mask > 0]
    return result


def compose(rgb, person):
    if person is None:
        image = Image.fromarray(rgb[:, 15:-15])
        image.thumbnail((600, 800), Image.Resampling.LANCZOS)
        frame = Image.new("RGB", (600, 800))
        left = (600 - image.width) // 2
        frame.paste(image.crop((0, 0, 1, image.height)).resize((left, 800)), (0, 0))
        frame.paste(image, (left, 0))
        frame.paste(image.crop((image.width - 1, 0, image.width, image.height)).resize((600 - left - image.width, 800)), (left + image.width, 0))
        return frame
    # Erode mixed chroma-edge pixels before the narrow feather; never alter skin.
    alpha = cv2.erode(person, np.ones((3, 3), np.uint8))
    alpha = cv2.GaussianBlur(alpha, (3, 3), .45)[..., None] / 255
    result = np.uint8(np.round(rgb * alpha + np.array(PAPER) * (1 - alpha)))
    return ImageOps.pad(Image.fromarray(result), (600, 800), color=PAPER, method=Image.Resampling.LANCZOS)


def render(args):
    directory = PUBLIC / "layered"
    directory.mkdir(exist_ok=True)
    looks = PUBLIC / "looks"
    looks.mkdir(exist_ok=True)
    records = []
    review = []
    for bottom, path in [("black-cargos", args.cargo), ("blue-jeans", args.denim)]:
        sheet = Image.open(path).convert("RGB")
        if sheet.size != (1536, 1024):
            raise RuntimeError(f"Unexpected textured sheet size: {sheet.size}")
        for index, name in enumerate(TEXTURES):
            rgb = np.array(sheet.crop((index * 512, 0, (index + 1) * 512, 1024)))
            records.append(prepare(rgb, name, bottom, directory, looks, bottom == "black-cargos", review))
    sheet = Image.open(args.smooth).convert("RGB")
    if sheet.size != (1536, 1024):
        raise RuntimeError(f"Unexpected smooth sheet size: {sheet.size}")
    for index, bottom in enumerate(["blue-jeans", "black-cargos"]):
        rgb = np.array(sheet.crop((index * 768, 0, (index + 1) * 768, 1024)))
        records.append(prepare(rgb, "smooth", bottom, directory, looks, True, review))
    products = Image.open(args.products).convert("RGB")
    for index, name in enumerate(TEXTURES):
        left, right = round(index * products.width / 3), round((index + 1) * products.width / 3)
        ImageOps.pad(products.crop((left, 0, right, products.height)), (341, 512), color=(242, 239, 232)).save(
            PUBLIC / f"{name}.webp", quality=95, method=6)
    (directory / "manifest.json").write_text(json.dumps({
        "method": "Eight generated source crops. Only the two smooth-inner bases are recoloured, using separate person, inner and outer masks. Six textured studies retain generated fabric pixels. Textured denim retains its gradient background because experimental cutouts removed brown sleeves.",
        "sourceFiles": records,
        "sourceSheetSha256": {name: hashlib.sha256(Path(path).read_bytes()).hexdigest() for name, path in
                              [("cargo", args.cargo), ("denim", args.denim), ("smooth", args.smooth), ("products", args.products)]},
        "outputSize": [600, 800],
        "casting": "Historical generated batch predates the subsequent request to favor dusky/brown-skinned fictional Indian models in future images. No skin recolouring.",
    }, indent=2) + "\n", encoding="utf-8")
    contact = Image.new("RGB", (4 * 300, 2 * 440), PAPER)
    for index, (name, image) in enumerate(review):
        x, y = index % 4 * 300, index // 4 * 440
        contact.paste(image.resize((300, 400)), (x, y))
        ImageDraw.Draw(contact).text((x + 5, y + 406), name, fill="black")
    review_path = ROOT / ".local" / "layered-review.jpg"
    contact.save(review_path, quality=92)
    print(f"Rendered sixteen layered studies, three product cards and eight source/mask records. Review: {review_path}")


def prepare(rgb, name, bottom, directory, looks, flat, review):
    key = f"{name}--{bottom}"
    person = person_mask(rgb) if flat else None
    inner, outer = layer_masks(rgb, bottom, person) if name == "smooth" else (None, None)
    Image.fromarray(rgb).save(directory / f"{key}.webp", lossless=True, method=6)
    for role, mask in [("person", person), ("inner", inner), ("outer", outer)]:
        if mask is not None:
            Image.fromarray(mask).save(directory / f"{key}-{role}.png")
    variants = COLOURS if name == "smooth" else {name: None}
    for top, colour in variants.items():
        result = recolour(rgb, inner, colour) if colour else rgb
        compose(result, person).save(looks / f"{top}--{bottom}.webp", quality=95, method=6)
    marked = rgb.copy()
    if inner is not None:
        marked[inner > 0] = (255, 170, 35)
        marked[outer > 0] = (190, 60, 170)
    review.append((key, compose(marked, person)))
    return {"key": key, "size": [rgb.shape[1], rgb.shape[0]], "innerPixels": int(np.count_nonzero(inner)) if inner is not None else None,
            "outerPixels": int(np.count_nonzero(outer)) if outer is not None else None, "background": "chroma-keyed to paper" if flat else "generated gradient retained; no person cutout",
            "recoloured": name == "smooth"}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    for option in ["cargo", "denim", "smooth", "products"]:
        parser.add_argument(f"--{option}", type=Path, required=True)
    render(parser.parse_args())
