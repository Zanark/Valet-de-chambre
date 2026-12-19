# Your taste, not another AI verdict

## Request and boundary

At 15:33:46.412 +05:30 on 17 December 2026 the owner asked for an option to
score recommendations because some combinations were not to their taste.
The chosen implementation is a personal **1-5** scale: Strong dislike,
Not for me, Okay, Like it and Love it. The owner did not prescribe that scale.
There is no default: unrated is different from three points.

Open **Your rating / Rate outfit** beside an outfit. Select a value and save;
reopen to edit or remove it. Escape/Close discards an unsaved selection.
Current, random, saved and practical-tool combinations expose the same personal
record. Combine's existing selection buttons contain a noninteractive summary,
not invalid nested buttons; select a card and rate it on the outfit desk.

The personal number is separate from the Copilot 100-point assessment and its
five components. Neither score is an objective attractiveness measurement.
The original implementation did not use personal scores in recommendations.
The 18 December explicit follow-up now excludes 1–2-star owned looks from
**Today's Pick**, keeps unrated/3–5 eligible and adds best-effort three-day
variety. See [the current policy](TODAYS-PICK.md); authored changes are not
newly executed qualification. The19 December two-input correction additionally
uses likes to order automatic tools and stylist suggestions, without changing
authored scores/ranks or saved looks. Manual diary, laundry and questionnaire
workflows are retired; legacy data remains in private backups. See
[automatic tools](AUTOMATIC-WARDROBE.md) for the current model and qualification.
Unknown half-sleeve garments and colours stay unknown, even when a reference
receives five personal points.

## Identity, storage and recovery

`life.ts` stores a bounded `ratings` object in the existing version-one private
snapshot, mapping `outfitKey` to an integer from one through five. Supported
identities can be rated; the comprehensive export enumerates the current set.
A picture is not a suitable preference key:
the unknown-colour layer and historical charcoal study can share one image
while remaining different recorded combinations. Editing/removing one leaves
the other alone. No garment, saved-outfit or wear-history identity changes.

`WardrobeTools.rate` clones the current private state, validates the requested
rating and reuses the same `run`/`commit`/`writeLife` path as the existing tools.
Success is reported only after IndexedDB's transaction completes. A stale
revision cannot overwrite another tab's committed snapshot. Unavailable,
corrupt or quota-limited storage retains an explicitly unsaved visit rather
than replacing unreadable data or claiming persistence. The dialog stays open
with the warning, and affected personal badges say **Not saved**.

There is no account, upload, inference request or cross-device sync. These
ratings share the browser/origin/profile lifetime of the existing private tools.
Clearing browser data can remove them. **Your tools / Backup & restore**
includes ratings alongside the other private records and optional personal
photos; keep the exported file private. The separate Saved outfits export does
not include private tools or ratings.

The optional field is normalized to an empty object only when absent in an
older valid snapshot. Malformed supplied fields, unsupported keys and
noninteger/out-of-range scores are rejected before restore replacement.
Restoring an older backup deliberately restores an unrated wardrobe; the UI
states that restoration replaces ratings too. Reads do not rewrite the database.
The existing origin-sharing and unencrypted-backup limits still apply.

## Interaction and actual correction

Native labelled radios provide keyboard selection without a dropdown or custom
arrow-key emulation. No choice is preselected, save requires a choice, and a
native modal returns focus to the same outfit control after its rendered node
is replaced. The dialog scrolls internally on short screens without widening
the page. Existing reduced-motion behavior and light/dark styling remain.

The first focused browser command used a Windows pathname where Playwright
expects a filename regular expression, so it selected no tests. The corrected
`personal-ratings` filter ran all six cases successfully.

The first complete browser run passed 42 of 44. One actual layout regression
came from the old `.outfit-caption button` rule: full width plus a top margin
stacked the new control and shrank the 320x568 model area to 56px. The score-pair
component now explicitly owns its buttons' width/margin rather than weakening
the greater-than-100px preview assertion or hiding garment descriptions.
A separate disposable Edge context closed before page creation with a
named-pipe access error. Its cause is not established by that log.

Build and all 30 unit cases passed before that layout correction. Six focused
personal-rating browser cases passed, covering CRUD/reload, AI independence,
shared-image identity, private backup validation/old compatibility, unavailable
and quota storage, stale-tab conflicts and responsive keyboard/modal geometry.
After the scoped width/margin correction, `npm run build`, all **30 unit
cases** and all **44 local Edge cases** pass together in one uninterrupted
final run. The strengthened personal-dialog case also waits for private
loading and requires the smallest preview to remain above 100px.
Exact-source public delivery remains pending.
The source-only journal validator separately rejected an unsupported `pending`
capability label; its supported `planned` state preserves that uncertainty.
No new generated imagery, image inspection, owner appearance approval or renewed
book/journal PDF review is claimed; the earlier reviewed editions are preserved.

Live destination: https://zanark.github.io/Valet-de-chambre/

## Exact-source public qualification

The pending local checkpoint above was followed by source
`ffabb0e6ef1eeec61080f3ea40e29aebe512b3f8`, successful hosted build and
Pages deployment [50031877503](https://github.com/Zanark/Valet-de-chambre/actions/runs/50031877503).
All **44 independent public Edge cases** pass together, including all six
personal-rating cases, the existing private workflows and all 160 preview
decodes. Disposable browser contexts do not read or modify the owner's data.

The actual successful Linux Pages archive contains 300 files, SHA256
`12681777a68c5631b11fb082c7e38829f201af3aad7a65b563302c7382c2fd87`.
Eight selected served resources match that artifact: index, compiled JavaScript
and CSS, three provenance/manifest documents and two representative unchanged
previews. This is a bounded eight-resource comparison, not a new all-image
hash comparison or visual review. Evidence cutoff:
`2026-12-17T16:08:50.794654+05:30`. Human acceptance and deferred PDF review
remain separate from delivery.
