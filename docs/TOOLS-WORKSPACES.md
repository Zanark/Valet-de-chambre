# Let the tools support the wardrobe

## Current Inventory boundary

The22 December Collection correction permits only garment images and names
in normal gallery cards. Tools now has a separate read-only **Inventory**
tab with every owned garment's descriptive construction, fabric notes and
known/unknown size. It remains available when saved personal ratings are
unreadable; no rating, garment or private-photo record is changed. Checked
listing conflicts and attributed shacket facts move with the descriptions.
Description-based Collection search still works even though the paragraphs
are no longer displayed there.

The Collection count is doubled independently:96px normally and80px at
the narrow-phone breakpoint. It does not enlarge the card names, search
field or other workspaces. Four viewport checks retain the existing header
and gallery bounds. This later correction supersedes the older card-detail
presentation, not the native-scroll workspace described below.
The subsequent type-label screenshot reduces **Garment types** from24px
to9.6px (divided by2.5), while preserving its48px clickable disclosure row.
The count, selected-type caption and plus icon do not shrink with it.

**Later product correction:** the19 December12:29 request retires the manual
workflows described in this historical layout-release record. Current
source uses [automatic tools](AUTOMATIC-WARDROBE.md) from clothes and ratings;
the bounded native workspace remains, not the rejected chores.

The owner's19 December11:01:41.427+05:30 screenshot shows the outfit board
reduced to small pictures between controls spanning almost the entire display.
The same layout mechanism affects the other Tools views, not only that board.
The correction is explicitly about hierarchy across the section: garment
pictures or colour palettes should lead; labels, forms and actions support them.

## Why changing a field width was insufficient

Tools passed their content through `ScreenPager` with `flatten:true`. It
recursively replaced layout wrappers with `paged-flow`; the viewport stylesheet
made those wrappers `display:contents!important`. Forms, grids and cards lost
their grouping so individual labels/actions could be distributed over screens.
The large image had its own small height cap. Increasing padding on a flattened
form would not restore the visual relationship between its controls and results.

Tools now use a labelled, keyboard-focusable native-scroll region. Other
application pagers remain unchanged. `arrangeWorkspace` groups the existing
form nodes into a control column and their existing results into a second
column; it does not duplicate forms or change their business logic. The board
has a dedicated control/large-stage workbench, followed by its alternative
comparison. Desktop navigation and content share a1440px maximum width.
Below1000px, controls precede results; phone navigation keeps the existing
accessible picker and direct Backup & restore action.

## Different attention for different tools

Outfit board foregrounds the existing draggable garment rasters. Wear diary
gives actual local photographs their own bounded cards without inventing a
wearing picture for an empty record. Daily assistant, reference results and
trip outfits retain photographic garment pairs, now stacked inside bounded
380px cards with a600px two-photo stage so a large frame cannot merely surround
tiny side-by-side pictures.
Buy or skip retains candidate/owned distinctions and local candidate photos.
Backup prioritises explicit private export/replace controls rather than imagery.
The colour guide uses large112px swatch fields, short primary explanations and
disclosures for supporting styling notes, scoring and research.

Text uses bounded reading measures, meaningful groups and deliberate gaps.
Buttons are content-sized with44px minimum hit areas. Complete source imagery
and local photo overrides remain; no new generation, source-detail enhancement,
inventory, score, storage schema or remote request is introduced.

## Qualification and boundaries

The first build77 domains/19 private-flow cases and two hierarchy cases pass.
The new geometry coverage is then strengthened to calculate painted garment
width from natural dimensions and contain scale, not just frame height.
The first partial full run is intentionally stopped to finish aligning the
navigation and content; it is retained as superseded evidence, not reported
as a failure or a completed qualification.

The first final production shard passes55/56. The updated test navigator
also opens a non-Tools style-family summary before its keyboard-toggle case,
so Enter immediately closes what that test intends to open. Limit the new
native-disclosure navigation to `.tool-content`; the existing style-family
path and its unchanged open-state assertion remain.

The corrected shards then pass56/56,60/61 and28/29. The existing final
missing-raster case fails before Edge creates its context and passes unchanged
in a fresh one-case check; the closure's cause is unproven. The new image
regression is different: at844x390/dark, both photos use `contain`, but their
painted width is179.402px, just below the unchanged180px minimum. The560px
stack, not a crop-mode override, limits the narrow source images. A600px
stack gives the actual products more room. Both hierarchy cases then pass;
the rebuilt77-domain/650-file candidate passes all146 distinct cases in
56/61/29 sequential fresh-browser shards, with zero retries/skips/flakes.
Earlier reports remain evidence, not a clean initial qualification.

Atomic11:46:08.303213+05:30 local promotion preserves31620/all675 older
non-entry files and verifies650 files/six HTTP identities. The actual-local
21-case check passes1.4 minutes. At that checkpoint, public delivery is
still pending in workstream66.

The first hosted run50453653459 passes145/146 in15.1 minutes and does not
deploy. Its diary case begins scrolling the favourites checkbox immediately
after an asynchronous Favourite action; the finishing render replaces that
node while Playwright waits for stable geometry. Await the actual
`Unfavourite` result before continuing. This adds a postcondition rather than
a delay, scroll retry or relaxed filter/photo/edit/persistence assertion.
Three fresh actual-local repetitions pass22.7s. Application bytes are
unchanged; full hosted qualification has to run again.

That renewed gate succeeds for application
`5fb19f4fea2107c6786ed2ded428bf5620dae514` through exact Pages
[50455517423](https://github.com/Zanark/Valet-de-chambre/actions/runs/50455517423).
Hosted77 domains/full146 Chromium pass,10.8 minutes for browsers.
Canonical public HTML matches the candidate after CR normalization, and both
compiled bundles match exactly.21 actual-public HTTPS Edge cases pass91.7s.
This is three-resource identity/bounded public functionality, not a whole
artifact/full public146-case audit or human appearance acceptance.
The owned4181 helper is stopped. Its exact650-file duplicate is removed only
after every file matches the protected served copy and no reparse points
exist;31620/localhost stays responsive. Workstream66 is DONE after delivery.

Existing dependent checks now traverse native disclosures/scrolling instead
of insisting on removed Tools screens. Horizontal bounds remain strict;
vertical overflow is allowed only for a genuinely auto-scrolling, tabbable
workspace. Late image loading must not reset scroll/focus, invalid fields
must be revealed and Backup navigation must open/focus its actual summary.
No new output-image inspection or human appearance acceptance is claimed.
The paused showcase and frozen book/journal editions remain separate.
