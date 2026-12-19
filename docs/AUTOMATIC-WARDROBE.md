# Only clothes and outfit ratings

The owner's19 December2026,12:29:41.103+05:30 correction replaces the
manual practical-tools workflow: ongoing inputs are **new owned clothes and
outfit ratings only**. Improving the diary's layout did not make maintaining
a diary useful. There is no wear confirmation, laundry upkeep, weather
questionnaire, trip budget, inspiration brief or proposed-purchase form.

## What the tools do

**20 December addition:** **Unrated outfits** lists all155 garment combinations
once, including board-only layers, and accepts one personal rating for both
hem variants. Legacy exact ratings are preserved; the new combination rating
takes priority on supported automatic suggestions. Artwork availability is
not rating status. [Read the grouping/recovery contract](UNRATED-COMBINATIONS.md).
The earlier exact-hem heuristic described below remains the fallback where
no combination rating has been explicitly saved.

**For you** immediately ranks supported owned combinations. Explicit5-star
looks precede4, then3, then unrated discoveries. With no ratings, the existing
authored styling rank provides a starting edit. **Your taste** keeps low-rated
looks editable rather than hiding the only way to reconsider a dislike.

**Your rotation** generates seven suggested days without creating diary
entries or calendar plans. A diversified deck of eligible combinations
advances by local calendar day. With unchanged inventory/ratings, tomorrow's
first suggestion is today's second, rather than resetting to the same first
outfit every morning. A small pool repeats visibly. This rotates suggestions;
it never establishes actual wear, cleanliness or a need to wash anything.

**Small wardrobe** starts with the highest-ranked eligible look and greedily
adds an owned piece only when it increases covered garment combinations,
stopping at four pieces or no improvement. Counts distinguish garment sets
from styling options such as hems. This is a bounded mix-and-match heuristic,
not an optimal-trip proof, forecast or wear-budget calculation.

**Wardrobe insights** shows actual inventory,155 garment combinations and
their rated/unrated counts, including board-only layers, not shopping
requirements. The existing
**Colour guide** retains its researched contextual advice. **Outfit board**
shows the complete current composition, including inner/outer layers, without
requiring a name, positioning task or extra save.

All boards reuse existing garment-only raster assets and local photo
overrides. They are arrangements, not try-ons. Additional board-only layer
recipes remain available in All outfits; this change does not invent rating
keys, saved identities or scores for those unsupported compositions.

## Preference is not a new fashion score

`wardrobe-insights.ts` groups supported owned identities by ordered garment
IDs and hem. Exact stored ratings remain separate. If legacy aliases depict
the same physical composition, the lowest stored rating conservatively
controls eligibility; it does not overwrite the originals. Distinct hems
remain distinct. Historical references never become inventory through a
positive rating.

Personal1-2 stars excludes automatic suggestions. Shared-piece evidence
orders unrated discoveries only tentatively: pairwise Jaccard overlap weights
centred ratings, and `n/(n+3)` shrinks the weighted mean when evidence is
sparse. `n` counts related rated compositions, not wears or unique people.
This is a local heuristic, not a calibrated prediction of stars, attractiveness,
body shape or skin undertone. A disliked outfit never bans its garments or
colours from other pairings.

Personal ratings, authored0-100 fashion assessments and internal0-12
editorial ranks remain different quantities. Main stylist recommendations use
personal ordering without rewriting those authored numbers. Today's Pick
retains its real-editorial pool and three-day issued-suggestion freshness;
higher personal ratings lead only within the equally fresh/oldest pool.
An issued suggestion is not a wear record.

## Retire the chores, not the data

`LifeState` remains version1. Legacy diary, boards, laundry, pairing blocks,
skips, plans, capsule snapshots, reference/candidate photos and ratings survive
backup and restoration. They no longer guide active automatic recommendations.
Legacy domain helpers/tests remain for compatibility, not exposed chores.

Only optional garment-photo replacement and explicit backup/restore forms
remain. Neither is required to receive suggestions. New inventory still uses
the existing source-controlled wardrobe-update workflow; replacing a photo
does not create ownership. Restoring a backup is an explicit replacement,
never a silent migration. Unreadable/conflicting ratings pause personalised
suggestions; quota failures remain visibly visit-only. Original validation,
decoded-photo checks and transactional revision protection stay in place.

## Qualification and boundaries

Build and85 domain cases pass. The first changed-path Edge run passes38/39:
the320px insights statistics grid overflows704px into a240px workspace.
Bound its minimum tracks and inline size; keep the strict overflow assertion
and extend both-theme geometry checks. A subsequent in-progress full run is
superseded deliberately when review finds that merely changing rotation dates
would repeat the first outfit daily. Add the stable advancing-deck regression
before fresh complete qualification. Preserve all earlier reports.

The first full shard passes54/56,201s, then stops. New Tools boards omitted
the `.garment-product` marker required by the shared viewport-wallpaper
controller: reconnect generated owned frames inside Tools, without marking
local photo overrides or changing every shared board. Keep the existing
pixel/corner/cloth/label assertions. The other case still selects retired
`#board-top`; move its translucent-field check to the actual optional
garment-photo control, revealing that disclosure before checking the material.
This is a genuine integration repair plus a deliberately retired UI fixture,
not two weakened tests. Rebuild before restarting all145 browser identities.

On the rebuilt bytes, all56 first-shard cases pass, including the preserved
material checks. The next group passes60/61: Compare's photo-override case
still expects the former generic "Changes kept" message instead of the
specific "Garment photo kept in this browser." success. Correct only that
postcondition, retaining the exact layered/private-photo/revisit assertions.
Application bytes stay unchanged; retain the failed report and resume the
remaining shards against the same candidate.

All145 identities then pass56/61/28, but that candidate is deliberately
superseded before promotion. Review finds Today's Pick reading only the
displayed alias's exact rating when choosing among equally fresh looks.
A5-star legacy alias can consequently lose to a different4-star outfit.
The first diagnostic incorrectly requires the legacy `layered` boolean on
the current explicit-colour representation; that fixture error is not proof.
The corrected real-key case reproduces the ranking bug. Use the same
canonical conservative rating as Tools for eligibility and preference;
verify both a5-star alias win and a conflicting3-star alias losing to4.
Exact stored ratings and artwork identities are not rewritten. All85 domains
pass with this extended regression; rebuild and renew all145 browser identities
rather than promoting the superseded green candidate.

Renewed qualification stops60/61 in its second shard when Edge closes
before the final case can create a context. The application is never reached
in that case; the cause remains unproven, not attributed to the alias fix.
The failed receipt stays intact.

A separate keyboard regression reaches the app: disliking the current
Pairings result removes its rating button, so dialog return loses focus.
Merely making `#recommendation` tabbable does not fix a `display:contents`
wrapper. Return to the rendered `#stylist-pages` workspace when that origin
has disappeared; Tools retains its own native `.tool-content` destination.
The controlled old-build case fails, the first non-rendered fallback also
fails, and the actual rendered-workspace correction passes5.6s. Final85
domains/build pass. Requalify all145 identities in five shorter sequential
file groups, retaining one worker, zero retries and every original assertion;
shorter process lifetimes bound local work, not prove a cause for Edge's exit.

The focus repair also needs a narrower Tab-order invariant: assign `tabindex=-1`
only to the fallback container, never to a surviving native rating button.
The strengthened browser case checks both the retained button's native Tab
order and focus after its Pairings origin disappears. It passes independently.
The first locally qualified build and85 domain cases pass; all145 distinct production browser
identities then pass in five sequential groups of41/24/16/36/28, one worker
and no retries, skips or flakes. This qualifies entry SHA256
`11ed9ef93e20be178a2e205c4ac3fb2148fd0e2fc57332ad8f824a94e746d681`,
not either superseded green build.

At13:49:27.040154+05:30 the650-file candidate is promoted to protected
localhost without restarting its verified owner process. Existing immutable
resources remain available and both local hostnames serve the new entry and
bundles. All43 affected actual-local cases pass in bounded groups of20 and23,
covering Tools/layout, personal ratings, backup/export, Today's Pick and
Compare.

The first actual hosted run50465012720 stops144/145 in16.3m and does not
deploy. Its paging test finds More looks present but no longer focused.
`WardrobeTools.run` disables buttons before `render` records the active
control; a browser may blur a focused button as soon as it is disabled.
Force that blur in the isolated browser and the unchanged candidate reproduces
the exact failure. Capture the origin before disabling; offer it to the final
render only if focus remains on the body, not after a deliberate move outside
Tools. The strengthened case retains the original load/scroll/paging checks
and checks external focus too. The correction passes4.18s;85 domains and
the rebuild pass. Renew every production identity before another protected
promotion or application publication. Earlier green/local receipts and the
failed hosted logs remain historical, not proof of the corrected bytes.

The corrected build again passes85 domains and all145 exact production
identities41/24/16/36/28 with no retries, skips or flakes. Entry SHA256
`9db6cd469fe17a92f74bf63626f9307b478a900c554528c98d85f5cb8acd59c3`
is promoted at14:24:31.366193+05:30, preserving the verified owner process
and679 older non-entry files. Both local hostname identities match;43
affected actual-local cases pass again20/23.

Corrected application `14b55de045ef01f48a8e2da8ff029e45c8c4cb86` is
public through successful Pages
[50468111114](https://github.com/Zanark/Valet-de-chambre/actions/runs/50468111114).
Exact hosted logs verify85 domain/full145 Chromium cases,10.5 minutes for
browsers. All43 affected actual-public HTTPS Edge cases pass20/23, covering
Tools/layout, personal ratings, backup/export, Today's Pick and Compare.
Canonical public HTML matches after CR normalization; both compiled bundles
match exactly. This is a three-resource identity check and bounded public
acceptance, not a whole hosted-artifact audit or full public browser suite.

The owned4181 preview is stopped. Its650-file duplicate candidate is removed
only after every file matches the protected serving copy and no reparse point
is present, reclaiming140,346,447 bytes. Evidence and old protected resources
remain; the owner's5173 process is not restarted.
No new generation,
human image inspection, owner acceptance, frozen-book/journal renewal,
paused-showcase work or separate cargo/pose repair is claimed.
