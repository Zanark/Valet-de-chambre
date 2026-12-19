# Two outfits, one comparison

The owner's 19 December 2026,08:03:10.039+05:30 request adds **Compare**
directly between **The look** and **Styles**. All outfits remains available
after Styles. This is a separate, read-only comparison workspace, not a second
way to change the current outfit.

## What each side owns

Each native selector exposes all 205 existing styled recipes, grouped into full
sleeves, half sleeves and layered outfits. The left starts with the current
supported recipe; the right starts with a different pictured garment set.
Changing one selector replaces only that side's result. Swap reverses the two
choices; selecting the same recipe on both sides shows an explicit notice.
Choices survive tab changes in the current page, not a reload.

The default display uses the exact existing clean model editorial when present.
Otherwise it explicitly shows a photographic garment board. Choosing
**Garment boards** gives both sides the same product-based presentation and
includes browser-private garment-photo overrides. A private garment photograph
does not change an already generated model editorial.

Boards retain ordered inner/outer/trouser pieces and hem instructions. They do
not simulate worn drape. The 57 existing editorials remain fictional adult
approximations;148 missing model-photo targets remain missing, and 63 recipes
still have no legacy model/save/score identity. Comparing them neither borrows
another outfit's picture nor migrates the private schema.

## Bounded rendering and failures

`OutfitComparison` is constructed only on first opening Compare. It reuses the
cached board recipes, shared photographic board renderer and shared immutable
editorial routing. It mounts two results, not 205 preview pictures. No new
generation, raster, dependency, storage key or score is introduced.

Both equal-width columns stay left/right on narrow screens. The comparison
workspace scrolls when necessary; native selectors and Swap remain keyboard
accessible. Existing light/dark, reduced-transparency and forced-colour
policies apply. A failed model image displays an error and suggests the explicit
board display; it is not silently replaced by another outfit.

## Qualification

The initial comparison candidate builds and passes 77 domain cases. All four focused
comparison cases pass: navigation/independent identity/no persistence,
unsupported layers/private photos, visible image failure/board recovery and
side-by-side keyboard/decode bounds at1440x900,320x568 and844x390 in both themes.

Preserve the first command's Windows-path regex mistake and the first focused
2/4 result. One test confused the workspace's `data-panel` with the actual tab
button; another intercepted an obsolete editorial URL. Explicit button
selection and actual editorial-resource interception corrected the fixtures
without weakening the failure assertion. Two complete production attempts
each pass138/139: the remaining case closes before browser-context creation,
with cause unproven. That unchanged case and its preceding-download pair
pass separately. No unrelated runtime/test change or relaxed assertion is
presented as a fix.

All139 distinct production cases then pass in two sequential fresh-browser
shards,74 and65 cases, one worker and zero retries/skips/flakes. Structured
reports verify the disjoint case IDs and all four comparison cases; this is
not described as one green unsharded invocation.

At08:38:52.783727+05:30 an assets-first atomic entry switch keeps the existing
localhost process and all668 older non-entry files, verifies650 candidate
files and six HTTP identities. Six cases pass against actual localhost in
23.4 seconds, including all205 boards/15 reused rasters and texture decoding.
Public delivery remains pending at this source checkpoint; workstream63
records it only after observation.
Application sourcef4e6fff33ac05799b7c18ae92ee383fa6feecb57 is pushed.
Hosted50436087413 first passes138/139, including all comparison cases; an
existing Tools-view wallpaper sample differs by4 against its unchanged3-unit
limit. That exact check passes three unchanged local repeats. The hosted
failed job is rerun at the same source, not labelled a code fix or given a
wider tolerance. That second hosted attempt passes the pixel check but again
passes138/139 overall: the unchanged light-theme palette trace observes
two frames outside its one-channel tolerance. Neither attempt deploys.

The palette copies had provisional clock alignment but lacked the drift
copies' post-readiness rejoin. A new controlled pending-ready regression
injects a50ms local offset after native readiness. It fails the old actual
localhost build and passes the corrected candidate with the same2ms clock
limit. Ready-generation/current-source/current-copy/connected-field guards
prevent stale callbacks reviving discarded copies; unexpected failures are
logged. This demonstrates the clock defect, not conclusive causality for
both hosted observations. No idle animation loop or wider pixel/colour
tolerance is added.

The corrected build and nine affected production cases pass40.5 seconds,
including the unchanged corner-pixel case, both180-frame palette traces,
pending drift and all four comparison cases. All140 distinct production cases
then pass in75/65 sequential fresh-browser shards, with zero retries/skips/
flakes. The09:18:35.339609+05:30 assets-first local switch preserves process31620
and all670 older non-entry files, verifying650 candidate files and six HTTP
identities. Eleven actual-local cases pass44.9 seconds. Current entry SHA256:
`608b8324b885c6c3c92b6b38ca8cb73824084520b80ed5d3fc0c9deab7958fca`;
JS `index-CU_qf1co.js`, unchanged CSS `index-CSkFvs12.css`.
Actual corrected hosted/public delivery remains pending at this checkpoint.

## Public release

Correction application `6a9701fe758b7433d87a75873e5a23bd3b6f8f95` subsequently
passes build77 domains/full140 hosted Chromium cases and Pages
[50439957709](https://github.com/Zanark/Valet-de-chambre/actions/runs/50439957709);
hosted browser duration10.9 minutes. Eleven independent actual-public HTTPS
Edge cases pass50.9 seconds, including all four comparison cases, all205
boards/15 reused rasters, private photos, both palette traces, pending clocks,
textures and unchanged corner pixels. This is not a full140-case public run.

Canonical public HTML matches after CR normalization; JS/CSS match the qualified
candidate exactly. Public entry SHA256:
`c77639788608f0a045da923af0a4c5ce577307fefb11aa30f6fa9a9eb29cce36`.
The bounded three-resource readback is not a whole hosted-artifact audit.
Both failed attempts atf4e6fff remain in the history above.
No new human image inspection or owner acceptance is claimed. Frozen
book/journal editions and the paused showcase README remain unchanged.

## A complete photograph, not a cropped grid track

The owner's19 December17:22:37.978+05:30 correction rejects the huge,
close-cropped Compare pictures. This also exposes a gap in the later general
formatting census: an image can decode, use `object-fit:contain` and avoid
document overflow while its own frame is clipped internally.

At2457x1200, actual localhost has a660px-high `.compare-art`, but its grid
item and image are1464.66px high. The1098.5px-wide portrait contributes its
intrinsic minimum to an automatically sized grid track. The clipping parent
then hides most of the photograph. `contain` fits the source into the wrong
large image box; it does not fit that box into its ancestor.

The owning CSS now gives each editorial a3:4 frame, no wider than its side,
36% of viewport height or450px. Its height follows that ratio: at most48% of
viewport height and600px. Only the image inside that allocated frame is
absolutely positioned and contained. Garment-board pieces remain in ordinary
flow. Both sides retain equal columns and a gutter; the centred workspace
stops growing at1200px instead of stretching two cards across an ultrawide
screen. Native scrolling, complete source content, independent selectors,
Swap, board/private-photo display and explicit failures remain.

The new regression decodes both actual editorials and checks each frame and
image rectangle against its clipping ancestor, portrait ratio, bounded scale,
separation and common vertical alignment. Its seven sizes include the owner's
ultrawide case plus desktop, tablet, phone and short landscape, in both themes.
It fails the actual old build on the inner-frame bottom, then passes the
candidate. The first combined run passes the four existing Compare cases but
exhausts the new fourteen-state case's30-second total budget during real theme
transitions. Its90-second matrix budget leaves all assertion limits intact;
the case passes in35.345 seconds. Build and85 domains pass. All156 exact
listed browser identities then pass together against the compiled candidate
in774.143 seconds, one worker and zero retries/skips/flakes. The unchanged
833-visit general census also passes; the new assertion supplies the previously
missing inner-image contract rather than borrowing that census as proof.

At17:45:07.818545+05:30, all650 files are verified before an assets-first atomic
local entry switch, preserving684 older resources and owner process31620.
Five actual-local Compare workflows pass51.380 seconds, including the complete
seven-size/two-theme framing matrix. Entry `0821a278...`, unchanged JS content
`60517163...` and corrected CSS `5b4c789c...` match both local hostnames.
Actual hosted/public delivery remains pending at this source checkpoint.
Workstream70 records those outcomes only after observed.
No new raster, source-photo edit, generation credit or owner appearance
acceptance is implied.

### Public correction release

Application `0dace69ad7d0363b87af36b1d95f907c8d1bbb75` completes exact Pages
run `50486432478`:85 domain cases and all156 hosted Chromium cases pass in
18.8 minutes, followed by successful deployment. Five actual-public HTTPS
Compare cases pass53.874 seconds and independently match the same five
qualified identities as actual localhost; zero retries, skips or flakes.
This includes complete framing across seven sizes/both themes, independent
choices/Swap/no persistence, private-photo boards, failure recovery and narrow
keyboard access. It is not a full156-case public run or new human image review.

Canonical public entry `058fc32a...` matches the candidate after CR
normalization; unchanged JS content `60517163...` and corrected CSS
`5b4c789c...` match exactly. This is a bounded three-resource readback, not a
whole hosted-artifact audit. The owned preview is stopped and its650-file
duplicate removed after full protected-copy equality/no-reparse checks,
reclaiming140,353,706 bytes. Protected process31620 and the owner's browser
remain untouched. Workstream70 is complete after these actual outcomes;
frozen book/journal editions, paused showcase and owner acceptance stay separate.
