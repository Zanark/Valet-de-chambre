# A lighter olive outer, not a rewritten wardrobe

**Superseded shade:** the initial pale draft described below was rejected.
The [product-reference correction](OLIVE-AND-CROSSED-V.md) follows the
actual muted khaki-olive cloth and adds crossed collar stitching to both
colours. Earlier local qualification is historical, not proof of that
correction; further validation and deployment monitoring are owner-deferred.

The owner requested olive green, "but not too dark", for the half-sleeve
shirt over white full sleeves in Skater fashion. This introduces a colour
preview, not evidence of owning another garment. Inventory stays at ten.

## What changes

Charcoal / Olive green text controls sit beside the Skater fashion heading.
They switch the same two cargo/denim cards; selecting a card wears its
pictured composition. Merely comparing colours does not change the current
outfit. Saved looks, personal ratings and the current-session export retain
the exact colour identity. Reloading a worn olive look restores its switch.

The new `light-olive` key is separate from historical darker `olive`
(`#4d5744`) and charcoal. Neither old pictures nor saved keys are repainted.
This first colour extension supports the pictured white-inner style with
both existing bottoms. Other inners require explicit pictures/reviews before
this new palette can be selected. Changing to an incompatible top in a
private form clears the old composition fields, following the sleeve-change
pattern, rather than saving an unsupported or mislabelled look.

## How the illustration changes

`scripts/render-olive-outer.py` uses the existing pose-specific outer masks
and shared linear-light recolouring with base swatch `#a8b478`. It preserves
relative fabric shading rather than painting a flat green patch. Every
decoded RGBA pixel outside the outer mask and the entire alpha channel
remain identical. White sleeves, skin, trousers, shoes and pose are unchanged.
The small selected-layer reference card uses its own existing cloth mask.

The two new previews and reference thumbnail are lossless/exact-alpha WebP.
All 176 earlier preview files retain their bytes. The catalogue now has
178 pictures and 198 compatible identities, with the same 26 source poses.
`sources/light-olive.json` records actual input/output/mask hashes and
preservation checks; the existing provenance record links it.

Actual visual scope: one four-panel before/after contact showing charcoal
and light olive with cargos and denim. The result is a muted medium-light
olive illustration, not calibrated dye, exact fabric, personal fit or owner
likeness. No new model generation or commercial-photo pixels are used.

## Assessment and qualification checkpoint

Copilot / gpt-6.1-sol applies the existing five-part rubric to these two
new compositions: cargo `[28,18,19,11,14]` = 90 and denim
`[27,16,19,12,13]` = 87. White frames the earth-colour torso; black gives
stronger value separation, while faded denim makes a softer warm/cool
palette. Size, cloth and drape remain unknown. Earlier component points
and reasons, ten curated picks and twenty random choices are unchanged.
These are provisional illustrated-reference judgments, not private taste
ratings or permission to add an owned olive shirt.

At the actual 22:49:54 IST checkpoint, renderer reproduction and protected
pixel checks, build, 42 units and all three focused Edge cases pass.
The full 60-case local suite and exact-source public delivery are still
pending at this checkpoint. The first build caught a missing test import;
it was corrected rather than bypassing compilation. Further book/journal
PDF production and human appearance acceptance remain separate.

The first full run then passes 58/60: one fixture still expects the prior
rubric edition, and one counts a selected colour-control button as an
additional selected outfit. The corrections retain the current edition
assertion and scope the one-selected-outfit assertion to `.style-card`.
The new olive case also covers a narrow-screen control, diary colour
retention on trouser edits, comprehensive export and clearing incompatible
hidden composition fields when changing the inner top.

At the actual 23:00:22 IST observation, all 60 local Edge cases pass
together (3.9 minutes), including the extended olive/phone/diary/export
flow and exhaustive preview decode. Exact-source hosted/public delivery
still follows; this is not owner appearance approval.
