# Product-reference olive and crossed collar stitching

The owner rejected the first olive shade and supplied five actual-shirt
product views plus an annotated neckline close-up. The cloth reads as muted
brown-khaki olive, not the initial pale green. Both charcoal and olive have
two stitch legs that cross below a crew neck. This is not a V-neck opening.

## What is changed

The existing olive option now uses authoring swatch `#71664f` with the shared
linear-light shading pipeline. Two cloth-only samples in different supplied
views have median RGB `[79,70,54]` and `[99,89,73]`: useful evidence against
the pale draft, not calibrated dye measurements. Lighting and camera balance
still vary. The display name is now simply Olive green; `light-olive` remains
the stable private/image key so this correction does not split saved looks
or ratings. Historical `olive` identities are not rekeyed.

The six currently displayed charcoal half-sleeve pictures gain crossed
stitching: both white-inner Skater looks and both hem choices with both
bottoms. The two corrected olive pictures inherit that collar construction.
The charcoal collection cutout and both selected-layer reference cards also
carry the detail. Other historical outer palettes are not given invented
construction. Inventory stays at ten; this colour correction does not add
another inventory entry or restore the withdrawn green full sleeve.

`scripts/shirt_details.py` draws two antialiased, cloth-coloured stitch legs
that continue a little beyond their intersection. Source-specific anchors
follow each neckline; skin, white sleeves and alpha remain outside the
operation. Small public-safe generated collar patches retain the input
without copying product pixels or duplicating entire model pictures.
Restoring only masked cloth in those patches prevents each render from
darkening an already drawn seam again. Geometry/mask/hash mismatches surface
as errors rather than guessing another collar position.

The existing neutral, tucked and olive renderers share this detail helper.
The final olive stage updates the exact manifest and staged receipts.
`crossed-v.json` records seven source-specific collar inputs, eight outfit
outputs and three cards. Catalogue scope remains 178 illustrations, 198
compatible identities and 26 source poses. Private commercial originals
stay under ignored `.local`; public patches contain generated art only.

## Evidence boundary and deferred work

Normal asset generation has run, and one six-panel authoring contact with
enlarged necklines was viewed. It shows the two olive looks, their charcoal
counterparts and two standalone charcoal hems. It is not a review of every
historical picture, all three reference cards, actual fit or final browser UI.
The two olive editorial descriptions now follow this deeper reference
palette; cargo retains 90 and denim is provisionally 88, not personal ratings.

Before this correction, `bfc95f4beece692e7f9acba4e6b156143fff357c` was
committed and pushed. Its earlier build, 42 units and 60 local browser cases
do not qualify these changed images/source. The owner now explicitly requests
implementation, staging, regular coherent commits and pushes only.
Application validation and deployment monitoring are deferred. An automatic
pipeline may run unattended; no new deployment outcome is claimed.
Further book/journal PDF production and owner appearance approval remain
separate.
