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
exact3:4 source dimensions. It extracts exact equal quadrants and uniformly
resizes, without subject extraction or aspect distortion. It retains each
clean/cover source as lossless WebP, records input/output hashes and crop
coordinates, and generates `src/editorial-cover-catalogue.json` only from
exported entries. Some thin generated sheet-edge seams can remain.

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
