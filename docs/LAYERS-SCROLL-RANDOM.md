# Layers are a direction, not an inventory claim

The owner's 17 December 2026 feedback restores half sleeves over full sleeves
as their primary fashion direction. It also explicitly replaces collection
paging with vertical scrolling and requests today's random recommendation.
These are functional changes following the completed visual-only redesign,
not changes retroactively included in that styling-only qualification.

## What changed

Combine now leads with grunge/skater layering and relaxed layered denim.
The six reviewed single-top directions remain. A new visitor starts with a
layered sand/black reference; existing preferences are not overwritten.
Changing an inner or trousers preserves the explicitly selected composition.
Single-top cards still remove the layer. Actual half-sleeve garment details
and colours remain unknown; the charcoal outer picture is a reference, not
new inventory or a full-palette endorsement.

Collection renders all filtered garments inside one vertically scrollable,
keyboard-focusable region. There is no collection Next control. Wheel,
Home/PageDown and normal keyboard focus expose all ten pieces. Selecting a
piece preserves scroll position and focus; changing a filter/search starts
at the top. All art frames are 3:4, with artwork and complete captions sharing
both horizontal edges. Other existing measured-screen workflows are retained.

The new **Today's pick** navigation opens **Today's random recommendation**.
One button draws a look and shows its photograph, pieces and base colour
reasoning. Open this look returns to the ordinary preview and save workflow.
This is a fresh draw, not a calendar plan or a claim that the outfit was worn.
On compact screens its details scroll within their labelled region so the
image, full explanation and actions remain reachable.

## A reviewed base is not a reviewed unknown outer

`randomRecommendation` first takes the twelve currently recommended owned
pairs. Each contributes its single-top version and a conditional layered
version: twenty-four possible ideas, not twenty-four approved whole palettes.
Held bases never enter the pool. Layers retain `status: unconfirmed`, no
invented `shortSleeveColor`, and an explicit warning beside the base rationale.
The image never feeds a colour back into inventory.

Before drawing, the preceding exact outfit key is removed. One indexed random
choice from the remaining finite set avoids immediate repeats without a retry
loop. It does not promise no repeats forever or balanced styles in every small
sample. The ordinary Styling, daily, inspiration and new capsule pools stay
at twelve approved single-top pairs; historical capsule validation still uses
all sixteen owned pairs.

## Actual qualification

The complete local build,24 domain tests and all33 disposable Edge browser
cases pass. Focused cases exercise restored layers, unchanged single-top
workflows, conditional random results, opening/saving/reloading, wheel and
keyboard browsing, retained scroll/focus, all ten pieces, aligned complete
captions and uniform 3:4 frames across six sizes. The random view is checked
at desktop, phone,320x568 and short landscape, including both themes.

Early browser attempts exposed test assumptions about the old single-top
default and a save test clicking an already-saved disabled button. Explicit
single-top setup and verifying the existing saved record preserve those
workflow checks. A later uniform-frame assertion initially declared its
variable in the wrong test; strict typechecking caught that before execution.
No application failure was hidden by these corrections.
The first capture helper also waited on lazy images below the scroll viewport;
limiting decode checks to the actual viewport and bounding the wait repairs
that evidence harness, not the application.

Ten final production-build states pass geometry/resource checks with no errors.
The initial local ten-state contact sheet and native phone random
view were inspected. That review exposed overlarge collection frames in short
landscape; a denser portrait-card grid now uses the available width instead of
requiring a long scroll through one enlarged photograph. Its final native
landscape capture was inspected too.
No new images, dependencies, inventory, owner appearance approval,
physical-fit claims or resumed book/journal PDF review are implied.

## Public release

Source `2be3a761af1a6cbf413d25cb1d87a3c600221eab` passed hosted run
`49979024859`, including build, domain/Chromium checks and GitHub Pages.
All33 independent public Edge cases pass across a complete run and an isolated
follow-up, **not one uninterrupted green run**. The first bulk-image case got
a non-OK response for an olive/black layer; that exact file separately returned
HTTP200. The next run hit a fetch failure/timeout and a separate
`ERR_NAME_NOT_RESOLVED` navigation. No application defect or precise network
cause is inferred from those observations.

Independent bounded HTTP checks then matched all160 public preview files to
the qualified build. The unchanged isolated browser case decoded all160 and
passed in29.1seconds.32 selected runtime/font/cover/single/layer resources also
match exactly. Ten public collection, layer and random states pass geometry
and resource checks; their contact sheet and native390x844 collection were
actually inspected. This qualifies the deployed behavior, not physical-device
coverage, the owner's taste or the still-unknown outer colours.
