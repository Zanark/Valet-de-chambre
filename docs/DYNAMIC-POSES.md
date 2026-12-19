# Movement without losing the clothes

## Current state after the rejected-cover rollback

The owner rejected the matte/inset cover design. A full-bleed cutout/new-room
proposal failed because benches, walls, steps and foot contact belong to the
pose; removing that support made people float or lean on nothing.

All57 original clean/cover pairs are now restored byte-exactly. Three selected
anchors remain unchanged;54 other historical originals are active. The22
previously qualified newer photographs, their covers and source crops are
retained together privately, not mixed with old covers or claimed active.
32 outfits still lack qualified replacement photographs. Their earlier
qualification is not revoked, but matching acceptable full-bleed editions
remain unfinished. The public review manifest remains global-false.

## Later correction: a pose belongs to one pictured outfit

On18December the owner rejected the repeated seated family previews and
explicitly required that a pose used by one outfit not appear on another.
This is a catalogue-wide visual requirement, not just four different family
cover names. A recolour, mirror or different head angle is not a new body pose.
The same outfit can reuse its pose in its clean/cover editions and repeated
UI appearances; historical private aliases do not require new photographs.

The three just-selected photographs remain locked anchors: sand beneath
charcoal with black cargos, lilac with black cargos tucked, and white over
lilac with blue denim. Existing decoded-image comparisons match the supplied
pictures exactly. Other distinct outfits must not borrow their poses.

Contributor and garment-onboarding instructions now require an actual
whole-catalogue pose review, with garment construction, complete subjects,
matching editions and truthful provenance retained. The qualified local subset
initially replaced22 clean photographs and derived matching matte covers.
Three exact selected anchors stay unchanged;32 original photographs remain
unresolved. `sources/editorial-pose-review.json` records that disjoint partition
of57 canonical outfits and explicitly sets `catalogueWideRuleSatisfied:false`.

Actual review rejected altered clothes and ornamental denim, including
provisional approvals reversed after enlarged inspection. One offered
white-tee/blue-jeans/light-olive picture was held because its wall-supported,
crossed-ankle silhouette nearly repeats the retained
sand-tee/blue-jeans/tucked photograph. Only approved individual source crops,
not failed neighbouring panels, enter the public catalogue.

The new subset and anchors were compared with one another; an exhaustive
comparison against all retained originals was not completed. Further production
is blocked at the producer's40-image-view ceiling, not silently reassigned to
evade it. Candidate/root build,64 domain and nine affected Edge checks qualify
integration, not catalogue-wide visual uniqueness. The remaining32 originals
and hybrid-catalogue comparison are unfinished. A policy, pose name or unique
file hash cannot prove a visually unique pose.
This maintained requirement does not retroactively alter the historical
release receipt below.

## Historical dynamic-pose release

This receipt describes the original opaque dynamic-pose release. The later
[separated studio edition](STUDIO-LIGHTING.md) reuses these sources/masks but
exports alpha and changes browser presentation. It does not retroactively
change the bytes or runtime boundary qualified by this historical receipt.

The owner's17December11:12feedback rejects the static poses and asks for
more dynamic, overlay-friendly models. The new source set uses walking
strides, pivots, lateral weight shifts, asymmetrical arms and modest torso
turns. Hands stay beside rather than across the garment panels; full heads,
fingers and shoes remain inside each frame. This is new generated photography,
not a CSS tilt applied to the old people.

## What stays the same

All160 preview paths retain their existing outfit identities:16 long-only,
16 reference short-only and128 reference layers. No runtime TypeScript,
selection, recommendation, saving, navigation or inventory logic changes.
The ten owned garments, twelve reviewed bases and explicitly unknown
half-sleeve garment/colours remain the same. The butler cover, product cards
and historical magazine artwork are not regenerated.

These are fictional adult models, prompted with the earlier dusky/brown-skinned
Indian casting direction. That is creative casting, not evidence about the
owner's identity. Native waffle/ribbed fabric remains generated approximation;
lighting and construction are not calibrated copies or fit predictions.

## Sources and actual corrections

Seven actual image-generation calls supplied six final three-person sheets.
Only existing public-safe generated product studies and, for the explicit
background edit, the first generated sheet were inputs. Private marketplace
originals and personal photographs were not uploaded for this batch.
Generation was not local inference; zero credit consumption is not verified.
Later recolouring and outfit selection make no generation calls.

The first sheet ignored the flat-background instruction and had a dark
grey/green halo behind one figure. The clipped-source safeguard rejected that
mask. An explicit background-only edit supplied a cleaner magenta source.
Even the final backdrop is assessed from its pixels, not presumed perfectly
uniform because the prompt requested it.

Equal-third cropping also risks cutting a moving shoe that extends a little
past a nominal panel edge. Connected-person extraction isolates each complete
figure instead, then fits it into a600x800 paper frame without stretching it.
Its crop must not touch the actual sheet edge.

The first mask contact review found holes in black trousers. A later attempted
brightness-or-saturation rule also damaged dark hair: high relative saturation
does not make a dark reflection into bright chroma. The final source-specific
background rule requires bright magenta as well as hue/saturation. Authored
hair/trouser pixels preserve regressions that the first rule would lose.
Small below-shirt colour noise also entered a green mask. Strong cloth-colour
cores, minimum components and a small edge neighbourhood exclude that noise
while retaining the separate exposed sleeves and collar. These thresholds
belong to these sources, not a universal human-segmentation service.

Some initially guessed hand/raised-sleeve sample coordinates landed just off
the person. Reading their actual source pixels corrected the coordinates
instead of weakening the protected-point checks. Every source has independent
protected samples; recoloured sources also have positive cloth samples.
Historical crossed-hand, sleeve and face checks are retained separately.

## Reproduction and bounded review

`scripts/render-dynamic-previews.py` reads the public-safe lossless source
crops and authored metadata under `public/editorial/combinations/sources`.
No original private PNG sheets are needed for a normal rerender. Separate
person, single-cloth, inner and outer masks preserve protected pixels.
Linear-light recolouring verifies exact equality outside each changed mask
before lossy WebP encoding. Both smooth layers are tinted independently;
native textured inners are not painted as part of the outer.

An actual rerender reproduced all160 output hashes exactly. The historical
combination renderer now refuses to overwrite a dynamic-pose edition.
Its old source/mask assets remain historical regression inputs, not active
poses silently relabelled as new.

Build,24 domain tests and all33 disposable local Edge cases pass. The expanded
browser case checks all18 current source masks, authored positive/protected
points, inner/outer disjointness, person containment, historical regressions
and every160 selectable image decode. The final extra dark-hair, dark-trouser
and below-shirt-noise samples also pass the focused browser case after fresh
source preparation and build. Actual review covered the six final
source sheets, mask/white/charcoal contact iterations and enlarged hair,
trouser, hand/cuff and inner/outer details. Source-specific automated checks
and agent inspection are not universal pixel perfection or owner acceptance.
Disposable desktop1440x1100 and phone390x844 production captures exercise a
new layered lateral stance and a native-texture single respectively.

Hosted publication and independent public qualification were still pending at
that local checkpoint. Book and thirty-entry journal sources are maintained;
further PDF production/review remains explicitly deferred.

## Public release

Source `718d7b1618d110a72b989a8d775da74a5f8f2077` passed hosted run
`49991198445`: build, domain/browser tests and Pages deployment all succeeded.
All33 independent public Edge cases then passed in one uninterrupted run,
including the expanded18-source mask/all160-preview decode case in47.1seconds.
Two public desktop/phone states passed geometry, visible-image and resource
checks; their actual combined contact was inspected. The desktop layer and
phone textured single show the new movement without changing the controls.

An independent bounded HTTP check matches216 public resources: all160 previews,
all18 lossless masters,18 person masks,14 clothing masks, three metadata/
provenance JSON files, the index and both runtime bundles. The reference is
the actual successful Linux Pages artifact, not assumed byte equivalence with
a Windows build.

That distinction came from real qualification failures. The first comparison
found Windows CRLF in provenance, while the served file matched committed LF
bytes and the JSON values agreed. The next comparison found a pre-existing
index title-encoding/trailing-line difference as well as line endings; simple
newline normalization did not resolve it. The index source is byte-identical
to the previous release. Downloading the exact successful hosted artifact
established the right publication reference instead of weakening the checks
or changing unrelated application code. All216 resources then matched.

This qualifies publication, not owner appearance acceptance, calibrated fabric
colours, personal fit or the deferred book/journal PDF proofs.
