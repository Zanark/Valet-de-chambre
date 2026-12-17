# A fashion shoot, not a cutout

## The new direction

The owner asked for sharp left-hand options, a rounded right-hand preview,
one-line branding, quieter utility controls and much shorter preview copy.
The sun/moon theme switch stays on the navbar; Editor's note and Export data
move together into a burger disclosure. The same disclosure holds the new
0–200% card-surface control.

The more substantial change is photographic. The owner explicitly replaced
separate model/background compositing with realistic room photographs:
each shot should feel like a fashion-magazine cover, with its own pose,
set and dynamic lighting. This supersedes the earlier separated-studio
direction for current owned catalogue looks. It does not resume 3D.

## A surface-strength control, not faded content

`src/editorial-ui.ts` retains the actual utility buttons and their handlers.
The native disclosure has labelled controls, Escape/outside dismissal and
focus return. The theme button stays outside. The slider scales material
fill rather than setting CSS `opacity` on a container: text, controls and
garment photographs therefore retain their normal opacity.

0% clears the card tint. 100% is the existing material strength; 200%
doubles its alpha, capped at opaque because real alpha cannot exceed 1.
The choice is the optional `surfaceStrength` preference. Old records need
no migration, invalid values are rejected, and storage failure stays visible.
Reduced-transparency and forced-colour fallbacks remain solid rather than
allowing the experiment to erase their contrast.

Left-hand panel edges are square; the outfit desk stays rounded. Scrollbars
are hidden without disabling native wheel, touch or keyboard scrolling.
The wordmark keeps its existing responsive type sizes in a single line.
The hero keeps a title, compact assessments, short styling line and one
honest illustration disclosure; garment names already live in the rail.

## Fifty-two current pictures

The authored batch contains 52 individual full-room WebP photographs:
28 long-sleeve looks, eight standalone half-sleeve looks, fourteen charcoal
layers and two white-inner/khaki-olive layers. Every supported owned
composition has its own new image. Historical unowned colour studies keep
their older art and private identities; they are not silently reconstructed
or declared owned.

Thirteen generated four-panel sheets provide the retained final sources.
Each panel has a separately specified set and pose, rather than a recoloured
copy of another picture. Poses include standing, walking, seated and supported
positions; some natural gestures recur, so this is not a claim that every
body silhouette is mathematically unique. The individual panels, not the
contact sheets, are the displayed catalogue pictures.

| Batch | Set briefs, in panel order |
|---|---|
| White inner, charcoal/olive outers | Limewash loft; cobalt stair room; walnut dressing room; sculpture studio |
| Charcoal half sleeve | Terracotta stool studio; glass atelier; concrete gallery; fluted travertine salon |
| Olive half sleeve | Paper-lantern studio; brick loft; mirrored dressing suite; circular-window room |
| White long sleeve | Emerald-tiled room; orange portal; walnut library; glass conservatory |
| Sand long sleeve | Teal lacquer studio; concrete doorway; ochre stairwell; pink-beige sculpture room |
| Charcoal long sleeve | Architect's studio; coral chair set; warehouse; pale-green curved interior |
| Lilac long sleeve | Gallery sofa; ochre/blue-door studio; round-mirror room; turquoise Art Deco set |
| Red long sleeve | Blue stool studio; timber mezzanine; olive design studio; circular stair room |
| Brown Henley | Travertine salon; curtain loft; indigo atelier; timber-screen lounge |
| Silver ribs | Stone showroom; terracotta vault; forest-green photo studio; skylit brick loft |
| Sand/brown inners, charcoal outer | Taupe lantern room; ceramics studio; blue modernist set; rust lounge |
| Charcoal/lilac inners, charcoal outer | Equipment studio; lavender room; burgundy gallery; curtain loft |
| Red/silver inners, charcoal outer | Peach sculpture room; midnight salon; white-tiled studio; glass-brick loft |

Charcoal and olive generation uses the supplied actual-shirt product views
and neckline close-up. The prompt requires an oversized elbow-length half
sleeve, fine waffle/grid, ribbed crew neck and small tonal crossed-V gusset
aligned with the collar/body perspective. It explicitly rejects a V-neck
opening, necklace, floating X or long painted lines. Grey-white generation
uses the supplied ribbed product views and rejects pink/mauve fabric.
Commercial originals remain ignored/private; only generated derivatives
and generated production sources are public.

## Actual attempts and production boundary

A preceding four-model transparent-background request produced a blurred
backdrop instead; it was not adopted. The owner's full-room request then
superseded that cutout direction. The first warm-inner room sheet incorrectly
gave the lower-right charcoal outer a Henley placket from its brown inner.
An explicit reference-conditioned edit removed the outer buttons and
restored its crew neck. The final revised sheet, not that rejected collar,
is the retained production input.

`scripts/render-editorial-scenes.py` crops individual panels, removes the
thin sheet dividers and resizes while preserving each panel's aspect ratio.
It never segments people, repaints cloth, copies commercial pixels or draws
neckline stitches. The new `combinations/editorial/` namespace prevents
legacy cutout renderers from overwriting these pictures.
`combinations/sources/editorial-scenes.json` records actual source hashes,
panel coordinates, dimensions and output hashes.

The stage shows each complete photograph without changing its exposure.
When the viewport is wider than the portrait, a blurred copy of the same
complete room image fills the side gutters. This is not a separately
extracted person, a new studio set or physical relighting. Artificial
silhouette shadows and pointer-driven lighting are disabled for these photos.

Generated contact sheets were inspected during authoring. Panel order,
hems, trousers, rooms and the erroneous Henley collar were considered;
this is not native browser qualification or owner acceptance. Application
build/tests/browser checks and deployment observation remain explicitly
paused. Source-backed implementation, image authoring, an automatic pipeline
and a qualified release are four different things.
