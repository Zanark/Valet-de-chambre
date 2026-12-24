"""Publish immutable open-front shacket products and the office-party style thumbnail."""

import argparse
from hashlib import sha256
import importlib.util
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"


def hashed(path):
    return sha256(path.read_bytes()).hexdigest()


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2) + "\n", encoding="utf-8", newline="\n")


def cutout(master):
    image = Image.open(master).convert("RGB")
    if image.width < 1000 or image.height * 3 != image.width * 4:
        raise ValueError("Expected a native portrait 3:4 product master, at least1000px wide.")
    image = image.resize((600, 800), Image.Resampling.LANCZOS)
    pixels = np.asarray(image).astype(int)
    white = (pixels.min(axis=2) > 242) & (pixels.max(axis=2) - pixels.min(axis=2) < 14)
    flood = Image.fromarray(white.astype("uint8") * 255).copy()
    for corner in [(0, 0), (599, 0), (0, 799), (599, 799)]:
        if flood.getpixel(corner) == 255:
            ImageDraw.floodfill(flood, corner, 128)
    alpha = Image.fromarray(np.where(np.asarray(flood) == 128, 0, 255).astype("uint8"))
    image.putalpha(alpha.filter(ImageFilter.GaussianBlur(.35)))
    return image


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--blue-master", type=Path, required=True)
    parser.add_argument("--olive-master", type=Path, required=True)
    parser.add_argument("--party-master", type=Path, required=True)
    args = parser.parse_args()
    spec = importlib.util.spec_from_file_location("outline", ROOT / "scripts" / "render-garment-outlines.py")
    outline = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(outline)
    products_path = ROOT / "src" / "garment-product-revisions.json"
    versions_path = ROOT / "src" / "editorial-image-revisions.json"
    products, versions = read(products_path), read(versions_path)
    outputs, sources, tiles = {}, {}, []

    def save(path, image):
        destination = PUBLIC / path
        destination.parent.mkdir(parents=True, exist_ok=True)
        from io import BytesIO
        encoded = BytesIO()
        image.save(encoded, "WEBP", lossless=True, quality=100, method=6, exact=True)
        if destination.exists() and destination.read_bytes() != encoded.getvalue():
            raise FileExistsError(f"Refusing to overwrite an immutable product: {path}")
        destination.write_bytes(encoded.getvalue())
        outputs[path] = hashed(destination)
        versions[path.removeprefix("editorial/").removesuffix(".webp")] = outputs[path][:12]
        return outputs[path]

    for identity, master in [("blue-ivory-checked-shacket", args.blue_master),
                             ("olive-black-checked-shacket", args.olive_master)]:
        old_source = PUBLIC / "editorial" / "garments" / f"{identity}.webp"
        sources[old_source.relative_to(PUBLIC).as_posix()] = hashed(old_source)
        transparent = cutout(master)
        opaque = Image.new("RGBA", (600, 800), "#f3f2ef")
        opaque.alpha_composite(transparent)
        for edition, image in [("", opaque.convert("RGB")), ("transparent", transparent),
                               ("outlined", outline.outlined_product(transparent))]:
            path = f"editorial/garments/revisions/{identity}-open-shacket-v2{'-' + edition if edition else ''}.webp"
            digest = save(path, image)
            route = f"garments/{edition + '/' if edition else ''}{identity}"
            products["assets"][route] = {"path": path, "sha256": digest}
            manifest_path = PUBLIC / "editorial" / "garments" / edition / "manifest.json"
            manifest = read(manifest_path)
            if not edition and not any(source["path"] == f"{identity}.webp" for source in manifest["sources"]):
                manifest["sources"].append({
                    "path": f"{identity}.webp", "sha256": hashed(old_source), "width": 600, "height": 800,
                    "method": "Preserved garment-only construction reference for the new reference-conditioned open-front product, not its direct pixel source. Generated master hashes are recorded in sources/open-checked-shackets-v2.json.",
                })
            item = next(item for item in manifest["garments"] if item["id"] == identity)
            next_path = ("../" if edition else "") + path.split("editorial/garments/")[1]
            if item["path"] != next_path:
                item["previousEdition"] = {"path": item["path"], "sha256": item["sha256"]}
            item.update({
                "path": next_path, "sha256": digest,
                "source": (f"../revisions/{identity}-open-shacket-v2-transparent.webp" if edition == "outlined"
                           else old_source.relative_to(PUBLIC / "editorial" / "garments").as_posix()
                           if not edition else f"../{identity}.webp"),
                "sourceSHA256": (products["assets"][f"garments/transparent/{identity}"]["sha256"]
                                 if edition == "outlined" else hashed(old_source)),
                "method": "Owner-requested reference-conditioned AI open-front shacket product; no person or inner garment. White-background extraction,600x800 resampling and existing smoothed contour; construction/colour approximation, not an actual garment photograph.",
            })
            if edition == "transparent":
                item["opaqueSourceSHA256"] = products["assets"][f"garments/{identity}"]["sha256"]
            write(manifest_path, manifest)
            tiles.append((f"{identity}\n{edition or 'opaque'}", image))
    party = Image.open(args.party_master).convert("RGB")
    if party.width < 1000:
        raise ValueError("Office-party master is not native1000px-wide photography.")
    target_width = (party.height * 3 + 3) // 4
    if target_width > party.width:
        difference = target_width - party.width
        party = Image.fromarray(np.pad(np.asarray(party), ((0, 0), (difference // 2, difference - difference // 2), (0, 0)), mode="edge"))
    save("editorial/styles/business-casual-office-party-v1.webp", party)
    tiles.append(("Business Casual / thumbnail only", party))
    receipt = "public/editorial/garments/sources/open-checked-shackets-v2.json"
    if receipt not in products["receipts"]:
        products["receipts"].append(receipt)
    write(products_path, products)
    write(versions_path, versions)
    assert all(hashed(PUBLIC / path) == digest for path, digest in sources.items())
    write(ROOT / receipt, {
        "schemaVersion": 1, "reviewed": "2026-12-24",
        "authority": "Owner: update ivory-blue and olive-green shacket garment thumbnails to look like shackets; rename Colored Shirts to Business Casual and show a casual office party.",
        "masters": {"blueSHA256": hashed(args.blue_master), "oliveSHA256": hashed(args.olive_master),
                    "officePartySHA256": hashed(args.party_master)},
        "sourcesUnchanged": sources, "outputs": outputs,
        "method": "Reference-conditioned image generation; white connected-background extraction and existing smoothed white-contour product renderer. Office-party native pixels remain unchanged, with64px nearest-edge background extension on each side to fit3:4 without cropping face or complete shoes.",
        "reviewScope": "Generated masters visually checked for open fronts, respective twin-flap/single-patch pockets, colours, whole garments, no people; party checked for adult fictional model, short three-button placket, plausible anatomy, full face/shoes and office-party scene. Derivative contact sheet reviewed separately.",
        "limits": "Generated approximations, not actual owned-product photography or fit evidence. Office-party raster is Styles-thumbnail-only, never an exact outfit editorial, template or product. Existing outfit photos/templates, ratings, ownership and legal combinations unchanged. Pose-uniqueness verification remains paused.",
    })
    sheet = Image.new("RGB", (4 * 240, 2 * 350), "#d8d5ce")
    draw = ImageDraw.Draw(sheet)
    for index, (label, image) in enumerate(tiles):
        image = image.copy()
        image.thumbnail((220, 295))
        x, y = index % 4 * 240, index // 4 * 350
        sheet.paste(image, (x + (240 - image.width) // 2, y + 5), image if image.mode == "RGBA" else None)
        draw.multiline_text((x + 5, y + 306), label, fill="black", font_size=11)
    review = ROOT / ".local" / "garment-onboarding" / "shacket-thumbnails-20261224" / "review.png"
    review.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(review)
    print(json.dumps({"outputs": outputs, "originalProductsUnchanged": True, "review": str(review)}, indent=2))


if __name__ == "__main__":
    main()
