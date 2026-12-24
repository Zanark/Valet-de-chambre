import argparse
import hashlib
import importlib.util
import json
from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
ID = "olive-green-mandarin-collar-shirt"


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2) + "\n", encoding="utf-8")


def buttons(image, centers, radius):
    original = np.asarray(image.convert("RGBA")).copy()
    result = original.copy()
    exclusion = Image.new("L", image.size)
    draw = ImageDraw.Draw(exclusion)
    for x, y in centers:
        disk = Image.new("L", image.size)
        ImageDraw.Draw(disk).ellipse((x - radius, y - radius, x + radius, y + radius), fill=255)
        selected = np.asarray(disk) > 0
        luminance = original[selected, :3].astype(float) @ np.array([.2126, .7152, .0722])
        shade = np.clip(luminance / max(float(np.median(luminance)), 1), .2, 1.45)
        result[selected, :3] = np.clip(shade[:, None] * [139, 137, 121], 0, 255).astype("uint8")
        draw.ellipse((x - radius - 1, y - radius - 1, x + radius + 1, y + radius + 1), fill=255)
    assert np.array_equal(result[:, :, 3], original[:, :, 3])
    assert np.array_equal(result[np.asarray(exclusion) == 0], original[np.asarray(exclusion) == 0])
    return Image.fromarray(result), exclusion


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--thumbnail-master", type=Path, required=True)
    parser.add_argument("--colour-reference", type=Path, required=True)
    args = parser.parse_args()
    correction = read(ROOT / "src" / "olive-mandarin-colour.json")
    spec = importlib.util.spec_from_file_location("preparation", ROOT / "scripts" / "prepare-garment-package.py")
    preparation = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(preparation)
    versions_path = ROOT / "src" / "editorial-image-revisions.json"
    versions = read(versions_path)
    outputs = {}
    sources = {}

    def save(path, image):
        destination = PUBLIC / path
        encoded = BytesIO()
        if destination.suffix == ".webp":
            image.save(encoded, "WEBP", lossless=True, quality=100, method=6, exact=True)
        else:
            image.save(encoded, "PNG")
        data = encoded.getvalue()
        if destination.exists() and destination.read_bytes() != data:
            raise FileExistsError(f"Refusing to replace immutable image: {path}")
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_bytes(data)
        outputs[path] = digest(destination)
        versions[path.removeprefix("editorial/").rsplit(".", 1)[0]] = outputs[path][:12]
        return outputs[path]

    source = PUBLIC / "editorial" / "garments" / "transparent" / "brown-mandarin-collar-shirt.webp"
    sources[source.relative_to(PUBLIC).as_posix()] = digest(source)
    original = Image.open(source).convert("RGBA")
    light_buttons, excluded = buttons(original, [(299, y) for y in [199, 242, 303, 365, 427, 489, 551, 612]], 4)
    mask = Image.fromarray(np.where(np.asarray(excluded) > 0, 0, np.asarray(original.getchannel("A"))).astype("uint8"))
    transparent = preparation.recolour(light_buttons, {"top": mask}, {"top": correction["color"]}, colour_scale=1)
    assert np.array_equal(np.asarray(transparent)[:, :, 3], np.asarray(original)[:, :, 3])
    assert np.array_equal(np.asarray(transparent)[np.asarray(mask) == 0], np.asarray(light_buttons)[np.asarray(mask) == 0])
    opaque = Image.new("RGBA", (600, 800), "#f3f2ef")
    opaque.alpha_composite(transparent)
    products = read(ROOT / "src" / "garment-product-revisions.json")
    for edition, image in [("", opaque.convert("RGB")), ("transparent", transparent),
                           ("outlined", preparation.outlined_product(transparent))]:
        path = f"editorial/garments/revisions/{ID}-full-button-v3{'-' + edition if edition else ''}.webp"
        sha = save(path, image)
        route = f"garments/{edition + '/' if edition else ''}{ID}"
        products["assets"][route] = {"path": path, "sha256": sha}
        manifest_path = PUBLIC / "editorial" / "garments" / edition / "manifest.json"
        manifest = read(manifest_path)
        item = next(item for item in manifest["garments"] if item["id"] == ID)
        next_path = ("../" if edition else "") + path.split("editorial/garments/")[1]
        if item["path"] != next_path:
            item["previousEdition"] = {"path": item["path"], "sha256": item["sha256"]}
        item["path"] = next_path
        item["sha256"] = sha
        item["source"] = (f"../revisions/{ID}-full-button-v3-transparent.webp" if edition == "outlined"
                          else f"{'' if edition == 'transparent' else 'transparent/'}brown-mandarin-collar-shirt.webp")
        item["sourceSHA256"] = (products["assets"][f"garments/transparent/{ID}"]["sha256"]
                               if edition == "outlined" else digest(source))
        item["method"] = "Owner-corrected full-button construction: photographic brown-shirt geometry, reference-led dark green, locally lightened full-length buttons excluded from recolouring. Approximation, not an actual owned-garment photograph."
        if edition == "transparent":
            item["opaqueSourceSHA256"] = products["assets"][f"garments/{ID}"]["sha256"]
        if not any(record["path"] == item["source"] for record in manifest.get("sources", [])):
            manifest.setdefault("sources", []).append({"path": item["source"], "sha256": item["sourceSHA256"],
                                                      "width": 600, "height": 800, "method": item["method"]})
        write(manifest_path, manifest)
    receipt = "public/editorial/garments/sources/olive-mandarin-full-button-v3.json"
    if receipt not in products["receipts"]:
        products["receipts"].append(receipt)
    write(ROOT / "src" / "garment-product-revisions.json", products)

    registry_path = ROOT / "src" / "outfit-photo-templates.json"
    registry = read(registry_path)
    button_centers = {
        "jeans": [(284, 149), (294, 173), (296, 205), (296, 242), (296, 279), (297, 315), (298, 351)],
        "pleated": [(285, 151), (296, 175), (298, 209), (298, 245), (298, 280), (297, 315), (296, 351)],
    }
    for kind, centers in button_centers.items():
        base = registry[f"mandarin-button-through-{kind}"]
        source_photo = PUBLIC / base["photo"]
        source_mask = PUBLIC / base["masks"]["top"]
        sources[base["photo"]] = digest(source_photo)
        sources[base["masks"]["top"]] = digest(source_mask)
        photo, excluded = buttons(Image.open(source_photo), centers, 2)
        mask = Image.open(source_mask).convert("RGB")
        original_mask = np.asarray(mask).copy()
        pixels = original_mask.copy()
        pixels[np.asarray(excluded) > 0] = 0
        assert np.array_equal(pixels[np.asarray(excluded) == 0], original_mask[np.asarray(excluded) == 0])
        path = f"editorial/templates/mandarin/olive-full-button-{kind}-v3.webp"
        top = f"editorial/templates/mandarin/olive-full-button-{kind}-top-v3.png"
        sha = save(path, photo.convert("RGB"))
        save(top, Image.fromarray(pixels))
        registry[f"mandarin-olive-button-through-{kind}"] = {
            **base, "photo": path, "sha256": sha,
            "masks": {**base["masks"], "top": top},
            "limits": base["limits"] + " Owner-corrected olive uses the brown shirt's full-button geometry, not a short placket. Only the small button disks were lightened in this reusable base; the dedicated top mask excludes their complete faces. Existing brown and other shirt photographs/masks are unchanged. Latest supplied colour reference has a pointed collar, which this retained band-collar interpretation does not reproduce.",
        }
    write(registry_path, registry)
    thumbnail = Image.open(args.thumbnail_master).convert("RGB")
    assert thumbnail.width >= 1000 and thumbnail.height * 3 == thumbnail.width * 4
    save("editorial/styles/mandarin-table-tennis-v3.webp", thumbnail)
    write(versions_path, versions)
    assert all(digest(PUBLIC / path) == sha for path, sha in sources.items())
    write(PUBLIC / "editorial/garments/sources/olive-mandarin-full-button-v3.json", {
        "garmentId": ID, "color": correction["color"], "reviewed": "2026-12-24",
        "authority": "Owner: same cut as Brown Mandarin Collar Full Sleeve Shirt; buttons all the way down and light coloured; supplied photograph establishes current dark green.",
        "referenceSHA256": digest(args.colour_reference),
        "sourcesUnchanged": sources, "outputs": outputs,
        "thumbnailMasterSHA256": digest(args.thumbnail_master),
        "method": "Photographic brown-product recolouring with separately lightened buttons; brown full-button reusable bases receive button-only lightening and dedicated button-excluding masks. Separately authorized AI edit corrects only the Styles activity-thumbnail brief.",
        "reviewScope": "Actual product, both model bases and rendered olive previews require visual review; hashes alone are not review or owner acceptance.",
        "limits": "Brown-shirt band collar, pocket and cuff geometry retained; latest colour-reference pointed collar is not reconstructed. Reference-led sRGB approximation, not calibrated garment dye, actual fit or likeness. No new exact-outfit editorial, pose-uniqueness check or personal rating.",
    })
    print(json.dumps({"outputs": outputs, "originalSourcesUnchanged": True}, indent=2))


if __name__ == "__main__":
    main()
