import json
from hashlib import sha256
from pathlib import Path
import unittest

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
COLLARED = ("black-white-checked-collared-shirt", "washed-blue-snap-collared-shirt", "grey-floral-collared-shirt")


def source_json(filename):
    return json.loads((ROOT / "src" / filename).read_text(encoding="utf-8"))


def products(filename):
    return {garment["id"]: garment for garment in source_json(filename)["garments"]}


class StickerRasters(unittest.TestCase):
    def read_edition(self, edition):
        path = ROOT / "public" / edition["path"]
        self.assertEqual(sha256(path.read_bytes()).hexdigest(), edition["sha256"], edition["path"])
        with Image.open(path) as image:
            self.assertEqual(image.size, (edition["width"], edition["height"]))
            self.assertIn("A", image.getbands(), edition["path"])
            return image.convert("RGBA")

    def assert_white_contour(self, editions):
        self.assertNotEqual(editions["outlined"]["path"], editions["transparent"]["path"])
        self.assertNotEqual(editions["outlined"]["sha256"], editions["transparent"]["sha256"])
        photo = self.read_edition(editions["transparent"])
        sticker = self.read_edition(editions["outlined"])
        self.assertEqual(sticker.size, photo.size)

        alpha = sticker.getchannel("A")
        bounds = alpha.getbbox()
        self.assertIsNotNone(bounds, "Sticker cannot be entirely transparent")
        left, top, right, bottom = bounds
        self.assertTrue(0 < left < right < sticker.width and 0 < top < bottom < sticker.height,
                        "Sticker must leave fully transparent margins on all four sides")

        old = np.asarray(photo)
        new = np.asarray(sticker)
        # The boundary can be reshaped; the fully opaque photographic interior cannot.
        photo_alpha = photo.getchannel("A")
        interior = np.asarray(photo_alpha.filter(ImageFilter.MinFilter(11))) == 255
        self.assertTrue(interior.any())
        self.assertTrue(np.array_equal(new[interior], old[interior]), "Sticker changed the photographic interior")

        outside = old[..., 3] == 0
        opaque_white = (new[..., 3] == 255) & np.all(new[..., :3] >= 250, axis=-1)
        adjacent = np.asarray(photo_alpha.filter(ImageFilter.MaxFilter(15))) > 0
        contour = outside & opaque_white & adjacent
        mid_x, mid_y = (left + right) // 2, (top + bottom) // 2
        for rows in (slice(None, mid_y), slice(mid_y, None)):
            for columns in (slice(None, mid_x), slice(mid_x, None)):
                self.assertTrue(contour[rows, columns].any(), "Missing a white contour outside the original cutout")

    def test_chainsaw_outline_adds_white_outside_the_cutout_without_repainting_the_photo(self):
        chainsaw = products("graphic-tees-sticker-products.json")["chainsaw-white-graphic-tee"]
        self.assert_white_contour(chainsaw["editions"])

    def test_selected_collared_shirts_use_their_distinct_transparent_white_contours(self):
        collared = products("collared-shirts-products.json")
        routes = source_json("garment-product-revisions.json")["assets"]
        for garment_id in COLLARED:
            with self.subTest(garment_id=garment_id):
                editions = collared[garment_id]["editions"]
                self.assert_white_contour(editions)
                for name in ("transparent", "outlined"):
                    self.assertEqual(routes[f"garments/{name}/{garment_id}"],
                                     {key: editions[name][key] for key in ("path", "sha256")})

    def test_grey_floral_retains_source_fabric_and_open_sleeve_gaps_in_the_new_sticker(self):
        garment_id = "grey-floral-collared-shirt"
        floral = products("collared-shirts-products.json")[garment_id]
        self.assertIs(floral["ownerSupplied"], True)
        photo = floral["editions"]["opaque"]
        self.assertEqual(photo["path"], f"editorial/garments/{garment_id}-owner-v1.png")
        self.assertEqual(photo["sha256"], "dc97351b6222f2b43a73a26920efab9a47c1805343d8f1d87a6418c4ae7fac10")
        self.assertEqual(floral["editions"]["native"], photo)
        routes = source_json("garment-product-revisions.json")["assets"]
        self.assertEqual(routes[f"garments/{garment_id}"], {key: photo[key] for key in ("path", "sha256")})
        source = self.read_edition(photo)
        matte = self.read_edition(floral["editions"]["transparent"])
        sticker = self.read_edition(floral["editions"]["outlined"])
        self.assertEqual(source.getchannel("A").getextrema(), (255, 255))
        interior = np.asarray(matte.getchannel("A").filter(ImageFilter.MinFilter(11))) == 255
        self.assertGreater(interior.sum(), 300000)
        np.testing.assert_array_equal(np.asarray(sticker)[interior], np.asarray(source)[interior])
        for point in ((0, 0), (434, 1065), (240, 720), (624, 720), (218, 905), (640, 925)):
            self.assertEqual(sticker.getpixel(point)[3], 0, f"Background remains at {point}")


if __name__ == "__main__":
    unittest.main()
