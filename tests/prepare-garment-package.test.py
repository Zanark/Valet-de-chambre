import importlib.util
from pathlib import Path
import unittest

import numpy as np
from PIL import Image

spec = importlib.util.spec_from_file_location("prepare", Path(__file__).parents[1] / "scripts" / "prepare-garment-package.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class PhotographicRecolouring(unittest.TestCase):
    def test_registered_exposure_override_is_applied_only_inside_garment_masks(self):
        source = np.full((80, 80, 4), [120, 130, 140, 255], dtype=np.uint8)
        mask = np.zeros((80, 80, 3), dtype=np.uint8)
        mask[4:76, 4:76] = 255
        arguments = (Image.fromarray(source), {"top": Image.fromarray(mask)}, {"top": "#808080"})
        default = np.asarray(module.recolour(*arguments))
        brighter = np.asarray(module.recolour(*arguments, colour_scale=.95))
        self.assertTrue(np.all(brighter[20, 20, :3] > default[20, 20, :3]))
        self.assertTrue(np.array_equal(brighter[:, :, 3], source[:, :, 3]))
        self.assertTrue(np.array_equal(brighter[:, :4], source[:, :4]))

    def test_multiple_roles_are_recoloured_without_resetting_previous_roles(self):
        source = np.full((80, 80, 4), [120, 130, 140, 255], dtype=np.uint8)
        masks = {}
        for role, start in [("top", 0), ("bottom", 40)]:
            mask = np.zeros((80, 80, 3), dtype=np.uint8)
            mask[4:76, start + 4:start + 36] = 255
            masks[role] = Image.fromarray(mask)
        result = np.asarray(module.recolour(Image.fromarray(source), masks, {"top": "#171819", "bottom": "#eeeeee"}))
        self.assertLess(int(result[20, 20, :3].max()), 40)
        self.assertGreater(int(result[20, 60, :3].min()), 180)
        self.assertTrue(np.array_equal(result[:, :, 3], source[:, :, 3]))
        self.assertTrue(np.array_equal(result[:, :4], source[:, :4]))

    def test_empty_masks_fail_instead_of_returning_the_original_photograph(self):
        photo = Image.new("RGBA", (80, 80), "grey")
        with self.assertRaisesRegex(ValueError, "Too few"):
            module.recolour(photo, {"top": Image.new("RGB", (80, 80))}, {"top": "#171819"})

    def test_outer_bottom_overlap_matches_browser_precedence_not_json_key_order(self):
        photo = Image.new("RGBA", (80, 80), (120, 130, 140, 255))
        mask = Image.new("RGB", photo.size, "white")
        colours = {"bottom": "#eeeeee", "outer": "#171819"}
        expected = np.asarray(module.recolour(photo, {"bottom": mask}, colours))
        for roles in [("bottom", "outer"), ("outer", "bottom")]:
            actual = np.asarray(module.recolour(photo, dict.fromkeys(roles, mask), colours))
            self.assertTrue(np.array_equal(actual, expected))


if __name__ == "__main__":
    unittest.main()
