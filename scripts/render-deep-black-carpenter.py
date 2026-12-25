"""Recolour the corrected relaxed carpenter photograph without changing its geometry."""

from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
ID = "deep-black-carpenter-jeans"
STAGE = ROOT / ".local" / "garment-onboarding" / ID
SOURCE = ROOT / "public" / "editorial" / "garments" / "revisions" / "reddish-brown-carpenter-jeans-relaxed-v2-transparent.webp"
SOURCE_SHA = "2af0e37fd1cc1e9f5af11fbecd18186b5443654f9328ad439d0ae3baeaf48c64"


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def recolour(image):
    result = image.copy()
    for y in range(image.height):
        for x in range(image.width):
            r, g, b, a = image.getpixel((x, y))
            # Retain the photographed metal waist button; only denim RGB changes.
            if (x - 305) ** 2 + (y - 67) ** 2 <= 8 ** 2 or a == 0:
                continue
            luma = .2126 * r + .7152 * g + .0722 * b
            value = max(0, min(253, round(2 + luma * .33)))
            result.putpixel((x, y), (value, value, value + 2, a))
    return result


def main():
    if digest(SOURCE) != SOURCE_SHA:
        raise ValueError("Corrected relaxed carpenter source changed; review before recolouring.")
    image = Image.open(SOURCE).convert("RGBA")
    result = recolour(image)
    records = {}
    for edition in ["opaque", "transparent"]:
        folder = STAGE / "products" / edition
        folder.mkdir(parents=True, exist_ok=True)
        output = folder / f"{ID}.webp"
        rendered = result
        if edition == "opaque":
            rendered = Image.new("RGBA", image.size, "white")
            rendered.alpha_composite(result)
            rendered = rendered.convert("RGB")
        rendered.save(output, "WEBP", lossless=True, quality=100, method=6, exact=True)
        record = {"id": ID, "path": output.name, "width": 600, "height": 800,
                  "sha256": digest(output), "sourceSHA256": SOURCE_SHA}
        (folder / "manifest.json").write_text(json.dumps({"garments": [record]}, indent=2) + "\n", encoding="utf-8")
        records[edition] = record
    subprocess.run([sys.executable, str(ROOT / "scripts" / "render-garment-outlines.py"),
                    "--source", str(STAGE / "products" / "transparent"),
                    "--output", str(STAGE / "products" / "outlined")], check=True)
    outline_manifest = json.loads((STAGE / "products" / "outlined" / "manifest.json").read_text(encoding="utf-8"))
    records["outlined"] = outline_manifest["garments"][0]
    if result.getchannel("A").tobytes() != image.getchannel("A").tobytes():
        raise ValueError("Transparent geometry changed.")
    review = STAGE / "review"
    review.mkdir(parents=True, exist_ok=True)
    sheet = Image.new("RGB", (1200, 920), "#dddddd")
    draw = ImageDraw.Draw(sheet)
    for row, background in enumerate(["#f3f0ea", "#24242a"]):
        for col, edition in enumerate(["source", "opaque", "transparent", "outlined"]):
            path = SOURCE if edition == "source" else STAGE / "products" / edition / f"{ID}.webp"
            tile = Image.new("RGBA", (300, 400), background)
            tile.alpha_composite(Image.open(path).convert("RGBA").resize((300, 400), Image.Resampling.LANCZOS))
            sheet.paste(tile.convert("RGB"), (col * 300, row * 460 + 35))
            draw.text((col * 300 + 8, row * 460 + 8), f"{edition} / {background}", fill="black")
    sheet.save(review / "products-contact.png")
    result.crop((130, 45, 465, 420)).save(review / "pockets-detail.png")
    evidence = {
        "garmentId": ID,
        "requestStarted": "2026-12-25T20:13:35.554+05:30",
        "source": str(SOURCE.relative_to(ROOT)),
        "sourceSHA256": SOURCE_SHA,
        "method": "Local RGB-only recolouring: round(2 + 0.33 * weighted encoded-RGB luma using 0.2126/0.7152/0.0722), neutral deep black with blue channel +2. Photographed metal waist button retained. Identical transparent alpha, native 600x800, no crop, warp, fabric blur, drawing, AI generation or upscale. Existing smoothed contour processor applied separately.",
        "ownerConfirmed": "Explicitly owned deep-black carpenter jeans; same relaxed/baggy straight construction as corrected reddish-brown carpenter, narrower than wide olive.",
        "limits": "Photographic colour derivative of an existing generated approximation, not a photograph of the actual owned garment. Six-pocket inventory claim and wearer-left hammer loop inherited from owner-confirmed same construction; back pockets are not visible here. Size, fibre, weight, dimensions and personal fit unknown. No dedicated editorial or pose-uniqueness review.",
        "alphaIdentical": True,
        "products": records,
        "visualReview": "Pending actual review of products-contact.png and pockets-detail.png.",
    }
    (STAGE / "asset-evidence.json").write_text(json.dumps(evidence, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"stage": str(STAGE), "products": records}, indent=2))


if __name__ == "__main__":
    main()
