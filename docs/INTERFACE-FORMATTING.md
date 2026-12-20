# A comfortable interface is a system, not one repaired card

The owner's 19 December request explicitly includes every current UI element:
comfortable formatting, breathing room, elegance and padding. This work extends
the earlier preview repair without replacing the site's photographic identity,
inventory, ratings, local records or clothes-and-ratings-only input policy.

## What owns the spacing

`src/editorial-ui.css` establishes a 44px minimum control height. Buttons also
have a 44px minimum width; checkboxes and radio choices retain native inputs
inside larger labelled targets. This is a project sizing rule, not a claim of
complete accessibility conformance. Inline source links are not inflated into
buttons. Existing keyboard interactions and sun/moon controls remain.

The shared rule uses `#app.editorial-ui`: the class belongs to the application
root itself. An ID-scoped minimum prevents historical phone and short-window
rules from silently shrinking controls back to30-38px. Font size, padding,
line height and wrapping are treated separately from the clickable rectangle.
The search field's outer label also needs enough height for its larger input;
enlarging only the input leaves a falsely compact surrounding field.

The main outfit caption puts its title above two equal assessment cells.
Fashion judgment and the owner's rating remain distinct. The save/export
actions, expanded style toggles, pager controls, notices and optional
maintenance forms receive readable spacing without adding routine chores.
Short-window Collection cards give the actual garment and its complete name
room rather than compressing both into a tiny landscape tile.

`src/outfit-boards.css` owns board-card/detail geometry. Phone catalogue cards
use a single comfortable column. Three-piece details stack inside an actually
narrow dialog. `src/outfit-compare.css` retains the requested left/right
comparison; only the garments inside a narrow side stack vertically. Neither
change invents a model photograph or regenerates garment art.

More padding cannot always fit a short fixed viewport. The information dialog
and its content allow native vertical scrolling rather than clipping larger
controls. Its reading region is labelled and keyboard-focusable. Scroll access
is a deliberate layout behavior, not an excuse for hidden or unreachable text.

## Audit the states, not only the first screen

`tests/browser/ui-formatting.spec.ts` records per-surface visible element and
control counts and precise measured defects. The normal matrix uses 2457x1100,
1440x1100,1024x768,768x1024,390x844,320x568 and844x390 in both themes:

| Family | Included states |
|---|---|
| Entrance and shell | Cover action, navigation, six wardrobe panels and options/sliders |
| Collection and selection | Search-empty, top/bottom/all, complete, unpictured three-piece, cleared and restored selection |
| The look | Assessment/method disclosure, rating dialog and save action |
| Compare | Model/board displays, layered composition and swapped sides |
| Styles | Every family expanded and its enabled alternate selectors |
| All outfits | Filters, incompatible empty result, ordinary/layered details and use action |
| Pairings | Every generated page and its available controls |
| Today and Saved | Before/after pick, populated archive, removal and empty archive |
| Tools | All seven tabs, all-context colour notes, photo/backup maintenance |
| Auxiliary reading | Every information page and private-export dialog |

A separate case exercises actual blocked storage, temporary ratings, aborted
image requests, invalid backup restoration and explicit download failure at
desktop, narrow phone and short landscape sizes in both themes. Fixtures use
disposable contexts; no owner's records or browser are driven.

The census checks 44px labelled targets, horizontal text overflow, actual
hidden/clip vertical text overflow, action-group overlap and horizontal document
overflow. Existing browser cases complement this with image geometry/decoding,
native scrolling, keyboard, exact selection, export and persistence checks.
This is declared state coverage, not proof of every possible data combination,
operating-system popup, assistive technology or human aesthetic preference.

## Keep a failed measurement honest

The corrected original 320px baseline traversed 125 surfaces and recorded 693
repeated defect occurrences. Persistent shell controls appear in many surfaces:
that number is not 693 unique bugs. Initial ambiguous panel and intentionally
disabled Henley-selector interactions were test-fixture errors, not product
failures.

The first candidate passed seven of eight cases. Its remaining narrow-board
overflow exposed a later 600px media rule overriding the new 480px one-column
rule. Ordering the actual component rules correctly fixed the cause.

A stronger vertical probe initially called normal serif ink outside a tight
line box a defect even when overflow was visibly allowed. It was corrected to
identify clipping, not to ban legitimate display-font metrics. The short search
label's undersized container was repaired independently. Failed and superseded
reports remain in ignored `.local/ui-audit`.

## Qualification and boundaries

The first corrected candidate passed the build,85 domain cases and all eight new
formatting cases:833 surface visits,104,197 visible-element occurrences and
17,340 control occurrences, with no reported defects. These are repeated
observations, not counts of distinct elements.

The first existing workflow group passed40/41: its remaining assertion still
required the deliberately replaced three-column caption. The replacement
assertions retain whole-photo/keyboard checks and require the title above two
equal, separate score/rating cells with shared outer edges. All41 then pass.
The next existing groups passed26/26 and16/16, then33/36 exposed three separate
conditions. Enlarged cover copy really extended beyond its service-word anchor
on phones: its readable text now wraps within that cover-relative boundary.
The short-window Collection assertion still demanded labels below pictures,
although the new intentional layout places complete labels alongside them.
It now checks that arrangement while retaining all15 garments, uniform3:4
pictures, size and scroll assertions.

The final failure rejected intentional information-dialog scrolling. The bounds
helper permits only that explicitly scrollable dialog with its labelled,
focusable reading region, not arbitrary overflowing dialogs. The census now
closes every information dialog by keyboard and verifies that the focused
action is inside the viewport. All three focused cases pass. The final build,
85 domains and renewed complete browser qualification follow these corrections;
workstream69 and actual issue68 record local/public delivery after observation.

The final candidate passes the build, 85 domain cases and all 155 exact listed
browser identities in six sequential bounded Edge groups: 41/26/16/36/28/8,
without retries, skips or flakes. Its census covers 833 surface visits and
reports zero declared defects. All 650 files are verified and promoted to
actual localhost without restarting its owner, preserving 682 older resources.

Published application `104c6a7fd24cf442d2b1ce8c26eb388dd989c1f0` completes
exact Pages run `50481007296`, including 85 domains and all 155 hosted Chromium
cases in 21.6 minutes. Twelve exact affected workflows pass on actual localhost
and twelve on public HTTPS, each including the 833-visit census; no retries,
skips or flakes. Public entry bytes match after CR normalization, and both
compiled bundles match exactly. This verifies three canonical resources and
the declared public workflows, not the whole hosted artifact or full public
155-case suite.

The owned preview is stopped. Its 650-file duplicate is removed only after
complete equality with the protected serving copy and reparse-point checks,
reclaiming 140,353,594 bytes. The owner's process and browser remain untouched.

No new garment/model images have been generated or viewed. The session's
image-view allowance is exhausted; DOM geometry, CSS review and decoded-image
checks do not substitute for fresh screenshot inspection or owner acceptance.
The technical-book chapter and separate newest-first journal are maintained
sources. Existing frozen editions and the paused showcase remain unchanged,
not relabelled as newly rendered or visually reviewed publications.

## Owner correction: inspect inside an image's clipping boundary

At17:22:37.978+05:30 on19 December, the owner rejects Compare's apparently
zoomed photographs. The preceding833-visit census did not check each image
box against its internally clipping ancestor. Existing decoding and outer
bounds checks therefore did not establish complete Compare photographs.
The prior release evidence remains historical; it is not acceptance of this
layout or proof that this image-content condition passed.

Actual ultrawide measurements find a1464.66px image/grid item inside a660px
clipping parent, even with `object-fit:contain`. Workstream70 introduces
bounded portrait frames and an old-build-failing inner-containment regression.
See [the Compare correction](OUTFIT-COMPARISON.md#a-complete-photograph-not-a-cropped-grid-track)
for the cause, changed condition, actual checks and release boundary.

## 20 December: visual review, not just a bounds census

The renewed request is to inspect every feature and window, correct card/text
alignment and publish without interrupting the owner's browser. The review
covers entrance, both themes, six wardrobe panels, every tool, opened style
families, board/rating/score/export/information dialogs, pagination, empty
states and visible storage/image/restore/export failures. Desktop and phone
native captures complement the seven-size automated matrix; native scrolling
can legitimately clip content at a viewport edge.

The corrections belong to their actual layout owners. Wardrobe navigation
uses balanced three-plus-three rows, or six columns when the panel is wide.
The options menu has an opaque readable surface without removing the rest of
the glass treatment. Compare shares five grid rows, so a hidden irrelevant hem
control no longer raises one photograph. Its size-query containment moves
from the subgrid side to the art frame: the former computed as `none` despite
a declared `subgrid`. The regression checks both resolved layout and image
starts, not merely matching outer cards.

Saved keeps comfortable icon actions and the exact accessible name
"Use this outfit", leaving room for the outfit title. Palette and closed-style
cards reserve title space and align their disclosure/action baselines.
Unpictured phone selections show the complete owned-piece rail above a
full-width preview, then caption, actions and Pairings. Intrinsic preview
tracks matter: a selector-only change still allocated a zero-height row while
its scene overflowed into the caption. `min-content` makes that actual content
participate in sizing; shrinking the portrait would conceal the cause.

The first full run passed169/173 and exposed a superseded vertical-only phone
rail assertion, a four-unit corner sample against its unchanged three-unit
bound, the menu's clear-surface filter and the then-unbuilt Compare correction.
These failures remain evidence. The final focused four cases and decoded
three-case visual capture pass; an additional two-case capture qualifies the
last closed-style alignment correction. A superseded full run was stopped
when that visible defect changed the candidate. A fresh complete invocation
and source-bound delivery remain separate gates, not inferred from screenshots.

Early black overview captures were a capture-readiness problem, not evidence
of a missing runtime photograph. Awaiting visible loads, template readiness,
image decoding and paint boundaries produces actual photographs in the final
inspected sheets. Failed editorials still show their explicit failure instead
of silently falling back to another image. Private captures remain ignored;
human appearance acceptance and the historical hosted wallpaper sampler are
not renewed by this alignment review.

### Equal coordinates do not guarantee equal painted texture

The next complete invocation passes 171/173: the corner check again finds four
units against the unchanged three-unit bound, followed by an Edge exit before
a later context opens. That process exit does not establish a runtime defect.
A direct native probe finds the garment-window field and main wallpaper both
at 0,0 with equal viewport dimensions, yet their sampled textures differ.
The main field is already composited with `translateZ(0)`; its copy is not.
Applying the same boundary to the copy makes all nine sampled channels exactly
equal in both themes in that controlled probe. The focused test then catches
a two-unit change in an opaque cloth sample when the backing is removed.
Compositing the foreground image separately preserves its original sample
through all three backing settings while retaining exact corner matches.
Neither the original raster nor its alpha changes. The correction preserves the
gradient, grain, Perlin, opacity controls and all existing optical thresholds.
It is not a claim about every GPU or a qualification of the original hosted
sampler. A fresh complete source-bound invocation remains necessary.

### Exact final qualification

Application 7660dd1 passes one complete 173-case production Edge invocation
in 902.302s, with zero failures/skips/flakes/retries and no root runner errors.
Build/92 domains also pass. The fresh receipt binds 76 normalized source hashes
and 685 artifact hashes; 682 older artifact resources are unchanged.
Strict default-density native wallpaper captures pass: dark 192 close pairs
with 2.292 peak, light 196 with 3.875, both 1280x627. No threshold changes.
The protected localhost retains its server and 52 historical URLs while all 685
candidate files and the actual HTTP entry match. All 13 selected actual-local
journeys pass in 241.567s, with zero failures/skips/flakes or root errors.
Qualified Pages run `50662989465` rebuilds this exact source and verifies every artifact.
All 13 actual-public journeys pass in 396.477s with zero failures/skips/flakes/retries
or root errors, covering seven viewport shapes, both themes and the declared
feature/window matrix. All 685 public resources match; the existing index-only
LF normalization is retained, with its raw body also matching local output.
The first raw-only HTTP checker is corrected, not used to weaken the contract.
The final public sheet brings actual views to 40; its phone crops are viewport
evidence, not complete photographs. A native-scroll check confirms the drawn
template and four actual displayed samples within one channel unit.
Original hosted run `50662990135` still lacks close pairs: 269/218 frames, zero pairs; neither its
full suite, wallpaper optical acceptance nor human appearance approval is renewed.
