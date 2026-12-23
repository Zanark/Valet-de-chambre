"""Focused tests for the repo-local journal contract and exact frozen inputs."""

import copy
import hashlib
import importlib.util
import json
from pathlib import Path
import shutil
import unittest
import uuid


ROOT = Path(__file__).resolve().parents[1]
HERE = ROOT / "docs" / "journal"
spec = importlib.util.spec_from_file_location("local_journal", HERE / "render-local.py")
renderer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(renderer)


class LocalJournalTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.layout = renderer.load_layout()
        cls.work = ROOT / ".local" / "journal-adapter-tests" / str(uuid.uuid4())
        (cls.work / "TODO").mkdir(parents=True)
        (cls.work / "tests").mkdir()
        (cls.work / "TODO" / "01_EXAMPLE.todo").write_bytes(b"Status: verified\r\nEvidence: local only\r\n")
        (cls.work / "tests" / "example.ts").write_text("export const result = 'retained';\n", encoding="utf-8")

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.work)

    def manuscript(self):
        return {
            "schemaVersion": 1, "title": "A test notebook", "subtitle": "A bounded production fixture",
            "author": "Local qualification", "edition": "test-exact-contract", "audience": "private-local",
            "displayOffset": "+05:30", "cutoff": "2026-12-23T09:00:00.1234567+05:30",
            "scopeNote": "A fictional test, not application history.",
            "sources": [
                {"id": "todo", "path": "TODO/01_EXAMPLE.todo", "description": "Explicit task provenance."},
                {"id": "test", "path": "tests/example.ts", "description": "Explicit TypeScript provenance."},
            ],
            "coverage": [
                {"sourceId": sid, "locator": "complete fixture", "entryIds": ["scene"], "note": "Included."}
                for sid in ("todo", "test")
            ],
            "entries": [{
                "id": "scene", "when": "2026-12-23T09:00:00.1234567+05:30", "heading": "The original limitation",
                "paragraphs": ["A limitation remains explicit; the selected source bytes and exact time are retained."],
                "evidence": [{"sourceId": sid, "locator": "fixture"} for sid in ("todo", "test")],
                "capabilities": [{"state": "limited", "text": "No publication is established."}],
            }],
        }

    def validate(self, raw):
        return renderer.validate(raw, self.work, self.layout)

    def test_exact_timestamp_order_and_offset_equivalence(self):
        early = renderer.stamp("2026-12-23T09:00:00.1234566+05:30", self.layout)
        later = renderer.stamp("2026-12-23T09:00:00.1234567+05:30", self.layout)
        utc = renderer.stamp("2026-12-23T03:30:00.1234567Z", self.layout)
        self.assertEqual(later[2] - early[2], 1)
        self.assertEqual(later[2], utc[2])
        self.assertEqual(renderer.label_stamp(utc, self.layout.offset("+05:30"))[1],
                         "2026-12-23 09:00:00.1234567+05:30")

    def test_precision_and_calendar_rejections(self):
        for value in ("2026-12-23T09:00:00.12345678Z", "2026-12-23T09:00.1Z",
                      "2026-02-30T09:00:00Z", "2026-12-23T09:00:00+14:01",
                      "2026-12-23T09:00:00"):
            with self.subTest(value=value), self.assertRaises(ValueError):
                renderer.stamp(value, self.layout)
        parsed = renderer.stamp("2026-12-23T03:30Z", self.layout)
        self.assertEqual(renderer.label_stamp(parsed, self.layout.offset("+05:30"))[1],
                         "2026-12-23 09:00+05:30")

    def test_seventh_fraction_cutoff_is_enforced(self):
        raw = self.manuscript()
        raw["entries"][0]["when"] = "2026-12-23T09:00:00.1234568+05:30"
        with self.assertRaisesRegex(ValueError, "after the declared cutoff"):
            self.validate(raw)

    def test_newest_first_retains_date_only_and_unknown_groups(self):
        raw = self.manuscript()
        base = raw["entries"][0]
        raw["entries"] = [
            dict(copy.deepcopy(base), id="undated", when=None),
            dict(copy.deepcopy(base), id="date-only", when="2026-12-23"),
            dict(copy.deepcopy(base), id="z-earlier", when="2026-12-23T09:00:00.1234566+05:30"),
            dict(copy.deepcopy(base), id="a-later", when="2026-12-23T09:00:00.1234567+05:30"),
        ]
        for row in raw["coverage"]:
            row["entryIds"] = [e["id"] for e in raw["entries"]]
        entries = self.validate(raw)[1]
        self.assertEqual([e["id"] for e in entries], ["a-later", "z-earlier", "date-only", "undated"])
        self.assertTrue(entries[2]["label"].endswith("time unknown"))
        self.assertEqual(entries[3]["label"], "Date and time unknown")

    def test_legacy_provenance_and_limited_state_are_not_normalized(self):
        raw = self.manuscript()
        before = copy.deepcopy(raw)
        _, entries, sources = self.validate(raw)
        self.assertEqual(raw, before)
        self.assertEqual(entries[0]["capabilities"][0]["state"], "limited")
        self.assertEqual(entries[0]["label"], "2026-12-23 09:00:00.1234567+05:30")
        self.assertEqual(sources["todo"][1], (self.work / "TODO/01_EXAMPLE.todo").read_bytes())

    def test_explicit_legacy_capability_shape_retains_label_and_note(self):
        raw = self.manuscript()
        legacy = {"state": "limited", "label": "Known limit", "note": "Still not delivered."}
        raw["entries"][0]["capabilities"] = [legacy]
        self.assertEqual(self.validate(raw)[1][0]["capabilities"], [legacy])
        for field in ("label", "note"):
            bad = copy.deepcopy(raw)
            bad["entries"][0]["capabilities"][0][field] = ""
            with self.subTest(field=field), self.assertRaises(ValueError):
                self.validate(bad)
        raw["entries"][0]["capabilities"][0]["text"] = "Ambiguous extra shape."
        with self.assertRaises(ValueError):
            self.validate(raw)

    def test_unknown_state_and_coverage_errors_still_fail(self):
        for mutation in ("state", "coverage", "key"):
            raw = self.manuscript()
            if mutation == "state":
                raw["entries"][0]["capabilities"][0]["state"] = "approved"
            elif mutation == "coverage":
                raw["coverage"][0]["entryIds"] = ["missing"]
            else:
                raw["entries"][0]["unexpected"] = True
            with self.subTest(mutation=mutation), self.assertRaises(ValueError):
                self.validate(raw)

    def test_source_privacy_traversal_and_extension_boundaries(self):
        for name in (".agent-context/STATE.md", ".local/private.md", ".env",
                     "social/thread.json", "docs/not-task.todo", "docs/not-source.ts", "scripts/run.py"):
            file = self.work / name
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_text("Excluded fixture only.", encoding="utf-8")
            with self.subTest(name=name), self.assertRaises(ValueError):
                renderer.source_file(self.work, name, self.layout)
        for name in ("../escape.md", r"C:\outside.md", "https://example.com/source.md"):
            with self.subTest(name=name), self.assertRaises(ValueError):
                renderer.source_file(self.work, name, self.layout)

    def test_build_freezes_exact_input_and_refuses_overwrite(self):
        manuscript = self.work / "manuscript.json"
        content = json.dumps(self.manuscript(), ensure_ascii=False).encode("utf-8")
        manuscript.write_bytes(content)
        output = self.work / "edition"
        renderer.build(manuscript, self.work, output)
        frozen = json.loads((output / "manifest.json").read_text(encoding="utf-8"))
        self.assertEqual((output / "manuscript.json").read_bytes(), content)
        self.assertEqual(frozen["entryExactTicks"]["scene"], renderer.stamp(self.manuscript()["cutoff"], self.layout)[2])
        for source in frozen["sources"]:
            self.assertEqual((output / source["frozenPath"]).read_bytes(), (self.work / source["declaredPath"]).read_bytes())
        audit_spec = importlib.util.spec_from_file_location("local_journal_audit", HERE / "audit-local.py")
        auditor = importlib.util.module_from_spec(audit_spec)
        audit_spec.loader.exec_module(auditor)
        audit = auditor.audit(output)
        self.assertEqual((audit["sevenFractionScenes"], audit["limitedCapabilityRows"],
                          audit["timelineDestinations"], audit["returnLinks"]), (1, 1, 1, 1))
        before = hashlib.sha256((output / "journal.pdf").read_bytes()).hexdigest()
        with self.assertRaises(FileExistsError):
            renderer.build(manuscript, self.work, output)
        self.assertEqual(hashlib.sha256((output / "journal.pdf").read_bytes()).hexdigest(), before)

    def test_return_link_stays_with_closing_narrative(self):
        canonical = json.loads((HERE / "manuscript.json").read_text(encoding="utf-8"))
        scene = next(e for e in canonical["entries"] if e["id"] == "vdc-review-the-colours-first")
        raw = self.manuscript()
        raw["entries"][0].update(heading=scene["heading"], paragraphs=scene["paragraphs"], when=scene["when"])
        manuscript = self.work / "long-manuscript.json"
        manuscript.write_text(json.dumps(raw), encoding="utf-8")
        output = self.work / "long-edition"
        renderer.build(manuscript, self.work, output)
        import fitz
        with fitz.open(output / "journal.pdf") as document:
            for index, page in enumerate(document):
                lines = [line.strip() for line in page.get_text().splitlines()
                         if line.strip() and not line.startswith("Development notebook |")
                         and line.strip() != str(index + 1)]
                self.assertNotEqual(lines, ["Back to the timeline"])


if __name__ == "__main__":
    unittest.main()
