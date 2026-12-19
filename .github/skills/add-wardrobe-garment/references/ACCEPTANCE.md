# Worked acceptance cases for the workflow

These are source-backed walkthroughs, not permission to insert test garments.
Skill creation runs them without mutating inventory, generating pictures,
reading private browser data or deploying the application.

## Another picture is not another owned garment

Input scenario: the owner supplies more pictures of the existing white
oversized waffle half sleeve, with no statement that it is another item.

Expected: identify `white-half-sleeve` before inserting anything. Its owned
layer token remains `cloud-white`; historical reference `white` is unchanged.
Check observed waffle and crossed collar seam without changing the crew neck
to a V-neck. Inventory delta is zero unless evidence establishes another item.
If correcting references/art, scope the work to those actual corrections.

Evidence: `src\wardrobe.ts` inventory, `outfitOuter()`, `validOutfit()`,
`outfitKey()`; `src\fashion.ts` owned white/lilac denim restriction.

## A new colour is not reviewed black cargo

Input scenario: the current deep-charcoal cargo record, observed as an existing
case rather than re-added. Its actual implementation has independent inventory
and private identity but pending exact outfit artwork and assessment.

Expected: do not call it fully onboarded under this skill's stronger asset
contract. It must not borrow black-cargo images, old component points or stars.
Creating the skill does not backfill it. A future explicit completion request
would enumerate every current owned top and legal hem/layer with this bottom,
author its exact coverage and extend lookup support deliberately.

Evidence: `reviewedTrouser()`, `hasOutfitArtwork()`, `describeOutfit()` in
`src\wardrobe.ts`; pending guard in `src\fashion-score.ts`; independent
deep-charcoal private-key regression in `tests\wardrobe.test.ts`.

## A fourth owned half sleeve must not become charcoal

Hypothetical input: an explicitly owned additional half sleeve, with enough
reference evidence. This item is not inserted by the acceptance walkthrough.

Expected: new stable ID; every current owned bottom and both legal hems in
the plan; explicit score lookup rather than the current final charcoal branch;
garment-only Collection/public export reference; complete colour-template
coverage and paired reviewed art only when the saved3/5 gate and separate
production authority permit new images; unique
titles and revisions; existing Oversized Half Sleeve variants, not another
overview style per colour. Do not automatically make it a layering outer.
If it has waffle but no crossed stitch, its realistic product photo must not
invent that stitch. Reject flat vector/cartoon clothing, people, neighboring
panels, clipped cuffs/hems and stretched crops. A decoded WebP alone does not
prove photographic appearance. If its partners include pending trouser colours, review
the new exact rows without globally unlocking old unassessed rows.

Evidence: short-sleeve enumeration in `outfitCombinations()`, owned-short
branch in `src\fashion-score.ts`, `halfSleeveColours()` in `src\fashion.ts`,
`src\garment-art.ts`, `combinationRequest()` in `src\collection-builder.ts`.

## A missing generator is a blocked deliverable

Hypothetical input: garment facts can be established but required generation
is unavailable. Expected: preserve the evidence/coverage plan and report
the unavailable tool and unfinished rows. A flat SVG, copied outfit image,
prompt pack or "art pending" label is not full end-to-end success. Do not
claim tests or deployment happened. Resume from the saved receipt when the
actual prerequisite becomes available.

An unrated or below-threshold combination is different: complete its product
references, ordered colour template and review/export route without new AI
editorials. Do not report policy ineligibility as a missing-generator failure,
and do not substitute an authored score for the owner's saved personal rating.
Where an exact existing editorial is available, it must replace the template
even below3/5. Verify its exact hem identity and visible image-load failure;
a silent schematic fallback or duplicate primary model image is not acceptable.
For unpictured combinations, verify photographic recolouring against the
source: masked garments change, unmasked skin/background do not. Verify
distinct style/hem bases, garment-only grid cards and enlarged matched
detail frames. A drawn human is explicitly rejected.

## Maintainer acceptance of the skill itself

Check YAML name/description, relative support links, referenced repository
paths/symbols and actual CLI repository discovery. Read the cases above
against current source. This qualifies instructions and discovery, not a
new garment's generated art, application integration or human acceptance.
