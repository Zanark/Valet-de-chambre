# Colour needs an occasion, not a skin rule

## What changed

The19 December2026 request adds **Colour guide**, the seventh Your Tools tab.
Fourteen curated palettes have casual, smart-casual and tailored contexts,
coloured labelled swatches, a reason, a limitation and research links.
Eight recipes resolve exact owned outfits and the shared score breakdown;
six are clearly unowned examples without scores. The guide is a starting
selection, not every possible good palette or a personal undertone diagnosis.

The topic includes medium-to-deep complexions, sometimes described as dusky
in India. Ethnicity does not determine undertone. No skin profile, body score,
photo upload or external analysis service was introduced. A daylight comparison
is a preference exercise, not a calibrated diagnostic test.

## The brown/blue correction

The owner considers brown/blue inappropriate for the requested casual edit,
while accepting it in elegant/formal dressing. That is an explicit project
style preference, not evidence that the hues cannot work casually. Permanent
Style explicitly pairs mid-blue jeans with brown, green and cream. Its
tailored examples also show blue/brown. Cut, material, wash, construction and
the size of each colour field change the result.

Consequently the tucked cocoa-waffle Henley with washed wide-leg blue denim
now scores65, not the earlier92; the free hem scores66. Colour can coexist,
and waffle remains tactile, but casual coherence is reserved for this brief.
These are subjective component judgments, not a mathematical penalty applied
to every warm top or a measurement of attractiveness. Sand, khaki olive,
a smaller brown sleeve accent and brown tailoring are different compositions.
The retained recommendation option explicitly discloses the reservation;
its historical curation order is not rewritten as a score-update side effect.

## Evidence read and limits

Research cutoff:19 December2026. Full article bodies read:

| Source | Date | Used for; limitation |
|---|---|---|
| [Healthline: undertones](https://www.healthline.com/health/beauty-skin-care/skin-undertones) |29 May2024| Skin depth versus undertone and preference; not clinical validation of outfit points |
| [Permanent Style: a complete capsule wardrobe](https://www.permanentstyle.com/2020/06/a-complete-capsule-wardrobe.html) |17 June2020| Explicit mid-blue jeans with brown/green/cream; not every tee/wash pairing |
| [Permanent Style: blue and brown suit combinations](https://www.permanentstyle.com/2012/07/blue-and-brown-suit-combinations.html) |18 July2012| Tailored palette examples; old gender/class rhetoric is not adopted |
| [Permanent Style: structured jackets with jeans](https://www.permanentstyle.com/2025/07/can-you-wear-structured-jackets-with-jeans.html) |16 July2025| Construction/material/cut and formality; not a claim that structured jackets can never work with jeans |

[MR PORTER's dark-skin article](https://www.mrporter.com/en-ca/journal/fashion/ask-mrp-dark-skin-tone-style-clothes-bold-colour-matching-1825240),
16 April2021, was available as an indexed extract; direct retrieval returned403.
The guide discloses that limit. Light neutrals, pastels, jewel tones and one
focal colour inform options; its blanket avoid-brown advice is not adopted.
Weak SEO colour rules and claims of scientific outfit accuracy were rejected.
Recipes and numerical reviews are VALET editorial synthesis, not source
endorsements of exact outfits or externally validated numbers.

## Reassessment architecture

`currentReviewRows` in `src/fashion-score-data.ts` is the active v9 ledger:
95 explicit composition/hem rows, five exact-bottom columns,472 valid slots.
The white-waffle-over-lilac layer permits only the two jeans columns, leaving
three invalid cells empty.517 current/historical private identities resolve
these entries; aliases do not become new compositions. Every tuple contains
five authored bounded integers, with a strength/tradeoff and bottom context.
The old v8 tables remain labelled historical, not relabelled as fresh reviews.

`fashionReview` validates the outfit, resolves the composition key and exact
bottom, rejects a missing row, and adds30/20/20/15/15 components without bonuses.
No scoring heuristic, colour-distance calculation, hidden neutral fallback or
runtime inference generates those points. Review provenance says metadata-led:
no new imagery was inspected and actual fabric, fit and drape remain unknown.
Skin, model, scenery and lighting earn no points.

`reviewedTrouser` still gates original artwork and recommendation policy.
It is deliberately **not** expanded to fake new photographs. Preference
handoffs include new exact-colour assessments; an image request with explicit
supported styling can include its existing assessment. An unspecified hem or
invalid arbitrary selection still has no fabricated whole-outfit score.
Coverage retains57 clean/cover pairs; no art or inventory was added.

## Interaction and delivery boundary

The guide uses existing ScreenPager flow, native context selection and the
shared keyboard-operable score dialog. Source links are user-initiated external
navigation, not background fetches. The context choice is in-memory only.
All existing private schemas,1-5 ratings, saved keys, recommendation eligibility
and order are preserved. Source maintenance does not renew frozen PDFs,
README screenshots, public deployment or human appearance acceptance.
Actual qualification and protected-local delivery are recorded in
[workstream59](../TODO/59_COLOUR_GUIDE_AND_REASSESSMENT.todo).

On19 December2026 the build,75 domain cases and all125 production browser
cases passed; five cases then passed against the actual5173 origin, covering
guide context/themes/focus, narrow/landscape paging, exact missing-art requests
and private rating/export round trips. The05:08:43 assets-first atomic switch
verified650 candidate files, six HTTP identities and661 retained non-entry
files without restarting the existing server or owner browser. The initial
focused3/4 focus-fixture result and118/125 obsolete-score-expectation run remain
in the workstream history. No new artwork inspection or appearance acceptance
is implied by these functional checks.
