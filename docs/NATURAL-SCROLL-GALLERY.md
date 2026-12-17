# A gallery is not a page picker

## The correction

At 14:47 IST on 17 December 2026 the owner rejected the new backdrop as an
abstract location rather than something natural. The accompanying Combine
screenshot showed Previous/Next and an open Screen dropdown. Earlier work
had made Collection scroll but explicitly left Combine on measured screens.
That narrow interpretation did not satisfy the requested visual browsing.

This correction makes **both Collection and Combine** continuous vertical
galleries. It does not replace the other tools' existing measured screens.
The backdrop is deliberately a restrained seamless daylight studio, not an
attempt to construct a location from angular CSS shapes.

## What changed

Combine no longer constructs or refreshes a `ScreenPager`. Its navigation
markup is removed, not hidden. All eight existing buttons remain in the DOM
inside one labelled, focusable scroll region. Wheel, normal touch scrolling,
Home/PageDown/End and keyboard selection use native browser behavior.
No wheel interception, invented style, new colour or recommendation rule
is involved. The existing See this look control remains outside the scroller.

Each card has a full-width 3:4 portrait above its text. Image and label share
the same inner left/right edges. Natural card height accommodates titles,
reference labels and scores without measuring them into separate sections.
Compact landscape uses a denser grid, not a row of miniature fixed-height
cards. The gallery scrolls; the page and adjacent desktop preview stay fixed.

The studio removes the diagonal wall plane and hard horizontal floor line.
Subtle neutral continuous shading and a broad daylight falloff replace them.
The cast silhouette is compressed into a soft floor shadow rather than a
full-height duplicate behind the model. Contact shadow is narrower and lower.
The model, backdrop and shadows remain independent. Existing mouse-driven
light/exposure/reset behavior, static touch/reduced motion and visible image
failures stay intact. No images are regenerated or recoloured for this change.

This remains CSS compositing around an existing fictional person, not a real
photographic location, physical relighting, animated body or exact try-on.
Ten owned pieces, unknown half-sleeve facts, all 160 images, saved identities,
eligibility, scoring judgments and private storage schemas are unchanged.
Background presentation does not trigger a new clothing assessment.

## Actual failure and correction

The first full browser run passed 37 of 38 cases. Its new real-scroll case
found an 85px jump when selecting the last style: the changing summary after
the cards shortened the scroll range. A scroller can exist and still feel
wrong when its lower content changes.

Moving the live summary before the cards lets the browser anchor the
unchanged focused card. The regression checks its actual viewport position,
not an absolute scroll offset that can legitimately change when content
above it reflows. The focused case passes across 1440x1100, 738x1056,
390x844, 320x568 and 844x390. It also checks real wheel and keyboard movement,
absence of pagination/hidden cards, image ratio/alignment, focus after image
load and selection, and unchanged document scroll. Existing historical,
layering, score and responsive assertions remain.

## Final local qualification

The corrected candidate subsequently passes `npm run build`, all 27 unit
cases and all 38 Edge browser cases in one uninterrupted run. The new
gallery case covers all five sizes above; the existing workflows, historical
records, scores, image masks, touch/reduced motion and explicit failures stay
covered. No application dependency or asset source changes.

Nine disposable reduced-motion Edge contexts then capture the production
build: desktop layered and single-top studios, phone layered studio, random
recommendation, screenshot-sized Combine at its beginning and end, dark phone
Combine, smallest phone Combine and short-landscape Combine. Visible images
decode, bounds pass and there are no observed page/resource errors.
One labelled contact sheet containing these nine views was actually
inspected; this is not nine separate native-resolution visual reviews.
The continuous backdrop no longer suggests an angular set, the floor shadow
does not repeat the person upright, and tablet gallery image/label edges
align. On the shortest viewports introductory copy can precede the cards;
ordinary scrolling exposes them rather than another page selector.

Issue15 is open in Project22 In Progress at this checkpoint. Public
qualification still has to follow. Further book/journal PDF review stays
explicitly deferred; owner appearance approval must not be inferred from
mechanical checks or the agent's visual review.

The renderer's source-schema check initially rejected a .NET-style cutoff
with seven fractional digits. A new actually observed cutoff uses its
supported microsecond format; historical request timestamps are unchanged.
It then exposed a pre-existing coverage row that linked the short-reference
identity scene to a fashion source absent from that scene's evidence. That
unsupported inclusion is removed; its actual combination receipt and
historical narrative are unchanged. This is source validation, not a
rendered or newly reviewed PDF.

## Exact-source public qualification

Source `ab7e8855eb8d799c4727b2858addac868d5b6322` passes
[hosted run50023349958](https://github.com/Zanark/Valet-de-chambre/actions/runs/50023349958)
including build, units, Chromium browser checks and Pages deployment.
The actual successful Pages artifact contains300 files; its SHA256 is
`064ad6b92c97bb70e905d97661fff3c88e7da027e265385d424ef629e21420d0`.
This is the Linux artifact, not an assumed Windows byte reference.

All38 independent public Edge cases then pass in one uninterrupted run,
including actual gallery wheel/keyboard selection, preserved private
workflows, scores, masks and all160 preview decodes. The existing explicit
120-second per-case public allowance covers the84-second all-preview case.
All216 selected served runtime, preview, source/mask and metadata resources
match that artifact exactly. This does not claim all300 files were fetched
independently from Pages.

The same nine public production states pass bounds, visible-image decoding
and page/resource-error checks. Five captures equal the inspected local
pixels exactly. Desktop single-top and phone-layer images differ by at most
1/255 per channel; tablet-end and dark-phone Combine captures differ by at
most37/255 and16/255 respectively and are **not** called pixel-identical.
Identical resource bytes and passing geometry/interaction checks do not
make every screenshot byte-identical. No additional image view or claimed
cause for those differences is substituted for actual evidence.

The live correction is at https://zanark.github.io/Valet-de-chambre/.
Both visual galleries now scroll; other measured tools keep their prior
contract. Workstream16/issue15 is Closed with Project22 Done. Independent
GraphQL readback verifies all15 finite issue/items Closed/Done and no
additional page. Appearance acceptance and the explicitly deferred
book/journal PDF review remain separate.
