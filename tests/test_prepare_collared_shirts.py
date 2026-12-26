import importlib.util
import json
from hashlib import sha256
from pathlib import Path
import unittest

from PIL import Image
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("prepare_collared", ROOT / "scripts" / "prepare-collared-shirts.py")
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class CollaredShirtProducts(unittest.TestCase):
    def test_public_editions_are_bound_to_reviewed_ironed_rasters_not_private_sources(self):
        manifest = json.loads((ROOT / "src" / "collared-shirts-products.json").read_text(encoding="utf-8"))
        for garment in manifest["garments"]:
            if garment.get("fixedPhotograph"):
                self.assertEqual(len({edition["path"] for edition in garment["editions"].values()}), 1)
                self.assertEqual(len({edition["sha256"] for edition in garment["editions"].values()}), 1)
                self.assertEqual(garment["editions"]["outlined"], garment["editions"]["transparent"])
            else:
                self.assertNotEqual(garment["editions"]["outlined"], garment["editions"]["transparent"])
            for name, edition in garment["editions"].items():
                path = ROOT / "public" / edition["path"]
                self.assertEqual(sha256(path.read_bytes()).hexdigest(), edition["sha256"])
                with Image.open(path) as image:
                    self.assertEqual(image.size, (edition["width"], edition["height"]))
                    self.assertEqual(len(image.getexif()), 0)
                    if garment.get("fixedPhotograph"):
                        self.assertEqual(image.format, "PNG")
                        self.assertEqual(image.getchannel("A").getextrema(), (255, 255))
                    elif name == "outlined":
                        self.assertIn("A", image.getbands())
                        alpha = image.getchannel("A")
                        self.assertEqual(alpha.getpixel((image.width // 2, image.height // 2)), 255)
                        left, top, right, bottom = alpha.getbbox()
                        self.assertTrue(0 < left < right < image.width and 0 < top < bottom < image.height)
            self.assertIn("Exact owner-supplied" if garment.get("fixedPhotograph") else "AI-generated ironed", garment["method"])
        self.assertNotIn("copilot-image-", json.dumps(manifest))

    def test_wrong_overview_dimensions_are_rejected_instead_of_publishing_a_rectangle(self):
        with self.assertRaisesRegex(ValueError, "720x1280"):
            MODULE.extract(Image.new("RGB", (100, 100)), next(iter(MODULE.SOURCES.values())))

    def test_source_background_outside_the_reviewed_silhouette_never_enters_product_pixels(self):
        spec = MODULE.SOURCES["black-white-checked-collared-shirt"]
        image = Image.new("RGB", (720, 1280), "magenta")
        rotated = image.rotate(90, expand=True)
        from PIL import ImageDraw
        ImageDraw.Draw(rotated).polygon(spec["polygon"], fill="#303030")
        product = MODULE.extract(rotated.rotate(-90, expand=True), spec)
        pixels = np.asarray(product).reshape(-1, 4)
        self.assertFalse(any(red > 220 and blue > 220 and green < 50 and alpha > 0
                             for red, green, blue, alpha in pixels))


if __name__ == "__main__":
    unittest.main()
