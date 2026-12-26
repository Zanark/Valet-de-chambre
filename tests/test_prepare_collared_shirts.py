import importlib.util
from contextlib import redirect_stdout
from io import StringIO
import json
from hashlib import sha256
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from PIL import Image
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("prepare_collared", ROOT / "scripts" / "prepare-collared-shirts.py")
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)
IRONED_SPEC = importlib.util.spec_from_file_location(
    "prepare_ironed", ROOT / "scripts" / "prepare-ironed-collared-products.py"
)
IRONED = importlib.util.module_from_spec(IRONED_SPEC)
IRONED_SPEC.loader.exec_module(IRONED)


class HistoricalIronedProducts(unittest.TestCase):
    def setUp(self):
        fixture_parent = ROOT / ".local"
        if not fixture_parent.is_dir():
            fixture_parent = ROOT
        self.root = Path(self.enterContext(TemporaryDirectory(dir=fixture_parent)))
        fixture_sources = self.root / "masters"
        fixture_sources.mkdir()
        self.sources = {name: fixture_sources / name for name in IRONED.SOURCES.values()}
        for path in self.sources.values():
            path.write_bytes(b"fixture source")
        (self.root / "src").mkdir()
        self.manifest_path = self.root / "src" / "collared-shirts-products.json"
        self.routes_path = self.root / "src" / "garment-product-revisions.json"
        self.receipt_path = fixture_sources / "product-editions-receipt.json"
        self.enterContext(patch.object(IRONED, "ROOT", self.root))
        self.enterContext(patch.object(sys, "argv", ["prepare-ironed", "--source", str(fixture_sources)]))
        self.enterContext(patch.object(IRONED.Image, "open", side_effect=lambda _: Image.new("RGB", (1086, 1448))))
        self.enterContext(patch.object(IRONED.Image.Image, "save", new=self.encode_fixture))

    @staticmethod
    def encode_fixture(image, output, *_args, **_kwargs):
        output.write(f"{image.mode} {image.size}".encode())

    def write_fixture(self, manifest, assets):
        self.manifest_path.write_text(json.dumps(manifest), encoding="utf-8")
        self.routes_path.write_text(json.dumps({"assets": assets}), encoding="utf-8")

    def render(self):
        with redirect_stdout(StringIO()) as output:
            IRONED.main()
        return json.loads(output.getvalue())

    def test_regeneration_keeps_active_sticker_entries_and_aliases(self):
        manifest = json.loads((ROOT / "src" / self.manifest_path.name).read_text(encoding="utf-8"))
        assets = json.loads((ROOT / "src" / self.routes_path.name).read_text(encoding="utf-8"))["assets"]
        aliases = {key: value for key, value in assets.items()
                   if any(key.endswith(f"/{garment['id']}") for garment in manifest["garments"])}
        # The opaque aliases share the historical URL; bind those URLs to the fixture's pixels.
        fixture_hash = sha256(b"RGB (600, 800)").hexdigest()
        for identifier in IRONED.SOURCES:
            key = f"garments/{identifier}"
            aliases[key] = {**aliases[key], "sha256": fixture_hash}
        self.write_fixture(manifest, aliases)
        before = self.manifest_path.read_bytes()

        entries = self.render()

        self.assertEqual(self.manifest_path.read_bytes(), before)
        receipt = json.loads(self.receipt_path.read_text(encoding="utf-8"))
        self.assertEqual(receipt["garments"], entries)
        self.assertEqual(receipt["sources"], [
            {"file": name, "sha256": sha256(path.read_bytes()).hexdigest()} for name, path in self.sources.items()
        ])
        expected_routes = dict(aliases)
        for entry in entries:
            self.assertEqual(set(entry["editions"]), {"native", "opaque", "transparent"})
            self.assertTrue(entry["editions"]["transparent"]["path"].endswith("-clean-v3.webp"))
            for edition in entry["editions"].values():
                path = self.root / "public" / edition["path"]
                self.assertEqual(sha256(path.read_bytes()).hexdigest(), edition["sha256"])
                expected_routes[edition["path"].removeprefix("editorial/").removesuffix(".webp")] = {
                    key: edition[key] for key in ("path", "sha256")
                }
        self.assertEqual(len(entries), 2)
        self.assertEqual(json.loads(self.routes_path.read_text(encoding="utf-8"))["assets"], expected_routes)
        before_routes = self.routes_path.read_bytes()
        paths = [self.root / "public" / edition["path"] for entry in entries for edition in entry["editions"].values()]
        mtimes = [path.stat().st_mtime_ns for path in paths]
        self.assertEqual(self.render(), entries)
        self.assertEqual(self.routes_path.read_bytes(), before_routes)
        self.assertEqual([path.stat().st_mtime_ns for path in paths], mtimes)

    def test_regeneration_rejects_conflicting_immutable_bytes(self):
        identifier = next(iter(IRONED.SOURCES))
        key = f"garments/native/{identifier}-ironed-20261225"
        url = f"editorial/{key}.webp"
        target = self.root / "public" / url
        conflict = b"previous edition"
        with self.subTest("existing file"):
            self.write_fixture({"garments": []}, {})
            target.parent.mkdir(parents=True)
            target.write_bytes(conflict)
            with self.assertRaisesRegex(ValueError, "Immutable edition already contains different bytes"):
                self.render()
            self.assertEqual(target.read_bytes(), conflict)
            target.unlink()
        with self.subTest("registered but absent file"):
            self.write_fixture({"garments": []}, {key: {"path": url, "sha256": sha256(conflict).hexdigest()}})
            before = self.routes_path.read_bytes()
            with self.assertRaisesRegex(ValueError, "Immutable revision already records different bytes"):
                self.render()
            self.assertFalse(target.exists())
            self.assertEqual(self.routes_path.read_bytes(), before)
        self.assertFalse(self.receipt_path.exists())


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
