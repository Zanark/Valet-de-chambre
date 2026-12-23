"""Rebuild existing jogger references while preserving photographic sewn detail."""

import argparse
from hashlib import sha256
import importlib.util
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
COLOURS = {
    "beige": "#ded5c5", "black": "#202124", "navy-blue": "#141b2c",
    "olive-green": "#2e3425", "brown": "#705649", "grey": "#96989a",
}


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def save(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2) + "\n", encoding="utf-8")


def linear(rgb):
    rgb = rgb.astype(float) / 255
    return np.where(rgb <= .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4)


def colourise(rgb, mask, colour):
    lum = linear(rgb) @ [.2126, .7152, .0722]
    target = linear(np.array([int(colour[i:i+2], 16) for i in [1, 3, 5]])) * .95
    shade = (lum / np.median(lum[mask > 128])) ** .7
    out = target * shade[:, :, None] / (1 + target * (shade[:, :, None] - 1))
    out = np.where(out <= .0031308, out * 12.92, 1.055 * np.maximum(0, out) ** (1 / 2.4) - .055)
    weight = mask[:, :, None] / 255
    return np.uint8(np.clip(np.floor(rgb * (1-weight) + np.clip(out * 255, 0, 255) * weight + .5), 0, 255))


def repair_mask(bottom):
    height, width = bottom.shape
    band = Image.new("L", (width, height))
    draw = ImageDraw.Draw(band)
    paths = [
        [(240, 323), (234, 428), (235, 525), (240, 613), (248, 680), (246, 730)],
        [(323, 323), (339, 428), (354, 525), (368, 613), (383, 680), (391, 737)],
    ]
    for path in paths:
        draw.line([(round(x * width / 600), round(y * height / 800)) for x, y in path],
                  fill=255, width=round(28 * width / 600), joint="curve")
    band = np.asarray(band.filter(ImageFilter.GaussianBlur(2 * width / 600)), dtype=float)
    protected = cv2.erode(bottom, np.ones((9, 9), np.uint8))
    return np.uint8(np.rint(protected * band / 255))


def drawcord_mask(rgb, family):
    height, width = rgb.shape[:2]
    top = {"henley-untucked": 366, "full-untucked": 370, "half-untucked": 375,
           "sweatshirt": 369, "layered": 372, "shacket": 319}.get(family, 315)
    yy, xx = np.indices((height, width))
    region = (xx > 255 * width / 600) & (xx < 315 * width / 600) & (yy >= top * height / 800) & (yy < 405 * height / 800)
    seed = np.uint8(region & (np.min(rgb, axis=2) > 185)) * 255
    count, labels, stats, _ = cv2.connectedComponentsWithStats(seed)
    cord = np.zeros_like(seed)
    for label in range(1, count):
        if stats[label, cv2.CC_STAT_AREA] >= 5 and stats[label, cv2.CC_STAT_HEIGHT] >= 4:
            cord[labels == label] = 255
    # Include the cord's cast shadow and antialiased edge, not just its pale core.
    radius = max(3, round(13 * width / 600) | 1)
    cord = cv2.dilate(cord, np.ones((radius, radius), np.uint8))
    return np.array(Image.fromarray(cord).filter(ImageFilter.GaussianBlur(.7 * width / 600)))


def composite_cloth(rgb, mask, master):
    cloth = np.asarray(master.resize((rgb.shape[1], rgb.shape[0]), Image.Resampling.LANCZOS))
    weight = mask[:, :, None].astype(float) / 255
    return np.uint8(np.clip(np.floor(rgb * (1-weight) + cloth * weight + .5), 0, 255))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--master", type=Path, required=True)
    parser.add_argument("--template-master", type=Path, required=True)
    args = parser.parse_args()
    private = ROOT / ".local" / "pleated-pintucks"
    private.mkdir(parents=True, exist_ok=True)
    master = Image.open(args.master).convert("RGB")
    if master.size != (1086, 1448):
        raise ValueError("Expected the reviewed native 1086x1448 garment master.")
    template_master = Image.open(args.template_master).convert("RGB")
    if template_master.size != (1086, 1448):
        raise ValueError("Expected the reviewed native 1086x1448 photographic template repair.")
    source = PUBLIC / "editorial/garments/sources/pleated-joggers-stitched-v2.webp"
    master.save(source, "WEBP", lossless=True, method=6)
    receipt = {"master": {"path": source.relative_to(PUBLIC).as_posix(), "sha256": digest(source),
                           "generatedPNG_SHA256": digest(args.master)},
               "templateMasterPNG_SHA256": digest(args.template_master), "products": [], "templates": []}
    frame = Image.new("RGB", (600, 800), "white")
    contained = ImageOps.contain(master, (570, 760), Image.Resampling.LANCZOS)
    frame.paste(contained, ((600-contained.width)//2, (800-contained.height)//2))
    rgb = np.array(frame)
    foreground = np.uint8((np.min(rgb, axis=2) < 240) | (np.ptp(rgb, axis=2) > 10)) * 255
    contours, _ = cv2.findContours(foreground, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    alpha = np.zeros((800, 600), np.uint8)
    cv2.drawContours(alpha, [max(contours, key=cv2.contourArea)], -1, 255, -1)
    alpha = np.array(Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(.6)))
    product_mask = alpha.copy()
    yy, xx = np.indices(alpha.shape)
    product_mask[(xx > 280) & (xx < 335) & (yy > 63) & (yy < 247) & (np.min(rgb, axis=2) > 229)] = 0
    spec = importlib.util.spec_from_file_location("outlines", ROOT / "scripts/render-garment-outlines.py")
    outlines = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(outlines)
    revisions = load(ROOT / "src/garment-product-revisions.json")
    for edition in ["", "transparent", "outlined"]:
        directory = PUBLIC / "editorial/garments" / edition
        manifest_path = directory / "manifest.json"
        manifest = load(manifest_path)
        for name, colour in COLOURS.items():
            garment_id = name + "-pleated-joggers"
            row = next(row for row in manifest["garments"] if row["id"] == garment_id)
            transparent = Image.fromarray(np.dstack((colourise(rgb, product_mask, colour), alpha)))
            if edition == "outlined":
                output = outlines.outlined_product(transparent)
            elif edition == "transparent":
                output = transparent
            else:
                output = Image.new("RGBA", (600, 800), "white")
                output.alpha_composite(transparent)
                output = output.convert("RGB")
            destination = directory / (garment_id + ".webp")
            output.save(destination, "WEBP", lossless=True, exact=True, method=6)
            row.update(sha256=digest(destination), generatedMasterPNG_SHA256=digest(args.master),
                       source="sources/pleated-joggers-stitched-v2.webp", sourceSHA256=digest(source),
                       method="Corrected garment-only photographic master: continuous sewn raised front pintucks form long trouser-like front folds on both jogger legs; local linear-light colour derivative. Not actual-owned photography.",
                       limits="All dyes and geometry approximate; navy and olive darkened by owner direction, not calibrated samples. Grey has no supplied photograph. No fibre, size or actual fit inferred.")
            if edition == "outlined":
                row.update(source="../transparent/" + garment_id + ".webp",
                           sourceSHA256=digest(PUBLIC / "editorial/garments/transparent" / (garment_id + ".webp")))
            if edition == "transparent":
                row["opaqueSourceSHA256"] = digest(PUBLIC / "editorial/garments" / (garment_id + ".webp"))
            key = "garments/" + (edition + "/" if edition else "") + garment_id
            revisions["assets"][key] = {"path": destination.relative_to(PUBLIC).as_posix(), "sha256": digest(destination)}
            receipt["products"].append({"id": garment_id, "edition": edition, "sha256": digest(destination)})
        if not edition:
            relative_source = source.relative_to(directory).as_posix()
            manifest["sources"] = [row for row in manifest.get("sources", []) if row["path"] != relative_source]
            manifest["sources"].append({"path": relative_source, "sha256": digest(source),
                                        "width": master.width, "height": master.height, "tool": "image_generation",
                                        "provenance": "Owner-requested garment-only photographic construction correction. Historical master retained."})
        save(manifest_path, manifest)
    save(ROOT / "src/garment-product-revisions.json", revisions)
    template_path = ROOT / "src/outfit-photo-templates.json"
    templates = load(template_path)
    for key, base in templates.items():
        if not key.startswith("pleated-"):
            continue
        old_path = PUBLIC / base["photo"].replace("-pintuck-v2.webp", ".webp")
        original = np.array(Image.open(old_path).convert("RGB"))
        historical_bottom = base.get("constructionRepair", {}).get("historicalBottomMask", base["masks"]["bottom"])
        bottom = np.array(Image.open(PUBLIC / historical_bottom).convert("L"))
        cords = drawcord_mask(original, old_path.stem)
        bounded = np.maximum(repair_mask(bottom), cords)
        corrected = composite_cloth(original, bounded, template_master)
        assert np.array_equal(original[bounded == 0], corrected[bounded == 0])
        destination = old_path.with_name(old_path.stem + "-pintuck-v2.webp")
        Image.fromarray(corrected).save(destination, "WEBP", lossless=True, method=6)
        mask_path = old_path.with_name(old_path.stem + "-pintuck-detail-v2.png")
        Image.fromarray(bounded).save(mask_path, optimize=True)
        bottom_path = old_path.with_name(old_path.stem + "-bottom-pintuck-v2.png")
        Image.fromarray(np.maximum(bottom, cords)).convert("RGB").save(bottom_path, optimize=True)
        cord_path = old_path.with_name(old_path.stem + "-hidden-cord-v2.png")
        Image.fromarray(cords).save(cord_path, optimize=True)
        base["masks"]["bottom"] = bottom_path.relative_to(PUBLIC).as_posix()
        base.update(photo=destination.relative_to(PUBLIC).as_posix(), sha256=digest(destination))
        base["constructionRepair"] = {"historicalPhoto": old_path.relative_to(PUBLIC).as_posix(),
                                      "mask": mask_path.relative_to(PUBLIC).as_posix(), "maskSHA256": digest(mask_path),
                                      "historicalBottomMask": historical_bottom,
                                      "hiddenDrawcordMask": cord_path.relative_to(PUBLIC).as_posix(),
                                      "hiddenDrawcordMaskSHA256": digest(cord_path),
                                      "generatedMasterPNG_SHA256": digest(args.template_master)}
        base["limits"] = base["limits"].split(" Corrected stitched front pintucks")[0].split(" Corrected sewn raised front pintucks")[0] + " Corrected sewn raised front pintucks form long trouser-like folds in these jogger legs. Photographic front-fold strips intersect the eroded original bottom mask; the owner-directed concealed drawcord is a separately bounded waist repair added to the cloth mask. Silhouettes and all pixels outside these repairs are unchanged. Fold depth, seam alignment and cloth remain approximate, not exact owned construction. Product references retain the real drawstring-waist construction; the model preview styles the cord tucked inside."
        receipt["templates"].append({"key": key, "historicalPhoto": old_path.relative_to(PUBLIC).as_posix(),
                                     "photo": base["photo"], "sha256": base["sha256"],
                                     "changedPixels": int(np.count_nonzero(np.any(original != corrected, axis=2))),
                                     "ownerDirectedFormerlyProtectedCordPixels": int(np.count_nonzero(
                                         np.any(original != corrected, axis=2) & (bottom == 0) & (cords > 0))),
                                     "outsideRepairChanged": 0})
    save(template_path, templates)
    historical = PUBLIC / "editorial/styles/psuedo-pleats-protein-mart.webp"
    original = np.array(Image.open(historical).convert("RGB"))
    bottom_path = templates["pleated-henley-tucked"]["constructionRepair"]["historicalBottomMask"]
    bottom = np.array(Image.open(PUBLIC / bottom_path).convert("L").resize((original.shape[1], original.shape[0])))
    cords = drawcord_mask(original, "henley-tucked")
    bounded = np.maximum(repair_mask(bottom), cords)
    corrected = composite_cloth(original, bounded, template_master)
    assert np.array_equal(original[bounded == 0], corrected[bounded == 0])
    style = historical.with_name("psuedo-pleats-stitched-v2.webp")
    Image.fromarray(corrected).save(style, "WEBP", lossless=True, method=6)
    revisions_path = ROOT / "src/editorial-image-revisions.json"
    revisions = load(revisions_path)
    revisions["styles/psuedo-pleats-stitched-v2"] = digest(style)[:12]
    save(revisions_path, revisions)
    receipt["style"] = {"path": style.relative_to(PUBLIC).as_posix(), "sha256": digest(style),
                        "outsideRepairChanged": 0,
                        "ownerDirectedFormerlyProtectedCordPixels": int(np.count_nonzero(
                            np.any(original != corrected, axis=2) & (bottom == 0) & (cords > 0)))}
    save(private / "asset-provenance.json", receipt)
    print(json.dumps({"productTriples": 6, "templateBases": len(receipt["templates"]), "receipt": str(private / "asset-provenance.json")}))


if __name__ == "__main__":
    main()
