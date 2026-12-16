# The practical wardrobe edition

## Scope and evidence cutoff

On 16 December 2026 the owner explicitly selected research proposals 2-7:
the garment-photo board, actual-wear diary, daily assistant, inspiration
recreation, travel capsule and buy-or-skip companion. They required no additional
cost and autonomous execution without questions. The previously deployed
magazine remains the presentation; personal generated try-on is not introduced.

Local qualification completed at 19:14 IST: production build, fourteen unit
cases and nineteen disposable Edge browser cases passed. Publication is a
separate gate and is recorded below only after observation.

## Use the six tools

Open **Your tools** beneath the magazine cover.

| Tool | What to do | Important limit |
|---|---|---|
| Outfit board | Choose two owned garments, drag or arrow-key their positions, compare an alternative, name and save the board | Two photographed pieces, not fitted clothing on a person |
| Wear diary | Log a real past/today date, outfit, occasion, note, feedback and optional wearing photo; favourite, edit and compare entries | Empty until you record actual wears; no generated person represents you |
| Daily assistant | Select a date, style and expected weather; manage laundry, dated skips and permanent pairing exclusions; record wear or calendar plans | Weather is manual context with explicit protection/comfort warnings, not a forecast |
| Recreate a look | Optionally extract whole-image swatches locally; edit the two colours, cut and brief; inspect owned substitutes and named missing items | RGB distance and a documented keyword list, not semantic recognition or segmentation |
| Travel capsule | Set days, maximum pieces, top/trouser wear budgets, style and identical-outfit permission; save or calendar the result | Partial coverage stays partial after saving/reloading; no laundry cycle or climate inference |
| Buy or skip? | Compare a considered top/trousers by colour and cut, optionally with its local photo | Opposite-category partners are possibilities, not proven new looks; nothing becomes owned |

Use the private backup section to download records and personal image data.
Restoring requires a valid bounded file and explicit replacement confirmation.
Legacy Saved outfits and theme remain separate and are not overwritten.

## No new service fee, without imaginary local AI

There is no new account, subscription, paid API, remote inference, weather
service or photo upload endpoint. Existing generated magazine pictures are
reused. The environment probe did not find `nvidia-smi`, `torch` or `diffusers`;
it did not establish the absence of all GPUs or the impossibility of local
generation. No weights or packages were downloaded and no new credit-billed
image generation was invoked.

The reliable photographic route in this edition is the owner's actual garment
and wearing photos. They are never fabricated to populate an empty diary.
Local colour matching does not produce a new human picture. This is not a
personal lookbook, likeness, sizing prediction or physical garment simulation.

## Private storage and recovery

New records live in IndexedDB `valet-private-wardrobe`, store `private`, key
`wardrobe`. A single transaction commits metadata and recompressed photo data.
Revision comparison rejects a stale second tab instead of silently replacing
the first tab's changes. Legacy `valet-wardrobe-v1` preferences are unchanged;
their lightweight last-write behaviour is not upgraded by the new store.

Only JPEG/PNG/WebP input is accepted, at most 12 MiB and 32 megapixels.
Photos are re-encoded to JPEG, longest edge at most 1,200 pixels and at most
900,000 data-URL characters. Original metadata is not copied. Up to forty
photos, thirty boards, four hundred wear records, one hundred calendar dates,
one hundred dated skips and fifteen packing snapshots are supported. Browser
quota may be lower. Backups are bounded to 40 MiB and restored photos decode
before replacement. Remote image URLs and SVG backups are rejected.

Unreadable data is left untouched. Failed writes retain a visible unsaved draft
and backup route, never a successful-save notice. A conflict requires export
and reload, or deliberately confirmed backup replacement. There is no merge,
cross-device sync, encryption, server recovery or guarantee against cleared
browser data. GitHub Pages project paths on one hostname share an origin;
the database name is organization, not a security sandbox from other scripts
on that origin. Keep personal backups out of this public repository.

## Actual attempts and corrections

Strict TypeScript first exposed a guard-order error: narrowing a metadata
record to `Outfit` too early discarded its other properties. Checking metadata
before the outfit guard preserved proper types.

A unit case showed that an RGB threshold of 65 incorrectly called pale lilac
a white near-duplicate. The conservative same-cut threshold became 40; this is
still a heuristic, not perceptual science.

The first full browser run kept the eight magazine cases green but all nine
new flows found an empty tools region. The constructor had been inserted in
the saved-outfit removal branch rather than normal startup. Moving it to the
single startup sequence repaired the product defect; tests were not bypassed.

The next run passed eight new flows and caught a calendar form resetting its
date after a commit. Rendering now retains unsubmitted named form values and
already selected local files; intentional edit/preset/restore transitions reset
their own forms. Saving a partial packing result also now preserves its
original requested days and number of possible pairings, not a misleading
new target equal to the achieved count.

Two further browser cases verified stale-tab rejection and preservation of
unreadable private data. A real photo decode failure exposes a text fallback.
The photo/reload case observed no non-GET or external-origin HTTP request.
These are bounded implementation observations, not a formal privacy or
accessibility certification, and not owner visual acceptance.

The first hosted run, 49813278587 at source 939435e, passed eighteen browser
cases but the diary case reloaded immediately after clicking Update, before
the asynchronous private save was confirmed. The test now waits for the
specific post-transaction success message before reloading. A click completing
is not an IndexedDB commit; this is a synchronization correction, not removal
of the reload assertion or the hosted gate.

## Publication boundary

Corrected source `fcf502c2ae9092eec6bde7c860e4ae6b002fa189` passed the
complete hosted build, fourteen units and nineteen Chromium browser cases.
Pages run [49813800717](https://github.com/Zanark/Valet-de-chambre/actions/runs/49813800717)
deployed successfully at **2026-12-16T14:00:37Z**.

All nineteen cases then passed independently in disposable Edge contexts
against **https://zanark.github.io/Valet-de-chambre/**. Live HTML referenced
the qualified CSS/JavaScript chunks. Nineteen exact response-byte comparisons
matched both chunks, both self-hosted fonts and all fifteen editorial WebPs.
Personal test data used disposable browser storage, never the owner's profile.

The subsequent receipt/tracking commit does not change application assets.
Its own workflow outcome is verified separately rather than represented by
the earlier implementation run.

## Documentation review explicitly deferred

The owner subsequently requested documentation data now and document-page
validation in future. The living seven-chapter engineering manuscript and
ten-entry story manuscript are maintained; further document-page review stopped.
New render candidates remain ignored/private with their actual partial/native
review status. Previously reviewed public editions are preserved. No new fully
reviewed book/diary, owner visual acceptance or personal try-on is claimed.
