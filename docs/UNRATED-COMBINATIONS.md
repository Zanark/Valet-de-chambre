# One outfit, two hems

The20 December2026 request corrects the catalogue's unit: tucked and untucked
are variants of one ordered garment combination, not two outfits. The current
scope contains155 combinations:50 single-top/trouser pairs and105
long-inner/half-sleeve-outer/trouser sets. Layer order remains meaningful.
Accessories, reference garments and arbitrary subsets are not inventory.

## Reviewing the wardrobe

Open **Your tools / Unrated outfits**. The initial filter shows combinations
with no personal rating; **All combinations** includes reviewed ones. An
optional garment filter and six-card pages keep the workspace bounded.
Each card shows the existing garment-only raster photographs, exact garment
names and a hem selector where applicable. The owner's later20 December
request ultimately requires masked recolouring of style-specific realistic
model photographs, not a drawn mannequin, for unpictured combinations.
An exact existing AI editorial replaces that preview, including below3/5,
without a duplicate second model image.
Both preserve the garment references, with no automatic image generation. See
[the prospective3/5 image gate and retained export](OUTFIT-COLOUR-TEMPLATES.md).
A missing final editorial still shows
an ordinary code-rendered information card. This placeholder is not a new
human image, clothing drawing or generated composite.

Personal rating status is independent of image availability and the existing
authored fashion score. An unpictured layer is rateable without claiming the
old outfit/save/assessment schema supports it. Nothing generates new images,
downloads a model or stores one raster per combination.

**All outfits** now mounts one card per combination. Its dialog switches
between exact hem variants. The existing hem and image filters operate on
variants before grouping; a combination may appear in both image filters
when one hem is pictured and another is not. **Compare** also lists each
combination once, with an independent hem selector on each side. Neither
browsing nor toggling rewrites Saved outfits.

**Saved outfits** also groups retained owned hem records into one card with a
saved-variant selector. Its counter counts combinations; the private records
and exports keep both exact variants. Removing that card explicitly removes
its saved variants together. Historical reference studies retain their exact
identities rather than merging different unowned colours.

## Preserving old taste

The new private `combinationRatings` map is keyed by ordered garment IDs.
Original exact-key `ratings` remain unchanged. Any existing rated variant
marks its combination reviewed; when legacy values conflict, the card
discloses the difference and displays the lowest rating. A newly saved
combination rating takes priority for both hems, including supported
automatic suggestions. This is a deliberate new user edit, not an inferred
rating migration.

Removing that new rating reveals retained variant ratings. Their values are
not silently deleted. Old backups missing the additive map load it as empty;
restored unknown/reference/reversed/hem-suffixed combination keys and
noninteger/out-of-range stars are rejected. IndexedDB revision/quota failures
retain the application's visible unsaved warning. Unreadable private data
does not become a false155-unrated count; all combinations remain browsable
while rating controls are disabled.

The coverage export retains205 exact **styling variants** for artwork/private
aliases and57 mapped model photographs. Its155-group list and board count
describe combinations; the styled-photo/file target is explicitly not an
outfit count. Existing artwork, scores and legacy private identities are not
renumbered merely to make the gallery shorter.

## Evidence boundary

The implementation is traced through `outfit-catalogue.ts`, coverage,
`WardrobeTools`, private validation, grouped boards and independent Compare
controls. Focused domain/browser regressions cover grouping, conflicting
legacy ratings, board-only review, old-backup recovery, imagery failures and
phone/desktop keyboard controls. Qualification and actual delivery are
recorded in workstream72 after execution, not assumed from source changes.
No fresh human image review, accurate fit claim or frozen-book renewal is
part of this correction.

At the00:59 checkpoint, the build and88 domain cases pass; all162 compiled
browser cases pass together in759.648 seconds, with exact IDs and no retries,
skips or flakes. The650-file candidate is promoted asset-first at00:57:27,
preserving690 prior resources and the running local server. Twelve affected
journeys pass89.671 seconds on the actual local website and match those
qualified IDs. Hosted deployment and actual public checks are still pending.

The01:26 delivery closes that later gate. Exact application
`3414c0ea56e434c9b6e084c2fc91fb2f3b3e2f47` completes
[Pages50530075120](https://github.com/Zanark/Valet-de-chambre/actions/runs/50530075120);
authenticated metadata/logs verify88 domain cases, all162 hosted Chromium
cases in21.4 minutes and successful deployment. Twelve actual-public journeys
pass118.537 seconds with the same exact IDs as the local/compiled cases,
without retries, skips or flakes. The canonical public entry matches after
removing CR bytes and both compiled bundles match exactly; this is a bounded
three-resource check, not a full hosted-artifact or public162-case audit.
The agent-owned4187 preview is stopped and port closure verified. The owner's
local runtime is not restarted. No duplicate candidate or new images are
created; original private records, paused showcase work and frozen editions
remain intact.
