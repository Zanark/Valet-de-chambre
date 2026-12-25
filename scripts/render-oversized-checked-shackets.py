"""Publish scoped oversized checked products and masked rolled-sleeve templates."""

import argparse
from hashlib import sha256
import importlib.util
from io import BytesIO
import json
from pathlib import Path
import shutil

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
PREFIX = "editorial/templates/oversized-checked-v8"


def load_module(name, filename):
    spec = importlib.util.spec_from_file_location(name, ROOT / "scripts" / filename)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2) + "\n", encoding="utf-8", newline="\n")


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def retire_rejected(templates, masters):
    retired = {key: value for key, value in templates.items()
               if key.startswith(("blue-ivory-check-", "olive-check-"))}
    if not retired:
        return {}
    referenced = {path for key, value in templates.items() if key not in retired
                  for path in [value["photo"], *value["masks"].values()]}
    candidates = {path for value in retired.values()
                  for path in [value["photo"], *value["masks"].values()]} - referenced
    registry_path = ROOT / "scripts" / "published-images.json"
    registry = read(registry_path)
    verified = {item["path"]: item for item in registry["images"]}
    archive = masters / "rejected-studio"
    archive.mkdir(parents=True, exist_ok=True)
    paths = {}
    for path in sorted(candidates):
        if not path.startswith(("editorial/templates/blue-ivory-check/",
                                "editorial/templates/olive-check/")) or ".." in path:
            raise ValueError(f"Refusing an asset outside the rejected studio scope: {path}")
        source = PUBLIC / path
        if path not in verified or digest(source) != verified[path]["sha256"]:
            raise ValueError(f"Refusing to retire unverified or changed bytes: {path}")
        destination = archive / path
        if destination.exists() and digest(destination) != verified[path]["sha256"]:
            raise ValueError(f"Different private archive already exists: {path}")
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, destination)
        if digest(destination) != digest(source):
            raise ValueError(f"Archive verification failed: {path}")
        paths[path] = digest(source)
    write(archive / "template-families.json", retired)
    for path in paths:
        (PUBLIC / path).unlink()
    for key in retired:
        del templates[key]
    registry["images"] = [item for item in registry["images"] if item["path"] not in paths]
    write(registry_path, registry)
    write(archive / "retirement.json", {
        "authority": "Owner25December2026 explicitly rejects and requests deletion of the previous checked model images.",
        "retiredPublicAssets": paths, "sharedAssetsDeleted": [],
        "privateRecords": "Stable garment/outfit/rating identities and historical garment boards retained; rejected photographs no longer served by this source.",
    })
    return paths


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--masters", type=Path, required=True)
    parser.add_argument("--retire-rejected", action="store_true")
    args = parser.parse_args()
    product_renderer = load_module("product_correction", "render-shacket-product-correction.py")
    outline = load_module("outline", "render-garment-outlines.py")
    outputs = {}

    def save(path, image):
        destination = PUBLIC / path
        destination.parent.mkdir(parents=True, exist_ok=True)
        encoded = BytesIO()
        if destination.suffix == ".webp":
            image.save(encoded, "WEBP", lossless=True, quality=100, method=6, exact=True)
        else:
            image.save(encoded, "PNG")
        if destination.exists() and destination.read_bytes() != encoded.getvalue():
            raise FileExistsError(f"Refusing to overwrite an immutable derivative: {path}")
        destination.write_bytes(encoded.getvalue())
        outputs[path] = digest(destination)
        return outputs[path]

    templates_path = ROOT / "src" / "outfit-photo-templates.json"
    templates = read(templates_path)
    master_path = args.masters / "rolled-master.png"
    rolled = Image.open(master_path).convert("RGB").resize((534, 800), Image.Resampling.LANCZOS)
    sleeve_region = Image.new("L", rolled.size)
    draw = ImageDraw.Draw(sleeve_region)
    draw.polygon([(183, 154), (200, 166), (193, 192), (173, 219), (161, 245),
                  (142, 259), (122, 250), (121, 220), (144, 189), (162, 174)], fill=255)
    draw.polygon([(351, 240), (402, 243), (403, 391), (357, 391), (349, 308)], fill=255)
    region = np.asarray(sleeve_region.filter(ImageFilter.GaussianBlur(.5))) / 255
    rgb = np.asarray(rolled).astype(float)
    inner = (rgb.mean(axis=2) > 90) & (rgb.min(axis=2) > 65) & (
        rgb.max(axis=2) - rgb.min(axis=2) < 70)
    inner_weight = np.asarray(Image.fromarray((inner * 255).astype("uint8")).filter(
        ImageFilter.GaussianBlur(.5))) / 255
    sources = {}
    for kind in ["jeans", "cargo"]:
        base = templates[f"shacket-checks-{kind}"]
        sources[base["photo"]] = digest(PUBLIC / base["photo"])
        outer = np.asarray(Image.open(PUBLIC / base["masks"]["outer"]).convert("L"))
        top = np.asarray(Image.open(PUBLIC / base["masks"]["top"]).convert("L"))
        source_rgb = np.asarray(Image.open(PUBLIC / base["photo"]).convert("RGB")).astype(int)
        neighbourhood = Image.fromarray(np.where(outer > 0, 255, 0).astype("uint8"))
        envelope = np.asarray(neighbourhood.filter(ImageFilter.MaxFilter(45)).filter(ImageFilter.MinFilter(45)))
        navy = (source_rgb[:, :, 2] > source_rgb[:, :, 0] + 1) & (
            source_rgb[:, :, 2] > source_rgb[:, :, 1]) & (source_rgb[:, :, 0] < 95)
        # Source colouring masks have interior fabric holes, not protected objects.
        support = (outer > 0) | ((envelope > 0) & navy)
        silhouette = Image.fromarray(np.where(support, 255, 0).astype("uint8")).copy()
        ImageDraw.floodfill(silhouette, (0, 0), 128)
        if silhouette.getpixel((0, 0)) != 128:
            raise ValueError("Outer-mask background flood fill did not mutate the image.")
        solid_outer = np.where(np.asarray(silhouette) == 128, 0, 255)
        # Brush-opacity values inside the old mask must not retain dark navy blotches.
        continuous = Image.fromarray(solid_outer.astype("uint8"))
        complete_outer = np.minimum(solid_outer, np.asarray(
            continuous.filter(ImageFilter.GaussianBlur(.5)))).astype("uint8")
        edit = np.rint(solid_outer * region).astype("uint8")
        exposed = np.rint(edit * inner_weight).astype("uint8")
        top_mask = np.maximum(top, exposed)
        outer_mask = np.rint(np.maximum(complete_outer, edit) * (1 - exposed / 255)).astype("uint8")
        edit_path = f"{PREFIX}/rolled-{kind}-edit.png"
        top_path = f"{PREFIX}/rolled-{kind}-top.png"
        outer_path = f"{PREFIX}/rolled-{kind}-outer.png"
        straight_outer_path = f"{PREFIX}/straight-{kind}-outer.png"
        save(edit_path, Image.fromarray(edit))
        save(top_path, Image.fromarray(top_mask))
        save(outer_path, Image.fromarray(outer_mask))
        save(straight_outer_path, Image.fromarray(complete_outer))
        for konoha in [False, True]:
            source = templates[f"konoha-leaf-shacket-{kind}"] if konoha else base
            sources[source["photo"]] = digest(PUBLIC / source["photo"])
            original = Image.open(PUBLIC / source["photo"]).convert("RGB")
            sleeve_pixels = rgb.copy()
            if konoha:
                # Only newly exposed inner sleeves change; the original colour-block centre stays intact.
                shade = (rgb.mean(axis=2) / 235) ** .9
                green = np.clip(shade[:, :, None] * np.array([49, 75, 55]), 0, 255)
                sleeve_pixels = rgb * (1 - inner_weight[:, :, None]) + green * inner_weight[:, :, None]
            photo = Image.composite(Image.fromarray(sleeve_pixels.astype("uint8")),
                                    original, Image.fromarray(edit))
            path = f"{PREFIX}/{'konoha-' if konoha else ''}rolled-{kind}.webp"
            save(path, photo)
            actual = np.asarray(Image.open(PUBLIC / path).convert("RGB"))
            if np.any(actual[edit == 0] != np.asarray(original)[edit == 0]):
                raise ValueError(f"Changed unmasked pixels: {path}")
            for sleeves in ["straight", "rolled"]:
                key = f"oversized-check-{'konoha-' if konoha else ''}{sleeves}-{kind}"
                masks = {**source["masks"], "outer": straight_outer_path}
                if sleeves == "rolled":
                    masks["outer"] = outer_path
                    if not konoha:
                        masks["top"] = top_path
                templates[key] = {
                    "family": key,
                    "photo": path if sleeves == "rolled" else source["photo"],
                    "sha256": outputs[path] if sleeves == "rolled" else sources[source["photo"]],
                    "masks": masks,
                    **({"retainTopPhotograph": True} if konoha else {}),
                    "crop": base["crop"],
                    "limits": (
                        f"Owner-authorized reusable corduroy construction; oversized open outer, {sleeves} "
                        "outer sleeves over full-length inner sleeves. Straight and rolled are presentation "
                        "variants, not separate outfit or rating identities. Rolled geometry is a "
                        "reference-conditioned sleeve edit composited only inside the recorded sleeve/outer "
                        "mask; all decoded pixels outside it remain identical to the historical source. "
                        "Original face, hands, coffee, background, centre panels and shoes retained. "
                        "Masked colours/checks retain photographic shading and approximate corduroy weave, "
                        "flap-pocket/collar geometry, drape and fit. Not an exact checked-fabric or "
                        "worn-fit photograph, personal likeness or new dedicated outfit editorial. "
                        "Pose-uniqueness review remains owner-paused."
                    ),
                    **({"sleeveRepair": {
                        "sourcePhoto": source["photo"], "sourceSHA256": sources[source["photo"]],
                        "editMask": edit_path, "editMaskSHA256": outputs[edit_path],
                        "generatedMasterSHA256": digest(master_path),
                    }} if sleeves == "rolled" else {}),
                }
    manifest_path = PUBLIC / PREFIX / "manifest.json"
    retired = read(manifest_path).get("retiredStudioAssets", {}) if manifest_path.exists() else {}
    if args.retire_rejected:
        retired.update(retire_rejected(templates, args.masters))
    write(templates_path, templates)
    write(manifest_path, {
        "schemaVersion": 1, "authority": "Owner25December2026: oversized open-only checked shackets; reuse corduroy photograph and supply straight/rolled outer sleeves over full sleeves.",
        "generatedMasterSHA256": digest(master_path), "sourcesUnchanged": sources, "outputs": outputs.copy(),
        "retiredStudioAssets": retired,
        "method": "Reference-conditioned sleeve edit, resampled to the existing534x800 template and composited only through hand-authored sleeve regions intersected with the repaired outer silhouette. A45px closing envelope admits only source-navy shadow gaps; writable-copy flood fill closes internal fabric holes. Interior brush opacity becomes fully opaque with boundary-only feathering, avoiding retained navy blotches in pale checks. A softly segmented full inner sleeve joins the top mask. Konoha centre is unchanged; newly exposed sleeves use approximate forest green. Actual rendered-colour review remains separate from unchanged-pixel checks.",
        "limits": "Construction and colour approximations; no new exact-combination editorial or pose-uniqueness verification. Master inspection and final rendered-preview review are separate.",
    })

    products_path = ROOT / "src" / "garment-product-revisions.json"
    versions_path = ROOT / "src" / "editorial-image-revisions.json"
    products, versions = read(products_path), read(versions_path)
    masters = {}
    tiles = []
    for identity, filename in [("blue-ivory-checked-shacket", "blue-master.png"),
                               ("olive-black-checked-shacket", "olive-master.png")]:
        master = args.masters / filename
        masters[identity] = digest(master)
        transparent = product_renderer.cutout(master)
        opaque = Image.new("RGBA", (600, 800), "#f3f2ef")
        opaque.alpha_composite(transparent)
        source = PUBLIC / "editorial" / "garments" / f"{identity}.webp"
        for edition, image in [("", opaque.convert("RGB")), ("transparent", transparent),
                               ("outlined", outline.outlined_product(transparent))]:
            path = f"editorial/garments/revisions/{identity}-oversized-open-v3{'-' + edition if edition else ''}.webp"
            hashed = save(path, image)
            route = f"garments/{edition + '/' if edition else ''}{identity}"
            products["assets"][route] = {"path": path, "sha256": hashed}
            versions[path.removeprefix("editorial/").removesuffix(".webp")] = hashed[:12]
            manifest_path = PUBLIC / "editorial" / "garments" / edition / "manifest.json"
            manifest = read(manifest_path)
            item = next(item for item in manifest["garments"] if item["id"] == identity)
            next_path = ("../" if edition else "") + path.split("editorial/garments/")[1]
            if item["path"] != next_path:
                item["previousEdition"] = {"path": item["path"], "sha256": item["sha256"]}
            item.update({
                "path": next_path, "sha256": hashed,
                "source": f"../revisions/{identity}-oversized-open-v3-transparent.webp" if edition == "outlined"
                          else f"{'../' if edition else ''}{identity}.webp",
                "sourceSHA256": products["assets"][f"garments/transparent/{identity}"]["sha256"]
                                if edition == "outlined" else digest(source),
                "method": "Owner-requested reference-conditioned oversized open-front product; native3:4 master,600x800 resampling, connected-white extraction and established smoothed contour. Approximation, not a photograph of the owned garment. Full straight sleeves; no person or inner garment.",
            })
            if edition == "transparent":
                item["opaqueSourceSHA256"] = products["assets"][f"garments/{identity}"]["sha256"]
            write(manifest_path, manifest)
            tiles.append((f"{identity}\n{edition or 'opaque'}", image))
    receipt = "public/editorial/garments/sources/oversized-checked-shackets-v3.json"
    if receipt not in products["receipts"]:
        products["receipts"].append(receipt)
    write(products_path, products)
    write(versions_path, versions)
    write(ROOT / receipt, {
        "schemaVersion": 1, "authority": "Owner25December2026: both checked shackets are oversized/open only; update garment thumbnails.",
        "masters": masters,
        "outputs": {path: value for path, value in outputs.items() if "/garments/" in path},
        "method": "Reference-conditioned AI garment-only oversized open products, white-background extraction and established smoothed white contours; realistic rasters, not actual owned-product photographs.",
        "reviewScope": "Native masters inspected for respective colours/checks, open fronts, two blue flap pockets/one olive open patch pocket, full straight sleeves, complete hems and no people. Final derivatives require separate contact-sheet review.",
        "limits": "Owner-confirmed oversized design, not verified dimensions, fibre or exact personal fit. Historical public product editions retained for provenance and private export recovery.",
    })
    sheet = Image.new("RGB", (3 * 240, 2 * 350), "#d8d5ce")
    draw = ImageDraw.Draw(sheet)
    for index, (label, image) in enumerate(tiles):
        thumb = image.copy()
        thumb.thumbnail((220, 295))
        x, y = index % 3 * 240, index // 3 * 350
        if thumb.mode == "RGBA":
            sheet.paste(thumb, (x + (240 - thumb.width) // 2, y + 5), thumb)
        else:
            sheet.paste(thumb, (x + (240 - thumb.width) // 2, y + 5))
        draw.text((x + 5, y + 305), label, fill="#171717")
    sheet.save(args.masters / "product-review.png")
    print(json.dumps({"newImages": len(outputs), "products": len(tiles), "templateFamilies": 8,
                      "outsideSleevePixels": "unchanged", "productReview": str(args.masters / "product-review.png")}))


if __name__ == "__main__":
    main()
