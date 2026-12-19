# Complete outfit boards, without a photograph per combination

## 20 December: garment-only cards, photographic previews in the detail

The owner rejects a drawn mannequin and clarifies the intended reuse of
photographic bases with masked garment recolouring. All outfits cards show
only garment boards and names; opening one shows the model preview.
Existing exact editorials take priority, including below3/5; unpictured
recipes use a style/hem-specific recoloured photograph. The enlarged model
and garment-board frames match, stacking instead of squeezing on narrow
screens. Failed images remain visible errors. Details retain export and
add exact-combination review navigation. New image eligibility requires a
readable, durable personal rating of3/5 or higher; no automatic generation
or removal of old art is implied. [Current template contract](OUTFIT-COLOUR-TEMPLATES.md).

The original19 December description below remains historical. The new
preview deliberately reuses one base per style/hem and trouser silhouette,
without multiplying or replacing the dedicated editorial catalogue.

The 19 December 05:49:38.272+05:30 request authorizes the previously proposed
low-credit/low-storage hybrid and actual public deployment. The owner wants
to review every current combination before deciding whether to add more
wardrobe inventory. This is implementation authority, not appearance approval.

## What to open

**20 December correction:** **All outfits** now shows155 combination cards.
Tucked/untucked are variants inside the same board, not separate outfits.
The205 rows described in the original delivery below remain exact
artwork/styling variants only. **Your tools / Unrated outfits** adds one
reviewable card and rating per combination; see
[the identity and private-data contract](UNRATED-COMBINATIONS.md).

Enter the magazine, then choose **All outfits** in the wardrobe panel tabs.
The original19 December delivery had205 styling cards for155 distinct garment sets:100 single-top hem
variants and 105 long-inner/short-outer/bottom recipes. Filters narrow by any
owned garment, full/half/layered composition, hem or model-editorial presence.
Twelve cards are mounted per page; native page selection exposes the entire
catalogue without mounting hundreds of image elements at once.

Open a card for larger product references, explicit inner/outer/trouser labels
and its styling instruction. **Use these pieces** opens the exact Collection
selection. **View model editorial** appears only for an existing photograph.
The 57 editorials retain their original identities and clean/cover routing.
Their 148 unpictured counterparts are not relabelled as generated photographs.

The 63 previously unsupported layer orders can all be reviewed as boards.
Their detail explains that the legacy model/saving/score schema does not yet
support that exact layer: using its pieces keeps an unsaved selection and the
last saved model look. No borrowed assessment, invented private key or new
automatic recommendation is introduced. Existing supported combinations keep
their exact hem and private-rating identity.

## What the pictures are, and are not

Every board references the same existing 15 realistic garment-only cutouts,
2,516,306 bytes in total. A recipe contains garment IDs, order and hem, not
another encoded picture. Adding a combination makes zero generation requests
and stores zero new board rasters. This feature adds browser code/styles and
small recipe metadata, not 205 downloaded or generated scene files.

Two-top boards put the inner, outer and trousers beside one another so every
piece remains visible. They do not claim body occlusion, worn drape, accurate
sizing or a personal likeness. Tucked/untucked cards reuse the same product
images; the label is an instruction, not a secretly recoloured/tucked picture.
No person or repeated model pose is introduced. Products remain generated
approximations, not actual photographs of the owned items.

Private local product-photo overrides are respected in cards and details,
including after reload; those pixels do not enter the public recipe/export.
Failed images show the exact garment name and an explicit error. They never
become drawings, an unrelated model photo or another colour of trousers.

## One catalogue, two independent kinds of coverage

`outfitImageCoverage` remains the canonical enumeration. Each entry now adds
a `board` descriptor with ordered reusable image references; `boardCoverage`
now reports155 available combination boards,205 styling variants, zero missing boards and15 image resources.
The existing photographic summary still reports 57 available/148 missing
model photographs and 63 unsupported legacy compositions. Both data exports
carry the additive descriptors without image bytes or private overrides.

`OutfitBoards` renders those recipes on demand, clamps page selection after
filters and uses native controls/dialog focus. The same `outfitBoard` renderer
replaces empty-image fallbacks in unpictured Styles, the per-garment rail and
complete two/three-piece Collection selections. Invalid arbitrary sets still
have no fabricated coherent board. Browsing does not overwrite private state.

No background server, cloud upload, model download, new dependency or
continuous animation loop is required. Existing noise/motion and reduced-
motion/forced-colour controls are independent. Retained working sources and
historical media are not deleted: avoiding new files is not a safe-delete audit.

## Qualification and release boundary

### A decoded photograph can still be an invisible preview

The owner's19 December14:50:00.982+05:30 screenshot rejects the white
long-sleeve/light-grey denim tucked preview: labels overlap while the garment
pictures disappear inside a largely empty portrait frame. Disposable Edge
measurement establishes a shared CSS collision, not missing image files.
Legacy `.board-piece` styling absolutely positions draggable pieces at44%
width/height with a centring transform. The reusable photographic board used
the same class without resetting those properties. Both pieces consequently
occupied the same coordinates; their measured pictures were only19.33px high.

The reusable component now owns its direct children's normal-flow geometry.
Its product frames use automatic height and the3:4 product aspect ratio,
instead of inheriting a percentage image-frame height. This shared correction
also protects All outfits, Styles and Compare. The unpictured main selection
gets a separate content-height, padded glass surface with smaller supporting
type; it no longer borrows the model editorial's fixed portrait stage.
Actual model-editorial cover composition is unchanged. Container queries stack
pieces when the actual preview column is too narrow, including short landscape
windows where a large viewport does not imply a wide middle column.

Two new regressions exercise that exact two-piece selection and an unsupported
three-piece layer at1440x1100,320x640 and844x390 in both themes. They decode the
actual raster images, measure their displayed aspect ratio and minimum width,
check separate contained roles/names, exclude overlapping piece rectangles and
reach every photograph and export action by native scrolling. They preserve
the last catalogue preference. Both fail against the previous protected build
and pass against the corrected isolated candidate. The first corrected run
also exposed a real43.83px three-piece landscape picture, fixed with container
stacking; its other failure was a fixture comparing preferences before and
after an intentional theme change. That fixture now starts in the same final
theme, without weakening the catalogue-state assertion.

The first full run passes145 of147 cases. One real regression leaves the
selected-garment rail only4px high for a narrow incomplete selection: a
content-height empty state still needs the old340px minimum first row.
Restoring that minimum while allowing growth fixes the existing rail/removal
case. The new transparent board also uses the current theme's foreground
instead of the old solid board's fixed dark ink. Three directly affected cases
then pass. The other full-run failure is an Edge closure before browser-context
creation; its cause is unknown, not attributed to the application. The original
run is retained, and complete qualification restarts in sequential bounded
groups against rebuilt immutable candidate bytes.

The rebuilt final candidate passes85 domains and all147 exact production
browser identities in five sequential groups41/26/16/36/28, with one worker
and no retries, skips or flakes. Its650-file candidate is atomically promoted
at15:23:22.910773+05:30 without restarting protected process31620 or removing
the680 older non-entry resources that open tabs may need. Twelve affected
cases pass against that actual localhost, including Compare and the existing
rail/removal path. Both local hostnames match the entry and compiled bundles.
The JavaScript filename changes but its body remains byte-identical; this is
a CSS-only runtime correction, not a change to inventory or recommendation data.

Application`5df8c5f37d21df25ab6249807223b5037a83e6e3` then deploys through
[Pages50473375982](https://github.com/Zanark/Valet-de-chambre/actions/runs/50473375982).
Its exact logs verify85 domains and all147 Chromium cases passing in13.0m.
Twelve affected cases also pass against the actual public HTTPS site in
11/1 groups,81.8s/8.2s, including205-board decoding, exact model/unsupported
selection routing, both-theme measured layouts, private-photo-aware Compare
and selected-rail/removal. This is not a full public-site browser suite.
The canonical public entry matches after CR normalization and both compiled
bundles match exactly; this three-resource check is not a whole artifact audit.
The stopped owned preview's140,348,215-byte duplicate is removed only after
all650 files match the retained serving copy and no reparse points are found.
Protected process31620 remains healthy; no owner browser is driven/restarted.

These are decode/geometry/workflow checks, not new human image inspection,
new garment photography or owner appearance acceptance. No image credits,
inventory changes or new board rasters are involved. Frozen book/journal
editions and the paused showcase remain separate.

Unit checks enumerate all 205 exact recipes and verify actual WebP resources,
ordered pieces, separate hems, private override routing and unchanged
photographic counts. A bounded browser audit visits every page and decodes
every card, requiring exactly 205 identities and 15 distinct product URLs.
Other cases cover the formerly unsupported red/white layer, exact untucked
editorial routing, keyboard return, both themes, 320-pixel/short-landscape
layout, real private-photo persistence and visible failed images.

Build, 77 domain and seven focused browser cases initially pass. The complete
isolated production Edge run passes all 131 cases in 7.4 minutes, including the
real private-photo override extension. Hosted and public outcomes are recorded
in workstream61 only after observed.
These automated checks do not claim a new human visual review or acceptance;
the owner explicitly intends to review the deployed result.

The first hosted run stopped at two provenance checks: a historical receipt's
CRLF bytes had been normalized by Git. Narrow exact-byte attributes preserve
the original receipt and withdrawn guard hashes; expected values and checks
are not relaxed. The corrected hosted run passes 77 domains and 130 of 131
browser cases, but its combined two-theme, 360-frame wallpaper observation
exceeds the shared 30-second test deadline. It is split into two independent
180-frame theme cases, retaining every comparison, tolerance and the default
deadline. Both pass against actual production localhost. This makes the
complete hosted suite 132 cases; it does not change application code.

That run then passes 131 of 132 cases and catches a real 49.998 ms drift
offset after motion resumes. The repair rebinds source/local clocks when
their current ready generations settle, with stale/cancelled guards and a
reduced-motion change listener, not an idle synchronization loop. A controlled
delayed-start regression fails the old actual localhost at 50 ms and passes
the candidate below the unchanged 2 ms limit. The opaque-card fixture also
gains its missing valid outfit. Build, 77 domain and four focused cases pass;
the complete 133-case production/hosted outcomes follow workstream61.
See [the drift-clock explanation](GLASS-REFINEMENT.md).

## Observed public delivery

Source `7d577e4c305c4c181003f7b2f641283da6ecfc83` successfully builds and
deploys through [Pages run 50424004243](https://github.com/Zanark/Valet-de-chambre/actions/runs/50424004243).
Its actual logs report 77 domain and 133 Chromium cases passing. The final
isolated production Edge run passes all 133 cases in 7.3 minutes. Ten further
cases pass against the actual localhost, and ten against the public HTTPS
site in 51.7 seconds, including exhaustive 205-board/15-resource decoding.

The public entry, JavaScript, CSS and all 15 board rasters match 18 resources
from the exact 650-file hosted artifact byte-for-byte. The public entry hash is
`7b0cfd5cf7e1ce53ccb7aaf08fb16f98d7d1306a6f02ac62912b7ed20bf5baf7`;
its assets are `index-B5hGBMem.js` and `index-DZ6pPuoI.css`. The Windows-local
entry has a different line-ending identity, not a falsely claimed identical
HTML file; the JavaScript/CSS bytes match. Original localhost process 31620
is retained through the 06:52:23 atomic switch, with 666 older non-entry files
still available to existing tabs. The owner browser is never driven/restarted.

Private/local/context state is absent from the hosted artifact. The disposable
140,861,440-byte downloaded archive is removed after retaining its hash and
public-byte receipts; it is not an extra permanent wardrobe copy. These are
mechanical/environmental/publication checks, not new human image inspection
or owner approval. Existing cargo/pose repair work and paused README/frozen
documentation editions are not silently marked complete.
