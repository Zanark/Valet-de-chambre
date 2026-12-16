"""Original raster tailoring mark: ivory collar, bow tie, brass frame."""

from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1] / "public"
icon = Image.new("RGB", (512, 512), "#171715")
draw = ImageDraw.Draw(icon)
draw.rounded_rectangle((24, 24, 488, 488), radius=82, outline="#b8a37a", width=10)
draw.polygon([(115, 174), (208, 126), (256, 186), (304, 126), (397, 174),
              (345, 405), (167, 405)], fill="#f3eee2")
draw.polygon([(113, 173), (172, 142), (216, 251), (179, 300), (235, 405),
              (99, 405)], fill="#272824")
draw.polygon([(399, 173), (340, 142), (296, 251), (333, 300), (277, 405),
              (413, 405)], fill="#272824")
draw.line([(172, 142), (216, 251), (179, 300)], fill="#b8a37a", width=8)
draw.line([(340, 142), (296, 251), (333, 300)], fill="#b8a37a", width=8)
draw.polygon([(190, 185), (246, 202), (246, 226), (190, 244)], fill="#171715")
draw.polygon([(322, 185), (266, 202), (266, 226), (322, 244)], fill="#171715")
draw.rounded_rectangle((242, 199, 270, 229), radius=7, fill="#171715")
for y in (278, 321, 364):
    draw.ellipse((250, y, 262, y + 12), fill="#171715")
icon.resize((64, 64), Image.Resampling.LANCZOS).save(root / "favicon.png")
icon.resize((180, 180), Image.Resampling.LANCZOS).save(root / "apple-touch-icon.png")
icon.save(root / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
