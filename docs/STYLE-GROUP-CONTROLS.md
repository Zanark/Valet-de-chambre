# A hem choice belongs beside its style

The owner first removed separate tucked and untucked gallery cards, then
clarified that the toggle belongs beside each style-group name. A further
correction rejected cramped headings and filled rectangular buttons. These
are project-specific directions, not a universal rule that every control
must be a text tab.

## One card, two exact compositions

Styles now shows one clean overview per direction with native **View
variants** disclosure. `FashionDirection.variants` supplies internal
trouser-type templates, not additional overview cards. The owned-shirt
selector resolves the actual top, including ribbed alongside regular
crew-neck full sleeves. The earlier Henley-neckline exception remains.
`fashionOutfit` derives the currently pictured hem for a supported single
long-sleeve top or the confirmed oversized half sleeve. It does not alter the authored base, put a short sleeve
over another short sleeve, or invent an untucked layered image.

The Full-sleeve casual, Henley casual and Oversized Half Sleeve internal headings each own independent
Tucked / Untucked controls. A `galleryUntucked` entry is keyed by the stable
direction ID, not by the label or whichever control was clicked last.
Switching a group updates only its actual images, editorial reviews and
personal-rating identities. It does not silently wear a new outfit.
Selecting a card wears exactly the composition shown.

For example, Full-sleeve casual can show tucked white crew necks while Henley
shows its loose hems. A saved untucked Henley still restores under
`brown-waffle--blue-jeans--untucked`; its tucked counterpart, independent
personal rating and old saved key remain unchanged. Two distinct editorial
assessments may legitimately have the same total. Identity and review
selection, not numerical inequality, are the relevant test.

The owner's subsequent explicit request extends these controls to Oversized
Half Sleeve too. Existing short-sleeve illustrations already have free hems;
they must not be relabelled as tucked. The domain's `outfitTuck` resolves
the actual hem instead of treating every truthy `tuck` property as untucked.
Historical short-sleeve reference identities remain separate from this
confirmed garment.

The comprehensive handoff includes `session.wardrobe.untuckedByStyle`.
These are current-visit viewing choices, not submitted outfits or automatic
public defaults. Reload initializes the matching group from the last worn
composition; it does not pretend to restore unpersisted view history.

## Editorial spacing, not another box

The existing local Inter navigation family supplies small uppercase labels,
restrained tracking and a fine burgundy active underline. The controls have
transparent resting backgrounds rather than filled tiles. Native buttons,
pressed-state semantics, visible focus and44px targets preserve operation.
The existing panel supplies frost; text and garment pixels remain sharp.

Overview cards use12px interior padding; expanded options receive24px top
breathing room,12px between heading row and description and20px after the
header before internal cards. Headings and controls share a wrapping row.
Narrow screens may wrap controls rather than squeeze or clip the text.
Opening/closing does not wear an outfit, and ordinary updates preserve the
native disclosure node/focus. See the [current source boundary](TROUSER-COLOURS.md#one-card-per-style-not-per-clothing-variation);
these later changes are not covered by the older executed results below.

The navigation labels are now **Styles** and **Pairings**. Internal panel
IDs, the Skater fashion name, historical outfit keys and private data do
not change merely because those labels change.

## Actual qualification boundary

The navigation-only candidate passed build,35 unit tests and all57 local
Edge browser cases before the hem-control implementation. The initial
control candidate passed build and36 units. Its first focused browser
check failed because the fixture incorrectly required the white outfit's
two editorial totals to differ. The corrected test checks the actual
untucked image and exact personal-rating identity instead.

The subsequent focused heading-control case passes: independent groups,
unchanged current selection until a card is selected, unchanged layered
pictures, desktop heading alignment, actual spacing, transparent uppercase
tabs, keyboard activation, phone/landscape bounds and no nested buttons.
Full final qualification and public deployment remain pending at this
checkpoint. Passing checks do not imply owner appearance acceptance.

The later22:03 IST integrated candidate includes the third independent
Oversized Half Sleeve group and passes build, all41 units and all59 local
Edge cases together. Opposite long/short defaults resolve through the domain
helper; restoring either owned-short hem synchronizes its group. The first
combined50/59 result is retained in the colour/hem receipt, including the
overlong provenance and fractional card-anchor corrections. The final
passing suite does not establish exact-source public delivery or appearance
approval.

The later [delivery receipt](STYLE-HEMS-DELIVERY.md) qualifies exact source
`4b62c38480e3c2514dfb8f45e0cd6ee47af410ac`, hosted/Pages50102912040,
all59 public cases across full/focused runs and357 actual-artifact resource
matches. Full-run58/59 and the unchanged bounded-network decode pass remain
explicit; appearance acceptance is not inferred.
