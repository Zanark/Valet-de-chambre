# Movement without losing the clothes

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
