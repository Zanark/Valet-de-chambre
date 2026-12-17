# Neutral cloth, explicit ownership and two real hems

The owner supplied five grey-ribbed and four charcoal-half-sleeve product
references, identified pink and green casts in the model pictures, and
explicitly confirmed the charcoal oversized half sleeve as an owned
standalone garment. A subsequent request requires both tucked and untucked
variants under **Oversized Half Sleeve**.

## What the evidence establishes

The new garment is `charcoal-half-sleeve`, a roomy dropped-shoulder crew neck
with half-length sleeves and a fine textured appearance. Its size is
unknown. The original five tops remain L; no material composition, shoes,
accessories or additional half-sleeve colours are inferred.

Ten owned pieces now produce sixteen base pairs. The existing ten curated
recommendations and twenty-entry random pool are unchanged. The new
half-sleeve pairings are owned manual choices, independently assessed at
the initial free-hem checkpoint: denim84 and cargos77. Those editorial
assessments neither declare a fit nor automatically admit an outfit into
the curated pool.

The historical `reference-short-tee` and layered identities remain
references. Sharing a picture does not merge them with the new owned tee.
Score dialogs resolve exact identities instead of the first matching
picture; personal ratings, saved looks and diary records stay separate.

## Correct selected cloth, not the person

`scripts/refine-garment-previews.py` uses pose-specific masks for the neutral
silver-grey ribs and charcoal short/outer cloth. It does not desaturate the
whole model. At the initial correction checkpoint,36 of174 previews change;
138 retain their previous bytes. Every alpha and every decoded RGBA pixel
outside the applicable cloth mask matches the previous image.

Some old grey-layer protection samples identify inner cloth, not skin.
The neutralization receipt distinguishes those intentionally corrected
pixels from protected skin, trousers and unrelated palettes. The original
24 source-mask records retain their schema. Additional masks and decoded
preservation receipts live in
`public/editorial/combinations/sources/neutral-cloth.json`.

The garment-only Collection artwork is extracted from generated material,
not copied from commercial product photographs. All nine supplied originals
stay in ignored private reference storage; none is a public production asset.

Reproduce the neutralization and its preservation checks with:

```powershell
python scripts\refine-garment-previews.py --check
```

The producing agent inspected four supplied references, eight generated
source poses and one compact12-panel contact. This is the actual bounded
visual scope, not an all-image review, calibrated colour match or owner
appearance acceptance.

## A hem is not a renamed image

Existing owned-short images have free hems. Their bare canonical keys must
remain untucked. The additional tucked variants now have actual distinct
images, keys and assessments for each owned bottom. `tuck: 'tucked'` adds
`--tucked` to the owned-short key; explicit short `untucked` aliases the
existing bare key. The long-sleeve base
default remains tucked; historical reference records do not gain a new hem
merely because their picture resembles the new garment.

Two generated sheets were inspected: the first clipped an elbow and was
rejected; its framing edit was accepted. One four-state contact checks the
two actual hems against both bottoms. This adds two pictures and two source
records without changing the prior174 corrected previews:176 pictures,
26 sources,196 compatible identities and18 hem identities behind ten cards.
Untucked denim/cargos retain84/77; tucked versions have separate85/79 reviews.

Reproduce the new source/mask and framing checks with:

```powershell
python scripts\render-owned-short-hems.py --check
```

The public production receipt is
`public/editorial/combinations/sources/owned-short-hems.json`.

`outfitTuck` supplies the resolved hem to the interface. Independent heading
controls preview one mode without changing the current outfit. Selection,
saving, rating, diary editing, reload and comprehensive export must retain
the selected exact identity. Two reviews may legitimately tie; correct
identity is verified by key and image, not forced numerical differences.

## Qualification checkpoint

The initial colour/ownership candidate passes40 unit cases, targeted strict
TypeScript, renderer checks and independent previous-image pixel/hash
comparisons. The half-sleeve hem extension subsequently passes41 units,
targeted strict TypeScript and renderer checks. The first combined browser
run passes50/59: stale ownership/count fixtures, a one-positive-point-per-mask
assumption, a subpixel selection-anchor shift and the enlarged audit paragraph
are recorded rather than hidden. The new exact owned-half hem/rating/diary/
export case already passes. Full provenance is moved into native disclosure;
the selected card's visual position is explicitly preserved and mask checks
retain role-specific assertions while accepting multiple points in one mask.
Final combined browser qualification and exact-source public delivery remain
separate gates. No earlier release result is reused as proof
of these new bytes. Further book/journal PDF production remains deferred.

At the later22:03 IST checkpoint, the final integrated candidate passes
`npm run build`, all41 units and all59 local Edge browser cases together.
All176 pictures decode and26 source masks are checked. The owned-half case
keeps the reference rating separate from both real hems, saves each, edits
the tucked diary entry, exports four owned-short choices and restores an
untucked save into the matching heading mode. The full suite also verifies
the compact dialog, keyboard-opened provenance, continuous gallery anchor
and phone/landscape controls. Public delivery and owner acceptance remain
separate from this local result.

The later [exact-source delivery receipt](STYLE-HEMS-DELIVERY.md) records
successful hosted/Pages publication, all59 public cases across full/focused
runs and all357 served resources matching the actual Linux artifact. It
retains both30-second exhaustive-check deadlines and the bounded-network
pass rather than describing an uninterrupted green public suite.
