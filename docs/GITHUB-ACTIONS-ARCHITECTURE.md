# GitHub Actions architecture: from a garment request to Pages

**Companion chapter to [How a garment gets onto Valet](GARMENT-ONBOARDING-FLOW.md).**
The first part maps the ten current workflow definitions, including **Config**
and **Scoring**, and identifies the retired rollback. The second part is a
proposed shared build design; those additional build units are not installed.

**Reading route:** [current trigger map](#2-current-architecture-triggers-and-calls)
→ [all ten job flows](#3-current-job-and-artifact-flows-for-every-workflow)
→ [where time goes](#4-where-the-current-design-pays-twice-or-waits-unnecessarily)
→ [proposed shared build](#5-proposed-architecture-one-build-several-consumers)
→ [proposed garment draft and release](#7-proposed-routing-for-all-existing-flows).

## 1. How to read the maps

- A **workflow** is the YAML file and its graph of jobs; a **run** is one
  execution of that workflow for a particular event. A **job** gets a runner
  and executes steps; a named **action** such as `actions/checkout` is a
  reusable step, not another whole workflow.
- **Event / trigger:** GitHub starts a run because of a push or a manual
  dispatch. Two workflows started by one push are peers, not parent and child.
- **Job dependency:** `needs` delays a job until its named dependencies finish.
  By default unsuccessful dependencies prevent the downstream job. Conditional
  recovery can explicitly accept a skipped branch.
- **Reusable workflow call:** `jobs.<id>.uses` calls a workflow that declares
  `on: workflow_call`. Its jobs participate inside the caller's run. Use small
  typed inputs/outputs for identities and decisions; use artifacts for files.
- **Artifact:** A published-in-the-run package of files, not a Git commit, a
  cache, or a live website. `dist` is built static output; a Pages artifact is
  that output packaged for deployment. A deployment exposes the artifact at
  the site; it is not a checkout of whatever happens to be on `main` later.

The application is static. Config verifies approved prices and public product
links, which are built into the site. Raw browser exports, saved outfits and
ratings are not inputs. Scoring still sees only public garment and styling
facts, not the spending configuration.

## 2. Current architecture: triggers and calls

```mermaid
flowchart TD
    PUSH["Push to main<br/>subject to path filters and skip instructions"]
    MANUAL["Explicit workflow dispatch<br/>from trusted main for publication"]
    PUSH -->|"site changes"| FAST["Snapshot<br/>fast-pages.yml"]
    PUSH -->|"non-ignored changes"| FULL["Website updates: full suite<br/>pages.yml"]
    PUSH -->|"request paths"| ADD["Add clothing<br/>onboard-garment.yml"]
    PUSH -->|"spending config path"| CFG["Config<br/>config-sync.yml"]
    MANUAL --> FAST
    MANUAL --> FULL
    MANUAL --> ADD
    MANUAL --> GUIDE["Tutorial<br/>tutorial.yml"]
    MANUAL --> ONLY["Test clothing only<br/>test-garments.yml"]
    MANUAL --> REVIEW["Qualify reviewed additions<br/>qualify-reviewed-additions.yml"]
    MANUAL --> CFG
    MANUAL --> SCORE["Scoring<br/>fashion-scoring.yml"]
    FULL -->|"workflow_call: profile digest"| CFG
    FULL -->|"completed current main event"| SCORE
    ADD -->|"after trusted deployment: exact SHA"| SCORE
    CFG -->|"standalone config-only push or manual publish"| FAST
    SCORE -->|"commits validated ledger, then dispatches"| FAST
    ONLY -->|"workflow_call: selected SHA and IDs"| SHARED["Shared immutable garment qualification<br/>garment-test-job.yml"]
    REVIEW -->|"workflow_call: SHA, IDs, review packet"| SHARED
    FAST --> PAGES["Same GitHub Pages site<br/>shared wardrobe-pages concurrency key"]
    FULL --> PAGES
    ADD -->|"authorized publish or recovery"| PAGES
    REVIEW -->|"publish=true"| PAGES
    SHARED --> EVIDENCE["Artifact and test evidence<br/>no deploy inside shared workflow"]
    GUIDE --> GUIDEOUT["Tutorial JSON, HTML and test evidence<br/>no deployment"]
```

**Three reusable call edges:** Check and Qualify each call Shared; Website
calls Config. The other edges are explicit dispatches or the `workflow_run`
event. Scoring calls neither Website nor Clothing. Recovery **reads** an
earlier run's artifacts; it does not rerun the workflow. The pinned Henley
Rollback is disabled on GitHub and omitted from active trigger paths.

Snapshot and Website ignore config-only pushes. Config owns that trigger
and dispatches Snapshot without the full suite; when a push includes normal
site changes, Config verifies the profile but leaves deployment to the
already-triggered site lane. Request-only changes don't start Snapshot or
Website. Tutorial is now agent/manual only, so routine garment and source
pushes no longer build the tutorial separately. The ten-tee asset-only
`[skip ci]` commit is a historical example of source-only delivery, not a
zero-test Pages mode.

## 3. Current job and artifact flows, for every workflow

### A. Fast website snapshot

**I hand off:** Already edited source on `main`, or explicitly dispatch the
current branch. Not an onboarding package; the garment must already be
integrated to become a card.

```text
eligible main push / manual dispatch from Config or Scoring / owner dispatch
  -> build (Ubuntu; Node 22; npm CI; small release/workflow/theme checks)
       -> verify the committed prices and product links; bind their exact digest
       -> write minimal-tests release-status.json
       -> TypeScript/Vite build -> upload Pages artifact
  -> deploy (Ubuntu; after build; acquire wardrobe-pages)
       -> compare remote main with the event SHA -> deploy artifact
       -> Pages URL and minimally tested summary
```

The separate fast-build group cancels an older fast run when a newer fast run
arrives. It uses an npm download cache; it still installs dependencies.
No clothing integration, domain suite or browser matrix runs in this lane.
Use Snapshot as a trigger-only handoff: push eligible `main` source or
dispatch it where required, then continue without checking its run status or
waiting for Pages. A trigger is not a completion or full-qualification claim.
Source: [`fast-pages.yml`](../.github/workflows/fast-pages.yml).

### B. Website updates: full suite

**I hand off:** An already integrated site change, or explicitly dispatch
the full workflow. I can review later results independently of Fast.

```text
eligible main push / manual dispatch
  -> Config (reusable job) validates the exact spending config digest
  -> independent validation job runs onboarding, package, image and automation guards
  -> build (Windows; needs Config; independent of validation runner)
       -> write full-suite release-status.json into build inputs
       -> build + domain tests -> upload Pages artifact
  -> browser matrix (Windows, 8 shards, needs build)
       -> download that same Pages tar -> extract dist
       -> Chromium + Playwright suite, excluding local-only visual audit
       -> per-shard reports and failure evidence
  -> deploy (Ubuntu; needs successful validation, build and all shards)
       -> acquire wardrobe-pages -> compare remote main with source
       -> deploy the exact artifact tested
  -> on completion, Scoring can independently assess the still-current source
```

The receipt file can exist in the built output before the browser jobs pass.
The deploy gate, not the fact that this file was written, makes its label
meaningful in production. Fast and Full currently build separately, even
for the same source SHA, and their receipt bytes differ. A passing Full run
qualifies its own artifact. Source: [`pages.yml`](../.github/workflows/pages.yml)
and [`write-release-status.mjs`](../scripts/write-release-status.mjs).

### C. Add clothing: request to installed source, with recovery

**I hand off:** The approved public-safe request PNG, actual review, all exact
assessments and the needed existing app support. I push a request to `main`
only when publication is authorized; `publish=false` is the manual default.
The input commit and the subsequently generated source commit are distinct.

```mermaid
flowchart TD
    REQ["Trusted main request-path push<br/>or manual request selection"] --> PLAN["plan: pin event SHA and select IDs<br/>reject unsupported or mixed scope"]
    PLAN -->|"no pending IDs"| NOOP["No integration or deployment"]
    PLAN -->|"selected IDs"| PREP["prepare: Windows matrix, up to 4 packages<br/>reproduce reviewed products and preview hashes"]
    PREP --> VALIDATE["validate: merge packages, integrate once<br/>run package guards and scoped qualification"]
    VALIDATE --> FREEZE["Freeze integration source/tree/diff,<br/>dist hashes and qualification evidence"]
    FREEZE -->|"manual publish=false or rehearsal"| STOP["Evidence only"]
    FREEZE -->|"authorized add"| PUB["publish: restore frozen source,<br/>check planned parent, push and read back SHA"]
    PUB -->|"source published and job succeeded"| DEP["deploy: consume the qualified Pages artifact"]
    RECIN["Manual recovery: failed run ID + published SHA<br/>publish=true; no new request"] --> REC["recover: verify failed run, successful validation,<br/>published tree/parent/trailer and safe current main"]
    REC --> REUPLOAD["Download original qualified Pages tar<br/>and re-upload to this recovery run"]
    REUPLOAD -->|"recheck main after recovery"| DEP
    DEP --> RESULT["Pages job result<br/>public readback remains separate"]
    RESULT -->|"successful current installed source"| SCORE["Dispatch Scoring separately"]
```

The artifact paths explain why those stages exist:

| Artifact or result | Producer and consumer | What it proves |
| --- | --- | --- |
| `garment-package-<id>` | One `prepare` matrix job per ID → merged by `validate`. | The bytes/provenance reproduced for that request; a retained partial package does not mean preparation passed. |
| `onboarding-publication-inputs` | `validate` → `publish`; original run → `recover` if applicable. | Frozen source overlay, package data, receipts and qualified tree/diff/hashes, not an automatic permission to publish. |
| `github-pages` | `validate` uploads for authorized publishing → `deploy`. Recovery explicitly downloads the old run's copy and re-uploads it. | The static output associated with that run; production is a separate job. |
| `onboarding-validation` and publication receipt | Retained with scoped results or source publication evidence. | A successful source push and a successful Pages deploy are separate facts. |

On the normal path, `publish` uses the repository `GITHUB_TOKEN` to update
`main`. A push by this token does **not** start the normal push-triggered
Fast/Full workflows. The direct `deploy` job is the designed continuation;
no broader credential or second dispatch is needed. Normal publication
checks the planned parent in `publish`; the extra `deploy` freshness check
in this workflow is conditional on recovery. On recovery, no recomputation,
rebuild or repeat commit is required if the original trusted evidence
is intact. Source: [`onboard-garment.yml`](../.github/workflows/onboard-garment.yml),
[`onboard-garment.mjs`](../scripts/onboard-garment.mjs).

### D. Test clothing only

**I hand off:** Explicit already-installed garment IDs and, optionally, a full
source SHA. No request PNG, review packet or publication command is needed.

```text
manual dispatch
  -> Ubuntu plan: establish trusted main history and normalize IDs
  -> call garment-test-job.yml with immutable source SHA + IDs
  -> read reports / frozen test receipt
  -> end; no write, deploy or required Pages slot
```

An older main ancestor can be a legitimate **test** target; it cannot be
deployed by this workflow. One run's concurrency key uses its own run ID,
so it does not intentionally group independent requests into one test queue.
Source: [`test-garments.yml`](../.github/workflows/test-garments.yml).

### E. Shared immutable garment qualification

**I hand off indirectly:** A caller provides SHA, IDs, optional committed
review manifest, and whether to retain the built site. There is no standalone
dispatch for this file.

```text
caller job uses garment-test-job.yml
  -> Windows job: fetch trusted history, prove selected SHA belongs to it
  -> checkout selected source -> install Node/dependencies
  -> run qualification/packet guard tests -> optional packet check
  -> install Chromium -> one build + domain pass + scoped browser stages
  -> hash source/tree/dist; upload frozen receipt and validation evidence
  -> if retain_site: upload reviewed-qualified-site
  -> return to caller; no direct deploy
```

The job depends on **installed** IDs, not a request folder or private photo.
It builds each time a caller invokes it; sharing the YAML does not share
work performed by another run. Source:
[`garment-test-job.yml`](../.github/workflows/garment-test-job.yml) and
[`qualification-action.mjs`](../scripts/qualification-action.mjs).

### F. Qualify reviewed wardrobe additions

**I hand off:** Already installed code and assets, exact supported IDs,
full source SHA and committed review packet. I explicitly choose whether
to deploy; there is no source-writing publisher in this workflow.

```text
manual dispatch: SHA + IDs + committed review packet + publish choice
  -> plan: admit exact source and fixture/packet scope
  -> call garment-test-job.yml (review file and retain_site for publication)
       -> reviewed-qualified-site + garment-qualification-frozen when needed
  -> if publish=true:
       artifact job downloads site and receipt
       -> verify tree, distribution hashes and reviewed product bytes
       -> compare current main -> upload Pages artifact, no rebuild
       -> deploy job checks main again -> Pages
  -> otherwise: review/test evidence only
```

The publishing choice requires the selected source to be the current trusted
dispatch commit, not a historical ancestor. The **whole workflow** takes
the Pages concurrency key, even when asked only to qualify. That differs
from `test-garments.yml`. The companion documents the current revisioned
product/preview packet mismatch; this pathway description does not assert the
latest shirts and graphic products would pass. Source:
[`qualify-reviewed-additions.yml`](../.github/workflows/qualify-reviewed-additions.yml)
and [`reviewed-wardrobe-additions.mjs`](../scripts/reviewed-wardrobe-additions.mjs).

### G. Disabled pinned Henley rollback

**Current state:** Disabled on GitHub. Its file and old receipts are retained
for an authorized emergency. If re-enabled, the original map below restores
that specific historical build only after the operator enters `RESTORE HENLEY`.
It is not a generic "deploy latest" button.

```text
manual dispatch from trusted main
  -> Windows build: checkout verifier/receipt separately from the old app
  -> checkout fixed app SHA 816331d...
  -> restore qualified static input line endings
  -> npm CI, build, domain and onboarding guard tests
  -> verify the known qualified release and complete dist
  -> upload Pages artifact -> Ubuntu Pages deploy
```

It rebuilds the pinned app and checks against its known receipt. That is
different from recovering the original bytes of a failed onboarding run.
It takes the Pages key at workflow level. Source:
[`deploy-qualified.yml`](../.github/workflows/deploy-qualified.yml).

### H. Guided tutorial

**I hand off:** Authored navigation and tutorial text, with any new UI
selectors when the app changes. I dispatch this only when tutorial work needs
its own qualification.

```text
agent manual dispatch
  -> Ubuntu: install dependencies -> tutorial package tests
  -> generate source-bound tutorial JSON + offline HTML
  -> build site -> install Chromium -> tutorial-only browser journeys
  -> upload companion and reports -> end
```

It owns no deployment or source push and is no longer triggered by a
garment push. Source: [`tutorial.yml`](../.github/workflows/tutorial.yml) and
[`prepare-tutorial.mjs`](../scripts/prepare-tutorial.mjs).

### I. Config: sync prices and product links

**I hand off:** Only `config/garment-spending.json`, projected locally from
the provided export. Match currently owned IDs and merge prices and links
without copying other collections or removing untagged garments.

```text
spending config main push / manual dispatch / Website workflow_call
  -> Ubuntu sync verifies the approved fields and SHA-256
  -> Website caller receives SHA-256 while validation runs independently
  -> standalone config-only push or publish=true dispatches Snapshot
  -> Snapshot verifies the exact source and embeds the approved defaults
  -> Pages shows them in Tools / Spending without a key or an import
```

The reusable call never dispatches Snapshot. On a mixed push, the existing
site lane owns the deploy, avoiding a duplicate. No raw browser export
artifact or repository data rewrite. A context-dependent push to a superseded
SHA cannot promote it. Source: [`config-sync.yml`](../.github/workflows/config-sync.yml),
[`sync-website-config.mjs`](../scripts/sync-website-config.mjs) and
[`vite.config.ts`](../vite.config.ts).

### J. Scoring: exact editorial assessments

**I hand off:** Current public garment facts and legal outfit identities.
V2 Clothing packets may defer scores; neither owner stars nor owner
profile data enters the scorer.

```text
manual dispatch / Website completion / Clothing's successful exact-SHA dispatch
  -> verify triggering repo, ref and current source
  -> plan bounded pending or manually selected exact keys
  -> isolated Copilot inference on public metadata; validate every selected key
  -> transfer the candidate to a token-separated publisher
  -> revalidate evidence, build, compare current main, commit only score ledger
  -> explicitly dispatch Snapshot for the new score commit
```

No inference on a plan-only or empty run. A provider/provenance/validation
failure leaves scores unchanged. The ledger-only Actions-token push doesn't
start another Website run; the exact Snapshot dispatch avoids a scoring loop.
Source: [`fashion-scoring.yml`](../.github/workflows/fashion-scoring.yml) and
[`score-fashion.mjs`](../scripts/score-fashion.mjs).

### What the reusable action steps do

| Step used by these workflows | Responsibility |
| --- | --- |
| `actions/checkout` | Materializes the chosen Git source on each runner. The workflows can deliberately choose different inputs: dispatch SHA, an admitted historical test SHA, or the pinned rollback app. A runner does not inherit another job's checkout. |
| `actions/setup-node`, `actions/setup-python`, and package installation | Set up the declared build and image tools. Installation uses the appropriate lock/requirements file. A dependency download cache saves some I/O; it is neither the installed project nor a tested build. |
| `actions/github-script` | On the recovery branch only, queries GitHub for the originating workflow/run/jobs and verifies that the requested source is in the expected history before using its artifacts. |
| `actions/upload-artifact`, `actions/download-artifact` | Pass packages, frozen source, manifests and reports across jobs; recovery identifies a specific other run. They don't update `main` or make the site live. |
| `actions/upload-pages-artifact`, `actions/deploy-pages` | First package the intended static site and upload it. Then the privileged job selects that artifact by name in its own run, requests the Pages deployment and waits for its result. Use an explicit `needs` and the `github-pages` environment. |

## 4. Where the current design pays twice or waits unnecessarily

| Observation at the inspected source | Effect | Boundary worth keeping |
| --- | --- | --- |
| Snapshot and Website still build independently; qualification, Scoring publication and manually requested Tutorial can also build. | More runner setup, TypeScript/Vite, and static asset I/O. Config-only changes avoid full qualification and Tutorial no longer starts on routine pushes. | Only reuse a build with a matching source tree, dependency/config inputs, production base and verified distribution bytes. |
| Each of eight full browser shards downloads the exact site tar and sets up Chromium. | Correct and already parallel, but fetching and setting up can dominate some shards. More shards are not automatically faster. | All suites must exercise the same frozen site. Measure slowest shard and runner wait, not just test execution. |
| A package is first drafted locally, then reproduced locally after review, then reproduced on GitHub. | Deterministic transform and compression work can repeat; real visual review is still distinct. | Retain exact-byte approval, known masks and provenance. No CI generation call or synthetic approval. |
| Request-only/docs-only work is filtered out of the ordinary site lanes. Config-only changes dispatch the fast lane; mixed requests use the ordinary lane. | Removes duplicate routine builds. | Don't skip a real site change just because the commit also touches docs, configs or requests. |
| Original onboarding and reviewed additions take `wardrobe-pages` at workflow scope; Snapshot/Website take it at deploy scope. The pinned rollback is disabled. | A long Windows test or even a nonpublishing reviewed-additions run can occupy the same key as public deployment. | Preserve single-writer checks and never allow a stale or wrongly reviewed artifact to deploy. |
| `cancel-in-progress: false` doesn't create a durable FIFO backlog. None of these files sets a longer queue policy. | In the default group behavior only one pending job/run waits; a newer pending one can replace it. A canceled pending job is not a queued release promise. | Decide which work is latest-wins and which is an explicit release request that cannot disappear silently. |

**One observed example, not an estimate.** For the `5ddcb4a` source push,
three eligible runs were created at **18:57:19 UTC on 25 December 2026**. The
[fast run](https://github.com/Zanark/Valet-de-chambre/actions/runs/51832749269)
finished successfully at **18:58:20**, about **61 seconds** from run creation.
Its build job took **40 seconds** and its deploy job took **15 seconds**;
the reported `npm run build` step was **11 seconds** inside that build job.
The [tutorial](https://github.com/Zanark/Valet-de-chambre/actions/runs/51832749323)
finished successfully after **83 seconds**, independently. The
[full run](https://github.com/Zanark/Valet-de-chambre/actions/runs/51832749320)
failed after **164 seconds** on stale domain assertions, before browser
qualification and deployment. Thus this proves Fast can publish even if
Full fails; it does **not** measure the duration of a successful full
browser matrix or the entire request-to-garment time. Removing the
11-second build step alone would not address most of the **human** onboarding
latency documented in [the performance record](GARMENT-ONBOARDING-PERFORMANCE.md).

## 5. Proposed architecture: one build, several consumers

**Recommended starting point:** Keep one top-level orchestrator per intent
(already integrated website release, public-safe garment draft, supported
request release, test-only, rollback/recovery). Call shared deterministic
workflows as jobs inside that run. Within an ordinary release **build once
for a candidate**, fan out to different consumers, then let one controlled
promotion path select what to publish. Moving identical YAML into another file
alone does not save time; avoiding duplicate runs and passing the same
verified files does.

```mermaid
flowchart TD
    START["Proposed: release orchestrator<br/>trusted source and explicit policy"] --> BUILD["Call build-site: one immutable core dist<br/>source SHA, tree and file-hash manifest"]
    START --> MIN["Call minimal checks<br/>no build needed for source-only checks"]
    BUILD --> DOMAIN["Call domain/guard qualification"]
    BUILD --> BROWSER["Call browser qualification<br/>sharded against frozen core"]
    BUILD --> TUTORIAL["Optional tutorial check and artifact<br/>reuse core; no publication dependency"]
    BUILD --> FAST["Call publish-pages for fast candidate<br/>only if fast publication is authorized"]
    MIN --> FAST
    FAST --> JOIN["Order promotions<br/>fast result known, or fast explicitly disabled"]
    DOMAIN --> FULL["Decide qualified promotion<br/>only after all required checks pass"]
    BROWSER --> FULL
    JOIN --> FULL
    FULL --> PROMOTE["Record full qualification, or call publish-pages<br/>with the same core and a new release receipt"]
    FAST --> PUBLIC["Public Pages"]
    PROMOTE -->|"qualified redeploy, if required"| PUBLIC
    PUBLIC --> READ["Small readback: live source, receipt,<br/>changed routes/hashes and CORS"]
```

The **critical path to the fast site** is the slower of the build and minimal
checks, then artifact packaging/upload, Pages queue and deployment.
It need not wait for the full browser matrix. The **qualified path** waits
for its actual domain/browser evidence; a red full result leaves the fast
result labelled minimal. A skipped fast job must not accidentally skip the
qualified path: the join must check named `needs` results and the explicit
release policy, not use a blanket `always()` deploy step. Superseded source,
changed bytes or a missing receipt stop the affected promotion. For the same
SHA, qualified cannot be silently replaced by a late fast deployment.

### What each proposed reusable unit takes and returns

| Unit | Inputs | Outputs and responsibility |
| --- | --- | --- |
| `build-site` | Trusted `sourceSha` or qualified/frozen source overlay and expected tree; fixed base URL, dependency/toolchain contract. | Build once. Publish immutable **core** site files and per-file hashes; return a small source/tree/artifact identity. It may read source and write artifacts, not push or deploy. |
| `check-site` / `check-garments` | Exact source/test plan, optional stable IDs, and verified core artifact identity. | Type-aware/domain/guard reports and/or browser evidence. Tests of browser behavior preview the passed core on the runner. A successful run returns qualification data, not a permission to deploy. |
| `prepare-garment` | Approved public-safe source product or registered recolor/mask recipe, garment facts and pinned base revision. | Draft derivative editions, exact preview/report hashes and review material. `draft` has no publish permission. For release, only an explicitly approved package may feed integration. |
| `integrate-garment` | Approved packages, planner version/selected IDs and planned parent. | One frozen integration patch/tree and exact recipe delta; normal source publishing later confirms that parent and tree. It does not author unknown construction or scores. |
| `publish-pages` | Exact artifact and hash manifest; source/tree; named policy and evidence; one unique deployment artifact name. | Recheck production freshness and promotion order inside a short lock; package static site and deploy with `pages: write` / `id-token: write`. Optionally return URL and deployment identity. Never rebuild. Separate normal deployment from a deliberate rollback policy. |
| `read-back` | Deployment URL and expected source, deployment/receipt and changed asset manifest. | Read-only production result and first-online timestamp evidence, or a visible mismatch. A failed readback doesn't rewrite the history of the deploy job. |

**Wire identities, not mutable branch names.** The following is illustrative
YAML for the dependency pattern; the referenced `build-site.yml` and
`site-browser.yml` do not exist at this cutoff:

```yaml
jobs:
  build:
    permissions:
      contents: read
    uses: ./.github/workflows/build-site.yml
    with:
      source_sha: ${{ github.sha }}
  browser:
    needs: build
    permissions:
      contents: read
    uses: ./.github/workflows/site-browser.yml
    with:
      source_sha: ${{ needs.build.outputs.source_sha }}
      artifact_name: ${{ needs.build.outputs.artifact_name }}
      manifest_sha256: ${{ needs.build.outputs.manifest_sha256 }}
```

The called workflow declares typed `on.workflow_call.inputs` and
`on.workflow_call.outputs`; job outputs map to those workflow outputs.
Caller `env` and its workspace do not automatically travel with the call.
Same-repo `./.github/workflows/...` selects the definition at the caller's
commit; a checkout of a different historical **application source** must
still be explicit, admitted and pinned. `permissions` in a call must grant
what the called deployment job needs; a nested workflow cannot elevate
permissions that its caller did not grant. Don't pass site-writing permission
or private secrets to preparation and test jobs. Reusable jobs are for
multi-job contracts and explicit fan-out; a composite action or script is
better for repeated steps within the **same** runner/job, such as shared
dependency setup or artifact verification logic.

### The release receipt needs a deliberate design

Today a bundle marked `minimal-tests` and one marked `full-suite` come from
separate builds. To share a build without claiming two different artifacts
are byte-for-byte identical:

1. Freeze a **core** distribution containing the exact app and assets under
   test, with an explicit manifest of their bytes. Verify it at download.
2. When a publishing lane has passed, compose only the allowed
   `release-status.json` metadata alongside that core and hash the **final**
   site. Verify that the core did not change. If anything other than the
   explicitly excluded receipt changes, qualify the new core.
3. Either deploy the same core again with a `full-suite` receipt after the
   required tests pass, **or** deploy once and expose independent full
   qualification as a run/status link. In the second design the original
   live receipt remains minimal; do not claim the URL now serves a full-suite
   release. Decide which experience the owner wants before implementation.
4. If fast and full share one run, give their final uploaded Pages artifacts
   **distinct names** and pass the selected `artifact_name` to
   `deploy-pages`. Do not upload both as `github-pages` and hope the later job
   picks the right one. Assert the actual deployed source/receipt on readback.

This reduces repeated building; it does not remove Pages artifact transfer,
the cost of a second deployment if required, or GitHub's propagation time.
Making the site release label upgrade monotonically for one source still needs
an explicit ordering rule, particularly across runs.

## 6. How to make independent workflows call or hand off safely

| Mechanism | When it helps Valet | What it does not do |
| --- | --- | --- |
| **`workflow_call` + `needs` (first choice)** | One run owns the graph. A build or preparation job can return fixed artifact identities to parallel testing/deploy callers without chaining extra GitHub events. It also makes same-run artifact selection straightforward. | Calling `build-site` from two independently triggered runs still creates two builds. Reusable code is not a shared cache. |
| **Composite action or script** | Repeated step-level mechanics: set up locked dependencies, hash a tree, produce a summary, verify a package. Reuses the current runner instead of introducing a new job just to execute a few commands. | Cannot own a matrix, separate runner, cross-job graph or release permissions boundary. |
| **Explicit `workflow_dispatch` / `repository_dispatch`** | Config and Scoring already dispatch Snapshot by exact SHA; Clothing dispatches Scoring. Use a similar handoff when a reviewer returns later. `repository_dispatch` is not configured. | Not a job dependency: the downstream run admits its own source or artifact, and no previous job outputs are inherited. |
| **`workflow_run`** | Scoring listens for Website completion on trusted current `main`, including a failed validation run. It does not consume that run's untrusted artifacts or claim its release passed. | Completion is not success. The downstream scorer tests its own candidate and separates permissions; never use a completion event alone to authorize an unrelated environment or artifact. |
| **Git push as a trigger** | Suitable for a user-authorized source push if path filters select the intended independent consumers. | A workflow's `GITHUB_TOKEN` push doesn't start the ordinary `push` workflows. Don't fix that by broadening credentials or adding event loops when the original run can directly call deployment. |

For a separate run, artifact selectors must identify **which** run and
artifact produced the bytes; "latest successful build" is not sufficient.
Use `actions: read` only where cross-run downloads need it. Inspect the
provenance and hashes after download. `deploy-pages@v4` looks up a specifically
named artifact **in its own workflow run**; following a URL to a prior
artifact is not enough. If the producer is another run, download the
verified site and upload a Pages artifact in the deploy run. The existing
recovery workflow already implements that pattern. A reusable deployment
inside the same caller run can use that run's correctly named Pages artifact.

## 7. Proposed routing for all existing flows

For the **garment** side, the counterpart of the shared-site diagram is
two runs with an intentional review boundary. The job that turns an
approved source into derivative assets should be reusable; the first
draft and the release should not be interchangeable triggers.

```mermaid
flowchart TD
    BRIEF["I supply confirmed facts, public-safe master<br/>or registered recolor inputs, and pinned source"] --> DRAFT["Read-only draft orchestrator<br/>call prepare-garment in a matrix"]
    DRAFT --> A["Draft artifacts: product editions, preview renders,<br/>recipe plan and hashes; no Pages or main writes"]
    A --> REVIEWER["I review real images and exact recipes;<br/>owner decides new rules or disputed appearance"]
    REVIEWER -->|"needs correction"| BRIEF
    REVIEWER -->|"explicit approval bound to IDs, hashes and source"| RELEASE["Release orchestrator admits selected packages,<br/>approval and current planned parent"]
    RELEASE --> INTEGRATE["Call integrate-garment once<br/>with all compatible approved items"]
    INTEGRATE --> CORE["Call build-site once for integrated tree<br/>and pass frozen core to scoped checks"]
    CORE --> CHECK["Call check-garments<br/>the same core supplies browser and deploy"]
    CHECK -->|"failed or stale"| HOLD["Keep evidence; fix or replan<br/>no commit or Pages promotion"]
    CHECK -->|"passed and publishing authorized"| PUBLISH["Serialized final promotion:<br/>recheck parent, publish frozen source, deploy exact core"]
    PUBLISH --> LIVE["Read back Pages and record actual availability"]
```

Why the extra run can be worth it: the **reviewer** may return after the
draft job ends, but the machine need not keep running or generate the
same pixels again. The release should consume a verified approved artifact
or a reproducible equivalent. If only an unrelated file changes, a future
reuse policy could allow the package after proving recipes, bases, tools and
inputs are unchanged. Until then, pin approval to the original source and
reject or replan on drift. A package proven for that source is not
permission to apply it to whatever `main` contains when the reviewer returns.

There are still three different identities at the end:
the **submitted parent** the planner saw, the **integrated tree** actually
built and tested, and the **published commit** containing that exact tree.
The final deployment receipt binds the published commit, qualified core
hash, final packaged artifact and release level. For a normal pre-integrated
site release, the source commit already exists and this workflow does not
need `contents: write`.

| Current flow | Proposed connection | What stays independently selectable |
| --- | --- | --- |
| Fast Website + full Website | One ordinary release orchestrator calls one build and independent minimal/full consumers. A fast eligible deployment can go first; full qualification can update status or publish a qualified receipt later. | Direct fast-only or full qualification can still be explicit modes. Avoid two parallel publishers competing over one source and site. |
| Original Add clothing | Draft/preparation can be nonpublishing and parallel. After approved package identities, integrate once, use the shared build/test machinery for **that new candidate**, then commit and deploy the frozen tree. | Approved request release and recovery remain explicit; draft or `verify-existing` never publishes or gets source-write permission. |
| Test clothing only + shared qualification | Keep a read-only entry calling shared checks with trusted main SHA and selected IDs; re-use a compatible, verified build if intentionally provided, otherwise build once in that run. | No deploy eligibility and no dependence on the Pages lock. Testing a historical source remains distinct from publishing it. |
| Qualify reviewed additions | Retain explicit packet admission for custom already-installed work. Call common checks and artifact verification; take the production lock only when a verified `publish=true` promotion is ready. | Test-only mode and source ownership stay separate. Resolve the companion's product routing mismatch before expanding the adapter. |
| Tutorial | For an explicit tutorial change, optionally use the shared core; produce its separate JSON/HTML and browser evidence. | The current agent-manual flow remains independent of website deployment. |
| Config | Keep it read-only and independent, passing the verified spending digest to the common build or dispatching an exact config-only promotion. | No private exports, and no double deployment from a Website call. |
| Scoring | Keep its inference and ledger publication independent; a vetted ledger SHA can call the shared build or its fast release wrapper. | One invalid score batch must not prevent clothing publication. No scoring on the browser or feedback loop to Website. |
| Disabled Henley rollback + original onboarding recovery | Share the narrow deploy transport and (where applicable) artifact handling, **not** the normal freshness/admission policy. Recovery proves the originating build and safe descendant. | Leave the pinned legacy rollback disabled. Recovery remains distinct and authorized; historical builds are not latest main. |

### Preserve source and promotion ordering while moving the lock

1. Let read-only planning, image transforms, report rendering, tests, and
   artifact validation run outside `wardrobe-pages`. Use a distinct key for
   cancelable draft/build work, not the production key. Don't reuse a
   cancelable caller's key inside its child workflow.
2. For an onboarding release that **writes** `main`, do not just put a lock on
   deploy and leave the Git write racing. After qualification, combine the
   final stale-parent check, the controlled push and the Pages decision in
   one serialized promotion span, or use another durable single-writer
   protocol with equivalent freshness checks. If a human push can occur
   outside that lock, recheck the actual remote immediately before deploy.
   If `main` moved, replan against it. Never force-push a stale integration.
3. Keep the `github-pages` environment, narrow deployment permissions and
   in-lock source/artifact/verification-level checks in the trusted publish
   step. `cancel-in-progress: false` cannot by itself prevent failed or
   superseded releases, nor guarantee all pending jobs will be retained.
4. Coalesce stale candidates on purpose. A fast snapshot can be latest-wins.
   An explicit qualified/rollback request needs recorded disposition,
   including cancellation or staleness. If preserving multiple pending
   releases really matters, choose and verify a supported queue policy
   or a durable release queue; don't assume FIFO from `concurrency`.

## 8. Order of work for the architecture review

1. **Measure first, without touching publishing.** Record actual run/job
   timestamps for runner queue, dependency setup, image preparation, asset
   upload/download, build, slowest shard, Pages and live readback. Measure
   one plain tee and one construction exception separately. Use attempts
   and immutable source identities; avoid multiplying overlapping wall time
   or borrowing the 61-second run as a guarantee.
2. **Move the deterministic image draft to a nonpublishing runner.** Pilot
   a smooth color from a known master, then a ringer with an approved trim
   mask. Measure repetition and keep the human artifact approval separate.
   New colors and constructions do not use the owner's private uploads in CI.
3. **Extract one shared build and reuse by exact identity.** Start with an
   ordinary site release where Fast and Full currently duplicate the build.
   Run guard/domain and already-parallel browser consumers from the core.
   Try the tutorial companion later; don't change operating system, masks
   and qualification strategy all at once. If the runner OS changes,
   compare representative output and behavior before trusting the change.
   Factor the current scoped checker so it can consume a verified `dist`
   without its own build when called in that mode; just moving its existing
   invocation to another YAML would still rebuild. Domain tests need the
   matching source, not eight separate copies of the distribution.
4. **Move the exclusive span to final publication.** First demonstrate
   unchanged guards for stale-main, failed tests, bad hashes and simultaneous
   promotion. Then narrow workflow-level locking while preserving the
   controlled commit/deploy boundary and fast-before-full order.
5. **Eliminate unnecessary starts and report public evidence.** Filter
   request-only/docs-only work apart from genuinely changed builds, with
   an explicit route for mixed changes. Add compact public readback and tie
   first-online dates to actual availability, not to a push that only
   contains art.

The ten-minute target should be measured as **request to the agreed delivered
state**, with separate image-ready, source-pushed, Pages-deployed and
live-verified timestamps. Faster YAML calls alone can't replace an unresolved
garment, an unreviewed first image, a missing template route or a styling
decision. The immediate gain is to stop making the same deterministic
outputs more than once and stop treating routine checks as sequential
work I have to wait on.

### References for the proposed design

- GitHub: [Reusable workflows](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows),
  [reuse and permissions](https://docs.github.com/en/actions/reference/workflows-and-actions/reusing-workflow-configurations),
  and [reusable workflows versus composite actions](https://docs.github.com/en/actions/concepts/workflows-and-actions/reusing-workflow-configurations).
- GitHub: [Triggers and `GITHUB_TOKEN`](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow),
  [workflow events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_run),
  and [concurrency and pending jobs](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency).
- GitHub: [Artifact transfer](https://docs.github.com/en/actions/tutorials/store-and-share-data),
  [custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages),
  and the repository-used [`deploy-pages@v4` artifact lookup](https://github.com/actions/deploy-pages/blob/v4/src/internal/api-client.js).
