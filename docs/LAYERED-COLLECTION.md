# The layered collection

Source and local qualification cutoff: 16 December 2026, 23:56 IST.
Publication is recorded separately below. Tests and agent inspection do not
establish the owner's aesthetic acceptance or physical fit.

## What changed

The owner supplied a brown waffle full sleeve, olive vertical-rib full sleeve
and greyish-white vertical-rib full sleeve. The brown reference shows a Henley
placket. No brand, fabric blend or new size was inferred. The original five tops
remain L; the three new tops and both lower sizes are unknown. Eight tops and
two lowers now produce sixteen authored pairs. Existing garment IDs and saved
outfit schema remain valid.

The supplied streetwear reference establishes the silhouette for all tops:
long-sleeve inner tucked into trousers, oversized charcoal short-sleeve outer
left untucked. The assistant conservatively keeps that outer, white sneakers and
reference watch outside owned inventory, and labels the distinction in the UI.
The hidden tucked hem is a styling intention, not a photograph proving a tuck.
The existing cover, no-scroll layout, keyboard access and parked-3D boundary stay.

The later request was to favor dusky-skinned models, preferably Indian,
henceforth. Future fictional adult casting follows that direction. This source
batch was generated before that request; it is not retroactively called Indian,
and no existing model's skin is darkened to imply compliance.

## Images and actual attempts

Four actual image-generation calls created two three-person textured sheets,
one two-person smooth-inner sheet and one three-garment product sheet. The
authorized garment/style references were inputs for this batch, unlike the
earlier text-only magazine assets. Reference originals are not public assets.
Generated source IDs and the exact boundary are in
[`PROVENANCE.json`](../public/editorial/PROVENANCE.json).

Six textured previews retain their generated waffle/rib pixels. Only the two
smooth-inner bases are locally recoloured into five palettes each. Separate
person, inner and outer masks prevent treating the whole layered outfit as a
single shirt. Original smooth tops do not inherit waffle/rib textures.
The pipeline preserves full-body proportions; background extension does not
stretch the person. All sixteen previews are 600 by 800 pixels.

Not every generation instruction succeeded. The textured denim sheet has
gradient backgrounds instead of requested flat cyan. Experimental person
segmentation then removed brown sleeves: colour similarity with the background
made the cutout destructive. The final images retain that source background,
trim sheet gutters and extend edge background columns instead. This is a
deliberate limit, not a claim that the flat-background request succeeded.

On the flat-background sheets, hue and saturation alone also misclassified
dark denim/black folds as cyan. Saturation is relative: a near-black pixel with
little red can still be highly saturated. Requiring bright, strongly saturated
cyan (`S > 180`, `V > 160` in OpenCV's 0-255 channels) protects those folds in
these particular sources. It is not a universal background-removal threshold.
The new source-specific sleeve/collar masks protect face, hands, outer tee and
trousers; historical marked-sleeve/face regressions remain intact.

The first new browser fixture called source point `(400,750)` cloth in the denim
pose. Its actual RGB `(2,231,253)` was background between the legs. The fixture
now uses verified cloth at `(380,800)` for both poses. No mask assertion was
removed. A packing fixture also initially expected all ten garments to be
selected; seven tops and two bottoms already cover its fourteen days. The test
now checks that nine-piece optimum and separately round-trips a ten-piece
snapshot including a spare.

## State and capacity

Laundry capacity derives from inventory length; blocked-pair capacity derives
from the actual pair set. Packing inputs and saved snapshots admit ten pieces,
without rejecting old seven-piece data. Exhaustive search now considers at most
1023 nonempty subsets, not 127. The UI explains that unowned illustrated layers
are not part of its packing list.

The image-only README stays five linked magazine pages. Its collection,
sixteen-pair cover lines and layered lookbook are refreshed; the readable guide,
affected teaching chapters and separate narrative diary are maintained.
Book/journal rendering and page review remain explicitly deferred.

## Qualification

`npm run build`, fifteen units and twenty-six disposable installed-Edge cases
pass locally. The new cases inspect current source-mask pixels, layer
disjointness, protected cloth/skin, all sixteen image decodes, unknown-size
cards and new-garment persistence. Existing browser cases still cover private
photos/backups, write failures, cross-tab conflicts, keyboard access and no
document/panel scrolling at the four named desktop/phone viewports.

Agent inspection covered one consolidated sixteen-look/three-product sheet,
the eight-source mask/background sheet and refreshed magazine compositions.
These are bounded inspections, not universal pixel correctness or owner review.
The README renderer passes image decoding, licensed-font, geometry, image-only
Markdown and destination checks; its five images total 529312 bytes.

No runtime inference, account, subscription, downloaded model, remote font,
new dependency or processing service was added. Source generation was not
local inference, and zero generation-credit consumption is not verified.
Selecting an outfit and processing private photos make no new generation calls.

## Publication

Source `2a39cf61717d149c5a948423edb6e33431e7b425` is publicly deployed at
https://zanark.github.io/Valet-de-chambre/. Its exact hosted
[run 49873165858](https://github.com/Zanark/Valet-de-chambre/actions/runs/49873165858)
passed the build, fifteen units, twenty-six Chromium cases and Pages deployment.
All twenty-six independent disposable Edge cases also pass against public HTTPS.

On 17 December 2026, sixty-nine public application, image, mask, provenance and
font resources (5488184 bytes) exactly matched that run's qualified Pages
artifact. The initial local-dist comparison retained four text mismatches:
three CRLF-only differences and generated HTML with line-ending/blank-line
differences. The other sixty-five local files were already byte-identical.
Reading the actual CI archive established the correct deployed byte baseline;
no hash assertion was relaxed. The title's UTF-8 bytes were checked separately
after a terminal display made the same em dash look different.
All seven remote README/guide/image Git blobs also match the published source.

Workstream 09 is complete. These technical observations do not establish owner
appearance acceptance, exact garment fidelity, physical fit or free generation.
