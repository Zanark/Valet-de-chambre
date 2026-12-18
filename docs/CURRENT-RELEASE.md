# Current README and monitored release

The18 December request explicitly resumes application/release qualification:
push the changes, refresh the README images, deploy and monitor the website.
Earlier source milestones' paused checks remain historical evidence, not proof
that those changes deployed. Frozen book/journal PDF editions remain separate.

## What the README now shows

All five image-only magazine pages are refreshed, using seven actual UI
captures from the production preview: desktop entrance, light Collection,
dark Styles, expanded half-sleeve choices, an exact pending deep-charcoal
combination, browser-local tools and a390-pixel phone layout.
The captures use new empty disposable Edge contexts, never the owner's browser,
photographs, ratings or diary. Only explicitly scripted garment choices appear.

The root remains a five-image showcase. Its selectable-text companion is
[the project guide](PROJECT-GUIDE.md). The maintainable layout is
`docs/readme/magazine.html`; `scripts/render-readme.mjs --capture` captures
only the isolated production preview on127.0.0.1:4179 and renders the pages.
Subsequent rendering can reuse the reviewed screenshots without recapturing.
No new generated clothing, models or fabricated UI are needed.

`docs/readme/captures.json` identifies the actual browser, viewport, scripted
state, source-commit/dirty-source boundary and production asset hashes.
`docs/readme/manifest.json` binds the layout/fonts/screenshot inputs to each
900x1350 output. Neither manifest proves visual acceptance or publication.
The renderer checks decoded images, actual fonts, text bounds, nonoverlapping
sections, the image-only README contract and approved destinations.

## Why the first pushes did not deploy

The latest hosted run50186627089 stopped at build/domain checks. Several older
fixtures still expected two or four bottoms, eight white half-sleeve identities
or an impossible capsule count of25. Fifteen owned garments now include five
bottoms; ten white half-sleeve identities are valid, and25 is no longer an
out-of-range capsule count. The corrected tests retain exact inventory and
invalid-data assertions instead of changing runtime rules to fit stale fixtures.

A separate hosted failure was real byte provenance, not a different garment
crop. Windows had hashed the1050 CRLF line endings of
`editorial-panel-layouts.json`, producing
`77524101136a7d5a26320bba72a07969f03365d3dab0bcda11fad8d087c1430a`.
Git had stored LF bytes instead, producing Linux's
`e122947af29dca96b7ad24372bf1d00503c4af2b5f84499df929172d9a9e3ca8`.
Those files are equal after CRLF-to-LF normalization, but raw-byte hashes must
not pretend they are equal. A targeted `.gitattributes -text` rule preserves
the exact originally hashed source bytes. The staged blob was independently
hashed back to the existing receipt. Rectangles, image outputs and historical
receipt hashes are not rewritten or accepted through a relaxed check.

The newly authored README layout has a separate, explicit LF text policy.
Its final render manifest is generated after that normalization, and staged
Git inputs/outputs are checked against the manifest before committing.
The final render changed two WebP outputs; those two pages received a renewed
targeted contact review, while three byte-identical pages retain their earlier
review. A repeated browser render is not guaranteed byte-identical. This is a
new README source/render, not a rewrite of the historical framing receipt.

Explicit JSON import attributes also let browser-test fixtures import the
same catalogue modules in Node ESM; Vite's browser bundling alone had hidden
that loader boundary. Browser assertions must distinguish clean gallery
photographs from independently hashed lettered covers, current owned versus
pending identities, and native keyboard disclosures from guessed ARIA roles.

## Qualification and delivery

The browser failures were not all outdated expectations. The entrance's
absolutely positioned blurred overscan enlarged its scroll dimensions despite
the visible clipping; fixing the decorative layer to the viewport preserves
the liked blur without phantom scrolling. A short-phone studio needs room for
its selected-piece rail and separate assessment bar. The existing main
workspace owns any required short-window scrolling; the page and child panels
do not silently clip those controls. Short landscape gives the three-part
assessment bar a readable minimum width instead of squeezing its caption into
one-character lines.

The empty Saved screen now takes its intrinsic height inside that same short-
window scroll host. The masthead fits the 320-pixel navigation allocation.
Tool pagination includes content's actual scroll overflow when checking a
unit: a heading's glyphs can extend beyond its line box even when that box
appears to fit. The original bounds, keyboard and photo/control separation
assertions remain; no skips, retries or permissive geometry tolerance were
added.

Production build, all 59 domain cases and the complete 83-case isolated Edge
browser run pass after targeted repairs. Fresh README production captures were
captured at the 05:56 checkpoint. The final source-normalized render contains
five pages, 523,866 bytes total. The five-page contact and subsequent two-page
targeted contact were inspected at 600x900 pixels per page, including the
improved expanded-variants capture. This is bounded layout/content inspection,
not native-resolution review of every UI pixel or owner appearance acceptance.
The exact new hosted run and independent public checks remain pending.
