import importlib.util
import json
from pathlib import Path
import unittest

import numpy as np
from PIL import Image, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
spec = importlib.util.spec_from_file_location("repair", ROOT / "scripts/repair-pleated-pintucks.py")
repair = importlib.util.module_from_spec(spec)
spec.loader.exec_module(repair)


class PleatedPintuckPhotographs(unittest.TestCase):
    def test_repairs_preserve_every_pixel_outside_the_bounded_cloth_and_cord_masks(self):
        templates = json.loads((ROOT / "src/outfit-photo-templates.json").read_text(encoding="utf-8"))
        for key, base in templates.items():
            if not key.startswith("pleated-"):
                continue
            with self.subTest(template=key):
                provenance = base["constructionRepair"]
                original = np.array(Image.open(PUBLIC / provenance["historicalPhoto"]).convert("RGB"))
                corrected = np.array(Image.open(PUBLIC / base["photo"]).convert("RGB"))
                mask = np.array(Image.open(PUBLIC / provenance["mask"]).convert("L"))
                self.assertTrue(np.array_equal(original[mask == 0], corrected[mask == 0]))
                self.assertGreater(np.count_nonzero(np.any(original != corrected, axis=2)), 1000)
                cord = np.array(Image.open(PUBLIC / provenance["hiddenDrawcordMask"]).convert("L"))
                former_white = (cord > 250) & (np.min(original, axis=2) > 185)
                self.assertFalse(np.any(np.min(corrected, axis=2)[former_white] > 185))
                first_cord_row = {"pleated-henley-untucked": 366, "pleated-full-untucked": 370,
                                  "pleated-half-untucked": 375, "pleated-sweatshirt-untucked": 369,
                                  "pleated-layered": 372, "pleated-shacket": 319}.get(key, 315)
                yy, xx = np.indices(cord.shape)
                cord_region = (yy >= first_cord_row) & (yy < 405) & (xx > 255) & (xx < 315)
                shadow_neighbourhood = np.array(Image.fromarray(np.uint8(former_white & cord_region) * 255).filter(ImageFilter.MaxFilter(7))) > 0
                self.assertTrue(np.all(mask[shadow_neighbourhood & cord_region] >= 250),
                                "Repair the cord's surrounding shadows, not only its white core.")

    def test_actual_navy_and_olive_cloth_is_materially_darker_than_the_rejected_palette(self):
        for name, old_colour in [("navy-blue", "#20283f"), ("olive-green", "#444b3e")]:
            with self.subTest(colour=name):
                image = np.array(Image.open(PUBLIC / "editorial/garments/transparent" / (name + "-pleated-joggers.webp")).convert("RGBA"))
                crop = image[270:710, 150:450]
                cloth = crop[:, :, :3][crop[:, :, 3] == 255]
                actual = np.median(repair.linear(cloth) @ [.2126, .7152, .0722])
                historical = repair.linear(np.array([int(old_colour[i:i+2], 16) for i in [1, 3, 5]])) @ [.2126, .7152, .0722]
                self.assertLess(actual, historical * .65)


if __name__ == "__main__":
    unittest.main()
