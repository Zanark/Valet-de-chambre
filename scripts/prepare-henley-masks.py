"""Add source-bound inner-shirt masks without rewriting historical photographs."""

import hashlib
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
REGISTRY = ROOT / "src" / "outfit-photo-templates.json"
OUTPUT = PUBLIC / "editorial" / "template-masks"
FENCES = {
    "henley-tucked-jeans": [(184, 110), (216, 133), (202, 152), (238, 135), (290, 136), (302, 155), (317, 159), (331, 151), (349, 130), (450, 140), (500, 382), (434, 389), (385, 245), (400, 340), (230, 340), (220, 235), (110, 235), (110, 160)],
    "henley-tucked-cargo": [(181, 94), (209, 110), (194, 152), (230, 135), (285, 134), (295, 149), (315, 164), (337, 148), (349, 123), (450, 140), (510, 396), (436, 396), (395, 250), (410, 340), (230, 340), (215, 240), (105, 240), (105, 170)],
    "henley-untucked-jeans": [(262, 126), (280, 151), (296, 159), (311, 149), (327, 120), (425, 140), (450, 400), (394, 401), (381, 370), (247, 395), (210, 395), (215, 348), (180, 356), (155, 350), (155, 260), (170, 155), (200, 135)],
    "henley-untucked-cargo": [(185, 122), (218, 140), (204, 157), (239, 135), (286, 143), (297, 160), (317, 164), (333, 153), (349, 130), (445, 140), (475, 396), (413, 396), (397, 264), (410, 400), (225, 400), (225, 245), (120, 250), (120, 180)],
    "skater-henley-jeans": [(184, 127), (215, 145), (199, 164), (230, 155), (279, 151), (294, 163), (314, 169), (339, 153), (351, 140), (445, 165), (495, 431), (432, 432), (394, 280), (230, 280), (218, 245), (110, 260), (105, 210)],
    "skater-henley-cargo": [(183, 119), (212, 138), (199, 161), (235, 145), (281, 147), (291, 158), (315, 162), (337, 148), (351, 134), (450, 155), (505, 397), (438, 397), (395, 280), (230, 280), (216, 250), (105, 255), (100, 195)],
}


def main():
    registry = json.loads(REGISTRY.read_text())
    records = []
    for key, polygon in FENCES.items():
        base = registry[key]
        photo = PUBLIC / base["photo"]
        assert hashlib.sha256(photo.read_bytes()).hexdigest() == base["sha256"], key
        rgb = Image.open(photo).convert("RGB")
        person = Image.open(photo.with_name(photo.stem + "-person.png")).convert("L")
        assert rgb.size == person.size == (600, 800), key
        fence = Image.new("L", rgb.size)
        ImageDraw.Draw(fence).polygon(polygon, fill=255)
        colour = Image.new("L", rgb.size)
        # Source-space fences exclude skin; colour selection excludes the
        # blue outers and neutral trousers inside the wider garment bounds.
        colour.putdata([255 if r > 1.07 * g and r > 1.13 * b else 0
                        for r, g, b in rgb.getdata()])
        allowed = ImageChops.multiply(fence, person.point(lambda p: 255 if p > 128 else 0))
        for path in base["masks"].values():
            occupied = Image.open(PUBLIC / path).convert("L").point(lambda p: 255 if p > 0 else 0)
            allowed = ImageChops.subtract(allowed, occupied)
        mask = ImageChops.multiply(colour, allowed)
        mask = ImageChops.multiply(mask.filter(ImageFilter.GaussianBlur(.45)), allowed)
        assert sum(p > 250 for p in mask.getdata()) > 1000, key
        path = OUTPUT / f"{key}-black-henley-top.png"
        mask.save(path)
        base["smoothHenleyTopMask"] = str(path.relative_to(PUBLIC)).replace("\\", "/")
        records.append({"key": key, "source": base["photo"], "sourceSha256": base["sha256"],
                        "mask": base["smoothHenleyTopMask"],
                        "maskSha256": hashlib.sha256(path.read_bytes()).hexdigest(),
                        "bounds": mask.getbbox(), "fence": polygon})
    REGISTRY.write_text(json.dumps(registry, indent=2) + "\n")
    (OUTPUT / "black-henley-top-masks.json").write_text(json.dumps({
        "method": "Reviewed source-space fences and brown-cloth colour selection, protected person/other-garment masks, 0.45px feather; no photograph rewrite.",
        "scope": "The smooth black, maroon, green and white Henleys share these additional inner-shirt masks. Brown Henley rendering is unchanged. Mask filenames retain their original black-Henley identity.",
        "records": records,
    }, indent=2) + "\n")
    print("Prepared six additive Henley shirt masks; historical photographs and masks unchanged.")


if __name__ == "__main__":
    main()
