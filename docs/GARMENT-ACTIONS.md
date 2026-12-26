# Reviewed garment onboarding through GitHub Actions

## Public-only delivery and independent test-only Actions

The owner's25 December instruction is **public-only delivery**, with hosted
garment onboarding and tests. No owner's-PC localhost service or personal
browser is started by these dispatch paths. Hosted Playwright still runs a private,
disposable server against its immutable build, using CI Chromium, zero retries
and the existing browser deadlines.

Three workflows complement, rather than replace, Website updates and the
original Add clothing pipeline:

- **Test clothing only - immutable scoped tests** (`test-garments.yml`):
  manually dispatch `garments` (required explicit comma-separated installed
  stable IDs) and optional `source_sha` (full lowercase40-character SHA;
  empty means the dispatch commit). The workflow definition must run on trusted
  `main`, and selected source must already be in that main history and contain
  the qualification infrastructure. It has only `contents: read`, no Pages
  steps, write permissions, production secrets, source push or deployment.
  A missing exact-ID browser test is a failure, not an inventory-tag substitute.
- **Shared immutable garment qualification** (`garment-test-job.yml`):
  reusable test job for both new dispatches. It verifies source ancestry before
  executing selected code, then runs the existing
  `check-garment-onboarding.mjs` orchestrator **once** through npm. Build and
  domain tests run once, followed by separate environment, exact garment and
  inventory, and fresh-process automatic-tools browser stages.
- **Qualify reviewed wardrobe additions - optional Pages**
  (`qualify-reviewed-additions.yml`): manually dispatch required `garments`,
  exact `source_sha` and `review_manifest`, with `publish=false` by default.
  This is deliberate support for **already preauthored and installed** additions,
  not enum relabelling or remote/private asset preparation. With explicit
  `publish=true`, only the current unchanged trusted-main dispatch commit can
  be deployed. It creates no source commit and pushes nothing.

The new closed adapters are the three exact bottoms
`deep-black-straight-jeans`, `sand-cargo-joggers`,
`deep-black-carpenter-jeans`; the two exact shirts
`black-white-checked-collared-shirt`,
`washed-blue-snap-collared-shirt`; and the five exact Graphic Tees
`berserk-red-graphic-tee`, `chainsaw-white-graphic-tee`,
`berserk-monochrome-graphic-tee`, `green-red-lineart-graphic-tee`,
`van-gogh-skull-graphic-tee`. Their allowed data modules are fixed in
`scripts/reviewed-wardrobe-additions.mjs`; arbitrary new bottoms, shirts or
prints remain unsupported until deliberately implemented.

### Preauthored review packet and frozen publication

First commit/promote the actual public-safe modules, integration, product
editions, manifests and focused browser cases. No Actions preparation command
reads private photographs or runs the local garment-authoring Python scripts.
Describe the selected source without running a local browser:

```powershell
$env:GARMENTS = 'deep-black-straight-jeans,sand-cargo-joggers,deep-black-carpenter-jeans,black-white-checked-collared-shirt,washed-blue-snap-collared-shirt'
node scripts\reviewed-wardrobe-additions.mjs describe
```

The default `.local\reviewed-additions-draft.json` is explicitly unreviewed:
session, ownership and actual review fields are null and cannot qualify.
The draft captures the complete committed application/test/workflow/public-asset
Git blob map, exact authored composition maps from the closed installed modules
(including other installed endpoints' shared keys), garment descriptors and
all product edition paths/SHA-256 hashes. Git blob identities avoid treating
Windows CRLF checkout conversion as a source change; staged, unstaged and
untracked application inputs block the snapshot until its source is committed.
Current sources can register separate native full-button photographic bases by
shirt and hem. The reviewed snapshot checks the committed photo and bottom
mask hashes before recording both hems as ready; incomplete registration is
reported explicitly. Graphic Tee previews use registered print-preserving
templates on sources that contain them. Historical packets retain the state
they actually reviewed.

After real native-product review, fill the actual preparing session UUID,
each garment's `ownership.<id>.confirmed=true` and explicit `evidence`,
reviewer/date/findings and retain
the exact measured `outputSha256`. Commit that public-safe completed packet at
`docs\releases\reviewed-additions\<batch>.json`. This docs-only packet follows
the existing Website workflow's ignored documentation routes, so committing it
alone does not start a duplicate Website build or the original Add clothing
pipeline. Adding the packet does not change
the application hash map; changing a module, test, workflow or public product
requires a new snapshot and review. Assessment maps require every exact key,
five bounded rubric components and a separate readable recommendation.
Conflicting shared endpoint assessments fail. Source-bound domain tests remain
the independent recipe-completeness checks; a packet is not proof of unseen
visual review, human approval, ownership, fit or personal rating.

The shared job verifies the packet before qualification and matches every
selected product's built bytes afterwards. It records source SHA/tree,
selected IDs, review-manifest SHA and the complete distribution hashes while
`dist` exists. The optional publisher downloads those exact artifacts and
verifies every file and the selected reviewed products **without rebuilding**.
Remote main is checked at admission, before uploading the Pages artifact and
immediately before deployment. Any drift blocks publication and requires
qualification against the new source. Publishing runs use the shared
`wardrobe-pages` concurrency group. Manual `publish=false` runs use their own
run-ID groups so they neither wait behind nor replace a pending publisher.
An older exact review packet can only qualify its unchanged source with
`publish=false`; it is not review evidence for newer committed inputs.

### Dispatch and deferred checks

Use the development manual's verified Zanark credential runner for authorized
GitHub commands. These are planned commands, not evidence that a run exists:

```powershell
gh workflow run test-garments.yml --ref main -f garments="<explicit comma-separated stable IDs>" -f source_sha="<full40 SHA>"
gh workflow run qualify-reviewed-additions.yml --ref main -f garments="<closed reviewed IDs>" -f source_sha="<full40 current main SHA>" -f review_manifest="docs/releases/reviewed-additions/<batch>.json" -f publish=false
# Only with explicit publication authority:
gh workflow run qualify-reviewed-additions.yml --ref main -f garments="<closed reviewed IDs>" -f source_sha="<full40 current main SHA>" -f review_manifest="docs/releases/reviewed-additions/<batch>.json" -f publish=true
```

Continue queued work after recording the started run; do not watch/poll each
run or advance main under an in-flight publisher. At a later work boundary,
inspect the exact run with `gh run view <run-id> --json status,conclusion,url,jobs`;
retain failures, fix source/review scope, then retrigger deliberately. Do not
claim a successful test, deployment or public readback from dispatch alone.
Tests retain stage timings, JSON reports and failure artifacts for seven days;
an unsuccessful stage prevents every later publication stage.

Focused infrastructure checks:

```powershell
node --test tests\qualification-action.test.mjs tests\reviewed-wardrobe-additions.test.mjs
```

The hosted qualification command is
`npm exec --no --package=typescript -- node scripts/qualification-action.mjs run`.
Naming the already installed TypeScript package gives npm's execution
environment without resolving/downloading an unrelated `node` npm package.
It reuses existing dependencies and the original onboarding guard; it does not
change test deadlines, retry policy, assessment/image/rating gates or the
existing source-bound rollback verifier.

## Batch preparation, one publication

The owner's later24 December correction replaces the per-garment queue for the
remaining reviewed additions. Dispatch one explicit comma-separated selection,
for example `light-brown-slub-mandarin-shirt,deep-black-collared-popover-shirt,blue-ivory-checked-shacket,olive-black-checked-shacket`.
The existing Windows matrix prepares up to four packages concurrently; all
selected packages then share one integration, build/domain/browser qualification,
frozen source publication and Pages deployment. Do not start several publishers
against the same planned main, or restart an already-running garment request.

The mixed batch is deliberately limited to independently qualified Mandarin,
Colored Shirts and shacket constructions. Every manifest is revalidated against
the combined owned inventory, and its complete recipe objects must remain
identical to its independently reviewed scope. This is not permission to omit
cross-garment combinations: mixed new long/short sleeves and new bottom
dependencies still require deliberate complete support. All actual reviewed
hashes, exact garment browser cases, stale-main and publication gates remain.
An incomplete or refused-image packet is not admitted simply to fill a batch.
Earlier separate-request instructions below describe their original boundary,
not the owner's later batch correction.

The olive/black checked shacket has a narrower, explicit owner correction:
keep only its ten available looks. Those are the closed, tucked shirt and
all nine open-inner combinations, including Konoha Leaf, with `black-cargos`
only. The absent closed-untucked photograph is excluded, not retried, replaced
or silently represented by an open shirt. One physical inventory entry still
supports two roles. Both-hem support for other constructions is unchanged.
The reduced packet reproduces all three product editions and ten previews
byte-for-byte against the original worker's recorded visual review; its
ten-row metadata receives a newly measured hash. That equality is attributed
review evidence, not new human acceptance or pose-uniqueness verification.

Keep the restricted olive and blue/ivory families out of generic Autumn
selectors and cross-products. Original Konoha assessments remain an exact
84-key historical scope; the two checked families own their additional
assessments. Full Website releases reproduce registered blue/ivory golden
previews once in the build job and distribute them to all eight browser
shards. They do not skip the installed garment's exhaustive canvas checks or
regenerate the production artifact in each shard.

The later isolated light-brown ivory-slub Mandarin request deliberately extends
the closed construction registry with `short-slub-popover` and `texture: slub`;
this is not generic permission for arbitrary shirts. Its fixed photographic
top preserves white yarns, the very short upper-chest closure and chest pocket.
Only selected trousers are recoloured. See the [construction contract](MANDARIN-CONTRACT.md).
The fifteen installed partners include blue-grey carpenter jeans. The parent
must promote reviewed support before dispatch. The owner's later batch
correction above supersedes its original separate-run instruction; a private
prepared package is not an Action dispatch or a successful publication.

This is the owner's **separate onboarding experiment**, routed by
`.github\skills\onboard-garment-action\SKILL.md`. It does not replace or alter
`add-wardrobe-garment`. Instructions/library publication is not website
qualification, a successful hosted run, or Pages verification. The first hosted
run qualified and published source but failed before deployment on2026-12-21.
That is first-attempt history; current delivery and subsequent recovery are
recorded separately in the [repository delivery evidence](releases/actions-deep-black-oversized-tee.json).

## Implemented contract

The separate owner-authorized **Colored Shirts** construction is documented in
[its closed contract](COLORED-SHIRTS.md): only
`deep-black-collared-popover-shirt`, folded spread collar, three-button short
placket with pointed reinforcement below its single wearer-left pocket.
Two actual hem photographs retain that black shirt unchanged, using only
bottom masks. Actual e2 source includes the blue-grey carpenter pair: nine
owned denim/carpenter partners yield18 exact hem keys. No joggers, including
Pleated Joggers, no full-button/Mandarin substitute, layers or invented trousers.
Its public-safe request is separate from pending Mandarin/shacket requests.
Local packaging is not an executed Action or deployment.

Read the current implementation before execution:

- `scripts\onboard-garment.mjs`: complete installed inventory,
  exact recipes, strict manifest/request/batch validation, integration,
  npm-environment qualification and frozen-source publisher.
- `scripts\read-owned-inventory.mjs`: evaluate the trusted local TypeScript/JSON
  wardrobe data graph, including authored imported spreads. Request files are
  never evaluated. Dependencies must stay under `src`; external imports are
  rejected. Cached records are cloned and refreshed when any loaded dependency
  changes.
- `scripts\prepare-garment-package.py`: three product derivatives, registered
  photographic masked recolouring, complete review material and hash binding.
- `scripts\check-garment-onboarding.mjs`: one build/domain pass, scoped
  environment/garment desktop+phone/isolated tools browser checks.
- `.github\workflows\onboard-garment.yml`: trusted-main plan, parallel Windows
  prepare, single validate/freeze, source publisher and direct Pages deployment.

Explicitly owned, known `category: top` constructions are supported:
`long-sleeve`/`short-sleeve`, optional `waffle`/`vertical-rib` texture and
`crew`/`henley` neckline (no short-sleeve henley), within the validator's known
palette. Matching enum values do not make arbitrary new geometry or cut
faithfully represented. New bottoms, jackets or other unsupported construction
need separate implementation authority, not relabelling.

Inventory completeness does not expand construction admission. In particular,
the closed cosplay tops and restricted Konoha top are not ordinary Actions
shirt-layer partners. Historical request manifests and their qualified recipes
remain unchanged. The complete reader fixes previously omitted authored garments
(including carpenter jeans and sweatshirts); a new construction still needs
deliberate recipes, photographic support and validation before publication.

Two later owner-authorized constructions now have deliberate shared support.
The exact pending `blue-grey-carpenter-jeans` descriptor is governed by
`src/carpenter-jeans-contract.json`:115 keys cover both half-sleeve hems,
ordered crew/skater aliases and five untucked sweatshirts. Existing carpenter
jeans also gain those sweatshirts without changing their original220 keys.
The reviewed product is muted slate with relaxed/baggy straight legs; reused
photographs retain their explicitly disclosed pocket/volume limitations.

`src/mandarin-style.json` closes three prescribed shirt descriptors: brown
and black full button-through shirts, olive a short-placket popover. These are construction
facts, not premature inventory. Each shirt uses only installed plain jeans,
true cargo denim, carpenter jeans or pleated joggers, always standalone
untucked with canonical `topId--bottomId` keys. No cargo joggers, tucks or
layers are admitted. Separate actual button-through/popover photographs and
source-specific masks are required; crew/Henley aliases are not substitutes.
The owner requires **three separate requests and runs**, despite shared runtime
and popover bases. Their private15-partner packets are prospective until the
separate blue-grey carpenter Action actually installs that partner. See
[the carpenter contract](CARPENTER-CONTRACT.md) and
[the Mandarin contract](MANDARIN-CONTRACT.md). Local support/review is not a
claim that any of these Actions has run or deployed.

The separately implemented navy shacket is a narrow outerwear exception:
`navy-corduroy-shacket`, `#161827`, `model: shacket`, `texture: corduroy`,
`neckline: spread`. Shared `src/shacket-style.json` fixes eight smooth crew
inners and five owned denim/cargo bottoms. Forty open/untucked outer
arrangements retain a tucked inner and actual `outerId`; no skater colour
alias or second hem is created. The two shacket photo bases preserve the
navy corduroy unmasked, so another colour or cut is deliberately rejected
until its own photographic support is qualified.
[Styling evidence and limits](SHACKET-STYLING.md) explain the scope.

**Never promise an arbitrary mixed long+short batch.** The planner/integrator
rejects new long- and short-sleeve additions together. Complete one run, update
inventory, then derive and review the second run's cross-layer combinations
against it. Same-construction pending additions may share a run. Rehearsal
`verify-existing` must match an existing garment exactly and cannot mix with
`add` or publish.

## Public request and exact authored coverage

The separately qualified Hoodie Fever exception is a **closed dependency batch**.
`src/hoodie-style.json` names four exact oversized hoodie IDs and four exact
cargo-jogger IDs. Fixed colour/family/construction checks reject aliases. A
request may read its explicitly confirmed pending partner facts without adding
them to inventory; integration requires every missing partner in the same
batch. Four partners per garment yield sixteen shared untucked pairs, not
thirty-two distinct outfits. Both endpoint manifests must agree byte-for-byte
on each shared assessment. No tucked/layered routes or straight-fit jeans are
added; other tops/new joggers remain outside this first style edit, not declared
universally incompatible. Products retain final2+1 cargo pockets and baggy
ankles; the owner chose a normal standing preview instead of breakdance.

Website updates and Add clothing are separately qualified workflows. Clothing
pushes, explicit publishing dispatches and recovery share `wardrobe-pages` with
Website deployment. Manual Clothing runs with `publish=false` use their own
run-ID groups.
Website releases now exclude `@local-visual-audit`: two native wallpaper
captures and one uniform-material styling check. Run `npm run test:visual`
locally; default `npm run test:e2e` still includes them. This is the owner's explicit priority change after run
50894212677 lacked sufficient closely spaced captured frames, not a claim that
the old optical failure passed.

For the Actions recovery, Website also excludes `@website-repair-limit`.
That tag covers only the five exhausted desktop sweatshirt qualification
cases listed in `TODO/167_ACTIONS_GREEN_RECOVERY.todo`; their phone cases
and other browser checks remain. The tests are still runnable locally.
They were not counted as passed, and the Website release receipt discloses
the exclusions.

Website's single-worker domain job runs independently of the release build.
The eight browser shards still test one exact build artifact, and deployment
requires the build, domain, browser and validation jobs. This separates heavy
domain tests from one another without adding retries or extending deadlines,
and still collects browser evidence if the domain runner fails.

Each `onboarding\requests\<id>` contains `manifest.json` and `product.png`.
Manifest v1 declares `mode`, full `garment`, explicit `ownership`, `publicSafe:
true`, actual preparing-session UUID, source `product` path/hash/provenance,
actual visual `review` and all exact `compositions`.

The product is a reviewed 600x800 RGBA garment-only raster with transparent
margins/corners and opaque fabric; generated references are labelled
approximations, not actual owned-garment photographs. No people, private
reference photographs/captures, secrets, URLs or arbitrary outside files enter
the request or Actions artifacts. Private originals stay ignored in `.local`.

Derive recipe keys from `recipes` in the entrypoint, not a manually assumed
count. Every exact ordered top/inner/outer/bottom/hem has:

- Separate recommendation: title, mood, reason, rank score0..100, recommended/
  held status, principle and focal point.
- Authored assessment: five integer components capped at30/20/20/15/15,
  specific note, version, reviewer, date and evidence. Follow the
  `fashion-scoring` skill; no browser AI or personal rating is generated.

The recorded 2026-12-21 real request `deep-black-oversized-tee` requires
**65 compositions**: five bottoms x (untucked + tucked + eleven long-sleeve
inners). Its size remains unknown; reused photographs approximate the owner's
oversized waffle cut. That count is inventory-specific, not a universal rule
or evidence that its hosted run succeeded.

## Draft then actual visual review

Even draft preparation invokes complete manifest validation. Bootstrap a new
draft with temporary syntactically valid all-zero output hashes and explicitly
unreviewed notes; those are not approval or a publishable request.

```powershell
python scripts\prepare-garment-package.py --id deep-black-oversized-tee --output .local\onboarding-draft\deep-black-oversized-tee --draft
```

Inspect actual `opaque.webp`, `transparent.webp`, `outlined.webp`, `review.png`
and the complete distinct photographic previews, opening native details when
needed. Verify colour, texture/neckline/hem/sleeves, alpha, smooth outline,
layer order and approximation limits; hashes or file counts alone are not
visual review. The preparation asserts unchanged unmasked RGBA. Save truthful
reviewer/date/findings and the four measured output hashes (`opaque`,
`transparent`, `outlined`, `templates`) into the manifest.

Then reproduce final bytes without `--draft`:

```powershell
python scripts\prepare-garment-package.py --id deep-black-oversized-tee --output .local\prepared\deep-black-oversized-tee
node scripts\onboard-garment.mjs plan --request deep-black-oversized-tee
```

This creates `prepared.json` with `status: reviewed`, the **final** manifest
hash, counts and output hashes. The earlier draft receipt is unreviewed and
stale after manifest edits. Never hand-edit its status or rewrite approved
hashes to hide changed bytes. Dependency/version drift requires genuine
reproduction/review.

Hash-bound `onboarding/**/*.json` and garment-source `*-templates.json` use
Git `eol=lf`; preparation explicitly writes template JSON with `newline='\n'`.
A newline-only metadata correction requires its actual metadata hash to be
regenerated/reviewed, not changed raster hashes.

## Qualification and hosted stages

For local qualification use an isolated intended snapshot, not another
session's dirty checkout. Keep only the selected request subdirectories in
the prepared root:

```powershell
node scripts\onboard-garment.mjs integrate --prepared .local\prepared
npm run onboarding:action -- check --prepared .local\prepared
```

The npm environment (`npm_execpath`) is required; bare Node check is rejected.
This covers `npm run build`, `npm test` and scoped `npm run test:e2e` once per
batch. All selected exact garment tests and automatic tools must actually pass;
missing/skipped/retried/empty cases fail qualification. Edge is used locally,
Chromium in CI. Qualification sets `VALET_ONBOARDING_IDS` to the requested
prepared IDs: only those IDs run golden-image E2E; unrelated full-suite runs do
not require historical ignored `.local` previews.
Unrelated full-suite wallpaper/native optical gates are
optional follow-up, not routine publication prerequisites.

The workflow uses Node22, Python3.12 and pinned onboarding dependencies:

1. **plan** checks trusted repository/main and the exact event SHA, validates
   request selection and rejects mixed constructions/rehearsals.
2. **prepare** runs per request on Windows, at most four concurrently with
   fail-fast false; non-draft outputs must equal reviewed hashes.
3. **validate** tests package/workflow/Python guards, merges packages,
   integrates once, verifies exact planned IDs/base and runs the scoped npm
   check. Freezes allowed source bytes, source tree, diff and asset hashes.
   Uploads publication inputs and qualified `dist` artifact; retains diagnostics.
4. **publish** restores and verifies that frozen tree at the original planned
   SHA, **without rebuilding or reintegrating**. Refuses changed qualified
   inputs, unexpected paths or remote main advancement; stages only allowlisted
   integration files, commits under Zanark with session trailers, pushes
   normally and reads back the remote SHA. Distribution hashes are captured
   during qualification while `dist` exists; the publisher consumes that
   manifest without rebuilding or enumerating absent distribution files.
5. **deploy** uses `actions/deploy-pages@v4` directly on the qualified artifact
   after source publication. It does not rely on an Actions-token push to
   trigger another Pages workflow.

Publishing runs share `wardrobe-pages` without cancelling running jobs.
GitHub can still replace a pending run in that group. Public-safe package,
validation and publication artifacts retain seven days, including partial
failure diagnostics where available. `.local` is never deployed. A stale
main requires fresh planning/preparation/review/qualification; never force.

The ordinary `pages.yml` ignores pushes containing only request packages,
this skill, docs, TODO or its specified tracking script, avoiding duplicate full
audits for that scope. A bootstrap also changing application/workflow code
still triggers it. The publisher must handle only that exact competing run
and inspect any current stale-source guard; this documentation does not claim
that cancellation or guard qualification has occurred.

## Publication authority and honest completion

A push to `main` changing `onboarding/requests/**` initiates publication
automatically. Do not push an unreviewed draft to obtain a hosted preview.
Manual `workflow_dispatch` accepts `request` (empty means all pending) and
`publish` (default false); use true only with authority. Do not duplicate a run
already started by the request-path push.

Use the development manual's scoped credential runner as Zanark for authorized
local GitHub operations; verify `gh api user` first, keep credentials private
and use per-command Git identity rather than shared/global changes.

The owner prioritizes validated integration plus authorized commit/push and
exact-source deployment initiation. Report these separately:

- Request/source commit and actual push result.
- Qualification receipt and actual run URL/current stage.
- Publisher's verified integration SHA.
- Pages initiation/result.
- Independent public-site readback: not performed, pending, or specific evidence.

Queued/started is not completed; a source push is not a deployment. Public
readback is separate follow-up and must never be invented from local tests.
The partial hosted result below does not establish a successful deployment.

## Recover after source publication without repeating image/UI work

Hosted run
[50850602903](https://github.com/Zanark/Valet-de-chambre/actions/runs/50850602903)
passed preparation and scoped validation and pushed garment commit
`2643dcbec16d723cba9b82e847e75bac8eede6db`. The publisher then failed reading
missing `dist` for its receipt; deployment was skipped. The overall run failed
despite its real source push. Job results, commit parent and exact
`Onboarding-Run` trailer were read back on2026-12-21.

Use the recovery-capable workflow only with explicit deployment authority:
manual dispatch on trusted main, `publish=true`,
`recover_run_id=50850602903`, full
`published_sha=2643dcbec16d723cba9b82e847e75bac8eede6db`, and empty `request`.
This is not another garment addition or permission to repeat image/UI work.

The recovery job verifies the original same-repository/main onboarding
workflow's completed failure, successful validation and failed publisher;
checks frozen source tree equals that published commit, exact planned parent,
qualified nonrehearsal receipt/IDs and originating run trailer; then requires
current main to be a safe descendant with built application/assets unchanged.
Only explicitly allowlisted maintenance differences are permitted.

It reuses the **original run's** frozen qualification and `github-pages`
artifact, validates bounded safe tar extraction and `index.html`, and reuploads
those original static files for direct Pages deployment. No rebuild,
integration, source commit, image generation/review or UI rerun is performed.
Remote main is rechecked before deploy. Drift, unavailable/expired artifacts
or failed trust/tree checks block recovery; never silently rebuild or substitute
an unrelated artifact. The skipped deployment described above is the dated
first-attempt result, not a timeless status. Consult the
[repository delivery evidence](releases/actions-deep-black-oversized-tee.json)
for subsequent recovery/deployment and independent public readback; none is
inferred merely from the successful original validation.

## Preserve product and editorial policy

### Blue / pale ivory checks: a deliberate dual-role exception

The isolated `blue-ivory-checked-shacket` request implements its actual spread
collar, full buttons/snaps and **two** flap chest pockets. Its light squares
are pale ivory with an extremely faint yellow tint, not clean white. One
physical `outerwear/shacket` inventory record supports a closed **untucked**
normal shirt and an open untucked outer over a qualified tucked crew. It is
not relabelled as a legacy long sleeve or generic one-pocket shacket.

At source `e2a16a6`, six actual owned jeans yield60 exact keys: six closed
plus54 open across eight smooth crews and the already-owned Konoha Leaf
colour-block crew. The bottoms are blue/light-grey plain jeans,
black/deep-charcoal/indigo cargo **denim**, and blue-grey carpenter jeans.
Reddish/green/olive bottoms, trousers and all joggers remain excluded. The
supplied model's inner, cap, watch and other accessories do not become owned.
Three closed, three smooth-inner open and three retained-Konoha open photo
bases preserve their distinct denim construction. The Konoha front/collar
are retained photographic pixels, never a flat green recolour.

All60 point tuples are authored judgments, separately held at recommendation
rank zero; none is a personal rating or dedicated-editorial authority.
The reviewed public-safe product is independently text-generated: the private
retail person was not uploaded. Clean presentation removes accidental crease
interpretation without erasing weave, seams or natural drape.
`TODO/138_BLUE_IVORY_CHECKED_SHACKET.todo` records the actual local gate state;
reviewed preparation does not establish qualification, publication or delivery.

Independent local rehearsals can set `VALET_TEST_PORT` to a free integer port
(1024–65535). Playwright still starts its own strict-port server with reuse
disabled; the qualification runner still discards external `LIVE_URL`.
The receipt records the chosen port. This does not authorize driving an
existing owner browser or reusing another worker's server.

Collection/private cards remain realistic garment-only products with local
photo overrides. Grid cards remain garment arrangements, not per-combination
new rasters; photographic model previews appear after opening. Existing exact
AI editorials always retain priority, even below future production thresholds,
and their failures remain visible without silent template substitution.

Template recolouring preserves shading/unmasked pixels and intentionally
reuses style-specific photographs and distinct standalone hem bases. Reused
poses are labelled previews, not new dedicated editorials or exact fit,
likeness, cloth simulation or proof of wear.

**New dedicated editorials remain zero here.** That exact ordered outfit must
have a readable durably saved personal rating>=3/5 and separate production
authority before new dedicated imagery. Authored rubric totals, temporary/
unavailable ratings and template coverage do not qualify. No private references
or new unrated dedicated editorials are added by this experiment.
