# Collection: an exact selection, not an invented outfit

## What the owner requested

Choose several actual garments together in Collection, show a catalogue
combination when one exists, and otherwise say that it does not exist yet.
Download the attempted selection for an agent to assess and create model images.
Keep every chosen piece visible in a vertical gallery beside the preview.
The supplied screenshot places that gallery along the model area's left edge;
it does not reverse the newer Styles / Pairings names.

## Build a selection

### Garments here, people in outfit previews

The owner's18 December correction is specific to choosing individual clothes:
Collection does not need a human model. Its default thumbnails now use local
garment-only SVG illustrations, shared with the selected-piece rail. Existing
inventory supplies approximate colour, sleeve length, waffle/rib texture,
Henley placket and cargo/denim pocket cues. The visible footer and image
alternative text identify them as approximate illustrations, not commercial
product photographs or exact fabric/cut reproductions.

`src/garment-art.ts` builds self-contained SVG image URLs without downloading
or generating model photography. Existing private photo overrides still win;
their contents are supplied by the owner, not automatically segmented or
changed. The historical unowned reference treatment stays separate. Main
outfit covers, clean Styles photographs and their public files are unchanged.
One focused browser scenario is authored, not run. Application/browser/release
and new PDF qualification remain paused.

Collection cards are independent toggles, not replacements for the last top
or bottom. Select again, or use a rail's Remove button, to remove a piece.
Clear all starts empty. Filtering and searching do not drop hidden selections.
The rail owns its vertical scroll and keeps each piece's name and ownership
label with its image. Local garment photos remain local; failed pictures keep
the existing visible name/failure treatment.

Before editing, the rail describes the worn catalogue study, including any
explicitly labelled unowned reference outer. Editing starts an owned-piece
draft; a reference outer is never quietly added to the inventory selection.
The draft survives in-page navigation, not a reload. The comprehensive data
export includes its selected IDs; the narrow request is the way to keep just
this attempted combination.

Two or three owned pieces with an exact supported catalogue composition show the actual
existing image and its existing assessment. Matching uses the whole selection,
not a subset, shared colour or similar picture. Preserve the current exact hem
when possible; otherwise retain a supported hem direction before falling back
to the canonical existing composition. Held/manual pairs remain available:
catalogue presence is not recommendation eligibility.

Empty and one-piece drafts ask for more pieces. Two or more without an exact
match show **Not in the catalogue. Yet.** The stale model, score and save action
are removed, not passed off as the new selection. The last valid catalogue
outfit and saved history stay intact. Back to look restores that catalogue
composition; choosing Styles, Pairings or a saved outfit replaces the draft.

White long sleeves, the charcoal half sleeve and black cargos now resolve to
the same composition as Skater fashion in Styles. The initial builder wrongly
excluded every layered identity as an unowned reference. The owner's
screenshots exposed the contradiction and explicitly confirmed the actual
shirt correspondence. `outfitOuter` and `outfitGarmentIds` now provide the
shared composition membership without rewriting any private key or rating.

The olive half sleeve is also owned and appears in Collection. White inner,
olive outer and either supported trouser resolve to the existing light-olive
identities. Other olive-inner combinations are not yet catalogued: selecting
sand inner, olive half sleeve and jeans still exports an honest missing set.
Adding a fourth garment never returns a three-piece subset.

The withdrawn green full sleeve and other historical outer colours remain
references. Confirming these two actual half sleeves does not establish
ownership of the entire historical colour palette. New full-room pictures
and their production boundary are documented in [Editorial rooms](EDITORIAL-ROOMS.md).

## The agent handoff

`valet-combination-<timestamp>.json` uses format
`valet-combination-request`, version 1. It contains every selected owned ID,
names, approximate colour/texture/cut, known or unknown sizes, repository
reference paths, source-site URLs, missing status and an actionable brief.
The layer order and hem are explicitly unspecified; the assessment is null.
The browser reports a requested download, not proof that a file was kept.
Preparation/download errors remain visible.

The file includes no diary, personal ratings, saved looks, account details or
personal photo bytes. Source-site URLs can point to localhost and are not
portable evidence; the public-safe repository paths identify the illustrative
cards. Actual commercial product references stay private. A download does not
call an AI service, add images or inventory, or import/publish a new combination.

A later agent must preserve all selected IDs, explain unwearable selections
rather than dropping pieces, and extend the domain/catalogue/matcher together.
It must add reviewed image mappings and distinct assessment keys without
reclassifying historical unowned references. Image production and publication
still need the owner's authority. No 3D work is resumed.

## Implementation and evidence boundary

The pure matcher/request writer is `src/collection-builder.ts`. Integration
in `src/main.ts` keeps `collectionSelection` separate from the persisted valid
`preferences.outfit`. `src/viewport.css` adds the independently scrolling rail;
phone captions span both columns to preserve room for the subject and scores.
Short landscape uses rail, subject and caption columns instead.

Three focused domain cases and three browser cases are authored, covering
whole-set matching, reference/ownership rejection, hem continuity, handoff
content, missing/partial states, saved-state preservation, filtering and
keyboard/narrow/short layouts. Directly affected older tests now select pieces
explicitly instead of depending on replacement-on-click behavior. The older
inventory assertion is updated to the actual crossed-stitch description.

Per the owner's current instruction, **application build, tests, browser/visual
qualification and deployment monitoring are deferred, not passed**. No earlier
release's green results qualify this change. Book source S41 and journal v28
describe authored behavior; further PDF production/review and human appearance
acceptance remain separate.
