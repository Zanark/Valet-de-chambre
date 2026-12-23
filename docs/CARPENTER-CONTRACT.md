# Carpenter recipes and Action registration

`src/carpenter-jeans-contract.json` is the bounded shared recipe contract for
the application and Add clothing controller. Its pending blue-grey descriptor
is **not inventory**: only the reviewed Action-generated onboarding entry
installs that garment. The seven authored partner descriptors are assertions
of existing inventory facts, not extra registrations. The focused domain test
compares each complete descriptor with the actual runtime garment.

## Exact scope

- Seven explicit owned half sleeves, each untucked and tucked.
- Twelve explicit crew inners under each of those seven half sleeves. The
  inner is tucked; the outer remains free. Preserve both the implicit charcoal
  `--reference` key and explicit `--charcoal` key for the same owned composition.
- Every one of the five owned sweatshirts, standalone and untucked, with each
  installed carpenter jean.
- No standalone full sleeve, Henley, hoodie, shacket, costume layer, tucked
  sweatshirt or additional layer. Unregistered construction IDs are not new
  owned garments.

Per installed carpenter this yields **115 exact private keys**, **103 physical
hem/layer variants**, and **96 garment groups**. The pre-extension two-carpenter
legacy set contains 220 exact keys. Its ten new sweatshirt keys are additive;
blue-grey contributes another 115 only after Action registration. The v39
assessments are metadata-led editorial judgments, not personal ratings or
authority to produce dedicated editorials. Existing ranks and curation remain
unchanged.

## Photographic routes and limits

Brown and blue-grey use the historical `regular` template token; olive uses
`wide`. The token is retained for compatibility, **not a regular-fit claim**.
The owner's corrected brown and new blue-grey are relaxed / baggy straight,
narrower than wide olive. Routes are:

- `carpenter-{regular|wide}-half-{tucked|untucked}`
- `carpenter-{regular|wide}-skater`
- Grey/black sweatshirt: `sweatshirt-oversized-cargo-denim`
- Olive/mocha/pink sweatshirt: `sweatshirt-relaxed-cargo-denim`

Blue-grey retains the brown photograph's actual geometry rather than
reconstructing exact blue-grey tool pockets or volume. Sweatshirt routes
retain cargo-denim pockets, seams and leg geometry, including for wide olive.
These limitations appear both in preview notices and exported template
metadata. Product boards continue to show the selected garment products and
respect private photo overrides; no per-combination raster or new dedicated
editorial is generated. Existing editorials retain precedence and visible
failure behavior.

`tests/carpenter-extension.test.ts` checks registration boundaries, legacy
aliases, all sweatshirt partners, forbidden recipes, catalogue/board/template
routing, private ratings and automatic picks. Its mocked Action registration
also verifies that the pending descriptor does not bypass the exact authored
assessment requirement. No image inspection, pose verification, full-suite
qualification or deployment is implied by these domain checks.
