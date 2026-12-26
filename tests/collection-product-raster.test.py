import importlib.util
from pathlib import Path
import shutil
import unittest
from uuid import uuid4

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("product_raster", ROOT / "scripts/check-collection-product-raster.py")
RASTER = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(RASTER)


class ProductRasterTest(unittest.TestCase):
    def setUp(self):
        self.path = ROOT / ".local" / f"product-raster-test-{uuid4()}"
        self.path.mkdir(parents=True)
        self.addCleanup(shutil.rmtree, self.path)

    def sample(self, *, background=(0, 0, 0, 0), outline=(255, 255, 255, 255), aa=True, clip=False, aperture=False, open_to_frame=False):
        factor = 4 if aa else 1
        size = (400, 600)
        image = Image.new("RGBA", tuple(value * factor for value in size), background)
        draw = ImageDraw.Draw(image)

        def shape(bounds, colour):
            draw.rounded_rectangle(tuple(value * factor for value in bounds), radius=26 * factor, fill=colour)

        left = 0 if clip else 75
        shape((left, 70, 325, 530), outline)
        shape((left + 8, 78, 317, 522), (33, 62, 92, 255))
        if aperture:
            shape((170, 140, 230, 650 if open_to_frame else 460), (0, 0, 0, 0))
        candidate = self.path / "product.png"
        image.resize(size, Image.Resampling.LANCZOS).save(candidate)
        return candidate

    def test_accepts_feathered_white_edge_on_real_alpha(self):
        self.assertEqual([], RASTER.raster_errors(self.sample()))

    def test_rejects_opaque_alpha_channel_and_clipping(self):
        self.assertRegex(RASTER.raster_errors(self.sample(background=(230, 230, 230, 255)))[0], "zero-alpha")
        self.assertRegex(RASTER.raster_errors(self.sample(clip=True))[0], "reaches the frame")

    def test_rejects_cutout_without_white_edge_and_hard_white_edge(self):
        no_white = self.sample(outline=(33, 62, 92, 255))
        self.assertRegex(RASTER.raster_errors(no_white)[0], "white sticker contour")
        hard = self.sample(aa=False)
        self.assertIn("white sticker edge lacks a translucent anti-aliased transition", RASTER.raster_errors(hard))

    def test_enclosed_opening_needs_no_white_but_an_open_notch_still_does(self):
        self.assertEqual([], RASTER.raster_errors(self.sample(aperture=True)))
        self.assertRegex(RASTER.raster_errors(self.sample(aperture=True, open_to_frame=True))[0], "white sticker contour")


if __name__ == "__main__":
    unittest.main()
