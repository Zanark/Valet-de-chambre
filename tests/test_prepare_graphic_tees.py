import importlib.util
import json
from pathlib import Path
import unittest

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("graphic_products", ROOT / "scripts" / "prepare-graphic-tees.py")
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class GraphicProducts(unittest.TestCase):
    def test_ink_fragment_never_recolours_source_pixels(self):
        image = Image.new("RGB", (20, 20), (200, 15, 24))
        result = MODULE.print_fragment(image, [0, 0, 20, 20], 0, "dark")
        self.assertTrue(np.array_equal(np.asarray(result)[..., :3], np.asarray(image)))
        self.assertGreater(np.asarray(result)[..., 3].max(), 0)

    def test_private_products_have_complete_side_and_hash_chains(self):
        manifest = json.loads((ROOT / "src" / "graphic-tees-products.json").read_text(encoding="utf-8"))
        self.assertEqual(len(manifest["garments"]), 5)
        for garment in manifest["garments"]:
            self.assertEqual({part["side"] for part in garment["fragments"]}, {"front", "back"})
            self.assertEqual(set(garment["editions"]), {"front", "back", "opaque", "transparent", "outlined"})
            for edition, record in garment["editions"].items():
                path = MODULE.PRIVATE / "products" / edition / f"{garment['id']}.webp"
                self.assertEqual(MODULE.digest(path), record["sha256"])
                with Image.open(path) as image:
                    self.assertEqual(image.size, (600, 800))
                    self.assertFalse(image.getexif())
                    if edition != "opaque":
                        alpha = np.asarray(image.convert("RGBA"))[..., 3]
                        self.assertEqual(alpha.min(), 0)
                        self.assertGreater(alpha.max(), 0)


if __name__ == "__main__":
    unittest.main()
