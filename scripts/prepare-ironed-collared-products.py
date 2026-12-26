"""Reproduce historical editions of the two ironed shirts without changing active products."""

import argparse
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
REVISION = "ironed-20261225"
SOURCES = {
    "black-white-checked-collared-shirt": "black-white-master.png",
    "washed-blue-snap-collared-shirt": "washed-blue-master.png",
}
SILHOUETTES = {
    "black-white-checked-collared-shirt": [
        (470, 204), (618, 204), (634, 217), (646, 253), (703, 277), (767, 305),
        (807, 334), (833, 368), (852, 420), (1028, 1106), (916, 1131), (837, 851),
        (824, 1125), (811, 1152), (786, 1172), (742, 1190), (673, 1200),
        (586, 1205), (474, 1205), (391, 1198), (327, 1185), (292, 1169),
        (270, 1150), (266, 1123), (252, 848), (176, 1131), (63, 1106),
        (236, 430), (257, 378), (280, 342), (313, 319), (370, 294),
        (427, 265), (445, 227), (459, 211),
    ],
    "washed-blue-snap-collared-shirt": [
        (460, 160), (606, 158), (623, 183), (647, 218), (681, 235), (758, 248), (811, 273),
        (839, 307), (858, 350), (1053, 1120), (936, 1148), (853, 854),
        (841, 1149), (822, 1175), (783, 1199), (727, 1220), (650, 1230),
        (559, 1235), (440, 1232), (344, 1224), (275, 1205), (244, 1186),
        (230, 1159), (221, 854), (153, 1145), (34, 1119), (220, 366),
        (241, 328), (265, 291), (297, 270), (366, 244), (421, 217), (446, 174),
    ],
}
LIMITS = (
    "Copilot-reviewed AI-generated ironed garment-only product approximation, not a "
    "photograph of the actual owned garment. Front only; collar, fabric, geometry "
    "and colour remain approximate. No model, mirrored back, outline, added glow, "
    "fabric inpainting or worn-fit claim."
)


def transparent_product(photo, identifier):
    # Only alpha changes: the authored front silhouette never reconstructs fabric.
    alpha = Image.new("L", photo.size)
    ImageDraw.Draw(alpha).polygon(SILHOUETTES[identifier], fill=255)
    alpha = alpha.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(0.3))
    product = photo.convert("RGBA")
    product.putalpha(alpha)
    return product.resize((600, 800), Image.Resampling.LANCZOS)


def immutable_webp(image, path, assets):
    encoded = BytesIO()
    image.save(encoded, "WEBP", lossless=True, quality=100, method=6, exact=True)
    payload = encoded.getvalue()
    asset = {"path": path.relative_to(ROOT / "public").as_posix(), "sha256": sha256(payload).hexdigest()}
    key = asset["path"].removeprefix("editorial/").removesuffix(".webp")
    if key in assets and assets[key]["path"] != asset["path"]:
        raise ValueError(f"Immutable revision already points to a different path: {key}")
    # A published raster may be absent locally, but its registered hash still binds the URL.
    if any(existing["path"] == asset["path"] and existing["sha256"] != asset["sha256"]
           for existing in assets.values()):
        raise ValueError(f"Immutable revision already records different bytes: {key}")
    if path.exists():
        if path.read_bytes() != payload:
            raise ValueError(f"Immutable edition already contains different bytes: {path.name}")
    else:
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("xb") as output:
            output.write(payload)
    assets.setdefault(key, asset)
    return {**asset, "width": image.width, "height": image.height}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path,
                        default=ROOT / ".local" / "garment-onboarding" / "ironed-shirts-20261225")
    args = parser.parse_args()
    revisions_path = ROOT / "src" / "garment-product-revisions.json"
    revisions = json.loads(revisions_path.read_text(encoding="utf-8"))
    assets = revisions["assets"]
    asset_count = len(assets)
    entries = []
    for identifier, filename in SOURCES.items():
        source = args.source / filename
        with Image.open(source) as opened:
            photo = Image.fromarray(np.asarray(opened.convert("RGB")).copy())
        if photo.size != (1086, 1448):
            raise ValueError(f"Expected reviewed 1086x1448 master for {identifier}.")
        images = {"native": photo, "opaque": photo.resize((600, 800), Image.Resampling.LANCZOS),
                  "transparent": transparent_product(photo, identifier)}
        editions = {}
        for name, image in images.items():
            directory = ROOT / "public" / "editorial" / "garments"
            if name != "opaque":
                directory /= name
            suffix = f"{REVISION}-clean-v3" if name == "transparent" else REVISION
            editions[name] = immutable_webp(image, directory / f"{identifier}-{suffix}.webp", assets)
        entries.append({"id": identifier, "method": "Copilot-reviewed AI-generated ironed garment-only product approximation",
                        "revision": REVISION, "width": 600, "height": 800,
                        "limits": LIMITS, "editions": editions})
    if len(assets) != asset_count:
        revisions_path.write_text(json.dumps(revisions, indent=2) + "\n", encoding="utf-8")
    receipt = {"schemaVersion": 1, "garments": entries, "limits": LIMITS, "sources": [
        {"file": filename, "sha256": sha256((args.source / filename).read_bytes()).hexdigest()}
        for filename in SOURCES.values()
    ]}
    (args.source / "product-editions-receipt.json").write_text(
        json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(entries, indent=2))


if __name__ == "__main__":
    main()
