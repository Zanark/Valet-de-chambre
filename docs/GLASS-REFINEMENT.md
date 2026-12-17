# Glass must look like glass

The [18 December gradient wallpaper](#calm-gradient-wallpaper) extends this
material with a quieter, more colourful canvas. The qualification below
belongs to the historical release, not this later unexecuted source change.

## The correction

On 17 December 2026 the owner rejected the first glass release's opaque boxes,
hard edges and glaring pale preview in dark mode. Subsequent feedback asks
for the cover's full masthead in the header, navbar typography on Collection,
Combine and Styling, smaller three-column Collection images, and a rating
window that does not consume all available vertical space. These supersede
the initial material choices, not the existing outfit/private workflows.
Passing the earlier technical tests did not establish appearance approval.

The implementation changes `src/viewport.css` and one static wordmark string
in `src/main.ts`. The anchor, accessible name, handlers, state, inventory,
scores, garment files and image-generation/display logic remain unchanged.
The compiled JavaScript necessarily changes with its static logo markup;
this is not another claim of byte-identical JavaScript.

## Why the rating window stretched

The personal and AI dialogs combined fixed positioning, `inset:0` and
`height:auto`. With both vertical edges specified, automatic height stretched
the box. A maximum height only capped that stretch; it did not shrink-wrap
the content. In an actual disposable 1440x1200 browser comparison, the same
rating content occupied624.42px with `height:fit-content`, but1176px when
the original `auto` value was restored. The last visible child ended32px
above the corrected bottom edge.

Rating, AI explanation and preference-export dialogs now use intrinsic
content height with a viewport maximum and their existing internal overflow.
Short screens may still need most of the height and scrolling. The existing
measured Editor's note keeps its bounded paging layout, rather than changing
that workflow to make every dialog an identical size.

## One material, distinct responsibilities

| Layer | Current treatment | Boundary |
| --- | --- | --- |
| Main panels, preview rail, dialogs and toast | Shared24px backdrop blur, .9 saturation, independent glint and64% light /68% dark tint | Full foreground opacity; no foreground blur |
| Header | Same theme tint and16px backdrop blur | Compact VALET / de / CHAMBRE text masthead; same cover link |
| Cards and form controls | Shared low-alpha paint, soft corners and quiet selection cues | No extra blur on every nested card |
| Scores and personal-rating actions | Unframed inline information/actions | Existing exact score meanings and keyboard paths |
| Warnings and tool notices | Translucent paint and restrained semantic accent | Existing visible text, alert roles and failure behavior |
| Studio | Theme-aware neutral wall/floor with a soft transition into the caption | Existing transparent subject, shadow and mouse exposure unchanged |

Light tint drops from82% to64%; dark tint from88% to68%. Supporting ink and
glint change with the material so transparency is not purchased by sacrificing
readability. Both actual computed primary/supporting colors still have to pass
4.5:1 against black and white backdrops with and without maximum glint.
The rendered hard-edge probe now requires a distant channel difference
greater than50 rather than8, while retaining the softened adjacent-edge
check. A technically translucent but nearly opaque surface no longer passes
that transmission requirement.

The dark studio no longer ignores the selected theme with an ivory caption
and almost-white wall. Its subject is not darkened or recolored to match the
interface. The broad, seamless background remains separate from the model;
no abstract architecture, new pose or generated image is introduced.
Baked-in backgrounds inside existing garment photographs remain unchanged.
Native select popups and color/file pickers remain browser-owned controls.

Collection uses three columns above600px when height exceeds500px, with
smaller3:4 images, complete aligned labels and native gallery scrolling.
Narrow phones retain two columns; short landscape retains its compact
auto-fill layout. Combine remains its existing two-column visual gallery.
Panel labels adopt the navbar's Inter family rather than the display serif.
The cover itself and all photography remain unchanged.

## Accessibility and actual attempts

Unsupported backdrop filtering retains solid theme surfaces. Independently,
reduced transparency removes glass from panels, dialogs and notices, including
the selected rating choice; reduced motion removes transitions without
erasing glass. Forced colors retain system surfaces and explicit focus.
Native radios, Escape dismissal, existing dialog scrolling and all private
save/recovery behavior remain intact.

The first diagnostic used a nonexistent entrance ID and timed out. The actual
accessible entrance link then reproduced the height difference above.
The first focused run passed5/6: its new assertion incorrectly assumed the
default background family was neutral, while the actual outfit used cool.
The assertion now checks the requested dark luminance range rather than
rewriting an existing scene choice to satisfy the test. All six focused
cases then passed with the build and32 unit cases.

The first full run passed53/54. Three-column typography used1.35 leading;
at2560x1350, a single-line Bodoni label had28px of client height but30px of
glyph scroll height. The existing complete-label assertion caught that
regression. Leading is now1.5; the assertion is not weakened. An initial
tracking preview also rejected the new workstream's space-separated status;
using the repository's existing `IN_PROGRESS` spelling corrected the input,
without broadening the synchronizer.

The native journal validator refused the host clock's seven fractional
digits. A fresh actual Python checkpoint at supported microsecond precision
replaces that input; the validator is unchanged and no request time is invented.

One private contact sheet of eight actual local states was inspected:
masthead, dark Collection/preview/Combine/rating/tools, light Collection and
phone Collection. It precedes the final wide-label leading correction and
is not an all-state or owner appearance review. The selected rating in that
capture is an unsaved disposable fixture, not an owner preference. Captures,
private context, exports and raw reference images are excluded from publication.

The final required build,32 unit cases and all54 local Edge browser cases
pass together, including the unchanged complete-label assertion, expanded
solid dialog fallback checks, all existing private workflows and160 preview
decodes. Workstream20/issue19 Open/Project22 In Progress is independently
verified at18:11 IST. Exact-source publication remains pending at this
local checkpoint. The pre-existing320x568 empty-Saved limitation recorded
in the initial material receipt remains explicit; no unrelated repair,
physical-device/Safari qualification or renewed PDF review is claimed.

## Exact-source public qualification

Source `fa135445c9bd50eb1d259ac58f799e11df09dc96` subsequently passed
hosted run `50056090046`, including Chromium verification and Pages deployment.
All54 independent public Edge cases then passed together in4.3minutes.
That live run includes content-sized dialogs, both-theme material and solid
fallbacks, Collection columns/full labels, private ratings/recovery/exports,
keyboard paths and all160 preview decodes. It does not replace the bounded
private visual inspection described above or establish owner approval.

The actual successful Linux Pages archive contains300files, SHA256
`8bd5a4769f746950380d15d7234be9ef7b8ab049eb6f8650724ee5552ab24efc`.
Eight selected public resources match that artifact: index, compiled CSS/JS,
provenance, combination/source manifests and two representative previews.
This is not a fresh all-resource or all-image visual audit.

| Actual Linux resource | Bytes | SHA256 |
| --- | ---: | --- |
| `assets/index-BDmFC-1C.css` | 95215 | `63705fe089a76e11f75bd1e9a13cc2ff3bb70b03d8fbf029c38e978e682fc189` |
| `assets/index-DT0a3PRY.js` | 127059 | `09fd6a982e7a0967e0f4d38f6b9dd894432d8a7244986bb0fbf7a2a876eb5191` |

Observed public checkpoint:2026-12-17T18:26:37.240385+05:30. Raw captures,
private exports/context and local proof files remain excluded from deployment.

Workstream20/issue19 is subsequently Closed with Project22 Done.
Independent GraphQL readback at18:29:50.465092+05:30 verifies all19 finite
issues Closed/Done, with hasNextPage:false. The perpetual ledger and index
remain separate from feature issues; technical delivery is not owner approval.

## Calm gradient wallpaper

On 18 December the owner asks for a nice gradient wallpaper that makes the
frosted interface stand out without being too noisy. The existing ambient
layer already owns the correct boundary, so only its theme colours and paint
change: three broad radial colour fields sit over a diagonal linear wash.
Light mode blends sage, lavender and warm stone; dark mode uses deeper
teal, plum and bronze. Large, fading fields supply colour variation without
grain, fine texture, repeating motifs or moving blobs.

The wallpaper is static CSS on the fixed, pointer-transparent
`.issue-shell::before`, behind the interface. It needs no new image file,
wallpaper request, dependency, JavaScript, preference or control. Existing
64%/68% tints, backdrop filters, glint and opaque foreground ink stay intact.
This changes what the glass transmits, not the clothing photographs or their
colours. The separately restored blurred butler entrance remains unchanged.

Reduced transparency and forced colors still remove the decorative ambient
layer and use the existing solid alternatives. Reduced motion remains
independent; the new wallpaper has no animation to disable. The existing
contrast/optical-probe cases are retained, not replaced with assertions about
colour tokens alone.

One new desktop/phone, both-theme browser scenario checks the diagonal and
radial backdrop, distinct theme paint, no image/repeating texture or motion,
pointer pass-through and unchanged unfiltered outfit. The forced-colors case
also checks wallpaper removal. These sources are authored, not run under the
continuing application/browser/release/PDF qualification pause. Source
inspection cannot establish perceived quietness, visual acceptance or an
observed deployment.
