import importlib.util
from pathlib import Path
import unittest

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("carpenter_renderer", ROOT / "scripts" / "render-deep-black-carpenter.py")
renderer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(renderer)


class CarpenterRecolourTests(unittest.TestCase):
    def test_preserves_alpha_hidden_pixels_and_photographed_waist_button(self):
        source = Image.new("RGBA", (320, 80), (100, 60, 50, 128))
        source.putpixel((0, 0), (70, 30, 40, 0))
        source.putpixel((305, 67), (190, 194, 198, 255))
        result = renderer.recolour(source)
        self.assertEqual(source.getchannel("A").tobytes(), result.getchannel("A").tobytes())
        self.assertEqual(result.getpixel((0, 0)), source.getpixel((0, 0)))
        self.assertEqual(result.getpixel((305, 67)), source.getpixel((305, 67)))
        self.assertNotEqual(result.getpixel((1, 1)), source.getpixel((1, 1)))

    def test_retains_local_shading_order_without_warp_or_blur(self):
        source = Image.new("RGBA", (3, 1))
        source.putdata([(40, 25, 20, 255), (100, 60, 50, 255), (170, 130, 120, 255)])
        result = renderer.recolour(source)
        pixels = [result.getpixel((x, 0)) for x in range(result.width)]
        self.assertEqual(result.size, source.size)
        self.assertLess(pixels[0][0], pixels[1][0])
        self.assertLess(pixels[1][0], pixels[2][0])
        for red, green, blue, alpha in pixels:
            self.assertEqual(red, green)
            self.assertEqual(blue, red + 2)
            self.assertEqual(alpha, 255)


if __name__ == "__main__":
    unittest.main()
