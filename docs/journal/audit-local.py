"""Extend the pinned native journal audit with exact repo-local contract checks."""

import argparse
from datetime import date
import hashlib
import json
from pathlib import Path
import re
import types

import fitz


AUDITOR = Path(r"C:\devdesk\homedesk\skill-library\skills\development-journal\scripts\audit_journal.py")
AUDITOR_SHA256 = "9b69dcfe2d9e8de4a78a8ec847f58f315f78589343414aa384c288f70580dc3c"


def load(path: Path, expected: str):
    content = path.read_bytes()
    if hashlib.sha256(content).hexdigest() != expected:
        raise ValueError(f"Code snapshot hash mismatch: {path.name}")
    module = types.ModuleType("journal_audit_snapshot")
    module.__file__ = str(path)
    exec(compile(content, str(path), "exec"), module.__dict__)
    return module


def audit(directory: Path) -> dict:
    directory = directory.resolve(strict=True)
    native = load(AUDITOR, AUDITOR_SHA256).audit(directory)
    manifest = json.loads((directory / "manifest.json").read_text(encoding="utf-8"))
    raw = json.loads((directory / "manuscript.json").read_text(encoding="utf-8"))
    adapter = load(directory / "adapter.py", manifest["adapterSha256"])
    layout = adapter.load_layout(directory / "renderer.py")
    zone = layout.offset(raw["displayOffset"])
    cutoff = adapter.stamp(raw["cutoff"], layout)
    expected, labels, ticks = [], {}, {}
    with fitz.open(directory / "journal.pdf") as document:
        cover = "".join(document[index].get_text() for index in range(manifest["pageMap"]["timeline"] - 1))
        for field in ("title", "subtitle", "author", "scopeNote", "cutoff"):
            if re.sub(r"\s+", "", raw[field]) not in re.sub(r"\s+", "", cover):
                raise ValueError(f"Complete canonical cover field not retained: {field}")
        for index, page in enumerate(document):
            lines = [line.strip() for line in page.get_text().splitlines()
                     if line.strip() and not line.startswith("Development notebook |")
                     and line.strip() != str(index + 1)]
            if lines == ["Back to the timeline"]:
                raise ValueError(f"Orphaned navigation-only page: {index + 1}")
        for entry in raw["entries"]:
            value, day, tick, label = entry["when"], None, None, "Date and time unknown"
            if value is not None:
                if isinstance(value, str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
                    day = date.fromisoformat(value)
                    if day > cutoff[0].astimezone(zone).date():
                        raise ValueError("Frozen date-only entry exceeds cutoff.")
                    label = f"{day:%d %B %Y} - time unknown"
                else:
                    parsed = adapter.stamp(value, layout)
                    tick = parsed[2]
                    if tick > cutoff[2]:
                        raise ValueError("Frozen exact timestamp exceeds cutoff.")
                    day, label = adapter.label_stamp(parsed, zone)
            eid = entry["id"]
            expected.append((day or date.min, tick is not None, tick if tick is not None else -1, eid))
            labels[eid], ticks[eid] = label, tick
            first = manifest["pageMap"][eid] - 1
            if re.sub(r"\s+", "", label) not in re.sub(r"\s+", "", document[first].get_text()):
                raise ValueError(f"Exact timestamp label not retained on native entry page: {eid}")
    if [row[3] for row in sorted(expected, reverse=True)] != manifest["entryOrder"]:
        raise ValueError("Frozen newest-first order differs from exact timestamp order.")
    if labels != manifest["entryLabels"] or ticks != manifest["entryExactTicks"]:
        raise ValueError("Exact labels/ticks differ from the unmodified frozen manuscript.")
    sources = {row["id"]: row for row in raw["sources"]}
    if len(sources) != len(raw["sources"]) or len(set(manifest["entryOrder"])) != len(raw["entries"]):
        raise ValueError("Frozen source or scene IDs are not unique.")
    for row in manifest["sources"]:
        if row["declaredPath"] != sources[row["id"]]["path"]:
            raise ValueError("Frozen provenance path differs from the canonical declaration.")
    result = dict(native, localContract="valet-journal-local-v1",
                  exactNativeTimestampLabels=len(labels),
                  sevenFractionScenes=sum(bool(re.search(r"\.\d{7}(?:Z|[+-])", str(e["when"]))) for e in raw["entries"]),
                  limitedCapabilityRows=sum(c["state"] == "limited" for e in raw["entries"] for c in e["capabilities"]),
                  legacyLabelNoteRows=sum("label" in c for e in raw["entries"] for c in e["capabilities"]),
                  provenanceSources=len(sources), adapterSnapshot="hash-verified",
                  auditorSha256=AUDITOR_SHA256)
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("edition_dir", type=Path)
    args = parser.parse_args()
    try:
        result = audit(args.edition_dir)
        output = args.edition_dir.resolve() / "native-audit.json"
        if output.exists():
            previous = json.loads(output.read_text(encoding="utf-8"))
            if previous != result:
                raise ValueError("Existing native audit differs; retain it and investigate.")
        else:
            output.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
        print(json.dumps(result, indent=2))
    except (ValueError, OSError) as exc:
        parser.exit(1, f"Journal audit failed: {exc}\n")


if __name__ == "__main__":
    main()
