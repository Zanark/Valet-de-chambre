# Collection: an exact selection, not an invented outfit

## Black Swordsman: two views, one card

The Black Swordsman Collection card uses a distinct front-left/back-right
sticker from the original supplied photo. Its two prints and natural sleeve
overlap are retained. The earlier front sticker and supplementary back
reference still serve their independent preview and export routes.
Collection's quality gate checks the actual gallery edition, not the
front used in another view. A private photo override still takes priority.

## 24 December: a quiet ordering control, not another filter

The right-hand **All types** caption is replaced by a restrained sort card.
Its method opens independently of the arrow at its right. Methods are
**Date added online**, **Name**, **Garment type** and the original
**Collection order**; the arrow switches ascending/descending without opening
the menu. The owner's later screenshot explicitly makes **Date added online,
descending/newest first** the fresh-page default. The explanatory online-date
sentence was removed at the owner's request.

Sorting happens after the existing category, type and description-search
intersection. It never mutates inventory, selected pieces, the current outfit,
private photos, ratings or exports. Equal dates/types/names keep their existing
relative order. An installed ID absent from the last audit goes into a pending
cohort: first on newest-first, after recorded dates on oldest-first. This does
not assign a date or assert that the item was published. Audited IDs with no
verified first publication remain unknown and sort last in either direction.
Request-only IDs never enter Collection. The sort choice is visit-only.

`src/collection-added.json` records the first **successful Pages publication**
containing each stable owned ID. Use the Pages success time, not the deployment
creation time, source commit time, request/review time, purchase date or any
local file timestamp. The source is the commit actually built into that
artifact: the published Clothing commit, the frozen original in a recovery,
or the reviewed pin for the historical qualified route. New photos, names
and construction details on an existing ID never reset its date.

The 26 December audit covered 158 deployment records and verified first-live
dates for all 134 owned IDs. It added 37 missing dates and corrected the source
commits (not the dates) for the ten-piece batch and the recovered black waffle
tee. The latest two plain oversized tees first went live together at
`2026-12-26T05:54:55Z` in [Pages deployment 8856921894](https://github.com/Zanark/Valet-de-chambre/deployments/github-pages/8856921894).

### 30 December: refresh dates in the release build

The four new solid tees were 11th–14th in descending All pieces because
older releases were still in the pending cohort. A fresh audit read 204
deployments, dated all 241 owned designs and preserved all 135 prior
records. The four tees first appeared together in
[Pages deployment 8958756396](https://github.com/Zanark/Valet-de-chambre/deployments/github-pages/8958756396)
at `2026-12-30T12:39:36Z`. A quantity-only edit did not change Anthracite's
original date.

Snapshot and Website now prepare the ledger at build time. An unchanged
inventory with complete classifications uses the checked-in ledger without
calling the history API. If a design is unclassified, the build resolves
successful Pages records and dates previously live designs. Anything
new that has never been live stays pending, so it leads on newest-first
without a made-up publication time. Qualification uses the exact ledger
shipped with the Website artifact. The browser does not call GitHub.
Frozen recovery artifacts keep the evidence they were built and tested with.

The scoped Zanark credential runner can still run
`node scripts\refresh-collection-added.mjs` after publication to inspect
the outcome, or `--write` to update the checked-in baseline. An incomplete
audit cannot silently erase or advance a previously verified date.

The combined build and180 domain cases pass at unchanged deadlines. Seven
responsive Edge journeys cover independent targets, keyboard/dismissal,
filters/search, both themes, retained selection and reload defaults. The first
390px journey caught the sort card intercepting clicks at the centre of the
type summary. Giving that summary its actual remaining width fixes the
overlap without force-clicks or longer timeouts. Native320px light,390px dark
and1440px dark captures were inspected; this is local qualification, not owner
appearance acceptance or a new deployed-source claim. The maintenance helper
refuses source writes if an unreadable historical snapshot could conceal an
earlier publication.

The later deployment-repair audit found that the same remaining-width rule
made the type target only34px at320px. A separate flow row passed twelve
affected local cases, but replacement Website51511283668 exposed its real
header-height regression:427.171875px against420px. At360px and below,
the final card instead narrows to160px on the same row, leaving68px for the
type disclosure and12px separation within240px. The independent arrow keeps
its44px target; wider layouts are unchanged. Fresh build/all nine expanded
Collection/sorting/narrow/landscape formatting cases pass at unchanged
limits. Both rejected attempts remain recorded; public delivery is separate.

## 24 December: listed pieces constrain the explorer

The separate **Explore a garment** dropdown is removed. By default, **Looks
with this piece** lists supported owned looks containing **every owned garment
currently shown in The pieces**, including the normal existing outfit. Adding
or removing a Collection piece updates this intersection immediately. Empty
selections explain how to choose garments; incompatible selections explain how
to broaden the results rather than silently dropping a garment.

Click a listed garment photograph to focus the explorer on **only that piece**.
Click it again to return to the intersection. These are native toggle buttons
with `aria-pressed`, an associated results region and a live scope/count.
Enter and Space work without moving keyboard focus or changing the outfit.
Remove remains separate; removing the focused piece or clearing all pieces
clears the focus. Reference-only styling is never an owned constraint.

Existing layer order, supported hems, alias collapsing, personal records,
photo overrides and exact exports are unchanged. Only **The look** panel's
outer corners become rectangular; other tabs, garment cards and photo-frame
rounding are retained. This private candidate is locally qualified, not
promoted, published or accepted by the owner.

## 22 December: reaching a control is not the same as never scrolling

The complete Website gate exposed an older assumption that Clear all must
already be inside the initial desktop viewport. With the wrapping type controls,
Collection's containing main workspace deliberately scrolls. Its regression
now focuses Clear all, requires the control inside the viewport, activates it
with Enter and verifies that the selection is empty. The bounds helper accepts
that Collection's vertical overflow only when an actual native-scrolling
ancestor remains within the viewport; horizontal overflow and unrelated panels
remain checked. Three actual-public desktop journeys pass without a runtime CSS
change. The subsequent complete rehearsal also finds a real sizing dependency:
the adjacent preview's newly selected pieces can enlarge the shared grid row,
resize the garment gallery and jump its scroll position. Collection-only
`contain: size` on that preview keeps its content from setting the collection
track's intrinsic size; The Look's separate layout is unchanged. Six production
viewport journeys retain all42 cards,3:4 images, complete labels, native
wheel/keyboard scrolling and the exact focused card/scroll position on selection.

The current charcoal-half-sleeve look rail also outgrew its historical65
expectation. Its independent count is six ordinary bottoms times seventeen
long-sleeve layers plus two standalone hems:114. Hoodies and cargo joggers do not
silently become partners in this unrestricted layer family. See
[the release worked example](book/05-delivery/chapter.md#a-clothing-deployment-is-not-the-whole-website-release-gate).

Complete board groups are not the same count: standalone tucked/untucked looks
share a group, so the same outer has `6 * (17 + 1) = 108` groups. Browser checks
keep those units separate. Exact recipe journeys search the real board-page
options under their existing filters instead of assuming a recipe still lies
on page zero or one after another garment is added.

## 22 December: browse by garment type, without a scrolling tab strip

All pieces, Tops and Bottoms now have a second row of contextual **rectangular,
square-cornered buttons**. They wrap onto as many normal-flow lines as needed;
the buttons have no horizontally or vertically scrolling strip. Tops contains
oversized full sleeves, ribbed full sleeves, Henleys, oversized half sleeves,
shackets, jackets and cosplay. Bottoms contains the trouser/denim/shorts types.
All pieces shows both sets. Counts describe owned inventory, not search hits;
requested types with no owned pieces remain visibly zero.

The owner explicitly corrected both washed-blue and light-grey denims to
**straight fit**. Their existing inventory details, card captions and Straight
fit jeans classification now agree. Wide-leg jeans and Jeans / cut unspecified
have no current members. Cargo trousers are not relabelled as cargo jeans or
joggers without supporting ownership/construction facts.

Choosing a new parent resets the subtype to All types, retaining the search.
Search intersects both filters. These are browsing controls: they do not
change selected pieces, the current outfit, private photos or personal ratings.
Shackets appear under browsing Tops but retain actual `outerwear`/`outerId`
domain identities. The small classifier in `src/collection-filters.ts` keeps
these two concepts separate.

Scrollbar **paint and reserved gutters** are hidden throughout application
content, including native-scrolling workspaces and dialogs. Scrolling itself
is not disabled: wheel, touch and keyboard continue through native overflow.
On small screens the workspace can scroll normally to fit the wrapped
controls and a usable gallery; the button group itself never becomes a
scrolling viewport. An explicit gallery starting size prevents its intrinsic
content height from expanding the entire Collection row.

Build and111 domains pass. Nine affected production Edge journeys cover both
themes at1440x1100,390x844,320x568 and844x390, parent scoping, zero groups,
search/reset, keyboard gallery scrolling, square corners, selection retention,
all workspace scrollbar styles and the existing shacket identity/export flow.
The first ambiguous test selector, expanding gallery, changed Tops browsing
count and one5000ms board-test timeout remain recorded in workstream86; no
timeout or optical gate was weakened. This is scoped local qualification,
not the complete hosted suite, successful Pages delivery or owner acceptance.

## 20 December: deliberate exploration and a colour study (historical selector)

The garment selector now defaults to an empty **Choose a garment** option.
Choosing a garment adds it to **The Pieces** without duplicating an existing
piece. Choosing the empty option clears only exploration; removing the active
garment or clearing the selection removes its related cards, count and footer.
The earlier statement below that browsing never changes a selection applies
to browsing result rows, not this corrected dropdown behavior.

Complete compatible pending selections now show a labelled photographic
style-base preview recoloured inside garment masks, beside original
garment photographs, with padded rating/export
actions. The existing export is retained and carries a prospective saved3/5
minimum for new AI-image production. Incompatible arbitrary sets still receive
no fabricated template or score. See [the template and export contract](OUTFIT-COLOUR-TEMPLATES.md).
Where an exact existing AI editorial is available, it remains the preview;
templates are for unpictured quick looks, not replacements for completed art.

## More room for The pieces

The owner's full-screen correction exposed a selector miss: the earlier work
widened the separate Preview tab, while the main Collection still capped its
pieces rail at148 pixels. Testing only after switching to Preview had missed
the view in the supplied screenshot. [Book source S75]

The main Collection now uses `clamp(240px,20vw,400px)` instead of
`clamp(96px,10vw,148px)`:288,384 and400 pixels at1440,1920 and2560 respectively.
The separate Preview keeps `clamp(240px,23vw,440px)`. Photos occupy the actual
track; this is not enlarged lettering inside a narrow column. Narrow/short
layouts retain their overrides, the complete portrait remains contained and
the clear-selection control remains reachable. Three new regressions stay in
Collection while measuring rail, image and portrait bounds; the2560 case first
failed on the old148-pixel rail. Existing Preview checks remain separate.
Workstream57 records candidate qualification and actual local delivery.
All three main-view sizes pass on actual5173 after delivery. The reviewed
2560 capture shows the400-pixel rail and larger garment, complete portrait
and visible clear control. Build72 domain/full122 production and final ten
actual-local cases pass for the same runtime; no human acceptance is inferred.

## What the owner requested

Choose several actual garments together in Collection, show a catalogue
combination when one exists, and otherwise say that it does not exist yet.
Download the attempted selection for an agent to assess and create model images.
Keep every chosen piece visible in a vertical gallery beside the preview.
The supplied screenshot places that gallery along the model area's left edge;
it does not reverse the newer Styles / Pairings names.

## Build a selection

### Explore every look containing one piece

**The look** is available as a full-width panel on desktop too. Its left
rail keeps the selected pieces, the middle keeps the complete portrait, and
the right rail lists **Looks with this piece**. All listed owned pieces
constrain results unless one selected garment photograph is explicitly
focused. Browsing and changing focus do not change the outfit.

The list is an intersection over the existing supported catalogue, not the
smaller recommendation pool. Single-piece focus is a membership query over
that same catalogue. A half sleeve appears both on its own and as a supported outer; a
trouser includes every supported shirt, hem and layer. Unsupported layer
colours, historical unowned references and planned joggers are not invented.
Pending owned colours are included and explicitly say their editorial is
not created. Existing editorial photographs lead the list.

Two historical keys can describe the same visible composition. The explorer
collapses them using the canonical image/composition identity, preserving
distinct hems and colours; it does not migrate stored outfits or ratings.
Choosing a row loads that exact supported outfit. A pending row instead
opens its exact pieces and requested hem in the existing request builder,
without displaying a different colour's image or assessment.

The garment stays pinned while switching looks. Active-row updates retain
the list DOM, keyboard focus and scroll position; only changing the explored
piece rebuilds the list and returns it to the top. On narrow screens the
same vertical list sits below the preview inside its scrollable desk. The
Collection's toggle and Remove actions retain their original meaning.

`garmentLooks` in `src/collection-builder.ts` owns membership and visual-alias
deduplication; `renderGarmentLooks` in `src/main.ts` owns transient browsing
state. The initial focused check exposed reuse of the Collection's
`data-garment` hook and duplicate visible legacy layer identities. The cache
now uses its own hook and deduplicates compositions, rather than relabelling
private keys or accepting duplicate rows.

The first complete browser run passed ninety of ninety-four cases, not the
whole suite. It exposed a squeezed phone portrait and a missing gap below it;
the bounded visual review also found a truncated garment selector and a
selected-piece tray that lost identity when scrolled to Remove. Narrow layouts
now preserve the portrait aspect, separate its caption, widen the piece tray,
use the full selector width and repeat the garment name in the Remove action.
The phone desk itself scrolls to the controls and explorer; the look list
and selected-piece tray retain their own vertical scrolling.

The regression harness also now waits for keyboard Home to reach the list
start before testing a wheel movement, and runs each caption viewport under
its own ordinary deadline with both themes and the existing assertions.
The save-control check scrolls and keyboard-focuses the action before checking
its containment in the intentionally scrollable phone desk. No retry or
larger timeout replaces the geometry, readability or reachability checks.

Final local qualification, 18 December: candidate build, sixty-two domain
cases and all ninety-seven disposable Edge cases pass. Seven promoted files
and compiled entry/JavaScript/CSS exactly match the qualified candidate.
Root build/domain and four explorer cases also pass against the original
5173 preview without restarting it or driving the owner's browser. Eight
renewed production captures at 1440x1100 and 390x844 were inspected; no remaining
defect was observed within that selected-look scope. The phone tray still
requires scrolling and the descriptive Remove wraps. These results do not
renew frozen documentation editions or imply public deployment, physical
device coverage or owner acceptance.

### Give the side space a real job

The owner explicitly liked the separate preview tab, but the first explorer
still left broad empty gutters around the portrait. The follow-up gives The
pieces a160-to280px desktop track and makes Looks with this piece the larger
side section. Look photographs can grow to140px wide without cropping the
complete central portrait.

A wide rail should not merely move the empty space inside one long card.
When the explorer's own content width reaches720px, a container query lays
the looks out in two equal columns. Narrower rails and phones retain one
column, with the phone explorer below the preview. The threshold follows
available section space rather than assuming a screen width implies room.

Scrollbar chrome is hidden only inside the Preview desk, pieces, look list
and cover sheet. Their native overflow, wheel/touch movement and keyboard
focus remain; hiding an indicator does not mean disabling scrolling. The
wide-width browser cases check actual two-column positions, End/Home/wheel
movement and an unmoved outer document.

Final local evidence,18December: final candidate build/62 domain/seven
affected Edge cases pass, after17 earlier responsive cases. Two final desktop
light/dark captures were inspected; ten earlier desktop/phone captures keep
their earlier identity. Two promoted files and compiled entry/JS/CSS match.
Root build/62 domain and six live5173 photo/layout cases pass. The first live
attempt found the previous owned helper absent; no5173 listener remained.
Starting a replacement detached helper restored HTTP200 at the same address.
No running instance was stopped and no owner's browser was driven. The full98
suite precedes this layout; a full101-case run is not claimed.

### Garments here, people in outfit previews

Collection does not need a human model, but that is not permission to change
photographic clothing into vector art. The first implementation made precisely
that mistake: it substituted flat SVG shirts and trousers. On 18 December the
owner rejected those cards and reiterated realistic garment imagery.

The correction gives all fifteen owned garments generated, realistic
garment-only product images: quiet backgrounds, full-garment margins, natural
folds and observed waffle/rib/collar/pocket cues. They are approximate
visualizations, not actual photographs of the owned garments or verified
fabric/cut reproductions. No person, hands or visible mannequin belongs in
these product cards. Complete outfit editorials keep their fictional models.

`src/garment-art.ts` now resolves owned IDs to `editorial/garments/<id>.webp`
instead of generating SVG. Collection, the selected-piece rail, private-tool
defaults and downloaded combination references share that mapping. Public
`manifest.json` binds outputs to generated source-sheet crops and SHA256
hashes; runtime revisions derive from actual output hashes. Existing private
photo overrides still win and remain local. Historical unowned references
keep their identity and legacy route. No failed owned image silently becomes
a drawing: the name, controls and visible failure remain.

Three generated source sheets, a fifteen-card contact, ten detail crops and
three full-size cards were visually reviewed by the asset author. All fifteen
opaque 600x800 WebPs decode and match inventory, hashes and source bounds.
Generated cuff/button/seam details remain approximate. These asset checks
are separate from application qualification, owner acceptance and publication.

The photographic candidate passes build, sixty domain cases and the complete
ninety-case disposable Edge suite. Promotion preserves identical compiled
entry/JavaScript/CSS, raster images and fonts; the only complete-artifact byte
difference is newline normalization in the Inter license text. Three focused
cases also pass against the actual 5173 local preview, including private-photo
precedence and failed-image visibility. All fifteen served product URLs match
their reviewed hashes. No new public deployment or owner acceptance is claimed.

The first full run passed eighty-four cases but exhausted one aggregate
thirty-second budget covering six viewports and ninety card inspections.
Those same geometry/label/keyboard assertions now run as six independent
viewport cases at normal deadlines, not with relaxed bounds or longer UI
timeouts. An intermediate run was stopped while correcting a pending-card
wrapper before final qualification. Nested candidate files also exposed
Vitest's substring filters: root tests briefly ran twice. Explicit `--dir tests`
now limits discovery to the canonical test tree. The candidate remains ignored;
moving it outside the checkout was denied and is not claimed successful.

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
