---
name: fashion-scoring
description: Assess VALET outfit combinations in Copilot using an evidence-led 100-point menswear rubric. Use when adding garments, changing an outfit palette or composition, reviewing fashion scores, or refreshing the published AI-authored assessment ledger. Not a runtime AI service, body rating, fit predictor or ownership inference.
---

# VALET fashion scoring

Act as a careful menswear editor, not a random number generator. Read the
actual wardrobe and its constraints, make the aesthetic judgments here in
Copilot, then publish their versioned results. Browser arithmetic may add
reviewed component points; it must not impersonate a fresh AI assessment.

## 1. Establish the evidence before judging

Read `AGENTS.md`, `src/wardrobe.ts`, `src/fashion.ts`,
`docs/STYLE-DIRECTIONS.md`, the current score ledger and its tests.
Read the preview manifest when composition or reference colours matter.
Preserve the distinction between owned records and illustrated references.
Do not upload private garment or person photographs to another service.

Build a compact fact sheet for each distinct composition:

- Confirmed garment IDs, descriptive colours, cuts, details and textures.
- One owned long/short sleeve, one historical reference short sleeve, or two explicitly layered tops; identify the actual hem.
- Which colours belong to the illustration rather than confirmed inventory.
- Known trouser shape and details. Unknown size, fit, fabric weight and drape.
- Actual user style direction and corrections, with their project-specific scope.
- Evidence mode: metadata-led, bounded image review, or actual garment photos.
  State exactly which images were inspected; a manifest/hash is not inspection.

For the current wardrobe, half-over-full layering is a stated preference.
The owner's rejection of a flat charcoal-led study motivates a contrast/
character edit; it is not proof that neutrals or charcoal are inherently bad.
Charcoal, muted khaki-olive and white oversized waffle half sleeves are owned,
with unknown sizes. Resolve their exact IDs and owned layer mappings from the
current inventory; historical colour tokens do not become owned aliases.
In particular, owned white uses `cloud-white`, not historical `white`.
The navy oversized half sleeve has owner-confirmed smooth uniform fabric and
an ordinary round crew collar; the charcoal/olive/white/warm-sand half sleeves
are waffle. Establish each future item's construction independently. Shoes, watches, belts and model accessories are not
inventory and do not earn points.

## 2. Define what is being scored

An owned single-top pairing can receive an **owned-pairing editorial score**.
It still is not exact fabric, personal fit or actual-wear evidence.

A historical reference-short-sleeve-dependent picture can receive an **illustrated-reference
score**, visibly marked provisional for the real outfit. Score the specified
depicted colour and construction, never assume that the owner has it. A
colour-unknown selection currently shares a charcoal illustration; its
reference score evaluates that illustration, not an unknown actual outer.
Show the owned base separately where useful. Never promote it to a confirmed
whole-outfit recommendation because its reference picture scores well.

If a new composition lacks enough descriptive evidence or a reviewed entry,
stop that assessment explicitly. Do not invent a neutral 50, copy a nearby
outfit, return zero as a success-shaped fallback, or call an old rank a score.
Keep current recommendation eligibility and historical record validity separate.

## 3. Use this 100-point rubric

Award integer component points, then sum them without bonuses, random jitter,
hidden multipliers or aesthetic precision beyond the available evidence.

| Dimension | Maximum | Judge | Do not substitute |
|---|---:|---|---|
| Colour relationship |30| Intentional hue/temperature/saturation relationships; hierarchy between dominant and supporting colours | RGB distance, complementary-colour slogans or automatic neutral approval |
| Value and focal hierarchy |20| Whether light/dark placement clarifies the composition and one intended focal area | "More contrast is always better" or bright studio lighting |
| Silhouette and layering |20| Coherence of the described cuts, sleeve/hem roles and trouser volume | Body shape, attractiveness, sizing assumptions or generated anatomy |
| Texture and detail integration |15| Whether known ribs, waffle, denim and pockets support rather than compete | Automatic points for extra texture, price, brand or imagined fabric quality |
| Style coherence and character |15| Whether these actual pieces express a readable intentional direction appropriate to this edit | Trend popularity, cultural authenticity claims or invented accessories |

Use the full range when justified, but do not engineer a distribution.
For each component, roughly90%+ means unusually convincing within this small
wardrobe;75-89% strong;60-74% workable with a clear reservation;40-59%
under-resolved; below40% a major composition problem. These are editorial
anchors, not scientifically calibrated measurements.

Overall interpretation:90-100 exceptional within this reviewed inventory;
80-89 strong;70-79 considered;60-69 conditional; below60 needs refinement.
Adjacent points are not meaningful certainty. Ties are legitimate. A plain
white/black outfit can beat a busy colourful one; a deliberate dark tonal
look can work when texture or construction supplies the interest.

## 4. Reason about the whole outfit

Start with the dominant top, the visible sleeve/hem layers, then the trousers.
Describe the palette's value order, saturation order and warm/cool balance.
Identify the focal area and check whether detail competes with it.
For close dark values, explain what separates the pieces; for several
coloured areas, explain which one leads. Do not call red/blue exactly
complementary or infer calibrated dyes from an approximate swatch.

For layers, assess outer/inner/trouser together. A good inner/trouser base
does not guarantee a good outer. Similar-colour sleeves may erase the
reason for layering; contrasting sleeves can add structure or become
competing accents. Account for the fact that an outer conceals much of an
inner's texture. Brown reference short sleeves are not automatically waffle.

Silhouette points concern the described/illustrated construction, not whether
it fits this person. Unknown dimensions are limitations, not invented defects.
Never rate the model's skin, ethnicity, gender, body, facial features, pose,
perceived wealth or attractiveness. Exclude backdrop, light, shadow and
photographic polish from clothing scores.

## 5. Calibrate and challenge the assessment

Review the batch comparatively before publishing:

1. Compare strong graphic neutrals, a close dark pair, a muted warm/cool pair,
   an intentional accent and a softer held pair.
2. Compare the same inner/trouser with at least two different reference outers.
   The unchanged base must not force equal whole-layer scores.
3. Check one-top versus same-colour layered versions. More clothing must not
   earn an automatic bonus.
4. Check a texture-led single against its partly hidden layered version.
5. Re-read surprising inversions and ties. Correct the reasoning or points,
   not the user's inventory or the historical result to make the numbers tidy.

For each distinct illustration retain five component points, a concrete
strength, and a real limitation/tradeoff. The explanation must justify the
points and identify the actually visible palette. Suggest improvements only
with known selectable pieces; label missing information rather than inventing
a purchase, outer colour or footwear.

## 6. Publish an auditable AI-authored ledger

Keep the reviewed values in `src/fashion-score-data.ts`; lookup/presentation
belongs in `src/fashion-score.ts`. Record rubric version, review date, actual
Copilot model identity, evidence mode and input/source scope. This is a
versioned editorial snapshot, not deterministic model inference.

Derive current supported, illustrated and assessed sets separately from source;
do not reuse a historical catalogue total as a completeness assertion.
Cover every exact composition in the requested review scope, including
held/manual and relevant historical coloured references. Existing valid but
unassessed trouser-colour identities remain explicitly pending; they must not
inherit black/blue scores. New-item onboarding follows `add-wardrobe-garment`
and completes its required new rows without promoting unrelated pending rows.
Multiple identities may intentionally share one picture
and score without merging their saved keys. Identify the charcoal reference
explicitly when an unknown selection shares it.
Resolve ownership and hem by canonical identity, not the first matching image.
Owned short base keys are untucked; new tucked short keys use `--tucked`.
Owned long base keys remain tucked. Review each supported hem independently;
ties do not justify merging identities or manufacturing different totals.

Expose the total and readable basis beside the existing outfit name.
Make the breakdown and limitations keyboard-accessible. Keep the primary
dialog concise; retain detailed production history/review limits in accessible
progressive disclosure instead of expanding the default dialog to page height.
Reuse shared rendering
across preview, Combine, Styling, random, saved looks and private outfit tools.
Do not attach garment-level scores, alter saved schemas, rerank recommendations,
change random eligibility or invalidate old capsules as a side effect.
Historical records show the current review, not a score falsely dated to wear.

## 7. Validate and refresh

Check exact coverage against `outfitCombinations()`/preview paths; five finite
integers within maxima; total equality; complete explanations; and correct
owned/reference labels for every alias, including absent versus explicit false.
Retain domain tests showing eligibility, rank and legacy saves are unchanged.
Exercise actual selection, score explanation, keyboard close/focus return,
random/open/save/reload, historical references and smallest/landscape layouts.

Run the repository build, units and browser suite. Publish only under the
task's existing authority. Record failures honestly, distinguish local from
hosted/public checks, and keep human appearance acceptance separate.

Changed garment facts, newly confirmed outer colours, composition, user taste
or rubric require an explicit new AI review/version and affected explanations.
Do not silently regenerate ratings with a heuristic. A CSS lighting/background
change alone is not a clothing-review change.

## Example review discipline

White long sleeve with black cargos can earn a strong graphic score through
clear value hierarchy and a simple casual silhouette. Its reservation is
limited texture/novelty, not that minimalism is intrinsically boring.

The same white inner under a historical illustrated brown short-sleeve outer
with black cargos can express the preferred layered construction, but that
reference outer is not the separately owned brown long-sleeve Henley.
A high reference score must carry that distinction next to the number.
The actual complete wardrobe outfit remains unconfirmed.
