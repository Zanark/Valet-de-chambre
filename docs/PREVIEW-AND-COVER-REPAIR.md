# Repairing the preview and the cover

## What superseded the previous receipt

On 16 December 2026 the owner explicitly rejected the deployed single-view
edition's colour boundaries and overall layout. The earlier passing browser
suite and exact-resource checks remain historical facts, not evidence that the
segmentation was correct or the owner accepted its appearance.

The annotated review marked two real defects: colour on a model's face and
an unpainted wedge of bent sleeve. The owner requested continued visual
iteration, not removal of the human previews. 3D remains parked.

## Actual corrections and failed candidates

`scripts/render-look-previews.py` now makes two source-coordinate masks through
seeded GrabCut, retaining disconnected visible sleeves rather than only the
torso-connected component. Authored source-aligned constraints include the
bent-sleeve wedge and exclude the cargo model's face and neck. Enclosed-hole
filling runs after those constraints. Linear-light, median-normalized shading
with a soft highlight shoulder avoids flattening white fabric.

The failed candidates matter: the first lost a separate sleeve and left dark
fold holes; later colour-only skin rules removed dark red cloth while allowing
face/neck contamination. Native coordinate tracing corrected the wedge and
neckline. Moving hole filling to the end removed the last seven isolated cargo
mask pixels. The binary source masks are public regression inputs, not claims
of universal human segmentation.

A final enlarged collar crop still revealed a thin original-red strip beside
the neck. Source RGB/HSV samples separated it from adjacent skin; tracing that
boundary more closely recovered the collar without colouring those protected
skin pixels. Four positive collar and four adjacent negative skin samples
were added before the final complete local run.

The desktop now pairs a larger outfit stage with a shared Collection/Styling
workspace rather than three competing columns. Phones retain three explicit
panel tabs. The six local tools, saves, photo backups, keyboard behavior and
visible failure handling remain. Negative backdrop insets initially introduced
cover overflow; using the actual viewport bounds fixed it. Button-only panel
selectors avoid confusing the workspace's data attribute with a navigation button.

## The standing valet, not a larger head

The owner requested a centered vertical magazine cover, the same photograph
blurred behind it, subtle grain, and an elegant full-body stylist-butler.
They then requested a foreground face, equal VALET/CHAMBRE type sizes and a
closer-camera pose without losing wardrobe details.

An intermediate seated portrait enlarged the face but changed the desired
full-body proportions. The owner explicitly rejected it and identified the
original standing crossed-ankle pose as the reference to preserve. The current
edit returns to that standing source, uses tighter full-figure framing and a
modest forward inclination, and retains both shoes, gloves, tailoring, rail
and presented garment. It is not a stretched or independently enlarged head.

`scripts/render-cover-assets.py` records the local derivative process. A
rectangle-only first foreground mask retained background and hid too much
lettering during actual cover inspection; source-aligned head constraints
corrected it. The transparent head layer sits above the masthead while the two
cover words use the same font size. An explicit text space replaces the
hidden-break defect that made "At your service." read as "At yourservice."

The cover involved three actual image-generation calls: original standing
portrait, rejected seated edit and final standing edit. This was not local
inference; zero credit consumption is unverified. No runtime generation,
subscription, download of model weights or new paid backend was introduced.
Supplied Vogue photographs were not uploaded or republished.

## Qualification and boundaries

The final standing candidate passed `npm run build`, fourteen unit tests and
all twenty-four disposable local Edge cases. New checks inspect actual
garment-mask pixels, the entire protected cargo-face rectangle, head-layer
opacity, equal cover type sizes, foreground stacking and explicit headline
spacing. Existing no-scroll cases cover 1440-by-900, 390-by-844, 320-by-640 and
844-by-390 alongside the private workflows.

Visual iteration included all ten colour variants and native collar, cuff,
hand, sleeve and hem crops. Final desktop/phone/landscape captures inspect the
standing cover and enlarged wardrobe. These are bounded agent observations,
not mathematical pixel perfection, exact garment fidelity, correct sizing,
a personal likeness or owner acceptance. Artwork is fixed; a new source pose
requires new masks. Image decoding alone cannot establish boundary quality.

Publication and independent public qualification are recorded separately below.
Book and journal sources are maintained; further document rendering and page
validation remain explicitly deferred by the owner.

## Publication

Feature source `21100a8182ce854d853986e3157414f73b8a33a1` passed the hosted
build, fourteen units, twenty-four Chromium cases and Pages deployment in
[run 49857118867](https://github.com/Zanark/Valet-de-chambre/actions/runs/49857118867),
completed 16 December 2026 at 17:19:18 UTC.

All twenty-four cases then passed independently against
https://zanark.github.io/Valet-de-chambre/ in disposable Edge contexts.
Thirty-eight exact public file comparisons cover both runtime chunks, both
fonts, all twenty-seven WebPs, the two garment masks, portrait foreground,
grain and three brand icons. Built CSS also uses the correct deployment-base
paths for its portrait backdrop and grain. The agent-owned preview process
was stopped. No owner browser/profile or personal photographs were used.

The later receipt-only commit changes documentation/tracking, not those
qualified application, test or asset bytes; its exact hosted run is checked
separately. This publication does not claim owner aesthetic acceptance.

## Wide-desktop follow-up, 17 December 2026

The owner's next screenshot exposed a missed media-query boundary. The original
stylesheet still applies `.cover{max-width:1560px}` at widths of at least 1600px.
The later fixed-position viewport rule reset height and margins but not that
maximum width. Its grid therefore centered the portrait inside a left-anchored
1560px box, leaving the rest of a wide window blank. The earlier 1440px test
never activated the inherited cap.

The viewport layer now explicitly sets `max-width:none`. Its existing `inset:0`
then spans the whole window, including the blurred background and grain, while
the inner magazine keeps its 2:3 aspect ratio, fitted height and centered grid
placement. No artwork, pose, typography, inventory or private-data behavior
changes.

The new geometry regression first failed at 1600px: the cover was only 1560px
wide. After the fix it passes at 1599x900, 1600x900, 2560x1350 and 3440x1440,
checking viewport coverage, both center coordinates, aspect ratio and no
scrolling. Build, fifteen units and all twenty-seven local Edge cases pass.

Source `4f25a039afde173f83ee0d6de484b5456c0652a0` passed its own hosted
[run 49879742239](https://github.com/Zanark/Valet-de-chambre/actions/runs/49879742239)
and Pages deployment. Six focused independent public Edge cases pass: the
entrance/save flow, the four-width cover regression and the four existing
desktop/phone/landscape no-scroll cases. Both compiled public JS/CSS bundles
exactly match the qualified local bytes.

A separate public 2560x1350 capture was visually inspected. The cover layer
measures x=0/y=0 and 2560x1350; the 2:3 portrait is centered over the full-window
blurred/grain backdrop. This qualifies the reported alignment correction,
not universal browser support or owner aesthetic acceptance.

## Masthead and depth refinement, 17 December 2026

The owner next asked for more of the L to show while preserving foreground
depth, then clarified the protected subjects: the head and bow tie, not the
whole torso. Their final direction right-aligns both VALET and CHAMBRE so
the head overlaps the A's right stroke. This supersedes an unshipped leftward
spacing study, not the earlier full-viewport centering correction.

The initial right-aligned edition kept equal type sizes. VALET tracking changed from .2em to
.1em and loses the old indent; the title lines align right without translating,
stretching or regenerating the person. The existing head mask is preserved.
A separately traced source-coordinate bow-tie polygon adds the tie alone,
leaving adjacent white shirt and torso outside the foreground. The top
issue/date line and bottom slogan/editorial line are removed as requested;
the editor's note retains the generated-image disclosure.

Build, fifteen units and twenty-seven local Edge cases pass. The expanded
pixel regression samples the two tie wings and knot, neighboring exclusions,
existing face/hair and shirt below. At desktop and phone sizes it checks
right alignment, the L beside the face, A/head overlap and strip absence.
Actual desktop/phone cover captures were inspected separately. The portrait
WebPs, full-body proportions, viewport centering, inventory and private tools
are unchanged. No new generation, subscription or runtime service was used.
Exact public qualification remains separate from these local observations.

The owner then found the A still insufficiently visible and explicitly
permitted VALET to be larger than CHAMBRE. That newer direction supersedes
the earlier equal-size constraint. VALET now uses 24cqw against CHAMBRE's
20cqw: 20% larger, with the same right alignment, .1em tracking and stationary
head/bow-tie layer. Three larger candidates were compared; final desktop and
phone captures were inspected. The A is more exposed to the left of the head
while the L extends beyond its right edge. Build, fifteen units and all
twenty-seven local cases pass again, including the updated size-ratio check.

The initial right-alignment source `8fd6d990d9e53f913a3a772b97c7d415412f4102`
passed hosted run `49885980247` and Pages. Its independent public check was
stopped when the larger-word request arrived; it is not claimed as a completed
public qualification. The new final source and public result are recorded below.

The final local adjustment raises VALET alone by 4cqw while preserving its
right alignment and CHAMBRE's position. This exposes the L's upper serif above
the head without moving either photographic layer. The italic de increases
from .12em to .18em, a 50% enlargement. Desktop/phone captures were inspected
again and all required local gates pass, including raised-line and connector
size checks. These are the latest directions, not a return to equal sizes.

The owner's strict right-edge check exposed one remaining distinction:
right-aligned text boxes still include the final character's tracking and
bearing. At the measured desktop size the T's visible ink ended about 22.8px
before the E's. A font-specific 3.225cqw horizontal compensation aligns those
ink edges while preserving the upward adjustment. The regression measures
each final glyph's actual bounding box after fonts load and requires their
endpoints within 1.5px at desktop/phone sizes. All required local gates pass.
This constant belongs to the current font, sizes and tracking; changing those
requires remeasuring rather than assuming box alignment proves optical alignment.

Final source `fb659d23880048a11c61cfc74c309eac4ea5ddef` passed hosted
[run 49889680021](https://github.com/Zanark/Valet-de-chambre/actions/runs/49889680021)
and Pages. Seven focused independent public Edge cases pass, covering the
entrance/save flow, four-width centering, depth/type/ink alignment and four
no-scroll sizes. Both public runtime bundles and the foreground PNG exactly
match qualified local bytes. Actual public 1440x1100 and 390x844 cover captures
were inspected: measured T/E endpoints differ by approximately 0.0072px and
0.6300px, below the 1.5px regression bound. This qualifies the named correction,
not universal font rendering or owner aesthetic acceptance.

## Quieter cover copy, 17 December 2026

The owner next marked THE GOOD WARDROBE and its piece/pairing/layered-edit
lines for removal. The entire cover-side callout and its viewport styling
are removed; collection counts inside the actual wardrobe remain unchanged.
Their next annotation moves MEET YOUR PERSONAL STYLIST from above the
headline to directly below its italic service, aligned underneath that word
rather than against the left edge.

Simply moving the label and giving it flex-end alignment was insufficient:
the existing copy container extended beyond the headline's actual text.
The new desktop/phone geometry assertion failed because the label overshot
service. Shrink-wrapping that container with max-content, while retaining
the previous 77% width ceiling, aligns the label with the headline instead.
It remains above the deck, and the entrance link retains its existing target.
The raised/right-aligned masthead, head/tie-only mask, standing portrait,
full-window backdrop and all inventory behavior are unchanged.

At the 01:35 IST local cutoff, build, fifteen unit tests and twenty-seven
disposable Edge cases pass. The expanded cover case requires no side callout,
the label below the headline and inside service's horizontal bounds, and the
deck beneath the label at desktop and phone sizes. Exact-source deployment
and independent public qualification remain pending for this follow-up.
The preceding receipt-only d4dc7a9 separately passed run 49890717176;
its three public runtime/depth assets remained unchanged before this edit.

Source `962327ab51a8455aea01ed6602cc030b05876b33` subsequently passed
[run 49893097118](https://github.com/Zanark/Valet-de-chambre/actions/runs/49893097118)
and Pages. Seven focused independent public Edge cases pass. Both public
runtime bundles and the foreground PNG exactly match the qualified build.
Actual public desktop and phone cover captures were inspected: the side
callout is absent, the label sits beneath service, and the deck/link remain.
This closes the stated engineering scope without claiming owner visual approval.
