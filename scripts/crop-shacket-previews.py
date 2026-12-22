"""Remove only the reflected side strips from the two shacket preview bases."""
from pathlib import Path
import hashlib
import json

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CROP = {"x": 33, "y": 0, "width": 534, "height": 800,
        "sourceWidth": 600, "sourceHeight": 800}
BOX = (33, 0, 567, 800)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    assets = {}
    derivatives = {}
    for folder, pattern in [("template-photos", "shacket-*.webp"),
                            ("template-masks", "*shacket*.png")]:
        for source in sorted((ROOT / "public/editorial" / folder).glob(pattern)):
            if "-central-v1" in source.stem:
                continue
            image = Image.open(source)
            if image.size != (600, 800):
                raise ValueError(f"Unexpected source dimensions: {source}")
            target = source.with_stem(source.stem + "-central-v1")
            cropped = image.crop(BOX)
            if target.suffix == ".webp":
                cropped.save(target, lossless=True, exact=True)
            else:
                cropped.save(target)
            if cropped.tobytes() != Image.open(target).convert(cropped.mode).tobytes():
                raise ValueError(f"Crop changed retained pixels: {target}")
            old_path = source.relative_to(ROOT / "public").as_posix()
            new_path = target.relative_to(ROOT / "public").as_posix()
            derivatives[old_path] = {"path": new_path, "sha256": digest(target),
                                     "sourceSHA256": digest(source)}
    photo = derivatives["editorial/template-photos/shacket-jeans.webp"]
    assets["styles/shacket-autumn-coffee"] = {
        "path": photo["path"], "sha256": photo["sha256"]}
    manifest = {
        "schemaVersion": 1,
        "crop": CROP,
        "nativeMasters": {
            kind: {
                "path": f"editorial/styles/shacket-autumn-{kind}-native.webp",
                "sha256": digest(ROOT / f"public/editorial/styles/shacket-autumn-{kind}-native.webp"),
                "width": 1024, "height": 1536,
            } for kind in ["jeans", "cargo"]
        },
        "assets": assets,
        "derivatives": derivatives,
        "method": "Central crop of decoded existing previews, losslessly encoded. "
                  "The 1024x1536 native masters correspond to the 534x800 centre "
                  "of the 600x800 adaptations: 33 reflected columns per side. "
                  "Native masters and all historical URLs remain unchanged. "
                  "No resampling, generated content, padding or garment-product changes.",
    }
    (ROOT / "src/shacket-photo-crop.json").write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    path = ROOT / "src/outfit-photo-templates.json"
    templates = json.loads(path.read_text(encoding="utf-8"))
    for key, base in templates.items():
        if not key.startswith("shacket-"):
            continue
        photo = derivatives.get(base["photo"])
        if photo:
            base["photo"], base["sha256"] = photo["path"], photo["sha256"]
        base["masks"] = {
            role: derivatives.get(mask, {"path": mask})["path"]
            for role, mask in base["masks"].items()}
        base["crop"] = CROP
        base["limits"] = base["limits"].replace(
            " Side background is reflected to preserve the complete head and shoes in the3:4 preview.", "")
        note = " Reflected side strips removed; retained head, shoes and pixels are unchanged."
        if not base["limits"].endswith(note):
            base["limits"] += note
    path.write_text(json.dumps(templates, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
