import copy
import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location("qualified_release", Path(__file__).parents[1] / "scripts" / "verify-qualified-release.py")
release = importlib.util.module_from_spec(spec)
spec.loader.exec_module(release)


class QualificationScopeTests(unittest.TestCase):
    def setUp(self):
        self.source = "f" * 40
        self.garments = ("black-henley", "maroon-henley", "green-henley", "white-henley")
        release.GARMENT_RELEASES[self.source] = {"cases": 18, "artifacts": 713, "garments": self.garments}
        titles = [f"{garment} onboarding exact composition at {width}px" for garment in self.garments for width in (1440, 390)]
        titles += [f"inventory case {i}" for i in range(9)]
        titles += ["missing raster assets and blocked legacy storage remain explicit and usable"]
        self.receipt = {"source": self.source, "localQualification": {
            "scope": "garment-integration", "caseIds": list(map(str, range(18))),
            "caseTitles": {str(i): title for i, title in enumerate(titles)},
            "inventoryCaseIds": list(map(str, range(8, 17))), "paintedCaptures": [],
            "failures": 0, "skips": 0, "flakes": 0, "retries": 0}}

    def tearDown(self):
        del release.GARMENT_RELEASES[self.source]

    def test_accepts_explicit_exact_responsive_garment_scope(self):
        release.verify_local_qualification(self.receipt)

    def test_rejects_another_garment_substituting_for_white(self):
        bad = copy.deepcopy(self.receipt)
        bad["localQualification"]["caseTitles"]["6"] = "white-tee onboarding wrong identity at 1440px"
        with self.assertRaisesRegex(ValueError, "white-henley"):
            release.verify_local_qualification(bad)

    def test_rejects_missing_inventory_and_failed_scoped_cases(self):
        for field, value in (("inventoryCaseIds", []), ("failures", 1), ("scope", "complete")):
            bad = copy.deepcopy(self.receipt)
            bad["localQualification"][field] = value
            with self.assertRaises(ValueError):
                release.verify_local_qualification(bad)

    def test_historical_full_source_keeps_strict_wallpaper_contract(self):
        bad = copy.deepcopy(self.receipt)
        bad["source"] = release.SOURCE
        qualification = bad["localQualification"]
        qualification["caseIds"] = list(map(str, range(release.QUALIFIED_SOURCES[release.SOURCE][0])))
        qualification["scope"] = "complete"
        with self.assertRaisesRegex(ValueError, "Both painted wallpaper"):
            release.verify_local_qualification(bad)


if __name__ == "__main__":
    unittest.main()
