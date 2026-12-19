# What is an outfit photograph?

## Current implementation: boards are complete; photographs remain separate

The owner accepted the reuse-first hybrid at05:49:38.272+05:30 on19 December
and requested actual public delivery. **All outfits** now assembles205 styling
boards/155 garment sets from the existing15 product images, including boards
for63 layer orders outside the legacy model/saving schema. No new board
rasters or per-combination generation calls are created. Model-photograph
coverage remains57 available/148 missing; a board does not simulate worn
drape or create a private identity/score. The additive `board`/`boardCoverage`
export fields distinguish those dimensions. See [the implementation guide](OUTFIT-BOARDS.md)
and workstream61 for actual qualification/public release; the earlier research
below retains its contemporaneous proposal status.

The [19 December quality repair](EDITORIAL-IMAGE-QUALITY.md) replaces the active
untucked lilac/blue-jeans photograph and cover without adding a combination.
Both exports now resolve active image paths and revisions through the same
helper as the UI, including its quality-edition receipt. The57/114 coverage
counts remain unchanged; dated retained-byte measurements below describe
their original audit, not a timeless storage total.
The later [word-local masthead correction](EDITORIAL-COVERS.md) adds56 corrected
cover derivatives and a `brandCorrectionReceipt` to that same shared routing.
One already-correct native cover is retained. The active57 clean/57 cover files
now total26,881,956 bytes:5,130,880 clean and21,751,076 cover. Lossless word-local
covers cost more bytes than the earlier lossy covers; retained historical URLs
are not additional covered outfits.

## 19 December: affordable visual coverage, not compulsory photograph production

The owner requested a bounded research review: visual access to every scoped
combination without generating every outfit separately or accumulating large
local files. This is a proposal, not approval of a new visual style, changed
pose rule, model installation, cleanup or application implementation.

### First establish the actual constraint

`outfitImageCoverage` still distinguishes155 garment sets,205 hem-aware targets,
57 mapped photographs and148 missing photographs. Of205 targets,63 also require
application support; image generation alone cannot make them selectable.
The517 score/private/reference identities are not517 owned photographs.

A fresh logical-byte read, without viewing or changing images, finds:

| Category | Files | Decimal size |
|---|---:|---:|
| Existing transparent garment-only WebPs |15|2,516,306 bytes /2.52 MB |
| Active clean outfit photographs |57|5,130,880 bytes /5.13 MB |
| Active cover derivatives |57|21,751,076 bytes /21.75 MB |
| All public editorial raster assets, including historical/source assets |609|138,947,932 bytes /138.95 MB |
| Entire private `.local` working tree, including tools, sources and copies |18,058|2,625,027,821 bytes /2.63 GB |
| Root `dist`, a separate built copy |650|140,333,779 bytes /140.33 MB |

These are not additive categories: garment and active-photo rows are inside
public editorial, while the protected serving copy is inside `.local`.
Logical lengths do not measure unique physical disk blocks or promise that
any file is disposable. Some private data is irreplaceable. Nothing was deleted.
The active resolver merges brand and quality replacements, so counting only
old cover paths would understate current bytes.

### Reuse garment pixels before paying for more scenes

**Recommended foundation: a photographic outfit board.** Compose existing
garment-only raster assets in a considered flat-lay arrangement, using the
same garment IDs and local photo overrides. A new combination is a small
recipe referencing two or three images, not another stored photograph.
The existing15 images can therefore supply the garment imagery for all155
sets, subject to adding the missing runtime composition support. The205
hem-aware states can be labelled distinctly; a flat-lay board cannot show how
a tucked hem actually falls on a person.

This is not a return to clothing icons, vector drawings or3D. Current product
images remain generated approximations; an actual local garment photograph
can be a better reference. A board helps compare colour, fabric references
and pieces together, but does not establish fit, drape, body proportions or
real worn-layer visibility.

Keep the existing editorials as an independent mode. A board must not change
`imageStatus` to available or turn148 missing photographs into covered photos.
Give it an explicit visual-kind label. Existing ratings, scores, saves and
selection keys stay independent; prospective unsupported outfits need their
own schema/eligibility work, not an invented compatible key.

### Compare the alternatives honestly

| Approach | What is reused | Credit/storage consequence | Important limitation |
|---|---|---|---|
| Garment boards | Existing15 product images | No additional AI calls to arrange them; no per-combination raster needed | Not an on-person or tucked/untucked drape preview |
| Fixed-pose photographic compositor | Body/background, garment layers, occlusion masks and seam alignment | Can avoid per-selection inference after asset preparation; number of prepared assets grows with poses, hems and layer boundaries | Flat product shots cannot simply be pasted onto a body. Hands, sleeves, pockets, shadows and silhouette need qualification; repeated poses conflict with the current catalogue rule |
| Selective magazine editorials | Current57 scenes, plus individually requested favourites | Preserves current aesthetic; a bounded queue avoids funding all missing scenes up front | Only the chosen subset becomes realistic worn imagery; delayed generation is not free generation |
| Masked recolouring | An already correct same-cut garment photograph | Potentially useful for genuinely identical constructions in different colours | Cannot turn denim into cargo, add/remove pockets, change neckline, create a tuck or repair occlusion. Existing colour/mask failures make automatic catalogue-wide use unsuitable |
| Local virtual try-on | Downloaded model and person/garment input images | Avoids a hosted per-image tariff but uses disk, compute and review time | Not a proven browser-only solution or accurate fit system; model/runtime setup and garment fidelity remain real work |

FASHN VTON1.5's [official repository](https://github.com/fashn-AI/fashn-vton-1.5)
documents roughly2 GB of model weights plus an automatically downloaded
approximately244 MB parser, before the Python/dependency environment. Its
[research page](https://fashn.ai/research/vton-1-5) reports approximately5-second
inference **on H100 hardware**, not this laptop. It also documents576x864 output,
imperfect body preservation and residual old clothing. The top-level project
is Apache2.0 and lists third-party components; that is not a blanket legal
conclusion about every dependency. No local hardware benchmark or output review
was performed. Sequentially replacing several layers is not verified for this
wardrobe.

The [CatVTON paper](https://arxiv.org/abs/2407.15886) similarly establishes a
learned virtual-try-on approach, not a cheap deterministic browser compositor.
Its official repository fetch returned404 here; indexed README claims about
VRAM/licensing are not promoted to full-source verification.

A hosted generator would introduce a service boundary, private-input handling
and billing controls. GitHub Pages cannot safely keep an API secret or run
these Python models. The current static V1 has no such service, and an
on-demand button must not quietly add one.

### Separate disk, bandwidth, decoding and regeneration

Changing JPEG/WebP/AVIF encoding does not reduce generation-call count. The
current garment/photograph assets already use WebP. AVIF may help selected
assets, but exact savings and acceptable detail require a controlled comparison,
not another unqualified quality downgrade. See
[web.dev's format guidance](https://web.dev/articles/choose-the-right-image-format).

Future covers could layer deterministic live typography over a shared clean
image instead of baking a second whole photograph, with explicit qualification
against the owner's full-bleed/foreground-overlap reference. This does not
authorize replacing the current immutable repaired covers. At today's mean
clean-photo size,205 clean photos would be approximately18.45 MB, excluding
covers, thumbnails, originals, retries and working copies. That is a projection,
not a quality guarantee or a plan to generate them.

Only mount/decode the visible boards and load selected larger images when
needed. [Lazy loading](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Lazy_loading)
reduces initial transfer, not repository size. A2.52 MB compressed asset set
is not2.52 MB of decoded RAM. Render on selection changes, not in an idle loop.
DOM image arrangement is sufficient for ordinary boards;
[Canvas drawImage](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/drawImage)
can create an export only when requested. Dispose transient canvases/object URLs
and never fill localStorage with a base64 snapshot for every combination.

Browser [storage and eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
mean a cache is not the only copy of a saved outfit or private photo.
Keep small recipes/ratings separate from disposable derived images and expose
write failures. CDN/external hosting shifts some storage and transfer; it does
not erase the need for retained originals or eliminate a generation tariff.
[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
currently documents a1 GB published-site ceiling; the current images are not
by themselves evidence that this project is near it.

### Decision and bounded next experiment

Recommend **boards for complete visual browsing, existing/selected editorials
for realism**, with no automatic generation on selection and no destructive
cleanup. First qualify three board cases using existing assets: simple pair,
layered set and a currently missing-photo colour. Keep current photos and all
private behavior. Only after that small visual qualification should the board
renderer cover the valid catalogue and prospective-composition work.

A fixed-pose dressing-room mode would be a deliberate exception to the explicit
all-outfits-different-pose requirement, not an unannounced shortcut. If every
combination must instead be an independently posed, convincing human photograph,
near-zero generation/authoring cost cannot honestly be promised. This research
did not spend image credits, install model weights, change the live application,
relax the pose rule or prove a new visual treatment acceptable.

## The 18 December 2026 audit

The owner asked whether image generation would get more expensive in AI credits
and local disk use, how many pictures every owned combination needs, and for
covered/missing combinations to accompany exported data. No images were
generated or deleted for this audit.

The inventory contains **15 garments: seven long-sleeve tops, three half-sleeve
tops and five bottoms**. Shoes, accessories, withdrawn garments and historical
reference colours are not additional owned pieces.

Here, "every combination" means one top with one bottom, or one long-sleeve
inner with one owned half-sleeve outer and one bottom. Singles have separate
tucked and untucked photographs. Layering follows the existing tucked-inner,
untucked-outer convention. Arbitrary multi-top stacks, reversed layers, two
bottoms, extra accessories and new styling instructions are outside this model.
This is an explicit counting assumption, not new runtime support or an authored
recommendation for every prospective pairing.

| Scope | Target photos | Currently covered | Missing |
|---|---:|---:|---:|
| Long-sleeve singles:7 x5 x2 hems |70|28|42|
| Half-sleeve singles:3 x5 x2 hems |30|12|18|
| All scoped long/half layers:7 x3 x5 |105|17|88|
| **Full scoped wardrobe** |**205**|**57**|**148**|

Without separate hems there are50 single garment sets plus105 layered sets,
or **155 different garment combinations**. The app currently represents only
142 styled states:100 singles and42 layers. Of these,85 lack pictures.
The other63 prospective layerings also need application support. The ledger
does not silently relax the white-over-lilac/denim or olive-over-white rules.

The177 owned private identities in the current enumerator are not177 photos.
For example, the default charcoal outer and its explicit charcoal choice can
have different private keys while sharing one photograph. Historical reference
states expand the full enumerator to517 choices; neither count measures owned
image coverage.

## Existing pictures are not generation calls

The current catalogue has **57 distinct clean outfit photographs and57 paired
covers:114 deliverable files**. Their actual raster bytes and12-character
SHA-256 revision prefixes are checked in the domain suite. A cover derivative
is a file, not necessarily another AI-generated photograph. Batch sheets can
produce several photographs; retries or rejected sheets may produce none that
are usable. Therefore57 covered outfits is not57 billable calls.

The pose-review receipt also records22 qualified newer replacement editions
held privately. They depict already-counted outfits and add **zero new
combination coverage**. Historical studies, rejected attempts and backups do not
become covered combinations merely because their files exist. A complete
all-time generation-call count and image-specific credit tariff were not
verified; no credit-per-photo figure or future unit-price increase is invented.

Coverage means the current app has a mapped picture, not that every visual
requirement is satisfied. At this18 December checkpoint, CHAMBERE lettering
was still wrong; the19 December correction supersedes active spelling, not
catalogue-wide pose uniqueness, garment fidelity or human acceptance.
See [the presentation record](EDITORIAL-COVERS.md) and
[pose review](DYNAMIC-POSES.md).

## Storage grows in several different places

This is a logical-byte raster-file audit, not allocated disk blocks, unique
content deduplication or an inventory of everything in the project.

| Measured category | Files | Bytes |
|---|---:|---:|
| Active clean photographs |57|4,937,218|
| Active covers |57|5,685,280|
| **Active clean/cover pairs** |**114**|**10,622,498**|
| All public editorial raster assets, including those pairs, sources and historical art |528|112,483,222|
| Ignored private staging raster files, including snapshots, references and screenshots |5,398|1,256,721,266|
| Root build's raster copies, separate from the categories above |530|112,497,188|

The first three rows overlap; do not sum them as independent stores. The
private category includes repeated build/backup copies and non-generated
reference photographs. Its file count is not an AI-image count. Measurements
precede this audit's later browser-test artifacts.

At the current mean of186,359.6 bytes per clean/cover pair,148 additional pairs
would add approximately **27.6 MB**, bringing205 web-sized pairs to **38.2 MB**
using decimal MB. That is a projection for final WebP files only, not a budget
for source sheets, high-resolution originals, retries, review captures or
snapshot copies. Those already dominate retained bytes and can make actual
growth much larger.

For long sleeves L, half sleeves S and bottoms B, the target is
`B * (2 * (L + S) + L * S)`. At today's inventory, another bottom adds41
styled photos; another long sleeve adds25; another half sleeve adds45.
Total credit use is likely to rise if more generation/edit/retry work is
performed at unchanged prices, but a future increase in the **unit price** is
not established. Billable calls, batching, retries, resolution and provider
rates are needed for a defensible credit estimate. No new generation or
automatic cleanup follows from this calculation.

## A ledger that travels with the data

`outfitImageCoverage` in `src/outfit-image-coverage.ts` derives the full target
from current ownership, then joins each composition/hem against the owned
runtime catalogue. Its stable coverage key records ordered garment IDs and
hem. Private outfit aliases remain a separate list and keep their original
identities.

Both **Export my data** and **Saved / Export outfits** now add
`imageCoverage`, nested format `valet-outfit-image-coverage`, version1.
The existing root formats, saved outfits, personal scores, private stores and
optional personal-photo behaviour remain unchanged. The field contains:

- Scope assumptions, inventory counts and covered/missing/support/file totals.
- All205 records with exact garment IDs/names, layer order, hem and app support.
- Existing runtime outfit/private keys, or explicit null/empty values for a
  prospective composition that is not selectable yet.
- Available clean/cover repository and web paths with revision identifiers;
  otherwise `artwork-not-created` or `composition-not-supported`.
- Presentation/pose provenance paths and explicit limits. Editorial image
  bytes, generated-price guesses and private source photographs are absent.

The narrowly scoped missing-combination request and restorable private-tools
backup retain their existing formats. They are not comprehensive wardrobe
handoffs. Recompute the ledger after inventory/art changes; do not maintain a
second hard-coded total or count old versions as new coverage.

## Qualification

### Later gallery alternate: coverage does not increase

The owner's later Skater request adds a reference-pose outdoor skate-park
photograph only to the style overview. Both exports record it separately in
`styleOverviewImages`, with style ID, existing coverage key/outfit and
revision-bound image paths. It depicts an already-covered sand/charcoal/black
composition, so205 targets,57 covered/148 missing and114 canonical pair files
do not change. The board is a prop, not a sixteenth owned garment.
The new78108-byte WebP is additional retained art; the preceding disk table is
the dated audit, not a silently refreshed measurement. One earlier indoor
attempt was rejected and remains private. See the [dated style correction](STYLE-DIRECTIONS.md#skater-takes-the-supplied-flip-pose-outside)
and workstream53 for its separate provenance and qualification.

Workstream54 subsequently adds three more activity introductions: lilac flower
selection, brown-Henley metro reading and charcoal-half-sleeve couch gaming.
`styleOverviewImages` therefore has four records, each joined to an already
covered outfit/hem. The canonical205/57/148/114 counts still do not change.
These are extra scene files, not four newly covered combinations or additional
wardrobe inventory. The older byte table remains explicitly dated.

### Original coverage milestone

Build69 domain cases, all four affected production browser cases and the full
114-case production suite pass; the full run takes8.3 minutes in one invocation.
The four affected cases also pass against the actual5173 serving snapshot,
including actual downloaded comprehensive and Saved-outfit JSON, distinct
private aliases, prospective missing layers, current image HTTP responses
and unchanged private stores. All558 candidate files and HTTP entry/script/style
hashes match. One new hashed script precedes an atomic entry replacement;
old compiled URLs remain, the same33564 server is retained and the temporary
4179 helper is stopped. Workstream52 records the checkpoint. Source
documentation is not a renewed frozen reader/PDF, human approval or public
deployment.
