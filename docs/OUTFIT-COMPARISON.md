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

The final candidate builds and passes 77 domain cases. All four focused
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
No new human image inspection or owner acceptance is claimed. Frozen
book/journal editions and the paused showcase README remain unchanged.
