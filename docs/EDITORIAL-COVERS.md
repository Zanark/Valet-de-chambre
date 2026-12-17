# Two editions of one outfit

## What changed, and why

The owner rejected the enlarged navbar logo, cropping, overly dramatic rooms
and a wide preview filled with a blurred duplicate photograph. The replacement
is a bounded full-body 3:4 cover with breathing room. Its generated masthead is
the requested **VALET / de / CHAMBERE**, while the application retains its
existing Valet de chambre identity. Headlines use the actual outfit name:
**Texture after dark** is the brown Henley/black-cargo outfit, not every cover.

The owner then clarified that typography belongs only in the main preview.
Styles, Saved and Today's Pick therefore retain separate clean photographs.
Letters are not hidden by cropping, CSS masks or an overlaid blank rectangle.
The clean and cover photographs are generated counterparts; removing letters
can also change small details, so they are not claimed pixel-identical.

![Generated brown Henley magazine cover](../public/editorial/combinations/covers/brown-waffle--black-cargos--tucked.webp)

The Henley/black-cargo preview is a fictional editorial, not actual-wear
photography. Its outfit-specific headline is generated into the picture;
real interactive controls remain outside it.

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

The earlier75px desktop logo was rejected. The replacement is28px versus the
original25px, inside fixed92px desktop,86px intermediate,88px phone and64px
short-window header tracks. Shared inner gutters remain; the change does not
reintroduce cramped surfaces or alter the glass slider/theme control.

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
