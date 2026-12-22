"""Prepare only the explicitly supplied Cosplay products and reusable photo bases."""

from hashlib import sha256
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
WORK = ROOT / ".local" / "garment-onboarding" / "cosplay"
MASTERS = WORK / "masters"
PRODUCTS = PUBLIC / "editorial" / "garments"
SIZE = (600, 800)
LOOKS = json.loads((ROOT / "src" / "cosplay-style.json").read_text())["looks"]


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def save_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2) + "\n", encoding="utf-8")


def product_cutout(master):
    image = Image.open(master).convert("RGB")
    rgb = np.array(image)
    height, width = rgb.shape[:2]
    classes = np.full((height, width), cv2.GC_PR_FGD, np.uint8)
    border = max(10, width // 50)
    classes[:border] = classes[-border:] = cv2.GC_BGD
    classes[:, :border] = classes[:, -border:] = cv2.GC_BGD
    cv2.grabCut(rgb, classes, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    alpha = np.uint8((classes == cv2.GC_FGD) | (classes == cv2.GC_PR_FGD)) * 255
    count, labels, stats, _ = cv2.connectedComponentsWithStats(alpha)
    if count < 2:
        raise ValueError(f"No product foreground: {master}")
    alpha = np.uint8(labels == 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])) * 255
    contours, _ = cv2.findContours(alpha, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    cv2.drawContours(alpha, contours, -1, 255, cv2.FILLED)
    source = image.convert("RGBA")
    source.putalpha(Image.fromarray(alpha))
    bounds = source.getbbox()
    if not bounds or min(bounds[:2]) <= border or bounds[2] >= width - border or bounds[3] >= height - border:
        raise ValueError(f"Product extraction reaches master boundary: {master}")
    garment = ImageOps.contain(source.crop(bounds), (480, 650), Image.Resampling.LANCZOS)
    x, y = (600 - garment.width) // 2, (800 - garment.height) // 2
    frame = Image.new("RGBA", SIZE)
    frame.alpha_composite(garment, (x, y))
    return frame, {"left": x, "top": y, "width": garment.width, "height": garment.height}


def base_frame(master):
    source = Image.open(master).convert("RGB")
    subject = ImageOps.contain(source, SIZE, Image.Resampling.LANCZOS)
    # Background-only padding preserves the complete native figure and its proportions.
    background = ImageOps.fit(source, SIZE, Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(24))
    offset = ((600 - subject.width) // 2, (800 - subject.height) // 2)
    background.paste(subject, offset)
    return background, source.size, subject.size, offset


def garment_mask(image, polygons, source_size, subject_size, offset):
    mask = Image.new("L", source_size)
    draw = ImageDraw.Draw(mask)
    for polygon in polygons:
        draw.polygon(polygon, fill=255)
    resized = mask.resize(subject_size, Image.Resampling.LANCZOS)
    frame = Image.new("L", SIZE)
    frame.paste(resized, offset)
    return frame


def correct_albedo_device():
    source = MASTERS / "albedo-activation-green.png"
    image = np.array(Image.open(source).convert("RGB"))
    hsv = cv2.cvtColor(image, cv2.COLOR_RGB2HSV)
    rows, columns = np.indices(hsv.shape[:2])
    mask = ((columns >= 615) & (columns <= 760) & (rows >= 370) & (rows <= 485)
            & (hsv[:, :, 0] >= 30) & (hsv[:, :, 0] <= 100) & (hsv[:, :, 1] > 45))
    if np.count_nonzero(mask) < 1000:
        raise ValueError("The reviewed activation master/device region does not match.")
    corrected = hsv.copy()
    corrected[:, :, 0][mask] = 0
    result = image.copy()
    result[mask] = cv2.cvtColor(corrected, cv2.COLOR_HSV2RGB)[mask]
    target = MASTERS / "albedo-base.png"
    Image.fromarray(result).save(target)
    return {"sourceSHA256": digest(source), "outputSHA256": digest(target),
            "changedPixels": int(np.count_nonzero(mask)), "outsideMaskChangedPixels": 0,
            "method": "Owner correction: device green-to-red hue-only change within the reviewed left-wrist bounding region. Saturation/value retained; all other source RGB bytes unchanged. Red projection, clothes, skin, pose and background preserved. The attempted generative red edit was rejected because it introduced fabric patterns."}


def prepare_products():
    PRODUCTS.mkdir(parents=True, exist_ok=True)
    transparent = PRODUCTS / "transparent"
    transparent.mkdir(exist_ok=True)
    opaque_manifest = read_json(PRODUCTS / "manifest.json")
    transparent_manifest = read_json(transparent / "manifest.json")
    revisions_path = ROOT / "src" / "editorial-image-revisions.json"
    revisions = read_json(revisions_path)
    records, proof = [], []
    outline_input = WORK / "outline-input"
    outline_input.mkdir(parents=True, exist_ok=True)
    master_names = ["fantastic", "classic", "omniverse", "albedo"]
    for look, stem in zip(LOOKS, master_names):
        master = MASTERS / f"{stem}-product.png"
        cutout, placement = product_cutout(master)
        public_master = PRODUCTS / "sources" / f"cosplay-{stem}-product.png"
        public_master.parent.mkdir(exist_ok=True)
        shutil.copy2(master, public_master)
        opaque_manifest["sources"] = [entry for entry in opaque_manifest["sources"]
                                      if entry["path"] != public_master.relative_to(PRODUCTS).as_posix()] + [{
            "path": public_master.relative_to(PRODUCTS).as_posix(), "sha256": digest(master),
            "width": Image.open(master).width, "height": Image.open(master).height,
            "tool": "image_generation", "imageId": f"sha256:{digest(master)}",
            "references": [], "promptSummary": f"Reference-conditioned {look['name']} garment-only product.",
            "provenance": "Original generated public-safe garment-only approximation; no person, supplied reference images retained privately.",
        }]
        records.append({"id": look["outerId"], "master": public_master.relative_to(PRODUCTS).as_posix(),
                        "masterSHA256": digest(master), "outputPlacement": placement,
                        "method": "New reference-image-conditioned generated garment-only product approximation, not an actual owned-garment photograph. Aspect-preserving extraction and containment; no fabric smoothing or stretching."})
        proof.append((look["name"], cutout))
        cutout.save(transparent / f"{look['outerId']}.webp", "WEBP", lossless=True, exact=True, method=6)
    green_id = "green-cargo-joggers"
    source = transparent / "brown-cargo-joggers.webp"
    source_name = source.relative_to(PRODUCTS).as_posix()
    opaque_manifest["sources"] = [entry for entry in opaque_manifest["sources"] if entry["path"] != source_name] + [{
        "path": source_name, "sha256": digest(source), "width": 600, "height": 800,
        "tool": "local-colour-derivative", "references": [],
        "provenance": "Existing generated brown cargo-jogger transparency; green derivative retains this approximate construction. Not a new generated master or actual-owned photograph.",
    }]
    cutout = Image.open(source).convert("RGBA")
    rgba = np.array(cutout)
    luminance = rgba[:, :, :3] @ np.array([.2126, .7152, .0722])
    reference = np.median(luminance[rgba[:, :, 3] > 240])
    shading = (np.maximum(luminance, 1) / reference) ** .82
    rgba[:, :, :3] = np.uint8(np.clip(np.array([104, 115, 76])[None, None, :] * shading[:, :, None], 0, 255))
    cutout = Image.fromarray(rgba)
    cutout.save(transparent / f"{green_id}.webp", "WEBP", lossless=True, exact=True, method=6)
    bounds = cutout.getbbox()
    records.append({"id": green_id, "master": "transparent/brown-cargo-joggers.webp",
                    "masterSHA256": digest(source),
                    "outputPlacement": {"left": bounds[0], "top": bounds[1], "width": bounds[2] - bounds[0], "height": bounds[3] - bounds[1]},
                    "method": "Local colour-only derivative of the existing generated brown cargo-jogger raster. Retains its illustrative pocket/cuff geometry, not confirmed green-garment construction, a new generation or actual-owned photography."})
    proof.append(("Green joggers / approximate construction", cutout))
    for record in records:
        garment_id = record["id"]
        path = transparent / f"{garment_id}.webp"
        cutout = Image.open(path).convert("RGBA")
        opaque = Image.new("RGB", SIZE, "#ece9e1")
        opaque.paste(cutout, mask=cutout.getchannel("A"))
        output = PRODUCTS / path.name
        opaque.save(output, "WEBP", quality=95, method=6)
        record.update({"path": path.name, "sha256": digest(path), "opaqueSHA256": digest(output)})
        opaque_manifest["garments"] = [entry for entry in opaque_manifest["garments"] if entry["id"] != garment_id] + [{
            "id": garment_id, "path": path.name, "width": 600, "height": 800,
            "sha256": digest(output), "source": record["master"], "sourceMasterSHA256": record["masterSHA256"],
            "outputPlacement": record["outputPlacement"], "method": record["method"]}]
        transparent_manifest["garments"] = [entry for entry in transparent_manifest["garments"] if entry["id"] != garment_id] + [{
            "id": garment_id, "path": path.name, "width": 600, "height": 800, "sha256": digest(path),
            "opaqueSourceSHA256": digest(output), "method": record["method"]}]
        shutil.copy2(path, outline_input / path.name)
        revisions[f"garments/{garment_id}"] = digest(output)[:12]
        revisions[f"garments/transparent/{garment_id}"] = digest(path)[:12]
    save_json(PRODUCTS / "manifest.json", opaque_manifest)
    save_json(transparent / "manifest.json", transparent_manifest)
    save_json(outline_input / "manifest.json", {"garments": records})
    outlined = WORK / "outlined"
    subprocess.run([sys.executable, str(ROOT / "scripts" / "render-garment-outlines.py"),
                    "--source", str(outline_input), "--output", str(outlined)], check=True)
    outline_manifest = read_json(PRODUCTS / "outlined" / "manifest.json")
    new_outlines = read_json(outlined / "manifest.json")["garments"]
    ids = {record["id"] for record in records}
    outline_manifest["garments"] = [entry for entry in outline_manifest["garments"] if entry["id"] not in ids] + new_outlines
    for entry in new_outlines:
        shutil.copy2(outlined / entry["path"], PRODUCTS / "outlined" / entry["path"])
        revisions[f"garments/outlined/{entry['id']}"] = entry["sha256"][:12]
    save_json(PRODUCTS / "outlined" / "manifest.json", outline_manifest)
    return records, proof, revisions


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bases-only", action="store_true")
    args = parser.parse_args()
    device_correction = correct_albedo_device()
    if args.bases_only:
        records = read_json(PRODUCTS / "cosplay-provenance.json")["garments"]
        proof = []
        revisions = read_json(ROOT / "src" / "editorial-image-revisions.json")
    else:
        records, proof, revisions = prepare_products()
    master_names = ["fantastic", "classic", "omniverse", "albedo"]
    templates_path = ROOT / "src" / "outfit-photo-templates.json"
    templates = read_json(templates_path)
    configs = {
        "fantastic": {
            "top": [[(248,391),(268,398),(290,405),(308,411),(324,413),(335,414),(346,420),(358,429),(369,438),(391,449),(378,456),(366,467),(358,478),(344,489),(333,489),(317,485),(293,474),(272,463),(252,449),(233,434),(223,424),(219,418),(232,413),(241,404)],
                    [(666,454),(688,442),(710,429),(729,425),(753,429),(778,429),(796,425),(793,436),(793,447),(796,458),(802,467),(818,451),(820,456),(813,465),(798,474),(775,485),(748,496),(722,503),(704,505),(688,500),(675,491),(664,478),(657,465)]],
            "bottom": [[(393,630),(486,636),(604,631),(680,627),(708,711),(728,812),(751,917),(774,1007),(774,1076),(759,1102),(720,1115),(695,1097),(671,1043),(632,940),(579,844),(546,813),(514,880),(471,970),(435,1053),(402,1074),(351,1057),(334,1020),(344,946),(365,841),(373,742)]]},
        "classic": {
            "bottom": [[(309,722),(415,763),(520,783),(706,757),(757,851),(804,955),(884,1099),(866,1157),(810,1160),(748,1074),(691,1001),(621,926),(550,875),(498,911),(447,1000),(373,1112),(308,1263),(213,1276),(161,1227),(169,1117),(197,966),(236,835)]]},
        "omniverse": {
            "bottom": [[(389,683),(491,692),(593,699),(707,697),(735,781),(768,891),(804,1003),(850,1139),(907,1252),(896,1280),(825,1307),(797,1288),(746,1183),(685,1061),(625,937),(567,829),(545,821),(504,904),(449,1018),(391,1140),(321,1287),(294,1308),(224,1287),(188,1257),(201,1227),(246,1110),(288,1003),(333,867),(364,768)]]},
        "albedo": {
            "top": [[(332,419),(387,422),(449,407),(501,399),(516,429),(493,453),(441,482),(386,506),(346,510),(322,489),(312,456)],
                    [(754,377),(780,394),(800,420),(805,450),(786,469),(751,479),(737,468),(753,445),(751,407)]],
            "bottom": [[(417,721),(580,721),(725,723),(740,805),(753,901),(767,1010),(789,1143),(808,1261),(792,1324),(731,1330),(710,1293),(678,1186),(639,1072),(606,973),(562,890),(520,960),(476,1050),(426,1163),(376,1268),(338,1337),(269,1325),(241,1288),(267,1168),(312,1035),(356,903),(393,806)]]},
    }
    bases = []
    base_proofs = []
    base_dir = PUBLIC / "editorial" / "cosplay-templates"
    base_dir.mkdir(exist_ok=True)
    for look, stem in zip(LOOKS, master_names):
        master = MASTERS / f"{stem}-base.png"
        frame, source_size, subject_size, offset = base_frame(master)
        path = base_dir / f"{look['id']}.webp"
        frame.save(path, "WEBP", lossless=True, exact=True, method=6)
        masks = {}
        overlay = frame.copy().convert("RGBA")
        for role, polygons in configs[stem].items():
            mask = garment_mask(frame, polygons, source_size, subject_size, offset)
            mask_path = base_dir / f"{look['id']}-{role}.png"
            mask.save(mask_path)
            masks[role] = mask_path.relative_to(PUBLIC).as_posix()
            tint = Image.new("RGBA", SIZE, (255, 40, 100, 100) if role == "top" else (40, 190, 255, 100))
            tint.putalpha(mask.point(lambda value: value * 100 // 255))
            overlay.alpha_composite(tint)
        key = f"cosplay-{look['id']}"
        templates[key] = {"family": key, "photo": path.relative_to(PUBLIC).as_posix(), "sha256": digest(path), "masks": masks,
                          "limits": "REUSABLE NAMED COSPLAY PREVIEW / Fixed graphic outer and all unmasked pixels retained. Inner texture/placket, cargo pockets, leg width and fabric remain the base construction, not exact owned fit. Full sleeves and outer remain untucked; no dedicated exact-outfit editorial or actual-wear evidence. Watch/Omnitrix and shoes are props, not inventory."}
        bases.append({"key": key, "nativeMasterSHA256": digest(master), "nativeDimensions": source_size,
                      "photo": templates[key]["photo"], "sha256": digest(path),
                      "masks": {role: {"path": value, "sha256": digest(PUBLIC / value)} for role, value in masks.items()},
                      "method": "Reference-conditioned original fictional-adult model reusable style/construction photograph. Proportional containment; blurred background extension only outside the intact full frame when needed. Inner sleeves where colour varies and bottoms are explicitly polygon-masked; no graphic-outer recolouring.",
                      **({"deviceCorrection": device_correction} if stem == "albedo" else {})})
        base_proofs.extend([(stem, frame), (f"{stem} / MASK REVIEW", overlay.convert("RGB"))])
    save_json(templates_path, templates)
    thumbnail = PUBLIC / "editorial" / "styles" / "cosplay-classic-omnitrix.webp"
    Image.open(MASTERS / "classic-base.png").convert("RGB").save(thumbnail, "WEBP", quality=95, method=6)
    revisions["styles/cosplay-classic-omnitrix"] = digest(thumbnail)[:12]
    save_json(ROOT / "src" / "editorial-image-revisions.json", revisions)
    save_json(PRODUCTS / "cosplay-provenance.json", {
        "requestStartedAt": "2026-12-22T21:12:39.528+05:30", "garments": records, "bases": bases,
        "thumbnail": {"path": thumbnail.relative_to(PUBLIC).as_posix(), "sha256": digest(thumbnail)},
        "ownerCorrections": [
            "Albedo: full-body wrist-activation pose, charcoal cargo jeans, red Omnitrix and red projection. Later red-device correction supersedes the earlier green-device instruction.",
            "Omniverse: both feet planted, right hand raised beside head, left wrist presented horizontally; green-white Omniverse device emits green light. Devices and effects are props, not inventory.",
            "Omniverse later corrected to a compact wrist-conforming device and brown cargo joggers, then a dark charcoal/green facility background. Owner replied 'perfect' to that final generated image; runtime integration and mask review are separate.",
            "Fantastic4: Johnny Storm-inspired levitation, two palm-up fireballs and a visible air gap/shadow; owner garment layers retained rather than the reference action figure's fitted suit.",
        ],
        "limits": "Four new reference-conditioned garment-only products, one reviewed-source colour derivative, four reusable fictional-adult style/construction bases. Zero new dedicated exact-outfit editorials, no personal ratings inferred, no actual-owned photographs. Green jogger geometry is illustrative. Original generated masters retained privately; public product masters contain only garments."})
    for name, entries, columns in [("product-review.jpg", proof, 5), ("base-mask-review.jpg", base_proofs, 4)]:
        if not entries:
            continue
        rows = (len(entries) + columns - 1) // columns
        sheet = Image.new("RGB", (columns * 240, rows * 345), "#e8e4dc")
        draw = ImageDraw.Draw(sheet)
        for index, (label, image) in enumerate(entries):
            x, y = index % columns * 240, index // columns * 345
            image = image.convert("RGBA")
            thumb = ImageOps.contain(image, (240, 320), Image.Resampling.LANCZOS)
            sheet.paste(thumb, (x + (240 - thumb.width) // 2, y), thumb)
            draw.text((x + 3, y + 322), label, fill="black")
        sheet.save(WORK / name, quality=95)
    print("Prepared five products, four fixed-graphic reusable bases, six masks and the Classic Omnitrix thumbnail; final visual qualification pending.")


if __name__ == "__main__":
    main()
