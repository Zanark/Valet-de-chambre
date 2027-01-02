<a id="ch04"></a>
# 4. A browser that remembers honestly

**Question:** What does "saved" mean when the website has no server?

You will learn where the state lives, which changes persist and how failures
remain visible without making the wardrobe unusable.

## A guide may navigate, but it must not act for you

The burger menu's **Guided tutorial** is a read-only tour of the real
interface, not a second application built from screenshots. Its26 topics
cover Collection, Styles, The look, Compare, All outfits, selection and
ratings, the other main views, all13 Tools destinations, exports and
appearance. Back, Next, a topic picker and replay let a reader choose the
route. Finish, Close or Escape returns to the starting navigation.

The important boundary is between showing a workspace and performing its
action. `tutorial.ts` can ask the main adapter to navigate; it cannot click
Save, a rating star, a file submission or an export. A native modal keeps the
background inert. The original Tools nodes are retained before the first
navigation and reattached after navigation restores the starting view.
Restoring only input values would lose a native File selection; merely
returning to Tools would rerender an unfinished Spending draft away.

**Worked example CH04-GUIDE.** Enter4321 in Spending without saving, start
the guide, jump to Garment photographs, go Back, then press Escape. The
original Spending input returns with4321, without a new spending record.
The regression also holds an unsubmitted backup file and confirmation while
the guide visits the recovery workspace itself. This is draft preservation,
not an automatic backup or promise of cross-browser persistence.

**Changed condition CH04-GUIDE-NEW-TOOL.** Add a destination without reviewed
instructions. Should an Action invent an explanation? No. `navigation.json`
supplies the live labels and authored guide text; the runtime step builder
and preparation script consume that same source. The separate **Guided
tutorial - prepare and qualify** Action rejects missing copy, builds the
actual site and walks the topics before packaging an offline reader and
source hashes. It does not edit main, deploy or produce runtime AI answers.

**Check your model.** If the dialog stays inside the viewport, is the tour
visually qualified? No. Initial functional passes missed inherited modal
glass blur, an offset highlight and clipped controls. Actual captures exposed
them. Scoped opaque styling, an unblurred backdrop and a separately scrolling
body now keep the target sharp and the buttons visible; the browser gate
checks actual highlight coordinates and footer visibility at each step.
SourceS233 separates these observations from human acceptance, hosted
workflow qualification and the older frozen book's cutoff.

## Separate a current choice from a kept outfit

The page has one `Preferences` object containing the current outfit, saved
looks and light/dark theme. Transient interface state—search text, category,
mood, recommendation position and top lock—stays separate in `main.ts`.
This makes reload semantics intentional: your current outfit and saved looks
return, but a temporary search does not hide most of the inventory forever.

### Collection ordering is a view, not another wardrobe

Collection's sort method and direction are also transient interface state.
The owner's corrected reload default is **Date added online, newest first**,
not the order of local files. The quiet split card opens methods on the left
and reverses their direction with the separate right-hand arrow. Filtering
still decides which garments belong in the result; `sortCollection` orders
a copy afterward. This separation matters because sorting the shared
`wardrobe` array in place would also change unrelated selectors and exports.

**Worked example CH04-COLLECTION-SORT.** The blue-grey carpenter was published
successfully at2026-12-23T21:15:34Z from the actual publisher commit
`e2a16a626662beb19aa5bcf7991374afc222dc73`. Its earlier failed preparation
and qualification attempts did not add it online. The public date ledger
therefore puts it ahead of the original garments in descending order even
after image restoration changes local file timestamps. The ledger's initial
backfill resolves70 identities from103 real deployment records. Onboarding
publisher commits and the retired qualified route's pinned source must be
resolved before reading the inventory; the workflow trigger is not always
the deployed source.

**Changed condition CH04-COLLECTION-SORT-RETRY.** A new garment has been
integrated privately but its publication has not succeeded. Should a build
timestamp make it the newest dated arrival? No. A newly integrated piece is
pending first-live evidence and appears before dated pieces in newest-first
order. Entries known to lack historical dates remain last in either
direction. Neither state invents a date. Name and Garment type sorting still
work; equal dates retain their relative inventory order.

**Check your model.** Does changing this arrow alter a Saved outfit? It must
not: the comparator changes only gallery order. Does refreshing the date ledger
deploy the wardrobe? No: it authors static evidence for a later qualified
source; publication remains a separate operation. SourceS209 records this
post-freeze change; older rendered editions keep their original cutoff.

### A style is a view over the catalogue

The Styles panel holds one draft outfit per family. It gets its options from
active catalogue recipes, not an independent list of shirt colours for every
kind of trousers. Pick Top and Bottom, or Inner and Outer under Top for layers.
The picker changes only the draft; **Use this outfit** applies the exact outfit.
If a change requires a different companion garment, the controls and preview
show the actual replacement before the owner applies it.

For a Graphic Tee worn on its own, those two roles really are the only
visible garment controls. **Add inner layer** under Styling details changes
the draft to a compatible crew layer and moves focus to Inner. Choosing
**No inner** takes the draft back to Top and Bottom and returns focus to Top.
Neither transition applies the outfit or changes any saved data.

Legality, preview availability and selection are separate: an eligible recipe
can lack a photographic base, and the picker never borrows another outfit's
photo. The checked shackets' sleeve display is visit-only and changes neither
the ordered pieces nor their rating key. The preference handoff records a draft
under `session.wardrobe.styleLooks`; durable saves and ratings retain their
original keys.

The score window follows the choice where it was opened, not the outfit on
The Look. A Styles draft passes its own outfit key and sleeve presentation.
Compare and All outfits can also pass a board recipe key. The window looks
up the authored score independently and can explain a preview when the
assessment is pending. A prospective board has no selectable outfit key
at all; it gets notes and no number. Neither path writes a saved outfit
or a personal rating. [S275]

**Worked example: a new photo, not a new outfit.** The Full Size Sherwani
still saves with the same burgundy trouser key. The asset registry binds the
untucked ordered pair to the supplied PNG, and both exports give its revision
and provenance. The old mask remains in the repository without being a
fallback. Change to the pink vest set and the key and photo both change.
Block only the burgundy PNG and its view shows the error while a garment
board stays available as a separate display choice. [S277]

**Changed condition:** An old Aqua-Mint record has no accessory field because
the dupatta was part of the pictured upper. Treat that exact historical pair
as dupatta-on, not bare. The bare selection saves an explicit null and a
distinct rating key. The old two-piece combination-rating key is only a
legacy read for the adorned look; a new bare rating cannot replace it.
Changing a photo URL alone would have needed none of this compatibility work.
[S279]

**Changed condition:** Switch only the right Compare side to untucked and
open its score. Expect the untucked details, even if the left side and
The Look are still tucked. Escape returns focus to the right score button.

**Worked example: Garuda.** Selecting it with no inner and Black cargo jeans
has the key `garuda-graphic-tee--black-cargos`. Add the white crew and the key
becomes `white-tee--black-cargos--owned-garuda-graphic-tee`. The same product
reference appears in both boards, but they represent different ordered
pieces. The front-facing preview transfers the chest and sleeve artwork
within the tee mask; the back graphic is visible in the product image, not
invented on the model. Neither operation creates a personal rating or an
editorial. [Garuda source and limits](../../OUTFIT-COLOUR-TEMPLATES.md).

### Retiring a choice must not erase a saved decision

The stitched Spider-Man top supplies a different state boundary (S218).
The latest owner direction offers it only inside existing Skater dropdowns,
untucked. It is one Top, not a removable layer or a new family. Three retired
tucked choices disappear from the
active catalogue, Compare and current export choices, but remain valid
stored records with separate keys and unchanged assessments.

`outfitCombinations()` therefore enumerates current choices. Its explicit
`includeRetired` argument is reserved for private validation and exact
historical board lookup. `validOutfit` still recognizes retained stored hems,
and `outfitTuck` must not collapse their `--tucked` keys into untucked ratings.
A historical lookup can show missing photography; it cannot invent a tuck
using an untucked image. Browsing the current dropdown starts from an active
untucked selection without rewriting the saved historical record.

**Retry CH04-RETIRED-CHOICE.** Restore an old backup with three tucked ratings
and a tucked plan. Should validation reject the whole backup, or should those
ratings become untucked? Neither. Keep the records intact, then separately
offer only the three current untucked combinations. The focused regression
round-trips both scopes; sourceS218 distinguishes that compatibility proof
from deployment and human acceptance.

The browser's `localStorage` stores a JSON representation under
`valet-wardrobe-v1`. Local storage is scoped to the website origin and browser
profile. A different browser, another device, cleared website data or private
browsing may not share or retain it. There is no account or cross-device sync.
Export creates a JSON download; V1 deliberately does not claim an import tool.

This paragraph describes the preserved legacy preferences, not the later
private tools. Chapter 6 adds a separate IndexedDB snapshot with photos,
revision checks and deliberately confirmed private-backup replacement. Its
restore does not import or replace these legacy Saved outfits.

## A destination can change without discarding its draft

Optional maintenance is not an outfit input. The owner noticed that garment
photographs and private recovery appeared beneath every tool. Both now have
their own destinations in the shared desktop buttons and mobile picker:
**Garment photographs** and **Backup & storage**. Ordinary tools mount neither
form, and each maintenance workspace mounts only its own panel. [S232]

Moving markup alone would introduce a different failure. A file input owns
its selected `File` objects; rebuilding an empty form after every tab change
would lose an unfinished upload or restore selection. `WardrobeTools` instead
retains the two panel elements and mounts the selected one. Successful
submission explicitly resets the appropriate form, while photo-removal actions
are regenerated from the current private state. Retained buttons also need an
explicit busy-state update: the old renderer unlocked actions by replacing
their disabled elements, so keeping those elements initially left backup
controls disabled after a download. The repeated download/restore regression
caught that real failure. This changes presentation,
not the IndexedDB schema, garment identity or backup format.

**Worked example CH04-MAINTENANCE-DRAFT.** Select a sand T-shirt photo, open
Backup & storage and select a backup with its replacement checkbox checked.
Visit an ordinary tool, then return to each maintenance destination. Both
file selections must survive; no private record should have been written.
The comprehensive preference handoff reads metadata from both retained
panels, including the detached one. It describes pending files but never
exports their unsubmitted contents.

**Changed condition CH04-MAINTENANCE-RECOVERY.** IndexedDB cannot be read.
Should recovery disappear with personalized suggestions? No. The two
maintenance destinations are selected before the saved-ratings availability
gate. Storage failures remain visible, and the mobile recovery shortcut now
selects the genuine backup workspace before focusing its disclosure. It
does not promise that blocked browser storage can accept a restore.

**Check your model.** Is a retained upload a saved photograph? No: it is
transient state until successful submission. Is a downloaded comprehensive
handoff a restore file? Still no: version1 private-tools backup and explicitly
confirmed restore retain their separate existing contract. The source change
and its scoped tests do not establish deployment or human acceptance.

## Optional spending belongs to the private snapshot

The Spending tab adds information about an already owned garment, not a way
to add purchases to the inventory. Each `garmentSpending` entry is keyed by
the existing garment ID and can independently contain `amountInr` and
`shoppingUrl`. Both are optional. A missing amount means unknown; a numeric
zero means a known zero cost. A link alone never establishes a price.

The small top-right overview uses the live owned inventory, rather than a
frozen piece count. Opening it groups costs through the same
`garmentCollectionType` classifier used by Collection. This avoids separate
finance taxonomies: a newly supported subcategory appears when its owned
garments appear. Retained historical garment tags remain private records but
do not inflate the current wardrobe count or total. Recorded INR is neither
a valuation nor a complete spending history.

### Worked example CH04-W02: three prices, two observations

Leave one garment's amount blank, enter `0.10` for another and `0.20` for a
third, assuming one copy of each. The overview reports two recorded costs and
one unknown among those three pieces, not three purchases costing thirty
paise. `spendingSummary` converts each unit price to integer paise, multiplies
it by the owned quantity, then sums the subtotals. Ten plus twenty equals
thirty here, so the display reads INR 0.30. The unknown garment remains
unknown, even when its shopping link is present.

For ten copies at INR 123.45 each, store just the unit price of INR 123.45.
The subtotal is 12,345 paise times ten, or INR 1,234.50, and the breakdown
counts ten recorded costs. The grand total adds that subtotal, not the price
of one copy. A footwear pair is one owned unit, priced per pair.

`spendingEntry` accepts ordinary nonnegative decimal input with at most two
decimal places, up to INR 1,000,000,000 per unit. The private-data validator
enforces the same monetary precision on imported JSON. Complete HTTP(S)
shopping URLs up to 8,192 characters are accepted without a retailer list.
They are stored and escaped for display, not fetched, scraped or embedded.
Opening a clearly labelled link is an explicit new-tab navigation without
opener or referrer access. Clear a field and save to remove that detail;
clear both to remove the tag.

### Export the price tags, not the whole wardrobe

**Export prices and links** creates a `valet-spending.json` download from the
local tags for current owned garments. The packet holds only garment IDs,
unit prices and product links. Zero survives; absent amounts remain absent.
Published defaults do not get copied into it, and neither do photos,
ratings, saved outfits or notes. It is an optional private handoff, not a
wardrobe backup or a publication action.

The existing Spending import accepts this small packet as well as both
older exports and merges only the fields provided. A separate compiler
can project the same packet into the committed defaults, where ownership
and stricter public HTTPS link rules still apply. In the January update,
two exports agreed on the prices; only the 53 newly confirmed prices
were committed, and the published link fields stayed unchanged. [S324]

### Changed-condition retry CH04-R02: saving the price fails

Now exhaust browser storage before saving. The same private snapshot write
used by ratings fails; the amount remains an in-memory draft, and a visible
notice plus the top-right overview mark it as not saved. A private backup
can retain that draft. Reload is not promised to recover a failed write.
If another tab has advanced the revision, the write is rejected and further
edits pause rather than overwriting the newer snapshot. If the original
snapshot could not be read, costs are unavailable, not assumed zero, and
tagging stays disabled until reload or deliberate valid backup restoration.

Older version-1 backups need not contain `garmentSpending`. `validateLife`
adds an empty map in its returned value without modifying the input or
removing diary, boards, laundry, blocks, plans, capsules, ratings, history or
photo overrides. Private backup restoration still deliberately replaces the
private snapshot, including its spending tags, and never replaces legacy
Saved outfits or theme. The preference handoff includes these tags under
`privateTools`, whether personal photo bytes are included or omitted. Both
downloads are private; cost/link metadata is not added to public inventory.

### Worked example CH04-W01: save sand with cargos

Start with the sand top and black cargos. Activate the outline heart beside
the fashion score and personal rating. The code checks the complete
`outfitKey`, including applicable hem and outer identities, rather than only
the two visible product names. It appends that exact outfit, writes preferences
and fills the heart. Activate it again to remove only that identity; another
saved hem and its personal rating remain independent. The accessible name
changes from "Save outfit" to "Remove outfit from Saved", with `aria-pressed`
carrying the toggle state. Keyboard activation follows the same path.
Reload. `loadPreferences` parses the JSON, validates garment categories and
saved-look IDs, and returns it. The outfit desk then reconstructs its two
raster cards from the inventory. No image bytes are stored in preferences,
and the unchanged storage key preserves compatible V1 saved outfits.

The whole desktop preview is a two-row grid: the caption and score/heart/hem
controls take their actual content height; the complete photograph receives
the remaining space with proportional containment. A fixed caption allowance
became wrong as the controls grew, and a full-basis flex item turned a small
hem selector into a large block. A44px selector no longer owns the whole
column. The redundant outer selector is removed, not hidden; Styles and
Collection remain the composition routes. At1440x900,1366x768 and1280x720,
regressions check actual rectangles, clipping and attempted scrolling in
Collection and Look for both hems. Narrow reading remains natively scrollable.

Containment also needs a width budget. At768px the three-column Look layout
left score buttons only44px wide after adding the heart. The tablet rule now
reserves300px for the middle photo/caption column while allowing the side
columns to shrink. The701/768/1050px regression measures actual button text,
targets, edges and alignment; it does not hide labels or reduce type to pass.
Selection boards remain a different layout: their scene has natural height
and max-content rows rather than inheriting the photograph's remaining-height
rule. Otherwise a long board can cross its caption despite a contained image.
Source S164 records the actual failed census and subsequent qualification.

Keyboard readiness has its own boundary. A rating save can still own an open
modal while IndexedDB completes; the rest of the page remains inert then.
The heart regression waits for dialog closure, the new rating and returned
focus before moving focus and pressing Space or Enter. A visible heart alone
does not prove keyboard input can reach it. This fixes the test's ordering,
not an invented runtime persistence defect.

Today's Pick must also choose its picture by availability, not by garment
family. A deterministic carpenter fixture exposed an older dispatch that
prepared templates only for outerwear and standalone costumes. The current
route preserves an exact editorial when one exists; otherwise it asks for
the supported outfit's existing photographic quick look. Construction
disclosures remain visible with the recommendation notes, outside the
photograph frame. Leaving them in the frame's flex column compressed a
phone photograph to250px. Two explicitly eligible identities now exercise
both native editorial and masked-photograph geometry, themes and keyboard
actions, rather than hoping a random choice reaches both renderers.
Source S165 records these failures and the separately scoped qualification.

The historical-lighting regression needs that same explicit image choice.
Leaving its Today selection random sometimes returns a masked photograph
while the final assertion requires a native image. The test now shares the
private-state seeder, permits one known editorial, and checks its exact
identity before retaining the original no-relighting assertions. This does
not make the product's suggestions deterministic. History coverage also
separates a fresh two-day lifecycle from restoration of those two recorded
days before two more selections. All four daily reloads and the unavoidable
repeat remain checked without putting four full page journeys inside one
30-second case. Source S166 distinguishes those local qualifications from
the replacement release.

That release now has its own evidence. Exact source824cca9 passes all275
discovered browser identities once across eight hosted jobs, then deploys.
The actual public HTML selects that build's bundles;95 changed public assets
match committed source, with five JSON newline-only differences recorded.
Seven disposable public-browser journeys separately cover the new carpenter
routes, complete short-laptop preview, tablet labels, exact Saved heart and
both Today picture types. Source S167 records delivery. None of these checks
establishes owner appearance approval, calibrated fit or a renewed PDF edition.

Personal badges keep numeric values and accessible labels while adding five
distinct colour treatments. Their palette is a conservative implementation:
the owner's recalled earlier mapping could not be recovered. Bounded contrast
checks in both themes and system colours in forced-colour mode do not turn
that choice into human acceptance. Source S163 separates the current local
evidence from later hosted and public delivery.

The invariant is that every stored outfit still refers to a known top and a
known bottom. A JSON parse alone is insufficient: syntactically valid text
can name an absent garment or swap categories. The validator checks meaning
at the boundary where untrusted persisted data becomes application state.

### Changed-condition retry CH04-R01: the storage quota is exhausted

The same save action now throws from `setItem`. The in-memory outfit remains
usable, but a visible notice says changes work for this visit only and asks
the visitor to export before leaving. Console diagnostics retain the actual
failure. There is no promise that a successful-looking button establishes
durable storage when that write failed.

<a id="ch04-q01"></a>
**CH04-Q01.** Why should corrupt saved data show a notice even when the starter
outfit can be displayed successfully? [Read the explanation after trying.](#ch04-a01)

## Isolation without pretending to have a backend

The automated browser suite uses disposable profiles, not the owner's normal
browser. Each test has its own page context and storage. A separate local port
helps avoid origin overlap, but the important property is the disposable profile.
No tests read user history, operate a logged-in wardrobe tab or restart a
shared browser.

Two real tabs can still write preferences independently. V1 uses last-write
behavior and does not implement a storage-event reconciliation protocol.
This is acceptable only within its explicit single-browser, lightweight scope;
it is not collaborative editing. A future sync feature needs versioned state,
conflict handling and clear ownership, not a "cloud" label on local storage.

The magazine entrance and skip link transfer focus into the issue or inventory,
not just scroll the camera. Buttons remain keyboard-operable, the information
dialog closes with Escape, and the theme toggle contains sun and moon icons.
Reduced motion removes smooth scrolling and transitions. These affordances are not a claim
of exhaustive screen-reader or accessibility certification.

## A changed control must preserve the old choice

The garment-background control now runs from0 to200. This is a finer control
scale, not a claim that physical transparency exceeds100 percent: its backing
alpha is `1 - value / 200`. Thus0 is opaque,100 is halfway and200 is clear.
The photograph remains opaque. Only an independent backing beneath the
garment or the complete garment board changes, allowing the aligned wallpaper
to show through without fading white fabric, contours or names. Boards use one
backing, not one translucent rectangle for every piece.

An unmarked saved50 used the earlier0-to100 scale. Reading it as new50 would
change its alpha from0.5 to0.75. `loadPreferences` instead returns100 plus
`garmentTransparencyScale: 200`; subsequent saves preserve that marker so
reload cannot double it again. Other preferences and private photo overrides
retain their identities. Unsupported markers, out-of-range values and
fractional new-scale values fail visibly rather than becoming silent defaults.
Reduced transparency and forced colours still take priority over the slider.

The browser regression must also separate source pixels from displayed pixels.
An opaque3x3 source patch can blend with transparent neighbours when the image
shrinks. `garment-transparency.spec.ts` derives the actual contain scale and
requires an opaque source neighbourhood large enough to cover the rendered
sample, then samples its centre. This keeps the white-cloth contour check
meaningful without increasing its existing three-channel tolerance. The
focused Edge pass establishes that bounded case, not every browser or the
outcome of a later hosted release. See source S162.

**Worked retry CH04-R03:** compare two saved records, both containing100.
Without a marker the legacy value means clear and migrates to200; with the200
marker it means halfway and stays100. The number alone is not the state:
the interpretation version is part of the boundary. The domain migration
cases and disposable-browser reload case exercise both sides of that boundary.

## Move a workspace without rebuilding its state

The five main tabs are Collection, Styles, The look, Compare and All outfits.
The Look navigation spans the available workspace, while its desktop content
keeps the existing three-column arrangement. Pairings now lives under Tools.
`Tools` receives the original Pairings element and a pager-refresh callback;
each tool render reparents that same element instead of reconstructing it.
This keeps selected mood, locked piece, recommendation, listeners and pager
position together. Legacy `stylist` navigation forwards to Tools Pairings.
An unrelated private action must not leave the moved controls disabled.

The same preservation rule applies to the shacket crop, but in image space.
Removing33 columns at each side leaves534x800 pixels. Photo and masks use
that same rectangle, canvases use the registered dimensions, and check
patterns add the original x offset before calculating their colour. Cropping
only the photo would misalign the masks; stretching the centre back to3:4
would distort the person. Historical URLs and full native masters remain.
Exact pixel comparisons establish retained-pixel equality, not personal fit
or human appearance acceptance. Source and local evidence: S161.

## Failure is part of the interface

There is no live WebGL subsystem in Issue 02. Each raster photograph has an
image frame and a hidden failure message. The root's capturing `error` listener
handles later rerenders as well as initial images; a failed image exposes its
message without disabling selection or save/export. Capturing matters because
an image's error does not bubble like an ordinary click.

For example, block the editorial files in a disposable browser context. The
page must explain the unavailable photographs while the top/bottom IDs continue
to change correctly. A successful image response and a successful state update
are different contracts, so neither should stand in for the other.

Likewise, an available photograph does not establish saved-state durability.
Storage and image failures are named at their own boundaries, rather than
silently converted into a claim that the failed subsystem is healthy.

## Answer and cumulative exercise

<a id="ch04-a01"></a>
**CH04-A01.** Showing a starter outfit hides neither the loss of the visitor's
saved choices nor the risk that the next save replaces unreadable data. A
notice preserves that distinction and gives the person a chance to respond.
The browser suite deliberately injects corrupt JSON and checks the notice.
[Return to CH04-Q01.](#ch04-q01)

**CH04-R02.** Recall chapter 2's empty filter result. The shared principle is
the same: preserve useful surrounding behavior while naming the exact failed
contract. Explain why automatically choosing a different top and silently
discarding invalid saved data violate that principle in different ways.
Evidence: S02, S04, S05 and S06.
