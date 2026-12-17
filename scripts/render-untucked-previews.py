"""Extend the reviewed catalogue with genuine untucked silhouettes, without replacing old previews."""
import argparse
import hashlib
import json
from pathlib import Path
import runpy

import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
PIPELINE = runpy.run_path(str(ROOT / "scripts" / "render-dynamic-previews.py"))
PALETTE = {key: value for key, value in PIPELINE["PALETTE"].items() if key.endswith("-tee")}
OUTPUT = ROOT / "public" / "editorial" / "combinations"


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def figures(path):
    image = np.array(Image.open(path).convert("RGBA"))
    _, labels, stats, centres = cv2.connectedComponentsWithStats(np.uint8(image[..., 3] > 192))
    selected = sorted(range(1, len(stats)), key=lambda n: stats[n, 4], reverse=True)[:4]
    if len(selected) != 4 or min(stats[n, 4] for n in selected) < 50000:
        raise RuntimeError(f"Expected four complete separated alpha subjects: {path.name}")
    return image, [(np.uint8(labels == n) * 255, stats[n])
                   for n in sorted(selected, key=lambda n: centres[n, 0])]


def render(paths):
    output = OUTPUT / "untucked"
    sources = OUTPUT / "sources"
    output.mkdir(exist_ok=True)
    specifications = [
        [(0, "smooth", "blue-jeans", [(178, 125), (180, 700)], [(200, 300)]),
         (1, "smooth", "black-cargos", [(569, 125), (500, 580)], [(565, 300)]),
         (2, "brown-waffle", "blue-jeans", [(952, 125), (960, 700)], []),
         (3, "brown-waffle", "black-cargos", [(1350, 125), (1300, 620)], [])],
        [(2, "grey-ribbed", "blue-jeans", [(1030, 115), (1050, 650)], []),
         (3, "grey-ribbed", "black-cargos", [(1430, 115), (1470, 550)], [])],
    ]
    outputs, checks, review = [], [], []
    for path, specs in zip(paths, specifications, strict=True):
        image, people = figures(path)
        height, width = image.shape[:2]
        for index, top, bottom, protected, positive in specs:
            person, stats = people[index]
            x, y, w, h, _ = map(int, stats)
            if x == 0 or y == 0 or x + w >= width or y + h >= height:
                raise RuntimeError(f"Clipped untucked subject: {top}/{bottom}")
            scale = min(552 / w, 752 / h)
            resized = round(w * scale), round(h * scale)
            offset = (600 - resized[0]) // 2, (800 - resized[1]) // 2
            rgb_frame = Image.new("RGB", (600, 800), PIPELINE["PAPER"])
            crop = Image.fromarray(image[..., :3]).crop((x, y, x + w, y + h))
            rgb_frame.paste(crop.resize(resized, Image.Resampling.LANCZOS), offset)
            alpha = Image.new("L", (600, 800))
            alpha.paste(Image.fromarray(person).crop((x, y, x + w, y + h)).resize(
                resized, Image.Resampling.NEAREST), offset)
            rgb, visible = np.array(rgb_frame), np.array(alpha) > 0
            mask = PIPELINE["fabric_mask"](rgb, visible, "cloth") if top == "smooth" else np.zeros(visible.shape, np.uint8)

            def mapped(point):
                px, py = point
                return round((px - x) * resized[0] / w + offset[0]), round((py - y) * resized[1] / h + offset[1])

            for point in protected:
                px, py = mapped(point)
                if not visible[py, px] or mask[py, px]:
                    raise RuntimeError(f"Protected sample failed: {top}/{bottom}/{point}")
            for point in positive:
                px, py = mapped(point)
                if not mask[py, px]:
                    raise RuntimeError(f"Missing positive fabric sample: {top}/{bottom}/{point}")
            key = f"untucked--{top}--{bottom}"
            # Public production sources are white, never the temporary green key.
            source_rgb = PIPELINE["recolour"](rgb, mask, PALETTE["white-tee"]) if top == "smooth" else rgb
            source = Image.fromarray(source_rgb).convert("RGBA")
            source.putalpha(alpha)
            source.save(sources / f"{key}.webp", lossless=True, method=5)
            alpha.save(sources / f"{key}-person.png")
            if top == "smooth":
                Image.fromarray(mask).save(sources / f"{key}-cloth.png")
            for name, colour in (PALETTE.items() if top == "smooth" else [(top, None)]):
                result = PIPELINE["recolour"](rgb, mask, colour) if colour else rgb
                if not np.array_equal(result[mask == 0], rgb[mask == 0]):
                    raise RuntimeError(f"Recolour escaped garment: {name}/{bottom}")
                final = Image.fromarray(result).convert("RGBA")
                final.putalpha(alpha)
                destination = output / f"{name}--{bottom}.webp"
                final.save(destination, quality=94, method=5)
                outputs.append({"path": f"untucked/{destination.name}", "sha256": digest(destination), "source": key})
                review.append((f"{name} / {bottom}", final))
            checks.append({"source": key, "image": f"sources/{key}.webp",
                           "personMask": f"sources/{key}-person.png",
                           "clothMasks": [f"sources/{key}-cloth.png"] if top == "smooth" else [],
                           "protectedSamples": [mapped(point) for point in protected],
                           "positiveSamples": [mapped(point) for point in positive],
                           "outsideClothUnchanged": True, "alphaOutsidePersonZero": True})
    if len(outputs) != 14 or len(checks) != 6:
        raise RuntimeError(f"Incomplete untucked edition: {len(outputs)}/{len(checks)}")
    extension = {
        "edition": "untucked-v1-2026-12-17", "outputSize": [600, 800],
        "method": "Six approved subjects from two generated alpha sheets; actual free hems, alpha-component framing and local smooth-shirt recolouring. Only final owned colours are published; two unconfirmed olive subjects are excluded.",
        "ownership": "Seven owned long tops supply this free-hem edition; the separately owned charcoal half sleeve has no extra tuck identity. Olive ownership is withdrawn. Footwear and fictional models are not inventory or fit evidence.",
        "sourceSheetSha256": [digest(path) for path in paths], "outputs": outputs, "maskChecks": checks,
    }
    (sources / "untucked-sources.json").write_text(json.dumps(extension, indent=2) + "\n", encoding="utf-8")
    manifest_path = OUTPUT / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest["outputs"] = [o for o in manifest["outputs"] if not o["path"].startswith("untucked/")] + outputs
    manifest["maskChecks"] = [s for s in manifest["maskChecks"] if not s["source"].startswith("untucked--")] + checks
    manifest["edition"] = "dynamic-poses-plus-untucked-2026-12-17"
    manifest["untuckedEdition"] = "sources/untucked-sources.json"
    manifest["ownership"] = "Ten current owned garments / sixteen base pairs. Historical olive and short/outer reference identities remain independent of current inventory. Footwear is not inventory."
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    runpy.run_path(str(ROOT / "scripts" / "refine-garment-previews.py"))["refine"](OUTPUT)
    contact = Image.new("RGB", (1200, 858), PIPELINE["PAPER"])
    draw = ImageDraw.Draw(contact)
    for index, (label, final) in enumerate(review):
        x, y = index % 6 * 200, index // 6 * 286
        thumbnail = final.resize((200, 267))
        contact.paste(thumbnail, (x, y), thumbnail.getchannel("A"))
        draw.text((x + 2, y + 269), label, fill="black", font_size=8)
    review_path = ROOT / ".local" / "untucked-review.jpg"
    contact.save(review_path, quality=94)
    print(json.dumps({"outputs": len(outputs), "sources": len(checks), "contact": str(review_path)}))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sheets", nargs=2, type=Path)
    render(parser.parse_args().sheets)
