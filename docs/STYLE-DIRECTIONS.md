# Fashion directions for this wardrobe

Research reviewed 17 December 2026. These are styling directions, not a
scientific classifier or mutually exclusive cultural identities. Garment
examples below use the ten confirmed owned pieces. Shoes, accessories,
jackets and half-sleeve colours have not been established as inventory.

## Current edit: considered colour, not every possible pair

The owner rejected the similar-depth charcoal-led layered example as having
"no character at all", then asked for combinations supported by fashion colour
theory. This is a project-specific taste correction, not proof that charcoal
and blue are inherently incompatible. All sixteen owned pairs were reviewed
against the existing single-top contact sheet. Twelve are now recommended;
four remain selectable manually but are held from the stylist.

The practical checks are **value** (light versus dark), **saturation**
(muted versus vivid), warm/cool balance, visible texture and a clear focal
point [R6, R7]. A neutral bottom does not automatically make every top a good
recommendation. Closely related values need a deliberate source of interest.
These are authored judgments using approximate images and colour swatches,
not measured fabrics, calibrated colour analysis or mathematical beauty.

| Owned top | Black cargos | Washed blue jeans |
| --- | --- | --- |
| Brick red | Recommend: saturated warm focal top, quiet dark anchor | Recommend: brick warmth against cooler, lighter denim |
| Sand | Recommend: clear warm-light/dark contrast | Recommend: warm neutral against cool denim |
| Brown waffle | Recommend, lower priority: waffle/Henley detail carries a close dark palette | Recommend: warm textured brown against lighter cool blue |
| Grey-white rib | Recommend: light/dark definition plus rib texture | Hold: compatible but softer than this edit's stronger definition |
| Olive rib | Recommend: muted earth colour and texture framed by black | Recommend, lower priority: restrained earth/denim balance, less contrast |
| Lilac | Recommend: a soft coloured focal top sharply framed by black | Hold: valid soft palette, not the stronger-character direction requested |
| Cloud white | Recommend: deliberate graphic light/dark contrast | Recommend: clean light top against visibly blue denim |
| Charcoal | Hold: inadequate value/texture separation in these studies | Hold: withdrawn from this contrast-first edit after the charcoal-led rejection, not a universal ban |

Styling, daily suggestions, inspiration matches and newly generated capsules
share this eligibility decision. A lock with no approved pairing yields an
explicit empty result, not a held fallback. Twelve is the curated pool, while
sixteen remains the ownership/compatibility pool. Historical capsule backups
and actual-wear records must not become invalid when editorial taste changes.

Every half-sleeve-dependent study is **unconfirmed**, including a neutral
reference with no colour field. Its unknown outer cannot inherit approval
from an otherwise good inner/trouser base. The later owner feedback restores
the primary layered direction, while retaining that unconfirmed status.
Its outfit headline is "Full sleeves, half sleeves"; short-only historical
studies remain unconfirmed. Restoring a silhouette does not confirm its colour.
No new imagery was generated for this correction. The sixteen existing
single-top pictures were inspected together; that is bounded editorial
review, not owner appearance acceptance.

## What the layered reference actually represents

The usual term is **grunge**, rather than "grunger". Calling the supplied
outfit **grunge-inspired layering** is reasonable; calling every T-shirt
over a long sleeve a complete grunge outfit is not. EBSCO locates grunge in
Seattle music, everyday flannel, long sleeves, jeans and boots [R1]. NSS
traces the double-tee through grunge, skate culture and later Y2K imagery
[R2]. The same construction crosses styles.

The owner's plain textured tops, relaxed cargo denim and restrained reference
look also support **layered streetwear** and **skater-inspired layering**.
Neither label confirms ownership of the illustrated outer, its colour,
skate shoes, a band tee or a flannel shirt. A style card must say when it is
an illustrative reference awaiting garment details.

## One style, different trousers

At 18:43 IST on 17 December 2026, the owner rejected the separation of the
pictured grunge/skater and relaxed-denim layers: "I would consider them both
to be the same style." Their stated difference was the trousers, not the
layering. That is an explicit VALET classification choice, not a universal
claim that every cargo or denim outfit has the same aesthetic.

The root problem was one `FashionDirection` per example outfit. Research
labels that can overlap were presented as if changing trousers created a
new style. `src/fashion.ts` now gives each direction a `variants` array;
`src/main.ts` renders one named section and heading per family, with separate
existing outfit buttons beneath it. The same correction merges the plain
white-top and brown-waffle trouser swaps rather than leaving identical
duplication elsewhere in the gallery.

All eight examples remain selectable across five families. The internal
variant identifiers remain unchanged, including the historical `skater`,
`normcore` and `tonal` button IDs; they are not separate displayed styles.
The exact outfit key, image, AI assessment and personal rating belong to
each variant, not its family. A 91/100 cargo illustration and 90/100 denim
illustration can therefore share a style heading without averaging or
copying either assessment. Saving/rating one does not save/rate the other.
No new garment, fit fact, image, recommendation or storage migration follows.

## The strongest useful families

| Direction | What makes it different | Example using confirmed pieces | Honest boundary |
| --- | --- | --- | --- |
| Grunge / skater layering | One half-over-full silhouette drawing on overlapping grunge/skate references [R1, R2] | Cloud-white long sleeve with either black cargos or washed blue jeans; outer still unconfirmed | One primary style with two trouser variants, not two cultures inferred from trousers. No invented flannel, distressed jeans, boots or skate activity. |
| Minimal / everyday casual | Restrained colour, unfussy silhouette and ordinary comfortable basics [R3, R4] | Cloud-white long sleeve with either black cargos or washed blue jeans | Cargo detail and denim change the outfit, not its displayed family. Neither proves tailored quiet luxury or expensive fabric. |
| Texture-led casual | Rib or waffle fabric supplies interest instead of a print; a styling technique, not a separate subculture [R6] | Brown waffle long sleeve with either black cargos or washed blue jeans | The darker variant relies more on visible texture; lighter denim changes contrast, not the family. Actual garments remain the reference. |
| Utility-inspired casual | Practical pocket detail, relaxed trousers and a functional visual language [R5] | Olive ribbed long sleeve + black cargos | Cargo pockets do not establish technical performance, protective workwear or military clothing. |
| Colour-accent casual | One coloured top is the focal point against a quieter bottom; an authored palette direction, not a historical movement | Brick-red or lilac long sleeve + black cargos | A red top does not turn the outfit into punk, and lilac does not establish a separate fashion identity. |

**Current gallery structure:** one primary conditional layered family and
four single-top families, containing the same two layered and six
colour-reviewed owned-piece outfit buttons. Shared headings, not a colour
dropdown or a second style label for different trousers.
The separate single-short-sleeve study remains historical rather than a new
owned option. Actual owned garments continue to be selected through Collection.
The [feedback release](LAYERS-SCROLL-RANDOM.md) explains the later owner choice,
scrolling collection and random pool's reviewed-base/unknown-outer distinction.
The layered grouping is the owner's explicit choice. Applying the same rule
to other trouser-only swaps is the implementation decision; the remaining
labels are exploratory product directions, not owner approval of every look.

## What should not be advertised as available yet

**Gorpcore / technical outdoor:** cargos alone do not provide the technical
shell, outdoor footwear or performance fabrics needed to support that claim.
**Techwear:** a dark palette and pockets do not establish technical function.
**Ivy / preppy, dark academia, tailoring-led smart casual, old-money or quiet
luxury:** the current inventory does not include confirmed Oxford shirts,
knit vests, blazers, chinos, tailored trousers or loafers. **Athleisure:**
ordinary tees and jeans are not a confirmed sportswear set.

Those could become future directions after actual items are supplied. They
are not reasons to invent possessions or recommend purchases now. Likewise,
"earth tones", "pastel" and "monochrome" describe palette treatments that can
overlap the directions above; multiplying them into unrelated cultures would
make the gallery less useful.

## Half-sleeve correction

The owner explicitly clarified that no half-sleeve colours have been shared.
The earlier eight-colour control therefore has no basis as an availability
selector, even with its trial disclaimer. Remove those choices. A neutral
outer visible in an existing reference picture is **illustrative**, not
confirmation of a charcoal, white or any other owned half-sleeve shirt.
Preserve earlier private saves as historical unconfirmed studies rather than
silently deleting or relabelling them as confirmed inventory.

## Style-family qualification and delivery

Local checkpoint, 17 December 2026, 18:57 IST: build and all 33 unit cases
pass; all 55 disposable local Edge browser cases pass together in 3.2 minutes.
The focused Combine case also passes across four viewports. It requires one
layered family heading containing both trouser choices, with the selected
button wearing the correct bottom. The new private-rating case assigns
disposable ratings of 1 and 5, saves both, reloads and verifies separate
keys, ratings and unchanged AI assessments. These are fixtures, not owner
preferences. Existing wheel/keyboard gallery, glass, all 160 preview decodes,
historical saves, private tools and comprehensive export cases remain green.

Workstream 21 maps to issue 20 and Project 22; an independent GraphQL read
at 18:57 IST verifies Open / In Progress. Exact-source deployment and public
qualification remain pending at this checkpoint. No new image or screenshot
review, physical-device/Safari qualification, owner acceptance or renewed
book/journal PDF review is claimed. The old small empty-Saved limitation is
unchanged and outside this taxonomy correction.

## Sources and their scope

- **R1 — EBSCO, "Grunge fashion", Christina C. Angel (2022).**
  Full article read; supports cultural origins and typical garments, not
  personal styling suitability.
  https://www.ebsco.com/research-starters/music/grunge-fashion/
- **R2 — NSS, "Longsleeve and t-shirt, layering before layering".**
  Relevant history and skate/Y2K passages read. Its speculation about injury
  protection is not adopted as evidence or advice.
  https://www.nssmag.com/en/fashion/34678/longsleeve-tshirt-layering
- **R3 — Vogue, "The Minimalist Fashion Edit".**
  Introductory definition read; a commercial womenswear edit used only for
  restrained staples/understatement, not a menswear shopping prescription.
  https://www.vogue.com/the-minimalist-edit
- **R4 — Stitch Fix, "Normcore Aesthetic" (14 December 2021).**
  Definition, cross-gender scope and plain-top/relaxed-denim passages read.
  Its optional shopping and logo-removal advice is not adopted.
  https://www.stitchfix.com/women/blog/trends-and-occasions/normcore-aesthetic/
- **R5 — Carhartt, "Men's Work Pants: Fits, Fabrics, and Features"
  (20 August 2026).**
  Fit/material/function sections read. First-party product guidance supports
  the utility distinction, not a claim that the owner's cargos are Carhartt,
  safety equipment or made from the same fabrics.
  https://www.carhartt.com/blog-carhartt-mens-work-pants-guide
- **R6 — The VOU, "Tonal Dressing for Men" (11 October 2026).**
  Related-colour, texture and lightness sections read. Its useful distinction
  is between an aesthetic comparison and exact colour or body-shape claims.
  https://thevou.com/blog/tonal-dressing-style-guide-men/
- **R7 — Seymour Maison, "Color Theory for Men's Wardrobes" (May 2026).**
  Full article read for practical value, saturation, focal-point and texture
  discussion. Absolute neutral-family/greyscale guarantees and complexion
  diagnosis are not adopted. Neither source proves personal attractiveness;
  no WCAG text-contrast threshold is used to judge garments.
  https://www.seymourmaison.com/journal/color-theory-for-mens-wardrobes/

MR PORTER's long-sleeve and utility guides also appeared in search, but full
article access was not established; the long-sleeve fetch returned HTTP 403.
A FashionBeans workwear fetch likewise returned 403. Neither is represented
as a fully read source or needed to support the conclusions above.
