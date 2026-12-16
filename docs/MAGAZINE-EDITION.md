# Issue 02: a photographic wardrobe magazine

## Scope and source cutoff

On 16 December 2026 the owner parked the 3D clothing direction after rejecting
its fabric appearance. Research offered seven non-3D proposals; none was selected
as a new product workflow. At 17:58 IST the owner explicitly requested a
fashion-magazine-wide theme, a literal front-cover entrance and generated
realistic humans rather than SVG illustrations. This edition implements that
bounded direction, not a personal try-on service.

The original V1 release receipt remains in `docs/DELIVERY.md`. Its successful
checks never established aesthetic acceptance; the subsequent rejection is
preserved rather than rewritten.

## Implementation and image boundary

The entrance is an original VALET cover with a fictional adult model, masthead,
cover lines and an actual Open the issue link. An interior human editorial,
photographic-style product cards, selected-outfit desk and saved archive carry
the editorial theme across light, dark and mobile layouts.

The owner then named Vogue as the UI reference and requested proper magazine
typography, artistic poses rather than casual portraits, text over background
images and generation of the full new image set before integration.

All four replacement human compositions were generated together in one parallel
batch: desktop and portrait covers, an angular lilac/denim story and a
dramatic brick-red expression story. Their eight optimized WebP derivatives
join the seven existing generated garment studies and a raster favicon.
The public provenance manifest is
`public/editorial/PROVENANCE.json`. No marketplace source photographs were
uploaded to generation or republished. Generated models, footwear and other
editorial details do not add owned garments.

The three human editorial stories stay fixed as selections change. The selected top and
bottom update separately. Visible copy explains that all imagery is approximate,
not actual garment photography, the owner's likeness or evidence of fit.
Inventory remains seven records, with ten authored pairings. Browser-local
preferences retain the V1 key and schema. Search, filters, mood, top lock,
saved outfits, removal and JSON export remain available.

The live UI no longer imports the historical renderer or uses SVG, canvas or
WebGL. Legacy geometry source is retained as parked history, not advertised as a
current feature. There is no backend, account, analytics, remote font or runtime
image-generation API. Cover assets load eagerly; later imagery is lazy.

The openly licensed Bodoni Moda Didone supplies genuine upright and italic
display faces, not a system-Georgia approximation. Two WOFF2 Latin subsets total
30,592 bytes, served from the same origin with their SIL OFL license. Small
controls use system sans-serif; blocked fonts retain readable serif fallbacks.
Vogue's public homepage was consulted as a design reference, not copied or
treated as permission to redistribute its photography, fonts or logo.

The cover uses responsive `picture` art direction rather than cropping a wide
photograph indiscriminately on phones. A paper-like text panel overlaps the
interior photograph; the expression story puts live white display typography
over dark negative space. Text remains selectable and keyboard links remain
functional. There is no parallax, auto-playing animation or flattened text image.

## Actual local attempts and observations

The first production build caught missing `ImportMeta.env` declarations. Adding
the Vite/client and Node type entries corrected the typing contract.

The first browser run passed six of seven cases. Edge then closed before the
last context opened; logs included an access-denied named plugin-pipe collision.
No application assertion ran in that seventh case. No shared or user browser
was killed. Obsolete graphics launch flags and the manual Three chunk were
removed as no longer needed. This is not proof that those flags caused the
earlier process closure.

At approximately 18:13 IST, a fresh production build, all six unit cases and all
seven disposable local Edge browser cases passed. They cover decoded images,
unchanged editorials during selection, all inventory, saves/reload/export,
dark/mobile/320-pixel layouts, keyboard entry, reduced motion, image failures,
corrupt storage and rejected storage writes. No third-party request is expected.

Actual desktop/mobile cover, editorial and saved-dark screenshots were inspected.
The mobile model was shifted below the masthead; desktop disclosure gained a
light backplate for contrast. These are agent observations, not owner approval.

The final art-directed pass initially failed the 390- and 320-pixel checks:
an aspect ratio combined with a 620-pixel minimum height transferred a 465-pixel
minimum width to the expression story. An isolated disposable-browser probe
identified that element, rather than hiding page overflow. Removing the
conflicting mobile aspect ratio and giving that spread an explicit mobile
height corrected the root sizing constraint. At 18:31 IST the fresh production
build, six unit cases and all eight browser cases passed, including actual
upright/italic font loading and blocked-font usability.

## Publication boundary

Published at https://zanark.github.io/Valet-de-chambre/.

Source commit `475199c540409a3f8723a1db0917a93ce322fdf5` passed the complete
hosted build/unit/Chromium pipeline and deployed through
[Pages run 49804296267](https://github.com/Zanark/Valet-de-chambre/actions/runs/49804296267).
The deploy job completed on 16 December 2026 at 13:11:02 UTC. All eight browser
cases then passed independently against the public HTTPS address in disposable
Edge contexts at approximately 18:42 IST, not merely against a local preview.
Both live runtime chunks, both licensed font files and all fifteen WebP
derivatives matched the qualified local bytes: nineteen exact file comparisons.

The reviewed engineering book is `docs/book/editions/v2-magazine/` (21 pages);
the separate reviewed diary is `docs/journal/editions/v3-magazine-reviewed/`
(14 pages, seven entries, source cutoff 18:34:34 IST). Their separate receipts
record actual native navigation/text/bounds and visual-review scopes. The frozen
diary deliberately ends before publication; this living receipt records the
later release. Original editions and private rejected candidates were preserved.
Explicit Git PDF binary attributes preserve both reviewed PDF hashes in the
committed blobs; the upstream font license bytes are retained unchanged.

Subsequent receipt/tracking-only commits do not change the qualified application.
Their own Pages runs still require success; the source/run above identifies the
actual implementation and public browser qualification, not an unexecuted later
head or owner acceptance.

## Remaining limits

No human acceptance is claimed. This is a magazine redesign with fixed generated
editorials, not ten rendered outfit photographs, virtual try-on, an actual-wear
diary, a planner or the other unselected research proposals. Realism does not
establish exact fabric, dimensions, fit or likeness.
