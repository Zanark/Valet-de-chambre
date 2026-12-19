# Two editions of one outfit

## Larger navbar logo, same outer frame

The19 December18:14:59.427+05:30 request explicitly enlarges the navbar
logo by1.5 without enlarging the bar. This supersedes the earlier modest
28px treatment below, not the photographic cover artwork or exact spelling.
The single-line wordmark now uses42px instead of28px,27px instead of18px
in short windows, and `clamp(18px,5.7vw,30px)` instead of
`clamp(12px,3.8vw,20px)` on phones. Every term is multiplied by1.5;
the letters are not horizontally squashed or transformed.

The available space does not grow with the lettering. The two-row header
arrangement therefore starts at1280px, but retains92px above the existing
1050px breakpoint. Intermediate, phone and short-window heights remain
86,88 and64px respectively. The intermediate brand row uses tighter leading;
the outer frame and the navigation's44px targets stay unchanged.

Narrow and short headers keep a44px theme button around the complete
sun/moon scene, uniformly scaled to42 by24px. The redundant visual theme
label is hidden there; its accessible switch label remains, and forced
colours retain the visible text alternative. The menu keeps its44px target.
Only the header's inner inset reduces to8px at400px and below, avoiding a
logo/control collision at320px without changing the bar's width or the
other surfaces' padding. Short windows at760px and below also use a
fluid inner header inset, zero inter-control gaps and normal tracking
with wrapped labels. The wardrobe label has a50px minimum target: its
actual45.19px longest word does not fit the generic44px target with
padding. All other targets retain at least44px; no font is reduced.

A transform-only logo enlargement would leave its old layout allocation
and cover neighbouring controls. A disposable prototype instead measures
the actual enlarged font and responsive arrangement. The regression checks
eighteen viewport/breakpoint boundaries in both themes, including568x320,
exact font ratio, unchanged bar bounds, complete lettering and every
navigation text fragment, nonoverlap and44px controls.
The previous keyboard/navigation/padding case remains, with only its
superseded small-logo assertions deliberately updated.

Build and85 domain cases pass. Both final affected compiled-candidate
browser cases pass together11.910s. The new assertion fails the actual old local
build at2457px: expected42px, received28px. The first attempt passed a
Windows path to Playwright's regular-expression file selector and selected
zero tests; that is retained as a harness error, not a regression result.
The first fifteen-size pass missed a600px landscape collision. Stop its
superseded full run rather than keep testing stale output; expand the
matrix before correcting the layout. Label-range checks then expose the
longest word even after control boxes fit. Preserve both failed focused
results and the disposable probe's invalid media-query syntax, rather than
weakening the label assertion or mistaking ignored CSS for a valid repair.
The corrected media rule and measured50px target pass the expanded matrix.
The final full invocation passes156/157 in774.614s. The remaining case
cannot create Edge's page context before its body starts; the cause is
unproven, not attributed to the logo or to a warning in the launch log.
That exact unchanged case passes in a fresh4.330s invocation. Qualification
independently matches all157 successful case identities across both retained
reports, with one worker each and no automatic retries/skips/flakes; this
is not described as one completely green local invocation. The original
833-visit census remains intact.

At18:56:33.501929,650 verified files are promoted assets-first before the
atomic local entry switch, preserving686 older resources and owner31620.
Both local hostnames match entryc7e7336a, JS60517163 and CSS0ba8e6c1.
Both affected actual-local cases pass11.761s. Published application
1b6602109e0e47e2fb02022cdd7787a9df7541dd then completes exact
Pages50493221773:85 domains and all157 hosted Chromium cases pass22.2m
in the hosted invocation, followed by successful deployment. Both actual
public HTTPS cases pass13.335s, independently matching the same two IDs.
Public entryadd91044 CR-normalizes to localc7e7336a; both compiled bundles
match exactly. This is a bounded three-resource/two-public-case check,
not a whole public artifact or full157 public-browser audit.

The owned4185 preview is stopped. At19:24:05.644235, all650 candidate
files match the protected served copy and contain no reparse points;
removing that exact duplicate reclaims140354739 bytes. Protected31620
and the user's browser are untouched. No new image inspection, owner acceptance or frozen book/journal
edition is claimed; maintained bookS93/journalv78 are separate sources.

## Current correction: the word changes, not the photograph

The renewed19 December request is implemented as56 immutable, word-local
derivatives in `public/editorial/brand/v1`. The57th current cover is the already
correct native Pastel edition; it remains byte-identical. All57 active headers
read **VALET de CHAMBRE**. Clean photographs and product pictures stay unlettered.
The historical images and their original receipts remain truthful archives,
not the active cover routes.

`scripts/repair-editorial-mastheads.py` stages the correction locally. It removes
the old word's raster ink within its declared region, draws CHAMBRE with the
repository Bodoni font and preserves central head occlusion. The four Henley
covers with a small right-aligned word retain that layout; they are not forced
into the other covers' two-large-line composition. The original VALET/de,
outfit headline, photographic room, pose, furniture and complete shoes are not
recomposed. No mat, inset, category footer, crop or enlargement is introduced.

The output is lossless WebP at the original600x800. Every decoded pixel outside
the declared word region is exactly equal to its source, including in Edge's
actual image decoder. This invariant is stronger and narrower than claiming
the entire file is unchanged: the word and its immediately underlying room
pixels necessarily change. It does not certify every pixel inside that region
or repair unrelated garment defects.

The shared `editorial-assets.ts` resolver uses `editorial-brand.json` for paths
and byte-derived revisions, with the independent native-quality edition taking
precedence. UI covers and both exports therefore follow the same identities.
`brandCorrectionReceipt` accompanies the coverage ledger. Old URLs remain
available for existing tabs and historical provenance; a new entry loads the
corrected namespace instead of ambiguously replacing cached old files.
The old rollback verifier remains byte-identical to its pinned historical
guard. Its retained spelling-blocked output describes that rollback edition,
not the separately verified current derivatives.

All57 upper-header cells and four complete cover thumbnails were inspected in
one bounded contact. The full examples cover Henley, single-top, layered and
half-sleeve styling; no missing letter, obscured face or new framing defect was
observed at that scale. This is not57 renewed native full-photo reviews or
owner acceptance. Windows OCR recognizes the exact new word in28 of56 complete
corrections and no old CHAMBERE; its incomplete result is explicitly not the
spelling acceptance criterion. Regular Bodoni hairlines also failed isolated
browser/font OCR; a one-pixel deterministic stroke improved the control rather
than treating font loading as proof of readable lettering.

Build73 domain/full124 production and four actual5173 cases pass. The first
full run's112/124 result exposed stale cover-route assertions and an old-only
missing-image intercept, not permission to accept either cover namespace.
Those exact expectations now use the corrected route; failure coverage blocks
the new namespace too. At04:30:53 the existing local server received an
assets-first atomic entry update, with650 candidate files and120 HTTP identities
verified across localhost/127.0.0.1. Historical URLs and the owner browser remain
untouched. Workstream47 records recovery details and exact runtime identity.
README screenshots,
frozen book/journal editions, public deployment, global pose uniqueness and
the28 remaining cargo-photo construction repairs are separate work.

The [19 December image-quality correction](EDITORIAL-IMAGE-QUALITY.md) adds a
native standalone clean/cover edition for untucked lilac/blue jeans through
an explicit immutable asset route. Historical files described below are still
retained byte-exact, but this one active UI/export identity now resolves to the
new pair. This is not a global spelling/pose or appearance-acceptance claim.

## Owner correction: preserve the magazine, not just the spelling

The owner explicitly rejected the first correctly spelled presentation:
its cream mat, inset photograph, small dark masthead, sans-serif caption and
category footer changed the established luxury cover into a catalogue card.
The lettering and clipping checks below describe that rejected intermediate
edition. They are not visual-design approval.

The supplied reference requires a full-bleed photographic architectural room,
oversized warm-ivory high-contrast serif VALET and CHAMBRE lines, a small italic
de between them, and a tastefully overlaid serif headline. No mat, inset
rectangle, category label or extra copy belongs on the cover. The historical
prompt's CHAMBERE spelling does not undo the owner's separate exact CHAMBRE
correction. Actual outfit titles remain attached to their own outfits rather
than copying the Henley headline onto every garment.

The repair must preserve complete shoes, unobstructed faces, actual garments
and distinct poses. Simply printing a large masthead over a tightly cropped
clean photograph would introduce another defect. A full-bleed cutout/new-room candidate failed: removing benches, walls, steps
and foot contact made otherwise unchanged poses unsupported. A surgical
letter-only review also found text/head intersections and four Henley covers
without safe oversized replacement space. No retouch was qualified or applied.

### Historical local restoration,18 December

All57 historical full-bleed covers and matching clean photographs are restored
byte-exactly. The selected3 anchors remain unchanged;22 newer clean/cover/source
editions are hash-verified and held together privately. The wider Preview,
chosen family portraits, garment imagery and private state are not rolled back.
Candidate/root build and65 domain tests pass;114 actual served historical image
hashes and the exact compiled entry/JS/CSS match. This qualifies restoration,
not new artistic acceptance.

**The archived historical CHAMBERE lettering remains wrong.** At that recovery
checkpoint, correct CHAMBRE spelling and the newer pose rollout remained blocked.
The19 December word-local edition above supersedes the active spelling status,
not the archived bytes or unresolved pose rollout. The matte exporter refuses
publication; its read-only rollback verifier is not a spelling-repair tool.
Do not silently reintroduce the rejected layout or claim that rollback fixed
the typography.

## Rejected intermediate: deterministic spelling, wrong presentation

The owner's later explicit instruction supersedes the earlier artwork brief:
image mastheads must spell **VALET de CHAMBRE** exactly. The old exporter
recorded CHAMBERE, which was also observed on existing covers. Generated
lettering is no longer trusted.

`scripts/render-editorial-brand.py --root <qualified-candidate>` builds each
current cover from its exact clean photograph. Repository Bodoni and Inter
fonts draw the masthead and existing outfit caption locally. A reserved header
and footer keep lettering outside the aspect-contained complete photograph;
this is not a blank patch hiding incorrect letters on an old cover. Clean
editorials and garment-only photographs receive no unnecessary branding.
Resizing into the cover frame is not pixel-identical to the source photograph,
but the recorded source hash binds the same outfit and pose.

The first render correctly refused a masthead whose actual font bounds
overlapped the second line. Reducing the measured masthead size and retaining
the explicit bounds guard resolved it before any candidate files were written.
All57 current covers are opaque600x800 images. Their separate
`sources/editorial-presentations.json` receipt binds exact clean inputs, font
and renderer hashes, lettering bounds and output hashes. Existing historical
source sheets/receipts retain their truthful original hashes. The historical
paired exporter refuses to overwrite batches with active presentation
replacements; it cannot silently restore the misspelled covers.

Candidate build/63 domain/nine affected Edge checks pass. An actual57-header
contact and two complete covers were visually inspected: no masthead spelling,
clipping or overlap defect was observed. Only those two full covers received
that renewed visual review; complete-photo input identity is separately
verified mechanically. Exact promotion, root build/63 domain/six live checks
and all57 served5173 hashes pass. README image refresh and the independent
whole-catalogue pose replacement remain active; no public release, new frozen
PDF review or owner appearance acceptance is inferred.

![Current full-bleed Henley cover with corrected CHAMBRE lettering](../public/editorial/brand/v1/brown-waffle--black-cargos--tucked.webp)

The current Henley cover preserves the original luxury composition with its
word-local masthead correction. It depicts fictional styling, not
actual wear or measured fit; interactive controls remain outside the picture.

## Historical paired-generation brief

The owner rejected the enlarged navbar logo, cropping, overly dramatic rooms
and a wide preview filled with a blurred duplicate photograph. The replacement
was a bounded full-body 3:4 cover with breathing room. Its then-requested,
generated **VALET / de / CHAMBERE** masthead is superseded by the explicit
correction above, while the application retains its
existing Valet de chambre identity. Headlines use the actual outfit name:
**Texture after dark** is the brown Henley/black-cargo outfit, not every cover.

The owner then clarified that typography belongs only in the main preview.
Styles, Saved and Today's Pick therefore retain separate clean photographs.
Letters are not hidden by cropping, CSS masks or an overlaid blank rectangle.
The historical clean and cover photographs were generated counterparts; removing letters
can also change small details, so they are not claimed pixel-identical.

## Casting and production

The explicit casting brief is four distinct fictional adult Indian men, one
for each named application style family. "Each style" is implemented at that
family boundary, not a different man for every trouser or hem variant.
Nationality is part of the fictional brief, not inferred from skin or features.

| Family | Distinguishing casting direction |
|---|---|
| Single-top casual | Cropped curls, short full beard, angular cheekbones |
| Henley casual | Swept-back waves, narrower face, light stubble |
| Skater fashion | Ear-length waves, clean-shaven face |
| Oversized Half Sleeve | Short textured hair, square jaw, neat moustache |

`sources/editorial-casting.webp` retains the generated four-portrait reference.
Fifteen batches provide 57 clean photos and 57 covers. Seven long-sleeve
batches contribute28 compositions, three half-sleeve batches12, four old
layer batches16, and the new white/lilac/denim layer contributes one.
Every deliverable is600x800. Rooms retain blue, sage, terracotta and burgundy
variation with controlled light rather than competing scenic spectacle.
Poses vary, but natural gestures recur; uniqueness is not mathematically proved.

`scripts/render-editorial-covers.py` requires matching full-resolution, even,
exact3:4 source dimensions. These outer dimensions do **not** locate individual
panel boundaries. The reviewed rectangles in `editorial-panel-layouts.json`
bind each edition to its input and retained-source hashes. Changed sources,
out-of-bounds or overlapping panels fail explicitly rather than reverting to
mathematical quadrants. Each panel is proportionally contained inside600x800;
small solid edge-colour insets preserve the entire reviewed panel without
stretching people or cropping feet to fill the frame. The exporter records
both source rectangles and output content rectangles.

After reviewing source-specific boundaries,
`python scripts\render-editorial-covers.py --reexport` regenerates the current114
outputs from retained sheets. It does
not rewrite the retained sources or original input provenance. The generated
title catalogue still records only exported pairs; output hashes additionally
generate `src/editorial-image-revisions.json`. The shared `editorialAsset()`
URL resolver adds these revisions in the main view and tool galleries without
changing outfit IDs, ratings, saved keys or private-photo data URLs.

The historical `editorial-scenes.json` still identifies the older52-photo
edition. Its output hashes describe that edition, not the overwritten current
paths. `editorial-covers.json` supplies the current clean replacements and cover
hashes; the older source sheets stay retained. An overlay is not permission
to rewrite an old receipt and pretend it always described today's bytes.

## A new owned garment is not an alias for an old study

The owner supplied the white waffle half sleeve and said that all supplied
half sleeves have waffle texture. The inventory now contains12 garments:
seven long sleeves, three half sleeves and two lowers. Only the original five
tops retain knownL sizing; other sizes remain unknown.

The new garment is `white-half-sleeve`, with owned outer key `cloud-white`.
Historical key `white` remains an unowned reference. Supported new imagery
contains four standalone white hem/trouser options and exactly
`lilac-tee + white-half-sleeve + blue-jeans`. Other cloud-white layers are
rejected rather than borrowing this image. The blue-denim Skater gallery
leads with that light combination; charcoal and olive alternatives and old
images remain. Cargo does not silently acquire an unsupported white outer.

Five new subjective assessments accompany these five compositions. Earlier
component points, saved keys and personal ratings remain unchanged. Models,
rooms, lighting and typography earn no fashion points. A gallery preference
does not manufacture a private rating or globally ban all earlier denim looks.
Changing diary/calendar top or bottom clears incompatible restricted-layer
metadata before submission, so a supported edit can remain a plain outfit.

## Interface boundary

`outfitImage()` remains the clean illustration resolver. `outfitCoverImage()`
selects the corresponding cover only when the generated catalogue contains it.
Historical unowned studies honestly fall back to their original art.
`outfitEditorialTitle()` supplies the matching cover caption. Exact outfit
identity remains independent of either image path; no private schema migrates.

The main preview has no blurred photograph extension. An independent bar below
it places the real fashion-score button left, caption centre and personal-rating
button right. Save and the fictional-art disclosure remain below. Native
keyboard actions and existing dialogs retain their actual handlers.
The cover sheet can scroll if its text outgrows the reserved space; narrow
layouts place the bar below the rail/photo row, not over the model.

The earlier75px desktop logo was rejected. At that checkpoint the replacement was28px versus the
original25px, inside fixed92px desktop,86px intermediate,88px phone and64px
short-window header tracks. Shared inner gutters remain; the change does not
reintroduce cramped surfaces or alter the glass slider/theme control. The
later explicit1.5x request above supersedes this historical logo size.

## Attempts and evidence boundary

The next owner screenshot exposed a real production defect, not merely a
gallery overflow. Its older layered-white source is1024x1536, but the row
divider is near736 rather than768. The old crop ended at764, retaining the
divider and part of the next scene. The screenshot matches that historical
art; whether it was served by deployment or a cache was not investigated.
The newer sheets also have unequal boundaries: charcoal/lilac rows divide
near718, not724; the sand cover contains an explicit white divider band.
Those source-specific seams now sit outside the reviewed crop rectangles.
Historical sources/receipts are preserved, not re-exported over current art.

The correction regenerated all114 current assets and the white-waffle
thumbnail. Asset-only readback checked dimensions, output/source hashes,
reviewed bounds, proportional containment and revision-map correspondence.
Two labelled contacts were visually inspected across all57 clean photographs
and57 covers: no neighboring-scene strips were observed at that contact scale.
This does not qualify every detail at native resolution or establish current
browser/public deployment state. The earlier hashes and3:4 checks had passed
while the boundary error remained; geometry and provenance alone were
insufficient visual evidence.

Initial generic-casting candidates did not satisfy the owner's Indian-model
correction and were replaced. A lilac generation accidentally nested several
people inside each panel; it was rejected and regenerated as four single-model
covers. Warm layer prompts explicitly separate the brown Henley inner from the
charcoal crew outer, avoiding the earlier wrong outer placket.

Generated denim/cargo texture can be over-articulated, some neckline details and
poses vary between editions, and exact cloth/drape/fit are not established.
Commercial product originals and private captures stay ignored in `.local`;
only generated derivatives/sources are public. Footwear and furniture are
styling, not inventory; fictional models are not personal likenesses.

Authoring readback verifies114 unique output paths/dimensions and145 hashes
across outputs, paired retained sheets and casting. Source regressions cover
ownership isolation, both editions, below-cover controls, compact header and
restricted-layer edits. They are authored, **not executed**. Application builds,
unit/browser checks, deployment monitoring and new PDF production/review remain
owner-paused. A pushed source revision is not a verified public release or
owner appearance acceptance.
