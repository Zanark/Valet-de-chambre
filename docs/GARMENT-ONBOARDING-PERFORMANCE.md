# Garment onboarding: measured performance

This is a measurement of one real onboarding, not a throughput promise.
The owner's21 December request concerns one smooth oversized tee:
40 ordered garment groups/45 exact variants, followed by a correction to
dusky blue. The owner explicitly reports that onboarding takes too long.
Failed work, the colour correction and release verification remain on the
original clock.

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
The owner supplies the dusky-blue correction at18:03:56.465+05:30;
that is a real scope correction, not an unexplained test failure.

At the cutoff, native records contain337 tool starts, including150 file
views,90 terminal invocations,41 patches and21 text searches;179 assistant
turns are recorded. These counts include this measurement work and four
context compactions. A tool invocation can succeed while the command it
launches exits unsuccessfully: these are not test-pass counts. Background
commands continue outside their initial request/response envelope.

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
