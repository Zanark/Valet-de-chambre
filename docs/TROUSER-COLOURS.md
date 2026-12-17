# A colour is a variant, not another style

The owner asks how more cargo colours should fit the existing cargo/denim
cards, then requests an olive-green cargo and light-grey plain-denim example.
The spoken wording self-corrects around denim colours. This implementation
conservatively uses those two new trousers, with unknown sizes and construction
approximations; it does not add a separate green plain jean or invent product
photographs. New reference evidence can refine these records later.

## What to choose

Open **Styles**. Each existing family has two native colour controls:

| Trouser type | Current colours |
|---|---|
| Cargo trousers | Black, olive green |
| Plain denim | Washed blue, light grey |

These are colour options inside the same four families/fourteen cards, not
new fashion families. Cargo colour and denim colour are independent for each
family. Changing one select only browses its cards: the selected outfit,
private rating and saved look do not change until a card is activated.
Existing per-family hem and Skater outer controls remain separate.
Selectors use actual garment IDs from `src/wardrobe.ts`, filtered by `model`,
not an assumed list of two colours or a colour family's name.

For example, set **Oversized Half Sleeve / Cargo trousers** to olive green,
choose **Untucked**, then activate its charcoal cargo card. The selected-piece
rail contains charcoal-half-sleeve and olive-cargos. Choosing light grey in
that family's denim selector does not erase the olive cargo choice. Another
family's colours remain unchanged. Returning to black and activating its card
restores the existing Carbon and cargo photograph and assessment.

## An outfit, an image and a review are different things

Fourteen owned records produce forty standalone pairs. The full supported
composition set now contains414 exact identities, including historical aliases,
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
restoration and keyboard focus. These sources are authored, **not run**.
Application build/tests/browser execution, deployment observation and new PDF
production/review remain owner-paused. Source review is not runtime or human
appearance acceptance. No new model artwork was generated for this example.
