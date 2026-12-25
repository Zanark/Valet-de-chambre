import json
from pathlib import Path
import unittest

from PIL import Image, ImageChops
import numpy as np
import importlib.util

ROOT = Path(__file__).resolve().parents[1]


class ApprovedVanGoghCrops(unittest.TestCase):
    def test_tiny_green_front_retains_neutral_white_print_without_recolouring(self):
        spec = importlib.util.spec_from_file_location("graphic_renderer", ROOT / "scripts" / "render-ironed-graphic-tees.py")
        renderer = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(renderer)
        source = Image.new("RGB", (3, 1))
        source.putdata([(65, 110, 62), (204, 207, 214), (35, 35, 35)])
        result = np.asarray(renderer.extract_art(source, [0, 0, 3, 1], 0, "green"))
        self.assertEqual(result[..., 3].tolist(), [[255, 255, 0]])
        self.assertEqual(result[..., :3].tolist(), np.asarray(source).tolist())

    def test_native_lossless_halves_preserve_every_approved_pixel(self):
        manifest = json.loads((ROOT / "src" / "graphic-tees-ironed-products.json").read_text(encoding="utf-8"))
        garment = next(record for record in manifest["garments"] if record["id"] == "van-gogh-skull-graphic-tee")
        with Image.open(ROOT / "public" / garment["editions"]["product"]["path"]) as source:
            for side, crop in zip(("front", "back"), garment["sideCrops"]):
                with Image.open(ROOT / "public" / garment["editions"][side]["path"]) as result:
                    self.assertIsNone(ImageChops.difference(source.convert("RGB").crop(crop), result.convert("RGB")).getbbox())


if __name__ == "__main__":
    unittest.main()
