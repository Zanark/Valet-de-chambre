"""Focused colour-derivative guards; no shared registration or restoration."""

import importlib.util
from pathlib import Path
import unittest

import numpy as np
from PIL import Image

SPEC = importlib.util.spec_from_file_location(
    "prepare_sand_joggers", Path(__file__).resolve().parents[1] / "scripts" / "prepare-sand-joggers.py")
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class SandProductTests(unittest.TestCase):
    def test_preserves_alpha_and_transparent_pixels_while_recolouring_cloth(self):
        pixels = np.zeros((800, 600, 4), dtype=np.uint8)
        pixels[:, :, :3] = [35, 74, 119]
        pixels[50:750, 150:450] = [140, 140, 140, 255]
        pixels[50, 150] = [90, 90, 90, 100]
        result, _ = MODULE.derive(Image.fromarray(pixels))
        changed = np.array(result)
        np.testing.assert_array_equal(changed[:, :, 3], pixels[:, :, 3])
        np.testing.assert_array_equal(changed[pixels[:, :, 3] == 0], pixels[pixels[:, :, 3] == 0])
        self.assertFalse(np.array_equal(changed[200, 200, :3], pixels[200, 200, :3]))
        self.assertGreater(int(changed[200, 200, 0]), int(changed[200, 200, 2]))

    def test_retains_neutral_aglets_without_protecting_bright_cloth_elsewhere(self):
        pixels = np.full((800, 600, 4), [145, 145, 145, 255], dtype=np.uint8)
        pixels[120, 285, :3] = [235, 235, 235]
        pixels[300, 285, :3] = [235, 235, 235]
        result, protected = MODULE.derive(Image.fromarray(pixels))
        changed = np.array(result)
        np.testing.assert_array_equal(changed[120, 285], pixels[120, 285])
        self.assertFalse(np.array_equal(changed[300, 285, :3], pixels[300, 285, :3]))
        self.assertEqual(protected, 1)

    def test_preserves_ordered_fold_shading_without_blur_or_resize(self):
        pixels = np.full((800, 600, 4), [145, 145, 145, 255], dtype=np.uint8)
        for index, value in enumerate([50, 100, 150, 210]):
            pixels[300, 200 + index, :3] = value
        result, _ = MODULE.derive(Image.fromarray(pixels))
        values = np.array(result)[300, 200:204, :3].mean(axis=1)
        self.assertTrue(np.all(np.diff(values) > 0))
        self.assertEqual(result.size, (600, 800))
        with self.assertRaisesRegex(ValueError, "native600x800"):
            MODULE.derive(Image.new("RGBA", (300, 400)))


if __name__ == "__main__":
    unittest.main()
