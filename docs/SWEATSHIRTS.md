# Sweatshirts: five owned pieces, two constructions

The 22 December request confirms five owned crew-neck sweatshirts. This is a
new construction and style family, not a renaming of a long-sleeve tee or a
hoodie. The implementation starts from the owner's actual scope: cargo joggers
and cargo jeans, sweatshirt alone, untucked. General styling advice does not
silently enlarge that scope.

## What is known

| Stable garment ID | Construction evidence | Unknowns |
|---|---|---|
| `grey-oversized-sweatshirt` | Oversized dropped shoulders, ribbed crew/cuffs/hem; listing describes heavy fleece | Size, verified fibre/weight, tactile feel and personal fit |
| `black-oversized-sweatshirt` | Same oversized construction as grey; listing-attributed heavy fleece | Same limits; black dye is approximate |
| `olive-sweatshirt` | Separate relaxed crew construction, smooth-looking face and ribbed edges | Size, fibre, weight, feel and personal fit |
| `mocha-bisque-sweatshirt` | Same second construction as olive | Same limits; representative colour is approximate |
| `pink-clay-sweatshirt` | Same second construction as olive | Same limits; representative colour is approximate |

The supplied commercial views were inspected privately. Their models,
accessories and other clothes are not additional inventory. Nothing here
changes the original five tops' recorded L sizes or supplies sizes for these
five sweatshirts.

## The exact recipe boundary

`src/sweatshirt-style.json` owns the explicit five-top/eight-bottom scope.
Following the owner's correction that black, deep-charcoal and olive cargos
are also cargo jeans, `src/wardrobe.ts` admits exactly 40 combinations:

* Each sweatshirt with black, grey, beige or brown cargo joggers: 20.
* Each sweatshirt with indigo, black, deep-charcoal or olive cargo jeans: 20.

The sweatshirt is standalone and untucked. Missing `tuck` and explicit
`untucked` identify the same stable recipe. A tucked value, an outer garment,
an inner/outer layering field or a short-sleeve colour is invalid; even an
explicit `layered: false` is not a second representation of the supported
standalone recipe. Plain straight-fit jeans, ordinary cargo trousers and
other unlisted bottoms are outside this first edit, not universally unfashionable.

The resulting inventory has 48 owned pieces and seven style families.
Collection places the five pieces under Tops / Sweatshirts. Styles offers
the two sweatshirt constructions with only their scoped bottoms and no tuck
or layering controls. All outfits retains photographic garment boards and
names in the grid; enlarged model previews appear only after opening a card.

The original ledger contained25 independent v26 five-component authored
assessments and15 v27 corrected-denim judgments. The owner's subsequent
brighter-pink correction supersedes only that top's eight rows with independently
authored v28 judgments:20 v26 and12 v27 rows remain unchanged. The shared
approximate pink changes from#c4aaa6 to#e891a7. Older non-sweatshirt
reviews involving those three bottoms retain their points with an explicit
denim-reassessment notice; correcting a material does not rerun an AI model.
Points are subjective composition judgments, not inferred personal
stars, body judgments or sizing predictions. They preserve previous judgments
and exact IDs rather than migrating unrelated outfits. Personal-rating keys
increase by 40 from the pre-sweatshirt 1505 to 1545. Saved, Compare, rotations, capsules,
rating insights, private photo overrides and both exports use these same keys.
Today retains its existing dedicated-artwork gate; a good rating does not
conjure an editorial photograph.

## Photographs without pretending to photograph ownership

Two text-conditioned garment-only product masters were generated from briefs
manually grounded in the inspected views; the private commercial files were
not uploaded as generation references. Grey and olive have distinct generated
constructions. Black is a local colour-only derivative of grey; mocha-bisque
and pink-clay derive from olive. All five have opaque, transparent and
white-outlined raster editions. Their source and derivative hashes are recorded
in the product manifests and `public/editorial/garments/sweatshirts-provenance.json`.
These are generated approximations, not photographs of the actual owned pieces.

The later much-brighter-pink request gets a separate generated native master
and immutable `pink-clay-sweatshirt-bright-v2` editions. The current resolver
uses them everywhere, including boards and exported references; old canonical
products and their provenance remain available. The swatch also drives all
eight masked model previews, not just the Collection thumbnail. A native
product review is not a review of those rendered previews or calibrated dye.

Four separately generated native photographic masters provide reusable style
previews: oversized/jogger, oversized/cargo-denim, relaxed/jogger and
relaxed/cargo-denim. Their different poses and settings distinguish the routes.
The courtyard photograph also supplies the requested family thumbnail; it is
not an extra exact-outfit editorial or an additional inventory photograph.
The public template bases are full-frame 600 × 800 lossless derivatives; the
family thumbnail retains its native-sized frame.

`scripts/prepare-sweatshirt-assets.py` records the source chain and derives
source-specific top/bottom masks. Every palette keeps all decoded pixels
outside those masks unchanged. This invariant is checked against every one
of the 40 actual browser-rendered combinations, but it does not prove that a
mask excludes a hand: visual mask review remains a separate requirement.
Initial drafts cut warm olive folds out of sleeves and included skin near
the neck/palms. The correction restricts skin exclusions to exposed regions
for those olive sources rather than treating warm cloth as skin everywhere.

The source photograph's knit, silhouette, pocket placement and leg width remain
approximate. The preview notice and both export formats retain those limitations,
the exact top/bottom IDs, hem, source photograph/hash and mask paths. Product
cards never substitute a model template or clothing drawing for garment imagery.
Missing exact editorials remain visible failures, not silent template fallbacks.
No new dedicated exact-outfit editorial has been produced. Such future production
still requires the exact combination's readable, durable personal rating of at
least 3/5 and separate production authority.

## Underlayers: guidance, not new supported recipes

The [Real Men Real Style crewneck guide](https://www.realmenrealstyle.com/crewneck-sweatshirt-outfits/)
was read on 22 December 2026, including its collared-shirt section and advice
about controlling an undershirt's visible hem. It presents a collared shirt
as a deliberate preppy treatment; that is a different aesthetic, not a
requirement for wearing a sweatshirt. Its preference against an accidentally
protruding tee is styling opinion, not a fit law.

For the requested standalone look, a lightweight, low-bulk tee could remain
hidden beneath the sweatshirt if comfortable. That is scoped practical advice:
the actual neckline, hem and sleeve clearance must be checked on the wearer,
and no unseen tee is added to the inventory or displayed recipe. A deliberately
visible collar, cuff or hem would need a separate styling decision and actual
garment evidence. The present catalogue therefore adds no collared-shirt,
polo, double-sweatshirt or shacket layers.

## Qualification and delivery boundaries

The isolated production lane is `.local/garment-onboarding/sweatshirts/dist`
on port 4184, not the protected active preview or root `dist`. The first
domain runs exposed directly coupled old hoodie/count assertions and a
missing native-source registry. A later source-hash failure came from testing
while the asset writer was active; writes and validation are now sequential.
Those attempts remain failures, not hidden retries.

The stable pre-final-mask qualification passed the build, all 131 domain
tests and all 16 affected Edge journeys, including the 25 exact rendered
palettes/exports, phone private tools and visible raster/storage failures.
After the final mask correction, all 131 domains, the isolated production build
and all six exact-ID/phone sweatshirt journeys pass again. The final 25
rendered palettes, all product editions and four source/mask pairs were
visually reviewed, including native pink/cargo-denim and mocha/grey-jogger
detail. Twenty actual image-tool views were used across inputs, generated
masters and iterative/final sheets; this is not 20 independently viewed source
files or human acceptance.

Two later domain runs retained the same 5000ms complete-board timeout.
The test now reads each unique raster once while retaining every per-recipe
HTML/order assertion; no timeout or coverage threshold was increased.
The subsequent unchanged command passes 131/131.

The precise receipt and separate pre-/post-mask browser reports are recorded
under `.local/garment-onboarding/sweatshirts`; that ignored evidence is not a
public deliverable. These bounded commands do not masquerade as an automatic
schema2 `onboarding:check` receipt. The parent release owns that frozen combined
qualification, renewed
book/journal editions, source publication, deployment and actual public readback.
Local tests or source hashes do not imply owner acceptance of appearance.

See [workstream 97](../TODO/97_SWEATSHIRTS.todo), book source S139 and the
[product chapter](book/01-product/chapter.md#ch01-sweatshirts).
