# A colour is a variant, not another style

The owner asks how more cargo colours should fit the existing cargo/denim
cards, then requests an olive-green cargo and light-grey plain-denim example.
The spoken wording self-corrects around denim colours. This implementation
conservatively uses those two new trousers, with unknown sizes and construction
approximations; it does not add a separate green plain jean or invent product
photographs. New reference evidence can refine these records later.

## What to choose

Open **Styles**, then **View variants** on a style's single overview card.
Inside, each existing family has two native trouser-colour controls:

| Trouser type | Current colours |
|---|---|
| Cargo trousers | Black, deep charcoal (very dark grey), olive green |
| Plain denim | Washed blue, light grey |

These are colour options inside the same four families, not new fashion
families. Four overview cards replace the earlier ten-card presentation.
Eight internal type templates and one separately labelled planned slot stay
inside the disclosures. Cargo colour and denim colour are independent for each
family. Changing one select only browses its cards: the selected outfit,
private rating and saved look do not change until a card is activated.
Existing per-family hem and Skater outer controls remain separate.
Selectors use actual garment IDs from `src/wardrobe.ts`, filtered by `model`,
not an assumed list of two colours or a colour family's name.

The owner next explicitly adds **Deep charcoal cargo trousers**: the same
utility-pocket, straight-leg design as black cargos, but lighter very dark
grey. `deep-charcoal-cargos` is a separate owned ID with unknown size and an
approximate neutral `#444444`, not a rename/recolour of the black record.
Collection uses the same garment-only cargo geometry; a public flat SVG
supports selected-only agent requests. Existing styles simply gain the
colour option. Exact outfits/private ratings remain distinct from black;
their model photographs and authored assessments are pending, not borrowed.

### One card per style, not per clothing variation

The owner next asks for a basic single-card view of every style with a
**View variants** control. Styles therefore starts with four collapsed
native disclosures: Skater fashion, Full-sleeve casual, Henley casual and
Oversized Half Sleeve. A clean existing photograph illustrates each style.
Opening it reveals the clothing controls and exact selectable variants;
it does not wear the example, change a rating or overwrite the main outfit.
Enter/Space operate the native summary; closing returns to the basic view
without discarding visit-only browsing choices. No modal or custom keyboard
trap is introduced.

Ribbed full sleeves already use the same `long-sleeve` construction in
inventory. Their `vertical-rib` texture remains truthful, but no longer
occupies a separate Silver ribs card. The regular full-sleeve selector has
all six owned crew-neck shirts. Henley keeps its previously explicitly
allowed distinct neckline style; its existing detail is now structured as
`neckline: henley` so compatible shirt choices do not depend on parsing names.
This is not a new garment, ownership claim or private-key migration.

Every style has an owned-shirt selector, independent trouser colours and
the appropriate hem or outer controls. Charcoal Skater layers permit all
owned full-sleeve inners; olive remains white-inner-only, and white waffle
remains lilac/plain-denim-only. The white/cargo card and its colour control
are unavailable, with the restriction explained visibly, rather than silently
wearing a different charcoal composition. Browsing a restricted outer does
not erase the remembered charcoal-inner choice.

Adding another shirt, colour or supported trouser construction belongs inside
these variants, not in another overview card. A genuinely new construction
still needs deliberate domain support; an overview count is not permission
to invent owned trousers. Actual selection keeps the original exact
shirt/bottom/hem key, art, review and private preference. Overview cards carry
no family-wide score or rating. Only the exact outfit can be rated.

### One Oversized Half Sleeve gallery

The owner subsequently rejects shirt-colour duplicates too: Cargo variant,
Denim variant, Olive/cargo and Olive/denim should not each occupy another card.
The same applies to the white shirt's duplicated pair. The family now has
only two internal cards, **Cargo variant** and **Denim variant**, plus a
shared shirt selector for the three owned waffle shirts, now inside
**View variants** rather than competing with the style overview.

Choose the shirt, independent cargo/denim colours and either hem inside the
same gallery. Browsing updates both cards but leaves the selected outfit
alone. Activating a card uses the original exact shirt/bottom/hem key and
its existing art/review, or the same honest pending state for olive cargos/
grey jeans. Wear/reload synchronizes the selected shirt and hem; the private
handoff also records the view's shirt choice. No old shirt-colour outfit,
image, rating or save is deleted merely because its duplicate card is gone.

The owner suggests a **Cargo jogger variant** and clarifies that heavy-duty
means thick cloth, not army/tactical styling. This is a separate planned,
noninteractive slot under the same family. No actual owned pair, colour or
reference has been supplied. It therefore says **Not in inventory**, has no
photograph/score and cannot enter Collection matching, private outfit keys,
recommendations or combination exports. A proposed type is not an owned SKU.
Actual joggers later require a registered garment and deliberate construction
support, not a fictional bottom ID or a recoloured cargo picture.

For example, open **Oversized Half Sleeve / View variants**, choose the charcoal
shirt, set **Cargo trousers** to olive green, choose **Untucked**, then activate
the cargo card. The selected-piece
rail contains charcoal-half-sleeve and olive-cargos. Choosing light grey in
that family's denim selector does not erase the olive cargo choice. Another
family's colours remain unchanged. Returning to black and activating its card
restores the existing Carbon and cargo photograph and assessment.

## An outfit, an image and a review are different things

Fifteen owned records produce fifty standalone pairs. The full supported
composition set now contains517 exact identities, including historical aliases,
hems and compatible layers. Its207 existing assessed identities and57 paired
owned editorials are not silently multiplied into new artwork or reviews.

`validOutfit` and `outfitCombinations` describe supported composition/private
identities. `hasOutfitArtwork` gates published matching and image presentation.
`reviewedTrouser` explicitly maps only black-cargos and blue-jeans into the
existing score ledger. A grey colour family no longer accidentally means
black trousers; an olive colour family does not identify a trouser cut.

The new trouser cards have original approximate flat SVG illustrations.
They are not generated try-ons, photographs of owned products or assertions
about exact pockets, weave or fit. Pending style cards show these illustrations
with **Preview not created** and **Fashion score: Pending**. Activating one
clears the stale main model/score, lists the exact pieces and offers an agent
request. It does not show a black or blue model as if its trousers had changed.

The request includes the explicit card's hem and inner-to-outer ordering,
plus correct public SVG reference paths. A freely assembled Collection draft
still leaves styling unspecified. No request contains private ratings/history,
automatically calls image generation or installs a new catalogue look.

New-colour plans, boards, diary entries and personal ratings remain valid
private records. Their exact keys differ from black/blue records. Preference
handoffs expose `artworkAvailable: false` and a null authored assessment for
pending colours rather than failing or copying another review. Pending Saved
records also use a labelled placeholder. Lilac/white-waffle layering can retain
either plain-denim colour; cargo or another inner still clears incompatible
hidden fields in diary/calendar forms.

Today's Pick continues to use published owned compositions only, with the
same personal1-2 veto and best-effort three-day variety. A valid new composition
without its preview/review is not yet a published automatic recommendation.

## Extension and evidence boundary

A future explicitly owned cargo colour is another bottom record with a stable
ID and `model: 'cargo'`; its native options derive automatically. Give its
garment illustration an actual asset path and author exact outfit images and
reviews before publishing it as a completed look. Do not alias its ID to black
or classify it as denim merely to reuse points. New trouser *types* need their
own deliberate construction/control policy; this change adds colours, not an
unbounded taxonomy.

Three domain scenarios cover type constraints, pending image/score/request
boundaries and private round-trips. One browser scenario covers browse-only
changes, family/type independence, pending selection/download, original-art
restoration and keyboard focus. The half-sleeve follow-up adds one domain case
covering all twelve existing shirt/type/hem identities and invalid shirt
substitution, and one browser case for colour browsing, exact selection,
reload/saved preservation and the unowned jogger boundary. Active-card count
expectations now distinguish ten buttons from the separate planned article.
The style-first follow-up adds one domain case for exact full-sleeve options,
neckline guards and private identity, and one browser case for keyboard
disclosure, ribbed selection/reload, browse-only behavior, fixed layer rules
and invariant overview counts. Existing scroll, rating and responsive sources
now explicitly open the relevant style. These sources are authored, **not run**.
Application build/tests/browser execution, deployment observation and new PDF
production/review remain owner-paused. Source review is not runtime or human
appearance acceptance. No new model artwork was generated for this example.
