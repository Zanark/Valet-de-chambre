<a id="ch06"></a>
# 6. A photograph is evidence, not a promise

**Question:** How can six useful wardrobe workflows stay private and free of
per-use AI service charges?

By the end of this chapter you should be able to follow a real photograph
from selection to local storage, explain what each matcher actually knows,
and recover a failed save without replacing unreadable history.

## Start with the difference between looking real and being real

### A worked boundary: five colours do not mean five new constructions

On24 December the owner supplied five sweatshirt colour references and
explicitly warned that they were not the actual products. All five shared
the existing Olive sweatshirt's fit. A realistic picture could have tempted
the implementation to copy a reference model's neckline, undershirt or cut.
The owner's statement instead determines construction; the pictures inform
only approximate Burgundy, Light Green, Navy Blue, Brown and Dark Brown.
Size and fibre remain unknown [S219].

The new IDs each join the same17 permitted owned bottoms, producing85 exact
untucked pairings. Their85 authored judgments are independent of Olive's
points and the owner's private stars. Reusing the reviewed Olive product
raster preserves its silhouette, alpha and photographic shading; a local
colour derivative is still not an actual-owned photograph or a fresh AI
generation. The original five products and assessments do not change.

Now change the bottom from black cargos to a pintuck jogger. The correct
preview is a different registered photograph whose mask filenames are not
derivable from its photo filename. Looking up the complete template record
preserves that distinction. Carpenter jeans instead explicitly reuse the
Olive cargo-denim route and disclose the retained photographed pockets.
The same exact IDs, source hashes and limitations must survive an export;
a plausible on-screen sweatshirt alone cannot demonstrate that handoff.

<a id="ch06-q-colour-reference"></a>
**CH06-Q-colour-reference.** Does a commercial colour picture authorize
copying its white underlayer, or does a good new clothing score authorize a
dedicated model photograph?
[Try before reading.](#ch06-a-colour-reference)

<a id="ch06-a-colour-reference"></a>
**CH06-A-colour-reference.** Neither. The owner confirmed colours and the
existing Olive cut, not another owned garment. A composition score is an
authored assessment, not a saved personal rating or production authority.
Complete product boards and approximate registered previews can exist
without producing a new dedicated editorial.
[Return to the question.](#ch06-q-colour-reference)

The earlier implementation history follows; it does not describe the current
product-image renderer.

The later individual-clothing view makes that distinction visible. Collection
now shows a garment without a person by default; complete outfits still use
the fictional model editorials. A local SVG renderer chooses long/short
sleeves or trouser outlines, then applies the owned colour and construction
cues. Waffle, ribs, a Henley placket and cargo pockets help identify the item,
but cannot recover exact fabric or cut from metadata. The footer explicitly
calls these illustrations approximate [S51].

For example, selecting the grey ribbed shirt and black cargos shows two
separate garment illustrations beside the existing full-outfit cover. Their
IDs still match the same outfit and private rating; changing a thumbnail is
not changing an outfit identity. If the owner supplies a local garment photo,
that existing override still takes priority. A photo containing a person is
not automatically segmented: the model-free guarantee describes the supplied
defaults, not unseen private uploads. This new browser scenario is authored,
not executed under the continuing qualification pause.

The next inventory addition exercises that separation without changing the
screen: deep charcoal cargos use the same pocket/leg design as black, with
a lighter approximate very-dark-grey fill. Their distinct garment ID grows
the existing cargo dropdown, not the number of style overviews. A rating
for black cannot become the charcoal rating merely because their silhouettes
match. The new bottom is valid for exact private records and agent requests,
but its outfit photographs and authored scores remain pending [S52].

The entrance adds another distinction: blur can belong to a frame without
belonging to the photograph being inspected. The owner asks for the blurred
butler surround back on desktop, while the earlier rejection of blurred empty
space inside outfit previews still stands. These are different components,
not contradictory global preferences [S53].

The entrance uses its own `::before` layer behind the portrait. A later CSS
rule had replaced that layer's photograph and filter with solid charcoal.
Restricting that override to narrow screens restores desktop ambience without
filtering the magazine, its lettering or its entry control. The background
extends beyond the clipped entrance so blur edges stay offscreen; it cannot
intercept pointer events. Moving the filter onto the entrance itself would
instead blur its children, including the text the reader needs to see.
Changing to a narrow phone viewport retains the previous solid surround.
The corresponding browser checks are maintained source, not executed results
under the continuing qualification pause.

The magazine's fictional people look photographic. That does not make them
photographs of the owner. The single-view edition recolours the central preview,
but does not reconstruct the selected garment's fabric or construction. The
owner parked the 3D direction, commissioned the magazine, then selected the
six practical proposals. This sequence changes the product boundary: the
editorials supply art direction while actual owner-supplied photographs supply
evidence of garments and wears.

There is no new image-generation service hidden behind the tools. A probe did
not find a ready local inference command or the expected Python packages.
That observation is narrower than "this machine cannot generate images."
Rather than install a large unqualified model or spend credits after a
zero-additional-cost request, this edition processes real selected photographs
in the browser and reuses the already generated editorials.

The six workflows therefore share a useful invariant: a convincing visual
must never manufacture an ownership or actual-wear fact. A candidate purchase
is not inventory; an inspiration image is not a confirmed garment; a calendar
plan is not a diary record. These distinctions also make the implementation
smaller. There is no account, remote inference, upload server or credential.

### When the mask becomes the bug

The owner later rejected the recoloured previews, identifying colour on a
face and a missed sleeve wedge. An image loading successfully says nothing
about which pixels changed. The relevant invariant is spatial: every visible
shirt component must be covered, while skin, trousers and scenery remain
outside the mask. This is a fixed-source editing task, not a general garment
recognition system.

The offline renderer starts with hue/saturation candidates inside a bounded
source region, authored interior cloth seeds and explicit background seeds.
Five seeded GrabCut iterations estimate the boundary. Components of at least
80 pixels are retained: keeping only the torso-connected component had removed
a real sleeve separated in the photograph by the model's hand. Source-aligned
inclusion and exclusion polygons then repair the ambiguous sleeve and neck;
enclosed-hole filling runs last. These coordinates and thresholds belong to
the two particular source photographs. Moving a pose invalidates them.

Consider the cargo model's dark red fold. A broad warm-colour skin rule treats
that shadow like a hand and removes it. Adding an exposure condition and
interior cloth constraints preserves the fold; explicit head/neck exclusions
prevent red skin shadows from entering the shirt. The changed-condition retry
is the pale shirt: multiplying display-encoded RGB and clipping highlights
can flatten its folds. Instead, the script converts to linear light, divides
luminance by the garment median, raises relative shading to 0.7 and uses a
soft highlight shoulder before converting back. This preserves a suggestion
of lighting, not calibrated garment colour.

Only two masks are solved; each is reused for five target colours. Segmentation
and encoding happen offline, so selecting an outfit only fetches a static
600-by-800 WebP. Browser regressions inspect positive sleeve/collar/hem pixels,
negative skin/background pixels and the protected cargo-face rectangle.
Actual enlarged crops and all ten palettes supply separate visual evidence.
Neither selected samples nor the owner's request for perfection establish
universal pixel correctness. See S16 and the repair receipt.

<a id="ch06-q02"></a>
**CH06-Q02.** Why can a rule that keeps the largest connected shirt component
still lose valid cloth? What must change if the photograph changes?
[Attempt before reading.](#ch06-a02)

The separate butler cover uses a source-aligned transparent **head and bow-tie** layer
above live masthead text. A rectangle-only draft accidentally retained wall
pixels and hid letters: a correct z-index did not imply a correct silhouette.
Its pixel regression therefore checks opaque face/hair and transparent
surrounding lettering areas. The new cover used image-generation calls;
that does not change the tools' no-runtime-inference boundary or imply free
generation.

The later type adjustment separates two controls that are easy to confuse.
Letter alignment determines where VALET sits relative to CHAMBRE; the alpha
mask determines which photographic details sit above either word. Right-aligning
both lines and reducing VALET's tracking reveals its L beside the head, without
moving the figure. Adding the separately traced bow tie protects it where the
second line crosses the shirt. Changed-condition retry: lifting the entire
torso would protect the tie but hide CHAMBRE too. Preserve head opacity, add the
tie silhouette, and require neighboring shirt pixels to remain transparent.
The owner's next correction made VALET 20% larger than CHAMBRE to expose more
of the A. The earlier equal-size request is historical, not an invariant to
preserve against newer direction; the stationary head/tie mask still applies.
Raising only VALET subsequently reveals its upper L serif without moving
CHAMBRE; the enlarged italic de is a separate size change.
Even right-aligned boxes can leave unequal visible edges: final-character
tracking and glyph bearings are not ink. The final T/E check uses actual font
metrics, and its optical compensation must be remeasured if font, size or
tracking changes. Container centering, line alignment and glyph alignment are
three different invariants.
The owner's choice is specific to this composition, not a universal magazine
rule. See S20.

A subsequent annotation moves the small stylist label below service and
removes the side callout. Aligning that label to the old 77%-wide container
initially overshot the word. Shrink-wrapping the copy to its headline, with
the same maximum width, makes the requested relationship explicit: label
below heading, within service's horizontal span, and above the deck.
The geometry check failed before that correction and passes afterward.
This changes cover copy, not the underlying collection totals. See S21.

### Centered in which box?

The later wide-desktop screenshot exposed a different spatial invariant:
the portrait's center must equal the viewport's center, not just its parent's.
At 2560px wide, a left-anchored 1560px parent centers its child at 780px instead
of 1280px. Grid centering can be working correctly while the result is 500px
left of the intended position.

The fixed cover's `inset:0` did not cancel an older media query's `max-width`.
Explicitly resetting that maximum lets the background fill the viewport while
the inner portrait retains its own aspect ratio. Changed-condition retry:
the original 1440px case passes even with the defect; cross the 1600px media
boundary and test 1599px/1600px as well as 2560px/3440px. Assert parent coverage
and child center separately, rather than treating a no-overflow check as proof
of correct composition. See S19 for the actual failing-then-passing case.

### A new pose is a new mask, not a new tint

The later layered collection deliberately uses new sources. Six textured
studies retain their generated waffle/ribbed fabric; two smooth-inner sources
provide ten palette derivatives. Only the latter need colour replacement.
Their inner sleeve/collar masks are separate from the outer-shirt masks.
The outer tee, white sneakers and reference watch remain styling references,
not new owned records.

The flat cyan studio background makes separation easier, but hue alone is not
enough. A dark denim pixel can have a cyan hue and high relative saturation
while remaining almost black. Requiring high brightness as well as saturation
prevents those cloth holes in these sheets. Changed-condition retry: the
textured denim generation ignored the flat-background instruction. A cutout
then lost brown sleeves into a similarly coloured gradient. Retaining that
original background preserves more truthful garment pixels than publishing a
damaged cutout. Source-specific thresholds are not a general recognition model.

Regression checks therefore inspect new inner/outer disjointness, positive
collar/sleeve pixels, negative skin/outer/trouser pixels and protected pants in
the person mask. Historical marked-sleeve tests remain historical. A successful
decode still cannot establish masking quality. See S18 for actual attempts,
the original generation-input boundary and the casting correction for future
fictional Indian models with dusky/brown skin; existing people are not relabelled.

### Movement changes the evidence boundary

The later pose request exposes a useful design tradeoff. A crossed hand can
look expressive while hiding the very panel that needs recolouring. A stride,
modest torso pivot or lateral weight shift supplies movement without covering
the front. Asymmetrical arms can bend outward beside the body, leaving separate
visible inner sleeves and clear skin boundaries. These are art-direction
constraints, not a requirement that every person stand rigidly frontal.

```mermaid
flowchart TD
  A["Six generated source sheets"] --> B["Isolate18 complete connected people"]
  B --> C["Fit each into600x800 without stretching"]
  C --> D["Separate person, inner and outer masks"]
  D --> E["Protect authored skin, hair, cloth and trouser samples"]
  E --> F["Recolour only cloth in linear light"]
  F --> G["160 static previews, unchanged outfit paths"]
```

*The new pose owns a new mask. The browser still selects an ordinary static
file; it does not solve segmentation or generate a person on each click.*

Worked example: a stepping shoe extends beyond the nominal middle third of
a three-person sheet. Cutting exactly at the panel boundary clips the shoe.
Connected-person extraction instead isolates the complete figure and fits
its bounding box inside a padded portrait, without stretching legs or changing
perspective. A figure touching the actual sheet edge is rejected, not silently
called complete.

Changed-condition retry: a black cargo fold reflects the magenta backdrop.
Hue and relative saturation alone call it background. An attempted
brightness-or-saturation rule then also removes dark hair. Requiring bright
chroma preserves these particular dark pixels. Strong green/cobalt garment
cores and a small boundary neighbourhood separately prevent faint trouser
noise from entering a shirt mask. The first generated sheet's dark background
halo needed an actual image edit; a prompt is not a segmentation guarantee.

The current renderer reproduces160 exact hashes from18 public-safe source
crops, with no private original sheets needed. It verifies unchanged RGB
outside every tinted mask before lossy encoding. Authored positive/protected
samples, disjoint layers, person containment and visual detail review check
different failure modes; no one of them proves universal pixel correctness.
The old crossed-hand/face tests remain historical regressions rather than
being retargeted to conveniently passing new coordinates. See S27.

<a id="ch06-q03"></a>
**CH06-Q03.** Why is successful decoding of all160 previews insufficient
after a pose change? What additional evidence would catch a magenta-reflected
hole in black trousers? [Attempt before reading.](#ch06-a03)

### Separate what should move independently

A useful pose still looked dull under a full-frame dark gradient. The gradient
made white captions readable by darkening the face and fabric too. Increasing
global brightness would leave those competing responsibilities coupled.
Moving the caption into a separate rail lets the model stay bright without
turning the text into an unreadable overlay.

```mermaid
flowchart TD
  A["Existing person and cloth masks"] --> B["Exact alpha / offline cloth tint"]
  B --> C["Foreground transparent WebP"]
  B --> D["Same alpha as independent cast shadow"]
  E["Selected top family"] --> F["CSS wall, key light and floor"]
  G["Mouse input / one pending frame"] --> H["Light position, shadow and display exposure"]
  H --> C
  H --> D
  H --> F
```

*The browser combines independent pictures and CSS layers. It does not infer
surface normals or reconstruct light striking the fabric.*

Worked example: a white shirt is still an ordinary offline derivative.
Its exact person mask becomes alpha; the browser selects a stone backdrop
and draws a separate contact/cast shadow. A mouse movement alters the backdrop
key, shadow offset and modest uniform subject exposure. The outfit identity,
image URL and saved record do not change. At rest there is no animation loop.
Touch or reduced motion uses the same complete, static composition.

Changed-condition retry: inward feathering softens a protected hand-edge pixel
from opaque255. Keep the assertion and reject the feather, rather than calling
partial skin transparency acceptable. A second boundary is compositing order:
blurring the fill of a masked shadow leaves a hard silhouette. Blurring its
parent operates after the child's mask. The actual contact revealed duplicate
sharp fingers; the correction softens only the shadow, not the person.

The useful guarantee is bounded: all160 alpha planes stay inside their source
person mask and authored hands/hair/skin remain opaque. Binary source edges,
magenta spill, baked-in highlights and approximate garment colour remain.
Display exposure is not physical relighting, and still poses are not animation.
Visible image failures also remove the otherwise orphaned shadow. See S28.

<a id="ch06-q04"></a>
**CH06-Q04.** Why can moving the light behind a transparent model change the
studio without making the cloth's original highlights move? Which claim would
need evidence not supplied by these alpha masks? [Attempt first.](#ch06-a04)

### A styling reference is not an implicit selection

The next correction was not a mask defect. One selected top produced two
visible tops because the earlier layered example had been generalized to
every outfit. Better edges could not repair the wrong composition.
The selected state must first describe the number and roles of the tops.

<a id="colour-eligibility"></a>
#### Approval belongs to the whole outfit

The owner's later colour correction exposed a separate failure: all sixteen
owned combinations were positively ranked, and a reference layer inherited
the flattering title of its base. A good brown/blue base cannot approve an
unknown outer. `describeOutfit` now marks the entire reference unconfirmed,
score zero. The initial curation called it "Layering on hold"; the later
owner feedback restores the direction as "Full sleeves, half sleeves",
without changing its unconfirmed status. The colour review admits twelve owned
pairs and holds four softer/flatter studies from this contrast-first edit.
Every recommendation states its principle and focal point; these are editorial
judgments, not percentages of attractiveness.

```mermaid
flowchart TD
  A["Valid owned IDs and preserved composition"] --> B["Describe whole outfit"]
  B --> C{"Review status"}
  C -->|recommended| D["Styling, daily, inspiration, new packing"]
  C -->|held or unconfirmed| E["Manual selection and labelled history"]
  classDef step fill:#25323d,stroke:#9db6c6,color:#f4f1e8
  class A,B,C,D,E step
```

*Validity protects the record; eligibility controls the recommendation. Neither
the generated picture nor a good inner/trouser pair fills the unknown outer.*

Worked example: load the rejected charcoal/blue reference from an old save.
Its composition and picture still load, but the headline says "Full sleeves,
half sleeves", not the approving "Off-duty, on point". Selecting the brick-red/black colour-accent
card switches to a reviewed single-top outfit. Six owned-piece variants and two
conditional layered variants are offered under five shared style families.
The sixteen-pair [review](../../STYLE-DIRECTIONS.md) distinguishes
practical value/texture guidance from universal colour prohibitions.

**Predict before continuing:** should a new capsule use a held pair merely to
reach fourteen days? No. A shortfall is truthful; borrowing a held outfit would
contradict the recommendation contract. Changed-condition retry: an older
fourteen-outfit capsule must still restore because its owned IDs remain valid.
The [algorithm chapter](../02-algorithms/chapter.md) traces the separate sets
and the regression that protects this distinction.

#### Restore a preference without inventing evidence

The owner then explicitly brought layering back as their primary fashion
direction. Silhouette preference and palette knowledge are different axes:
the first is known while the second remains incomplete. Removing layer cards
would ignore the new preference; marking them fully approved would invent
the missing outer. The two primary outfit variants therefore select a real owned base
plus an explicitly unconfirmed reference outer. Existing saved preferences
are left intact; new visitors start layered.

The same correction changes only Collection's old pagination contract.
All ten cards now live in a focusable, vertically scrollable region. Artwork
uses the full card-inner width with a 3:4 ratio; captions share that width.
Natural card height avoids squeezing serif text to fit an arbitrary page.
Rerendering captures scroll position and the focused garment ID, rebuilds
the cards, then restores both without a focus-induced jump. A search or
filter deliberately resets position. Other existing paginated tools retain
their measured-screen contract; the new random section has a separately
labelled scrollable detail region on compact screens.

**Changed-condition retry:** scroll to the last garment and press Enter.
The selected state changes, but the region stays in place and the replacement
button retains focus. Now filter the list: the region starts at the top
instead of retaining an obsolete offset. Browser cases exercise actual wheel
and Home/PageDown input as well as both artwork/caption edges at six sizes.
See S26 and the [feedback receipt](../../LAYERS-SCROLL-RANDOM.md).

#### A scrolling gallery must not secretly remain pages

The next screenshot still contained Previous/Next and an open Screen picker
in Combine. Collection was scrollable, but the earlier implementation had
preserved measured sections everywhere else. The owner's correction
explicitly extends the exception to the visual style gallery. Merely styling
its dropdown differently would not meet that outcome.

Remove the Combine pager's construction, refresh calls and navigation
markup. Keep every style button in one labelled native scroll region,
with natural-height cards and full-width 3:4 pictures above aligned text.
Other long forms still use `ScreenPager`: this is a targeted browsing change,
not a storage or workflow migration. A mouse wheel or PageDown now moves
through actual content rather than selecting another hidden group.

**Worked example:** at the bottom of Combine, focus the colour-accent card
and press Enter. Its selected state and the main preview update without
replacing that button. The first implementation nevertheless moved the
card 85px: a shorter live summary after the cards reduced the scroll range.
Moving the summary before the cards allows native scroll anchoring to
preserve the focused card's visible position. Its numeric scroll offset
can change when earlier content reflows; the screen position is the useful
invariant. Check both actual keyboard/wheel travel and actual card bounds.

**Changed-condition retry:** resize to short landscape. The gallery becomes
denser but retains portrait image ratios and ordinary vertical scrolling.
Now return to a small phone: all eight cards still exist without hidden
page markers or pagination controls. Home reaches the beginning and End
reaches the end. See S30 and the [correction receipt](../../NATURAL-SCROLL-GALLERY.md).

The same feedback rejects the independent studio's abstract geometry.
Removing a diagonal plane and hard floor boundary is safer than generating
another person merely to change the setting. The retained transparent
subject sits against a restrained continuous daylight treatment; its
shadow is compressed onto the floor rather than repeated upright.
This changes presentation, not source garment pixels or fashion points.
It is not proof of a photographic room, new light on fabric, or human
appearance acceptance.

<a id="ch06-q06"></a>
**CH06-Q06.** After moving the changing summary above the cards, selection
changes `scrollTop` but the focused card stays at the same screen position.
Is this still the reported jump? What should the regression measure?
[Attempt before reading.](#ch06-a06)

#### A style family is not an outfit identity

The owner next compared the two half-over-full examples and rejected their
separate style labels. Changing from cargos to denim did not make the same
layering into a different style for this wardrobe. The gallery had confused
an example with its category: each `FashionDirection` contained one outfit,
so adding another pair of trousers also added another apparent style.

`FashionDirection` now owns a `variants` array. The family supplies one named
section, heading and description; each `FashionVariant` supplies an existing
outfit button, its image and its exact selection. The same rule joins the
plain-top and waffle-top trouser swaps. That first candidate organized eight
examples under five headings. Later owner feedback rejected the remaining
crew-neck colour/texture subdivisions as well. Three families then remained:
layered, single-top casual and Henley casual; the last distinction was
explicitly allowed by the owner after checking Henley/denim advice.
This organizes authored gallery examples, not a new automatic classifier
for every historical or manually selected outfit.
The subsequent confirmed charcoal half sleeve adds a fourth family, not a
new name for one of the historical layered references.

**Worked example:** select the cargo variant under Skater fashion.
The selected state still contains the white inner, black cargos and unknown
reference outer. Select its denim neighbour: the family heading stays the
same, but the bottom and exact outfit key change. Save both. They produce two
records, not one family record with whichever trousers were chosen last.
The existing Copilot assessments also stay separate; shared style does not
make distinct colours or personal preferences interchangeable.

**Changed-condition retry:** rate the cargo variant one and the denim
variant five, then reload. Both ratings must survive under their own keys.
Now remove the outer by selecting a single-top example: keeping the same
trousers does not preserve the layered composition. The owner's rule works
in one direction: trousers alone are not a new style; shared trousers do
not make every composition the same style. No storage schema or eligibility
change is needed. See S35 and the [classification correction](../../STYLE-DIRECTIONS.md#one-style-different-trousers).

The next retry changes construction rather than trousers: wear the brown
Henley untucked over the same jeans. A shared family is still correct, but
reusing the tucked image or preference key is not. Optional `tuck: 'untucked'`
adds `--untucked` only to the new key; absent fields retain old identities.
The image resolver selects an actual generated free-hem silhouette, and
the score lookup selects an independently authored assessment. `wear`, the
Collection transition and hidden diary/calendar fields must carry the
property; a type addition alone would silently lose it at those boundaries.

Now change a fact rather than a style: the owner denies green full-sleeve
ownership. Remove the inferred olive item from the current `wardrobe`, but
retain it in `historicalGarments` for decoding earlier records. Validation
answers "can this old record be read?"; recommendation eligibility answers
"may this be proposed as owned now?" They are different questions. Old
capsules, photos and ratings must not be deleted to make the new inventory
look tidy. The retained score becomes a visibly ownership-withdrawn reference.
See S36 for the bounded image review, research and resulting current contract.

The next interface correction removes a misleading duplication without
removing either composition. A family now lists each base outfit once;
`fashionOutfit` derives the card's supported hem from that group's own
view state. The independent switches sit beside the Single-top, Henley and
Oversized Half Sleeve headings. Switching Henley must not change the crew-neck gallery or silently
wear a different outfit. Only selecting its card crosses from viewing to
the current wardrobe selection.

```mermaid
flowchart TD
  A["One style group's viewing mode"] --> B["fashionOutfit derives the pictured identity"]
  B --> C["Actual picture, editorial review and personal-rating key"]
  C -->|"Only selecting the card"| D["wear updates the current exact outfit"]
  D -->|"Explicit save or rating"| E["Independent canonical private record"]
  A --> F["Current-visit export snapshot"]
```

The two outgoing paths are deliberate: exporting a viewing choice does not
perform the selection, save or rating on the other path.

**Worked retry:** leave Single-top tucked, show Henley untucked, then rate
and save its denim look. Return the Henley switch to tucked. The picture,
assessment lookup and personal badge now use the old base key; the saved
untucked record must still exist separately. Exporting also includes both
groups' current viewing choices. On reload, the last worn composition
initializes its matching group's switch, not an invented complete view
history. View state and outfit identity have different owners.

The visual treatment follows that boundary: a small tracked navigation
label and fine active underline mark a mode, rather than another filled
garment-like tile. A shared wrapping heading row, breathing room before
the description and space before the cards improve grouping without
adding more borders. The first focused test falsely demanded different
totals for the two white-tee reviews; equal totals are valid, so the
corrected assertion follows the actual untucked key and image.
See S37 and the [heading-control guide](../../STYLE-GROUP-CONTROLS.md).

**Changed-condition retry:** add the owned half sleeve. Its existing free-hem
picture is already untucked, whereas a long sleeve's old base picture is
tucked. A truthy optional field can no longer explain both defaults.
`outfitTuck` must resolve actual construction, and only the new tucked short
identity may select its new tucked picture. Preserve the bare owned-short
key, the old reference key and their private ratings. A shared image is not
permission to resolve the score dialog by the first matching picture.
See S38 for the cloth-local evidence and the extension's qualification.

The following card-readability correction exposes another ownership boundary:
a title selector should own the title, not every nested `strong` element.
The old descendant rule reached both assessment values. Scope it to the
direct heading, then give each assessment a two-column label/value grid.
Text, image and label edges can share a coordinate without forcing personal
and AI scores into one badge. At a narrow width, retry with one comfortable
card column rather than shrinking the explanation. Actual computed fonts,
text overflow and edge positions complement keyboard/scroll checks; they
do not establish human appearance approval. See
[the readable-card case](../../COMBINE-CARD-READABILITY.md).

<a id="ch06-q11"></a>
**CH06-Q11.** Two variants share one style heading. Should saving or rating
one copy that choice to the other, or replace both Copilot scores with an
average? Which identity should own the preference?
[Attempt before reading.](#ch06-a11)

#### Historical: choose a direction without inventing a colour

The owner next rejected dropdown composition and clarified that no half-sleeve
colours had been supplied. A trial disclaimer did not make an eight-colour
availability control appropriate. That release's Combine panel used
nine visual buttons: six owned-piece directions, two reference-only layered
directions and a single-short-sleeve study. Style labels are a way to explore,
not mutually exclusive scientific categories. Grunge and skater references
overlap; tonal and texture describe techniques rather than separate cultures.
The [fashion comparison](../../STYLE-DIRECTIONS.md) records the actual sources
and limits instead of assigning trend names from sleeve count alone.

Presence and known colour are independent facts. A worked example selects
the grunge-inspired card: grey rib plus black cargos gains `layered: true`,
but no `shortSleeveColor`. `outfitMode` yields two tops, `outfitLabel` states
that the outer details are unsupplied, and `outfitKey` adds `--reference`.
`outfitImage` reuses the neutral historical illustration; a visible colour
in a reference picture is not evidence that the owner has that colour.

```mermaid
flowchart TD
  A["Visual style button"] --> B["Explicit composition and confirmed base IDs"]
  B --> C["Mode, label and stable save identity"]
  C --> D["Existing static illustration with ownership disclosure"]
  classDef step fill:#25323d,stroke:#9db6c6,color:#f4f1e8
  class A,B,C,D step
```

*The picture is downstream of selection. It cannot fill unknown inventory
facts back into the selected state.*

Change the inner to red in Collection: the explicitly chosen reference layer
remains, rather than resetting the fashion direction accidentally. Select a
single-top style to remove it. Reload keeps the same composition. Diary and
calendar carry the flag through hidden fields inside existing atomic labels,
without offering unconfirmed colours or making invisible inputs into empty
pagination pages.

**Changed-condition retry:** restore a pre-correction red-over-olive study.
Retain its original key and colour field, label it historical/unconfirmed,
and do not add red short sleeves to inventory or strip the user's record.
The same UI can preserve old data without continuing to offer the withdrawn
palette. `outfitCombinations` now covers 178 compatible identities backed by
160 distinct existing pictures; the extra reference identities deliberately
reuse images rather than manufacturing new ownership.

Retry with the short-only reference instead. Its explicit `layered: false`
means one top with unsupplied colour and gives it a `--reference` key. Keeping
the flag absent on a historical short-only record preserves its earlier
implicit-charcoal key. Without that distinction a new unknown save could
collide with the old charcoal study, despite the visible disclosure being
correct. The form must retain `false`, not test only truthiness and discard it.
Both historical key forms still load; no stored record needs rewriting.

**Predict before changing the code:** should a new colour-unknown layer share
its saved key with the old charcoal-colour experiment? No. The illustration
can be the same while the recorded facts differ. Likewise, an image failure's
hidden fallback text must not become the page title of a successful gallery
card. Explicit accessible card names give pagination an honest label, while
real image failures still surface normally. See S23 for bounded checks.

An image can finish loading while its card has keyboard focus. Pagination
temporarily hides units to measure them, which causes the browser to drop
that focus even if the same card becomes visible again. Hosted qualification
caught Enter then doing nothing. Layout now restores the original connected,
visible control with `preventScroll`, after revealing its anchored page.
The regression triggers that layout between focus and Enter; waiting longer
or replacing the keyboard action with a click would hide the actual defect.

#### Historical experiment: independent colour studies

The first Combine implementation distinguished three cases: owned long sleeve alone, short-sleeve
styling reference alone, and an owned long sleeve plus an explicitly selected
short-sleeve colour. `outfitMode`, `outfitImage`, `outfitLabel` and `outfitKey`
share that interpretation. Collection selects a single owned top; a trouser
change retains the current composition. Disabled controls do not add layers.

For a worked example, olive ribs plus cargos retain their old two-ID key and
show one long sleeve. Add a white short sleeve: the key gains `--white` and
the preview switches to two tops. Change that outer to red: the inner stays
olive, while save identity changes to `--red`. A key containing only the two
base IDs would overwrite or deduplicate distinct compositions.

**Changed-condition retry:** reload an old save without the new optional
field. Keep its exact key and render one selected top. Do not invent a
third garment to preserve a historically misleading image. Conversely, diary,
board, plan and backup paths must carry an explicitly selected colour, rather
than strip it while copying the two old fields. Short-only trials are not
silently promoted into owned recommendations, laundry or packing lists.

The new singles require their own generated silhouettes: hiding sleeve pixels
cannot turn a layered source into a plausible bare forearm. Four generated
sheets supply long/short and native textured singles; historical layers reuse
separate masks for independent outer colours. The renderer verifies unchanged
pixels outside each cloth mask before encoding, and browser checks inspect
protected skin/crossed arms and decode all 160 current/historical outputs. Lossy WebP
encoding and source-specific constraints limit pixel claims; this is not
general garment recognition. See S22 and the combination receipt.

**Predict before changing the code:** should a red short sleeve and white
short sleeve over the same olive top share a saved key? No: composition and
colour are part of the thing being saved. A shared key is correct only when
the application intentionally treats those states as the same outfit.

![A selected photo crosses a local processing boundary before a revision-checked private commit.](../../assets/private-flow.svg)

*The new private state is separate from the magazine's legacy preferences.
Only an explicit download leaves browser-managed storage; the application
does not transmit personal images to a processing service.*

### Change the tailoring, not the wardrobe

The later editorial redesign creates a particularly useful boundary exercise:
change the appearance completely while leaving the application unchanged.
`style.css` supplies palette and font tokens; `viewport.css` supplies the final
presentation of the existing DOM. The desktop grid can put the collection left
and the photograph right without moving an event handler, changing a saved key
or adding another control. Inter is a locally served font, not a remote service.
The inventory, generated pictures and runtime TypeScript remain identical to
the qualified baseline. See S25 and the editorial redesign receipt.

That boundary does not mean CSS cannot break a workflow. Consider replacing a
compact sans-serif garment label with Bodoni. A successful font download only
proves that bytes arrived. At tight leading, the visible glyph extends below
its line box; a longer name also consumes another line. Reserving the old
label height can push the whole card beyond a measured page. Increasing the
leading and reserving actual text space fixes the cause. Hiding overflow or
removing the complete-label assertion would merely conceal it.

**Changed-condition retry:** move the same visual system to a 320px phone.
Four comparison pictures leave a narrow caption column; the longer word
“approximation” can exceed that column by two pixels. Permit caption wrapping,
keep the comparison visible and retain the original no-overflow check. On a
short landscape screen, keep the established horizontal card instead of
squeezing the portrait and its label into the tall-screen composition.
Selection and focus need contrasting treatments on both paper themes and on
the photograph, not just one attractive screenshot.

The verification route therefore has two independent parts. A source comparison
checks the no-runtime-change boundary, while existing interaction and geometry
tests exercise the real browser. Actual responsive captures supply a third,
different observation: aligned card borders, readable text and deliberate
composition. Tests do not establish aesthetic acceptance, and a contact sheet
does not establish save/restore correctness. Maintain those distinctions when
calling a redesign visual-only.

### A fashion score is a judgment, not the ordering field

An outfit can have a convincing name without explaining how strongly its
pieces work together. The owner's next request asks Copilot to make that
judgment here, using a detailed skill. Adding a live browser AI service would
cross the static/privacy boundary unnecessarily. Reusing the existing
`Recommendation.score` would be just as misleading: that field is an authored
0-12 ordering value, not a 100-point aesthetic assessment.

The new path separates three things: the skill defines the review discipline,
an AI-authored ledger records judgments, and a small browser lookup presents
them. Colour receives up to 30 points; value/focal hierarchy and silhouette/
layering receive 20 each; texture/detail and style/character receive 15 each.
The browser adds five reviewed integers. A missing review is an explicit
error requiring assessment, not an invented neutral score.

```mermaid
flowchart TD
  A["Known garments, specified reference palette and user direction"] --> B["Copilot applies the review skill here"]
  B --> C["Versioned tuples and strength/tradeoff explanations"]
  C --> D["Static lookup validates and sums five components"]
  D --> E["Name, score, ownership basis and accessible explanation"]
  F["Existing recommendation rank and historical records"] -. "unchanged" .-> E
  classDef step fill:#25323d,stroke:#9db6c6,color:#f4f1e8
  class A,B,C,D,E,F step
```

*Editorial assessment happens before publication. A click retrieves a saved
judgment; it does not call a model or turn a reference into inventory.*

**Worked example:** the white long sleeve and black cargos receive
`[28,19,17,10,12]`, totaling 86. Clear graphic hierarchy earns the strength;
limited surface novelty is the reservation. The pictured charcoal outer over
that base receives 91 for the preferred layering construction, but the
adjacent label is provisional. The actual half-sleeve garment and colours
remain unknown. The reference number is not a complete real-outfit score.

**Changed-condition retry:** replace that illustrated charcoal with white
over the same white inner. The base stays 86, but the layered assessment
falls: a second top is not automatically better, and same-colour sleeves
weaken the visual reason for layering. Now restore an old explicit-charcoal
record. It shares the picture and current reference assessment with the
unknown-colour selection, but must keep its different historical key.

The current edition is metadata-led, not a fresh inspection of all 160
pictures. It excludes the model's body, identity, pose, studio lighting and
background from clothing points. All 178 identities resolve, while only
160 pictures require distinct reviews. Historical wear records show the
current judgment rather than pretending it existed on the wear date.
The cost of a new garment or changed rubric is an explicit review refresh,
not a silent heuristic. See S29 and the [score receipt](../../FASHION-SCORES.md).

<a id="ch06-q05"></a>
**CH06-Q05.** An unknown outer and an old charcoal-colour study share a
picture scoring 91. Should their saved keys merge, and should the high score
make the unknown outer a fully approved recommendation?
[Attempt before reading.](#ch06-a05)

### A personal rating is not a correction to the AI ledger

The next request is not for a more confident stylist. The owner wants to
score combinations they personally dislike. A reviewed palette and personal
taste can disagree without either number being a storage error. Keep the
100-point assessment, the existing ordering field and a new 1-5 preference
separate. An absent preference means unrated, not three points or approval.
Low ratings do not silently become blocked pairs.

```mermaid
flowchart TD
  A["Exact outfit key and explicit 1-5 choice"] --> B["Clone the private snapshot; validate score and identity"]
  B --> C["Revision-checked IndexedDB transaction"]
  C -->|"transaction completes"| D["Saved personal badge and focus returned"]
  C -->|"quota, unavailable or stale"| E["Visible visit-only draft; never claim saved"]
  F["AI ledger and recommendation eligibility"] -. "unchanged" .-> D
  classDef step fill:#25323d,stroke:#9db6c6,color:#f4f1e8
  class A,B,C,D,E,F step
```

**Worked example:** rate the grey/black unknown-colour layer one point.
Its `--reference` key receives `1`; the old explicit-charcoal study remains
unrated, even though both show the same image. Rate that historical study
four points and export the private tools backup. Both records survive as
separate object entries. Reopening either outfit reads its own value; removing
one rating deletes only its entry. The current AI explanation is unchanged.

**Changed-condition retry:** another tab commits first. The attempted score
must not replace that newer snapshot. Existing revision checking rejects the
write, retains the draft for this visit and exposes **Not saved** on affected
badges. The dialog stays open with the actual warning. Reload reads the
committed score, not the rejected draft. Private backup preserves a draft
without pretending it already reached durable browser storage.

The map is bounded by the compatible outfit-key set. Validation rejects
unknown keys, arrays, null, strings, fractions and values outside 1-5. A
missing field in an otherwise valid older backup becomes an empty map without
rewriting that input or the database on read. Explicit restore is replacement:
an old backup also replaces existing ratings with the unrated state. This is
why its confirmation copy matters. The backup still contains any personal
photos and is neither encrypted nor synced.

Native radio choices provide arrow-key behavior; no option is preselected.
After a committed update replaces the opener's rendered node, close restores
focus by the same outfit key inside the originating view. The extra control
also exposed an inherited full-width/margin rule: a tiny preview dropped to
56px. Giving the score-pair component ownership of its buttons repairs the
layout rather than weakening the existing preview requirement. See S31 and
the [personal-rating receipt](../../PERSONAL-OUTFIT-RATINGS.md).

Combine has a different layout from the interactive Look bar. Its two
padded score boxes share one responsive row. If a box narrows, its label
and value can stack inside it rather than pushing the whole rating to a
second row. The fashion assessment and private rating remain separate. [S273]

<a id="ch06-q07"></a>
**CH06-Q07.** Two studies share one preview but have different keys. After a
failed stale-tab save, should they share a preference, should the draft
replace the committed rating, or should a low score automatically block both?
[Attempt before reading.](#ch06-a07)

## Frost is a stack, not faded content

A panel can suggest translucent glass while its words remain perfectly sharp.
The useful model is not "make the panel partly opaque." It is "keep the content
opaque, and give the background behind it a separate optical treatment."
The website reference's layers transfer to VALET; its photograph controls
and reading interface do not. See S32 and the historical
[material receipt](../../FROSTED-GLASS.md), then S34 and the
[owner-feedback refinement](../../GLASS-REFINEMENT.md) for current choices.

```mermaid
flowchart TD
  A["Quiet theme-aware gradient behind the issue"] --> B["Backdrop only: 24px blur and .9 saturation"]
  B --> C["Current theme tint: .64 ivory or .68 charcoal"]
  C --> D["Restrained glint and inset edge"]
  D --> E["Opaque ink and existing interactive content"]
  F["Clear model, garment image and floor shadow"] -. "not filtered by this material" .-> E
  classDef layer fill:#25323d,stroke:#9db6c6,color:#f4f1e8
  class A,B,C,D,E,F layer
```

An alpha is the fraction of a layer's contribution. For one sRGB channel,
ordinary compositing uses `alpha * foreground + (1 - alpha) * background`.
This is a paint calculation, not yet a contrast calculation. For example,
the current light tint's red channel is approximately `.64 * 244 = 156`
over black, and `.64 * 244 + .36 * 255 = 248` over white. Resolve the actual computed
ink, tint and maximum glint, compose each extreme, then linearize the result
before calculating relative luminance and the contrast ratio. Testing a
custom-property string as if it were already RGB can produce NaN rather
than evidence. Blur softens edges; it cannot make every background readable.

The owner later asks for a gradient wallpaper that lets the frost stand out
without visual noise [S54]. This changes the input to the material, not the
material's opacity or foreground. Three broad sage/lavender/warm-stone fields
fade over a diagonal wash; dark mode substitutes deeper teal/plum/bronze.
CSS gradients need no wallpaper image or repeating texture, and the paint
does not animate. Their purpose is gentle colour variation through the tint,
not fine detail competing with the clothes.

This is the initial static S54 background, not the current animated wallpaper.
The later [painted-leaf boundary](../05-delivery/chapter.md#q5-palette-leaf)
keeps its host inside the isolated issue, before the main content, with palette
interpolation on the gradient rather than texture siblings. [S99]

The fixed ambient layer is noninteractive and behind the isolated issue
shell. Its scope is the interior interface: the separately blurred butler
entrance keeps its own photographic surround. One backdrop filter belongs
to each main interface panel or modal.
Cards and fields use quiet paint rather than nested blur. The initial release
kept inputs and dialogs solid; the owner explicitly rejected the resulting
boxed appearance. The refinement extends the shared material while retaining
adverse-backdrop contrast and solid accessibility fallbacks. Inset highlights
consume no layout width. The model and random photograph retain independent
scene layers; applying foreground blur or parent opacity would damage both
cloth detail and text. Theme-aware scenery changes the wall, not garment pixels.

**Worked example:** place a hard black/white edge behind a panel. The browser
case samples actual rendered pixels far from and either side of the edge.
The distant colors must still differ while the adjacent step is softened.
Separately, computed tint/ink/glint compositions must pass 4.5:1 over both
black and white extremes in each theme. These answer different questions:
material rendering and bounded text contrast. Neither is owner approval.

**Changed-condition retry:** emulate reduced transparency while leaving
motion enabled. Solid theme paint replaces the ambient, glint and filters;
the model's intentional alpha does not disappear. Reduced motion alone
still permits frost but removes transitions. Forced colors instead uses
system surfaces and explicit selection/focus. The unsupported baseline is
also solid; removing the enhancement branch tests that path in the current
engine, not actual Safari or an unsupported browser.

The first broader geometry attempt also found a pre-existing empty-Saved
overflow at 320x568. Removing this entire new material produced the same
728px content height. Keep that limitation explicit rather than weakening a
shared bounds helper or describing an unrelated repair as part of the glass.
The new responsive case qualifies workspace/random/dialog geometry; existing
private-tool cases keep their named viewport scope.

<a id="ch06-q08"></a>
**CH06-Q08.** A panel has a 24px backdrop blur and passes the hard-edge
probe. Does that prove readable ink? Should reduced motion also remove
the glass and the transparent model?
[Attempt before reading.](#ch06-a08)

## A handoff is neither a history recorder nor publication

The owner next wants to score and save outfits, then return one file so
their choices can be reviewed as future website defaults. Previously,
Saved outfits and private tools had separate exports. Neither included
the other store or the transient controls that explain the current session.
The new header action therefore combines known state rather than
introducing a recorder or sending private content to an AI service.

```mermaid
flowchart TB
  P["Current outfit, theme and Saved outfits"] --> S["One synchronous current-tab snapshot"]
  T["Ready private state and current or last-seen tool values"] --> S
  S --> J["Private JSON: exact identities, separate score scales, warnings"]
  J --> R["Later manual privacy and preference review"]
  R --> D["Only deliberately selected public defaults"]
```

The diagram's last two stages are future human/agent review, not application
automation. Clicking Download only requests a local file. It cannot establish
that the browser saved it to disk, and it does not authorize committing the
raw notes, photos, history or drafts.

**Worked example.** The unknown-outer grey/cargo outfit has personal1/5;
its historical charcoal study has4/5 and is Saved. A favourite wear entry
belongs only to the unknown-outer identity. The export keeps two exact keys,
two personal numbers, the saved flag and that wear entry's ID. It attaches
the current Copilot assessment and its rubric separately. A shared image
does not merge preferences, and1/5 does not become an AI20/100.
All compatible identities appear, including unrated `null` values; absence
of a personal score is not evidence that an outfit was disliked.

`WardrobeTools.exportSnapshot` first requires ready, non-busy tools.
The exporter then clones the private data and main preferences in one
synchronous task. A save cannot interleave halfway through that task, but
this does not reconcile other tabs or recover unreadable records.
Visit-only warnings travel with the actual current choices. Nothing writes
a new IndexedDB revision or mutates Saved outfits.

Form capture has a different evidentiary status from a stored rating.
Before a tool rerender replaces its form, the export-only cache records
named values; export overlays the active form's latest values. A checkbox
needs both its value and checked state. A file contributes metadata only.
These last-seen values do not change existing form behaviour, establish
submission or survive a page reload.

**Changed-condition retry:** deny private and preference storage, then rate
an outfit and save it for the visit. The file should still contain those
current choices, accompanied by the visible read/write warnings. It must
not claim older unreadable data was recovered or the new choices persisted.
Try again while the private store is still opening: refuse rather than
download the initial empty placeholder.

Stored photo bytes start excluded; the manifest lists their omitted keys.
Choosing the photo option includes kept photos, not a still-unsubmitted file.
Because diary references can remain without their image bytes, this handoff
has its own format and is deliberately not the restorable private backup.
Keeping the old backup avoids implying that every export is an importer.
See S33 and the [handoff receipt](../../PREFERENCES-EXPORT.md).

<a id="ch06-q09"></a>
**CH06-Q09.** A downloaded handoff contains a low personal rating, an
unsubmitted form and a diary photo key with no image bytes. Which of these
can be committed directly, and can the file restore the private tools?
[Attempt before reading.](#ch06-a09)

## When correct CSS still looks like a box

The first material passed its blur and contrast probes, yet the owner still
saw opaque rectangles. Both observations can be true. An88% dark tint leaves
only12% of the backdrop in the result; a barely translucent surface can pass
a test that asks only whether alpha is below one. The refinement strengthens
the rendered transmission check and reduces tint while changing supporting
ink and glint together. It also removes nested score frames and makes the
studio's wall and caption respect the theme. None of those changes gives a
test authority to approve the appearance on the owner's behalf.

The oversized rating dialog had a different cause. Intrinsic sizing means
letting content determine the preferred size. A fixed-position box with
both top and bottom set and automatic height can instead fill the available
space. In the actual1440x1200 comparison, restoring `height:auto` made the
rating box1176px tall; `height:fit-content` wrapped the same content in
approximately624px. Retain a viewport maximum and overflow for small screens:
shrink-wrapping a tall desktop dialog must not make its buttons unreachable
on a phone. Keep the separately measured information pager's finite height.

**Changed-condition retry:** reduce Collection thumbnails to three columns.
The smaller title size is not the whole typography problem. At a wide desktop
breakpoint,1.35 leading allowed a single-line Bodoni glyph box to scroll30px
inside28px of client height. Keeping the complete-label assertion and using
1.5 leading fixes the actual boundary; hiding overflow or shortening names
would merely conceal it. Column count, image ratio, label alignment, ink fit
and keyboard scrolling are separate evidence.

<a id="ch06-q10"></a>
**CH06-Q10.** A rating dialog is pinned to both vertical edges and already has
a viewport maximum height. Why might it still contain a large empty area?
Would passing a blur probe settle whether its new material looks right?
[Attempt before reading.](#ch06-a10)

## When the room becomes part of the picture

The preceding separated-studio sections describe an earlier direction. The
owner now explicitly wants each owned look photographed in a room, with its
own set, pose and dynamic lighting. That changes the production boundary:
the model, shadows and architecture are one baked photograph, not independently
movable layers. Keeping old pointer-driven exposure would imply a control that
no longer corresponds to the picture. Current owned scenes disable that
treatment; historical unowned studies retain their earlier art.

```mermaid
flowchart TD
  A[Exact owned composition and hem] --> B[Product references plus set and pose brief]
  B --> C[Generate complete four-panel room sheet]
  C --> D[Inspect clothes, framing and construction]
  D -->|Correction needed| B
  D -->|Retain final sheet| E[Crop individual panels without extracting people]
  E --> F[Aspect-preserved static photos and lineage receipt]
  F --> G[Resolve current image without changing private outfit key]
```

The new path contains52 supported owned pictures:36 single-top hem/trouser
variants and16 layers. Thirteen retained final sheets provide four pictures
each. The first warm-inner sheet accidentally put the inner Henley's buttons
onto the outer charcoal shirt. A reference-conditioned edit restored the
outer's actual crew neck. That is a construction correction, not a local
pixel recolour or another fixed-coordinate crossed-V drawing.

![Fictional olive half sleeve over white with black cargos in a walnut dressing room.](../../../public/editorial/combinations/editorial/white-tee--black-cargos--light-olive.webp)

*Authored18 December2026: one generated full-room panel. Commercial originals
stay private. This shows an approximate catalogue composition, not the owner,
actual-wear photography, calibrated dye, sizing or appearance acceptance.*

`outfitImage` selects the new namespace only for owned compositions. It
resolves pictured hem and outer colour independently from the historical
private key. Consequently, improving a picture does not erase a saved rating;
two old keys that intentionally differ still differ. The renderer removes
sheet dividers and preserves panel aspect ratio, rather than stretching a
person to the old fixed canvas. In a wide stage, a blurred copy of the complete
same image fills the gutters without rebuilding a person mask.

### Worked example CH06-W02: double the glass, not the words

The new navbar disclosure moves utility buttons, not their actions. The sun
and moon stay visible, and the same disclosure holds a surface-strength
slider. Let a particular panel's baseline tint alpha be0.64 and its slider
value be s in[0,200]. Its displayed tint is
`min(1, max(0, 0.64 * s / 100))`. At0,100 and200 the resulting alpha is
0,0.64 and1. The last result is not impossible128% physical opacity; it is a
capped doubling of the chosen material's default strength.

Crucially, the control changes material variables, not a parent `opacity`.
The letters, photographs and hit targets retain their normal rendering.
Zero also removes the surface backdrop filter, so a clear tint does not leave
an unexplained pane of blur. The value is an optional preference, preserving
old saved records. Failed persistence still uses the visible storage warning.
All this is authored behavior, not a renewed contrast or browser qualification.

### Changed-condition retry CH06-R03: the system requests solid surfaces

Keep the slider at zero, then request reduced transparency. The accessibility
branch must restore opaque material variables, including selected and hover
surfaces. Reduced motion is a separate input: it removes movement, not the
user's material strength. Forced colors instead uses system paint and focus.
Hiding native scrollbar chrome similarly does not authorize hiding overflow
or removing keyboard scrolling.

<a id="ch06-q12"></a>
**CH06-Q12.** Could setting `opacity: 0` on a whole panel implement the clear
end of this slider? Would one corrected neckline justify reusing an old
person mask for these room pictures?
[Try before reading.](#ch06-a12)

<a id="ch06-a12"></a>
**CH06-A12.** No to both. Parent opacity also fades the content, while a room
photograph has a different frame and no extracted-person contract. Scale
surface paint independently and keep the new image pipeline whole-frame.
Its benefit is coherent source lighting; its cost is that changing the pose,
room or garment construction requires new image authoring, not a CSS light.
Source S42 separates that authoring from deferred application/visual checks.
[Return to Q12.](#ch06-q12)

### Sunrise is transient motion, not the saved preference

The owner's next explicit request selects the actual Career OS sunrise/sunset
button. The read-only reference at CareerHQ
`eb0a338b0b42444e89deaaffee0c179511b7a677` uses a1200ms orbit and a separate
1400ms palette veil. That is newer than the CSS-only fade described in some
other projects' historical examples. VALET adapts the present implementation,
not an assumed universal theme widget.

The sun leaves on the west/left and returns on the east/right. A continuing
negative rotation gives that direction across repeated days. But computed CSS
matrices forget full revolutions: a principal angle of170degrees may describe
the current-190degree position. `unwrapSunAngle` recovers the matching phase
inside the active interval before choosing the next endpoint. Simply adding
another180degrees to the previous destination can create unwanted extra spins
when the owner clicks again halfway through.

For example, a computed170degree matrix during travel from-185to-540degrees
means-190degrees, not a jump forward to170. The next light endpoint is-360.
That worked case is encoded in the authored unit regression; it does not
establish that a particular browser has rendered the expected intermediate sky.

Keep three states distinct: the latest saved theme, the current painted palette
and transient orbit travel. The existing preference callback records the latest
choice immediately. A pointer-inert veil covers the palette change, then fades
away; its rounded cutout leaves the animated sky visible. Rapid requests update
the desired endpoint while the current fade completes instead of flashing to
cancelled end states. A real failure finishes the requested palette and produces
a visible notice rather than pretending that the animation succeeded.

**Changed condition:** enable reduced motion halfway through sunset. Cancel
temporary paint, snap the orbit and apply the latest choice immediately.
Forced colors also switches instantly with a solid labelled button. Initial
hydration sets a static stored state, not another sunrise. A new picture or
personal rating has no place in this control's state. Regression sources now
wait for actual palette completion before sampling settled colours; a fixed
sleep would not establish that boundary. These are authored changes under the
owner's application-validation pause, not newly executed motion/contrast proof.
See S43.

### A hard dislike is not a soft cooldown

The next owner request changes Today's Pick, not the AI's editorial marks:
exclude personal ratings of 1–2, retain unrated/3–5 looks, and try not to repeat
a recommendation over three days. `life.ts` now selects from the supported
owned catalogue, including manual studies previously outside the curated edit.
It never changes an assessment into a new number to make that policy work.

Think of the algorithm as two boundaries. The **hard filter** removes disliked,
blocked or unavailable compositions, checking both tops in a layer. Only then
does the **soft preference** look for candidates absent from today's issued
history and the previous three calendar days. Uniform choice among fresh
candidates does not secretly make an unrated look worse than a five-star one.
If all eligible candidates are recent, the oldest last-issued day takes
priority and the interface labels the repeat. An empty hard-filter result is
an empty result, not permission to reintroduce a disliked look.

For an illustrative three-look wardrobe, let A be one-star, B four-star but
recent, and C unrated and fresh. Choose C. **Changed condition:** the owner
then rates C two-star. B can return with a repeat notice; A and C cannot.
Treating a cooldown as another exclusion would instead produce unnecessary
empty results. Treating every exclusion as a preference would violate the
explicit dislike when the pool runs out.

The lookup identity is the owned garment composition plus resolved hem,
not the photograph filename. Historical owned aliases cannot bypass a low
rating or cooldown; the actual saved keys and numeric ratings stay untouched.
Tucked and untucked remain separate looks. Sets collect exclusions, a Map
keeps each composition's latest issued date, and the bounded catalogue makes
a straightforward pass easier to audit than an opaque taste model.

The new history records issued suggestions, not actual wear. Local calendar
dates establish today; UTC calendar arithmetic subtracts days across daylight
saving boundaries. Each successful request retains only the current four-date
window. Older valid backups default to empty history; malformed supplied
history is rejected before replacement.

Private data must load before drawing. An unreadable snapshot or detected
stale revision stops the request. A later quota failure can retain the known
ratings and this visit's history only with a visible warning. The transaction
completes before the new look is presented; neither that save nor a regression
fixture means a person has worn or accepted it. Current source and six
unit/three browser cases are authored under the existing qualification pause.
See S44 and [the focused policy](../../TODAYS-PICK.md).

### An outside gutter does not pad the glass

This is the historical threefold-logo attempt. The paired-cover section below
records the owner's rejection and the smaller replacement; shared inner
gutters remain current.

The next screenshot points to the wordmark touching the left edge of its
navbar. An outside page gutter cannot fix this: it moves the glass and its
contents together. The active `.topbar` had zero inner padding. The correction
gives surfaces their own shared 20–40px inset and a separate 16–28px rhythm.
Collection, tools, Saved, Today's Pick and dialogs can now agree on the same
interior edge without changing the glass-strength preference. S45 records
the source boundary.

The owner also explicitly requests a threefold logo. Increase actual type
from 25px to 75px on desktop, then let layout reserve its larger width and
height. A visual `scale(3)` would leave the old layout footprint and paint
letters over the navigation. **Changed condition:** a narrow phone cannot
fit the same line. Reflow the brand into two deliberate rows, arrange the
navigation in two columns and retain separate theme/burger controls.
The smallest widths scale type down rather than clipping its last letters.

**Prediction:** what should change first when the window becomes too short:
the person's control targets or the content's scrolling boundary? Here the
answer is the boundary. The named workspace becomes internally scrollable
below the fixed header at short heights, retaining useful view height and
keyboard access. This keeps generous insets without pretending every view
fits every rectangle. A geometry assertion must still reject horizontal
overflow and an offscreen scroll host; content below an intentionally
scrollable fold is not itself an overflow bug.

The focused four-viewport regression source checks actual inset geometry,
navigation reachability, keyboard scrolling and a dialog, not just class
names. It remains unexecuted during the owner's existing validation pause.

### One outfit, two editorial editions

How can a magazine preview contain lettering while the gallery shows only
the person and clothes? Cropping the top off a single image would also remove
hair or alter the composition. Hiding letters behind interface paint would
couple garment visibility to screen dimensions. Instead, keep two generated
editions of the same exact outfit: a clean photograph and a lettered cover.
The photo resolver remains stable; only the main preview asks for the cover.
S46 records the current source and its unexecuted application qualification.

![Exact identity fans out to separate clean and cover assets](paired-editorials.svg)

The exact outfit key owns personal state. The clean and cover paths are
presentation choices, not alternative preference identities. Generated edits
may change small photographic details; a pair is not pixel-identical proof.

**Worked example.** The owner supplies a white waffle half sleeve and wants
it over lilac with blue denim. `white-half-sleeve` becomes an owned garment,
but historical `white` already means an unowned styling reference. Reusing
that old key would turn old provisional records into possessions without the
person making that choice. Add `cloud-white` for the newly supported layer:
`lilac-tee / blue-jeans / layered / cloud-white`. Its clean image ends in
`combinations/editorial/lilac-tee--blue-jeans--cloud-white`; its preview
uses the corresponding `combinations/covers/` path. Both present **Lilac in
daylight** without changing its personal-rating key.

The generated catalogue records only exported clean/cover pairs. A missing
entry for a historical study honestly falls back to its original image and
description; it must not borrow a visually similar owned cover. Resolving
an asset is a finite map lookup, not runtime generation. The exporter checks
source aspect ratio and equal dimensions, then reads reviewed, source-hash-bound
panel rectangles rather than assuming equal quadrants. It proportionally
contains each panel inside600x800 with small solid insets. It records57 clean photos,
57 covers and15 paired batches. The old52-photo receipt remains a historical
edition; current clean overrides come from the new receipt, not edited old
hashes. More retained source bytes buy traceable corrections, not exact-fit
evidence.

**A framing failure worth retaining.** An older1024x1536 sheet split near
row736, not the mathematical midpoint768. A crop ending at764 therefore
included its white divider and a strip of the next picture. Even the newer
charcoal/lilac sheets split near718 rather than724. The owner's screenshot
made the distinction visible: file dimensions were correct, but picture
boundaries were not. Do not repair this with gallery overflow or another
fill-crop. Review each retained source, exclude its actual separator and
preserve the resulting panel's proportions. S47 records this later correction.

The export records source and contained-content rectangles separately.
For example, the charcoal top-left panel ends at716, above its row transition;
the lower panel begins at721. Its resulting slight ratio difference is
handled with plain insets, not stretched legs. A changed source hash requires
another boundary review. Generated output-hash URL revisions then distinguish
new bytes at a familiar path without changing the exact outfit or its rating.

**Retry the diagnosis:** if all114 hashes and600x800 dimensions match, can
a neighboring scene still appear? Yes: hashes verify selected bytes, not
whether the selection was correct. Inspect a labelled output contact after
checking the source-to-panel rectangles. The actual correction received
asset-only readback and two contacts, not resumed browser/release qualification.

**Changed condition.** In the diary, replace blue jeans with black cargos.
The app does not yet support that cloud-white layer. Clear its hidden layer
and outer fields so the submitted selection can become a plain lilac/cargo
look; do not silently keep an invalid layer or display denim while storing
cargos. The calendar performs the same compatibility check when its top
changes. Historical `white` remains independent throughout.

The owner also corrects casting: use Indian models, with a new model for
each style. Here the boundary is the four named style families. Four explicit
fictional adult Indian briefs guide the retained casting reference. Repeated
trouser/hem variants retain their family model. This is authored fictional
casting, not a nationality judgment from facial appearance or personal likeness.
All supplied half sleeves are now explicitly waffle; generated folds and
patterns remain approximations.

Finally, the interface must not burn functionality into the artwork.
Fashion score, caption and personal rating occupy a real bar below the cover:
left, centre and right. The two buttons retain their keyboard/dialog handlers.
The portrait is bounded instead of stretching its room into blurred gutters.
The initially requested75px brand was rejected;28px desktop lettering and
fixed responsive header tracks preserve breathing room without growing the
navbar. These rules and regression sources are authored; a dimension/hash
readback of the art does not qualify browser layout or imply owner acceptance.

<a id="ch06-q13"></a>
**CH06-Q13.** A new owned white garment looks like a historical white study.
Could its cover path safely become the personal-rating key, allowing the two
records to merge? Predict what would happen after regenerating that cover.
[Attempt before reading the explanation.](#ch06-a13)

### A trouser colour does not create another fashion family

What happens when the same cargo card needs both black and olive trousers?
Duplicating the whole style family makes every new colour another navigation
problem. Instead, keep three identities separate: the fashion family groups
examples; the trouser model names construction; the exact garment ID names
the selected colour. A colour family such as grey cannot stand in for denim,
and every non-blue trouser cannot safely inherit the black-cargo assessment.

```mermaid
flowchart TD
  A["Style family"] --> B["Cargo type / plain-denim type"]
  B --> C["Registered colour IDs"]
  C --> D["Browse cards only"]
  D --> E["Activate one exact outfit"]
  E --> F{"Exact artwork and review exist?"}
  F -->|Yes| G["Existing photo and its own assessment"]
  F -->|No| H["Exact pieces / pending preview and review"]
  H --> I["Export explicitly chosen hem and layer order"]
```

The per-family `galleryBottoms` record owns view state, independently for cargo
and denim. Native selects derive choices from inventory construction rather
than a hardcoded two-colour limit. `fashionOutfit` accepts a bottom ID only
when its construction matches the card. The existing hem and outer controls
still determine the rest of the exact composition. Browsing does not overwrite
the current worn look or move its personal rating.

**Worked example.** In Oversized Half Sleeve, select olive cargos and Untucked.
The charcoal cargo card now identifies charcoal-half-sleeve plus olive-cargos.
No photograph of that precise outfit has been authored, so the card shows an
approximate flat trouser illustration, not a black-cargo photograph. Activate
it to place those two pieces in the rail, remove the stale model/score and
export the explicit untucked request. A raw Collection draft, by contrast,
does not imply a hem or layering order.

The first implementation tried leaving new trousers out of
`outfitCombinations` to avoid treating nonexistent artwork as a catalogue
match. That coupled two unrelated claims: private rating validation also uses
the supported identity set. A valid new-colour rating would then fail backup
validation. The corrected boundary enumerates414 supported identities, but
filters image-backed Collection matching and Today's Pick separately.
`reviewedTrouser` maps only the original black/blue IDs into the existing207
reviews. Pending export assessments are null, not zero out of100. Rank zero
still means held out of the curated edit; it is not an authored fashion score.

**Changed condition.** Switch the denim control to light grey. The olive
cargo choice survives, and another family's controls remain unchanged. A
lilac/white-waffle layer remains a valid composition on either plain denim,
even while grey artwork is pending. Replacing it with cargos still clears
incompatible diary/calendar metadata. Returning to black cargos selects the
original image and assessment without migrating either exact rating key.

<a id="ch06-q14"></a>
**CH06-Q14.** A new olive trouser key is valid for a diary entry but has no
photograph. Should it disappear from backup validation, inherit the black
score, or remain valid with pending presentation? Explain the consequence of
each choice. [Attempt before reading the explanation.](#ch06-a14)

This is the S48 source implementation, not newly executed qualification.
Three domain scenarios and one browser scenario are authored; application,
release observation and PDF work remain paused. No actual product image or
exact cut was supplied for these two trousers.

### Retry: stop multiplying the shirt colours too

The next owner correction applies the same principle to Oversized Half
Sleeve. Its six cards repeat cargo and denim for charcoal, olive and white.
Those are three shirts, not six different layout roles. Keep the two type
cards and move the shirt choice into a native colour selector. `galleryLook`
then resolves the selected shirt, bottom and hem before computing its exact
key. `fashionOutfit` rejects a long sleeve or unowned reference as an owned
half-sleeve substitution.

**Worked retry.** Choose white and Untucked, activate cargo and save it.
Browsing olive changes both gallery cards, but not that white saved outfit.
Activate olive/denim to select its existing distinct key. Reload restores
the selected olive shirt and untucked state; the white save remains white.
Removing duplicate navigation nodes did not remove any wardrobe garment,
photograph, assessment or private record. The gallery now has ten active
cards overall, still across four families.

There is a different boundary in the suggested third half-sleeve type.
The owner clarifies cargo joggers as thick everyday fabric, not army styling,
but supplies no particular owned pair or colour. `plannedVariants` contains
presentation metadata, not an `Outfit`; its noninteractive article says
Not in inventory. It cannot accidentally reach wear, score, save or matching
because it has no fabricated top/bottom identity or action attribute.

<a id="ch06-q15"></a>
**CH06-Q15.** Could a planned jogger card use black-cargos as a temporary
bottom ID, then be renamed when a real pair arrives? Explain what a save or
rating would mean in the meantime.
[Attempt before reading the explanation.](#ch06-a15)

S49 records this source change and one domain/one browser scenario, authored
but not executed. Actual jogger registration and images remain separate future
work; the existing application/release/PDF pause is unchanged.

### A style is the doorway, not every outfit behind it

The next correction changes discovery rather than garment identity. The
owner wants one basic card per style and a **View variants** control inside
which all its clothing options live. A future fifth trouser construction
must not create a fifth apparent style in the overview.

`fashionFamily` now renders a native `details`/`summary` disclosure. Its clean
hero photograph is a style example, not a selected or rated outfit. The four
existing directions start collapsed. Opening one reveals owned-shirt
choices, trouser colours, the appropriate hem/outer controls and exact outfit
buttons. Opening, closing and browsing do not call `wear`. Selecting an exact
variant still does. Because a refresh updates the controls/cards instead of
replacing the disclosure, its expanded state and focused summary survive.

The ribbed shirt makes the classification concrete. Inventory already calls
it `long-sleeve`; `vertical-rib` describes its surface, not another sleeve
type. `fashionShirts` therefore offers it alongside five smooth crew-neck
full sleeves. The owner previously explicitly allowed Henley as a distinct
neckline style, as recorded earlier in this chapter. A draft also merged
Henley, but source review caught that unsupported expansion and restored the
exception. Structured neckline metadata now selects compatible shirts without
guessing from a name or treating waffle fabric itself as a new style.

**Worked example.** Open Full-sleeve casual by keyboard. Choose the grey-white
ribbed shirt and Untucked. The two trouser-type cards change, but the main
cover and any rating remain unchanged. Activate black cargos: the existing
`grey-ribbed--black-cargos--untucked` key selects its original artwork and
private record. Close and reopen the style: the clothing choices remain.
Reload: the actual selected ribbed shirt and hem restore inside that family,
while the overview returns to its basic collapsed form.

**Changed condition.** Now browse Skater with the charcoal outer and choose
that ribbed shirt as an inner. Switching to olive shows the supported white
inner; switching back to charcoal restores the visit's ribbed inner. White
waffle fixes the inner to lilac and permits plain denim only. The unavailable
cargo card/control are hidden or disabled with a visible explanation, not
silently replaced by another outfit. Readiness remains independent: pending
trouser colours still have no borrowed image or assessment.

<a id="ch06-q16"></a>
**CH06-Q16.** Five more owned trousers arrive. What may grow, what should
remain stable, and should a saved ribbed outfit become a rating for its
whole style?
[Attempt before reading the explanation.](#ch06-a16)

S50 records four overview cards, eight internal templates and one planned
jogger article, without changing the existing private/catalogue pools. One
domain/one browser scenario is authored, not run. Native semantics and source
inspection are not an executed keyboard/geometry or appearance result.

## Six views, one consistent vocabulary

`WardrobeTools` owns the tools' state, transient form/result state, asynchronous
actions and delegated input handlers. `main.ts` owns the existing selection,
magazine, legacy saved outfits and theme. Constructor callbacks read or change
the current pairing and rerender its photo overrides. Instantiate the tools
once at normal startup. Instantiating them only when a saved outfit is removed
would leave fresh visits empty: this exact defect was caught and corrected.

### Fit the view without losing the work

The single-view presentation keeps each form in the DOM while `ScreenPager`
groups measured units into explicit screens. Hiding a page must not destroy
its selected File or typed draft. A required field on another screen is first
revealed, then focused and reported by browser validation. Navigation controls
retain their nodes so pressing Next does not discard keyboard focus.

For example, enter an occasion on one diary screen, choose a photo on another,
and submit. The same form owns both values. If the date is invalid, its screen
opens rather than leaving an unreachable invalid control hidden. On resize,
the focused unit anchors reflow, not the old numeric page.

**Changed-condition retry:** paste a 1,200-character note with no spaces. A
word-only splitter cannot bound it. Text chunks must also bound long tokens;
the browser test checks that all note text survives and visits every resulting
screen at narrow portrait and landscape sizes. Comparison photographs stay
together, while their complete notes use ordinary paginated paragraphs.
Native details wrappers must be normalized before flattening; replacing only
their summaries left an invisible native layout box producing overflow.
See S14 for implementation and bounded evidence.

The board renders two independently positioned pieces. Its four numbers are
percentages, not body coordinates. Pointer movement and keyboard arrows change
those numbers; Shift increases a keyboard step. A named board stores the two
known IDs and their arrangement. The side-by-side alternative is another
pairing, not a simulated dressed person.

The diary stores an actual date, pairing, note, occasion, feedback, favourite
flag and optional local-photo key. Future dates and duplicate same-day pairs
are rejected. An `avoid` verdict also adds the pair to explicit exclusions;
changing a later note does not secretly clear that preference. Daily settings
provide an explicit way to allow a pair again.

Daily suggestions start from authored pairings. Laundry and permanent pairing
blocks exclude choices, dated skips affect only the selected day, and the
optional previous-top rule looks strictly before that date across actual
wears and plans. Among the survivors, less-recorded tops take priority before
the existing authored score. This counts earlier recorded history, not an
invented seven-day usage window. Hot, cool and rain selections explain missing
comfort/protection information; they do not infer thermal properties.

Inspiration matching takes two editable RGB colours and a silhouette option.
Whole-image swatches can help the person choose colours, but include background
pixels and do not segment garments. Distance ranks the available pairs; the
utility option penalizes a non-cargo bottom. A short documented keyword list
flags requested extra items such as a blazer or boots as missing. Not finding
a keyword is not proof that the reference is covered. The interface labels
owned pieces, approximate substitutes and missing requested items separately.

Packing searches finite subsets under wear budgets; chapter 7 explains why
ordinary greedy selection is insufficient. A saved snapshot freezes both
the achieved assignments and original target. Buy-or-skip instead checks
same-category, same-known-cut colour distance below 40 and lists owned
opposite-category partners. It cannot certify flattering combinations or
justify a purchase, and it never appends to `wardrobe.ts`.

### Worked example CH06-W01: from a photo to a kept board

Select an actual JPEG for the sand top. `preparePhoto` checks type and byte
limit, decodes orientation, rejects more than 32 million pixels, and scales
the longer edge to at most 1,200 pixels. An off-DOM canvas composites white
behind transparency and encodes a new JPEG. If the first encoding exceeds
900,000 data-URL characters, a lower quality is tried; an oversized result is
still an explicit failure. Original file metadata is not copied.

The prepared data becomes `photos["garment:sand-tee"]`. A revision-checked
transaction writes the whole private snapshot, including the photo and board
metadata. On actual transaction completion the UI reports that changes were
kept in this browser. The main garment cards now prefer that local image over
the generated starter study. Their names and category still come from the
reviewed inventory, not from photo recognition.

Saving the board records normalized positions alongside the pairing. Reload
reads and validates the private snapshot, then reconstructs the board. The
photo is already encoded; it is not read again from the owner's original
filesystem path. Deleted or renamed source files therefore do not break a
successfully stored copy, but cleared browser data can.

The browser regression must wait for that same completion boundary before
reloading. Clicking Save only starts asynchronous work. The first hosted
combination regression navigated away immediately; waiting for idle plus the
explicit saved message fixed the test without changing storage behavior or
removing the persisted-plan assertion. A sleep would only guess at completion.

### Changed-condition retry CH06-R01: two tabs disagree

Tabs A and B both read revision 0. A commits its board, producing revision 1.
B's readwrite transaction reads the current stored revision and compares it
with expected revision 0. They differ, so B aborts without writing. Its local
draft stays visible with a warning and export route; it is not called saved.

Export B's draft before reloading if it matters. Reload brings in A's stored
state. Deliberately restoring a valid backup is a separate replacement action,
not an automatic merge. This trades convenience for an understandable conflict
boundary. It does not repair legacy localStorage's last-write semantics.

<a id="ch06-q01"></a>
**CH06-Q01.** Why put photo strings and metadata in the same transaction rather
than announce success after storing only the diary record?
[Attempt before reading.](#ch06-a01)

## Failure, untrusted input and interrupted work

Private data is checked on load and before every write. Known IDs, bounded
arrays and text, actual dates, finite board coordinates, canonical raster
data URLs and unique record identities are schema requirements. JSON syntax
alone is insufficient. A restored photo must also decode and obey dimension
limits before any replacement transaction starts. SVG and remote image URLs
are not a back door into the photo store.

If existing state is unreadable, tools start with an explicitly unsaved visit
and leave the existing database record untouched. A quota error similarly
retains a visible draft, not a success-shaped fallback. A photo decode error
shows a readable message. User text is escaped before it enters generated
markup. Rendering preserves current form values and selected local File
objects across unrelated updates; intentional edit, preset and restore
transitions reset the relevant form instead of replaying the old draft.

The tools backup includes personal photo data. It requires the same care as
the photographs themselves. It does not include legacy Saved outfits/theme,
which retain their separate export. Browser origin, profile, quotas and data
clearing still matter. These are not encrypted backups, server recovery or
cross-device sync. Other projects on the same GitHub Pages hostname share the
origin, so a distinct database name is not an origin-security boundary.

## Answers and transfer

<a id="ch06-a16"></a>
**CH06-A16.** Owned trouser records, supported combinations and internal
options may grow; a new construction also needs deliberate domain support.
The overview still has one card per genuine style, not one per trouser.
The saved ribbed outfit remains its exact shirt/bottom/hem identity. Sharing
a doorway does not merge its rating with another colour, texture or styling.
[Return to CH06-Q16.](#ch06-q16)

<a id="ch06-a15"></a>
**CH06-A15.** No. Such a save or rating would actually belong to black cargos,
not unknown joggers. Renaming the ID later would either reinterpret the
private choice or lose it, and displaying the cargo photograph would conceal
the missing garment evidence. Keep planned metadata outside valid outfit
records until an actual owned item and construction policy exist.
[Return to CH06-Q15.](#ch06-q15)

<a id="ch06-a14"></a>
**CH06-A14.** Keep the exact key valid and its presentation pending. Removing
it from the supported set prevents round-tripping a genuine private choice;
copying black's score falsely assesses another colour and can mislead
recommendations. The image/review boundary must be explicit, not encoded as
invalid ownership. Preserve the rating independently and publish a completed
editorial only after its own art/review exist.
[Return to CH06-Q14.](#ch06-q14)

<a id="ch06-a13"></a>
**CH06-A13.** No. Asset paths describe presentation, not recorded ownership
or the person's exact choice. Merging would reinterpret an old unowned study
as an owned outfit and could transfer a rating without consent. Regenerating
or renaming art must not erase or move preference identity. Retain the old
reference key, add the separately owned key and route both editions from
that identity; missing historical covers remain honest clean fallbacks.
[Return to CH06-Q13.](#ch06-q13)

<a id="ch06-a11"></a>
**CH06-A11.** None of those changes follows. The family organizes examples;
the exact outfit key owns the saved record and personal rating. Preserve
both variant keys and their independent AI assessments. The family is not
persisted preference identity, evidence of equal taste or authority to
rewrite the scoring ledger.
[Return to CH06-Q11.](#ch06-q11)

<a id="ch06-a10"></a>
**CH06-A10.** A maximum only caps automatic stretching; it does not request
intrinsic content height. Use content-sized height for the existing natural
dialog, retain a small-screen maximum and internal scrolling, and preserve
the separate paging layout where it needs finite measurements. A blur probe
establishes background softening, not sufficient transmission, ink contrast
or owner appearance approval. Check those boundaries independently.
[Return to CH06-Q10.](#ch06-q10)

<a id="ch06-a09"></a>
**CH06-A09.** None is automatic publication authority. Review the exact-key
preference separately from the AI score; a draft is not approved action.
Keep notes, history and image references private unless deliberately
selected for public use. The omitted-image manifest explains the photo key,
but does not recreate its bytes. Use the existing private tools backup
format for in-app restore; this handoff is for later reviewed source changes.
[Return to CH06-Q09.](#ch06-q09)

<a id="ch06-a08"></a>
**CH06-A08.** No. Blur redistributes background detail, not its average
luminance. Resolve and composite tint/glint against adverse backdrops, then
measure foreground contrast independently. Motion, transparency and system
colors are separate conditions: reducing motion removes transitions, reducing
transparency restores solid interface paint, and neither justifies erasing
the intentionally separate model alpha.
[Return to CH06-Q08.](#ch06-q08)

<a id="ch06-a07"></a>
**CH06-A07.** None follows. Preference identity is the exact outfit key, not
the image alias. A rejected write stays an explicitly unsaved visit-only
draft; only transaction completion establishes persistence. Reload must read
the committed record. Blocking remains an explicit separate action, not an
inferred meaning of one point or permission to change the AI ledger.
[Return to CH06-Q07.](#ch06-q07)

<a id="ch06-a06"></a>
**CH06-A06.** No. Earlier content can change height while native scroll
anchoring preserves the unchanged card's position. Test the actual viewport
bounds and retained focus/selection, then separately prove genuine keyboard
and wheel travel. Exact numeric-offset equality would reject useful anchoring
without detecting whether the person actually lost their place.
[Return to CH06-Q06.](#ch06-q06)

<a id="ch06-a05"></a>
**CH06-A05.** Neither follows. A picture identifies the reference assessment,
not the recorded ownership facts. Keep both historical keys and label the
score provisional for actual clothes. Eligibility remains a separate policy;
91 points for the depicted palette cannot supply a missing garment colour.
[Return to CH06-Q05.](#ch06-q05)

<a id="ch06-a04"></a>
**CH06-A04.** Alpha describes coverage, not three-dimensional surface direction,
material response or the original illumination. CSS can move a backdrop key
and an independent shadow; a uniform brightness filter only changes display
exposure. Claiming physically correct directional relighting would require a
different model and evidence about light/material/geometry, not these masks.
[Return to CH06-Q04.](#ch06-q04)

<a id="ch06-a03"></a>
**CH06-A03.** Decoding establishes that bytes form images of the expected
dimensions, not that skin and cloth have the correct boundaries. A positive
person-mask sample at the actual dark fold, plus an enlarged comparison
against the source, detects a cutout hole. Separate positive cloth and negative
skin/inner samples check recolouring; neither substitutes for the person mask.
Retain the failing source pixel as a regression, not a weaker generic decode.
[Return to CH06-Q03.](#ch06-q03)

<a id="ch06-a02"></a>
**CH06-A02.** A visible hand can separate the sleeve from the torso in image
space even though the physical garment is continuous. Retain the relevant
disconnected cloth components rather than equating connectivity with ownership.
A new source pose requires re-authored seeds/constraints, fresh mask inspection
and new regression evidence; a filename substitution is not enough.
[Return to CH06-Q02.](#ch06-q02)

<a id="ch06-a01"></a>
**CH06-A01.** A diary entry that references a missing photo is not the promised
saved result. One transaction makes the new snapshot all-or-nothing. Success
belongs after transaction completion, not after queueing an individual write.
This does not guarantee storage survives deliberate clearing or device loss.
[Return to CH06-Q01.](#ch06-q01)

**CH06-R02.** Change the scenario from two tabs to corrupt stored metadata.
Explain why falling back to an in-memory starter and then automatically saving
it would destroy the recovery opportunity. Compare the explicit replacement
confirmation with chapter 4's lightweight legacy save and chapter 5's exact
publication boundary. Evidence: S10-S13.
