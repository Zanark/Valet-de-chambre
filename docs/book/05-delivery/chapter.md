<a id="ch05"></a>
# 5. From a checkout to a public fitting room

**Question:** How do we know the visitor received the website we tested?

This release chapter connects build output, hosting and evidence. You should be
able to release a small inventory change without publishing private references
or mistaking a green local build for a public website.

## Finish collecting evidence before deciding whether to deploy

Website's eight Chromium jobs all consume the same built artifact. The
matrix's `fail-fast: false` lets one failed job coexist with other running
jobs, but it does not affect what Playwright does *inside* each job. In
[run 51906780113, shard 7](https://github.com/Zanark/Valet-de-chambre/actions/runs/51906780113/job/160489112297),
one mobile typography assertion failed and 54 scheduled cases did not
execute. The repair sets `--max-failures=0` only for hosted Website shards.
Their reports retain every completed failure, and one failure still prevents
deployment. The local quick loop still stops at its first failure. [S263]

The first hosted run with that rule reported 15 failing cases, not just
four failing shards. In one case, a true random recommendation had no
editorial score yet. Its personal rating still worked; the test was
wrong to require a numeric attribute. The replacement verifies that a
number stays put when present, and that an explicit pending assessment
stays pending when absent. Broader reporting revealed the mismatch
without changing what the visitor can rate. [S263]

The owner set a failure limit for that recovery. Five sweatshirt cases
exceeded it after the first correction exposed a separate carpenter
assessment mismatch. The earlier Website release excluded those five
and disclosed the omission; their phone journeys still ran. On December 27
the same desktop cases passed locally after checking the exact selected
bottom's assessment. All five now gate Website again. An exclusion is
not a repaired or passed test.

Domain qualification also moved out of the build job. It uses the same
suite and deadlines on one worker, while the build produces the one
artifact all eight browser jobs need. A slow domain runner no longer
prevents browser failures from being collected. Deployment still depends
on the build, domain, browser and validation results together.

The latest Black Swordsman correction reached Pages before its full
Website result. Build, validation and domain passed, but two browser checks
still expected the old single-front image on product cards. The cards use
the new pair; outfit boards and export references still use their original
front and back. Three Today's Pick failures revealed a different problem:
computing affinity for the full, densely rated catalogue repeatedly before
showing a pick. Restricting which rows are ranked need not discard the
ratings used as evidence. Verify changed-rating, reload and quota behavior
under the same limits rather than letting a slower suite pass for longer.
[S321]

## One inventory, two kinds of accessories

Haberdashery is a Collection grouping for pieces that go with clothing.
The existing dupatta, tie and suspenders retain their compatible outfit
identities; an inventory-only belt does not gain outfit rules because it
moves sections. The ring and watches are inventory-only Accessories.
Their card action opens a dedicated wearing example, not the outfit
builder. A photographic detail of a wrist or finger is not a full outfit
editorial, a fit measurement or a claim about the owner's likeness. [S322]

**Try a changed condition:** suppose a shard reports one failure and no
skipped cases, and Snapshot for the same source succeeds. Is the resulting
website fully qualified? No. The extra evidence helps isolate the repair;
only a successful full deploy job and the site's own source receipt can prove
delivery of that qualified artifact. Snapshot verifies a different gate.

Publishing and testing also need different queues. GitHub can replace a
*pending* run even when `cancel-in-progress` is false. A non-publishing
Clothing or Reviewed dispatch now uses a per-run group rather than occupying
the Pages group. The shared lock and exact-source checks still apply whenever
those workflows can publish. A historical review, or a successful Scoring
plan that made no model requests, does not verify today's public artifact.

On the successful recovery run, the separate domain job completed all
265 cases and all eight browser jobs completed 438 enabled cases. The
live receipt named `90944ef` and Website run 51919557803, and the public
JS and CSS matched that source's build. The Scoring run still reported
an external quota or rate limit separately. Neither the provider failure
nor the five disclosed test exclusions relabels the successful deployment.

### A website release need not run Scoring

Website can pass or fail without changing a Fashion Score. There is still a
second connection to account for: the Scoring workflow listens for completed
Website runs. An owner who wants to assess a particular release manually can
put `Valet-Fashion-Scoring: manual` on that source commit. The Scoring
admission step checks the current exact source and stops before planning or
inference for that automatic event. An explicit manual dispatch remains
available. The trailer is not a release waiver, a repository-wide pause, or
an instruction to treat pending scores as zero. [S277]

### Keep the test scenario independent of a changing inventory

The next full run found three failures even though the same revision was
already public as a minimal snapshot. Spending had moved from some prices to
a price for every garment. The test that searched the published inventory for
an unknown price could no longer start. Its browser fixture now leaves two
costs unknown in that test page only, so it can still distinguish a published
default, a private zero and a genuinely unknown cost. The public catalogue
does not lose any prices. [S282]

In the Saved census, a Bodoni title exceeded the fixed action band at 320px.
The title now fits the existing band without changing the controls or the
accessible name. That same journey clears Saved by selecting the first
remaining removal control after each re-render and requiring exactly one
card to disappear. A list of positions captured before the first removal is
not a list of stable card identities. The census still visits both populated
and empty states in both themes. Each theme uses its own browser case and the
same deadline, so neither starts with a partly used clock or state left by
the other theme. [S282]

The enlarged wardrobe exposed a similar confusion in the test data. A
Collection search in All pieces should count selectable clothes, not the
separate Footwear, Athletic and Others inventory. A Graphic Tee can have a
normal photographic Style preview for one bottom and a manual garment board
for Sweatpants. Its exported assessment must follow the exact ordered
pair. The tests inspect both paths rather than requiring one preview or
score edition for every outfit that contains the tee.

The final Website run, [52091278277](https://github.com/Zanark/Valet-de-chambre/actions/runs/52091278277),
adds a useful release distinction. One long Compare journey could exhaust
its deadline even though the product was correct. Seven independently
measured viewport cases still verify both themes and the same pictures,
scroll behaviour and garment boards without extending the limit. The eight hosted
shards each passed 78 cases. Deployment success was confirmed separately
by matching the public receipt and both bundles to the uploaded artifact.
See [the release record](../../CURRENT-RELEASE.md) for the independent
public and optical checks.

## A loaded garment photograph can still fail its job

A PNG that decodes is not necessarily a usable sticker. A cream rectangle can
hide the Collection background, and a white outline does not make a wrinkled
shacket look pressed. Check the actual bytes the Collection resolves, not an
earlier source photo or a manifest field named `transparent`.

Keep the source and the active thumbnail as different editions. The olive
shacket correction retains the original photograph-derived editions and
registers a pressed approximation under new paths and hashes. Its ribs, flap
pockets and long sleeves still carry the garment's identity. The sticker
changes what visitors see, not the date the garment joined Collection or which
outfit ratings and exports belong to it. [S274]

Use two gates: a pixel check for real alpha and a continuous white exterior,
and a review of the exact hash-bound result for garment identity and pressing.
A sleeve gap or necktie loop is not an error to paint shut. The new checks
run on source and against what the static build will actually publish. They
show which legacy editions are unchanged, rather than retroactively declaring
their appearance approved. [S274]

When the owner later asked to keep Aqua-Mint's original wrinkles, the
pressing decision changed for that exact sticker, not for the wardrobe.
The receipt explicitly says the image is not pressed. The validator still
checks the garment-only review, the white contour and alpha, and the
agreement between the source, route and build. Move the same image to a
different path and the pressing exception no longer applies. [S281]

The next Olive reference already shows both sleeve ends. The job was to keep
that supplied front, not to reconstruct the cuffs again. At native size the
first draft revealed a trap: cast shadows had been mistaken for garment inside
the narrow openings, and smoothing the matte could restore dark pixels that
had already been cut out. Restrict fabric alpha to the cleaned matte and
paint the white rim separately. The resulting product and the unchanged
checked shacket occupy almost the same height in the common card. [S285]

## A correction can retire a picture without retiring someone's rating

### Public-only delivery supersedes the local-host plan

The00:22prepublication checkpoint completes the actual registrar transition:
seven current products are registered in three manifests after six stale shirt
aliases are repaired. The initial rejected attempt writes nothing, and old
rows/URLs survive. Build/typecheck, seven fast checks/two manifest guards and
five scoped Python tests pass. Required curated npm tests remain229pass/
13fail, including ten stale assertions and three unchanged5s timeouts. [S260]

The priorba60full Website51825275643 also fails five browser jobs. Public
remains the actual minimalba60snapshot; current fast-source push is next,
not performed. Parent plans fixture/runtime repair after fast publication under
the owner's explicit snapshot gate. Record that sequence without claiming
full-suite green, concealing the failures or granting owner approval to the
new products. Local registration/build do not establish new public responses.

The26December00:10checkpoint makes the replacement assets ready without
publishing them. Parent review of `contact-sheet-final.png` checks two
ironed/smooth collared masters and six editions for checks/snaps, two pockets,
yokes, crisp straight presentation and no white outline. The metadata's
owner-reviewed label is corrected to Copilot-reviewed: the owner has not
approved these new products. Five graphic products are also ready, with the
green v3white-ink correction and exact fixed Van Gogh diptych retained.
[S259]

The model worker completes two native photographic standalone/Skater bases
and840identity coverage with narrow domain/typecheck/Edge and outside-mask
checks. Source-print/back limitations remain; these are templates, not new
dedicated editorials or fit/pose-uniqueness verification. Meteor brown-jogger
activity art retains its supersession of the rejected squat and remains
separate from exact outfit/model/product representation.

The new history-preserving product registrar has two passing Node guards,
but registration/build/public push are next, not completed. Seven old current
rows in all three manifest histories must survive the transition. Keep ready,
Copilot-reviewed, owner-approved, registered and actually deployed as distinct
states; neither a contact sheet nor two browser passes renews the full release
or any frozen document. Publicba60keeps its actual source identity.

The next scoped checkpoint repairs ten missing Collection first-online dates
and preserves exact Insights rows with narrow passing tests. Those source
results do not update the publicba60snapshot by implication. No new full
qualification or delivery is reported. Dense private timing improves while
sparse is slower/noisy; record both rather than using one as browser proof.
[S258]

The owner's graphic visual direction is now explicit: all five front/back
products should be ironed and accurately centered, with model templates.
The supplied exact Van Gogh diptych `copilot-image-6803ca.png` must be used
unchanged, not regenerated or altered to satisfy a generic cleanup rule.
Graphic/model workers remain in progress; no completed model base or new
unrated dedicated editorial is inferred.

The newly rejected Slavic squat activity thumbnail is superseded by rear-view
seated motorcycle art: Royal Enfield Meteor350 with brown fuel tank, brown
cargo joggers and the black/red Berserk tee. A native replacement is generated/
reviewed, not deployed. Its far shoe is occluded; do not claim complete-shoe
visibility or pose uniqueness. The motorcycle is a display prop, not inventory,
and this activity thumbnail is not an exact-combination worn-fit editorial.

The fast lane now has an actual public result. Run51825275630 succeeds with
52sbuild/24sdeploy. The live release receipt independently identifies
ba60e9f7b671f4122cc48bf7e0085920137fc8ad as `minimal-tests`; parent readback
matches JS/CSS to the local build and finds all ten new IDs. The independent
full51825275643 is still monitored, not silently claimed green. This is a
delivered minimal snapshot, not the former fully qualified release gate. [S257]

Final image custody is also concrete:1240public images/314295010bytes
verify/prune;1397dist/protected Git-index hashes remain unchanged, with50
nested Git stores and185retained copies protected. Parent reports old/new
raw GitHub HEAD responses200. These are technical byte/location/custody
results, not measured free-space gains or human approval.

The owner nevertheless rejects the two collared gallery cutouts' white
outlines and wrinkles, asking for proper ironed thumbnails. New native smooth
product masters are generated/visually reviewed; new URLs are integrating,
not deployed. The separate date-added ordering correction is also pending.
Keep the actualba60e9fpublic delivery intact as history while describing what
its pictures and controls still fail to satisfy. No new product-master review
is an acceptance decision on the owner's behalf or a pose-uniqueness check.

The owner explicitly changes the gate at23:18:01.987+05:30:
"how you work right now is seriously slowing me down". A fast Action may
deploy latest source after minimal passing non-garment tests, without waiting
for full garment qualification. The owner accepts a not-fully-tested public
snapshot followed by full tests, fixes and redeployment. This is new authority,
not an unannounced weakening of an earlier gate or evidence that old failures
passed. S255keeps the actual failed full Website result. [S256]

The23:23implementation report now supplies `.github/workflows/fast-pages.yml`:
automatic main push/manual dispatch, Ubuntu24.04/Node22, four Node workflow/
status checks plus three theme cases, build, stale-main rejection and a
shared deploy-only Pages lock. Full Pages keeps all tests in separate
`wardrobe-full-tests` concurrency, so those tests do not hold the fast build
lock. Read-only build permissions and scoped Pages/id-token deploy permissions
preserve the intended authority boundaries. This is inspected source, not
actual hosted deployment.

`scripts/write-release-status.mjs` writes `public/release-status.json`,
recording trusted-main source SHA/run, timestamp and `minimal-tests` or
`full-suite` lane. A receipt produced for a build is not itself a public
response or proof its selected gate completed. Parent reports seven checks,
13old workflow guards and build pass locally; browser not run. A narrow
seven-check repeat precedes the planned commit/push. No actual new dispatch/
deployment result is known, and no editorials/goldens are added for speed.

An actual fast public snapshot and a fully qualified release now need distinct
receipts. Record exact source, actual passing minimal tests and actual public
delivery for the former; record full executed coverage/failures and later
fix/redeploy source for the latter. Public availability alone proves neither
complete garment behavior nor repaired Compare/Today. Localhost stays off;
this documentation lane does not commit, push, operate hosts or render PDFs.

Full Website51820016458 now completes failed: build succeeds, only one of
eight shards succeeds,115cases pass/six assertions fail/one times out, and
the remainder do not run. Deployment is skipped. Five stale fixture-scope
mismatches, Compare's missing120standalone graphic groups and Today's fresh
next-day30s timeout are separate responsibilities, not one reassuring count.
The seven specific failures are recorded in S255; no complete375-case result
or hidden timeout cause is inferred.

The Action worker's registry-bound generic fixture and actual collector
regression now prove original two/new29dedicated/zero legacy golden cases,
with15guards and typecheck passing. That closes the earlier collection-proof
gap without producing blocked photographs or qualifying executed browser
journeys. Parent owns Compare/Today, workers own fixture corrections, and
new r3qualification remains pending. There is no active publisher: r2review
is cancelled and no new Pages delivery occurred. Earlier failures, packet
identities and frozen/public-only/pose boundaries remain intact. [S255]

The next coherent cycle publishes15-file repair0452452 and new r2packet/
source0efefe20f5a446766abbd62751df21b35bcdaf3c, parent-verified remotely.
r1remains unchanged. At the initial22:48checkpoint the two test runs were
active and reviewed51820438382 was concurrency-pending. The later22:51readback
finds test-only51820164293 failed after234domains/27files and environment1pass.
Its first of81selected browser cases requires a template key for a deliberately
unavailable graphic model;80cases and fresh Tools did not run. The later
22:58direction binds only the legacy generic fixture to committed
`onboarding/registry.json` IDs because it assumes prepared goldens and cargo/
hoodie models. Retain the entire existing body/assertions and all29dedicated
new-item cases/inventory/fresh Tools; do not manufacture blocked photographs.
The worker's original two/new29collection proof remains pending. [S254]

The superseded reviewed run is now confirmed completed/cancelled by native
watch, with no qualification or deployment.
Useful Website51820016458 remains running; main must not advance while active.
The CI full Website list expects375cases across49files; unfiltered379includes
four local-audit cases. With `VALET_ONBOARDING_IDS` unset, that default list
does not define the conditional legacy Action fixture cases and remains useful/
current. This is expected collection coverage, not375passes or successful
browser qualification. No successor or new Pages result is known.

Initial immediate private readbacks did not find the newly created runs.
The parent recovered their existing exact identities instead of dispatching
duplicates. A delayed listing therefore stays a visibility problem, not proof
that acceptance failed. Preserve the accepted run and its later actual state;
do not change source or publish another candidate while the frozen cycle
is still qualifying. Earlier failures keep their separate source/run identities.

Both exactc248dispatches51816630879/51816630683 subsequently fail at
environment browser collection: `collared-shirts.spec.ts` imports JSON without
the required type attribute. Independent exact-log reconciliation confirms
both runs completed234domain tests across27files before that error. The parent adds
`with { type: 'json' }`, typecheck passes, and no-host collection reports
379cases/49files with29exact garment cases across all ten IDs. Collection
proves the fixture can load and the cases exist, not that any browser case
passed. No successful successor or new Pages result is known. [S253]

The independent Website51816567577 also fails originalAction guards,
12failed/29passed. Historical fixture inputs are repaired without dropping
current admission, and42/42Action tests pass locally. Guided tutorial
51816567928 succeeds independently; neither that success nor the repaired
collection qualifies the pending garment release. Preserve all actual run
identities and do not overwrite their failures with a later local check.

The22:15:46.127+05:30 handoff crosses the next exact-source boundary:
repairs5fdd8ca are committed, and complete packet/sourcec2488377c74ed15dda30e6ab93061f8add1cdd8b
is pushed with remote equality verified by the parent. The new packet and
output have separate SHA-256 identities in S252. Its1643source files,
40product editions and restored exact composition scopes verify; the old
invalid packet is not silently promoted as this new one.

Test-only51816630879 and reviewed-publish51816630683 are dispatched against
that exact currentc248source and queued. All27Actions guards/typecheck and
the separately corrected life assertion are useful pre-dispatch evidence,
not results from the queued hosted runs. The public website remains the old
release until actual qualification/Pages/public artifact evidence verifies
the successor. Do not describe a publication request as deployment success.
No localhost or frozen-input operation is part of this checkpoint. [S252]

Actual test-only51813652372 now reports227passes/five failures and reaches
no browser stage. Website51813578482 remains failed on the original selector
guard; local committed792279f has not been pushed. Neither a dispatched run
nor227passing unit cases qualifies unexecuted browser identities. [S251]

The parent's subsequent runtime/targeted repairs report37of38passing cases,
with the remaining life-order assertion corrected afterward; no later full
rerun is known. Adapter coverage independently returns to168keys per graphic
tee/840total under14guards. The incomplete24-per-tee packet stays ignored
and unpublished. Do not reuse it just because the adapter is now repaired.
Fresh exact-source qualification and actual reviewed packet/publication
evidence remain separate gates; no new Pages, localhost reopening, pose check
or frozen-document renewal follows from these fixes.

The next milestone crosses source publication, not website delivery.
The parent commits/pushes138reviewed files as Zanark at exact29c6ae9438d637f33bbe2b5f52f509b6af0a8b71
and verifies remote equality. Test-only51813652372 is dispatched for all ten
items. Actual Website51813578482 fails its original13-case guard because the
expected domain-selector array omits seven new suites; local unpublished
792279fbeccfb6bccc3fb30f2b1c0acaacfb5c4f repairs the original/new guards25/25.
The original failure stays recorded rather than being retroactively green. [S250]

The more important stop occurs after40native product hashes/readback and
review-packet generation. Actual verification finds only24of168keys per
graphic tee: owned-outer token membership omitted720crew layers. Publication
is stopped. Only the generated packet moves into ignored diagnostics; the
worker is fixing the adapter and an actual regression, not weakening the
verifier or rewriting the840-row runtime ledger. Source-master realhash
registration and passing product hashes do not establish complete selection.

The root result remains original101of105, followed by four separately passing
specific corrections; three legacy endpoint files separately pass11/11.
These are useful bounded results, not one newly qualified full suite. No
completed hosted test-only run or Pages deployment is known. Keep source
push, dispatch, failed gate, local repair and stopped packet separate; the
public-only/no-localhost/frozen/pose boundaries remain unchanged.

The21:34:30.686+05:30 checkpoint earns narrower current-source results:
typecheck and24new-item/integration tests pass, with12new Action guards
independently run by the parent and all passing. The no-host diagnostic
reconciles the combined catalogue and exact keys without discrepancies.
Six workstreams149..154/issues148..153 now have actual Project22 items
parent-verified; CRLF normalization fixes exact issue-body readback. This
closes the earlier pending compiler/tracking report at its new cutoff, not
retroactively at S245 or S246. [S249]

Hosted qualification and publication still require their own run/source/
artifact/public-response evidence. The current probe neither opens localhost
nor executes the authored browser cases. Keep the ignored diagnostic receipt
private, publish only its selected public-safe findings in these living
sources, and leave every frozen PDF and paused pose review unchanged.

The later packet correction fixes the exact review route:
`docs/releases/reviewed-additions/<batch>.json`. The existing Website push
filter already ignores `docs/**`; a packet-only commit therefore does not
need a change to `pages.yml` to avoid another ordinary Website build. That is
a routing property, not proof such a commit or dispatch happened. [S248]

Source identity and output identity use different evidence. Committed Git
blobs identify source despite Windows CRLF checkout conversion; reviewed
assets and tested dist still use SHA-256. Do not normalize a changed image
because source line endings are harmless. The worker reports input/tests/
guide aligned and original workflows/verifier/guards untouched; no new test
result or hosted success follows just from this correction.

The next workflow handoff makes that lane concrete without claiming it ran.
`test-garments.yml` requires explicit installed IDs and accepts an optional
trusted-main source SHA, with read-only permissions and no Pages step.
`garment-test-job.yml` supplies one immutable qualification pass through the
unchanged build/domain/environment/exact-item/inventory/Tools orchestrator.
`qualify-reviewed-additions.yml` adds a committed review manifest and defaults
publication false. Its closed adapters cover these ten preauthored additions,
not arbitrary new garment construction or private-photo preparation. [S247]

The reviewed route binds full committed Git-blob source, exact compositions
and reviewed product hashes before qualification. Optional publication deploys
the tested artifact, rejects stale main at three boundaries, and never rebuilds
or pushes source.27focused/existing guards are reported passing, but the
parent's uncommitted source still blocks the snapshot. No hosted dispatch or
deployment exists yet. Hosted Chromium may use a private disposable CI test
server; that is not permission to restart an owner's-PC localhost service.
See [the worker-owned Actions guide](../../GARMENT-ACTIONS.md).

The subsequent21:17:16.124+05:30 handoff promotes all25Graphic Tees product
editions into local public paths with matching hashes and shared manifests.
It also integrates840catalogue rows and the strict graphic construction into
the shared source. Neither operation establishes a public HTTP response or
successful hosted test. The workflow agent is still running, no coherent
commit/dispatch has occurred, and the asynchronous no-server unit gate is
pending. Current typechecking is also pending after a count-contract check
was corrected to use `bottomIdsAtReview` and `innerIdsAtReview`; the earlier
S245 compiler pass belongs to its earlier source. [S246]

Fifteen graphic browser cases are authored, not executed. Prior item handoffs
reported other cases, but their inconsistent aggregate is not promoted into a
new total. Require exact case identities and actual execution receipts before
counting a combined run. No localhost or full local browser run is reopened
to close this gap. Public-only qualification, visible model-preview limitations
and historical/frozen/pose boundaries remain unchanged.

At21:04:10.632+05:30 the owner changes the operating boundary: all seven project
servers are reported closed at the explicit request. No localhost promotion,
new host or full local browser run is now authorized. GitHub Actions owns the
next testing/onboarding lane, with public-only monitoring and delivery.
The parent reports current TypeScript checking passes and actual workstreams
149..153/issues148..152 are verified In Progress in Project22. A compiler pass
and synchronized tracking do not make the garments publicly delivered. [S245]

A separate workflow agent is implementing test-only and reviewed-addition
paths; the parent will push and dispatch coherent source. Queued work should
continue without waiting on constant polling, with occasional Actions checks
and fix/retrigger after the current task. No new run identity, workflow
completion or public success is known at this checkpoint. Preserve exact-source
hosted tests and public verification as earned results, not the expectation
that a queued workflow will pass.

**Changed-condition retry:** the workflow reports a failed browser case.
Record that actual run and unchanged assertion, repair the bounded defect
after the current task and retrigger the coherent source. Do not reopen the
closed local servers or infer that TypeScript success qualified the case.
The local-lane exercise below is retained as the earlier plan, superseded by
this direction rather than executed or silently declared successful.

### Historical checkpoint: the additions had not crossed the local gate

After the actualc05ad62/Website51706878768/Pages8834723171 release, documentary
HEAD8178fd17 does not establish delivery of the next garments. Three bottoms
and two full-button shirts have reviewed products and authored item scopes,
but shared model integration and a complete compiled build/domain/Edge gate
remain unfinished. The five Graphic Tees request is independently preparing.
Existing protected5184..5190hosts, rootdist and the owner's browser are not
new qualification lanes for these changes. [S241-S244]

The first broad Vitest attempt accidentally discovered historical `.local`
rehearsals and was stopped. `--dir tests` fixes that discovery boundary; it
does not fix an application assertion or turn the stopped run green. A later
167-pass/two-failure checkpoint included pale low-chroma blush wording and a
random case's unchanged5s deadline. The latest focused run reports169cases:
163pass and six failures, all unchanged5s timeouts,133.72s total. These are
parent-reported runs, not one complete passing gate. No deadline or retry was
weakened. Source/hash manifest repairs and the earlier-filter lookup change
still need the final exact-input result. [S243]

**Changed-condition retry:** run the two discovered sand browser cases and
the four discovered carpenter cases against a disposable compiled lane.
Their current status is discovered, not executed. The six shirt cases are
authored, not browser-qualified. Even a later focused pass cannot by itself
establish a complete build/domain/environment/Edge run, a promoted localhost,
an exact hosted artifact, public byte verification or human acceptance.
Record each earned boundary separately and leave earlier failures dated.

This is a source-only documentation checkpoint. S240/v222 and every historical
frozen PDF retain their identities. The blocked206-page book's37unrendered
Mermaid blocks, older review limits and other frozen production blockers are
not renewed by editing Markdown/JSON. No new render, host, commit or
publication is part of this maintenance task.

The25December checked-shacket correction is about how two existing garments
are worn, not two new inventory items. Both are oversized, open and untucked
over full sleeves. The owner explicitly allows the corduroy photographs as
construction bases and asks for straight and rolled outer sleeves. Current
blue/ivory coverage therefore has54open recipes and olive/black has9; their
seven old closed identities are no longer choices. [S238]

**Worked example CH05-SHACKET-RECOVERY.** A browser can nevertheless contain
a saved closed blue shacket with four personal stars. Deleting its key would
damage the person's data. Treating it as a new open outfit would be worse:
the stars would appear to rate a composition the person never selected.
`matchCollection` therefore recovers that exact valid retired outfit only
when it is already the explicit current selection and all selected IDs agree.
Without that historical current outfit, selecting the same two pieces does
not invent a new closed look. Historical boards retain their garment
references, while the model preview clearly says its styling is withdrawn.
The comprehensive export places these records in `retiredOutfitChoices`,
separate from current choices, and retains their original ratings and saves.

Straight and rolled sleeves are a different kind of variation. They present
the same ordered garments, not two independent outfits. An in-memory sleeve
choice changes the photograph/masks and accessible selected card, but not
the personal-rating key. Reloading does not pretend the suggested presentation
was actually worn. The two exports carry the available sleeve presentations
without duplicating inventory or fabricating personal stars.

### A protected-pixel test is not a garment-quality review

The first mask checks correctly prove that unmasked pixels stay unchanged,
yet the pale blue checks still look dirty. The historical colouring mask
omits some dark fabric and paints other interior pixels at partial opacity.
Those are not protected faces or hands: they are folds in the navy base.
Leaving them unchanged preserves exactly the wrong thing. A later flood-fill
attempt has a separate problem: a NumPy-backed read-only Pillow image does
not mutate. The explicit writable copy and background readback expose and
repair that failure instead of relying on the function returning.

The final scoped repair admits source-navy gaps only within a closing
envelope, fills enclosed fabric holes, makes interior fabric coverage opaque
and feathers only the boundary. The rolled photograph is composited through
recorded sleeve regions; newly exposed full inner sleeves receive their own
mask. Konoha's original centre stays untouched. Actual final canvas contact
sheets, rather than unrecoloured source photographs, qualify twelve selected
straight/rolled, plain/cargo/carpenter and Konoha views. Pixel checks still
matter: they independently reject altered background pixels, empty masks and
old low-opacity dark-fold samples. Neither check substitutes for the other.

<a id="ch05-mask-question"></a>
**Prediction CH05-MASK.** If every background pixel is unchanged, has the new
garment necessarily passed review? [Check the explanation](#ch05-mask-answer).

**Changed condition CH05-SHACKET-RETRY.** Restore the olive closed record
instead of the blue one. Its original personal key must still reopen and
export, but no rejected studio URL may be requested. Then select a current
three-piece open look: normal photographic preview and rating controls must
work. This distinguishes preserved history from a silent image fallback.

<a id="ch05-mask-answer"></a>
**Explained answer CH05-MASK.** No. A perfectly protected background says
nothing about whether the mask covers the whole garment or leaves navy
speckles, whether the sleeves are correct, or whether the face and complete
shoes are framed usefully. Check source-bound mask behavior and inspect the
actual output. These are complementary claims, not competing confidence
scores. [Return to the prediction](#ch05-mask-question).

### A qualified local address is not a public release

The final local integration passes208domain checks, the explicit storage/image
environment case,33garment/inventory journeys and three Tools journeys.
An earlier34-case pass still fails correctly: the runner's required Tools
title no longer exists after optional maintenance receives separate tabs.
The replacement selection requires all three real current cases, not just
any successful Tools test. A second obsolete dependency would rebuild the
withdrawn blue studio goldens in CI. Current photographic-mask journeys read
the public sources directly, so that provisioning/artifact path is removed
while all eight exact-build browser shards and stale-source deployment
rejection remain. Historical request manifests are not rewritten. [S239]

The qualified candidate becomes a new protected5190host, not a restart or
overwrite of5189. Packaging copies125actual local files, including all18new
rasters, and leaves1181unchanged, hash-matched images at their verified
immutable remote URLs. The new host independently returns the expected
HTML/bundle/raster bytes and passes six disposable browser journeys.
Root-relative and Pages-prefixed missing-image requests both verify a
302-to200chain, anonymous CORS and exact hash. Internet remains necessary
for remote-backed photographs. This qualifies the local address; it does
not yet establish a committed source, hosted test pass, public deployment
or final pruning/custody. Those outcomes need later receipts.

The later receipt binds the release to application `c05ad62`, actual
Website51706878768 and Pages8834723171. All340exact current browser identities
pass across eight shards; six targeted journeys also pass on the real public
site. The downloaded1306-file build has1295raw candidate matches and11
strictly newline-only JSON/license differences. Those are classified rather
than silently accepted as arbitrary differences. Canonical public entry,
bundles and all18new rasters match the actual hosted artifact; all25withdrawn
studio URLs return404. [S240]

Final cleanup is another executed boundary:1199public rasters verify against
their hashes/CORS before official source-only pruning. Actual absence,
185retained-image hashes,5772protected-file hashes and48nested indexes
verify afterward; all seven expected host PIDs survive. The new5190address
still returns correct bytes and real immutable remote chains. Only then are
the disposable downloaded tar and complete candidate/extracted public copies
removed. Receipts, native masters, review captures and protected stable builds
remain. Neither this delivery nor its documentary closeout renews a frozen
PDF, runs paused pose checks or establishes human appearance acceptance.

## One artifact, independent browser runners

### Freeze the source, then verify the visitor's bytes

The25December instruction **deploy and monitor and fix** explicitly reopens
the release work. It does not erase the earlier pause or turn a tutorial-only
Action into website qualification. The new boundary is de4c73d, published
before dispatching the full Website workflow and then kept unchanged. [S234]

**Worked example CH05-FROZEN.** The preceding application run51657122079
passes its build and all eight browser shards. Its deploy guard then compares
its older commit with current main and refuses the deployment. The correct
response is not to delete the comparison. Run51658919496 builds the intended
frozen source, tests its one artifact across eight independent runners and
deploys only when all of them pass. Downloading their actual reports accounts
for335expected cases, not eight success-shaped labels or a partial log.

Deployment still does not prove which files the visitor receives. Fetch the
canonical public index, locate its referenced JS/CSS and compare every byte
with the successful run's artifact. Then exercise the real public website in
disposable browser contexts. Nineteen feature journeys verify the88-piece
wardrobe and current styles, products, private controls and all26guide topics;
two further public cases check Collection sorting, independent keyboard
direction and reload on desktop/phone. A successful photo request does not
mean a lazy image has decoded before a screenshot: the first premature
captures are retained, and final captures wait for actual decoding.

**Changed condition CH05-FROZEN-RETRY.** Suppose a documentation commit lands
while the browser shards run. Does it matter if it changes no application
code? Yes: the guard compares commit identity, not a semantic diff. Freeze
all of main through deployment and source-bound image verification. Publish
the documentary closeout afterward, recording the deployed SHA separately.
It must not pretend that the later documentation is another tested release.

Image custody closes a different loop. All1206actual public rasters match
deployed Git/CORS before the registry advances. Only then can367verified
mirrors be pruned. Their absence,5772unchanged protected hashes/48indexes,
empty next plan and real immutable302-to200/CORS/hash chains establish what
was removed and what remained. The existing5189address serves the exact
deployed JS/CSS and current products; no user host needs a restart. No
application, test, timeout or workflow edit is required to make this release
pass. The older failure remains a real failed deployment, not a green run
retold after the fact.

### A repeated release request needs a new execution

At02:28:52IST the owner asks again to **deploy and monitor and fix the whole
website**. The earlier completed run remains valid history, but is not a new
execution of that instruction. Main now names the documentary/verified-image
closeout43dfacf. The fresh full Website run51666345178 therefore binds to
that source, not the preceding de4c73d release or the tutorial-only Action.
Keep main frozen and retain the new reports separately. [S235]

A small monitoring failure illustrates a different identity boundary. The
dispatch returns the new run's exact URL, but the helper's immediate run-list
lookup does not recover its expected matching row. Sending another dispatch
would create a second release rather than diagnose the first. Read the
returned run ID directly, verify its source/event and monitor that identity.
The direct read confirms the intended43dfacf run; no website repair follows
from the helper's failed lookup.

The full run then finds a real gate failure: seven browser shards pass, but
the fourth exceeds30seconds in one composite personal-rating journey and
deployment is skipped. The same case times out locally. Reduced motion is
tried, still fails and is not retained. The repair separates actual
rating/save creation from independent legacy migration, full export and
reopening. The first still uses the real controls and checks the durable
three-rating/three-save result; the second seeds that valid starting state
and retains the original migration/export/reload assertions. Derive fixture
identities through `outfitKey`, not a guessed tucked suffix: the first seeded
attempt correctly fails validation. The final pair takes9.408s and20.171s
under unchanged30-second deadlines. This increases the full gate from335
to336 cases; it does not drop the late assertions to make a run green.

The broader live check also needs its own filesystem boundary. Tests may use
disposable browser storage yet still write rendered fixtures to hardcoded
local paths. A fresh committed-source test workspace, its own generated
output and the exact build's image fixtures avoid overwriting the earlier
review's private evidence. Localhost builds and owner browser profiles remain
outside that workspace. This is preparation for a new actual-public pass,
not a claim that the pending replacement browser suite or deployment has
succeeded. Keep the original in-flight public run immutable; later repaired
coverage must retain its own source and account for every case.

### A day is also a test boundary

The replacement3b4302f release really passes336exact hosted cases and deploys
through Website51670962805/Pages8830830285. Its public index and bundles match
the artifact;1206public raster hashes/CORS and decoded responsive captures
verify. The broader public audit then distinguishes three different kinds
of failure. They do not all justify application changes. [S236]

An HTTPS page cannot send the test's image redirect to a loopback fixture in
installed Edge: the console records address-space permission denial before
the server receives a request. Granting ordinary local-network permission
still fails. Keep browser security intact. The unchanged fixture passes on
the identical protected local artifact, while a separate actual-public
counterpart follows immutable Git redirects and checks palette/canvas reads
with default permissions. CORS permission and loopback permission are not
the same boundary.

A bulk audit sequentially checks178historical cutouts and26mask sources;
the adjacent case decodes114paired photographs. Both unchanged cases pass
on the exact downloaded deployment artifact. Independently comparing the
two actual-public manifests and all343required raster hashes/CORS establishes
their public resource identity. This is an explicit mixed-environment asset
qualification, not a claim that either stopped public run completely passed.

The next failure belongs to the test's temporal structure. One case seeds
history, recommends on two artificial days, reloads after each, then asks
for an unavoidable repeat. The original standalone public case also exceeds
30seconds. A DOM-ready reload experiment does not fix it and is removed.
Instead, qualify the first and next days independently from valid dated
history fixtures. Retain the real pick/reload, eligibility, recent-key
exclusion, complete eligible-key set and final repeat assertions; additionally
read the actual saved date/key after reload. The four fresh/restored cases
take16.752s,20.255s,15.806s and20.191s, each under the original30s deadline.

**Changed condition CH05-DAYS.** Does a successful first-day case prove the
next-day handoff? No. The next-day fixture must contain valid dated prior
keys, and its real new choice must avoid them, survive reload and exhaust
the expected eligible set before the repeat is labelled. Nor can an old
passing fresh-history case be counted as one of its replacements. The exact
current inventory becomes338standard cases;292current ordinary public
passes and43remaining cases are accounted for separately from three explicit
local-environment fixtures. Full replacement hosted/deployment qualification
and final custody are still pending at this source checkpoint.

### Close the release with identities, not another green screenshot

The next checkpoint supplies the missing outcome. Frozen source6fa136c passes
all ten Website51679500674 jobs and338exact hosted cases; actual Pages8831842191
records success at22:58:48Z. Downloading and joining the eight browser reports
confirms every expected case once, without skipped, unexpected, flaky or
runner-error records. The last43ordinary-public cases pass in11.6minutes.
The current public join is335cases:138+79+71unchanged, four independent day
cases and43final cases. The obsolete old fresh-history pass does not become
a replacement-case pass merely because the title is similar. [S237]

Keep the three unchanged environment-specific fixtures visibly separate.
Their exact local passes plus real-public CORS/canvas and resource hashes
qualify different boundaries; they are not338unchanged public passes.
Stream-comparing all1311runtime artifact files, then reading the actual public
index and bundles, also establishes that these test repairs did not secretly
change the visitor's application. Four inspected decoded desktop/phone
captures support visual readability, not human appearance approval.

One public raster returns503during the final verification. Preserve that
failure, independently fetch the exact URL/hash/CORS and only then rerun the
unchanged full verifier. All1206images pass against the actual deployed source.
After the last validation, review exact path/hash/size cleanup scope, prune
only those1206root-public mirrors and prove their actual absence. Compare the
185retained hashes,5772protected hashes and48nested indexes; verify all six
owner listener PIDs and both historical localhost-to-immutable response forms.
An empty next plan alone would not prove those preservation claims.

**Check CH05-CLOSE.** Main later advances for a documentary/verified-registry
closeout. Must that SHA be called the deployed application? No. Record the
actual successful Website/Pages source separately and verify that the later
diff is only approved documentary/registry state. Exact runtime/source and
actual deployment status establish release identity; a newer main label or
unchanged bundle hash by itself does not. Leave frozen document production,
shared-context publication and human acceptance at their real boundaries.

### Historical pause: do not pretend a suspended gate passed

After the shirt repairs, the owner explicitly asks to publish completed source
and finish implementation before returning to Actions or the public release.
Commit27c577c publishes the precise test repairs and this boundary. Do not
watch, diagnose or repair another hosted run under that paused scope. Local
garment qualification and authorized source publication continue; an automatic
trigger is not a successful deployment. The older failure and the last actual
public verification retain their own evidence. This is the earlier24December
boundary, superseded only by the explicit instruction above. [S231]

The mauve jogger then adds sixteen exact rows, taking the implemented inventory
to88, private identities to3441 and the ordered catalogue to3014 groups /
3356 styling variants. Existing57 editorials /114 files do not increase.
Three colour-derived product rasters and four reused photographic constructions
cover the new item without manufacturing new model editorials. Actual rendered
canvases, not the unrecoloured bases, establish the review scope. New local
delivery must include the actual address; silently preparing another port would
repeat the handover mistake described below.

The final isolated gate qualifies input0fa43305: build,208 domains and29 scoped
browser checks, not the optional full audit. The separately protected address
`http://127.0.0.1:5187/Valet-de-chambre/` then serves matching index/bundles and
all three new product hashes. Both real desktop/phone journeys pass after
thinning, including every new masked preview and both exports. This second
check has a different purpose: the first proves the frozen integration;
the second proves the address being handed over actually serves it with
remote-backed historical images. Neither establishes Pages delivery. Removing
3432 verified duplicate rasters leaves5087 protected file hashes unchanged.
Normal local assets still win; registered missing images use an independently
checked immutable redirect. Source publication remains a separate operation.
The later independently verified milestone3547191 publishes37 reviewed paths;
actual issue142 closes at the local/source boundary and Project22 is marked
Done. A documentary closeout can advance main without changing the qualified
application, so retain the application source and later delivery receipt
separately. Do not turn either commit into a claim of Pages success.

### A presentation family is not an outfit identity

An olive checked piece does not become a new Style merely because it can be
worn closed. The owner's corrected navigation puts both recently added checked
garments in Autumn Shacket's existing selector. Their construction rules,
however, are deliberately different: olive offers one closed-tucked choice and
nine open layers with black cargo jeans; blue/ivory offers six closed-untucked
choices and54 open layers with its qualified denim partners. [S230]

Keep the specialized directions as internal construction panels and give them
`familyId: 'autumn-shacket'`. Only directions without a parent render overview
cards. The shared picker activates one panel; it does not put a blue checked
outer into the generic Pleated Joggers recipe, or lend the olive piece a blue
bottom choice. Existing outfit and construction keys therefore survive the
navigation correction without a private-data migration.

Try the changed condition: select navy corduroy, then blue/ivory, then olive.
The first panel retains its normal choices, the second offers its own denim
types, and the third only black cargo jeans. Switching olive to closed exposes
its tucked-only card, not a generic untucked control. Why keep those internal
IDs when the extra overview cards disappear? Because a display grouping can
change without renaming the recipes already used by ratings, Saved and exports.

The same boundary applies to pictures. Business Casual keeps its
`colored-shirts` internal identity and existing photographic hem bases while a
separate office-party raster changes only its category thumbnail. New open-front
checked product editions replace product routing through the shared revision
resolver, not by overwriting historical files. Four focused desktop/phone
journeys verify the presentation and exact10/60 sets; they do not prove the
subsequent full release, public deployment or human acceptance.

The next same-fit extension is the dark-brown oversized hoodie. It joins the
existing Hoodie Fever selector, not another overview. Its four declared cargo
joggers yield four untucked exact pairs; denim, tucked and layered variants
remain excluded. The four newly authored rubric totals81/86/90/75 do not change
their held curation status or invent personal ratings. Existing photographic
hoodie construction and masks provide the previews; three locally recoloured
garment products retain the original pullover geometry and public provenance.
The first coordinated domain run catches missing source registrations, even
though lightweight new-item tests pass. That is why the full registered
source-byte and exported-reference checks belong in the integration gate.
The corrected canonical gate subsequently passes build,206 domains,
environment1, garment/inventory24 and Tools1. Both exact hoodie journeys pass,
and the four actual browser-rendered previews are visually reviewed. These
results still do not turn eighty-seven implemented records into a release.

The hosted run proves that distinction: source `de3c991` passes build and six
browser shards, but two old test assumptions stop deployment. A broad Konoha
option query now includes a nested construction panel; an image census omits
the exact new product revisions and counts child directions as overviews.
Narrow only those expectations, retaining every recipe, decoded-image and
internal-panel assertion. Both complete failing cases pass against the
actual protected5186 build in36.1s. Publication still needs a replacement run.
The owner's old localhost tab also remains old: preparing a different port
without communicating its address is not a completed local handover. [S230]

### A runtime selector does not expand production authority

The fifth runtime hoodie exposes a different boundary. Actions originally
qualified four specific hoodie colours with four specific cargo joggers.
Reading the expanded runtime list for dependency counts now demands a fifth
partner, even though its construction was never admitted to that pipeline.
It can also try opening a request manifest that does not exist. [S230]

Intersect the runtime IDs with the existing explicit reviewed Actions palette
before deriving recipes, partner counts or complete-batch dependencies. The
manual hoodie remains selectable in the application, while the historical
eight-request batch still contains sixteen ordered pairs. A focused regression
also checks that regenerating the registry preserves the manual garment's
authored import and exactly one spread. All41 Actions guards pass.

Predict the changed condition: a sixth manually integrated hoodie joins the
runtime selector but not the reviewed Actions palette. Does a jogger request
now require six hoodie partners? No: catalogue coverage and pipeline authority
have different owners. Expanding one is not evidence that the other has been
qualified. Conversely, silently admitting the new colour to make a count pass
would change production scope rather than fix the coupling.

### A readable caption still needs a nonzero photograph

The recovered complete run distinguishes seven failures from its299 passes.
Most fail at the end of long journeys; one measures a zero-height photograph.
Fresh default-outfit geometry does not reproduce it. Selecting the actual
long-note Mandarin previews at844x390 does: both mint and corrected olive
fail the same greater-than100px assertion against the prior build. [S229]

In the grid, `minmax(0,1fr)` allows an automatic caption row to consume every
available pixel. A120px photograph-row minimum retains the existing native
scrolling and complete construction notes without hiding information. The
new deterministic regressions pass on the corrected build. Splitting
independent viewport/theme and legacy-export responsibilities also gives
each case its own unchanged30s deadline; no original assertion or native
interaction is replaced with a force-click, sleep or longer limit.

This distinction matters when diagnosing a shared machine. A subsequent
two-worker domain run times out in three unchanged tests; the supported
one-worker run passes all202. That observation does not excuse a layout
failure or prove the whole release ready. Twenty-two focused browser passes
still need the broader affected layout and exact-source hosted gates.

The broader run later passes16 cases, including all seven exhaustive
formatting sizes, but the complete Saved-heart journey reaches30s. Applying
the existing reduced-motion test pattern retains every keyboard/hem/rating/
reload assertion; that entire case passes in15.8s. Do not recast this as proof
that animation alone caused the earlier timeout. The combined37 distinct
affected passes and46 support guards are still local evidence, not deployment.

### An unchanged total cannot acknowledge a new zero-cost record

The next complete hosted run gets beyond the glass failure and finds four
later assumptions plus the remaining formatting tail [S228]. One is a real
test synchronization error: saving a second garment at zero keeps the INR
total unchanged. An assertion on that total may pass against the old DOM
while IndexedDB is still committing. The following scroll then targets a
button replaced by the completed render. Wait for the recorded-cost count
to become two; the normal overview interaction can then test the new state.
Do not add a sleep or swallow a detached-element error.

Current inventories also need additive expectations. Konoha's original84
choices remain protected independently; two separately reviewed shackets
add their own legal combinations. The browser must retain both sets, not
keep72 board groups forever or rewrite the original assessment history.
Likewise, an immutable full-button product revision replaces the active
allowlist entry without deleting the old asset, and newly installed hem
families must appear in comprehensive export with their actual defaults.

The exhaustive audit's own timings distinguish measurement from navigation.
Opening Colour disclosures costs12.5s in one theme and12.2s in the other,
while the final measurements take milliseconds. Once an ordinary Styles
family is open, native select/click locators already wait for and scroll
their target. Repeating the general panel/pagination helper for each child
adds no coverage. DOM-ordered disclosure clicks open parents before children;
the explicit final all-open assertion still guards actual expanded coverage.
These changes retain every native interaction and surface. The next local
2457px audit takes57.833s, not an assurance that hosted qualification passes.

### A helper must not reverse the interaction being tested

The next Website passes build and six browser shards but stops on two timing
limits [S227]. Its exhaustive audit reaches the dark Colour guide before180s;
completed surfaces show no formatting defects. That is evidence to inspect
navigation cost, not permission to increase the deadline or call unvisited
surfaces correct.

The shared helper opens closed ancestors so a target becomes reachable.
For a summary, however, its own disclosure is not an ancestor that must be
opened. Opening it before the caller clicks reverses the intended action:
the caller closes the content the audit meant to inspect. Exclude the owning
disclosure, then assert the final expanded state explicitly. Reuse a single
DOM/pagination snapshot only when opening panels or ancestors has not changed
the structure. This reduces browser round trips without substituting text
matches for a real interaction.

The glass test has a different avoidable cost:100 individually awaited native
ArrowRight presses merely reach the midpoint. Keep a one-step assertion,
return Home, and use native PageUp to reach100. Retain all0/100/200 values,
themes, reloads and pixel/style invariants. Six focused cases and ten dependent
journeys pass locally, with all three full formatting viewports below69s.
The unchanged30s/180s hosted limits and all-shard deployment gate still decide
whether that repair can reach visitors.

### A colour correction can actually be a construction correction

"The same fit as Brown Mandarin" is not satisfied by recolouring the wrong
popover. The owner's repeated clarification changes the construction evidence:
the olive shirt needs the brown photograph's cut and a full line of light
buttons [S226]. Reuse that photographic silhouette for the product and the
two reusable preview bases. Preserve the original request and old image URLs;
current routing, not history, selects the immutable replacement edition.

Buttons introduce a second mask boundary. A top mask that includes a light
button turns it green along with the fabric. Lighten only the authored button
disks in an olive-specific base, exclude their complete faces from its new
top mask, and leave the brown base unchanged. The product test compares every
alpha value with brown and checks eight light buttons; the actual denim and
pleated canvases compare all unmasked pixels with their respective registered
bases. These checks establish preservation, not accurate personal fit. Inspect
the rendered clothing, anatomy, framing and complete shoes separately.

**Changed condition.** Suppose the supplied colour photograph has a pointed
collar but the owner explicitly asks for the existing brown Mandarin cut.
Do not silently claim both. Retain the requested brown band-collar geometry
and disclose what it does not reproduce. The nominal green is a lighting-
dependent sRGB approximation, not a calibrated measurement of garment dye.
Fresh authored assessments follow the corrected composition without changing
personal ratings or making a thumbnail count as a dedicated editorial.

The deployment boundary is independent again. The four-garment Action really
delivers86 garments, while two later date-maintenance Websites fail. Their
passing preparation cannot publish a failed Website's date data. Repair stale
product and photograph-only fixtures, then retain the entire interface census.
Its first local completion exposes real40.3px desktop sorting targets.
Preserve the compact card width but restore44px method/direction targets on
the same row; do not trade the earlier420px narrow header limit for a new row.
The next17 focused journeys and exhaustive exact-board case pass with the
same180s formatting limit. Only a later source-bound hosted/public readback
can establish delivery of that repaired correction.

### An explicit smaller scope is not an incomplete package

The olive-check request originally required eleven looks, but only ten had
available photographs. The owner's later instruction, "only keep 10, leave
that missing one", changes the actual scope: closed/tucked plus all nine
open inners, including Konoha Leaf. Removing Konoha instead would still be
the wrong ten. Derive and compare exact keys, not just their count [S225].

The ten previews and three product editions reproduce the originally
reviewed raster bytes unchanged. The smaller metadata document does not:
measure and bind its new hash, then run non-draft preparation again. Keep the
original failed generation and eleven-look handoff as history rather than
retrying it or presenting a substitute as the missing construction.

Combining the packages exposes another boundary. An old Konoha test protects
84 original reviews; a new shacket adds its own separately assessed Konoha
combination. Preserve the old exact set and assert the new family's separate
scope instead of rewriting historical assessments. A cold-export profile also
identifies an accidental cost in the new admission helper: rebuilding every
descriptor's entries while scanning every garment. Reject nonmatching IDs
first, retaining the exact construction check for the matching garment.
The previously failing focused cases then pass with their original deadlines.
Local qualification, hosted publication and actual public receipt remain
separate gates.

The browser adds an important identity test: selecting a restricted outer must
not make it the selected outer of a generic family. `styleMatchesOutfit`
therefore recognizes the olive closed and open families explicitly, then
excludes that garment from unrelated families. Otherwise rebuilding generic
controls can request a forbidden trouser combination and throw before
`wear()` reaches persistence. A correct-looking selection is not evidence
that it survives reload.

**Predict before checking.** If the selected-piece display is right but a
reload restores the default, should the test just stop reloading? No: inspect
page errors and the actual saved outfit before reload, then verify the exact
IDs after reload. The recovered checks retain golden-image, rating, Saved and
both export assertions. Older test helpers also need the real restricted
family rather than trying to select an intentionally absent generic option.

### A stopped release protects the catalogue

The first combined run51542203074 did not publish. All three Windows packages
prepared correctly; qualification stopped when the exhaustive garment-board
test still expected the old olive-shirt product URL. The application correctly
used the newly versioned greener product. Correct that one expected route,
then run the same complete decode, identity and reusable-resource assertions;
do not remove the test merely because the UI appears right [S224].

The owner's next observations expose two other data boundaries. Newest-online
sorting cannot infer publication from an image's date: its73-record index had
fallen behind82 installed garments. Reconstruct the actual first successful
Pages publications, require readable historical inventories, and test the
real navy/pink/mint/maroon chronology independently of the sorter itself.
Future newly installed garments need another history refresh after successful
publication, not fabricated future dates.

An activity thumbnail has a different boundary. The owner chooses olive-green
Mandarin popover and black cargo jeans for a table-tennis category picture,
not replacements for every outfit preview. Route the reviewed versioned image
only through `overviewArt`; leave product photographs, masks, outfit identities,
ratings and exact-editorial counts untouched. The short overview describes
the family; expanded controls retain construction limitations. Mechanical
pixel equality confirms the lossless public conversion, not human acceptance
or the paused pose-uniqueness review.

### Batch the work, not the publication evidence

The owner found mint, baby pink and other already-requested garments absent
after a successful website repair. That repair had delivered its own source,
not every prepared request. Three shirt Actions subsequently completed with
independently verified page, bundle and product bytes. When the owner saw
another single-shirt run, they explicitly rejected that serial queue [S223].

The useful concurrency boundary was already present: up to four Windows
package preparers feed one integration and one qualifier, publisher and Pages
artifact. Extend selection to an explicit comma-separated list rather than
launching competing publishers. For the remaining Mandarin, collared-popover
and checked-shacket requests, re-derive every complete recipe object against
the combined inventory and require equality with its independently reviewed
scope. This is safe independence, not permission to miss new inner/outer
cross-products. Mixed new long/short sleeves retain their earlier rejection;
an incomplete olive/black package does not become eligible through batching.

The same checkpoint illustrates why an appearance correction is not a request
rewrite. Greener current olive products and top-masked previews need an explicit
current colour and fifteen new authored reviews. Preserve the old request,
historical raster URLs and private keys; version the replacement product routes
and current manifest hashes. Keep unchanged ranks and ratings separate from the
new editorial reasoning. Pixel equality outside masks establishes preservation,
not correct fit or a new human review. Seven compact-control journeys and two
green-product/jeans/pleated checks qualify the prepared behavior; only the later
hosted run and public readback can establish delivery.

### Keep the tested source current until deployment ends

The five-colour source reached the Website workflow, but that run did not
deploy. Its actual three failures were different responsibilities: a phone
filter really overflowed, a family-count assertion incorrectly required every
overview to be an `img`, and a dropdown audit tried a control hidden by its
own preceding Spider-Man selection. Fix the real label boundary, assert both
legitimate photographic representations, and recheck each control's current
visibility before interacting. Do not remove the responsive audit or enlarge
its deadlines to make these failures disappear [S220].

The broader local audit then reached a screen the hidden dropdown had masked:
at320px, the neighbouring sort card left the Garment types target only34px
wide. This was not another assertion to relax. A separate sort row passed
twelve affected local journeys, but the first replacement Website exposed
its cost: the collapsed Collection header became427.171875px tall against
an unchanged420px budget. That was a regression in the repair [S221].

The final narrow-only rule keeps one row: a160px sort card,12px separation
and68px remaining for the disclosure within240px. The arrow remains44px.
Fresh Collection/filter/sorting and narrow/landscape formatting checks pass
without changing either the header budget or the minimum target. The worked
retry changes the layout, not the test: inspect both horizontal hit regions
and vertical space rather than assuming that a safe target guarantees a
usable header. Keep both rejected attempts with their own results.

There is a second boundary even after every browser shard passes. The deploy
job compares the tested SHA with current `main`. A documentation-only push
still changes that SHA, even if its paths do not start a second Website run.
It would make the in-progress release stale. Prepare the intended source and
documentation together, publish once, and hold `main` steady through actual
deployment and source-bound public-image verification. Record the successful
release's later receipt only afterward.

<a id="ch05-q-stale-docs"></a>
**CH05-Q-stale-docs.** The artifact passes all eight browser shards. May a
skip-ci documentation commit advance `main` before deployment?
[Try before reading.](#ch05-a-stale-docs)

<a id="ch05-a-stale-docs"></a>
**CH05-A-stale-docs.** No. Skipping another workflow does not preserve the
tested source's identity. This project's stale-source guard must reject the
older SHA; publishing a receipt early cannot supply the missing deployment.
Keep the branch unchanged until that release and its source-bound readback
finish. This is the repository's inspected mechanism; the answer alone
cannot establish that any particular release passed.
[Return to the question.](#ch05-q-stale-docs)

The eventual correction supplies the missing evidence rather than another
promise. Source130559e/Website51514238606 passes build, all eight browser
shards and deployment while main stays fixed. Independently fetched index,
bundles and fifteen new product images match its artifact; six fresh live
Edge journeys exercise the delivered controls. Only afterward are all1144
public images verified against that source and recoverable local mirrors
pruned. An absent local file followed by an actual302-to-pinned200/CORS/hash
check distinguishes remote-backed development from merely copying a localhost
URL. None of these checks establishes photographic fit, human appearance
approval or a newly reviewed book edition [S222].

### A thumbnail correction can stop at the source trigger

The checked and washed-blue snap shirts had borderless product cutouts. Their
current transparent aliases point to repaired cutouts, and their outlined
aliases point to separate white-rimmed WebPs. The Chainsaw alias changes only
its outlined edition, smoothing the rim around the same front-left and
back-right photographs. Historical routes remain registered, and the Grey
floral shirt keeps its original opaque PNG. A contour is part of the
presentation, not fabric, and it does not alter an outfit or a rating. [S264]

Compare each of the five new committed file hashes to the independent evidence
before reporting the source. Focused checks at desktop and phone widths verify
the exact Collection routes and labels; they cannot prove what Pages serves.
This push was a Snapshot trigger only. No workflow or public check followed
in this workstream; full-suite qualification and owner appearance acceptance
remain separate. [S264]

### A source push and a collected test are different boundaries

The Collection/Look changes reached source `3670d9c` after a successful local
build,184 domain checks and fifteen affected Edge journeys. They did not reach
Pages. The separate Website run failed four browser checks; brown's own retry
passed its exact garment journeys, then stopped at a shared export fixture.
That fixture counted style families as overview photographs even though a
metadata-only family intentionally had no `overviewArt`. The replacement
checks the exact IDs which actually declare an overview, not fewer arbitrary
images. A green garment test cannot supply that missing shared result. [S211]

The private integration exercise crossed a different boundary. Ten packages
reproduced their four existing reviewed hashes, representing198 recipes.
They were integrated one request at a time into a separate80-garment checkout;
the mixed-construction validator stayed closed. Its first domain attempt
found one obsolete template-family expectation. Correcting that expectation
produced195 passing domain cases, but browser execution still did not start:
the combination-request exporter now imported photograph metadata from a
module which also imported CSS. Playwright's Node-side test collector could
not parse the stylesheet. The browser build had hidden that distinction
because Vite understands CSS imports. [S211]

The stylesheet now belongs to the browser entry, while the metadata module
remains importable by Node-side callers. The actual built CSS and JavaScript
hashes stay unchanged, and all291 browser cases can be collected. That last
number proves only discovery, not execution. A fresh complete qualification
must still run. Likewise, a private80-item composite cannot be published using
a receipt from its last single integration: each actual request still needs
its own trusted-source Action and unchanged-main check. [S211]

**Prediction:** if collection succeeds but an exact garment journey fails,
may the old successful build be deployed? No. Discovery, assertions, the
frozen artifact and the source publisher form separate gates. Retain the
failure and change the responsible condition before a new qualification;
neither an extra retry nor a renamed receipt establishes the missing result.

### Check the object which actually leaves the browser

The next complete ten-ID gate did pass: build,195 domain cases, one
environment journey, thirty garment/shared-inventory journeys and one isolated
Tools journey. Before that success, an actual navy download had caught a
different defect. `combinationRequest()` returned the correct pattern flag,
but the UI export function replaced its entire `template` object while adding
other policy fields. The final request lost `preserveTopPattern`. Preserve that
flag and the independent `retainTopPhotograph` flag at the replacement boundary,
then inspect the real downloaded JSON rather than only the earlier helper's
return value. [S212]

The separate70-item release exercise then exposed the opposite case: an honest
absence. Stitched Spider-Man's tucked recipe has a board and assessment, but no
qualified tucked model photograph. The new helper attempted to resolve a
photographic base before the UI could export its intended `template: null`.
The resolver correctly refused; consequently no download began. The helper now
checks the existing unavailable-preview contract before requesting a base.
It does not catch arbitrary image failures or substitute the untucked picture.
All three tucked identities gain a direct helper regression, and the actual
rating/save/download browser journey joins the shared onboarding smoke tests.
[S213]

That70-item source rebuild and all eighteen affected browser journeys pass,
including the requested sort default, Look focus, both stitched hems, both
carpenter export journeys and all four actual hosted-failure responsibilities.
The carpenter checks follow exact registered immutable product paths/revisions
and complete current outfit keys rather than obsolete filenames/counts.
A fresh80-item canonical run is still required after this last runtime change;
the earlier32-case success is retained with its own source fingerprint, not
silently assigned to the changed source. [S213]

The fresh run subsequently earns its own result: build,195 domain cases and
thirty-three browser journeys, including that newly shared actual tucked
download. Its fingerprint begins `f1fd7994`, distinct from the earlier green.
Support source `39f0971` is also pushed, but the root inventory still has70
garments. An intentional skip-ci marker prevents automatic mixed-pending
selection; the explicit brown-only Action passes planning and preparation
and is validating at readback. Neither fact is deployment. Keep each
subsequent request serialized against the actual updated main, and derive
new online dates only after successful Pages publications. [S214]

### A golden image can expose disagreement before deployment

The blue carpenter request supplies a small worked failure. The first hosted
Action passed planning and preparation, then failed the browser pixel gate
with mean RGB difference2.3915520833333335 against an unchanged0.25 limit.
Running the same case locally reproduced exactly that value. Both images
loaded; the disagreement was preparation using exposure0.68 while the
registered carpenter base and browser used0.95. [S208]

The repair makes Python consume the base's `colourScale`, with0.68 retained
when the setting is absent. It does not darken the working browser image or
increase the permitted difference. Five sweatshirt previews and all product
editions stay byte-identical;98 distinct carpenter previews change, represented
by110 metadata rows because some private aliases share pictures. Recipe order
and other per-key metadata stay unchanged. A new review and non-draft
reproduction bind those changed bytes before all four scoped blue desktop/
phone journeys pass. The original failed run still did not publish. [S208]

**Prediction:** should a different base without `colourScale` receive0.95?
No: absence preserves0.68. A shared preparer must honor each registered base
rather than make every image inherit the latest garment's correction. The
focused regression also preserves alpha and pixels outside garment masks.
Passing that test cannot replace full photographic review or source-bound
hosted qualification.

### A parallel request does not widen a recipe

Two new requests expose a boundary before the release gate even begins.
The Konoha Leaf tee has a cream/beige body, forest sleeves/collar/cuffs and
fixed embroidered leaf. The Alien Force jacket has its own asymmetric white
markings and a closed standalone costume contract. They can be prepared
in parallel, but their legal recipes and production authority must not be
merged into one permissive garment cross-product. At this checkpoint both
are requests under isolated implementation, not qualified inventory. [S187, S188]

**Worked example:** consider the new tee beneath the new jacket. Ordinary
real-world layering is insufficient evidence of an allowed application recipe.
Konoha may sit beneath compatible genuine owned shackets/jackets, but that
general permission does not override the Alien Force owner's explicit
standalone/no-inner restriction. Reject this proposed pair before counting
coverage or authoring a score. A board renderer can display an arrangement
without making the arrangement a legal selection.

The Alien Force request independently fixes ONLY Dark Blue Cargo jeans and
Black Cargo Jeans; the worker must resolve those names to existing owned IDs.
Its explicit one-photograph authority allows both selections to share unchanged
model pixels, not private identities. Selecting the second bottom must still
change the actual ordered garment identity, rating/board/export keys and
retained-geometry disclosure. A recolour, extra hem or inner would enlarge
the owner's exception rather than complete it. [S188]

The later worker reports resolve those two IDs as `indigo-cargo-jeans` and
`black-cargos`, with new garment `ben-10-alien-force-jacket`. Separately, the
Konoha worker derives twelve bottoms times two standalone hems plus five open
shackets:84 exact variants within72 ordered garment groups. This arithmetic
is a useful coverage plan, not proof that84 judgments, products or routes
already pass. Keep the candidate plan attributed until the actual final
source/assessment/asset/test receipt joins it. [S189]

**Changed-condition retry:** a newly supplied personal rating reaches3/5 for a
Konoha recipe. That does not inherit the jacket's one-photo exception or start
automatic image generation. The ordinary durable exact-rating plus separate
production-authority gate still applies. Conversely, an unrated Alien Force
pair is governed by its explicit item-specific production exception, not an
invented personal rating. Keep both authorities attributable and narrow.

The requested Alien Force frame also has testable content beyond image load:
full body from a high camera nearer the face, crossed-wrist activation, correct
Omnitrix and green emitted light, with complete shoes and readable markings.
The prop is not owned inventory. Neither the requested pose nor an eventual
clothing/anatomy/framing review reopens the paused pose-uniqueness audit.
No actual new photograph or visual-review success is claimed here. [S188]

The later asset milestone supplies a concrete correction to that initial
state. The first Alien Force photo clips the hair and is rejected; the parent
then reports a reviewed1086×1448 refinement with full head/body/shoes, wrist
activation, the correct watch and green emitted light. The three600×800
garment-only products are separately reviewed. Reuse that one black-denim
photograph unchanged for both legal bottoms; do not turn a refinement into
a second selectable picture. The receipt's nested extraction-review field
still says pending despite the parent's later/top-level review: record and
reconcile that inconsistency rather than claiming the receipt was uniformly
green. None of this is application qualification or human acceptance. [S190]

Konoha has only the parent's generated-product-master milestone so far;
its reusable-template worker is not producing new exact-outfit editorials.
A parallel image's success cannot qualify the tee's unfinished templates,
authored assessment ledger or integrated application routes. [S190]

The first Ben implementation handoff reinforces the same boundary. Both
legal keys and their two v37 authored judgments are reported implemented,
yet the full domain invocation catches missing `opaqueSourceSHA256` in the
new transparent-manifest row. An image that decodes is still not a complete
provenance join. Preserve the existing assertion and repair the actual new
row before fresh qualification; no full-run totals are supplied. A later
effect-v2 photograph also supersedes the initially reviewed pixels, while
its effect review remains pending. Hash identity and earlier asset review
cannot transfer visual acceptance to a changed picture. [S191]

The later owner correction makes the image acceptance criterion explicit:
green spread-wing references, then an all-green, defined skeletal and
see-through hologram. Reject the first opaque blue/black figure rather than
calling its silhouette sufficient. The parent reports reviewing the refined
full1086×1448 v3: translucent skeletal moth wings, protected original skin/watch,
readable face/clothing/device and complete shoes. Its receipt records zero
changed pixels outside the effect mask, and independent hash/dimension
readback identifies the new active image. That NEW review closes the effect
gap without pretending v1/v2 had passed it. The one-photo/no-recolour recipe
and pending application/provenance/publication gates remain unchanged. [S192]

The Konoha handoff then illustrates why a useful implementation checkpoint
must retain failing evidence. Its actual receipt joins84 variants, the
expected72 groups, and unchanged old-key membership. Typecheck and fourteen
selected guards pass across two reports, but those reports also have six
and92 filtered/pending tests. The explicit completeness gate fails because
the84-row authored ledger is still empty; an earlier broad diagnostic has
68 passes and63 failures. Calling the selected guards qualification would
erase the condition that still prevents ordinary recommendation/export
paths from working. A discovered browser case is not an executed case, and
nine registered templates are not nine visually reviewed images. [S193]

The next asset handoff supplies a particularly useful failed assumption.
Konoha's three products and nine photographic bases arrive with zero changed
pixels outside the top mask, yet two untucked backgrounds look corrupt.
They are initially attributed to inherited damage while the parent
investigates same-frame historical originals without touching old files.
That attribution is not established by RGB equality and is later disproved;
keep this initial report dated rather than teaching it as current source
corruption. [S194, S197]

The originals are valid RGBA images. Converting them to RGB discards source
transparency and exposes stretched hidden colour data. An outside-mask RGB
comparison can still pass while the lost alpha changes what is visible.
Fix only the two new outputs and their registry/provenance to retain RGBA,
then compare all four channels and verify unchanged alpha. The parent reports
all nine passing those checks and actual corrected light/dark review; minor
base-contour/rim limits stay disclosed. No historical image repair or new
generation is needed. This is a more useful resolution than silently
renaming a false inherited-corruption story as a successful restoration.
Final authored-ledger/combined qualification/publication gates remain. [S197]

For Ben, the parent independently verifies that the final lossless WebP has
the reviewed PNG's decoded pixels and removes older untracked public attempts
only after private byte equality. This preserves the connection between
review and the active encoding. It does not repair application provenance,
run browser/export checks or create a release. The84 Konoha judgments are
being authored in parallel, not inferred from any of these image metrics.
Both garments still need final integrated qualification and separately
authorized publication. [S194]

The owner then asks for the Ben exception in the root contributor contract,
so a future maintainer need not infer authority from an image's existence.
Add a separate Ben-only paragraph with the two real IDs, one unchanged
fixed photo, independent private/board/export identities and display-prop
limits. Preserve the existing Naruto/Kakashi exception, general readable
durable3/5-plus-separate-authority gate and pose-check pause verbatim.
This explicit source-contract update records scope; it is not evidence that
the application has shipped or a repeal of the ordinary gate. [S195]

Ben's actual implementation handoff later has a successful build, eight
selected domain cases and two exact browser journeys, with zero browser
skips, unexpected results, flakes or errors. The journeys exercise separate
test ratings, source-equal canvases and both exports; their stars are
disposable test data, not the owner's ratings. Preserve97 unselected domain
cases and the earlier159-pass/eight-failure complete invocation, including
four unchanged-deadline export timeouts and the unresolved parent manifest
binding. The canonical gate is still open. [S196]

Its isolated68-garment census also cannot be copied into the public README:
the separate Konoha candidate reports its own68-garment world from the same
67-garment baseline. A merged release needs an actual joined identity
audit and qualified census, not the arithmetic appearance of two successful
workers. Keep the requested showcase image bytes/paths and wait for that
final evidence before changing advertised counts or new-item claims.

The later joined audit supplies the missing relationship, not the final
release. At19:27:03.629IST the parent reports three explicit union-resolved
text conflicts and passing combined TypeScript checking. The inspected
runtime audit separates69 garments,2604 catalogue groups,2930 variants,
2537 supported variants and3003 source keys. Naming each set matters:
substituting any one as "all outfits" would change the claim. Exact-set joins
contain Konoha84 variants/72 groups/nine template families and Ben two/two/
one, with zero missing or unexpected keys. [S198]

The companion asset audit proves a different invariant: all67 historical
products in each of three editions,55 templates and51 revision entries
remain unchanged. The result has69 products per edition, ten new templates
and six new revisions. Ben's missing source hash is fixed per parent;
neither that repair nor these set/identity checks executes the canonical
suite. The84 Konoha judgments are still being authored. Prepare the new
document editions, but wait for the parent local gate before heavy rendering:
parallelism should not make document production contend with the
qualification it is meant to describe. Published counts still wait. [S198]

At the next recording checkpoint the parent receives all84 metadata-led
judgments,43 recommended and41 held, under edition
`valet-fashion-v37-konoha-leaf`. Receipt is not owner rating: none of those
labels creates saved personal stars or new editorial authority. The parent
reports a dispatcher correction/regression preventing false
denim-precorrection/pending labels, freezes the registration script for
the candidate fingerprint and starts canonical batched onboarding for both
IDs. There is still no supplied gate result. This is the point to stop
changing runtime inputs, not to infer the outcome from the prepared ledger
or start contending heavy renders. [S199]

The first canonical attempt then fails14 cases; the second passes172 of173.
The parent reports repairs to artwork eligibility while retaining the old
ten curated entries, exact authored-note prefixes and a missing product
source. All84 point tuples and statuses stay unchanged; the final ledger
gets its own hash while the original author's hash is retained. The final
failure exposes a mistaken equation: an aesthetic recommendation need not
be an artwork-backed member of the old curated edit. Require artwork in
that predicate and keep the unchanged-old-ten assertion; a rerun must still
prove the corrected boundary. Do not silently call172/173 success. [S200]

An independent owner decision changes the active image at this same
checkpoint: use the exact original generated `image-7cffc7b383fc0a2e.png`,
not the later local composite. Its v4 lossless WebP has a new verified byte
identity. The parent's pixel-equality claim belongs to that conversion;
the previous composite's outside-mask-zero proof does not transfer to it.
Approval is image-variant-only. This is the same evidence discipline as the
alpha diagnosis: tie a claim to the representation actually checked, not to
a visually related predecessor or an approved-but-different operation.
The script stays frozen and heavy renders wait for successful qualification.
[S200]

The following174-unit attempt has no logical assertion failures, yet two
unchanged5000ms deadlines still fail: Today candidate17.7s and historical
raster hashing6.94s. The same assertions pass in3382/1124ms when selected
with one worker. CPU84–91% describes the shared-host observation; it does
not isolate a cause or justify touching unrelated processes. The parent
adds a canonical `--domain-workers` choice restricted to1/2, defaulting to
the existing npm two-worker behavior. Keep all five stages, case coverage
and thresholds; record the choice in the receipt. A slower concurrency
setting is an operational input, not a smaller proof obligation. [S201]

The export repair addresses repeated public metadata construction rather
than hiding the timeouts. Cache the public snapshot only with complete
authored-source invalidation, return defensive clones and derive private
choices, ratings and photos freshly. Otherwise a cached recommendation
could survive withdrawn authority, a caller could mutate another export,
or a private update could disappear. Seven focused regressions include
those mutation/authority boundaries and prior export-timeout cases. A
four-call diagnostic keeps3003 rows while observed timings change from
1848/1087/6125/10418ms to1066/200/138/157ms. This is a shared-host sample,
not a transferable throughput benchmark. Preserve the readonly-test-mutation
build failure and its `Reflect.set` correction separately: focused tests
are not a new successful full build. The next complete canonical run
selects one worker, and heavy rendering still waits for its result. [S201]

The first one-worker launch exposes a configuration mistake before any
assertion runs: appending a flag gives Vitest duplicate `--maxWorkers [2,1]`.
Record a launch rejection, not a failing serial suite. The parent introduces
portable `scripts\test-domain.mjs`, keeps the four npm selectors/default2
and lets the canonical runner set `VALET_DOMAIN_WORKERS` only for the domain
stage with CLI1/2 validation. All12 runner guards pass; candidate package and
wrapper now belong to the changed source identity. The fresh complete
serial gate is running, not passed. A worker-count design is not qualified
merely because its command line was intended to select one. [S202]

The eventual README contract also becomes more precise. Preserve five
requested subjects—Spider-Man, Omnitrix, shackets, hoodies and skateboarder—
rather than treating every old image path as immutable. The owner permits
the accepted latest Ben photo for the Omnitrix subject, without new
generation. This later explicit direction narrows the earlier path-preserving
assumption; changing the picture must still wait for successful qualification,
keep the other subjects and avoid inventing captures or public counts. [S202]

The20:22 parent receipt finally reports the build, all174 units, environment
and eight browser cases green, including both real garment journeys.
Keep fixture scope precise: Konoha is excluded only from the unrelated
Actions/private-PNG specification, not from its own browser proof. Two
existing product-URL regexes now admit digits for `ben-10`. These narrow
fixture corrections do not erase the remaining full-board pagination/
decode failure at the unchanged120-second limit. The parent investigates
that bottleneck; no deadline is relaxed. A green build and real new-item
journeys are progress, not the missing whole-board result. Root remains
unpromoted/unpublished, owner-selected original Ben v4 stays active and
document renders remain held. [S203]

The board diagnosis then locates an avoidable repeated boundary: reading
four DOM filter values for every one of2930 recipes. Read those values
once per refresh instead. The parent reports all2604 boards decoding in90s
under the unchanged120s deadline. A different ratings hotspot precomputes
immutable authored rank per existing alias, with25 life/insights tests
passing5.66s and no private-state cache. These are bounded public-input
optimizations, not permission to freeze personal choices or change aliases.
[S204]

The next obstacle is less conclusive: late export cases cross5s in the
last full attempt despite prior passes. Eight diagnostic full19.6MB exports
take95–138ms warm while heap grows122→290MiB. Those measurements alone
do not establish a memory or garbage-collection cause. Record the current
complete run's process-local `NODE_OPTIONS=--max-old-space-size=768` and
domain1 choice without implying shared/default changes, relaxed assertions
or a successful outcome. Defaults, coverage and deadlines remain unchanged;
heavy rendering stays held until the gate supplies its own result. [S204]

The final canonical receipt supplies that result: all five scoped stages
pass—build,174 units, environment1, garment12 and tools1—finishing at
15:23:10.139Z with frozen input `d9a00f45…c3939`. The three actual browser
reports have14 expected passes and no skipped, unexpected or flaky results
or errors. Its status is `local-integration-passed`; `fullSuitePassed`
and delivery/public-site fields remain false at the local cutoff. Preserve
that scope instead of relabelling a garment-integration gate as hosted
full-suite success. [S205]

The last board correction keeps every one of2604 cards and every DOM
image load, exact piece, dimension and URL, but decodes a shared raster
once rather than thousands of times. This separates identity coverage from
repeated work without relaxing the120s deadline. The parent then promotes
62 intended files/12,763,373bytes with existing runtimes/root dist protected
and publishes70-file source `a3cdb02`; local Git HEAD agrees. Source push is
still not Pages deployment. [S205]

New documentation can now be frozen and rendered while hosted qualification
has its own timeline. Preserve the204-scene predecessor, then record the
actual green/publication scene, not a retrospective success injected into
earlier failed attempts. Refresh the five README subjects with exact selected
Ben v4 and honest earlier-capture captions; do not generate new photographs,
invent69-garment screenshots or collapse69 garments/2604 groups/2930 variants/
2537 supported variants/3003 source keys into one ambiguous total. New
artifact hashes and native/offline/visual receipts remain independent of
application and owner-acceptance evidence. [S205]

The later hosted run51368400856 demonstrates why that separation matters:
two shards expose the same stale pleated-board assertion,188 expected versus
194 actual after six Konoha groups per bottom. The parent reports both exact
beige/navy local retests pass27.3s/25.1s, then publishes only the one-line test
correction as924c3c7, leaving application codea3cdb02. That is two executed
retests, not the six journeys initially proposed or a hosted all-green result.
Frozen book/journal editions keep their earlier cutoffs; living evidence
records the failure/correction while Pages/public verification stays pending.
[S206]

The owner chose Agency subagents expecting faster work after Conductor's
readiness preview, connection check and ignored draft YAML. Production never
started in Conductor. Without comparable executed receipts, calling this a
failed production run or a measured speedup would invent evidence. Parallel
preparation still needs one joined exact-source qualification and honest
incomplete asset/assessment/test/publication gates. New PDF editions wait
for final implementation receipts, rather than freezing a success-shaped
account while production is still underway. [S187]

One earlier administrative correction is already evidenced: Git `8b59eed`
contains the preceding sixteen-file documentation closeout and local
`origin/main` contains that commit. The current index must no longer call
those files uncommitted. Preserve the older scene's contemporary uncertainty
and the frozen PDFs instead of rewriting their past; the docs-only commit
does not inherit or replace application `f20d363` qualification. [S186]

<a id="ch05-konoha-alien-q01"></a>
**CH05-KONOHA-ALIEN-Q01.** Why is the Konoha-under-Alien-Force pair illegal,
and why may two permitted Alien Force bottoms share pixels but not rating keys?
[Attempt it before reading the explanation.](#ch05-konoha-alien-a01)

<a id="ch05-konoha-alien-a01"></a>
**CH05-KONOHA-ALIEN-A01.** The jacket's narrower explicit no-inner rule wins
over general outer compatibility. Its one-photo exception changes presentation
only: the two actual owned selections remain different compositions, so sharing
their private rating/export keys would corrupt the owner's choices. Verify the
actual resolved IDs and both independent selection paths; image equality alone
cannot establish this behavior.
[Return to the question.](#ch05-konoha-alien-q01)

### A named construction must survive its photograph

The next owner correction exposes a different limit of a green delivery gate.
At15:39:46.138IST on23December, the owner reports that all six existing Pleated
Joggers lack defining sewn vertical front-leg pintucks, and asks for much darker
olive/navy. Their baseline metadata says "pintuck / crease detailing". That
ambiguity does not make an ordinary pressed crease an adequate replacement
for a raised sewn ridge. Source names and successful image decoding can agree
while the pictured construction is wrong. [S174]

**Worked example:** start with the existing navy identity. Recolouring the same
smooth product master to a darker navy changes its palette but cannot add the
missing sewn structure. First obtain and inspect a garment-only photographic
master with readable raised ridges down both front legs. Only then derive
the six existing colour products. For existing model previews, keep the
photographs and correct only masked garment regions; unmasked-pixel equality
protects the face, hands and setting, but does not prove that the new garment
ridge looks sewn. The picture still needs bounded clothing/anatomy/framing/shoe
review, without restarting paused pose-uniqueness checks. [S174]

**Changed-condition retry:** a corrected dark olive preview has the right
construction, but its palette now has less separation from one top. Keep its
garment ID and the owner's stored personal rating. Review any affected authored
fashion judgment explicitly for that exact combination rather than applying a
hex-distance penalty or copying one score across the family. Neither changing
an image nor publishing reviewed source authorizes a new outfit editorial.
The candidate's asset checks, application qualification, new document editions
and actual main/public delivery remain pending at this source cutoff. [S174]

The later production report tests that distinction in the actual pictures.
A native1086x1448 product master and all18 derivatives receive bounded review,
including native seam crops; candidate navy/olive become `#141b2c`/`#2e3425`.
But projecting a sampled product ridge onto the old model pixels fails twice:
first it creates over-contrasted black lower-leg lines, then it wanders and
wiggles unlike sewing. Preserving the photograph is necessary, but drawing a
convincing fabric feature is not established by that preservation. Both
prototypes remain rejected. [S175]

The replacement edits one existing reusable grey-jogger photograph, retaining
its pose and composition. The parent reports that the native edit now looks
like continuous same-fabric sewn ridges. Compositing its corrected photographic
cloth through the nine existing bottom masks, restoring every unmasked original
pixel, remains the integration boundary awaiting hashes and qualification.
This is generic template construction repair, not thousands of new exact-outfit
editorials or new personal ratings. The production finding advances the
explanation without borrowing a successful test or publication outcome. [S175]

The owner then sharpens the appearance requirement: the joggers should crease
like trousers from that pleat. Keep the jogger waist and open hems, but inspect
whether the sewn line creates a long front fold/drape rather than remaining
a flat stitch mark. That later requirement reopens production; earlier seam
review cannot silently become approval of a newly specified fold. [S176]

The broader cloth composite also teaches a second isolation boundary. The old
bottom masks are approximate, so source floor/crotch pixels can contaminate
regions that are technically inside the mask. Equality outside the mask cannot
detect that mistake. The parent reports removing those artifacts by limiting
the source to photographic front-seam strips and intersecting their footprint
with the original bottom masks. Both the replacement material and the target
region need a meaningful boundary. This bounded artifact correction still
does not prove the revised drape. [S176]

Preserve the actual test result while production changes: the earlier build
passes, the domain stage finishes163 tests with160 passes and three failures,
and browser stages do not run. A stop request arrives after the failure receipt.
Calling that command interrupted would erase evidence just as calling it
green would. Failure diagnosis and a successful new revised-asset qualification
remain pending; document rendering waits for that milestone. [S176]

The next clarification adds a presentation choice without changing the product.
The owner wants waist cords hidden inside the waistband in every model preview
and style thumbnail, across six colours and all tucked/untucked/layered routes.
Garment-only products still show their confirmed drawstring construction.
Concealment is how the owner intends to wear the existing joggers, not removal
of a construction detail or evidence that an outfit was actually worn. [S177]

A new master is now being made from the original clean model photograph for
both the long front fold and hidden cords. The current candidate has not yet
been regenerated or qualified for those latest requirements; do not reuse
the narrower seam-strip success as a broader compliance claim. The three
domain failures are now identified as5000ms timeouts, not failed assertions.
Keep those gates unchanged while investigating the cause and qualifying the
revised source. Earlier uncertainty is resolved only to that failure class,
not into an invented root cause or green release. [S177]

The final producer report supplies stronger, narrower checks: two Python tests
against actual assets pass, preserving pixels outside the bounded repair,
concealing former white cords and darkening olive/navy versus rejected swatches.
Across54 offline samples, minimum seam contrast5.8596 clears the unchanged4.8
gate. The reported score edits retain1,074 reviews/tuple identities at3,235,888
bytes,42.49% smaller than the earlier verbose file. Neither file size nor a
contrast threshold substitutes for complete route behavior or a subjective
drape review. [S178]

Two full local qualification attempts each build but finish domains160/163.
Different pre-existing export tests exceed the same five-second gate; a serial
diagnostic finishes111/112 with a different failing test again. Do not combine
their passing subsets into one successful suite. No assertions fail and no
timeouts change. A three-second sample observes competing unowned Node/Copilot
CPU work, but does not establish a root cause or authorize stopping it. Scoped
real-browser qualification is next; the complete hosted Node22 suite remains
the deployment gate. New book/journal editions wait for actual browser evidence,
not the producer's completion statement alone. [S178]

Actual browser evidence then supplies seven passing six-colour cases and a
separate two-case environment/tools pass. All54 canvases clear the unchanged
contrast threshold and the checked outside-repair/white-core predicates. Yet
native visual review finds faint drawstring shadow ghosts. The white-only
metric answered whether bright cord cores survived, not whether the darker
cord shape was still visible. A passing proxy must keep its narrower name
when a human-visible counterexample appears. [S179]

The repair grows from5px to13px dilation, with nine source crops reported clean
and a new shadow-neighbourhood regression. Those are new source bytes; the
earlier seven-case pass cannot qualify them. The updated54-browser rerun and
final visual review remain pending before document production. Preserve the
broader inventory attempt's five passes,120-second existing full-board-decode
timeout and12 unrun tests, plus the missing JSON import attribute corrected
before the scoped pass. None of these separate receipts means every local
test is green, and no pose audit is resumed. [S179]

The final13px revision earns its own seven-case Edge pass, all54 actual
canvases and parent review of the54-view and native-fold contacts. No dangling
cords or ghost loops remain in that bounded review; long sewn front folds and
dark olive/navy are visible. Actual audit values are minimum contrast5.8596,
zero outside-runtime/repair changes and zero white cords. Two Python asset
tests and eleven jogger domains pass separately. Keep the visual finding
beside the metric that previously missed it; neither alone should inherit the
other's authority. [S180]

This is the documentation-production milestone, not an invented complete local
suite. The broad timeout attempts remain failures. The owner directs deployment
first, so the parent publishes reviewed source for the complete hosted Node22
gate rather than weakening a local deadline or interrupting other users'
processes. New private book/journal editions may freeze this bounded account,
but issue113 remains open until actual deployment. Their PDF reviews will be
separate from hosted qualification, public-byte readback, owner appearance
acceptance and the still-paused pose-uniqueness exercise. [S180]

The later result earns a release statement of its own. Exact sourcef65af8d/
Website51323299172 completes build, all eight browser shards and source-guarded
deployment at11:59:38Z. The parent joins all275 executed identities once; actual
public HTML selects both qualified bundles and all59 changed assets agree,
with three explicit JSON newline allowances. Actual-public image verification
then admits38 new and18 revised rasters into a1,041-image local registry.
That metadata and the new documentation are another source checkpoint, not
proof that a second source has already passed. Keep issue113 open through its
unchanged complete Website gate and final public/custody follow-up. At this
recording checkpoint the seven-case actual-public browser journey is still
running. The new PDF editions retain their earlier cutoffs; this follow-up is
living prose, not a retroactive PDF release receipt. [S181]

The real-public browser journey then supplies its own seven-case pass rather
than borrowing hosted success: no skipped, unexpected or flaky cases and no
report errors. The parent records54 canvases and private/Saved/reload/Compare/
export/mobile/visible-failure coverage, with six registry image tests also
passing. Exact parity against the54 locally reviewed PNGs is still being
checked. Registry/docs staging can now proceed as a new checkpoint; the
unchanged second source-bound Website gate and cleanup still precede closing
issue113. This is another living-only evidence layer, not a new PDF or human
appearance acceptance. [S182]

The next checkpoint resolves parity and storage independently: the parent
confirms all54 public PNGs byte-identical to the reviewed local outputs, then
cleans only the reviewed disposable copies. All1,041 root canonical rasters
are absent;24 nested indexes and948 protected root-dist hashes remain unchanged.
Actual localhost redirects are followed through pinned real200/hash/CORS
responses, rather than treating a localhost URL as proof of remote custody.
No new visual approval follows from equality, and no permission to delete
private or nested source follows from successful cleanup. The remaining
registry/docs checkpoint still needs its own unchanged complete Website gate
and public follow-up before issue113 closes. [S183]

The parent separates the expensive next gate from document timing by publishing
only the verified image registry asf20d363. Exact Website51329101333 is now
running with unchanged app/test/public/workflow/dependency inputs; the16
documentation/tracking files remain unstaged until that deployment ends.
First-source success is not a second-source result. The same handoff explicitly
confirms preserved identity/photo-override/export compatibility and the scoped
1,074-entry authored review:317 earlier point tuples changed, later cord repair
and compaction zero. Completing those checks does not grant this documentation
author new scoring or editorial authority. [S184]

The second gate now earns its own complete result: exactf20d363 executes all
275 identities once across eight successful shards and deploys at12:34:18Z.
Actual public bundles/59 assets and all1,041 registered images verify; the
final registry images array equals committed metadata. Keep the admittedf65
pin and save finalf20 proof separately rather than creating an endless
self-referencing metadata commit. A final zero-copy cleanup and preserved
index/dist/absence checks close custody. The upcoming16-file docs-only
publication is not a new qualified app source, and the frozen PDFs do not gain
this later outcome retroactively. Complete the managed tracking closure from
real evidence, preserving failed local attempts and human-acceptance limits.
[S185]

<a id="ch05-q-pintuck"></a>
**CH05-Q-PINTUCK.** A darker product decodes correctly and every unmasked model pixel
matches. Does that establish the owner's sewn-pintuck correction?
[Attempt this before reading the explanation.](#ch05-a-pintuck)

<a id="ch05-a-pintuck"></a>
**CH05-A-PINTUCK.** No. Those checks establish image availability and mask containment,
not the required raised sewn fabric feature inside the mask. Inspect the
corrected construction and the actual dark palette, then qualify identity,
private overrides, exports and runtime separately. Preserve prior frozen
document bytes until a separately rendered/reviewed edition exists.
[Return to CH05-Q-PINTUCK.](#ch05-q-pintuck)

### A delivered application is not the next documentation release

At the 23 December checkpoint, repository HEAD is `4cd9daf`, while the delivered
application is `ca7f087`. Website run `51234832342` succeeds only after one
unchanged-source failed-job rerun. Its first attempt has 265 passes, one timeout
and nine unrun cases; the final selected reports cover all 275 exact identities.
Keep both observations. Ninety-five public assets are checked against source:
90 byte-exact and five JSON files differing only by the recorded newline rule.
Neither the rerun nor newline normalization permits forgiving arbitrary
differences. [S169]

The thin working checkout deliberately lacks 1,003 registered canonical rasters.
A copied localhost image URL can still recover pinned public bytes through its
redirect. That distinction matters when producing documentation: running a root
npm hook can restore the images and undo the verified local-space result.
Documentation production should use its direct renderer and the separately
allowlisted `docs/assets` figures, not restore or prune application images.
No new garment or photograph is needed to tell this release story. [S168-S170]

The owner's next request is to publish all work and refresh the root showcase.
The planned dark, image-only sequence reuses the exact webshooter photograph,
Omnitrix, shackets, hoodies and skateboarder, alongside fresh interface captures.
It authorizes no new model art. This is a new documentation/publication task,
not evidence that its README pages have already rendered or reached GitHub.
Preserve the deployed 67-garment application and leave the new release pending
until its own source, render and delivery receipts arrive. [S170]

The later parent handoff supplies those local render receipts, not final
publication: six actual-public Edge captures show 67 garments and ten families,
and five versioned `20261223` pages assemble Webline webshooters, Omnitrix, navy
shacket, light-blue hoodie and the existing skateboarder. The closing-section
overlap is corrected before the final render. The parent's actual visual scope
is the all-five contact sheet and native pages1/5; the remaining native pages
are not silently added to that review claim. Old artwork remains intact and no
image generation occurred. The upcoming exact-source push is still pending.
[S171]

The next boundary is now crossed by exact `57a769c` /
Website51244219407. All275 selected browser identities execute once across
eight successful shards and deployment succeeds. Independent public checks
match the hosted bundles and95 changed assets;15 actual GitHub-main
README-related files match their committed bytes. Those are different
comparisons: application delivery does not prove a README raster is current,
and a current README does not qualify application behavior. The journal's
separate strict adapter also produces a443-page private edition after ten
local regressions; neither that local suite nor the PDF is relabelled as a
hosted Python job or public document download. Preserve the frozen book's
earlier cutoff while adding this later receipt to the living source. [S172]

The tooling follow-up `f4a3880` has its own complete Website51248683214 gate:
275 exact browser identities, eight successful shards and deployment at
04:58:00Z, followed by actual public comparisons. No application/browser input
changed, but that is a reason to compare identities, not to label a queued run
successful. Final custody still finds1,003 canonical rasters absent and the
original preview serving pinned remote charcoal bytes. Append the actual
publication to the living journal only after freezing its production input;
keep the earlier173-scene PDF unchanged when the source reaches174. A later
receipt is not permission to rewrite an edition's evidence cutoff. [S173]

**Worked retry:** suppose the application workflow is green, but the README
still shows the old 42-piece Collection. The application receipt proves delivery
of application bytes; it does not refresh the screenshot. Capture the current
interface in a disposable context, bind the selected existing art and resulting
showcase pages to their sources, inspect the actual pages, then verify the
published README and image bytes separately. If a render fails, retain the
previous edition and describe the failure rather than relabelling it current.

<a id="ch05-q06"></a>
**CH05-Q06.** Does a successful unchanged-source failed-job rerun erase the first
timeout, or authorize calling newly edited documentation published?
[Attempt this before reading the explanation.](#ch05-a06)

<a id="ch05-a06"></a>
**CH05-A06.** Neither. It completes the selected application gate while preserving
the failed attempt. Documentation sources, rendered bytes, review and publication
are separate evidence boundaries; each new artifact needs its own receipt.
[Return to CH05-Q06.](#ch05-q06)

### A named costume still has to fit a narrow card

The first Cosplay release passes221 browser cases but correctly stops at the
320px formatting census. Two long garment names need84px inside78px cards.
The twelve reports repeat those same two defects across both themes and three
Collection states; they are not twelve unrelated failures. Deployment stays
blocked. A focused reproduction must first open Collection: measuring its
hidden labels returns zero width and tests the wrong condition. [S157]

Keep the complete names, font size and card geometry. Allow the garment-name
text to wrap within its available width instead of clipping it, shortening the
identity or increasing the formatting tolerance. The new both-theme regression
fails84-versus78 against the original artifact, then passes with the repair.
All fourteen Cosplay and complete-formatting/failure journeys pass together;
that local result still does not replace the next complete hosted gate. [S157]

The successful212-case browser stage takes24.5 minutes with one worker. Adding
several browsers to that same machine would share CPU and memory, which matters
for photographic canvases. Instead, build once, upload the Pages archive, and
let independent Windows jobs download and extract that exact archive. Each gets its
own checkout, browser, filesystem and4178 preview server. The same port on independent
machines is not a shared listener. Chromium remains the hosted browser; local
Edge qualification stays single-worker. [S152]

```mermaid
flowchart TD
  B[Build and domain / workflow guards] --> A[One Pages artifact]
  A --> S[Eight isolated browser jobs:1/8 through8/8]
  S --> G[Every shard succeeds]
  G --> C[Reject stale main]
  C --> D[Deploy that same artifact]
```

Set `fullyParallel` only in CI so Playwright partitions individual tests rather
than leaving a large file on one slow shard. Retaining `workers:1` is deliberate:
there are eight workers across eight independent runners, not eight competing
browsers on each. Inspect shared-state assumptions first. Here each test owns
its page/context, the cross-origin server binds port0, and generated sweatshirt
captures use exact outfit keys; no serial/beforeAll chain was found.

**Worked check:** discover the unsharded functional list and all actual
CI shard lists. Their identities must be pairwise disjoint and their union
must equal the complete list, not merely have the same total. This source has
213 identities, initially split54/53/53/53; the extra case versus the previous release
is the new smooth-hoodie regression. One worker or a printed matrix alone does
not prove that partition.

**Changed-condition retry:** shard2 fails. `fail-fast:false` lets the others
finish and retain independent diagnostic evidence, but `deploy.needs` includes
both build and the complete browser matrix. Do not add `always()` or
`continue-on-error` to publish around a failed shard. The existing per-shard
first-failure policy, zero retries, visual-audit exclusion and stale-source
guard remain unchanged.

The prior build job takes27m48s, including2m19s browser installation. More
shards divide browser work, not checkout/install/artifact overhead or the
longest individual case. Measure the first complete hosted run before claiming
a numeric speedup; balanced counts are not measured balanced durations. [S152]

### The last green check is not necessarily the most testing

The first four-job release passes all213 cases. Its build-start-to-deployment
time is15m36s versus28m13s for the preceding serial release. But when the owner
points at shard2 still running, test duration alone gives the wrong explanation:
shard2's test step takes9m43s, while shard4's takes10m14s. Shard2 begins testing
72 seconds later because its setup takes longer. End-to-end latency includes
queueing, installation and artifact restoration, not just assertions. [S153]

The next refinement uses eight jobs. Actual Playwright discovery proves the
same213 identities split27/27/27/27/27/26/26/26 without loss or repetition.
That halves the largest *case group*, not a proven largest individual test:
the old aggregate reporter does not identify individual durations. Add a scoped
JSON report per shard and retain it on success as well as failure. The original
all-shard deployment gate, one worker per runner and zero retries stay intact.

**Prediction:** will eight shards necessarily halve15m36s? No. A long individual
test remains indivisible, runner setup can overlap imperfectly, and counts do
not encode cost. Use the actual per-test JSON durations and hosted critical
path before choosing another split. The eight-job result is not yet a measured
speedup at this source checkpoint. [S153]

### A timeout belongs to the whole scenario

The first eight-job run is rejected, not a faster successful release:211 pass,
one fails and one is not run after the first failure. Its Collection case checks
all48 garment layouts, then native Home, wheel, PageDown, focus and Enter within
one30-second budget. The last reported await is focus; this does not establish
that focus itself consumed30 seconds. No focus handler was found on the gallery,
and the error is the whole-test deadline. Do not diagnose from the final line
alone or raise that deadline to make the gate green. [S154]

Split by independent responsibility instead: six viewport cases still tour and
check every garment, while six fresh-context cases independently establish the
bottom-of-gallery state and verify every native keyboard/wheel/selection/scroll
invariant. Font and hit-target assertions stay with the layout tour. Nothing is
shared between cases, no original assertion disappears, and both keep the
original deadline. All twelve affected local cases pass1.3m; actual discovery
now accounts for219 cases, grouped28/28/28/27/27/27/27/27.

The earlier four-job success remains the public release. A local repair is not
its replacement complete hosted result. The retained per-test reports also
identify a separate116.517-second formatting case; that cost is evidence for a
future scoped refinement, not permission to change unrelated assertions in this
deadline repair. [S154]

### Close the loop with executed identities and actual latency

The replacement f909829 release now passes all219 tests and deploys. Download
each of the eight successful JSON reports and join its executed IDs to the
corresponding discovered set, requiring exact equality and one successful,
unretried result per identity. Also check no runner errors, skipped or flaky
results. A green icon alone cannot establish that the intended catalogue ran;
the report join establishes219 exact executions28/28/28/27/27/27/27/27. [S155]

The measured whole pipeline is16m36s, not faster than the first four-job
15m36s, though both are below the preceding serial28m13s. Source/test count
and runner conditions differ, so this is not a controlled scaling benchmark.
Most new test steps finish in2m38s-4m50s; shard8 takes10m20s, including one
131.576-second interface-formatting case. More equal-sized partitions have not
balanced actual cost. Keep that negative result instead of claiming an
eightfold improvement or adding unrelated changes to a completed repair.

Finally compare the real public bundles and all24 revised product hashes with
the qualified source and decode each600x800 image in a disposable browser.
The photographic-default follow-up passes as well. Hosted execution, actual
deployment and actual public content are three separately observed outcomes;
none constitutes renewed frozen-document review or human appearance approval. [S155]

## Choose the presentation without changing the outfit

The owner points at a garment board in Compare and an already-working
recoloured model elsewhere. The missing feature is routing, not another
image-generation pipeline. Use the existing shared quick look: an exact
editorial wins; otherwise the exact supported recipe selects a registered
photographic base and garment masks. Compare defaults to this route while
retaining exact-editorial-only and explicit garment-board choices. Styles,
the garment explorer, Saved and automatic suggestions reuse the same
renderer. Individual garment cards stay garment-only, and the intentionally
board/name-only All outfits grid stays unchanged. [S150]

The first hosted run then stops at an obsolete assertion: it expects179
garment boards in the unpictured charcoal-trouser explorer. Update that
specific surface to require179 photographic templates, readiness and no
boards. A related Styles check follows the exact template identity; its
garment raster assertion moves to selected pieces, where product imagery
still belongs. Do not restore an unwanted board to make the test pass, or
remove the underlying garment/export checks. Thirteen early browser passes
and198 unexecuted cases remain an interrupted run, not a complete release.

The photographic default also changes the explorer's work, not just its
markup. A clipped rail can contain179 mounted recipes while showing only a
few cards. `getClientRects()` does not distinguish those offscreen children:
a disposable probe found151 canvases prepared after jumping to the end.
Keep every recipe and name, but draw a template only when its rectangle
intersects the rail. Passive native scrolling draws newly exposed cards;
the rail's resize observer covers newly revealed rows after a layout change.
Apply the bound inside the shared renderer so a later studio-wide refresh
cannot bypass it. This is on-demand drawing, not catalogue pagination.

One earlier phone keyboard-scroll check failed although its screenshot
showed the final card. A fresh probe did not reproduce that failure; eager
drawing is an observed problem, not a proven explanation for that single
scroll result. Retain the native End/scroll assertion and add checks that
offscreen templates remain undrawn and the last exposed template becomes
ready. Do not mask the uncertainty with sleeps or longer timeouts. [S150]

Both model wrappers and canvases must inherit the same viewport-bounded
three-to-four portrait frame as ordinary photographs. Test a real editorial
opposite the light-pink/brown template, then switch to an exact three-piece
board. Focusing and scrolling controls must not move either picture.
A sweatshirt legitimately has one untucked variant: a hidden hem selector
is not a missing keyboard target. Test its visible outfit selector instead.

The owner also removes the text strips covering the images. Delete those
overlays, not the visible decoding errors or the provenance. Accessible
canvas names/descriptions, outside-image notes and exported base limits
continue to distinguish a reused fictional-model approximation from exact
garments or fit. A failed existing editorial must never silently become a
template; a failed template must never silently become a successful board.

Another hosted run reaches53 browser passes before an onboarding test still
requires the removed BASE TEXTURE caption. Find both remaining assertions,
not only the first failed Henley. Require the canvas's accessible base-fabric
description and absence of caption overlays instead; retain every pixel,
hem, layer and export assertion. All ten affected Henley/navy desktop/phone
journeys then pass against the frozen production build. The interrupted
run's158 unexecuted cases remain unqualified, not implicitly passed. [S150]

**Changed-condition retry:** the earlier brighter pink was too saturated.
Lightness and chroma are separate choices. The new low-chroma blush swatch
and three immutable product editions change together, preserving the old
alpha, all non-garment opaque pixels and historical URLs. Independently
reassess only the eight affected outfits as v29; the other32 reviews remain
unchanged. A derivative receipt is not a new native generation or calibrated
dye evidence. Cancel the superseded release before deployment rather than
letting an obsolete interpretation become the public default. [S150]

### Correct the material, not just its lighting

The hoodie products need a different repair from the model previews. The owner
first rejects dark cloudy shading, then rejects the fresh master's heathered
texture: the cloth should be smooth. A softly lit wrong material is still the
wrong material. Generate a second smooth solid garment-only master instead of
blurring the first, which would erase seams and photographic detail along with
the unwanted texture. Keep the failed candidate privately as evidence. [S151]

One reviewed same-construction master supplies four honestly attributed local
colour derivatives at the unchanged inventory swatches. Preserve hood,
drawstrings, kangaroo pocket and natural fold shading; ribbing belongs on the
cuffs and hem, not across the body. Review all twelve opaque, transparent and
white-contour editions. The shared revision resolver changes their UI and both
export references together while original products, private photos, sixteen
outfit identities and assessments stay untouched.

**Changed-condition retry:** the first clean-v2 products already exist locally,
but were never committed. Before replacing them, verify every candidate path
is absent from HEAD and its bytes match the rejected receipts, then archive
those exact files privately. This is not permission to overwrite a previously
published clean-v2 URL. If it is committed or public, create another immutable
revision instead. Build into a separate directory so a concurrently qualifying
main release retains its own frozen assets and identity.

The isolated replacement passes132 domains, six image-tool cases and six
focused browser journeys, including all owned contours, all catalogue boards,
four hoodie decodes, selected pieces and retained private behavior. A qualified
branch can be pushed while main deploys; another main push can invalidate its
exact-source guard. Local product qualification, branch publication, main
deployment and actual public-byte verification are four different results. [S151]

The local preview has its own lifecycle too. The agent-owned Vite5180 process
later exits with `EBUSY` while watching the hoodie master; a good isolated build
does not make that listener healthy. Confirm the port is no longer listening,
restart only that known-owned preview after asset writes finish, then require
HTTP200 and the twelve actual served hashes. Four products decode correctly in
fresh desktop/phone contexts and both resulting Collection captures are
inspected. Stable5173 is left alone. This is one observed file-watch failure,
not proof that every Windows watcher needs polling or that production hosting
has the same problem. [S151]

### Do not restore an obsolete design to satisfy its test

The next complete Website invocation passes132 domains and156 browser cases,
then asks Collection for the old14px filter and16px search lettering. The
owner explicitly requested smaller supporting text; the current12px/14px
roles are already covered by the focused Collection journey. Restoring the
old type would undo that correction. Update the stale expectations and
independently require44px filter targets and a48px search field. Small
lettering and a small control are not the same requirement. [S149]

**Changed-condition retry:** run every previously unexecuted functional case,
not only the first failed viewport. That diagnostic can expose another stale
assumption before another long hosted run. Its result remains separate from
the failed full invocation; a replacement release must still pass all cases
together before deployment. No retry, timeout increase or skipped gate follows.
Here all55 tail cases pass together in11.9m, including every sweatshirt
pixel/export route and the seven-shape whole-interface formatting audit.

### Keep a safety promise smaller than the process bundle

Exact Website51041574193 fails before browser tests: a historical check starts
the rejected-export command and the read-only verifier sequentially, taking
5920ms inside one5000ms test. These are two contracts, not one operation.
Separate them without increasing either timeout or dropping status/message
assertions. Snapshot all114 historical files before and after **each** command,
so refusal and verification independently prove their no-write boundary.
All132 local domains then pass with normal workers; the replacement hosted
release must still qualify its own exact source. [S148]

## Replace the picture, not the identity

The owner later asks for the same clean treatment on brown joggers and a much
brighter Pink clay sweatshirt. Give both new immutable native/product routes
instead of overwriting historical files. Product regeneration alone changes
no inventory identity. Pink also changes a clothing fact: the shared swatch
now reads bright rose pink rather than dusty mauve. Because photographic
templates consume that swatch, changing only a product card would leave the
outfit previews inconsistent. Reassess exactly the eight affected compositions
as v28; the other32 sweatshirt judgments keep their existing points and
provenance. No personal stars or new editorial-production authority follow.
[S147]

## Spend the viewport on the comparison

The earlier complete-photo repair bounded Compare to1200px and48vh. The owner
now explicitly rejects that narrow middle column and the need to scroll.
The new invariant is simultaneous visibility, not an arbitrary smaller image:
allocate a fixed-height artwork row across the available workspace, then put
selectors and exact garment/hem descriptions in independently scrolling
outside columns. On phones the same controls move below the two pictures.
Supplementary guidance remains in a native disclosure, not above every image.
[S146]

The photograph's width is the smaller of its art container's width and
three-quarters of its height. An inherited `height:100%` initially defeated
the3:4 aspect ratio; reset height locally rather than weakening the geometry
assertion. Test both frames and actual images against the viewport, then focus
and scroll controls and check that picture coordinates did not move. A second
side without a hem selector must not pull its picture upward.

Retry the smallest phone as well as a large desktop. A historical560px
minimum on the whole studio originally pushed Compare96px below a568px
window. Remove that minimum only while Compare owns the workspace. Compact
its short-phone heading and toolbar instead of shrinking the artwork to21px
or hiding controls. A1/64px difference between opposite centered frames is
normal layout rounding: allow one CSS pixel for alignment, not an arbitrary
relaxation of viewport containment. All seven viewport shapes subsequently
pass the comparison geometry scenario in both themes.

**Changed-condition retry:** replace one photograph with a three-piece board.
Keep every exact piece visible and contained, not just the outer card; a
complete outer rectangle can still conceal cropped inner images. Preserve
private photo overrides and explicit unavailable-editorial errors.

### Measure the visible portrait, not its box

The Collection desk has a different constraint: one column lists the
selected garments and the other holds a complete portrait and its controls.
In the original wide layout, the pictured narrow template sits in an
833 x 1111 pixel element. Its actual content is about 741 x 1111 because the
intrinsic canvas is 534 x 800 and the photo is contained without stretching.
The cover lane is 1083 pixels wide. Its spare space is therefore larger
than the gap between the cover lane and the canvas element. [S289]

Before moving the divider, work out which dimension limits the photograph.
If the height is the limit, extra cover width is a gutter, not another part
of the image. If the width is the limit, moving the divider costs real
image area. This is why a good wide-window change is not automatically
the right fixed split for a narrower desktop or a different photo ratio.

The reviewed layout reads the active media's intrinsic ratio and reserves
a portrait lane using the available desk height, with room for its footer
and a minimum width for the Pieces rail. On the pictured 2560 x 1440 template,
The pieces grows from 400 to 660 pixels while the visible portrait grows from
about 741 to 750 pixels wide. The editorial has a wider ratio and gives up
less of its lane. At 1440 x 900 its rail moves only a few pixels. The desktop
Collection rule does not change the phone layout, the separate Look panel or
the hidden outfit desk in inventory-only tabs. [S289]

**Predict:** should keyboard focus outline only the search input inside its
larger rounded label? No: that creates an inset, apparently misaligned box.
Use the whole field's `:focus-within` outline, remove only the nested duplicate,
and verify visible focus and established corner geometry in both themes. [S146]

The Collection is now explicitly an image-and-name gallery. Construction,
fabric and size notes move to the read-only Tools Inventory instead of
competing with garment photographs. The gallery still searches descriptive
metadata, retains private product-photo overrides and exposes selection
through its pressed state and border. Removing visible paragraphs must not
delete the facts or recreate every image when selection changes. The owner
also doubles the display count:96px normally,80px on the narrowest phones,
while keeping the other header roles unchanged. Four responsive cases retain
their420px closed-header bound and260px minimum gallery. [S143]

A subsequent screenshot changes only the type disclosure's label:24px
divided by2.5 becomes9.6px. Keep typography separate from the click target.
The smaller line exposed a shared `:is(input:not(...), summary)` selector
whose specificity overrode the intended48px minimum. Adding the existing
wardrobe boundary to the local selector restores that target without
`!important`; four responsive cases assert both computed font and row height.
The large count and selected-type caption retain their independent roles.
This explicit correction supersedes the earlier doubled type-label request.
[S144]

## Count the consequence of a material correction

The corrected cargo jeans add one sweatshirt look per owned sweatshirt to
each newly compatible bottom. The domain totals are current, but an older
browser fixture still predicts174 looks for deep charcoal; the actual rail
correctly contains179. Add the independently known five sweatshirts to that
fixture and assert their exact canonical top/bottom keys. Single-hem
sweatshirts intentionally omit an `--untucked` suffix, unlike long-sleeve
variants. A new test must not invent a private-key migration.

Asset assertions need the same care. Preserve the unchanged product directory
for unchanged IDs; explicitly recognize the two hash-revisioned clean-jogger
paths. Continue decoding every board resource and checking every contour's
transparent margins. A completed23-case affected pass supports this repair,
not the interrupted hosted run's remaining197 tests or deployment. [S145]

A garment photograph is a replaceable reference, while a saved garment ID is
a durable user choice. The owner rejects dark spots on the beige joggers and
then requests the same cleaner treatment for grey. Each gets its own generated
native product master, inspected before deriving opaque, transparent and
outlined editions. Both retain baggy legs, gathered cuffs and the asymmetric
three-pocket layout. These are approximations, not actual-owned photographs. [S141]

Work through `grey-cargo-joggers`: its private key does not change, but
`garments/outlined/grey-cargo-joggers` now resolves to
`editorial/garments/revisions/grey-cargo-joggers-clean-v2-outlined.webp`.
The shared resolver supplies that path and its hash revision to Collection,
boards and both exports. Historical URLs and onboarding receipts stay intact;
a private photograph still overrides the generated product. Replacing only a
visible card would leave a stale export, which is why the regression downloads
the actual handoff and checks its reference.

**Changed-condition retry:** the owner corrects black, deep-charcoal and olive
cargos to cargo jeans. Keep their IDs and cargo geometry, but correct their
names and denim material. That admits fifteen additional sweatshirt recipes:
five tops times three newly recognized compatible bottoms, taking the scope
from twenty-five to forty. New v27 judgments describe those compositions;
older unrelated outfit scores are not automatically recalculated. Their
pre-correction points remain readable with a denim-reassessment notice. [S142]

**Predict before changing a material tag:** should every white-over-lilac
layer now become selectable with all denim cargos? No. Material classification
is not recipe authority. Validate the candidate against the explicitly
reviewed layer boundary instead of admitting combinations through texture
alone. Otherwise a truthful metadata correction silently creates unassessed
selections. Old saved keys, current compatible recipes and current photo
coverage are three different sets.

## When the selector you matched is not the specificity you expected

The Collection footer first looked like a typography problem, but most of
its excess height belonged to the panel's bottom padding. The first correction
kept11px lettering and removed padding. A later owner correction made the
target explicit: halve the entire footer, collapse the garment-type controls
and give the gallery more room. Smaller centered text with padding was the
next explicit request, then the owner preferred left alignment again and
doubled that padding. The current9.5px disclaimer therefore keeps every word
with4px vertical/16px horizontal padding and natural wrapping. The selection
hint shares its left alignment, retaining11px type; the subsequent1.5x
spacing request gives that hint6px/24px padding. [S140]

The first override still computed to34.56px. Why? The shared selector used
`:is(.wardrobe, ..., #tools-view, #random-view)`. Its most specific argument
contains an ID, even when the element matches `.wardrobe`. A later
class-only override therefore loses. Read the actual matched CSS declarations,
then use the existing root-ID boundary for this narrow Collection rule.
Changing every panel gap or adding `!important` would solve a wider problem
than the owner reported. The later spacing remains Collection-only.

Measure the whole band from the gallery's bottom to the panel's bottom, not
just the footer element. Otherwise a smaller paragraph can conceal unchanged
empty padding. The regression explicitly reinstates the original11px,
unpadded disclaimer, line-height and panel spacing for its comparison.
At390px the old band is72.28125px and the first qualified compact one
35.6875px; an earlier version missed half-height by2.45px. That original
failure required a spacing correction, not a relaxed assertion. Later the
owner explicitly requests more padding and room: the current44.6875px band
reflects that changed direction. The test retains the historical comparison
and accounts for the requested extra4px text padding and9px panel gap,
rather than claiming the original strict half-height still holds.

The type controls live in native `details`, closed initially, with the selected
type retained in its summary. Reset that label when a parent category resets
the type. Its label is now24px, exactly twice its earlier12px, while the
selected-type caption remains subordinate. Search and selected garments
remain independent. The gallery uses
available flex space with a260px minimum rather than a fixed260px height;
keyboard scrolling and44px controls remain. The owner rejects the initial
over-compaction and supplies the old roomy title/search reference, then asks
for1.5x spacing and smaller supporting fonts. The current component gap is
12px, top padding30px, title28-40px, count48px and search at least48px.
On the smallest phones a26px title/40px count and12px horizontal heading gap
prevent title wrapping from taking the recovered room. Actual row measurement,
not a larger test allowance, fixes two423.765625px-header failures.
At754px the latest closed heading area is316.90625px and gallery435.75px high.
Those are observed dimensions, not universal spacing rules.

The related fancy-text change uses the opposite strategy: change one
existing token, not another set of selectors. Darker light-theme shadows keep
their established offsets and blur while dark/forced-colour overrides remain
`none`. The browser checks that headings share the token, ordinary text
does not acquire it, and disabling it changes no geometry. Four actual
desktop/phone/light/dark captures confirm complete left-aligned text and padding;
passing dimensions alone would not have established appearance. These are
bounded local observations, not owner approval or public deployment. [S140]

**Changed-condition retry.** A shorter disclaimer would pass a height-only
assertion more easily. Retain the full words and explicitly reset the original
font size in the baseline when the new font size changes. Otherwise the test
would compare against an invented smaller historical footer.

## An old request is a snapshot, not the current wardrobe

Adding the deep-black corduroy shacket changes what the existing cargo jeans
can accompany. It does not change the original cargo request. That request
contains184 exact judgments; the new outer adds eight cargo combinations with
their own v25 judgments. Comparing today's192 identities only with the old
184-row ledger produces a legitimate failing test, but rewriting the old
ledger would destroy the evidence the test was meant to protect. [S137]

```mermaid
flowchart TD
  A[Immutable cargo admission:184 exact keys] --> C[Union expected current identities]
  B[New black outer:8 cargo keys and v25 judgments] --> C
  C --> D[Compare actual192 keys and each assessment edition]
  D --> E[Preserve original scores and private identities]
```

The worked retry changes the evidence boundary: preserve the old184 entries,
join the eight new exact keys, and require the new review only when this outer
is present. Catalogue counts use different units: the additional eight
single-variant boards take175 groups to183 and199 variants to207; supported
variants grow167 to175, while32 prospective variants remain prospective.
This is not permission to derive every expected value from the function under
test or to accept matching totals in place of exact sets.

The picture boundary is equally important. The owner confirms black,
corduroy, oversized and shacket, but supplies no new photos. The realistic
navy-derived product keeps its provenance, while the Collection and quick
look disclose unconfirmed retained construction. The old navy photograph
left its outer unmasked; that would leave a supposedly black shacket navy.
Two explicit corduroy routes use the existing source-specific outer masks
and preserve every unmasked pixel. The isolated browser compares all48
actual palettes with reviewed fixtures before export. A first missing-fixture
failure is repaired by supplying those fixtures, not suppressing the comparison.

<a id="ch05-q04"></a>
**CH05-Q04.** A new top adds eight outfits containing an older bottom.
Should you regenerate the bottom's historical request to make coverage pass?
[Attempt the diagnosis before reading the explanation.](#ch05-a04)

<a id="ch05-a04"></a>
**CH05-A04.** No. Keep the historical admission set and review edition intact,
then join the independently authored new compositions into current coverage.
Require the correct edition for each exact identity. Otherwise a green count
can conceal copied judgments or rewritten history.
[Return to CH05-Q04.](#ch05-q04)

Local43-item qualification passes build,124 domain cases and14 scoped
production journeys;28 package guards pass separately. This establishes
local integration, not source publication or a new public release.
No eligible saved personal rating was supplied, so there are no new dedicated
editorials. The unchanged protected preview and frozen book editions are not
silently promoted or renewed. [S137]

## A clothing deployment is not the whole Website release gate

The owner's next request explicitly asks to inspect Actions **and the actual
public website**, repair failures and monitor the replacement release. This
widens the earlier routine garment scope: initiation alone is no longer the
stopping point. The cargo run50931273324 succeeds through preparation,
validation, source publication and Pages deployment. Its registered source is
17fbc0e64fc10d8ba063889f92b039909dc85a1b. Public product bytes match that source,
and five actual-address journeys verify the42-piece Collection, new cargo
previews, exact exports, saved rating and reload. These observations establish
delivery of the cargo change, not passage of every ordinary Website test. [S134]

```mermaid
flowchart TD
  A[Qualified garment package] --> B[Successful clothing deployment]
  B --> C[Read actual public products and browser behaviour]
  C --> D[Run the complete functional Website suite]
  D --> E[Repair real regressions or obsolete test assumptions]
  E --> F[Deploy current source and verify the public result]
```

### Worked example: why65 is no longer the right result

An old browser check expects65 looks containing the charcoal half sleeve.
For the current inventory, count its own two standalone hems across six
ordinary bottoms, then its open layer over seventeen long-sleeve inners across
the same six bottoms: `6 * (2 + 17) = 114`. The expected value comes from
independently counted garment constructions, not the catalogue function whose
output the browser is testing. Keep the explicit original outfit-key and
keyboard/focus assertions as well; a correct total alone could hide a wrong set.

The older Website run50906422543 also expects Clear all to be visible before
scrolling. Wrapping Collection types deliberately allow the containing main
workspace to scroll. Focus the actual control, require it to enter the viewport,
then activate it with Enter and require an empty selection. The bounds helper
permits vertical overflow only for that Collection workspace when its real
native-scrolling ancestor exists and remains within the viewport. Horizontal
overflow and unrelated panels remain failures.

The first replacement50936357271 then fails a different historical expectation:
six crew options where the current inventory has twelve. The complete diagnostic
records160 passing and35 failing cases, not a qualified release. Several failures
also assume an exact recipe remains on the first board page. Navigate the actual
page options and assert the exact card under unchanged filters; do not broaden
the recipe or inject a test-only card.

Counts need units. Tucked and untucked standalone looks are two variants but
one board group, giving `6 * (17 + 1) = 108` groups for the same114-look outer.
Adding a bottom changes both counts; adding a supported hem changes variants,
not necessarily groups. A reusable expectation helper independently counts
wardrobe constructions while browser journeys still verify exact keys and hems.

Not every failure is an obsolete test. Selecting the final garment really
changes the Collection gallery's height and scroll position: newly rendered
preview content feeds the shared grid's intrinsic row size. Size containment on
the adjacent preview **only in Collection** removes that dependency, rather
than hiding overflow or relaxing the unchanged scroll assertion. All six
responsive gallery journeys pass. The separate Look presentation is unaffected.

The longer, honest oversized-cut reassessment note also needs room in its
dialog. Assert viewport margins and less than48px unused trailing space, not an
old1100px cap regardless of actual content. Preserve its score and pending-cut
disclosure; a test repair must not manufacture a new fashion assessment.

The owner's explicit wallpaper priority applies to the clear-corner optical
case too. It remains runnable locally with its original three-channel pixel and
animation-clock assertions. Its observed failure is retained, not relabelled
as optical success. Four cosmetic/wallpaper audits are now local-only;
all194 other cases, including image failures, masks, accessibility and private
exports, remain in the complete Website release gate. [S134]

Another boundary appears after157 passing cases: the next Edge context is
already closed. A fresh two-case control reproduces it immediately after an
export check that accepts the download event and filename, then ends its
context. A download event means the transfer started, not that its file is
complete. Await the actual path, read the JSON and require the selected lilac
outfit before teardown. The same two-case sequence now passes without retries,
longer timeouts or a browser-per-test workaround. That bounded correction does
not turn the interrupted full run into194 passes: obtain a new complete native
Website invocation before deploying.

That independent boundary is now observed: exact Website50945951925 at
2a1166fe3384404f0b7c897a0bc2a0f0ae6300f9 passes build/123 domains and all194
functional Chromium cases in one20.9m invocation, then deploys Pages at
07:29:23IST. A separately successful36-case local tail remains a tail, not
proof that the interrupted local invocation completed.

The actual public address then serves a byte-identical qualified module and
all42 outlined product files, each decoded at600x800. Nine affected public
Edge journeys preserve the six Collection scroll/focus/keyboard viewports,
essential score disclosure and content-fitting dialogs. The phone Cargo jeans
filter returns the exact new garment. Two actual-public desktop/phone captures
receive bounded inspection. The first public command selects no tests because
Windows backslashes are regular-expression escapes; filename selectors execute
the intended nine without an application change. Successful native deployment,
actual public behavior, optical acceptance and owner appearance approval are
still different facts. See the [delivery receipt](../../releases/website-delivery-2a1166f.json).

**Changed-condition retry:** add a hoodie, which is not an ordinary long-sleeve
inner. It must not increase the charcoal layer count. Conversely, another
supported ordinary bottom contributes nineteen looks. This distinction prevents
a convenient total-wardrobe multiplier from inventing hoodie or jogger layers.

<a id="q-release-two-green-boundaries"></a>
**Predict:** does a successful scoped clothing run prove the complete Website
suite is green? Attempt an answer before the explanation below.

<a id="a-release-two-green-boundaries"></a>
**Answer:** no. Its exact garment, private state and export qualification is
valuable evidence with a bounded scope. The complete functional Website suite
also exercises older journeys that can retain obsolete assumptions. Run that
suite against the same current source, retain actual failures, and distinguish
its replacement deployment from the immutable history of earlier failed runs.
[Return to the question](#q-release-two-green-boundaries).

## Cargo is a construction; denim is a surface

The owner's next lower belongs in **Cargo jeans**. Its dark indigo grain
does not remove its large slant-entry hip patches, one buttoned envelope-flap
pocket per thigh or broad uncuffed legs. Modelling it as plain jeans would
select the wrong construction; treating every cargo as non-denim would put
it in the wrong Collection drawer. Keep `model: cargo` and `texture: denim`.
Neither field establishes fibre composition, actual weight or personal fit.
Those remain unknown. [S133]

```mermaid
flowchart TD
  A[Owned dark indigo cargo jeans] --> B[Cargo model plus denim texture]
  B --> C[Cargo jeans Collection drawer]
  B --> D[Cargo photographic bases with visible geometry limits]
  A --> E[Exact bottom-specific owned recipe plan]
  E --> F[184 private keys joined to 167 actual variants]
  F --> G[Exact v24 assessment and both exports]
```

### Worked example: preserve the old outer's assessment and add a new lower

Choose the smooth white crew, blue-denim-shacket and indigo-cargo-jeans.
Its exact key ends `--outer-blue-denim-shacket`; its product order is
inner/outer/bottom. The immutable earlier shacket package contains forty
original-bottom judgments. Do not edit that archive to pretend it had already
reviewed the new trousers. The new bottom's package owns thirty-two additional
open-shacket judgments: four outers times eight smooth inners. Exact-key
lookup finds these rows before considering a garment-level missing-row error.
Without that precedence, an earlier top or outer could steal the request and
either fail or show its old lower's score.

The bottom adds forty-eight standalone hem variants, eighty-seven supported
half-over-full layers and thirty-two shacket arrangements:167 actual variants.
Seventeen default-charcoal aliases retain their separate private keys, giving
184 exact identities rather than184 different photographs. The complete board
catalogue also includes32 explicitly prospective, unsupported half layers:
175 ordered sets and199 styling variants. These three sets must not be merged.

**Changed-condition retry:** replace the white inner with lilac and choose
the owned white half sleeve instead of the shacket. The new lower's denim
surface deliberately permits the existing white-over-lilac denim rule, while
its cargo model still selects the cargo photograph. Replace lilac with a red
inner and the layer is prospective, not a valid new outfit with borrowed
points. Planning backward from any top/outer must produce the same exact
objects as planning from the bottom. The package regression compares their
keyed sets, including the restricted olive and white routes.

### Review the alpha, not invisible RGB

An initial private sheet discarded transparency and exposed streaks stored
in invisible source pixels. The real base had zero alpha there. Correct
compositing, followed by review of all167 previews, showed no such defect;
no public photograph needed a repair. Native browser comparisons still matter:
canvas decoding and the private renderer must agree on every palette, alpha
and mask boundary. A metadata hash or attractive garment product cannot
replace those checks.

Five bounded desktop cases cover all167 actual palettes and their exports;
the phone case covers both crew/Henley hems, layers and shackets. This partitions
work without dropping coverage or raising an interactive timeout. The first
domain rehearsal also exposed legitimate five-bottom historical assumptions.
Keep the original-five snapshots scoped to their original inputs; independently
derive the new ordinary-bottom count and test all184 new keys. Do not replace
expected counts with the output being tested.

The browser then exposed a distinct runtime boundary: Collection's matcher
accepted editorials, shackets and hoodies but not this newly supported lower.
A Styles selection consequently became an unsaveable request despite its
real assessment/template. Extend that exact qualified cargo-denim route in
the matcher and The look renderer together. Saved, personal stars and reload
then share the same exact outfit and photographic guide; no missing editorial
URL is fabricated and no unsupported board becomes selectable.

The final isolated42-garment qualification passes123 domain cases,16 scoped
production Edge journeys and four additional affected Collection viewports.
Every167 actual desktop palette/export remains in scope. Local readiness is
05:29:37.614065+05:30 on22 December,2034.198065s after the original request;
the final gate alone is275.7100041s. Safe source reconciliation separately
observes the previous41-garment publisher and preserves824 old public files,
with three explicitly verified checkout-only text line-ending differences.
These results establish local integration, not source initiation, hosted
deployment, personal-fit accuracy or a newly reviewed PDF edition.

<a id="q133"></a>
**Predict:** Can the new cargo-denim colour guide promise the product
reference's wide legs and hip patches? Try before reading
[the explanation](#a133).

<a id="a133"></a>
**Explanation:** No. Recolouring retains the base cargo cut, weave, pockets and
pose. The garment-only raster approximates the supplied construction; the
model guide only previews its colour with explicit retained-geometry wording.
Neither establishes personal fit. Return to [the question](#q133).

## A blue surface is not a cotton claim

The next shacket looks like denim, but its listing says **60% polyester /
40% cotton**. That is a useful product claim with a named source, not a
reason to inherit the checked shirts'100% cotton description or invent how
the cloth feels. Its chest pocket and opposite lower pocket also differ from
the original coffee photograph's two chest pockets. Separate the garment
record, the generated garment-only reference and the reused colour guide.
They answer different questions. [S132]

```mermaid
flowchart TD
  A[Owner supplies blue denim shacket] --> B[Attributed listing facts and unknowns]
  B --> C[Garment-only pocket and seam reference]
  B --> D[Eight smooth inners x five ordinary bottoms]
  D --> E[Forty exact ordered keys and authored judgments]
  E --> F[Solid outer-mask colour guide]
  F --> G[Visible retained corduroy and pocket limits]
  E --> H[Private ratings and both exact-key exports]
```

The reference explains **construction**; the colour guide explains a
bounded **palette**. Recolouring the latter preserves the original
corduroy wales, buttons and pocket placement. Its visible notice prevents
the viewer from treating a convincing blue colour as reconstructed denim.
The actual listing's lower slit is recorded as a stitched detail, not counted
as a verified functional third pocket. Neither input establishes size,
personal clearance or a new saved rating.

### Worked example: one ordered outfit, two routes to the same template

Choose the white smooth long-sleeve inner, blue-denim-shacket and black cargos. The private key
is `white-tee--black-cargos--outer-blue-denim-shacket`; the product order is
inner/outer/bottom, the inner is tucked and the open outer is untucked.
Planning from the new outer and planning from the existing inner must both
select `shacket-denim-cargo`. If the reverse path falls back to `shacket-cargo`,
it leaves the outer unmasked and silently shows the old navy construction.
The regression compares both complete recipe objects, not just their totals.

**Changed-condition retry:** replace black cargos with washed-blue straight
jeans. The template changes to `shacket-denim-jeans`; the arrangement becomes
a darker-outer/lighter-lower double-denim study. It gets its own five-part
v23 judgment, not copied black-cargo points or a matching-wash claim.
All forty arrangements remain held at curation rank zero; a considered or
strong fashion score neither creates a personal star nor authorizes imagery.

### One cache key does not answer every inventory question

Checked and denim colour guides can share the same source photograph and
outer mask. Caching prepared source pixels by photo/masks is correct because
the palette is applied later. Counting semantic template families by that
same key is wrong: the last family overwrites the first in a map. The complete
template-inventory test includes family identity as well as photo/masks;
the rendering cache does not needlessly duplicate identical prepared pixels.
This is a distinction between the question a key answers, not a universal
instruction to add every field to every cache.

<a id="q132"></a>
**Predict:** Would adding `family` only to the rendering cache prove that the
export describes the new garment's actual pockets? Try before reading
[the explanation](#a132).

<a id="a132"></a>
**Explanation:** No. Cache identity concerns reusable pixel preparation.
Exported garment metadata and its revisioned product reference identify the
asymmetric-pocket shacket; the reused model template still has old pockets.
Both references need their own honest limits. Return to [the question](#q132).

The first isolated41-garment build passes120 domains and the storage/raster
case, then a browser cannot find its reviewed PNGs: the private helper put
them under `denim-prepared`, not the actual `.local/prepared` contract.
Correct the disposable fixture location and retain the failed receipt.
Do not change expected pixels, timeouts or the browser's real contract to
make the rehearsal appear successful. Qualification, source publication,
workflow initiation and public delivery remain separate observations.

## When the description and photograph disagree

Two checked cotton additions reveal three different kinds of evidence.
The owner supplies a red-primary **oversized shacket with a slightly rough
feel** and a grey-primary **regular-fit casual shirt with a soft feel**.
Both are described as100% cotton and single-pocket. The listing photographs
instead show two chest pockets on red, and one chest plus two lower pockets
on grey. A photograph cannot disprove a tactile report or establish which
listing view matches the delivered item. Keep both statements attributed;
do not quietly count extra pictured pockets as confirmed construction. [S131]

The generated garment-only references follow the explicit one-pocket text.
The Collection presents the two fits and owner-reported feels separately,
alongside the unresolved listing discrepancy. Neither size nor actual sleeve
clearance is inferred. The shared `shacket` model here means an **open-layer
role**: this first edit does not implement buttoned/standalone shirt hems.
That scope matters particularly for the regular shirt; it is not permission
to rename it oversized or to claim every way of wearing it is supported.

```mermaid
flowchart TD
  A[Owner facts and conflicting listing views] --> B[Distinct garment IDs and attributed limits]
  B --> C[Garment-only products follow explicit description]
  B --> D[Eight smooth inners and five scoped bottoms]
  D --> E[Forty exact arrangements for each outer]
  C --> F[Product boards and revisioned exports]
  E --> F
  E --> G[Patterned photograph with separate outer mask]
  G --> H[Visible retained-base cut and pocket limits]
```

### A photograph is not the whole cache identity

Navy corduroy deliberately leaves its outer unmasked. The checked pieces reuse
the same photographic source with a new outer mask. Caching by photo and inner
mask would return the navy preparation for a checked look. `draw()` therefore
includes the outer-mask path in its prepared-base key; the template regression
also distinguishes the complete mask set instead of collapsing both to one
photo. The pattern palette is deterministic rendering, not automatic fashion
scoring. Its checks preserve photographic shading, not exact woven placement,
cut, pocket geometry or cloth drape. All eighty clothing judgments are authored
separately, with regular-layer clearance explicitly uncertain. [S131]

**Worked example.** White inner, red checked outer, black cargos becomes
`white-tee--black-cargos--outer-red-grey-checked-shacket`. The ordered export
is white/red/black, with no hem variant and no new dedicated editorial.
Changing only the outer to grey changes its exact key, product, assessment
and private rating identity, even though the reusable walking pose is shared.
The preview still shows the oversized navy photo's two pockets; the adjacent
limitation prevents that from masquerading as the single-pocket product.

### Why the first browser comparison failed

Preparation originally followed JSON mask order, top/bottom/outer. The browser
followed top/outer/bottom. Those are equivalent only when masks never overlap.
At the denim boundary346 pixels belonged to both bottom and outer; the first
exact check reported980 channels outside the existing four-unit tolerance.
Fixing the iteration order, rather than relaxing that test, makes both engines
give trousers the same final precedence. The Python regression deliberately
reverses dictionary insertion order and verifies identical output.
Unmasked RGBA and alpha remain protected; a low mean error alone was not enough.

<a id="q-checked-mask-order"></a>
**Predict before reading the answer.** If the two masks become disjoint, does
the first matching preview prove order no longer matters for every future
garment? What changes if a later sleeve crosses the trouser mask?

<a id="a-checked-mask-order"></a>
**Answer.** No. Disjoint masks only remove the dependency for those particular
inputs. A later overlapping mask revives the precedence boundary. Retain the
named role order and the overlap regression, then compare actual browser
pixels against the reviewed preparation again.
[Return to the question](#q-checked-mask-order).

**Changed-condition retry.** Suppose the owner later confirms two physical
chest pockets. Correct that garment's fact/product and review its affected
outputs; do not change another garment, overwrite old private keys or infer
that a reused photo now establishes exact regular fit. A changed fact can
require new authored reasoning without granting dedicated-image authority.
This connects the evidence boundary to the exact-source release boundary below.

## Reuse a construction, not an ownership identity

The next garment is a maroon oversized half sleeve. Its useful evidence is
not merely that two pictures look red: the owner explicitly identifies the
same texture and material as his smooth dusky-blue half sleeve. Both show a
plain round crew, dropped shoulders, broad sleeves and a straight hem. That
makes a colour-only derivative of the existing realistic smooth product a
reasonable approximation. Recolouring the waffle product would preserve the
wrong construction; cropping the commercial model would preserve a person
where the interface promises a garment-only reference. [S130]

```mermaid
flowchart TD
  A[Owner confirms a new maroon garment and same material] --> B[Inspect matching smooth product construction]
  B --> C[Colour-only raster derivative with source provenance]
  C --> D[Derive current exact recipes from owned inventory]
  D --> E[Author judgments and render actual palettes]
  E --> F[Inspect products and every rendered preview]
  F --> G[Bind hashes and qualify an isolated integrated inventory]
```

The new identity is `maroon-oversized-tee`, not the existing
`maroon-henley`. Similar colour does not transfer ownership records,
personal ratings or a four-button neckline. The new tee has unknown size;
the original five L shirts do not size it. Likewise the dusky-blue garment's
`navy-half-sleeve` and `navy-blue` saved keys remain unchanged.

The current recipe join produces five supported bottoms multiplied by two
standalone hems plus seventeen long-sleeve inners:95 exact identities in90
ordered garment sets. Those are current derived counts, not a copied
historical65-outfit template. Registering the four hoodies and four joggers
does not enlarge this scope: hoodies are not long-sleeve inners, and joggers
remain closed to Hoodie Fever. Every new row receives authored rubric points
and a concrete palette tradeoff; a high clothing score does not manufacture
personal stars, promote an old curated rank or authorize a new editorial.

Changed-condition retry: a new ordinary long sleeve arrives before this
package is installed. There are now five more required layers, so reject
stale coverage and author them. A hoodie arriving instead leaves the ordinary
half-sleeve recipe set unchanged. Both checks depend on construction and
identity, not the inventory total.

The actual rehearsal exposes a stale test asserting that every half sleeve
except dusky blue must be waffle. Restrict that assertion to the four garments
whose waffle construction is confirmed. Do not mislabel the new smooth tee
or remove the historical white/reference-key assertions to obtain a pass.
Model-template fabric is a separate boundary: reused photographs still retain
their original cloth and geometry, with visible limitations rather than a
false exact-smooth or straight-denim-fit claim.

<a id="q5-material-identity"></a>
**Q5-material-identity:** Why can the blue product's geometry be reused without
reusing its saved identity or personal rating?
[Attempt before reading.](#a5-material-identity)

<a id="a5-material-identity"></a>
**A5-material-identity:** A documented construction match supports an
approximate public raster derivative. Ownership and taste belong to the
distinct exact garment/outfit keys; neither follows from shared geometry.
Preserve provenance and inspect the new colour rather than treating an old
approval or hash as a review of the derivative.
[Return to the question.](#q5-material-identity)

## One batch can contain two constructions without becoming arbitrary

Hoodie Fever introduces a real hooded pullover and real cargo joggers, not
aliases for crew shirts and jeans. The owner supplies four colours of each and
wants them paired together. A controller that permits every mixture of new
models would lose the very cross-dependency reviews its earlier separate-run
rule protected. Instead, a small explicit contract names these eight garments
and sixteen legal untucked pairs. [S128]

```mermaid
flowchart TD
  A[Four owned hoodies and four owned joggers] --> B[Strict construction and ownership checks]
  B --> C[Read missing partner request facts]
  C --> D[Four reviewed pairs per request]
  D --> E[Close dependency set and compare shared assessments]
  E --> F[Install eight garments once]
  F --> G[Qualify sixteen exact identities and exports]
```

Consider black hoodie with beige joggers. It appears in both endpoint
requests, but is one outfit, with private key
`black-oversized-hoodie--beige-cargo-joggers`. The board appends `--untucked`
for its explicit styling variant. Both requests must contain the same authored
judgment; otherwise matrix completion order could decide which score survives.
A pending manifest supplies candidate facts only, never installed inventory.
Missing partners or conflicting reviews fail before integration.

Changed-condition retry: submit only the black hoodie while its four joggers
are still pending. Knowing their filenames is not enough: reject the incomplete
batch. If all partners were already registered, the same request could proceed
against that durable inventory. This closed exception does not admit a future
jacket by changing its enum. Existing crews keep their old denim/cargo recipes;
the first Hoodie Fever edit excludes other top/jogger combinations explicitly,
not because every such outfit is aesthetically impossible.

Images expose another boundary. The owner corrects asymmetric cargo pockets to
two stacked on one leg and one on the other, then replaces several breakdance
experiments with a normal standing photograph. All colour previews reuse that
style pose intentionally; they are not sixteen new dedicated editorials.
Inspect actual recoloured output: a correct base and valid hash did not prevent
a narrow blue sleeve edge surviving the first mask. Expanding the reviewed
cloth region corrected it without changing skin or background.

<a id="q5-shared-pair"></a>
**Q5-shared-pair:** Why compare the complete shared assessment instead of
accepting whichever endpoint the integrator sees first?
[Attempt before reading.](#a5-shared-pair)

<a id="a5-shared-pair"></a>
**A5-shared-pair:** Both packages describe the same ordered clothes. Choosing
by arrival order would make source truth depend on scheduling. Equality turns
that accidental overwrite into a visible review conflict before installation.
[Return to the question.](#q5-shared-pair)

## A release gate is a product decision, not a list of every test

Run50894212677 did not fail compilation. Its native wallpaper audit captured
hundreds of frames but none close enough in time to satisfy the unchanged
100ms comparison rule. That is insufficient optical evidence, not proof of
either a good animation or a new flash. Earlier runner experiments had already
failed, so repeating an unsupported environment guess would not establish a
fix. The owner instead explicitly makes wallpaper the lowest release priority.
[S129]

Website updates now runs the functional suite excluding the explicit
`@local-visual-audit` tag. The two native wallpaper cases and one cosmetic
uniform-material check carry it. `npm run test:visual` still runs their original
assertions locally; default `npm run test:e2e` remains unfiltered. Keyboard
access, storage failures, reduced motion/transparency, image decoding, masks,
historical lighting, inventory and exact exports stay in the release gate.
The filter is deliberately narrower than excluding an entire visual-heavy
test file, which would silently remove essential user journeys.

Changed-condition retry: an export test fails while wallpaper looks perfect.
The release must still stop. Tagging that export as visual would change the
product's safety boundary, not fix its failure. Separate release eligibility
from the continuing local optical investigation and from actual Pages delivery.

## Browse by cut without rewriting a garment

The Collection hierarchy is a projection for browsing, not the domain's
definition of a top. A navy shacket belongs under the owner's Tops button,
but remains `outerwear` when assembling or exporting an outfit. Moving the
domain category to satisfy a filter would undo the identity boundary taught
below. Instead, a small pure classifier chooses a browsing type and a parent
predicate intersects it with the current search. [S127]

```mermaid
flowchart TD
  A[Owner-confirmed inventory facts] --> B[One browsing type per owned garment]
  C[All pieces Tops or Bottoms] --> D[Parent and subtype intersection]
  B --> D
  E[Search text] --> F[Visible garment cards]
  D --> F
  G[Selected pieces outfit and private ratings] --> H[Unchanged by browsing]
```

Work through Bottoms, then Straight fit jeans. The washed-blue and light-grey
garments both remain, because the owner explicitly corrected both cuts.
Searching for grey leaves the light-grey pair. This corrects current details
and captions, not saved IDs, photo geometry or historical assessment points.
Cargo pockets alone do not prove cargo denim or jogger cuffs. Requested but
empty types show zero rather than acquiring invented inventory.

Changed-condition retry: switch the parent to Tops while that search remains.
Reset the subtype to All types, or the hidden straight-jean selection would
intersect Tops into a misleading empty view. Keep the search, however: a
parent change is not permission to erase a separate user input. Neither
operation changes the selected outfit. For a fixed number of types, filtering
visits each owned garment once; the chip counts are independent inventory
counts rather than a second interpretation of search results.

The owner also rejects scrolling tab strips and later specifies rectangular
buttons without rounded corners. Wrapping44px controls satisfy that navigation
contract; hiding overflow would merely conceal the controls. Hide scrollbar
chrome instead, preserving native content scrolling. A real PageDown check
catches a different failure: an intrinsic-height gallery grows to fit all
cards and no longer scrolls. Give the gallery an explicit260px starting size
while allowing available-space growth and normal workspace overflow. The
correction retains the selected-piece and photographic-preview columns.

<a id="q5-browsing-category"></a>
**Q5-browsing-category:** Why not change the shacket's inventory category to
`top` so both filters and exports can reuse it?
[Attempt before reading.](#a5-browsing-category)

<a id="a5-browsing-category"></a>
**A5-browsing-category:** Because browsing membership is not garment role.
That shortcut would teach validators and exporters that an outer can replace
the inner, losing the ordered `outerId` identity. A separate projection
satisfies the owner's navigation without changing outfit semantics.
[Return to the question.](#q5-browsing-category)

The actual final local build,111 domains and nine affected responsive Edge
journeys pass. A5203ms board-enumeration timeout in an earlier invocation
remains part of the evidence; the next unmodified domain gate passes without
raising its5000ms limit. Local qualification, a source push, hosted tests and
public delivery remain distinct. Frozen book editions are not renewed.

## An outer is an identity, not another shirt colour

The first shacket changes the shape of the data, not merely its palette.
Historical half-over-full layers store an outer colour token. A corduroy
shirt jacket needs its own `outerwear` category, construction and actual
`outerId`; pretending it is a short-sleeve crew would let the old validator
pass while teaching every consumer the wrong garment. [S126]

```mermaid
flowchart TD
  A[Owner shacket facts and explicit jogger exclusion] --> B[Shared eight-inner five-bottom scope]
  B --> C[40 explicit ordered outerId recipes]
  C --> D[Collection Combine Styles and private identities]
  C --> E[Authored v19 assessments and both exports]
  F[Two autumn photographic bases] --> G[Mask inner centre and trousers only]
  G --> H[Retain navy corduroy and all unmasked pixels]
  D --> I[Actual integrated local qualification]
  E --> I
  H --> I
  I --> J[Reviewed request push and nonblocking Actions]
```

Work through white crew, navy shacket and blue denim. The inner is tucked;
the outer is open and untucked. Its key is
`white-tee--blue-jeans--outer-navy-corduroy-shacket`, not a new spelling of
the historical charcoal skater key. Eight selected smooth crews times five
owned denim/cargo bottoms give40 arrangements, with no alias or second hem.
The navy wales stay in the photograph rather than being painted over.
The new coffee/park image is a reusable style preview, not40 dedicated
editorials or evidence that two oversized sleeves physically fit together.

Changed-condition retry: introduce outerwear into a helper that chooses
partners with `category !== selectedCategory`. A top now acquires a jacket
as though it were trousers. The real29-garment preflight catches this even
when a smaller fixture passes. Preserve the old top/bottom partner boundary,
not the accidental result; a growing union makes inverse classification unsafe.
The same attempt finds an old eight-photo-family assertion: retain those
families and add the genuinely supported shacket family, rather than altering
the garment to keep the count.

The interface has a similar boundary. Removing the jacket must restore a
valid tucked long-sleeve outfit, not leave obsolete outer/hem flags behind.
Otherwise the board can change before validation rejects the new identity,
while the rating still names the old outfit. Validate before mutating view
state, then check board, rating and exports together. The dedicated desktop
and phone journeys exercise removal and re-addition; the complete scoped
actual29-garment invocation passes108 domains and14 browser cases. This is
local integration evidence, not the hosted publication or human acceptance.

<a id="q5-shacket-colour"></a>
**Q5-shacket-colour:** Can the next red shacket simply reuse these unmasked
navy bases? [Attempt before reading.](#a5-shacket-colour)

<a id="a5-shacket-colour"></a>
**A5-shacket-colour:** No. These registered bases preserve navy corduroy.
The Actions validator admits this exact navy construction deliberately;
a new colour or cut needs new qualified photographic/mask support and its
own exact judgments. A truthful fixed limitation is preferable to a general
validator that silently renders the wrong outer.
[Return to the question.](#q5-shacket-colour)

See [the styling and source limits](../../SHACKET-STYLING.md) for what the
research supports, the owner-specific jogger exclusion and the difference
between a smooth-crew-led edit and a universal ban on other inner textures.

### Choose the workflow by the work it owns

The Actions sidebar now names three different routes explicitly (S122):

| Workflow label | Actual purpose |
|---|---|
| Website updates - full tests and deploy latest code | Test ordinary changes on main and publish the resulting website. |
| Add clothing - create previews, update inventory and deploy | Consume reviewed garment requests, prepare photographic previews, integrate inventory and publish the qualified result; manual rehearsals still do not publish. |
| Manual rollback - restore Henley build (816331d) | Manually rebuild and deploy that fixed older approved snapshot, not today's latest main. |

These are display-name changes, not a merger or a change to release gates.
Workflow filenames stay stable so existing dispatches and recovery provenance
continue to identify the same workflows. The explicit older-build label matters:
the manual route must not be mistaken for a shortcut to publish current edits.

The hamburger menu's **GitHub repository** link is a native anchor to the
public source (S121). It opens a new tab so the current wardrobe stays in place;
`noopener noreferrer` prevents the external tab from receiving an opener.
Reusing the existing action-row styles preserves alignment and44px targets.
The browser regression intercepts the external request, verifying real keyboard
navigation and the isolated tab without depending on GitHub availability.

## Let a reviewed package cross the release boundary

The Actions experiment separates editorial judgment from repeatable mechanics
(S119). Copilot supplies one explicitly owned garment, a public-safe realistic
product raster, exact ordered compositions and independently authored clothing
assessments. The hosted runner does not have this conversation's image generator
and does not invent ownership, personal ratings or a missing score. A package
requiring a new unsupported construction fails instead of borrowing another cut.

The deep-black oversized waffle T-shirt is the worked example. Five bottoms
and two hems give ten standalone previews; eleven owned long-sleeve inners add
fifty-five skater compositions. These65 previews recolour existing photographic
templates. They are review artifacts, not65 stored catalogue-board photographs
or65 newly produced dedicated editorials. Website boards still assemble the
same three reusable product editions.

The light-blue full sleeve exercises a different extension boundary (S123).
Its smooth crew-neck construction already has a garment-only photographic
source and separate tucked/untucked model bases. Recolouring that public-safe
smooth product preserves its silhouette and shading without generating a new
shape or publishing the commercial reference photographs. Size remains unknown.
The inventory and request validator add a genuine `blue` family: calling this
pale shirt navy would satisfy an old enum at the cost of a false garment fact.

Five bottoms give ten standalone hem compositions and twenty supported owned
half-over-full layers: charcoal, warm sand, dusky blue and deep black. Five
default-charcoal aliases bring the request to35 saved recipe identities, not35
different pictures. The agent reviews all30 distinct previews and three product
editions before binding hashes. The request commit leaves inventory integration
to Actions; its source publication, Pages result and measured timing belong in
the separate source-bound receipt, not in an assumed success from preparation.

**Predict:** Can a passing baseline test run qualify a garment that has not yet
been integrated? No. The first light-blue hosted attempt reproduced the images
but failed16 domain cases: old navy/sand assertions assumed a fixed inner set,
and the new request accidentally promoted unpictured looks into the curated
edit. An isolated integration exposes those conditions cheaply. Growing-count
assertions now derive their scope; historical-review assertions retain their
original scope. The request keeps its clothing points and imagery while
restoring held/rank0 eligibility. This is a targeted extension preflight, not
permission to make every garment repeat unrelated local and hosted full suites.

Preparation first runs in draft mode. The agent actually inspects the product
editions and the complete preview sheet, then records exact reviewed output
hashes. Parallel Windows jobs must reproduce those bytes before integration.
The next three-colour request makes compatibility concrete (S124): olive green,
charcoal and camel are all vertical-rib crew-neck long sleeves. Their new
inners cannot create a missing layer with one another, so they can share one
request push and scoped qualification while preparation fans out. Each still
needs its own authored colour/hem/layer judgments and reviewed product hashes.
Reusing grey-ribbed garment photography preserves visible rib shading, not a
claim that the precise rib spacing or dimensions match the actual garments.

The olive identity is a separate boundary. Earlier inferred `olive-ribbed`
was withdrawn but must remain readable in private history. The newly supplied
`olive-green-ribbed` confirms ownership without transferring those old records
or ratings. A historical test must forbid the withdrawn ID, not every future
olive long sleeve. That broader colour ban would turn a legitimate owner update
into a regression. Reference copy likewise describes the old withdrawal rather
than asserting that the owner still has no green full sleeves.

The owner explicitly defers per-run outcome checks. Capture the started Action,
then continue queued work; do not make a watcher the garment's final task.
Nonblocking does not remove source serialization: this batch's publication
boundary first incorporates the actual prior blue integration dc1dcb0. Source
presence does not itself verify the prior Pages deployment. Final hosted and
public results are collected together later, without changing failed timings.

The first sheet exposed an important composition bug: applying a bottom mask
reassigned every pixel from the original image, undoing the already recoloured
top. Writing only active-mask pixels preserves earlier roles and unmasked
photographic pixels; a two-role regression makes that failure observable.

### Correct today's facts without rewriting yesterday's request

The baby-pink and navy smooth full sleeves add a different challenge (S125).
The owner also corrects the cut of all smooth non-ribbed full-sleeve crews:
they are oversized. This covers the original five and light blue, not ribbed
shirts or Henleys. The original five retain their confirmed L labels; later
sizes remain unknown. Navy's new full-sleeve identity must not replace the
existing lighter dusky-blue half sleeve, and pale pink needs an honest `pink`
palette family rather than a convenient lilac alias.

Published request hashes are historical evidence. Editing the registered blue
manifest would invalidate its archive, while editing only generated output
would lose the correction at the next integration. A tiny explicit detail
correction is therefore shared by the runtime wardrobe and the Actions inventory
reader. The literal original inventory stays parseable; the generated archive
stays untouched. Its isolated publisher fixture must carry the new shared file
too: production imports and test fixtures have the same dependency boundary.

Changing the description does not magically review its old fashion points.
Existing original-five/blue scores keep their authored values and versions,
but visibly disclose the oversized correction and pending cut reassessment.
Old regular-fit wording is historical, not today's garment fact. New pink/navy
judgments account for tucked bulk, loose hems and unknown outer clearance
from the outset. Neither numeric adjustment by heuristic nor changing a photo
to satisfy an old test is an acceptable substitute.

**Changed condition:** Does an oversized label prove that a recoloured model
base has the owner's exact dropped shoulder or tucked waist volume? No. The
smooth product derivative and reused photographic bases remain approximate.
The correction improves metadata and honest score scope, not fit simulation.
At the next publication boundary, actual ribbed source integration `7fdcd8f`
is incorporated before preparing this compatible two-long-sleeve request.
That observation does not assert the previous run's deployment outcome.

Integration appends the canonical registry and typed runtime ledger without
rewriting historical wardrobe identities. It records source-product, cutout
and outline provenance separately. One scoped qualification covers build,
domain rules, storage/image failures, inventory-sensitive journeys and the
new exact garment on desktop/phone. Frozen allowlisted source bytes, new binary
files and that same compiled distribution then cross into publication. Remote
main must still equal the qualified base; otherwise rerun, never force-push.
Deployment consumes the frozen distribution without a second build.

Changed-condition question: can a new long sleeve and a new half sleeve be
prepared independently in one batch? Not yet: each would miss their new mutual
layer's authored assessment. The current planner rejects mixed-construction
additions explicitly. Publish one construction first, then author the other
against the updated inventory. Parallelism does not create missing judgment.
Source publication, successful Pages deployment and independent public
readback remain three different observations.

### Recover the release, not the garment

The first hosted example made this distinction concrete (S120). Preparation
and qualification passed, and the publisher actually pushed2643dcb. Its final
receipt then enumerated `dist` on a worker that had never downloaded it.
The red job therefore meant **published source, not deployed website**.
Repeating garment preparation would have charged the owner for work that was
already qualified without repairing the missing cross-job contract.

Distribution hashes now cross that boundary in the qualification receipt,
and publication rejects their absence before a commit or push. A real isolated
Git regression proves publication without a local `dist`; its changed-condition
case removes the manifest and proves neither local nor remote source moves.
Explicit recovery separately verifies the original trusted-main run, successful
qualification, frozen tree against the published commit and original run
trailer. It permits only narrow unbuilt control/test/documentation changes.
For `package.json`, only the test invocation may differ: dependencies and build
scripts must remain identical. An ancestry check alone would miss a changed app.

Recovery50854523882 deploys the original Pages artifact without rebuilding,
image preparation or browser qualification. It succeeds in60 seconds; the
first failed attempt remains462 seconds, and the whole first-hosted-start to
recovered deployment interval is1240 seconds. A one-minute recovery is not a
one-minute garment onboarding benchmark. Bounded public HTML/JavaScript
readback confirms the new identifier; human appearance acceptance and frozen
documentation editions remain independent.

## A new colour needs a new qualification

### Change the construction without inheriting its assumptions

The next garment is a smooth black four-button Henley, not a recolouring of
the brown waffle product. Reuse its **style** identity, not its material
claim: a new garment-only generation represents smooth cloth, while reused
model photographs visibly disclose retained base texture (S117). The subsequent
same-construction Henley batch reuses that reviewed boundary, rather than
commissioning another product generation for each colour (S118). A mask can
change black dye without removing a waffle grid or changing a neckline.

The first rendered-colour check finds a deeper distinction: the old Henley
bases did not even have an inner-shirt mask, because the only Henley was brown.
Add six source-bound masks for black alone, keep brown's old masks and key the
prepared-image cache by **photo plus shirt mask**. Otherwise visiting brown
first can silently reuse the wrong prepared data for black on the same photo.
Ten actual rendered previews and an outside-mask pixel comparison qualify the
bounded colour work; they do not prove smooth model fabric.

Work the coverage join before extending a loop. Five bottoms and two hems
give ten standalone variants; three compatible owned outers add fifteen
layerings. The catalogue separately keeps ten prospective restricted
olive/white outer recipes. Thus35 new catalogue variants do not imply35
selectable or assessed looks. Default/explicit charcoal aliases increase
private-key count without producing more photographs.

Changed-condition question: a new smooth long sleeve has no size evidence.
Can the old test infer L because the five original smooth long sleeves were L?
No: assert those five exact IDs and leave the new size unknown. The same
discipline excludes new unowned reference studies and preserves all607 old
assessments. Cheap count/type checks fail before the full browser gate rather
than consuming another complete invocation.

### A release gate must answer the actual delivery question

The owner next rejects making a garment wait for unrelated wallpaper
recordings. The corrected routine contract is local garment integration,
authorized commit/push and an exact-source deployment trigger. Actual-public
readback is follow-up (S118). Keep the old recording assertions and failures:
changing scope transparently is different from changing a threshold or
pretending a smaller test set proves the complete website.

Three same-construction Henley colours illustrate the useful shared work.
Derive separately reviewed photographic product colours from the reviewed
smooth black product, reuse the six appropriate masks, build once and test
each stable ID on desktop and phone. A white Henley must still have its own
assessment identity: the existing white crew's review cannot stand in for
another neckline simply because their dye is similar.

Changed-condition retry: every requested garment case passes, but the
deployment workflow still checks out yesterday's immutable commit. Has this
onboarding delivered the addition? No. Bind the new locally qualified source
and complete artifact hashes into the deployment route, then record its actual
trigger. Do not equate that trigger with a verified updated public website.

### The owner's clock does not restart after a failed run

Correct output can still arrive unacceptably slowly. The owner's explicit
performance request makes onboarding latency an observable product concern:
measure from the original garment request to verified delivery, not merely
the last successful test command. At one unfinished checkpoint,87m13s have
elapsed. The first complete browser attempt costs20m17s and discovers five
inventory-count fixtures only at the end; a second attempt runs13m before
the colour correction supersedes it. Image generation's measured request
takes about20s, which does not explain that elapsed wait (S113).

Run the new-item and inventory-sensitive focused assertions before freezing
the long qualification's inputs. Inspect actual rendered colour before
that freeze too. Then use the single full run's waiting time for independent
documentation/library work. Required visual, private-data and release checks
remain intact; reducing evidence or changing thresholds is not optimization.

Changed-condition retry: two independent tools each take30s concurrently.
Their combined wall-time contribution is not60s. Merge measured intervals
and keep background execution separate from a tool's initial response.
Likewise, an unfinished87-minute sample is a lower bound, not a measured
onboarding completion time or a general garments-per-hour estimate.

The next checkpoint reaches2h00m30s without delivery. Four nonoverlapping
full/superseded qualification intervals account for74m21s. Two corrected
complete attempts finish174/175 and172/175; focused successes do not turn
either into a pass. A per-file browser-lifetime experiment still reproduces
the context failure and is removed. The correct conclusion is an explicit
release blocker, not an unmeasured browser diagnosis, weaker assertion or
another unchanged expensive retry (S114).

### Fail early without pretending a short run is the release

The next change turns advice into an executable correction loop:
`npm run onboarding:check -- --garment navy-half-sleeve`. It builds the
production artifact, runs domain checks, checks native sampling/storage,
then exercises inventory-sensitive and exact-item journeys. The measured
preflight gates finish in2m49.864s; the expensive full invocation starts only
after they pass. Missing exact-ID coverage and incomplete/skipped/retried
reports are failures, not permission to accept unrelated passing cases.

The retained first full report also corrects the phrase "at the end":
the first count assertion actually fails at45.536s, while the invocation
continues until1217.050s. Automatic `--max-failures=1` stops after failure
instead of spending the remaining test work. It does not remove any case
from a successful complete invocation (S115).

Add `--full` only after the short correction loop and actual visual review
are stable. It runs one unfiltered complete browser suite after preflight;
no fragments are stitched together. Successful release therefore still pays
the full-suite cost. This is a trade: a small up-front cost catches expensive
rework earlier, rather than claiming that fewer checks prove the same thing.
Source fingerprints reject changed-input success; source verification,
human acceptance and actual delivery remain distinct.
Retain the files a report links to as well as its JSON. The runner's
`browserArgs` puts each stage's screenshots/attachments in its unique run
directory; otherwise the next correction could erase the original evidence.

Changed-condition retry: a new garment ID has no focused test but all shared
inventory checks pass. Should the runner accept it? No: those checks cannot
prove that item's colour, hems or exports. Add its actual construction-aware
regression, rather than aliasing another garment or weakening the guard.

The first guarded full run subsequently passes all175 cases in18m49.796s.
Its complete default-density optical samples meet the existing thresholds;
there is no need to stitch the short loop's successes into that result.
A new receipt binds78 source files and690 artifacts to immutable `d0a44ff`.
The explicit manual workflow rebuilds that source and checks every artifact,
then two exact-item journeys and all690 resources match at each actual address.
The corrected shirt is delivered, while the independent original hosted
native-capture failure remains recorded (S116).

The owner's original clock reaches2h44m33s by verified public delivery. That
includes the previous failed work; it is not evidence that the whole onboarding
has become faster. The improvement now available for the next correction is
the short feedback loop and no continued full-suite work after a known failure.
Canonical registration also supplies a concrete changed-condition lesson:
hash the committed Git blob, not a working Markdown file with mixed checkout
line endings. The validator catches that mismatch before library publication.

### A different material is not just another swatch

The owner later corrects this same tee's colour to **dusky blue**. This
exposes a second review boundary: a sheet of original photographic bases
can establish construction limitations but cannot qualify the final
recoloured garment. Review the actual exact-recipe canvases, not the bright
blue cloth retained in those source photographs. All eight corrected routes
now use the same muted palette as the product references; every pixel
outside the registered garment masks remains unchanged (S112).

Visible names may change while saved identity must not. The label becomes
Dusky blue oversized half sleeve, but `navy-half-sleeve` and `navy-blue`
continue decoding the same garment and its layers. Product URLs receive new
content revisions; the generated original remains retained beside a
separately attributed local colour correction. Because the clothing palette
itself changed, its 45 assessments are explicitly reconsidered as v12,
rather than leaving dark-navy explanations attached to a lighter muted top.
This does not rewrite personal stars or the other 562 reviews.

Changed-condition retry: suppose only the review sheet's background gets
lighter. That alone does not justify a new clothing assessment. Suppose
instead the owner corrects the garment's blue: revise the garment/product/
rendered-preview chain and scoped fashion review, then qualify the new
source again. Neither a source swatch nor the superseded run is proof of
the changed rendered result.

The navy regression changes a condition that the warm-sand example did not:
the owner explicitly says this oversized tee is smooth, not waffle. An
inventory row with the right colour could still select a waffle product,
describe a crossed-V collar that is absent, or assign size L simply because
the original smooth long sleeves were L. The stable item identity therefore
travels with construction evidence and explicit unknowns, not just RGB.

`navy-half-sleeve` has a new garment-only photographic approximation rather
than a recoloured waffle reference. `navy-blue` is a distinct owned layer
token and is excluded from historical reference loops. All seven selectable
long-sleeve inners survive switching the Skater outer to navy. The two
standalone hems keep separate keys and photographic sources; both reference
the same garment-only product because a board is an arrangement, not proof
that a hem was worn.

Recolouring a model base cannot change its weave, collar or cut. The navy
preview makes that retained-base limitation visible rather than blurring
cloth or generating an unrated dedicated editorial. This is the boundary
between useful colour exploration and an unsupported fabric-reproduction
claim. Product fidelity and template limitations have separate evidence.

The release check also follows the image out of the browser. A correct
product path with no revision can return older cached bytes in a downloaded
request. `combinationRequest()` now records `editorialRevision()` and appends
it to the URL, while the preference export's board references retain the
same shared revision source. Tests compare against the real outlined hash.

**Changed-condition retry:** give the navy tucked variant one star and its
skater layer five stars in a disposable fixture. They remain independent
private ratings; neither rating creates an image. Insights can rank the
layer, but Today still excludes it until an exact editorial exists. This is
not the same gate as the old curated recommendation rank, which stays held.
The45 new rows bring the catalogue to235 groups/295 variants without
changing562 prior assessed identities (S111).

### A contour is presentation, not new fabric

The warm-sand onboarding reveals a second boundary: removing a photographic
background can leave a stair-stepped garment silhouette. The owner's correction
is specific: smooth that edge and give every garment a white outline. Blurring
the whole picture would hide the waffle texture; adding a rectangular border
would outline the card rather than the shirt.

The first contour still follows extraction bumps and the owner rejects it.
The offline renderer therefore regularises alpha with a17px median,3px Gaussian
and bounded alpha ramp at native600x800. Round Gaussian expansion replaces
square-kernel dilation; the white contour sits beneath unchanged fabric RGB.
A30%-alpha black shadow, blurred9px and offset10px downward, separates the whole
object from its background. The saved lossless raster does not require a new
runtime canvas or animated filter. This is a product-image treatment, not white
garment piping.

The original opaque and transparent references keep their URLs and hashes.
Sixteen new outlined rasters form a separate edition, each bound to its actual
transparent source. The shared `garmentImageName()` resolver carries that
edition into Collection, selected pieces, reusable boards and both exports.
A private photo remains the owner's own photo; it bypasses this generated
derivative rather than receiving an inappropriate outline around its rectangle.

The changed-condition check is to inspect the *downloaded* product reference:
does its path resolve to the same reviewed white-contour garment as the card?
Then break that request in a disposable browser. The visible failure must stay
a failure; a model photograph or another shirt would be a misleading repair.
Domain hash checks establish byte identity. Native browser decoding establishes
usable image data. Actual light/dark review establishes the contour's appearance;
none of those checks establishes exact fit, colour calibration or owner approval.
The complete16-product review and source-bound delivery are recorded separately
in S106/S107.

TODO188 applied that distinction to one supplied sheet with two garments.
Yellow uses the left panel, Black the right. Only their outlined product
routes change; the old editions and worn previews keep their URLs, and
private ratings still follow the same outfit keys. The new outline's source
record names the sheet hash and panel rather than attributing it to the old
opaque image. The [Collection product gate](../../COLLECTION-PRODUCT-QUALITY.md)
shows why the release needs both exact-byte checks and native/card inspection:
a valid transparent raster could still be the wrong panel or lose its weave.

Six supplied views can describe one shirt, not six inventory entries. The
warm-sand onboarding candidate demonstrates why that identity decision comes
before rendering. A short sleeve and the already owned smooth sand long
sleeve are different garments; the historical illustrated outer named sand
is a different kind of record again. Reusing a colour name must not merge their
private keys, ownership or assessments. [S105]

The new item joins five bottoms in two hems. It can also be the outer over
seven owned long sleeves with five bottoms. That gives five plus thirty-five
ordered garment sets, but ten plus thirty-five exact variants. All Outfits
groups the sets; legal selection, prospective catalogue coverage and eligible
new editorial production remain separate joins.

```mermaid
flowchart TD
  A[Six views of one owned garment] --> B[Stable garment ID and explicit outer identity]
  B --> C[Ordered sets and legal hem/layer variants]
  C --> D[Product references and photographic colour templates]
  C --> E[Exact authored assessments and private keys]
  D --> F[Asset visual review and application qualification]
  E --> F
  F --> G[Fresh source-bound artifact and actual delivery]
  C --> H[Readable saved rating at least three and production authority]
  H --> I[Eligible dedicated editorials only]
```

*A colour addition expands metadata and review routes without automatically
authorizing new model photographs. Every delivery arrow requires its own
evidence; the diagram is an explanation, not a completion receipt.*

The candidate's nine new assessment rows contain forty-five individually
authored component tuples. They do not borrow the smooth sand top's points.
Unrated combinations use existing style/hem photographs recoloured inside
garment masks; an exact existing editorial still wins over a template. A
required product raster, however, must itself be visually qualified. Preserved
alpha and a successful decode are useful checks, not evidence of garment
fidelity. At the earlier recovery checkpoint, the private product candidate
had not passed that review; S106 records the later complete inspection.

Now change the condition: suppose the next six views are merely more
photographs of the already owned white half sleeve. Do we add forty sets?
No. Resolve the existing garment first, record any justified correction and
leave its identity and historical white-reference decoding intact. More
pictures do not establish another physical garment.

At that checkpoint the old qualified manual release is pinned to e125162. Running
it unchanged after this addition would rebuild the old wardrobe, even if the
run were green. A changed application needs fresh qualification of its exact
source and artifact, plus real new-asset readback. The existing wallpaper
optical failures remain open independently. Publishing the workflow in
skill-library is another delivery, not proof that the new shirt reached the
website. The candidate remains incomplete at that checkpoint. [S104, S105]

### A correct hash can describe an invisible skill

The next check must use the consuming tool. The copied instruction and its
links pass the library validator, but native `copilot skill list --json` omits
the garment skill. Its description contains an unquoted colon followed by a
space: YAML treats that as a mapping boundary. The CLI reports the parser
failure on stderr yet returns zero with the remaining skills.

A folded description preserves the sentence as one string:

```yaml
name: add-wardrobe-garment
description: >-
  Add one owned garment: verify its actual delivery.
```

Assert the exact project entry, enabled state and expected directory, not only
the command's exit code. Then copy canonical committed Git blobs into the
library and bind their real source commit/hash. A CRLF working-copy mirror can
have different bytes; successful link checks establish neither canonical byte
identity nor frontmatter parsing. Catalogue discovery also does not reload an
already-running host. [S107]

<a id="ch05-q05"></a>
**CH05-Q05.** The file hash matches and the CLI returns zero, but the new skill
is absent from its JSON. Is onboarding instruction delivery verified?
[Try before reading the explanation.](#ch05-a05)

### Close each delivery boundary with its own evidence

The completed garment candidate passes92 domains and one full173-case Edge
invocation. Its immutable3de9223 receipt has76 source hashes and685 artifact
hashes. Manual workflow5cb11ed rebuilds that exact source, restores only reviewed
source-equivalent text line endings and verifies every output before Pages
50648262988 deploys. The old170/666 receipt is retained, not relabelled.

Three actual-local and three actual-public journeys verify the new inventory,
separate hems, layered template, matched frames and exact export.24 fetched
resources include all16 outlined products, the new sources/manifests and actual
entry/bundles. Library publication has its own four-file source binding and
508-file portable snapshot. The original hosted-native capture failure and
older actual-public wallpaper failures remain separate. This evidence proves
the named delivery scope, not owner appearance approval or a new frozen book.
[S107]

<a id="ch05-a05"></a>
**CH05-A05.** No. A hash identifies bytes, and zero may mean that listing the
other skills succeeded. Inspect the parser diagnostic and require the exact
enabled project entry. On retry, change the YAML encoding rather than removing
the discovery assertion or fixing unrelated personal skills.
[Return to CH05-Q05.](#ch05-q05)

## Historical: an explicit release can reuse a complete local qualification

The renewed request is simply to deploy. The corrected application has already
passed all 170 production-browser cases in one default-density Edge invocation,
but hosted native screencasting still cannot supply sufficiently close frames.
These are different facts. The manual release path does not pretend that the
hosted regression passed or alter its original pixel, count or time limits.
It deliberately uses the complete local qualification as the browser gate. [S104]

Follow the artifact through that alternative path. Checkout the immutable
qualified application, rebuild it, rerun the 89 domain cases and compare every
one of its 666 files against the saved qualification. A checkout can change
static text line endings before the build copies them. The first manual run
therefore stops on a metadata hash mismatch. Restore only the three known
LF-only inputs from their hash-verified Git bytes before building; do not
normalize arbitrary output or ignore the mismatch.

An artifact match establishes continuity with the tested build, not delivery.
The actual Pages job must succeed. Then compare the public entry and its real
CSS/JS and run the exact 24 glass, photographic-template and garment-corner
journeys in disposable Edge contexts against the public address. This separates
local browser qualification, hosted build verification and visitor delivery.
It still does not establish every-GPU behavior or owner appearance acceptance.

The executed alternative illustrates that distinction. Pages deployment and
all 666 artifact comparisons succeed; public HTML and its actual CSS/JS match.
Yet the complete 24-case public attempt passes only 21. A garment-corner pixel
comparison fails, and both native continuity cases have too few close frame
pairs. Keep the website's successful publication and the unresolved optical
acceptance as separate outcomes, rather than quietly dropping the three cases
or refusing to acknowledge the actual deployment. [S104]

## Matching clocks do not prove a continuously painted background

The next recording exposes a gap in the earlier wallpaper checks. The source
and garment windows can report matching colours and drift clocks while an
exposed background region briefly turns flat grey. The owner experiences the
painted page, not the agreement between JavaScript and computed CSS. [S97]

Follow the rendering boundary as well as the data flow. The wallpaper host
contains a moving gradient, static Gaussian grain and adjustable Perlin.
Frosted surfaces sample the scene above it. Explicit isolation keeps soft-light
blending inside the wallpaper; paint containment bounds its descendant painting;
an identity three-dimensional transform gives the fixed ambient host an explicit
transform boundary. The captures do not identify the browser's internal defect.
The host also uses a nonnegative index within the isolated
issue. It is prepended before the main content at index 0; the header stays above
both at index 2. This changes layer ownership, not the requested gradient,
texture strength, colour interpolation, drift or garment pixels.

Keep this boundary on the intended two-dimensional background. Isolation and
paint containment are grouping properties that require flattened descendants,
even when a CSS three-dimensional parent requests `preserve-3d`. They are not
universal performance hints to copy onto an unrelated physical scene. [S98]

Work through the actual qualification. A disposable Edge capture at the
recording's desktop width catches a 21.46-channel background jump followed by
a 21.42-channel recovery. An isolation-only comparison looks quieter, yet the
first new dark/light regression still fails. Do not promote a successful
experiment into a completed fix. The final paint-contained source must satisfy
the same pixel limit, not a relaxed one; six independent captures then pass.
Even those are insufficient: the full run catches both painted failures while
the other 168 cases pass. Moving-gradient hints do not resolve the light case
and are removed. After correcting the ambient stacking boundary, all 17 glass
cases pass. The complete revised invocation then passes all 170 in 855.390s,
with no retries, skips or flakes. A qualified asset-first localhost switch
preserves the existing process and old resources; all 23 actual-local glass
and photographic-template cases pass. The exact hosted run then rejects both new
tests during JPEG decoding, before either reaches its pixel comparison; the
other168 cases pass and deployment is skipped. This is a test-resource boundary,
not evidence of a hosted wallpaper jump or permission to bypass publication gates.

The original decoder creates a new data-URI image for every frame. The follow-up
decodes Blob-backed ImageBitmaps, closes each in `finally` after sampling and
reuses canvas dimensions. Capture geometry, adjacency requirements and the pixel
limit remain unchanged. Fresh decoder/hosted/public checks are still required.
The exact browser-internal decoding cause is not established. These are
independent layers of evidence, not interchangeable ways to call a release complete.

The lossless follow-up also needs a transport boundary: sending every PNG in one
evaluation exceeds the browser pipe's100MiB limit. Decode sixteen-frame batches
and release each bitmap, rather than skipping frames or relaxing the assertion.
A matching PNG control with pre-fix host styles fails20.52/75.85 units. One
corrected-stack run passes, but another light capture still jumps91.58. The
earlier full Edge result is not every-browser qualification. [S99]

Move the palette to the surface that actually uses it. The three colour values
and their4.666667s transitions now belong to the moving `::before` gradient.
Grain and Perlin remain static siblings rather than inheriting animated values
from their host. Their appearance, the54s drift and original clipping/stacking
boundaries remain. This narrows style propagation without claiming a diagnosis
of the browser's internal rasterizer.

The garment copy must follow that ownership change. Copy the source effect's
pseudo-element target and traverse source/copy animations with `subtree:true`;
read current colours from `::before`. The first12/17 result catches these real
missing lookups. After correcting them, all17 Chromium glass cases pass135.613s
with painted peaks1.10/2.02 and unchanged limits. Fresh full/local/public gates
still remain at this checkpoint.

The first complete leaf run passes169/170, including both painted cases, but
another garment-corner fixture still inspects the old parent. Its colour-equality
check reports success precisely because both parents are now unanimated; its
transition lookup reports none. Move that comparison to the actual source/copy
`::before` leaves and include descendants when discovering the source effect.
Retain the issue's parent-only lookup to prove the shell is not animated.
The exact case then passes in both Edge and CI-compatible Chromium. These
focused results repair the missed contract; they do not turn169/170 into a
complete release or replace a fresh full invocation.

The revised complete source passes170/170 in870.376s, and an asset-first
localhost promotion preserves712 old resources and the running process.
All24 actual-local glass/template/corner cases pass. Hosted qualification still
rejects the instrumentation: PNG yields no close pairs in dark, and light
times out in browser decoding. Its other168 cases pass; deployment is skipped.
Zero samples cannot establish continuous painting or prove a wallpaper defect.

Keep the same scene, native frame timestamps and every-frame capture, but use
95-quality JPEG encoding and decode every frame in Node rather than the renderer.
The viewport,1280x700 capture bounds, four patches,100ms/80-pair requirements and
12-unit limit remain. Absolute timestamp difference accommodates small metadata
reversals without admitting distant pairs. Both cases pass in Edge and Chromium.
Restore the pre-fix host palette/stacking in the same fixture: it still rejects
101.56/102.42-unit jumps, so the new transport has not made the old defect pass.
The decoder is a test-only dependency; the application's material does not change.
Disable tolerant JPEG repair as well: malformed captures must fail explicitly.
The fresh strict pair passes while its old-host control still fails20.81/35.88.
Fresh complete/hosted/public checks remain a separate gate.

The native correction subsequently passes all170 compiled Edge cases and the
same24 actual-local journeys. Hosted qualification still returns zero close
pairs in both themes, alongside a random-photo fixture that excludes a valid
quality editorial. Inspect the actual server: CI was testing development while
uploading the compiled artifact. Use compiled preview in that lane, report
native capture gaps on failure and run the three affected cases early before
the full suite. Their local Chromium pass corrects the qualification contract;
it does not establish why the hosted frame stream was sparse or claim delivery.
[S100]

The early compiled Linux run provides320/360 frames, but none is close enough:
even its minimum intervals exceed168ms. Do not call this zero frames or relax
the100ms rule. Full Edge170 passes independently. A Windows hosted Chromium
lane can attempt the original native scene and every unchanged gate, with
Ubuntu still deploying the static artifact. That is another named qualification
environment, not evidence that the rejected Linux lane passed. [S101]

Windows also supplies frames too slowly. Calibrate CI rendering explicitly
to the native capture's density1280/2552, while asserting unchanged2552x1250
CSS layout and ambient geometry and requiring every raster to be1280x627.
The original capture bounds, patches, strict decoder and every temporal/pixel
gate stay intact; local/public Edge remains at its default density. The
current-source three-case focus passes, but only a fresh complete and exact
hosted/public run can qualify delivery. A calibrated old-host dark failure
retains sensitivity; its light nonreproduction is not hidden. [S102]

The exact calibrated hosted run still rejects cadence, despite a fresh full
default-density Edge170 pass and actual-local24 pass. Private headless-shell
and software-driver probes do not solve it; WARP additionally exceeds the
pixel limit. Keep failed counterexamples and all original gates. A successful
local repair, enabled compositor features and a qualified public deployment
are three different claims. Public delivery remains blocked. [S103]

<a id="q5-palette-leaf"></a>
**Predict [q5-palette-leaf]:** Interpolation moves from the host to its gradient
pseudo-element. Why can an unchanged parent animation lookup report no transition,
and why must the garment copy preserve more than duration?
[Check the explained answer](#a5-palette-leaf).

<a id="a5-palette-leaf"></a>
**Answer [a5-palette-leaf]:** The animated target is now the pseudo-element.
Traverse its animations with `subtree:true`, copy its pseudo-element target and
check readiness against that same current source. Copying only timing could
animate the parent while the painted gradient uses a different value. Continue
measuring actual leaf colours and painted frames; do not replace either with a
static parent-value assertion.
[Return to the question](#q5-palette-leaf).

The regression decodes actual screencast frames and averages four small
exposed-background patches. Closely spaced frames must change by less than
12 RGB units, with more than 80 valid adjacent pairs. A missing timestamp is an
error, not an excuse to drop a troublesome frame. Current sampling decodes native
95-quality JPEG in Node; lossless PNG remains independent local evidence.
Gradual palette changes and compression variation remain
possible, so this is a bounded continuity check rather
than a perceptual score or a promise about every browser and GPU.

Changed-condition retry: keep the colour clocks correct but expose the wallpaper
to rapid garment selection and gallery repainting in the other theme. A clock
assertion can still pass; the painted-frame check must remain. Conversely,
continuous background pixels do not establish readable glass, correct
garment-window alignment or accessibility. Retain those independent checks and
repeat the affected journeys on the actual promoted and public builds.

<a id="q5-painted-background"></a>
**Predict [q5-painted-background]:** The source and every local copy agree within
2ms, but the recording shows a short grey flash. Which evidence is missing, and
why is one successful isolation probe insufficient?
[Check the explained answer](#a5-painted-background).

<a id="a5-painted-background"></a>
**Answer [a5-painted-background]:** Clock agreement describes animation state,
not rasterization or compositing. Sample actual painted background frames during
the interaction, require enough adjacent pairs, and distinguish ordinary palette
movement from a brief loss and recovery. One passing probe cannot exclude the
intermittent failure that the first expanded run actually catches. The final
source needs fresh qualification with unchanged limits and separate material,
accessibility and delivery checks.
[Return to the question](#q5-painted-background).

The [living glass guide](../../GLASS-REFINEMENT.md) preserves failed attempts,
the bounded pixel observations and the private-recording boundary. No fresh
human image review or replay on the owner's hardware is implied.

## A recoloured photograph is evidence of colours, not evidence of fit

The next request keeps the155 combinations but changes how the owner can
judge an unpictured one. The owner rejects a drawn mannequin: the template
must reuse a realistic model photograph and recolour its garment regions.
Each style and standalone hem has its own base, rather than one universal
pose. This avoids purchasing a generated photograph for every set.
The original product photographs remain beside it: they describe the
garments, while the recoloured base previews one approximate arrangement. [S96]
The owner's final clarification adds a display rule: an exact existing AI
editorial replaces the template. Its personal rating does not hide it;
the3/5 gate governs future production. A failed photograph reports an error
rather than silently substituting a template for the completed editorial.

```mermaid
flowchart TB
  A[Ordered owned pieces and exact hem] --> P{Exact editorial available}
  P -->|Yes| Q[Existing AI editorial]
  P -->|No| B[Style and hem photograph with masked recolouring]
  A --> C[Original garment photographs]
  B --> D[Owner reviews one combination]
  Q --> D
  C --> D
  D --> E[Saved readable personal rating]
  E --> F{Rating at least 3}
  F -->|No or unavailable| G[Metadata export only]
  F -->|Yes| H[Eligible manual image request]
  H --> I[Separate production authority and fresh rating check]
```

Work through an unpictured lilac full sleeve inside a charcoal half sleeve with light grey
jeans. The ordered IDs identify inner, outer and trousers; sorting them
would destroy that meaning. The browser selects the existing denim Skater
base and decodes separate inner, outer and trouser masks. Masked luminance
provides photographic shading; selected colours replace only masked pixels.
The lilac inner sleeves remain separate from the charcoal outer. Unmasked
skin, shoes and background stay byte-for-byte unchanged. Standalone tucked
and untucked variants choose different photographs, not a shifted drawn hem.
Base fabric and geometry remain approximate, not the owner's body or fit.

Suppose the owner saves2/5. The JSON can still export these exact pieces,
but `eligible` is false: the export is catalogue metadata, not permission to
generate artwork. Saving3/5 changes prospective eligibility; it does not
start a browser AI call. Existing editorials survive either value. An
authored fashion score is a different kind of judgment and cannot supply
the missing personal rating.

Retry after storage becomes unavailable. A visible visit-only3/5 is not a
durable rating, so production eligibility remains false. Report that
boundary instead of exporting a success-shaped permission. Later agents
must also recheck a stale rating and obtain actual production authority.

There is a second, independent visibility boundary. A pending template can
be created while All outfits hides The look. Drawing only visible elements
saves work, but drawing before the panel transition leaves a blank canvas.
The initial drawn-mannequin check finds exactly that defect before the owner
rejects that interpretation. The photographic replacement retains the rule:
hydrate after the
panel becomes visible, as well as after opening a dialog or returning from
Tools; already drawn nodes are skipped. This is an event-driven rendering
rule, not an animation loop.

All outfits cards now contain only garment boards and names; model previews
appear inside the detail. A wider dialog gives both visual frames equal
dimensions and enlarges the model. The first photographic layout check finds
an older700px cap still winning the CSS cascade. A more specific detail rule
removes that cap rather than weakening the size-equality assertion.

The garment explorer owns another transient pointer. Starting it at a
shirt while The Pieces is empty produces convincing but stale results.
Start with no explored ID, add a newly chosen garment to the selected set,
and invalidate exploration when that garment leaves the set. Clearing the
dropdown need not clear the other pieces. Private ratings and saves belong
to a different state boundary and remain untouched.

<a id="q5-template-production"></a>
**Predict [q5-template-production]:** Why is a recoloured photograph plus a
visible3/5 insufficient to authorize a new image?
[Check the reasoning](#a5-template-production).

<a id="a5-template-production"></a>
**Answer [a5-template-production]:** A reused photograph only approximates
the new garments, retaining base fabric and geometry. The rating must be readable and durably saved for this
ordered combination, and generation still needs separate authority and a
freshness check. Neither a photograph nor an authored score substitutes
for that personal choice. [Return to the question](#q5-template-production).

## Change the unit, not the history

The owner corrects a catalogue assumption: a tucked and an untucked version
of the same clothes is one outfit. The previous205 styled rows contain155
ordered garment combinations. Deleting fifty records would shorten the list
but could also discard private ratings, exact artwork and saved variants.
Instead, group presentation by ordered garment IDs and retain exact variants
underneath. [S95]

```mermaid
flowchart TB
  A[Owned garment combinations] --> B[One combination card]
  B --> C[Exact hem variants]
  C --> D[Existing product images and optional model art]
  B --> E[Explicit combination rating]
  F[Retained exact variant ratings] --> G[Reviewed status and conservative fallback]
  E --> H[Priority on both supported hems]
  G --> H
```

For a worked example, a brown top and blue jeans have old ratings1 tucked
and5 untucked. The queue considers that combination already reviewed and
discloses conflicting values; it displays the conservative1 without changing
either stored value. Saving a new4 writes one combination-level value. It
takes priority on both supported hems. Removing the4 reveals the earlier
variant ratings rather than silently destroying them.

Retry with a board-only layer that has no valid legacy outfit identity.
The catalogue still has its ordered garment set, so it can receive a personal
combination rating and show an honest image-not-created card. That does not
invent an authored fashion score, a worn-fit picture or a Saved outfit. Rating,
artwork coverage and runtime selection support are separate dimensions.

<a id="q5-combination-history"></a>
**Predict [q5-combination-history]:** Why is a missing editorial insufficient
evidence that an outfit combination is unrated?
[Check the reasoning](#a5-combination-history).

<a id="a5-combination-history"></a>
**Answer [a5-combination-history]:** A visitor can judge the garment arrangement
without model artwork, and an older hem rating can already exist. Compute
reviewed status from private ratings, not image presence. When private data
cannot be read, display unavailable status instead of an invented unrated
count. Old backups initialize the additive combination map as empty, not the
old rating map. [Return to the question](#q5-combination-history).

## A shadow must reach the right letters

The larger navbar name introduces a different question: can a visitor read its
fine strokes against a light background? The owner asks for shadows on fancy
headings and logos, not ordinary copy. A previous shadow rule already exists,
but its issue-only boundary misses the entrance and top-level dialogs. The
navbar has also acquired its own weaker treatment. A non-`none` assertion alone
cannot detect that split. [S94]

Put the paint decision in one theme token and apply it to actual display roles.
The current light treatment combines a tight warm-dark edge with a short soft
shadow. Children inherit it, so the small italic connector and upright words
remain one logo. Dark mode and forced colours remove the token's paint rather
than trying to hide it with another colour. Text shadows do not allocate space:
font metrics, line breaks and the existing1.5x/fixed-navbar contract remain.

For the worked check, compare the computed shadow on a wardrobe heading, logo
and dialog title. They must match. Disable the token temporarily and compare
their rectangles; the paint changes, the geometry must not. The changed-condition
retry is a Styles card. Its historical selector sounds like display type, but
its current computed font is Inter. Leave that ordinary label unshadowed.
Conversely, the wardrobe-insight numbers really are large Bodoni text and need
their explicit role included.

<a id="q5-display-shadow"></a>
**Predict [q5-display-shadow]:** Why can a shadow-exists check pass while the logo
still has a much weaker treatment than the adjacent heading?
[Check the reasoning](#a5-display-shadow).

<a id="a5-display-shadow"></a>
**Answer [a5-display-shadow]:** A more specific component rule can override the
shared value with any nonempty shadow. Compare the resolved treatments, verify
the ordinary-text exclusions, and repeat in dark mode and forced colours.
Geometry and computed-style checks qualify this declared mechanism, not the
owner's perceived readability or a contrast certification.
[Return to the question](#q5-display-shadow).

## Enlarge the content without enlarging its frame

The owner's masthead request has two independent requirements: make the logo
1.5 times larger and leave the navbar's size unchanged. Increasing the bar
to fit would satisfy only the first. Keeping its old font on a phone would
satisfy only the second. Multiplying the desktop size and both ends of the
phone clamp preserves the requested ratio; layout must then solve the
remaining space problem. [S93]

At320px, the previous logo occupied about115px. The new one needs about173px,
but the existing inner header has only240px shared with124px of tools.
A visual transform cannot create the missing width: it simply paints into
the controls. Instead, compact the theme artwork without shrinking its44px
hit target, reduce only the narrow header's inner inset, and retain the
complete single-line name. At a changed width of1051px, do not accidentally
adopt the86px tablet height: a two-row arrangement can still occupy the
existing92px desktop frame. Arrangement and outer dimensions are different
contracts.

Retry at600px in a short landscape window. The first implementation's
control boxes collide; after their gaps are corrected, the longest label
still extends past its own target. An8px font does not imply a short word:
the measured uppercase wardrobe word is45.19px wide before padding.
Allocate a50px target for it rather than reducing the font or weakening
the text assertion. The expanded eighteen-size matrix checks individual
text ranges as well as button rectangles. A CSS prototype is evidence
only if its media query actually parses and applies.

<a id="q5-logo-frame"></a>
**Predict [q5-logo-frame]:** Why can a1.5x transform pass a navbar-height
check yet make the menu unusable?

<a id="a5-logo-frame"></a>
**Answer [a5-logo-frame]:** A transform changes painted size without allocating
more layout space. The logo can cover a correctly sized menu while the bar
stays exactly the same height. Verify the actual font ratio and both outer
dimensions, then compare the logo with every visible control at breakpoint
edges in both themes. Retain the native keyboard checks.
[Return to the question](#q5-logo-frame).

## A formatting audit needs a state model

Repairing one rejected preview does not qualify its neighbours. The next owner
request includes the whole interface, so the unit of review becomes a
**surface plus state**: an empty Collection is not its populated counterpart,
and a failed private export is not the successful download dialog. The browser
census names those surfaces across seven viewport sizes and both themes. [S91]

Start with a shared invariant, then let components arrange their content.
Here, labelled controls need 44px targets, while titles, body text and supporting
metadata keep different roles. A larger clickable rectangle alone does not make
a clipped label readable. The caption therefore gives the outfit name its own
row above two separate assessments, and the short-window Collection changes its
image/text arrangement instead of shrinking everything.

The changed-condition retry is a 320px catalogue. Its new one-column rule first
loses to a later 600px rule of equal specificity. The browser still receives two
columns, regardless of the developer's intention. Fix the cascade order in the
owning stylesheet; do not lower the test's required width or hide the overflow.
Compare has a different invariant: preserve left and right outfits, stacking
only the garment pictures inside a side that is actually narrow.

Measurement itself needs review. Serif ink can extend beyond a tight line box
without being clipped. A vertical probe that treats every scroll-height
difference as failure confuses typography with lost content. Check whether
overflow is actually clipped and separately verify deliberate native scrollers.
Likewise, 693 baseline occurrences across 125 surfaces do not establish 693 unique
defects. Repeated controls should lead to one shared fix, not hundreds of patches.

<a id="q5-formatting-cascade"></a>
**Predict [q5-formatting-cascade]:** A 480px rule declares one column, but a later
600px rule declares two. At320px both match. What should the regression assert,
and where should the repair live?

<a id="a5-formatting-cascade"></a>
**Answer [a5-formatting-cascade]:** Assert the actual comfortable layout and
unclipped content in the browser, then repair the component's cascade order.
The narrower rule does not automatically win merely because it names a smaller
viewport. [Return to the question](#q5-formatting-cascade).

The census and existing workflow tests qualify declared geometry and behavior,
not an unseen screenshot or the owner's aesthetic acceptance. Keep the
[coverage and limitation receipt](../../INTERFACE-FORMATTING.md) with the source.

## Containment has more than one boundary

The next owner correction makes the previous limit concrete. Compare's images
look zoomed in even though their CSS already says `object-fit:contain`.
At2457x1200, a1098.5px-wide portrait and its grid frame grow to1464.66px,
while their clipping parent remains660px high. The image is contained inside
its own large box; that box is not contained inside the visible parent. Neither
successful decoding nor a document-width check answers that question. [S92]

Allocate the frame before fitting the image. Compare now derives a3:4
portrait from the smaller of its available side width,36% of viewport height
and450px. Its corresponding height cannot exceed48% of the viewport or600px.
The image is absolutely positioned only inside this explicitly allocated
frame. This differs from the earlier broken garment board: those garment
pieces need normal flow to establish their shared content height.

For a changed-condition example, suppose a phone side provides100px for the
picture. The frame becomes100 by133.33px rather than retaining a desktop-sized
track behind a small clipping window. `contain` can then preserve the complete
source, and the two independently selected pictures remain side by side.
The regression checks the inner image and frame against their actual clipping
ancestor, along with scale, ratio, alignment and separation. It fails the old
ultrawide build before the correction.

<a id="q5-compare-containment"></a>
**Predict [q5-compare-containment]:** Why can `object-fit:contain` pass while a
660px-high comparison visibly cuts off a portrait? Which rectangles must the
regression compare?

<a id="a5-compare-containment"></a>
**Answer [a5-compare-containment]:** `contain` governs the source inside the
image element, not the element inside an ancestor. Compare the image and its
frame to the clipping parent's four edges; then verify the source fitting
mode and intended scale. An automatic grid track can otherwise retain the
portrait's larger intrinsic height. [Return to the question](#q5-compare-containment).

## A loaded image is not necessarily a visible garment

The unpictured white/grey tucked selection had valid product URLs, decoded
images and the correct piece count. It still showed overlapping labels and
almost no clothing. A legacy draggable-board class supplied absolute
positioning and44% dimensions to the new photographic board's pieces.
Both pieces left grid flow and occupied the same location. Counting nodes or
decoding every catalogue image could not detect that failure. [S90]

The component boundary now includes layout: direct garment children remain
in normal grid/flex flow, while their product frames derive height from the
3:4 image shape. The main unpictured preview separately follows its content,
not the fixed portrait ratio used by model editorials. These are distinct
representations even when they describe the same outfit.

The changed-condition retry matters. A three-piece board can still become
unreadable after absolute positioning is removed: an844-pixel-wide landscape
window leaves only a narrow middle preview between two side sections.
Stacking according to that actual container, not just the viewport breakpoint,
keeps the pictures useful. Native scrolling reaches the later pieces and the
export action without inventing a model photograph.

Content-led does not mean removing every minimum. The incomplete selection
must still reserve enough first-row height for its neighbouring garment rail,
heading and actions; otherwise a correctly sized message can leave only4px
for the keyboard-scrolling gallery. Keep the existing minimum while allowing
the complete photographic board to grow.

<a id="q5-visible-board"></a>
**Predict [q5-visible-board]:** Every product decodes at600x800 and the board
has three children. What evidence is still missing before calling its layout
usable? Try the case before reading [the explanation](#a5-visible-board).

<a id="a5-visible-board"></a>
**Answer [a5-visible-board]:** Measure displayed image dimensions, separate
piece rectangles, roles/names below their own images, containment and actual
scroll reachability at narrow and short sizes. Decoding establishes resource
availability, not painted size or reading order. Even passing those checks
does not establish human visual acceptance; the current image-view allowance
is exhausted and no additional human image inspection is claimed.

## An input budget is an architecture boundary

A beautifully laid-out diary still fails if its owner will never maintain it.
The next explicit correction allows only clothes and outfit ratings as ongoing
inputs. Retiring a form is therefore insufficient: old laundry and pairing
blocks must stop quietly excluding outfits, without deleting their history.
The new automatic read model separates these responsibilities. [S89]

```mermaid
flowchart TB
  I["Owned inventory"] --> R["Conservative personal ranking"]
  P["Explicit outfit ratings"] --> R
  R --> V["For you / suggested rotation / small wardrobe"]
  L["Legacy diary, laundry and plans"] --> B["Private backup and explicit restore"]
  H["Issued suggestions, not wears"] --> T["Today's Pick freshness"]
  R --> T
```

In the worked case, the tucked Henley receives1 while its untucked variant
receives5. The first is excluded and the second can lead. Neither score
implies that blue denim or brown fabric is universally disliked. Shared-piece
evidence may tentatively reorder another unrated outfit, but cannot create
a personal star rating or overwrite the authored fashion assessment.

The rotation is another boundary: generating seven labels is not enough if
every new date restarts at the first outfit. Diversify the eligible deck once
per calculation, then advance its offset by calendar day. With unchanged
inputs, tomorrow retains today's following suggestions. No diary write,
forecast, cleanliness claim or inferred actual wear is involved.

<a id="q5-two-inputs"></a>
**Predict [q5-two-inputs]:** An older backup contains every garment in
laundry but a valid5-star outfit. Should restoration silently produce an
empty automatic wardrobe? Try the case before reading
[the explanation](#a5-two-inputs).

<a id="a5-two-inputs"></a>
**Answer [a5-two-inputs]:** No. Preserve the laundry data in the backup, but
exclude it from the active read model. Explicit ratings and issued-suggestion
freshness still apply; unreadable ratings must pause suggestions rather than
pretend that an unknown wardrobe is unrated. This is intentional retirement,
not a data-loss migration. Return to [the question](#q5-two-inputs).

The implementation and its qualification limits are recorded in
`docs/AUTOMATIC-WARDROBE.md`. Its first changed-path run also shows why the
input-model change does not remove layout obligations: the statistics grid
still needs a bounded min-content width on a320px phone. [S89]

Changed-condition retry: rate a historical alias5 while a different outfit
has4, then give the first composition's current alias3. Within an equally
fresh pool, the first should win initially and lose after that conflict.
Reading only the displayed artwork key misses the original5; reading only
the highest alias misses the later3. Today's Pick must reuse the conservative
composition rating without changing either exact stored rating. The corrected
real-key regression exposes this after an earlier145-case candidate passed;
the application is rebuilt and requalified rather than inheriting those old
passing bytes. A layer representation flag alone is not a canonical identity.
[S89]

Changed-condition retry: dislike the Pairings outfit while its rating dialog
is open. Reordering removes the button that opened the dialog. A fallback
must be the rendered workspace, not a `display:contents` wrapper that cannot
receive focus. Conversely, when the original native button survives, retain
its ordinary Tab order rather than assigning `tabindex=-1` indiscriminately.
The same browser case checks both conditions; focusing a fallback and
preserving sequential keyboard navigation are different invariants. [S89]

Another timing boundary appears only in hosted qualification: disabling a
focused paging button can blur it before the render records its origin.
Capture that origin before disabling, and use it only if focus still rests
on the body when the action finishes. A deliberate move elsewhere must win.
The controlled disable/blur regression reproduces the hosted failure without
relaxing its focus assertion; new bytes need fresh qualification. [S89]

## Historical layout: preserve the relationships a view is meant to teach

Tools had valid controls and photographs, yet the owner's next screenshot
showed a poor interface: full-display fields interrupted a small outfit board.
The shared pager recursively flattened grids and forms into independent
screen units. Its `display:contents` wrappers removed the very relationships
the view needed to communicate. This is a layout contract, not simply a
request for a different button colour. [S88]

Follow the boundary from `WardrobeTools.render` to `ScreenPager.collect` and
the `paged-flow` rule. Then compare the new Tools-only native workspace:
existing form nodes live in a bounded control column; garment/result cards
occupy the larger neighbouring column. A1440px maximum aligns navigation
with content rather than stretching both to a2457px viewport. Other views
keep their existing pagers.

Worked example: a380px result card with20px padding does not give each of
two side-by-side products much width. Stacking the photographs lets each use
the inner track. Still compute actual painted width from natural dimensions:
a tall empty frame alone is not a successful retry. At844x390, the560px
stack yields179.402px-wide products even with the correct `contain` mode.
Keep the180px check and enlarge the stack to600px rather than rounding away
the failed requirement. Both hierarchy cases pass after that correction;
the complete candidate still needs independent qualification. Palette cards need a
different focal element, so their swatches become large colour fields while
supporting research lives in disclosures.

Changed-condition retry: reduce the viewport to320px wide or390px tall.
Stack the control/results columns, retain native keyboard scrolling and let
focus reveal real form controls. A smaller window is not a reason to flatten
each label into an unrelated page, shrink every photograph or clip a warning.
Private form drafts, exact ratings, backup restoration and failure behavior
must still be exercised through the regrouped nodes.

The first hosted run exposes another relationship: a click is not an
asynchronous save's completion. The diary test scrolls a checkbox while the
Favourite write is still finishing; its final render replaces that node.
Await the rendered `Unfavourite` result before continuing instead of adding
a sleep or retrying a detached scroll. The filter and persistence assertions
still need to pass.

<a id="q5-tools-flattening"></a>
**Q5-tools-flattening:** Why would adding padding to a form not fix this
particular full-width Tools view? [Try first.](#a5-tools-flattening)

<a id="a5-tools-flattening"></a>
**A5-tools-flattening:** The pager had removed the form/grid layout boxes
through `display:contents`. Fix the ownership of grouping first, then bound
controls and qualify the actual images, text and keyboard return routes.
Padding alone cannot recreate a missing layout relationship.
[Return to the question.](#q5-tools-flattening)

## Let an archive card be an archive card

After Today's Pick, the owner rejected the same mismatch in Saved: a narrow
portrait inside a wide card, followed by more information than the archive
needed. This time the answer was not a larger inspector. The explicit product
contract was a picture and one name/action row. Remove secondary presentation
without deleting the underlying assessment or saved identity. [S87]

With an outer width of380px and16px padding on each side, a1px border leaves
346px for the existing3:4 portrait. Its height follows its width rather than
stopping at a separate300px ceiling. The title occupies the flexible footer
track; Use and Remove own bounded action tracks. A long name can wrap while
both controls remain on its row. At phone widths the use arrow keeps its
accessible name and44px target instead of crushing the title.

Changed-condition retry: shorten the window until the complete card cannot
fit vertically. Do not shrink every photograph or hide the last action.
Use a labelled native-scroll region and exercise End, focused buttons and
deletion of the last card. The exact saved key must still reopen the same
hem/layer and its existing rating in the full inspector.

<a id="q5-archive-data"></a>
**Q5-archive-data:** Does removing scores from Saved justify deleting their
private values or removing their regression coverage?
[Try before the explanation.](#a5-archive-data)

<a id="a5-archive-data"></a>
**A5-archive-data:** No. Presentation and persistence are different contracts.
Reopen each exact saved identity and verify its original rating/assessment
there. The return route must still expose the information; merely deleting
the old assertions would not qualify that behavior.
[Return to the question.](#q5-archive-data)

## Qualify the photograph, not just its rectangle

Today's Pick could pass a no-overflow check while its photograph remained
small. A420px cap left unused space on a large display; a wide, unstructured
text column was not evidence that the recommendation was readable. The owner
explicitly rejected both. Presentation needs its own measurable contract. [S86]

Let W and H be the available image column's width and height. For the existing
3:4 portrait frame, choose width=min(W,0.75H) and height=min(H,4W/3).
Container-relative units let the frame follow the actual column rather than
a hard-coded screen breakpoint. `object-fit:contain` preserves the complete
photograph. It does not create source detail or predict fit.

For example, the new browser case visits2457x1167 and2560x1440 displays and
requires the *painted photograph* to exceed600px wide, not merely a large
empty frame. Compute its scale from natural image dimensions and the element
rectangle: min(boxWidth/naturalWidth,boxHeight/naturalHeight). The same
qualification checks paired score edges and bounded text, because a larger
picture alone would not correct the user's reading complaint.

Changed-condition retry: reduce the width to320px. Keeping two constrained
half-height regions makes the picture small again and forces the text into
a cramped pane. Instead, put the full portrait first and let the existing
workspace scroll through the structured details. Verify that keyboard focus
can still reveal each action and return from the score dialog.

<a id="q5-painted-photo"></a>
**Q5-painted-photo:** Why is a900px-wide image element insufficient proof of
a large photograph? [Try before reading the explanation.](#a5-painted-photo)

<a id="a5-painted-photo"></a>
**A5-painted-photo:** A short contain-fitted box can letterbox the actual
portrait into a narrow strip. Natural dimensions and the smaller fitting
scale determine painted size. Verify that size, whole-photo containment,
readable notes and reachable controls together.
[Return to the question.](#q5-painted-photo)

## Compare a possibility without wearing it

The owner asked for two outfits, left and right, in a tab between The look
and Styles. The important boundary is not the extra column: comparing a
possibility must not change the outfit already selected elsewhere. Two
independent recipe references belong to the comparison workspace; the
persisted outfit still belongs to the main studio. [S84]

```mermaid
flowchart TD
  A[Existing205 recipe descriptions] --> B[Left selected recipe]
  A --> C[Right selected recipe]
  B --> D[Render left result only]
  C --> E[Render right result only]
  F[Shared editorials and private-aware garment boards] --> D
  F --> E
  G[Main studio outfit and saved preferences] -. unchanged .-> H[Read-only comparison boundary]
  D --> H
  E --> H
```

Start with white full sleeves and black cargos in the main studio. Open
Compare: that recipe is on the left, while the right begins with a different
pictured garment set. Change only the right to red full sleeves beneath
white half sleeves. The right now shows its three exact garment pictures
and the missing-editorial label. The left image node and the saved studio
outfit remain unchanged. A comparison is useful even when one recipe has
no legacy save/model identity.

Only the selected side is rerendered on a selector change. Opening the tab
constructs the workspace lazily; its205 options are metadata, not205 mounted
previews. With at most K=3 pieces per board, a side update renders O(K)
pieces, although finding its recipe currently scans the fixed N=205 list.
This keeps the implementation simple without calling the lookup constant-time.

Changed-condition retry: upload a private photograph of the red shirt and
return. The board refreshes through the live private-photo callback while
both selected recipes remain intact. An existing fictional model editorial
does not acquire that private photograph; selecting Garment boards makes
the product-based comparison explicit. Tab changes retain choices for this
page, while reload begins a new comparison rather than writing another
private preference.

<a id="q5-comparison-state"></a>
**Q5-comparison-state:** Why not reuse the main studio's outfit selection
for the right selector and restore it when leaving Compare?
[Try before reading the explanation.](#a5-comparison-state)

<a id="a5-comparison-state"></a>
**A5-comparison-state:** Intermediate selections could already persist,
alter other panels or fail to represent unsupported recipes. Restoration
would be a fragile rollback, not independence. Separate transient recipe
references leave the studio untouched throughout. The browser case checks
exact saved bytes and the opposite image node, not merely two final captions.
[Return to the question.](#q5-comparison-state)

## A copied animation must join twice

The comparison release exposed another boundary before publication. A palette
copy can receive the right start time while the browser still has a pending
play task. That task may replace the provisional clock on its first tick.
Correct keyframes and correct initial time therefore do not prove that the
running copy still matches its source. Drift already handled this distinction;
palette transitions now use the same clock aligner after both are ready. [S85]

Consider one visible white garment and a colour transition on the viewport.
The regression deliberately delays the copy's readiness and then introduces
a50ms offset. The older build fails the clock check; the corrected build rejoins
within the unchanged2ms limit. This controlled result isolates the missing
rejoin, not the exact cause of every hosted pixel mismatch.

Changed-condition retry: switch outfits again before the old copy is ready.
The callback must check its recorded ready generation, current copy mapping,
connected field and still-active source before assigning a time. Otherwise a
late completion could revive an obsolete colour. Cancelled-ready AbortErrors
are expected; unexpected synchronization errors are warned rather than hidden.
Readiness adds bounded completion callbacks, not a new idle render loop.

<a id="q5-palette-ready"></a>
**Q5-palette-ready:** Why is matching keyframe data insufficient evidence of
matching colours? [Try before reading the explanation.](#a5-palette-ready)

<a id="a5-palette-ready"></a>
**A5-palette-ready:** The same keyframes sampled at different times produce
different intermediate colours. Alignment must survive pending play tasks,
and stale completion must not align a replacement to the wrong source.
The delayed-ready clock case complements, rather than replaces, the existing
180-frame colour traces and actual corner-pixel check.
[Return to the question.](#q5-palette-ready)

## Make every recipe visible without generating every photograph

What does complete visual coverage cost when the ingredients already exist?
The owner accepted the reuse-first proposal after asking whether two hundred
combinations meant two hundred AI generations. The implementation separates
a *recipe* from a *photograph*:205 styled recipes reference just15 garment
images. No board raster is generated or saved for each arrangement. [S81]

Take red long sleeves, white half sleeves and black cargos. That order was
outside the legacy model-selection schema. The coverage ledger already knew
the desired garments, however. A board can show all three product references,
label inner/outer/trousers and state the hem convention without pretending to
have a new on-person photograph or inventing a compatible private key.

```mermaid
flowchart TD
  A[Owned inventory and scoped recipe enumeration] --> B[205 exact styled recipes]
  C[15 shared raster product assets] --> D[On-demand board renderer]
  B --> D
  E[Browser-private photo overrides] --> D
  D --> F[Twelve lazy cards per page and detailed board]
  B --> G[Independent legacy-model identity and artwork lookup]
  G --> H[57 existing model editorials]
  F --> I[Exact selected pieces, with support limits]
  H --> I
```

For N recipes containing at most K pieces, recipe metadata is O(NK); source
image storage depends on G distinct garments, not N pictures. Here K is at
most3, G is15, and at most12 gallery cards are mounted. This is a bounded
composition renderer, not local image inference. Browser image decoding and
caching still consume memory; asset reuse is not zero runtime cost.

Changed-condition retry: switch the same white long sleeve from tucked to
untucked. The recipe and label change, but its product-image references do
not. That saves image production honestly only if the interface says the
hem is an instruction. Showing the unchanged board as a new worn-hem picture
would claim a result that was never produced. Its existing untucked editorial,
when present, remains a separately mapped photograph.

<a id="q5-board-coverage"></a>
**Q5-board-coverage:** All205 boards load. Should an export now report zero
missing model photographs or allow63 new private outfit identities?
Reason about the two boundaries before [reading the answer](#a5-board-coverage).

<a id="a5-board-coverage"></a>
**A5-board-coverage:** Neither. The additive board coverage is205/205, while
model-photo coverage remains57/205. The63 compositions can be visually
reviewed as ordered garment boards without migrating the legacy model/save/
score schema. An unsaved exact piece selection is labelled accordingly.
The exhaustive browser audit checks every recipe and15 image URLs; private
override, error and exact-editorial tests check different promises.
[Return to the question](#q5-board-coverage).

## An eventual match can hide a one-frame flash

What does “synchronized” mean when the user can see every intermediate frame?
VALET paints matching wallpaper inside transparent garment cards. The main
field's gradient leaf now owns the colour transition; its windows copy that
same pseudo-element target rather than
animate inherited properties on the entire interface. Geometry can wait for
one requested frame. A palette copy cannot always wait that long. [S80]

Consider a brown-to-green change arriving inside a rendering callback. The
new target is immediately inherited by a window. The main field remains at
the beginning of its fade, while the window has no copied animation until the
next geometry update. For a frame it is already green; then it jumps backwards
to brown and follows the fade. A later equality assertion passes even though
the owner has seen the flash.

```mermaid
flowchart TD
  A[Preview publishes new palette targets] --> B[Settings mutation callback before paint]
  B --> C[Read actual gradient-leaf transitions]
  C --> D[Copy keyframes and pseudo-element target with held time and fill]
  D --> E[Paint matching interpolated fields]
  B --> F[Request batched geometry update]
  F --> G[Align existing and newly created windows]
  G --> D
```

The repair separates palette synchronization from geometry. The mutation
callback installs copies before paint; pending animations hold the source
colour until their shared clock starts. The geometry path reuses the routine
for fresh cards. This keeps the invariant at the layer that needs it, without
a permanent JavaScript sampling loop or colour animation on every descendant.

Changed-condition retry: switch outfits again halfway through the fade.
The source browser transition changes identity and starts from its current
interpolated colour. Cancel the previous local copy, copy the new actual
keyframes and time, and retain the same first-frame invariant. Reusing the
old start colour would introduce another jump even with the correct duration.

<a id="q5-first-frame"></a>
**Q5-first-frame:** A test polls until the two fields match, and it passes.
What additional observation can distinguish a correct fade from this bug?
Attempt an answer before [reading the explanation](#a5-first-frame).

<a id="a5-first-frame"></a>
**A5-first-frame:** Record each visible field's three palette channels on
successive rendering frames, force an update at a rendering boundary and
require positive transition/window coverage. The old build then exposes the
final colour before recovering; a normal-timing run had passed it. Screenshot
pixels still establish spatial compositing, while this bounded observation
tests temporal continuity. Neither is human appearance approval.
[Return to the question](#q5-first-frame).

### A clock assignment can also be provisional

The first hosted board release uncovered another boundary after the palette
trace passed: a garment's drifting gradient could remain 49.998 ms behind the
source when motion resumed. During a pending CSS play task, assigning the
source's current time does not promise that both final start times will be
chosen on the same timeline tick. [S82]

Keep the immediate assignment, then await both animations' `ready` promises.
When they resolve, align start times again only if the field is connected,
both animations are still current, and this is still the latest readiness
generation. A weak map stores the pair and both promise identities, not just
the objects: pausing and resuming can create another pending play task without
replacing those objects. Cancellation is expected; unexpected errors are
logged. The work stops at readiness, rather than becoming an idle frame loop.

The worked retry delays a local completion and gives it a 50 ms offset.
The old production localhost fails the unchanged 2 ms check; the candidate
rejoins the source. Its first two attempted fixtures never reached that
condition, so they cannot be counted as evidence of the bug. This test is a
controlled pending-start boundary, not a human visual review of animation.

<a id="q5-ready-clock"></a>
**Q5-ready-clock:** Why is remembering only the source/local animation pair
insufficient after a pause? [Compare your reasoning with the answer](#a5-ready-clock).

<a id="a5-ready-clock"></a>
**A5-ready-clock:** The objects can survive while their `ready` promises change.
A cache keyed only by objects would skip the new pending start; an old promise
could also finish after a replacement. Track the current promise generation
and recheck it before applying the clock.
[Return to the question](#q5-ready-clock).

## A quiet texture can still make an expensive frame

Why could a slow-moving wallpaper make selecting a shirt feel slow? The
interesting quantity is not only the PNG's file size, but how that resource
is represented inside animated styles. The performance report came immediately
after the complete board deployment. Removing glass would change the design
without first showing that glass owned the cost. [S83]

```mermaid
flowchart TD
  A[Unchanged inventory] --> B[Update selection markers only]
  C[Visible garment windows] --> D[Read all geometry and active styles]
  D --> E[Write positions and synchronized clocks]
  F[Generate texture pixels once] --> G[Encode local PNG Blob]
  G --> H[Short document-owned URL]
  H --> E
```

The original update wrote a window position, read its card's border, then
repeated this for the next window. A border read can force the browser to
finish preceding layout work. Collect bounds and borders first, then write;
collect active styles before starting palette copies as well. A window outside
the view needs neither a rectangle nor a drift-animation lookup. Keep the
earlier first-frame and readiness guards: batching is not permission to move
synchronization past the paint boundary.

The first retry lowers layout events from294 to42, yet leaves substantial
style time. The generated grain and Perlin pixels were encoded inside inherited
CSS values of roughly136KB and65KB. Replacing only those URLs with local Blob
references preserves the actual PNG bytes and markedly improves the controlled
trace. The implementation then encodes once asynchronously and publishes short
document-owned URLs. They are never private-backup state; hiding a page must
not revoke resources that its resumed document will still use. An encoding
failure remains visible rather than producing a success-shaped empty texture.

Selection has a similar identity boundary. Preserve the existing card/images
when ordered garment IDs and exact local-photo values still match; update only
pressed state, selection class and marker. A changed filter or photo invalidates
that retained inventory. A node-identity regression and actual local-photo
tests guard both sides. One cache that ignores photo changes would be fast
and wrong.

In the same1920x1080/DPR1.5/fourfold-throttled Edge interaction trace, p95 frame
interval falls from194.4ms to50.1ms and layouts from294 to42. The unthrottled
desktop was mostly near16.7ms already. These are scoped observations, not the
owner's hardware or a universal FPS promise; full compatibility and delivery
are separate gates.

Resource locality needs the same precision as cache identity. A Blob URL has
no hostname, but its `origin` is the owning document's origin. The old
hostname-only network assertion incorrectly called these local resources
external. Compare origins instead, while retaining remote-request rejection.
The first full run's other failure occurs before browser-context creation;
its cause remains unproven. The corrected fresh full run passes all135 cases,
followed by eight cases on the actual localhost. Neither a focused pass nor a
decoded texture alone substitutes for those delivery checks.

<a id="q5-texture-cost"></a>
**Q5-texture-cost:** If a shirt selection keeps the same inventory IDs but a
local photograph changes, may the cards be retained? Before
[reading the answer](#a5-texture-cost), identify the cache invariant.

### Compare after attempting the retry

<a id="a5-texture-cost"></a>
**A5-texture-cost:** Not unchanged: compare both ordered IDs and exact photo
values. Otherwise the gallery can keep an obsolete private photo. A new
selection marker alone is cheap; a new resource must invalidate the image.
[Return to the question](#q5-texture-cost).

## A score is not a photograph, or a fact about skin

What does a researched colour tool actually promise? In this wardrobe it
offers starting palettes, context and reservations, not a diagnosis of a
person's undertone. Medium/deep skin and undertone are different concepts.
An editorial source can support trying a colour without proving that this
exact garment pairing deserves a particular numerical score. [S78]

Consider cocoa waffle with washed blue denim. The owner rejected its casual
direction while accepting blue/brown in elegant dressing. Research also
documents casual blue jeans with brown. The honest result is contextual:
retain the general counterexample, record the requested casual preference,
and reassess this Henley composition rather than declare the hues incompatible.
Its tucked review changes from92 to65, with the casual-coherence reservation
explicit. Changing the bottom to light-grey plain denim requires another
authored tuple, not subtraction from the blue score.

```mermaid
flowchart TD
  A[Confirmed garment facts and requested style context] --> B[Authored five-component review]
  C[Public sources with access and scope limits] --> B
  B --> D[Versioned exact-composition ledger]
  D --> E[Validated identity lookup and sum]
  E --> F[Guide, shared dialog and private handoff]
  G[Independent artwork and recommendation policy] --> F
```

The ledger has95 composition/hem rows and five bottom columns. Three cells
are invalid because the owned white-over-lilac layer permits jeans, not
cargos:95 times5 minus3 equals472 authored slots.517 supported and historical
identities resolve them because private aliases remain distinct. The browser
validates identity, chooses one row/column and sums five integers. It never
estimates aesthetic points from RGB distance, skin, model, lighting or a
fallback copied from another bottom.

Changed-condition retry: choose white over lilac with light-grey denim.
It has an independent metadata-led review, but no matching editorial image.
The image placeholder must remain, while the score dialog and private export
can show the authored assessment. Expanding the old artwork gate merely to
make the score appear would falsely advertise a picture and could alter
recommendation eligibility. Keep those policies separate.

<a id="q5-colour"></a>
**Q5-colour:** A source shows brown tailoring with pale blue. Can it validate
the Henley/washed-denim score, or a claim that one undertone suits every Indian
man? Stop and identify the evidence boundaries before [reading the answer](#a5-colour).

<a id="a5-colour"></a>
**A5-colour:** Neither. Different construction, wash, cut and colour-field size
change the outfit; a palette example does not validate numerical points.
Ethnicity does not fix undertone, and no personal skin analysis was performed.
The useful source supports a contextual possibility, not those broader claims.
The [guide](../../COLOUR-GUIDE.md) records article access limits and the
current local-delivery workstream; frozen editions remain historical.
[Return to the question](#q5-colour).

## Native pixels are an input, not an export setting

Why did a600x800 cover still look bad when the browser decoded it correctly?
The rejected lilac/denim example began as a541x726 panel in a four-outfit
sheet. Those roughly393,000 samples were already limited; resampling them
into480,000 output pixels could not recover denim weave or skin detail.
Nor could a sharpening filter remove the source's invented repeated pattern.
The owner's original jeans reference showed ordinary washed denim. [S73]

The repair starts earlier in the chain: one standalone1086x1448 generated
photograph, about1.57million native pixels, preserving the existing outfit and
walking composition. This is roughly four times the panel's native samples,
not proof of four times the perceived quality or exact garment reproduction.
The clean and lettered editions share that master. Local Bodoni text keeps
spelling deterministic; a head-only occlusion preserves the face without
relocating the model or replacing the full-bleed room.

```mermaid
flowchart TD
  A[One reviewed native photograph] --> B[Clean WebP at native size]
  A --> C[Local typography and head occlusion]
  C --> D[Cover WebP at the same native size]
  B --> E[Exact identity to immutable asset and hash]
  D --> E
  E --> F[Preview and galleries]
  E --> G[Both exported coverage ledgers]
```

Predict the failure if only the preview URL changes. The photograph can look
better while its export still hands back the rejected image. Here both use
`editorialPath` and `editorialRevision`; the private outfit key remains separate.
Old URLs retain their exact historical bytes for older compiled clients.
Changed-condition retry: selecting the tucked lilac look must **not** borrow
the untucked replacement. Its distinct hem still resolves its own historical
art until independently repaired. The new path regression checks that boundary.

Only the supplied example is newly visually qualified. The remaining legacy
catalogue is not made photographic by adding an HD suffix, and this one repair
does not complete the broader pose/spelling work. See the focused
[quality guide](../../EDITORIAL-IMAGE-QUALITY.md) for reproduction and limits.

## Separate the subject from its backing

What should a transparency slider make transparent? The owner's product-card
request is a useful counterexample to simply lowering an image's opacity.
These defaults were RGB pictures: white cloth and the pale floor both belonged
to the photograph. Fading the element would fade both. Multiplying it into the
glass would change the garment's colour. Neither implements a background-only
control. [S72]

The correction separates the layers before the browser sees them. An offline
GrabCut pass starts with the known placement rectangle, estimates foreground
and background colour groups for eight iterations, and keeps the largest
connected garment. It stages a lossless RGBA WebP: three colour channels plus
an alpha channel. Every fully opaque pixel retains its previous RGB values;
only the approximate outer boundary receives alpha softening. All fifteen
outputs are reviewed together over a dark backing, which exposes retained pale
floor and missing white cloth more clearly than another white sheet.

The cutouts get a new `garments/transparent/` namespace. Replacing bytes at the
old pathname would break the protected local snapshot's older compiled clients:
a new query-string revision cannot make a plain static server retain old bytes
at the same pathname. Keep those original URLs and publish the complete new
asset set before atomically switching the entry document.

```mermaid
flowchart TB
    A[Generated opaque product default] --> B[Offline bounded foreground matte]
    B --> C[Reviewed RGBA garment]
    C --> D[Opaque foreground image in browser]
    E[Static white and grain backing] --> F[Backing-only opacity]
    G[Validated optional preference] --> F
    F --> H[Product card composition]
    D --> H
    I[Private photo override] --> J[Unprocessed original override path]
```

In the browser, a pseudo-element supplies white and a static grain tile behind
the image. A0-100 transparency preference changes that backing's opacity from
one to zero, leaving image and ancestor opacity at one. Reduced transparency
and forced colours override decoration independently. Private overrides take
their original path: the app does not silently segment a person's photograph.
The cost is an approximate offline matte and larger lossless assets, not a
new runtime detector or a promise of perfect garment edges.

**Prediction CH05-BG01:** turn the backing completely clear on the white top.
Should its central cloth pixel become translucent? No: it remains alpha255;
an empty corner is alpha0. Retry after blocking browser storage. The visible
surface can change for this visit, but the existing warning must say the choice
is not durable. These are separate image-composition and persistence checks.

Native selects illustrate another boundary. Their translucent closed control
does not determine the expanded browser popup's paint. Explicit opaque option
colours and matching `color-scheme` fix the owner's dark-theme contrast report
without replacing native keyboard interaction. A computed palette and working
keyboard path are technical evidence, not proof of appearance on every OS.

The activity photographs follow the same separation principle at a different
layer: an introductory style scene is not the canonical outfit. Seated Xbox
gaming, metro reading and flower selection join the retained skate-park flip
through `overviewArt`; exports list four supplementary images without increasing
the57 covered combinations. Their props never create inventory. A fresh README
capture records the new UI; frozen book/PDF editions keep their older cutoff.

## Transparent to which layer?

Turn the backing clear. If the pixels underneath belong to a brown card, what
should appear? The first implementation answered that literal compositing
question correctly and the product question incorrectly. The owner wanted the
wallpaper. Alpha transparency does not skip ancestors just because a more
distant background would look better. [S74]

Making the whole card or panel transparent would also change label contrast
and tie the garment slider to glass strength. Instead, a clipped field paints
the existing wallpaper inside each generated garment frame. Its dimensions
are the viewport's, with an offset equal to the negative frame position;
it is not a miniature gradient stretched to each card. Above that field sit
the existing white/grain backing and opaque RGBA garment. Brown panel/card
paint and readable captions remain outside this composition.

```mermaid
flowchart TD
  A[One preview palette and static noise tiles] --> B[Viewport wallpaper]
  A --> C[Same viewport field clipped to garment frame]
  C --> D[White and grain at one minus transparency]
  D --> E[Opaque garment foreground]
  F[Scroll or resize or new frame] --> G[One scheduled geometry update]
  G --> C
```

The first candidate interpolated inherited colours on the entire issue shell.
That preserved matching paint but multiplied style work in unrelated content:
a five-second local comparison measured3.467 seconds of style recalculation
against0.932 on the prior build, and the full run had four timeouts among119
cases. That failed attempt matters: one animation is not necessarily cheaper
when its changing properties inherit through a large tree. [S74]

The shell publishes static targets. The S74 release put colour transitions on
the original wallpaper; S99 narrows that ownership to its gradient leaf.
Visible fields copy the source transition's actual pseudo-element target, keyframes,
timing and clock. New windows also adopt the existing drift clock rather than
starting an independent54-second cycle. A separate local observation measured
1.217 seconds of style recalculation, not a universal performance guarantee.
Observers and scroll/resize events batch geometry reads and writes only when
needed. Offscreen fields, solid backing and accessibility policies suppress
unnecessary paint. There is no new JavaScript animation loop or noise generator.

Worked check: set glass to200% and garment transparency to100%. Compare a clear
corner with the unobscured wallpaper at that same viewport coordinate. The
old opacity assertion would pass while this screenshot comparison fails.
At50%, the corner must lie halfway between solid white and wallpaper, while
the white shirt's opaque centre does not change. Retry after scrolling to the
last garment or opening private tools: a field that forgot its viewport offset
or started a new palette would now expose a seam. The real-pixel regression
exercises those conditions, plus both themes and narrow layouts.

The same principle applies to layout evidence. Widening the separate Preview
tab did not repair the owner's148-pixel pieces column in the main Collection.
The new main-view rail uses240px/20vw/400px bounds, and its three desktop tests
deliberately do not navigate to Preview before measuring. A test must reproduce
the reported screen, not a nearby screen with the same heading. [S75]

## Back the letters, not the whole interface

A moving photographic palette can expose fine editorial strokes that were
already difficult to read in the light theme. The owner's examples name the
italic wardrobe title, garment labels and masthead. These share Bodoni
lettering, not one HTML tag: applying a shadow to every `em` would miss regular
garment names and also catch unrelated score labels. Target the actual display
roles within the issue instead. [S68] This is the historical18 December
treatment; S94 above supersedes its issue-only scope and single-shadow strength.

The small single shadow paints behind each glyph without changing its layout.
This keeps the existing line breaks, column widths, colours and photographs.
The theme token removes it in dark mode and forced colours; ordinary interface
copy never receives it. This is a narrow correction, not a reason to increase
glass opacity or apply a filter to the entire card.

**Worked check:** compare a garment label's rectangle with the shadow token
enabled and temporarily set to `none`. The rectangles must agree while the
computed text shadow differs. Retry in dark mode: the default token must now
resolve to `none`, not merely an invisible shadow colour. These checks protect
scope and layout; they cannot establish the owner's perceived readability.
The previous frozen editions are not renewed by this source addition.

## A loaded image owns its ambient colour

The wallpaper's new job is to borrow the selected preview's colours without
changing the photograph. A thumbnail's load event is not permission to repaint
the room: only the current preview owns that result. The browser samples a
decoded image at32x32, keeps five frequent quantized colours and feeds three
into broad theme-backed gradients. Existing private photo preparation reuses
the same sampler. No server, garment detector or new inventory is involved.

```mermaid
flowchart TB
    A[Select a preview] --> B[Issue a generation token]
    B --> C[Decode its image]
    C --> D{Still the current selection?}
    D -->|No| E[Discard late completion]
    D -->|Yes| F[Reuse cached colours or sample32x32 pixels]
    F --> G[Retarget CSS colour transition]
    G --> H[Clipped slow gradient drift beneath sharp content]
```

Consider changing outfits twice before the first image decodes. Disconnecting
an event handler does not cancel an already-running decode promise. The token
check after the await is what prevents the old image from recolouring the new
preview. The cache's revision-bearing URL also matters: a replacement image
at a new revision must not inherit the previous photograph's colours.

The Gaussian grain is one local static tile, not random pixels regenerated
every animation frame. A separate CSS transform moves the gradient inside a
clipped fixed host. Reduced motion stops transitions and drift; it does not
implicitly remove glass. Reduced transparency and forced colours remove the
decorative host independently. Whole-image colours include the room and model,
so they must not be described as detected garment colours.

**Prediction CH05-WP01:** a delayed old decode completes after Clear all.
Should the last outfit's palette return? No: Clear all invalidates that decode
and restores the default. Retry by blocking canvas reads while retaining a
successfully loaded photograph. The photo stays usable, the wallpaper falls
back and a visible message explains why. The browser regression exercises both
conditions rather than treating a colour-token string as evidence of ownership.
Source: S67. Frozen reader/PDF editions retain their previous cutoff.

## Noise is not one thing

The owner next asks for faster colour, more grain and an adjustable Perlin
layer. A1.5-times-faster transition lasts seven divided by1.5, about4.67 seconds;
it does not last3.5 seconds and does not change the54-second drift. Fine Gaussian
grain rises to9% opacity. Perlin adds a different scale of texture. [S69]

Independent Gaussian samples create speckles; Perlin combines neighbouring
gradient contributions into a continuous field. A shuffled local permutation
selects lattice gradients, quintic interpolation softens their joins, and
wrapping the lattice makes the repeating tile seamless. Three frequency layers,
or octaves, add smaller details with successively smaller weights. Sampling
them once into a256px image avoids calculating noise on every animation frame.

The burger-menu strength controls only the Perlin layer's opacity. At0 it is
absent; default35 maps to17.5% opacity, while100 maps to50%. These are strengths,
not detected colours or garment changes. An optional validated preference
reuses the existing local saving and private export boundary.

**Worked example:** use Home on the focused slider, close the menu and reload.
The value should still be0 and Perlin should remain invisible, but grain and
preview colour still work. Retry with writes blocked: the adjustment works for
this visit and a visible storage warning appears; reloading returns to the
previous saved value. A successful current-page change alone cannot establish
persistence. Separately, forced colours hides the whole wallpaper without
rewriting the saved strength. Source: S69; actual checks are in workstream51.

## Count pictures at the right boundary

A wardrobe count is not an image budget. Ten owned tops and five bottoms
give50 basic garment pairs. Two hems turn those into100 single-top photos.
Seven long sleeves can also sit under three owned half sleeves with each
bottom:105 layered compositions, using the existing fixed layered hem.
The scoped target is therefore205 photos, not the517 private/reference choices
returned by the broader historical enumerator. Only142 styled states are
currently selectable, so the broader target contains63 application gaps as
well as missing artwork. [S70]

```mermaid
flowchart TB
    A[Owned garments and explicit styling scope] --> B[Enumerate compositions and hems]
    B --> C[Join runtime catalogue by garment order and hem]
    C --> D[Preserve private aliases without counting extra photos]
    D --> E[Covered pair or explicit missing reason]
    E --> F[Export full ledger and computed totals]
```

In the grey-ribbed/charcoal/black-cargo layer, an implicit and explicit outer
can have different private rating keys. They still cover one photograph.
Conversely, red under a white half sleeve is a prospective owned composition
but not a selectable current style. Exporting it as a valid runtime outfit
would turn a planning record into false application support.

The ledger therefore holds separate composition, private-state and image
identities. It derives records on export instead of hard-coding205, joins via
a map, and uses sets to count distinct assets. It runs only when requested,
not in the render loop. The domain check reads every covered raster file and
compares its hash prefix with the exported revision: catalogue membership alone
cannot establish that deployable image bytes exist.

**Worked example,18 December audit:**57 clean photos plus57 covers occupy10.6 MB at this cutoff.
They cover57 of205 targets, leaving148 photos, not296 new photographic scenes.
Two deliverable files per target would mean296 additional files; generation
calls can differ again because of batches and retries. The current average
projects27.6 MB of extra final WebP pairs, excluding originals and backups.
Held replacements do not cover additional combinations, and byte counts cannot
establish a credit tariff or future unit-price increase.

<a id="ch05-img01"></a>
**Prediction CH05-IMG01:** another bottom is confirmed. How many photos does
this scoped model add? Try changing B in `B * (2 * (L + S) + L * S)` before
[reading the answer](#ch05-img01-answer).

<a id="ch05-img01-answer"></a>
**Answer:**41:20 single-top hem states plus21 layered states. This is a target,
not an instruction to generate or an assurance of runtime support, garment
fidelity, brand spelling or unique poses. [Return to the question](#ch05-img01).
See [the audit and export schema](../../OUTFIT-IMAGE-COVERAGE.md); actual checks
and local-delivery limits belong to workstream52. Existing frozen editions
retain their earlier review identity.

## Reuse a representation without inventing a photograph

Complete visual browsing need not mean complete photographic production.
The19 December research finds15 reusable garment-only WebPs occupying2.52 MB.
These are raster product approximations, not drawings. A board recipe can join
two or three existing assets; a205-view catalogue need not store205 new boards.
Arrange images in the DOM and render a downloadable canvas only on request.
The change is in representation, not an image-generation trick. [S79]

Compare a white top with olive cargos. A proposed board resolves the two exact
garment IDs, chooses the actual local overrides if present, and lays out their
photographs. A missing editorial remains missing. Its authored score and saved
private key are still independent. Label the board as a board rather than
claiming the person wore those exact clothes.

**Changed condition:** add a brown long-sleeve inner beneath a white outer.
The board now references three pieces. It can convey their palette and product
textures, but cannot demonstrate realistic sleeve occlusion, the outer's drape
or a tucked hem. A worn compositor needs pose-aligned garment assets and
occlusion/hem rules; pasting flat product photos on a body supplies none of
that geometry. A reusable fixed-pose body would also conflict with the current
distinct-pose catalogue contract unless explicitly scoped as another mode.

This design exchanges some realism for bounded production cost. Keep existing
editorials for realism and add them selectively, rather than automatically
generating on every selection. Selecting from a small asset set can avoid new
inference; moving inference to the laptop merely substitutes model/runtime
disk and compute for a hosted tariff. Lazy loading reduces initial transfer,
not the retained bytes, and decoded image memory exceeds compressed bytes.
No new mode has been implemented or visually qualified by this research.

<a id="ch05-reuse01"></a>
**Prediction CH05-REUSE01:** a sixth bottom is added. Does supporting its41
additional scoped states require41 new board raster files or41 AI calls?
[Try the reasoning before the answer](#ch05-reuse01-answer).

<a id="ch05-reuse01-answer"></a>
**Answer:** not for product boards. One new usable garment image can join the
existing garment assets, while enumeration, eligibility, keys and UI still
need proper support. A hem label is not a worn tuck preview, and no new board
counts as a covered photograph. Independent human scenes would require their
own production and review. [Return to the question](#ch05-reuse01).

## Static is an architectural boundary

Vite compiles the browser application into `dist`. GitHub Pages serves those
files over HTTPS. There is no runtime server that can update inventory, call an
AI with a hidden API key or persist an account's clothes. Inventory changes
therefore mean reviewing source, rebuilding and publishing. This follows the
owner's intended workflow: provide new garment references to the development
partner, then update the site's reviewed inventory.

The Vite base path is `/Valet-de-chambre/`. It matters because this is a project
site under an account domain, not the domain root. Asset URLs must keep the
prefix. A development server that accepts any root path can hide broken
deployment paths, so the browser suite uses the real prefix even locally.

### Worked example CH05-W01: change a garment safely

Add a confirmed garment and its rules, review its raster study, and revise the
counts in the interface and relevant tests. Run
`npm run build`, `npm test` and `npm run test:e2e`. The build includes strict
typechecking. Unit cases examine inventory, pairing invariants and stored data;
browser cases exercise decoded photographs, actual outfit changes and failures.

Image generation is an authoring step, not a runtime dependency. Approved
originals become optimized same-origin WebP assets before the build. The cover
loads eagerly with a responsive source set; later editorials load lazily.
Descriptors must report actual pixel widths. More importantly, resolution
selection is not composition selection: `srcset` offers sharper versions of
one picture, whereas `picture` selects the separately generated portrait cover
below 700 pixels. That preserves the intended pose and negative space rather
than trusting a desktop crop to work on a phone.

Fonts are production assets too. Bodoni Moda's upright and italic WOFF2 files
are served locally under their accompanying SIL Open Font License. A preload
prioritizes the upright face, while `font-display: swap` preserves readable
fallback text during failure or delay. The browser cases check real loaded
faces and also block them deliberately. A CSS family declaration alone would
not prove that visitors received the intended typography.

Responsive images also need responsive composition. The expression spread's
first mobile version combined an aspect ratio with a minimum height, producing
a transferred minimum width of 465 pixels. Hiding horizontal overflow would
have concealed the contract error. Removing that ratio on phones and specifying
the intended mobile height let the spread fit 320-pixel layouts naturally.

Keep the image provenance manifest separate from ownership data. A fictional
model's shoes belong to a composed editorial, not the wardrobe. Likewise,
generation authorization is not proof of exact fabric fidelity, personal
likeness, user acceptance or publication success.

Review the changed source, stage only intended files, and commit using the
verified owner identity. The Pages workflow builds on main, runs the checks,
then uploads only `dist`. The deploy job receives Pages and identity-token
permissions; the build job only reads source. A hosted failure stops deployment
rather than publishing unverified output.

### Changed-condition retry CH05-R01: the hosted browser fails

A passing local Edge run does not prove a Linux Chromium run. Inspect the
actual failing step and its logs before changing code or retrying. A missing
browser installation is different from a broken saved-look assertion. Correct
the relevant cause, publish the reviewed correction, and bind the result to
its new commit. Do not describe a previous commit's successful checks as proof
that the correction deployed.

<a id="ch05-q01"></a>
**CH05-Q01.** Why does a successful Pages API setup response not establish that
the wardrobe is online? [Attempt first.](#ch05-a01)

## Observe the target, not a proxy

### Worked repair: preserve the bytes you actually reviewed

The18 December release demonstrates why "works on Windows" is not a provenance
policy. A framing-layout JSON file had1050 CRLF line endings when the image
renderer hashed it. Git's text conversion stored LF bytes. Linux therefore
rejected the same rectangle values: SHA-256 identifies bytes, not equivalent
JSON objects. The hosted failure was correct.

The fix is deliberately narrow: mark the hash-bound layout input `-text` in
`.gitattributes` and stage its originally hashed bytes. The resulting staged
blob must hash to the retained receipt before pushing. No crop is changed,
no historical image receipt is rewritten, and the test still hashes raw bytes.
An alternative new pipeline could define canonical JSON before its first
receipt; retroactively pretending an existing raw-byte hash was canonical
would erase the evidence boundary.

Now change the condition: the browser bundle works, but browser-test collection
fails before opening a page. These are different loaders. Vite resolves JSON
for the browser; Node ESM requires an explicit JSON import attribute. Adding
`with { type: 'json' }` to the catalogue imports makes that boundary explicit
without changing the browser data or weakening the tests.

A current screenshot adds another boundary. Capture the production build in
an empty disposable browser, record the compiled asset hashes, and render
documentation only from an approved local input list. The captured source may
still be dirty: record that fact rather than attaching the previous commit's
identity as though it fully described the picture. The two README manifests
separate production capture from editorial page rendering. Their hashes bind
bytes; actual visual review and successful Pages publication remain separate.

On22 December the owner narrows the README presentation: fresh images, dark
backgrounds only. This applies to the five magazine pages and every captured
UI state, not the live application's default theme or the backgrounds baked
into garment photographs. Persist the real dark toggle, reload the entrance,
and capture the actual published site in a new disposable context. Record the
served entry/JS/CSS hashes rather than hashing an unrelated old root `dist`.
Await visible photographic-template readiness as well as image decoding.

The resulting seven captures describe42 garments and six style families;
five dark pages replace old fifteen-piece, four-style and questionnaire-era
copy. Check the real output pixels at every page corner, not only CSS colour
declarations. The renderer also retains font, bounds, spacing, image-only-link
and destination checks. A contact review of all five pages plus native review
of the two dense pages qualifies this documentation slice, not every live
application state or the owner's taste. Product-photo pixels stay unchanged.
The two receipts still separate capture-controller identity from served
runtime identity and editorial output. The reviewed553934-byte edition then
reaches GitHub in fcf0b26. Downloading the actual README and five image bodies
and comparing their bytes closes publication; issue92/Project22 completion is
verified separately. A documentation-only `[skip ci]` avoids an unnecessary
application deployment, not an application's release checks. [S135]

The next request changes where pictures live on the developer's PC. A published
image is not necessarily needed as another file in every rehearsal. Metadata
inspection finds about4.3GiB of images in Actions staging alone, versus164MiB
in the canonical public directory. Deleting the tracked originals with
`git rm` would save the wrong copy: the next production build would lose its
historical URLs. Keep Git custody and evict only verified working/cache bytes.

Follow one photographic mask. The admission tool downloads its current Pages
URL and requires exact equality with the published Git blob. The registry then
binds its relative path, byte count, SHA256 and immutable commit. When that
working file is absent, Vite redirects the original localhost URL to the pinned
GitHub image. Development checks `public`; preview checks its actual output
directory, not an unrelated source file. CI's full checkout still packages the
original image at its established production URL.

Successful display is not enough for this example. A redirected photograph
can render but taint a canvas. Set anonymous CORS before assigning an image's
source, decode it, then read pixels for the existing masked colour operation.
The regression redirects real bases and masks through a second HTTP origin
and requires a ready, readable canvas. Ordinary photographs, private overrides
and unmasked pixels retain their original meaning.

Trace every pixel consumer, not only the first canvas. The displayed
editorial also reaches `photoColors` through the wallpaper palette. Fixing
only the masked-template loader leaves that second route tainted on
remote-backed localhost. A production fixture proves the actual
`getImageData` SecurityError; navigation and font timeouts are different
failures, not evidence for the same diagnosis. The shared photograph helper
therefore selects anonymous CORS too. Require readable editorial pixels,
the real sampled palette and exportable masks in the same second-origin
regression. This is functional image transport, not a reinstated cosmetic
wallpaper release gate.

A different image can remain unreadable without any network failure:
an offscreen lazy image may not have requested its source yet. In the
short-screen comparison retry, observe `complete`, `naturalWidth`, bounds
and unfinished requests rather than guessing that every decode wait is
CORS. Scroll each real image into view before awaiting decode. This
preserves the browser's lazy-loading contract and verifies actual
reachability; enlarging the timeout or treating an unrequested image as
already decoded would not.

The same prerequisite belongs in automatic Tools: use the existing screen
helper before decoding a required board or card image. An isolated pass
does not erase a complete-run timeout. Keep the194-pass/one-failure local
diagnostic separate from the168-pass hosted failure and from the subsequent
fourteen-case focused pass; only the replacement complete hosted run can
qualify its release.

One final retry concerns the URL rather than the pixels. When local public
files are absent, development CSS can retain a root-relative
`/editorial/grain.png` or blurred-cover URL instead of the Pages prefix.
A prefix-only redirect misses that request even though the image is in
the registry. Resolve both registered forms through the same allowlist and
local-file precedence; never turn every unknown root URL into a remote
fallback. Exercise both forms in development/preview guards, then inspect
actual browser responses. The final thin-mode probes read the real palette
and report zero failed images, rather than counting a successful DOM as
proof that decorative CSS resources loaded.

Now change the constraint: the local file contains an unpublished edit.
Existence takes precedence in the server, and unequal bytes disqualify cleanup.
Build/test/onboarding hooks restore missing Git originals when tools need
local files. An isolated rehearsal restores into its own tree without changing
the parent index. Deletion receipts retain each exact target and recovery URL;
protected output, private masters, changed files and root `dist` are excluded.
Git object storage and network-dependent browser caches are separate costs.
This trades disposable working copies for an internet requirement, not for
invented offline availability. [S136]

Change the constraint again: an ignored staging directory contains another
Git checkout. Its source is not disposable just because its parent is ignored.
Preserve that source tree and index. In this cleanup, only an untracked
`dist` in an exact-origin Valet rehearsal contributes build-cache candidates;
another repository, unknown origin or tracked output does not. Recheck that
condition at apply, not merely when printing the plan.

Finally remove the actual files before testing the fallback. All772 canonical
rasters are absent while the existing product, Styles, pixel/hem and automatic
board journeys pass on both development and preview. Restore every canonical
hash, build separately, then re-evict. The net result is9113 pre-existing
copies /2011329196 file bytes, not the larger sum of two deletion receipts:
recreated originals and temporary validation builds are not additional savings.
All654 protected image/entry hashes and17 nested public-index digests remain
unchanged. This is measured file-byte removal, not a physical free-space claim.

Close the example at its actual release boundary. Exact source122e802
passes Website50979160386: six image guards,123 domains and all195 functional
browser cases together, then deployment. Fetch the public entry and compiled
assets and compare them with the qualified candidate; run the three existing
public journeys independently. Those checks pass too. A final custody read
still finds all772 canonical rasters absent and every protected/nested digest
unchanged. This completes transport and custody qualification, not owner
appearance approval, offline availability or renewed frozen-edition review.

The next morning supplies a changed-condition retry: the owner copies a
localhost charcoal-image address after later validations. Do not decide from
that string alone. An image element retains its original `src` through a302;
the browser's response chain identifies the byte supplier. Here disk inspection
and local200 reveal a real regression: all772 previously pruned images have
been restored, and the final re-prune was missed.

Keep restoration for build correctness, but make its lifecycle explicit:
restore -> validate -> re-prune verified copies -> check absence and responses.
Refresh admission for the now1003 published rasters before cleanup. A non-Git
copy and an older rehearsal's stale index fail; a fresh exact-source clone
retains the deployed JS/CSS and passes163 domains, six guards and the explicit
cross-origin case. After pruning, every1003 live route redirects to its pinned
GitHub URL. Disposable desktop/phone browsers decode charcoal, read editorial
pixels and export a masked canvas. The copied URL still looks local, but its
image no longer exists there.

Count the retry honestly. The parent receipt removes30657 copies, but1003 are
created by this validation. Net pre-existing removal is29654 copies and
7372062603file bytes, not summed receipts or measured physical free space.
Before/after equality protects rootdist, served-dist,23 nested indexes/public
trees,185 changed copies and root index entries. This closes local custody and
transport; publishing the refreshed registry remains a separate gate. [S168]

Close that gate without rewriting the failed attempt. Registryca7f087 passes
build/seven hosted shards, but an existing charcoal-rating journey exceeds its
original30s budget:265 pass, one fails, nine are unrun. The exact case passes
locally in21.7s; that neither explains nor erases the hosted failure. Rerun only
the failed native job on identical source and gates. Its34 cases pass and
deployment succeeds. Final selected reports account for all275 identities;
retain the job-rerun provenance alongside their zero automatic test retries.
Public bundles match the isolated build and preceding release,95 actual public
assets match source and all1003 canonical images remain absent. A restored-file
lifecycle correction needed no application change. It did need proof at the
disk, redirect, canvas, hosted-job and actual-public boundaries. [S169]

The same release supplies a useful geometry retry. Suppose a paginated tool
has four pixels left and the next heading's bounding box fits exactly. Its
glyphs can still paint four pixels below that box. Checking only the box
accepts a screen that visibly overflows. `ScreenPager.fits` therefore adds
positive scroll-height/width overflow before comparing the unit with its host.
This keeps the existing bounds test meaningful instead of hiding the spill.

Now change the constraint: an empty Saved message is indivisible and taller
than a short phone's remaining space. Pagination cannot create room by hiding
the message. Let that empty grid and its view retain intrinsic height, then
scroll the already keyboard-focusable main workspace. End should reach the
actual maximum scroll offset, including zero when everything fits; a small
viewport is not proof that scrolling must occur. These are different failure
mechanisms and should not receive one blanket overflow rule. [S55]

### Changed-condition retry: the image finishes after navigation

A receipt-only follow-up run exposed another mechanism. A diary field retained
browser focus after navigation hid its content screen. When an image then
loaded, repagination preferred that hidden field over the screen the visitor
had selected. The submit button became hidden again. More waiting or a retry
could change the timing without repairing the ownership of navigation.

Reproduce the sequence directly: focus a date field, select the submit button's
different screen without focusing navigation, confirm the button is visible,
then dispatch an image-load event through the existing listener. The failing
assertion is the button's visibility afterward, not a guessed delay.
`ScreenPager.layout` now checks visibility before remembering the focused
element. Hidden focus cannot overrule the current screen; visible focus still
anchors its unit through repacking. This bounded regression failed before
the guard and passed afterward, as did five repetitions of each of the two
previously failing flows. A local repair is still not a hosted deployment. [S56]

The exact run must finish successfully for the intended source commit.
Then open the public URL and repeat meaningful browser behavior: inventory
count, decoded photographs, outfit change, saved state and mobile layout. Fetch
the live HTML and referenced assets, comparing them with the committed build
when making an exact-byte claim. A status code alone can belong to a cached,
old or error-shaped page.

The source repository also holds teaching documents and workstreams, but they
are not automatically deployed as a file server. Only `dist` is the Pages
artifact. Private photos in ignored `.local/references`, browser profiles,
venvs and context material must remain outside staging and deployment.
Original screenshots can be deliberately copied into public documentation
after review, never through an entire-workspace copy.

## A garment is a join across several kinds of truth

The owner next asked for a reusable way to add a photographed clothing item
with every pairing and asset, rather than another one-off edit. The repository
skill `add-wardrobe-garment` makes that request an authoring workflow, not an
AI service inside the static page. Start with evidence of an owned physical
item, derive stable identities, then join each legal new composition to its
artwork, authored review and usable interface route. Each join can fail
independently. A name in Collection proves none of the later joins. [S57]

Consider a fourth half sleeve as an illustrative change, not a garment added
by this chapter. The colour picker derives options from inventory, so it may
show the new shirt immediately. Yet the current assessment lookup explicitly
handles white and olive before falling through to charcoal tables. Without
an intentional lookup change, a convincing picker could display an assessment
of the wrong garment. Likewise, a garment card can appear while its downloaded
request points at a different, obsolete or missing public reference.
The workflow therefore records exact supported keys and checks missing and
unexpected rows across these boundaries, not only matching totals.

For each new valid owned pairing, the receipt identifies both legal hems and
compatible layers, a unique outfit name, clean photograph, lettered cover,
five reviewed components, recommendation disposition and actual UI route.
An aesthetically held outfit may still be fully pictured and assessed.
Conversely, an available photograph does not establish a good recommendation
or manufacture the owner's private stars. New colours remain internal style
variants; they do not justify another overview family.

### Worked retry: the partner already has pending artwork

Suppose the new shirt can pair with deep-charcoal cargos. Those trousers have
their own inventory/private identity but no exact published outfit reviews.
Mapping them to black would be a false shortcut. Globally marking their
colour reviewed could also expose every old, still-unassessed shirt pairing.
The correct scope is the new exact rows, with truthful per-outfit availability
and unchanged old pending rows. Missing a required generator blocks those
deliverables; it does not turn a prompt pack into completed art.

Change another condition: remove the person from a Collection card while
retaining its photographic style. The earlier implementation substituted SVG
silhouettes, and the owner rejected them. Subject and rendering medium are
independent requirements: a realistic garment-only product image satisfies
both; a flat drawing satisfies only the first. The same owned asset resolver
must serve Collection, selected pieces, private-tool defaults and exported
references. Preserve private photo overrides, historical identities and
visible load failures instead of silently drawing a fallback. Source hashes
and decoded dimensions qualify delivery mechanics, not realism or fabric
fidelity; those require actual visual review. [S58]

Change the input again: the pictures merely show another angle of the existing
white waffle shirt. Now the correct inventory delta is zero. Match the physical
item before assigning an ID; preserve owned `cloud-white` versus historical
reference `white`. This retry changes the evidence, not the garment count.

<a id="ch05-q02"></a>
**CH05-Q02.** Why can a new colour picker work while garment onboarding is
still wrong? [Try before reading the explanation.](#ch05-a02)

The skill's instructions and actual CLI discovery can be qualified without
adding an invented item. Its future execution still requires real image
review, application gates and authorized delivery. These maintained teaching
sources do not renew an older PDF's exact-byte qualification. [S57]

## Choose a representative picture deliberately

The later thumbnail correction exposes another separate state boundary.
A family overview introduces the style; its first selectable variant need
not be the right introduction. The owner chose sand-under-charcoal for
Skater and lilac for Full-sleeve casual, while retaining white-over-lilac
as a denim option. `FashionDirection.overviewOutfit` names those exact
representative outfits. Browsing or restoring a white outfit must not replace
the chosen family portraits. Inside the disclosure, however, each variant
image must still agree with its active clothing options and exact key.
An independently authored overview is not permission to put a white thumbnail
on a charcoal variant. [S60]

A later request allows a different photograph for that introduction without
changing the composition. The owner rejected a crouched indoor skateboard
attempt, supplied an airborne-flip pose and explicitly moved the scene to a
skate park. Keep the references' jobs separate: original clothes/model,
second reference's action/camera, latest instruction's setting. Reusing the
original room would follow the wrong part of the evidence. [S71]

`overviewArt` is an optional presentation override, not a change to
`outfitImage`. It gives the Skater introduction its action scene while the
existing sand/charcoal/black outfit still resolves to its canonical clean/cover
pair everywhere else. A revision-bound supplementary export record preserves
the alternate without pretending another combination is covered.

![Generated full-body charcoal-over-sand skater performing an airborne flip in an outdoor skate park.](../../../public/editorial/styles/skater-flip.webp)

*The new600x800 gallery-only alternate,18 December2026. Generated fictional
adult and approximate clothing; the skateboard is a prop, not inventory.
Both supplied references remain private. This source image does not renew
the frozen book edition's review.*

**Worked retry:** select white-over-lilac denim inside Skater, then reload.
The introduction should remain the airborne charcoal-over-sand scene, while
the denim variant reflects its selected clothes. Should the57 covered outfits
become58? No: another photograph of an already-covered composition is another
asset, not new combination coverage. The domain check binds the exported
alternate's bytes/revision/outfit; the browser checks actual image loading,
variant independence and unchanged main preview. Neither establishes owner
approval or catalogue-wide pose uniqueness.

An earlier catalogue-wide correction makes identity matter for the pose itself.
Different pictured outfits need visibly different full-body poses; the
same outfit's clean/cover editions and historical aliases do not become
different outfits. Preserve explicitly selected reference photographs as
anchors before producing the remaining catalogue. A unique pose label or
file hash cannot establish this invariant: it needs actual image comparison.
The delivered subset is22 individually qualified replacements, three exact
anchors and32 unresolved originals. A near-duplicate wall-supported pose was
held rather than counted as a success. Enlarged garment inspection can reverse
a provisional approval, so only accepted individual source crops are promoted.
The review manifest partitions the57 outfits and remains explicitly global-false.
Comparing the new subset is not exhaustive comparison against retained originals;
the latter and remaining production are unfinished at the review ceiling. [S62]

Lettering has a different verification boundary. Asking an image model for
the right masthead did not prevent the earlier CHAMBERE spelling. The owner
later explicitly required **VALET de CHAMBRE**. The first correction derived
every cover from its exact clean photograph and rendered the letters locally
with repository fonts, outside the contained photo. Text bounds must fit the
frame and not overlap; the first real font measurement rejected an oversized
masthead before publication.

Keep historical source receipts truthful. A separate current presentation
overlay records the clean input, renderer, fonts, layout and output hashes;
runtime revisions follow the delivered bytes. Legacy re-export must not
silently resurrect an overridden cover. Mechanical hashes establish pairing
and delivery, while actual masthead inspection establishes the observed
spelling and readability. Neither proves garment fidelity or user acceptance.
That intermediate clean/cover pair shared one photograph rather than trusting a
generative edit to keep the pose and clothes unchanged. [S63]

But correct letters did not make this a correct cover. The owner rejected the
cream mat, inset photograph, dark small masthead, generic sans-serif caption
and category footer: the established design was a full-bleed luxury photograph
with oversized ivory serif typography and an overlaid headline. The font-bound
and hash checks had measured the implementation we chose, not whether that
choice preserved the requested visual identity. [S64]

For the changed-condition retry, keep the same outfit and correctly spelled
brand, but compare a complete family representative against the supplied
design before producing the whole catalogue. A tight clean photograph may
need different composition to provide masthead space; covering its face with
type is not an acceptable shortcut. Preserve garment/pose identity separately
from the photographic room and lettering. Qualify those boundaries as well as
the overall composition. This is a source-backed design correction in progress,
not acceptance inferred from the previous passing checks. [S64]

Neither attempted replacement qualified. Moving source-person cutouts into a
generic luxury room removed the benches, walls or steps supporting their poses;
unchanged clothes did not make the people physically supported. Surgical
letter-only review then found text/head intersections and insufficient safe
replacement space in four Henley covers. No unsafe retouch was published.

The bounded recovery restores all57 historical full-bleed cover/clean pairs
byte-exactly, retains the three anchors and holds22 newer editions privately as
pairs. The active catalogue is again three anchors plus54 historical originals;
32 outfits still lack qualified replacement photographs. Both photo bytes and
cache revisions must return together, without reverting chosen style portraits,
UI improvements or private user state.

The historical CHAMBERE typo is still wrong. Restoration proves recovery of
the previous design, not completion of the spelling request or global pose
uniqueness. The rejected matte publisher now refuses to run; its read-only
verifier cannot be mistaken for an art-generation tool. This is the useful
rollback invariant: restore a known design without relabelling unfinished work
as success or discarding qualified but currently incompatible assets. [S65]

The restored root passes build,65 domain cases and all101 disposable Edge cases
at the actual local URL.114 HTTP image responses match the historical pairs,
and compiled entry/JS/CSS match the qualified candidate. Seven fresh production
screens renew five README pages rather than leaving the rejected layout in the
showcase. A bounded contact/phone review finds no obvious capture clipping;
none of those checks certifies historical spelling or human design acceptance.

### Repair the word without replacing the cover

The19 December retry changes the verification question. Instead of asking
whether a replacement cover looks luxurious, keep the original photograph and
permit differences only inside its misspelled word's measured region. For
example, the tucked Henley cargo cover keeps its large VALET, small italic de,
right-aligned subline, furniture, clothes and shoes. Only CHAMBERE becomes
CHAMBRE. The four small-subline Henleys need their own geometry, not a forced
large second line. [S77]

The offline repair separates the old ink from its room, locally reconstructs
that ink's background and typesets the correct word with the repository Bodoni
font. A foreground mask lets the existing head remain in front of intersecting
type; it is not permission to move the person or cut away the supporting room.
A salient window or plant must not become a letter-occlusion mask. Restricting
that mask to the central header head addresses this changed condition without
recomposing the scene.

Save losslessly at the source's native dimensions. Decode source and result,
compare every pixel outside the declared region and require zero differences.
This catches accidental rescaling, global colour changes and lossy re-encoding
even when a thumbnail looks unchanged. Inside the region, correct spelling,
head treatment and reconstructed background still need actual inspection:
an unchanged-pixel count cannot read a word. OCR is another imperfect signal;
it recognized only28 of56 complete repairs, although all57 current headers
were read in the visual contact. The remaining already-correct native cover
is retained rather than gratuitously processed again.

Finally, give the56 derivatives immutable URLs and bind their hashes in one
shared resolver used by UI and exports. Keep the historical source receipts
unchanged. An initial attempt to adjust the old rollback verifier's output
changed its pinned guard hash; restoring that verifier, rather than rewriting
its historical receipt, preserved the correct boundary. The old verifier
qualifies archived rollback bytes, while the new receipt qualifies the active
word-local edition. Neither layer establishes cargo fidelity, global pose
uniqueness, human approval or a newly reviewed PDF. [S77]

## A disclosure needs a visible boundary

When opening a style reveals several cards identical in treatment to its
neighbours, DOM nesting alone does not explain membership. The owner could not
tell which cards were variants and which introduced other styles. One shared
tinted backplate and accent edge now enclose the expanded overview and all its
options. An internal rule separates the introduction from those options; the
next style begins outside the enclosing boundary. [S66]

This is presentation, not a second selection model. Opening two families keeps
two independent native disclosures; it does not choose an outfit or replace the
authored overview. A changed-condition check is to open a family on a narrow
phone in dark mode: its child cards must still fit inside its edge, while other
styles remain outside and Space still closes the focused summary. Colour alone
is not carrying the relationship: enclosure, the rule and spacing also express
it. Existing theme tokens preserve the site's material rather than introducing
a different visual language for variants.

## Reverse the query, not the selection

The garment-first explorer asks a different question from the Collection
matcher. The matcher asks whether **all these exact pieces together** have a
finished editorial. The explorer asks which supported outfits contain **this
one piece**, regardless of the other pieces currently on the desk. Reusing
the first query would hide precisely the alternatives the owner requested.

Try charcoal half sleeves. Filtering only `topId` finds the standalone
shirt but misses it as an outer over sand, white or another supported inner.
Membership must use `outfitGarmentIds`, with the existing ownership boundary.
Then keep every supported hem and trouser colour, including unpictured rows.
Recommendation eligibility is a separate filter and does not belong here.

Historical aliases add another boundary: two private keys can represent the
same visible charcoal layer. Deduplicate the discovery list by canonical
composition/image identity, not by rewriting either saved key. Preserve both
hems because their composition identities differ. Selecting pending
deep-charcoal trousers must still produce those trousers and the chosen hem,
not the older black-cargo picture.

Exploration therefore has its own transient state. Changing the explored
garment rebuilds its list; changing the worn outfit only updates active rows.
Keeping those rows mounted preserves keyboard focus and scroll position.
The full-width preview uses the spare right side on wide screens and moves
the same vertical list below the portrait on narrow screens. [S59]

Giving a section more width is not enough if each row simply becomes mostly
empty. The later preview correction expands both side tracks, then uses two
look columns only when the explorer itself has720px of content width. A
container query answers the actual question, "does this section have room?",
without equating a wide browser with a wide rail. The complete portrait stays
contained, while narrow screens keep their single vertical list. Hidden
scrollbar chrome is a presentation choice: native overflow, keyboard focus
and independently measured End/Home/wheel movement remain requirements. [S61]

<a id="ch05-q03"></a>
**CH05-Q03.** Why is filtering by `topId` and then by recommendation status
insufficient for a complete garment explorer?
[Try before reading the explanation.](#ch05-a03)

## Keep completion multidimensional

Three original finite workstreams tracked V1; the magazine is a separate finite
workstream. Each has a repository issue and one Project item. Descriptions,
backlinks and states must agree after a meaningful update. The index and
perpetual development ledger are excluded from feature issues because their
purpose is navigation and history, not a finite outcome.

The subsequent practical edition is another finite workstream, number 06,
mapped to issue 5. Its new local photo data stays in browser storage, never
the Pages artifact. `docs/PRACTICAL-EDITION.md` carries its own exact release
receipt; neither V1 nor magazine publication proves these newer tools shipped.

Even when those workstreams are complete, human acceptance is still separate.
The owner rejected V1's visual approach and requested the magazine direction.
That is not acceptance of the resulting edition. Neither version guarantees fit,
exact material, garment backs or preference agreement.
Technical evidence supports a narrower and useful claim: the named version
can be loaded and used at its public address with the tested behavior.

## Answer and next-maintainer exercise

<a id="ch05-a03"></a>
**CH05-A03.** An owned half sleeve can be an outer rather than the primary
top. Membership must include every garment in the composition. Manual and
pending owned combinations can also be supported without being recommended;
dropping them would turn a complete explorer into another curated shortlist.
[Return to CH05-Q03.](#ch05-q03)

<a id="ch05-a02"></a>
**CH05-A02.** The picker derives owned options, but score dispatch, public
references, exact image/title mappings and compatibility validators have
separate contracts. A new option can therefore point at inherited charcoal
points or an absent asset. Check every exact new identity across those joins,
plus unchanged private keys; equal catalogue totals cannot prove this.
[Return to CH05-Q02.](#ch05-q02)

<a id="ch05-a01"></a>
**CH05-A01.** Setup configures a destination; it does not upload a working
artifact. The workflow could fail, publish an old commit or produce bad asset
paths. A successful exact-source deployment and independent public browser
observations establish delivery. [Return to CH05-Q01.](#ch05-q01)

**CH05-R02.** A new top appears locally but not on the public page. Work backward
through live HTML/assets, deployment commit, build output and inventory source.
Do not start by clearing someone else's browser data. The first differing
boundary identifies whether the issue is publication, build or source.
Evidence: S07-S09. V1 facts live in `docs/DELIVERY.md`; magazine facts live in
`docs/MAGAZINE-EDITION.md`, not in
an undated claim inside this chapter.

## When a passing box is still a misaligned picture

A visual review asks a different question from a bounds census: do related
pieces actually line up? In the20 December alignment review, both Compare
cards fit their container, but a hidden hem control lifted one image by68px.
Five shared grid tracks express the intended relationship. The crucial retry
was not another height constant: removing inline-size containment from the
subgrid side changed its computed rows from `none` to `subgrid`. Containment
remains on the art frame for its existing narrow-board queries.

The phone selection revealed the other half of the lesson. A scene could be
over2400px tall while its grid track was zero, because the parent allocated
space independently of that content. Increasing selector specificity did not
fix it. Intrinsic tracks and a full-width owned-piece rail let the complete
preview push the caption down. These are project-specific observations, not
a rule to remove containment or use intrinsic tracks everywhere.

Use three layers of evidence: inspect native pixels across the declared
states; assert the relationship that failed; then bind a complete successful
run to the immutable source and published artifact. Load completion alone is
not painted-image evidence, and a screenshot alone is not a successful
deployment. Source S108 and `docs/INTERFACE-FORMATTING.md` retain the failed
attempts and the independent publication/appearance limits.

<a id="ch05-q07"></a>
**CH05-Q07.** Two Compare cards have equal widths and fit the viewport, but
their images start on different lines. What should the next assertion measure,
and why might a declared subgrid still be insufficient?
[Check the explanation after attempting it.](#ch05-a07)

<a id="ch05-a07"></a>
**CH05-A07.** Measure both result/art tops while one side has a visible hem
control and the other legitimately hides it; repeat after swapping sides.
Inspect the computed grid relationship as well. In this implementation,
side-level size containment prevented subgrid participation even though the
stylesheet and browser syntax supported it. Move that containment to the
descendant that actually owns the container query, then verify native output.
[Return to CH05-Q07.](#ch05-q07)

The follow-up adds a paint boundary to the same debugging route. Equal
viewport coordinates still produced different random-grain pixels between
the main wallpaper and a garment-window copy. A controlled change gave the
copy the main field's existing compositing transform and made the sampled
channels identical. The cloth gate then caught a two-unit foreground change;
giving the unchanged image its own boundary preserved that sample across
the backing settings. Both focused cases passed. Retain the three-unit gate and full qualification rather
than weakening the bound or calling a sometimes-passing sample sufficient.
This result is narrower than a browser-internal diagnosis or every-GPU proof.

The next boundary is delivery, not another interpretation of those focused
pixels. One complete 173-case production invocation qualifies `7660dd1`, then 13
actual-local and 13 actual-public journeys exercise seven viewport shapes,
both themes and the declared windows. The immutable Pages workflow rebuilds
the source and checks all 685 artifacts; an independent HTTP readback checks
every deployed resource too. Its first checker incorrectly treats the existing
index-only line-ending normalization as a raw-byte mismatch. Use the established
contract and retain the raw body hash, rather than quietly forgiving other
resources. Here that raw entry also matches the local output. A cropped phone
viewport prompts a native-scroll pixel check, not an invented image failure.
The original hosted sampler nevertheless has zero close pairs in 269/218
frames. These are distinct evidence layers; public delivery does not renew
hosted cadence, full-public 173, physical-device or owner acceptance. [S110]

## A complete inventory is not construction authority

How can an onboarding pipeline read every owned garment without treating every
shirt as a legal layer? The December24 extension makes those two decisions
explicit. The old Actions reader saw43 literal/registry entries while the
running wardrobe had69: imported authored spreads were missing from its view.
`readOwnedInventory` now evaluates the trusted local TypeScript/JSON data graph,
confines imports to `src`, refreshes changed dependencies and returns defensive
clones. Request manifests remain data, never executable input.

That broader view must not broaden clothing rules accidentally. Closed cosplay
tops and the restricted Konoha top do not become ordinary skater inners merely
because the planner can finally see them. Admission is a separate, deliberately
bounded contract. The pending blue-grey carpenter descriptor has115 reviewed
keys but is not installed inventory; the three Mandarin descriptors similarly
describe supported construction without adding three garments.

Consider the brown Mandarin shirt. Its photograph needs a full button-through
front, as does black, whereas olive needs a short-placket popover. Calling all three
ordinary long sleeves would make the existing validator happy for the wrong
reason. Instead, the shared Mandarin contract chooses honest construction
bases and admits only actual denim/carpenter/pleated partners, untucked. Its
private key remains `topId--bottomId`. The independently prepared15-partner
packets still depend on the separate blue-grey Action installing that last
partner. Metadata readiness is not an excuse to pretend the dependency exists.

```mermaid
flowchart TD
  A[Trusted installed wardrobe graph] --> B[Construction-specific admission]
  P[Reviewed pending garment request] --> B
  B --> C[Exact ordered recipes and private keys]
  C --> D[Real photo bases and actual garment masks]
  D --> E[Draft review then reproduced output hashes]
  E --> F[One source-bound Actions qualification]
  F --> G[Serialized source publication and Pages artifact]
```

The retry condition is useful: remove the pending blue-grey bottom from the
installed graph. Each Mandarin request must now require14 partners, not silently
retain15. Install that bottom through its own Action and derive again. The
controller guards exercise both states; unchanged masked pixels, independent
colour review and actual hosted publication remain separate evidence.

The same boundary applies to pictures already on screen. An unpictured outfit
may use its registered photographic quick look, but a genuinely existing
editorial that fails to load must remain a visible failure. The owner's new
Konoha screenshot reported a working Styles preview beside a missing main image.
The merged repair now selects an actual exact editorial first, then a registered
quick look for a supported unpictured recipe, instead of guessing an editorial
address from a narrow clothing allowlist. Construction notes stay outside the
photo. The root isolated build,174 domain cases and exactly two Edge regressions
pass; an intentionally failed real editorial remains visibly failed. Neither
those local checks nor the live-preview process establish public deployment.

The final reference check also corrected the parent's earlier black-popover
interpretation: the two supplied black photographs show buttons to the hem.
Black therefore shares button-through construction with brown, not olive's
short placket. Its private product/review packet is being corrected before its
separate Action. Installation fixtures must replace same-ID entries and derive
their counts from the actual installed partners, so publishing blue and then
each shirt does not turn a correct addition into a stale14-partner test failure.

The later combined checkpoint passes a fresh build,184 domains and15 affected
Edge journeys. Four new exact review versions no longer inherit the historical
denim-cut warning, while an unknown or genuinely old review still does. The
tucked stitched scope names its unavailable photograph rather than borrowing
claims about the untucked picture. This is a disclosure correction, not new
points or production permission. A passing combined source remains distinct
from the next trusted-source push, Action and Pages deployment. [S210]

Source cutoff: December24 working tree, before current Actions publication.
See [the Actions contract](../../GARMENT-ACTIONS.md),
[carpenter boundaries](../../CARPENTER-CONTRACT.md) and
[Mandarin boundaries](../../MANDARIN-CONTRACT.md). Frozen earlier PDFs retain
their original cutoff; this living addition has not yet been rendered into a
new reviewed edition.

### A deployed control can still need publication evidence

The later brown-only Action51468085558 succeeds through publication and Pages.
Independent public readback matches five frozen artifact hashes and exercises
the requested default, separate direction arrow and reload at desktop/phone
widths. The public wardrobe really contains71 garments. This supersedes the
pending run state above, without pretending that the earlier scene knew its
outcome. [S215]

There is a useful changed condition: the date list was built before this
garment's first successful deployment. The delivered sort control is correct,
but brown has an unknown online date and remains after known dates. Refreshing
104 actual Pages records resolves71 identities, including brown's00:08:18Z
first success. The separate maintenance source6576188 passes build/domain and
seven Collection journeys, then is pushed before the next olive-only run
starts. A pushed evidence list is not yet a deployed list. Neither preparation
time nor a pending request can stand in for the missing successful publication.

Production checks need the same specificity. The206-page book candidate passes
native text bounds and loads eight embedded image assets offline, yet native
page131 prints Mermaid source instead of a diagram. Its37 unrendered blocks
were not counted by that image assertion. The candidate stays blocked and
requires a new locally rendered edition; the separate530-page diary's bounded
review does not qualify it. Old PDFs, hashes and source cutoffs remain intact.
This is a later living lesson, not a claim that the frozen S214 edition already
contains the deployment or its own later production finding.

The next separate olive release closes brown's date-maintenance boundary.
Actual880d699 public bytes match the frozen artifact, and fresh desktop/phone
contexts find72 garments with brown first under the requested reload default.
Olive's own publication is newer than that built list, so its date is still
unknown. Completing the requested control does not eliminate the later
evidence frontier for every future addition. The next black-only request is
validated against72 real garments before dispatch; a started run is not yet a
seventy-third installed garment. [S216]

Restore-and-prune has an equally concrete completion condition. After1121
public rasters verify, the reviewed cleanup removes13120 exact disposable
mirror files while1393 protected hashes, including46 nested Git indexes and
the owner's served build, remain unchanged. Two preliminary snapshot failures
stop before deletion; handling retained path strings and actual linked-index
locations fixes the custody probe rather than broadening its write scope.
Physical absence plus both localhost URL forms'302-to-immutable200 response,
anonymous CORS and exact image hash establish where the bytes come from.
A copied localhost address or a logical removed-byte total cannot establish
that result or measured physical free space.

Black's later standalone run actually deploysf08120d; five exact public hashes
and fresh desktop/phone contexts verify73 installed garments. The maintenance
helper can now resolve all73 dates from106 actual publications. Its isolated
build,193 domain cases and nine affected browser journeys pass; two maroon
cases remain intentionally absent because that garment is not installed.
Keep the first no-tests-selected Windows-regex command and the earlier image
HTTP503 as failures, not successful attempts. A basename test selector and an
unchanged registry retry produce the actual earned results. [S217]

The final restore-and-prune pass follows that last validation:1125 rasters are
verified,1133 new exact mirrors are removed and protected hashes/indexes/live
output remain unchanged. The later date list still needs publication; neither
its local green nor the successful black deployment can make it part of an
earlier public artifact.
