# Garment onboarding: measured performance

This is a measurement of one real onboarding, not a throughput promise.
The owner's21 December request concerns one smooth oversized tee:
40 ordered garment groups/45 exact variants, followed by a correction to
dusky blue. The owner explicitly reports that onboarding takes too long.
Failed work, the colour correction and release verification remain on the
original clock.

## Latest checkpoint: two hours, still blocked

At **2026-12-21T19:07:50.207139+05:30**, the original request has taken
**7229.674s =2h00m29.674s**, without verified delivery. The four complete/
superseded qualification intervals do not overlap and account for
**4460.573s =74m20.573s**, approximately61.7% of that elapsed time.
The remainder includes implementation, review, tool round trips, corrections,
documentation, measurement and publication; it is not a measured CPU or
phase-by-phase allocation.

The final complete attempt is **172/175 in1177.258s**. Both native wallpaper
captures lack sufficient admissible close pairs (71 dark/62 light, against
the unchanged requirement of more than80), and the same pre-context Edge
closure recurs. The exact export/context pair passes separately in15.008s.
A bounded per-spec browser-isolation experiment then passes3/4 in97.210s:
both optical cases pass, but the context failure remains. That unsuccessful
configuration change is **removed**, not shipped as a fix.

No further full run is started without a meaningful new diagnostic or
changed condition. No successful fragments are stitched together, threshold
reduced or deployment performed. The corrected application and performance
skill are pushed; the public site remains on the previous qualified release.
Canonical skill-library `c2cf616` is independently fetched and its four
support blobs match website skill source `ec0b41d`.

The latest measurement contains **417 tool starts/226 assistant turns**.
This confirms substantial orchestration overhead in addition to expensive
qualification; it does not establish an exact causal split or a speedup.
The preserved initial snapshot below makes the intervening cost visible.

## Initial measurement: still not delivered

Original request: **2026-12-21T17:07:20.533+05:30**.
Measurement cutoff: **2026-12-21T18:34:33.635245+05:30**.
Elapsed: **5233.102 seconds =87m13.102s**, with final browser qualification
and actual-address deployment verification still pending. This is a lower
bound, not the completed onboarding duration.

| Observed work | Actual duration/result | Evidence |
|---|---|---|
| First complete175-case browser invocation | 1217.050s;170 pass/five stale-count failures | Playwright JSON `stats`; one worker, no skipped/flaky cases |
| Focused corrections to those five assertions | 56.054s;5/5 pass | Separate Playwright JSON, not stitched into a full pass |
| Superseded full invocation | 780.529s launch-to-stop request | Native UTC timestamps12:21:18.882Z to12:34:19.411Z |
| Corrected focused browser collection failure | .269s;two root collection errors | Missing JSON import attribute, subsequently fixed |
| Corrected desktop/mobile onboarding cases | 24.534s;2/2 pass | Actual muted-pixel and revisioned-export cases |
| Product image-generation invocation | 19.698s request-to-response | Native tool timestamps; not the entire imagery phase |
| Completed tool-call envelope union | 1854.635s | Merged overlapping request/response intervals; not CPU time |

The superseded invocation's actual UTC endpoints are
**2026-12-21T12:21:18.882Z** and **12:34:19.411Z**:
17:51:18.882 to18:04:19.411 in Asia/Kolkata. Its780.529s
includes launch overhead and is not a completed Playwright runtime.
The owner supplies the dusky-blue correction at18:03:56.465+05:30.
This is feedback correcting the palette/review presentation, not another
garment or an unexplained failure of that browser test.

At the cutoff, native records contain337 tool starts, including150 file
views,90 terminal invocations,41 patches and21 text searches;179 assistant
turns are recorded. These counts include this measurement work and four
context compactions. A tool invocation can succeed while the command it
launches exits unsuccessfully: these are not test-pass counts. Background
commands continue outside their initial request/response envelope.

## Follow-up: a browser-context failure is still elapsed time

The corrected complete invocation finishes174/175 in1285.736s
(21m25.736s). The remaining missing-assets/blocked-storage case fails before
creating its browser context because Edge has closed; no application
assertion or proved browser-internal cause is supplied. The unchanged exact
case then passes in5.556s. An initial Windows-path regular-expression
selector finds no tests and is retained as a failed helper invocation,
not counted as a pass. A fresh complete run uses unchanged application and
test inputs. All of this remains on the original clock.

The corrected source's original hosted run50804323275 independently fails
its unchanged native-capture gate:250 dark/247 light frames supply zero
admissible close pairs. Its full suite and deployment skip. Those failed
hosted checks cannot be relabelled by a separate local/manual release.

## Diagnosis and prevention

The evidence does **not** support image generation or an assumed image-view
quota as the main explanation. The first full run alone costs20m17s; five
inventory-count assertions are discovered only at its end. Another13m of
complete qualification is then superseded. The current final invocation is
additional, still running time. Numerous small file/tool round trips also
consume substantial latency. These intervals overlap; adding them would
misrepresent the owner's elapsed wait.

The skill now requires timing from the original request, preserved failed
and superseded runs, focused inventory-sensitive assertions before the long
suite, actual rendered-colour/material review before that freeze, batched
known reads/coverage joins, and independent documentation/library work while
one stable full qualification runs. It must not repeat an unchanged passing
suite or launch competing heavy captures without a concrete reason.

Those are process corrections, **not an already measured speedup**. Another
comparable completed sample is needed to quantify improvement. No CPU,
monetary cost or general garments-per-hour estimate is inferred. Required
visual, private-data, browser and release gates are not reduced.

## Reproducible private evidence

The ignored item receipt directory contains `skill-performance.json` and
`record-skill-performance.py`. The extractor joins only native timestamps,
event/call identities and fixed request labels, then reads actual Playwright
statistics. It does not publish transcript bodies, tool arguments, original
photos, credentials or context stores. Its cutoff is explicit; rerunning it
updates the measured snapshot, not an earlier report's result. The ordinary
[onboarding guide](GARMENT-ONBOARDING.md) owns the implementation history;
this ledger owns timing and its limitations.
