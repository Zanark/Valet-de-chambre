"""Stage locally matted product photographs; promotion requires visual review."""

import argparse
import hashlib
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public" / "editorial" / "garments"
OUTPUT = ROOT / ".local" / "activity-refinements" / "garments"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=SOURCE, help="Directory containing opaque defaults and their manifest.")
    source = parser.parse_args().source.resolve()
    OUTPUT.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((source / "manifest.json").read_text(encoding="utf-8"))
    if "transparency" in manifest:
        raise RuntimeError("Defaults are already matted; pass --source with the retained opaque originals.")
    contact = Image.new("RGB", (1200, 1050), "#3d4956")
    draw = ImageDraw.Draw(contact)
    cv2.setRNGSeed(17)
    for index, garment in enumerate(manifest["garments"]):
        image = Image.open(source / garment["path"]).convert("RGB")
        pixels = np.array(image)
        height, width = pixels.shape[:2]
        mask = np.full((height, width), cv2.GC_BGD, dtype=np.uint8)
        placement = garment["outputPlacement"]
        x, y = placement["left"], placement["top"]
        w, h = placement["width"], placement["height"]
        mask[y:y+h, x:x+w] = cv2.GC_PR_BGD
        # A broad central probable foreground permits light cloth and dark folds.
        mask[y+int(h*.12):y+int(h*.9), x+int(w*.22):x+int(w*.78)] = cv2.GC_PR_FGD
        cv2.grabCut(pixels, mask, None, np.zeros((1, 65)), np.zeros((1, 65)),
                    8, cv2.GC_INIT_WITH_MASK)
        foreground = np.isin(mask, [cv2.GC_FGD, cv2.GC_PR_FGD]).astype(np.uint8)
        count, labels, stats, _ = cv2.connectedComponentsWithStats(foreground)
        if count < 2:
            raise RuntimeError(f"No foreground found: {garment['id']}")
        largest = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
        foreground = (labels == largest).astype(np.uint8)
        area = int(foreground.sum())
        if not width * height * .04 < area < width * height * .7:
            raise RuntimeError(f"Unexpected foreground area: {garment['id']}: {area}")
        # Keep all interior RGB pixels unchanged; soften only the outer pixel edge.
        distance = cv2.distanceTransform(foreground, cv2.DIST_L2, 5)
        alpha = np.minimum(distance, 1) * 255
        rgba = np.dstack((pixels, alpha.astype(np.uint8)))
        result = Image.fromarray(rgba)
        target = OUTPUT / garment["path"]
        result.save(target, "WEBP", lossless=True, method=6, exact=True)
        garment["opaqueSourceSHA256"] = garment["sha256"]
        garment["sha256"] = hashlib.sha256(target.read_bytes()).hexdigest()
        garment["foregroundPixels"] = area
        tile = Image.new("RGBA", (240, 320), "#344457")
        tile.alpha_composite(result.resize((240, 320), Image.Resampling.LANCZOS))
        left, top = (index % 5) * 240, (index // 5) * 350
        contact.paste(tile.convert("RGB"), (left, top))
        draw.text((left+8, top+325), garment["id"], fill="white")
    manifest["transparency"] = {
        "method": "Offline OpenCV GrabCut, eight iterations, placement-bounded probable foreground/background; largest connected garment, one-pixel alpha edge. RGB preserved; lossless RGBA WebP.",
        "scope": "Generated defaults only. Original public source sheets retained. No automatic processing of private user overrides.",
        "review": "Staged, pending contact-sheet review. Approximate matting, not construction verification.",
    }
    manifest["opaquePreparation"] = manifest["method"]
    manifest["method"] = manifest["transparency"]["method"]
    (OUTPUT / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    contact.save(OUTPUT / "contact.jpg", quality=94)


if __name__ == "__main__":
    main()
