"""Strict Valet journal contract adapter; reuse the pinned local ReportLab layout."""

from __future__ import annotations

import argparse
from datetime import date, datetime, timezone
import hashlib
from io import BytesIO
import json
from pathlib import Path
import platform
import re
import shutil
import types


SUPPORT = Path(r"C:\devdesk\homedesk\skill-library\skills\development-journal\scripts\render_journal.py")
SUPPORT_SHA256 = "1f909ac46aa9c444a162bbd7c24dae1d1c5d4d58f51fd35739a3b7a233a82fcd"
STAMP = re.compile(
    r"(?P<base>\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?)"
    r"(?:\.(?P<fraction>\d{1,7}))?(?P<zone>Z|[+-]\d{2}:\d{2})\Z"
)
STATES = {"planned", "implemented", "verified", "accepted", "withdrawn", "limited"}
TEXT_SUFFIXES = {".md", ".txt", ".json", ".csv", ".todo", ".ts"}
RASTER_SUFFIXES = {".png", ".jpg", ".jpeg"}
BLOCKED = {".git", ".venv", "node_modules", "inbox", "social", "secrets", ".agent-context", ".local"}
TICKS_PER_SECOND = 10_000_000


def load_layout(path: Path = SUPPORT):
    content = path.read_bytes()
    if hashlib.sha256(content).hexdigest() != SUPPORT_SHA256:
        raise ValueError("Shared layout revision differs from the reviewed pin; review before updating.")
    module = types.ModuleType("valet_journal_layout")
    module.__file__ = str(path)
    exec(compile(content, str(path), "exec"), module.__dict__)
    return module


def stamp(value: object, layout) -> tuple[datetime, str, int, bool]:
    match = STAMP.fullmatch(value) if isinstance(value, str) else None
    if not match or (match["fraction"] and len(match["base"]) != 19):
        raise ValueError(f"Expected an offset-aware ISO timestamp with at most seven fractional digits: {value!r}")
    if match["zone"] != "Z":
        layout.offset(match["zone"])
    base = datetime.fromisoformat(match["base"] + match["zone"].replace("Z", "+00:00"))
    fraction = match["fraction"] or ""
    # Keep sub-microsecond precision as integer 100 ns ticks, never float/datetime truncation.
    utc = base.astimezone(timezone.utc)
    seconds = (utc.toordinal() - 1) * 86400 + utc.hour * 3600 + utc.minute * 60 + utc.second
    ticks = seconds * TICKS_PER_SECOND + int(fraction.ljust(7, "0") or "0")
    return base, fraction, ticks, len(match["base"]) == 19


def label_stamp(parsed: tuple, zone) -> tuple[date, str]:
    base, fraction, _ticks, has_seconds = parsed
    local = base.astimezone(zone)
    label = local.isoformat(sep=" ", timespec="seconds" if has_seconds else "minutes")
    if fraction:
        label = label[:-6] + "." + fraction + label[-6:]
    return local.date(), label


def source_file(root: Path, value: object, layout) -> Path:
    name = layout.text(value, "source.path")
    relative = Path(name.replace("\\", "/"))
    if "://" in name or relative.is_absolute() or re.match(r"^[A-Za-z]:", name) or ".." in relative.parts:
        raise ValueError("Sources must be explicit relative local files without traversal.")
    path = (root / relative).resolve(strict=True)
    if not path.is_relative_to(root) or not path.is_file():
        raise ValueError("Source escapes source-root or is not a regular file.")
    for candidate in (relative, path.relative_to(root)):
        if any(part.lower() in BLOCKED or part.lower().startswith(".env") for part in candidate.parts):
            raise ValueError("Private state, credentials and repository internals are excluded.")
    if path.suffix.lower() not in TEXT_SUFFIXES | RASTER_SUFFIXES:
        raise ValueError("Source type is not in the explicit text/raster allowlist.")
    if path.suffix.lower() == ".todo" and relative.parts[0] != "TODO":
        raise ValueError("TODO provenance must be a selected file under TODO.")
    if path.suffix.lower() == ".ts" and relative.parts[0] not in {"src", "tests"}:
        raise ValueError("TypeScript provenance must be a selected file under src or tests.")
    return path


def validate(raw: dict, root: Path, layout) -> tuple[dict, list[dict], dict]:
    layout.keys(raw, {"schemaVersion", "title", "subtitle", "author", "edition", "audience",
                     "displayOffset", "cutoff", "scopeNote", "sources", "coverage", "entries"}, set(), "manuscript")
    if type(raw["schemaVersion"]) is not int or raw["schemaVersion"] != 1:
        raise ValueError("Only manuscript schemaVersion 1 is supported.")
    for field in ("title", "subtitle", "author", "scopeNote"):
        layout.text(raw[field], field)
    layout.identifier(raw["edition"])
    if raw["audience"] not in {"private-local", "fictional-demo"}:
        raise ValueError("Audience must be private-local or fictional-demo.")
    zone = layout.offset(raw["displayOffset"])
    cutoff = stamp(raw["cutoff"], layout)
    sources = {}
    for source in layout.array(raw["sources"], "sources"):
        layout.keys(source, {"id", "path", "description"}, set(), "source")
        sid = layout.identifier(source["id"])
        if sid in sources:
            raise ValueError(f"Duplicate source ID: {sid}")
        layout.text(source["description"], "source.description")
        path = source_file(root, source["path"], layout)
        data = path.read_bytes()
        if path.suffix.lower() in TEXT_SUFFIXES:
            data.decode("utf-8-sig")
        sources[sid] = (path, data)
    entries, seen, referenced = [], set(), set()
    for entry in layout.array(raw["entries"], "entries"):
        layout.keys(entry, {"id", "when", "heading", "paragraphs", "evidence", "capabilities"},
                    {"images"}, "entry")
        eid = layout.identifier(entry["id"])
        if eid in seen:
            raise ValueError(f"Duplicate entry ID: {eid}")
        seen.add(eid)
        layout.text(entry["heading"], "entry.heading")
        for paragraph in layout.array(entry["paragraphs"], "paragraphs"):
            layout.text(paragraph, "paragraph")
        when, day, ticks, label = entry["when"], None, None, "Date and time unknown"
        if when is not None:
            if isinstance(when, str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", when):
                day = date.fromisoformat(when)
                if day > cutoff[0].astimezone(zone).date():
                    raise ValueError("Date-only entry is after the declared cutoff.")
                label = f"{day:%d %B %Y} - time unknown"
            else:
                parsed = stamp(when, layout)
                ticks = parsed[2]
                if ticks > cutoff[2]:
                    raise ValueError("Entry timestamp is after the declared cutoff.")
                day, label = label_stamp(parsed, zone)
        for evidence in layout.array(entry["evidence"], "evidence"):
            layout.keys(evidence, {"sourceId", "locator"}, set(), "evidence")
            if evidence["sourceId"] not in sources:
                raise ValueError(f"Unknown evidence source: {evidence['sourceId']}")
            layout.text(evidence["locator"], "evidence.locator")
            referenced.add(evidence["sourceId"])
        for capability in layout.array(entry["capabilities"], "capabilities", nonempty=False):
            fields = {"state", "label", "note"} if isinstance(capability, dict) and "label" in capability else {"state", "text"}
            layout.keys(capability, fields, set(), "capability")
            if capability["state"] not in STATES:
                raise ValueError("Unknown capability evidence state.")
            for field in fields - {"state"}:
                layout.text(capability[field], f"capability.{field}")
        for image in layout.array(entry.get("images", []), "images", nonempty=False):
            layout.keys(image, {"sourceId", "caption", "alt"}, set(), "image")
            if image["sourceId"] not in sources or sources[image["sourceId"]][0].suffix.lower() not in RASTER_SUFFIXES:
                raise ValueError("Images must reference an allowlisted local raster source.")
            layout.text(image["caption"], "image.caption")
            layout.text(image["alt"], "image.alt")
            referenced.add(image["sourceId"])
        entries.append(dict(entry, label=label, day=day, exactTicks=ticks))
    entries.sort(key=lambda e: (e["day"] or date.min, e["exactTicks"] is not None,
                                e["exactTicks"] if e["exactTicks"] is not None else -1, e["id"]), reverse=True)
    by_id, covered = {e["id"]: e for e in entries}, set()
    for row in layout.array(raw["coverage"], "coverage"):
        layout.keys(row, {"sourceId", "locator", "entryIds", "note"}, set(), "coverage")
        if row["sourceId"] not in sources:
            raise ValueError("Coverage references an unknown source.")
        layout.text(row["locator"], "coverage.locator")
        layout.text(row["note"], "coverage.note")
        for eid in layout.array(row["entryIds"], "coverage.entryIds", nonempty=False):
            if eid not in by_id:
                raise ValueError("Coverage references an unknown entry.")
            if not any(item["sourceId"] == row["sourceId"] for item in by_id[eid]["evidence"]):
                raise ValueError("Coverage inclusion is missing matching entry evidence.")
        covered.add(row["sourceId"])
    omitted = {row["sourceId"] for row in raw["coverage"] if not row["entryIds"]}
    if covered != sources.keys() or referenced | omitted != sources.keys():
        raise ValueError("Every source needs explicit included or omitted coverage.")
    return raw, entries, sources


def render_pdf(raw: dict, entries: list[dict], sources: dict, target: Path, layout) -> dict:
    """Retain the pinned notebook layout, using its small style for the long cover scope."""
    layout.fonts()
    visible = [raw[key] for key in ("title", "subtitle", "author", "scopeNote")]
    for entry in entries:
        visible += [entry["heading"], entry["label"], *entry["paragraphs"]]
        visible += [image["caption"] for image in entry.get("images", [])]
    layout.check_glyphs(visible)
    body = layout.ParagraphStyle("DiaryBody", fontName="Diary", fontSize=10.4, leading=16.5,
                                 textColor=layout.INK, spaceAfter=11, splitLongWords=True,
                                 allowWidows=0, allowOrphans=0, alignment=layout.TA_LEFT)
    small = layout.ParagraphStyle("DiarySmall", parent=body, fontSize=8, leading=12, spaceAfter=8)
    heading = layout.ParagraphStyle("DiaryHeading", parent=body, fontName="DiaryBold",
                                    fontSize=21, leading=27, spaceAfter=17, keepWithNext=True)
    title = layout.ParagraphStyle("DiaryTitle", parent=heading, fontSize=29, leading=36)
    rubric = layout.ParagraphStyle("DiaryRubric", parent=small, fontName="DiaryBold",
                                   textColor=layout.colors.HexColor("#68614d"), spaceAfter=10, keepWithNext=True)
    pages = {}
    p = lambda value, style=body: layout.Paragraph(layout.escaped(value), style)
    story = [
        layout.Spacer(1, 42), p("THE DEVELOPMENT NOTEBOOK", rubric),
        p(raw["title"], title), p(raw["subtitle"]), layout.Spacer(1, 15),
        p(f"Written by {raw['author']}", small),
        p(f"Edition {raw['edition']} | {raw['audience']}", small),
        p(f"Evidence cutoff: {raw['cutoff']}", small),
        layout.Spacer(1, 17), p(raw["scopeNote"], small),
        p("Start with the latest day. Follow the timeline whenever you want to go back.", small),
        layout.PageBreak(), layout.Destination("timeline", pages), p("A timeline, not an index", heading),
        p(f"Newest days first. Times use UTC{raw['displayOffset']}. "
          "Time-unknown entries follow timed entries on the same day as an unordered group; "
          "undated entries come last. Equal timestamps do not imply a known sequence.", small),
    ]
    for entry in entries:
        story.append(layout.Paragraph(
            f'<a href="#{entry["id"]}" color="#205c4e"><b>{layout.escaped(entry["label"])}</b>'
            f'<br/>{layout.escaped(entry["heading"])}</a>', body))
    for entry in entries:
        story += [layout.PageBreak(), layout.Destination(entry["id"], pages),
                  p(entry["label"], rubric), p(entry["heading"], heading)]
        tail = [p(entry["paragraphs"][-1])]
        story += [p(value) for value in entry["paragraphs"][:-1]]
        if entry.get("images"):
            story += tail
            tail = []
        for image in entry.get("images", []):
            picture = layout.Image(BytesIO(sources[image["sourceId"]][1]))
            factor = min((layout.PAGE_WIDTH - 2 * layout.MARGIN) / picture.imageWidth,
                         240 / picture.imageHeight, 1)
            picture.drawWidth, picture.drawHeight = picture.imageWidth * factor, picture.imageHeight * factor
            if tail:
                story += tail
            tail = [layout.KeepTogether([picture, layout.Spacer(1, 6), p(image["caption"], small)])]
        tail += [layout.Spacer(1, 10), layout.Paragraph(
            '<a href="#timeline" color="#205c4e">Back to the timeline</a>', small)]
        story.append(layout.KeepTogether(tail))

    def page(canvas, doc):
        canvas.saveState()
        canvas.setFillColor(layout.colors.HexColor("#fbf8ef"))
        canvas.rect(0, 0, layout.PAGE_WIDTH, layout.PAGE_HEIGHT, stroke=0, fill=1)
        canvas.setStrokeColor(layout.colors.HexColor("#c6d3c5"))
        canvas.line(layout.MARGIN, 34, layout.PAGE_WIDTH - layout.MARGIN, 34)
        canvas.setFont("Diary", 7)
        canvas.setFillColor(layout.INK)
        canvas.drawString(layout.MARGIN, 23, f"Development notebook | {raw['edition']}")
        canvas.drawRightString(layout.PAGE_WIDTH - layout.MARGIN, 23, str(doc.page))
        canvas.restoreState()

    doc = layout.SimpleDocTemplate(str(target), pagesize=layout.A5, leftMargin=layout.MARGIN,
                                    rightMargin=layout.MARGIN, topMargin=42, bottomMargin=48,
                                    title=raw["title"], author=raw["author"],
                                    subject=f"Development diary - {raw['audience']}", pageCompression=1)
    doc.build(story, onFirstPage=page, onLaterPages=page)
    return pages


def build(manuscript: Path, source_root: Path, edition_dir: Path, layout_path: Path = SUPPORT) -> dict:
    layout = load_layout(layout_path)
    root = source_root.resolve(strict=True)
    content = manuscript.resolve(strict=True).read_bytes()
    raw, entries, sources = validate(json.loads(content), root, layout)
    output = edition_dir.absolute()
    if output.exists():
        raise FileExistsError(f"Edition already exists; choose a new directory: {output}")
    output.mkdir(parents=True, exist_ok=False)
    layout.write_json(output / "review.json", {"state": "incomplete", "humanAcceptance": None, "published": False})
    (output / "manuscript.json").write_bytes(content)
    (output / "sources").mkdir()
    receipts = []
    for sid, (path, data) in sources.items():
        name = f"sources/{sid}{path.suffix.lower()}"
        (output / name).write_bytes(data)
        receipts.append({"id": sid, "declaredPath": next(s["path"] for s in raw["sources"] if s["id"] == sid),
                         "frozenPath": name, "sha256": layout.sha256(data), "bytes": len(data)})
    shutil.copyfile(layout_path, output / "renderer.py")
    shutil.copyfile(Path(__file__), output / "adapter.py")
    pages = render_pdf(raw, entries, sources, output / "journal.pdf", layout)
    (output / "journal.txt").write_text(layout.plain_text(raw, entries), encoding="utf-8")
    manifest = {
        "schemaVersion": 1, "edition": raw["edition"], "audience": raw["audience"],
        "createdAt": datetime.now(timezone.utc).isoformat(), "cutoff": raw["cutoff"],
        "manuscriptSha256": layout.sha256(content), "rendererSha256": SUPPORT_SHA256,
        "adapterSha256": layout.sha256(Path(__file__).read_bytes()), "reportlabVersion": layout.reportlab.Version,
        "pythonVersion": platform.python_version(), "sources": receipts,
        "layoutChange": "Pinned notebook layout; complete cover scope uses existing8pt/12pt style; return link stays with the last paragraph or figure to avoid navigation-only pages.",
        "entryOrder": [e["id"] for e in entries], "pageMap": pages,
        "entryLabels": {e["id"]: e["label"] for e in entries},
        "entryExactTicks": {e["id"]: e["exactTicks"] for e in entries},
        "pdfSha256": layout.sha256((output / "journal.pdf").read_bytes()), "coverage": raw["coverage"],
        "validationContract": {
            "id": "valet-journal-local-v1", "timestampFractionDigits": "1..7; exact integer100ns ordering",
            "extraPlaintextProvenance": [".todo under TODO", ".ts under src/tests"],
            "capabilityStates": sorted(STATES),
            "limited": "An explicit restriction or unknown; not an assertion of implementation, verification or acceptance.",
            "capabilityShapes": ["state/text", "legacy state/label/note; every field retained and validated"],
            "canonicalInput": "Exact original bytes frozen without state, timestamp or source-path normalization.",
        },
        "limitations": [
            "Coverage is authored evidence selection, not exhaustive history or semantic truth.",
            "No PDF/UA, screen-reader conformance, human acceptance or publication is established.",
            "Immutable by no-overwrite convention, not OS permissions.",
            "Frozen provenance can be private; do not distribute the whole edition.",
        ],
    }
    fonts = Path(layout.reportlab.__file__).parent / "fonts"
    manifest["fontSha256"] = {name: layout.sha256((fonts / name).read_bytes())
                             for name in ("Vera.ttf", "VeraBd.ttf", "VeraIt.ttf", "VeraBI.ttf")}
    layout.write_json(output / "manifest.json", manifest)
    layout.write_json(output / "review.json", {
        "state": "rendered-unreviewed", "pdfSha256": manifest["pdfSha256"],
        "semanticReview": "not-recorded", "visualReview": "not-recorded",
        "humanAcceptance": None, "published": False,
    })
    return {"editionDirectory": str(output.resolve()), "pdfSha256": manifest["pdfSha256"],
            "entries": len(entries), "state": "rendered-unreviewed"}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manuscript", type=Path, required=True)
    parser.add_argument("--source-root", type=Path, required=True)
    parser.add_argument("--edition-dir", type=Path, required=True)
    parser.add_argument("--layout", type=Path, default=SUPPORT)
    args = parser.parse_args()
    try:
        print(json.dumps(build(args.manuscript, args.source_root, args.edition_dir, args.layout), indent=2))
    except (ValueError, OSError) as exc:
        parser.exit(1, f"Journal build failed: {exc}\n")


if __name__ == "__main__":
    main()
