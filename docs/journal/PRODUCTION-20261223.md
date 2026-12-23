# Journal production checkpoint — 23 December 2026

## Resolved through a bounded repo-local contract

The original failures below remain historical. A strict
[local adapter](render-local.py) now preserves the actual canonical formats
without changing shared skills: selected `.todo`/`.ts` plaintext provenance,
exact one-to-seven fractional ISO timestamps and explicit `limited` state.
The full input also revealed four legacy `state`/`label`/`note` capability
records; these have their own exact validated shape, not silent conversion.

The new immutable private `v153-local-contract-3` edition renders443 pages.
All173 scenes/133 sources/161 coverage rows remain intact. Native checks and
representative actual raster review pass within the precise scope recorded
in [the new edition receipt](REVIEW-20261223.md). No source timestamp, state,
description, historical cutoff or canonical manuscript byte was normalized.
New publication remains the parent's separate task.

### Run the existing environment directly

```powershell
$env:PYTHONDONTWRITEBYTECODE='1'
.local\journal-venv\Scripts\python.exe tests\test_journal_renderer.py
.local\journal-venv\Scripts\python.exe docs\journal\render-local.py --manuscript docs\journal\manuscript.json --source-root . --edition-dir .local\journal-editions\CHOOSE-A-NEW-EDITION
.local\journal-venv\Scripts\python.exe docs\journal\audit-local.py .local\journal-editions\CHOOSE-A-NEW-EDITION
```

Choose a new directory; production refuses existing editions. The adapter pins
the shared renderer revision before using its local ReportLab primitives and
bundled fonts. `--layout` may point to the exact frozen `renderer.py` snapshot;
a different support hash stops production. The auditor likewise pins its
unchanged shared native audit and verifies the frozen adapter. Missing support
or dependencies are visible failures; no download or installation is automatic.
The10-case regression suite belongs under `tests`, not the documentation tree.
No root npm hook or application-image restoration is required.

## Original blocked attempts

Canonical source: `C:\devdesk\homedesk\Valet-de-chambre\docs\journal\manuscript.json`

Latest maintained edition ID: `v153-the-showcase-catches-up`.
There are173 unique scenes,133 unique selected sources and161 coverage rows.
All earlier sources, coverage and scenes remain, including the authorized
Kakashi history. The two new scenes distinguish the owner's publication request
from the actual local README render; final publication stays pending.

## Actual attempts

The existing isolated `.local\journal-venv` has ReportLab5.1.2 and
PyMuPDF1.28.0. The installed skill checkout's unchanged `render_journal.py` was
invoked directly with the canonical manuscript and repository source root,
targeting new private `v152-publication-pending` and
`v153-publication-pending` directories under `.local\journal-editions`.
Both attempts stop during validation:

> Journal build failed: Source type is not in the explicit text/raster allowlist.

No new `journal.pdf`, reviewed edition or completed native journal audit is
claimed. Earlier PDFs remain untouched.

## Confirmed compatibility blockers

1. Existing selected sources include `.todo` and `.ts`, whereas this shared
   renderer accepts only `.md`, `.txt`, `.json`, `.csv` and its raster types.
2. Forty-eight existing scene timestamps carry seven fractional digits. The
   current parser accepts at most six; direct validation of
   `2026-12-23T09:13:21.7408301+05:30` fails. These are actual checkpoints:
   truncating/rounding them or inventing replacement instants is not a fix.
3. Thirty-eight existing capability rows use `limited`, outside the renderer's
   five evidence-stage values. A limitation is not automatically an implemented,
   verified or withdrawn capability; bulk relabelling would misstate history.

At those attempts these were source/renderer contract mismatches, not missing dependencies.
No packages were installed, shared skill code changed, validation bypassed,
history omitted or source precision discarded. A future repo-local compatible
production path must retain exact fractional ordering/display, explicitly bind
the selected plaintext source formats and preserve limitation semantics while
retaining all structural/path/privacy/coverage checks. The later local contract and regression qualification above now supply that
resolution; the original failure is not relabelled as a successful render.

## Checks completed without rendering

JSON parses; scene/source IDs are unique; every coverage inclusion names an
existing scene with matching source evidence. All133 sources and161 coverage
rows are retained. The successful private technical-book candidate has its
separate exact-byte receipt in `docs\book\REVIEW-20261223.md`; it is not a
substitute journal edition.
