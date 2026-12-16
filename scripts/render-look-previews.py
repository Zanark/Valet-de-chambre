"""Recolour existing fictional editorials locally; not virtual try-on or new AI."""

from pathlib import Path
import colorsys
from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1] / "public" / "editorial"
COLOURS = {
    "charcoal-tee": "#474944", "white-tee": "#eeeef0", "sand-tee": "#c4a16d",
    "lilac-tee": "#d3bfdd", "red-tee": "#b73540",
}
SHIRTS = {
    "blue-jeans": [(167,105),(184,82),(202,78),(221,91),(226,114),(260,125),
                   (285,133),(316,137),(342,123),(358,115),(380,118),(398,132),
                   (412,156),(431,204),(445,246),(443,268),(434,291),(425,281),
                   (425,261),(410,255),(407,279),(397,291),(376,295),(356,295),
                   (319,309),(282,321),(256,335),(255,309),(246,264),(236,224),
                   (215,194),(199,161),(193,148)],
    "black-cargos": [(1016,286),(1032,273),(1050,267),(1072,277),(1115,277),
                     (1157,240),(1187,223),(1210,213),(1241,190),(1267,162),
                     (1294,137),(1318,115),(1341,109),(1357,123),(1343,150),
                     (1324,176),(1306,204),(1289,235),(1264,260),(1235,285),
                     (1211,300),(1200,325),(1205,352),(1214,383),(1226,413),
                     (1224,444),(1207,457),(1173,471),(1136,482),(1100,480),
                     (1076,467),(1066,448),(1068,420),(1060,393),(1050,371),
                     (1045,347),(1025,332),(1014,314)],
}


def render():
    output = ROOT / "looks"
    output.mkdir(exist_ok=True)
    for bottom, source, crop in [
        ("blue-jeans", "story-1200", (80, 0, 640, 800)),
        ("black-cargos", "movement-1600", (725, 0, 1525, 900)),
    ]:
        image = Image.open(ROOT / f"{source}.webp").convert("RGB")
        mask = Image.new("L", image.size)
        ImageDraw.Draw(mask).polygon(SHIRTS[bottom], fill=255)
        pixels, selected = image.load(), mask.load()
        for y in range(image.height):
            for x in range(image.width):
                r, g, b = pixels[x, y]
                h, s, _ = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
                skin = .025 < h < .14 and s > .2 and r > b * 1.14 and r > g * 1.08
                exposed = ((195 < x < 253 and 95 < y < 180) or (390 < x < 437 and 260 < y < 322)) if bottom == "blue-jeans" else (
                    (1170 < x < 1300 and 290 < y < 340) or (1060 < x < 1140 and 220 < y < 276) or (x > 1325 and y < 130)
                )
                if skin and exposed:
                    selected[x, y] = 0
        mask = mask.filter(ImageFilter.GaussianBlur(.6))
        for top, colour in COLOURS.items():
            target = tuple(int(colour[i:i + 2], 16) for i in (1, 3, 5))
            recoloured = Image.new("RGB", image.size)
            result = recoloured.load()
            for y in range(image.height):
                for x in range(image.width):
                    r, g, b = pixels[x, y]
                    light = (.2126 * r + .7152 * g + .0722 * b)
                    shade = (light / 170) if bottom == "blue-jeans" else (.25 + light / 110)
                    result[x, y] = tuple(max(0, min(255, round(c * shade))) for c in target)
            ImageOps.pad(Image.composite(recoloured, image, mask).crop(crop), (600, 800),
                         color=image.getpixel((0, 0))).save(
                output / f"{top}--{bottom}.webp", quality=86, method=6
            )


if __name__ == "__main__":
    render()
