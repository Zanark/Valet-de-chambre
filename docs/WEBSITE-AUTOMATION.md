# Independent scoring and website config

## Fashion scoring

**Actions → Scoring | Assess Outfit Combinations** can run on demand. Pick
`pending` (missing or changed evidence), `unscored-by-actions` (also reassess
legacy scores), or `refresh` (the first matching exact keys in key order).
Optional comma-separated garment IDs narrow the scope. Use `plan_only=true`
to preview counts at no inference cost, or `inference_only=true` to validate
a real model response without committing it. Each run is bounded to 1–48 exact
keys; a repeat in the first two modes continues from the remaining work.
Automatic runs use `pending` and a limit of 24.

The scorer also starts when a trusted, current-main **Website | Qualify
Website Release** run completes, even if validation failed. Scoring is not a
website validation prerequisite. Successful Add clothing deployments submit
the exact installed source separately; their Actions-token push does not
start push-triggered workflows on its own. Set the repository Actions
variable `VALET_AUTO_SCORE=off` to pause automatic scoring, not manual runs.
For one Website release whose scores the owner will run manually, place
`Valet-Fashion-Scoring: manual` in the release commit trailers. The completion
trigger skips inference on that source; an explicit Scoring dispatch still
works, and later releases keep their ordinary behavior.

The planner reads the exact app-supported outfit keys, ordered garment roles
and hems from the same TypeScript used by the site. It sends small batches of
**public wardrobe descriptions only** to pinned Copilot CLI, with
`scripts/fashion-scoring-rubric.md` and the five editorial dimensions
30/20/20/15/15. Inputs are approximate swatches, construction and styling,
not actual fabric, fit or model appearance. No photographs, ratings, finance,
links, exports, or other private data are provided. The AI gets no shell,
repository tools, secrets for publication or write access to source. Scores
remain subjective metadata-led judgments, not a calibrated measure.

A separate publisher accepts only complete exact-key batches, bounded
integers, concrete plain-text reasoning and evidence fingerprints. It
validates the candidate again on the exact source, builds, checks that main
has not moved, and commits only `src/fashion-scores.generated.json`. It
requests a source-bound Fast website refresh; it does not rerun the full
Website workflow and start another scoring cycle. A malformed response,
stale source, quota or authentication failure does not overwrite existing
scores. The frozen fingerprints preserve authored legacy scores until their
facts change or an explicit reassessment is requested. A genuinely unscored
look shows **Editorial assessment pending**, without inventing points.

New supported Add clothing request manifests can use `schemaVersion: 2`
with `assessment: null` for each deferred exact recipe. Those recipes must
still be present, use a held recommendation with rank 0, and meet the
existing ownership, image/template and qualification rules. Their scores
are owned by the independent Action. Existing v1 published requests stay
immutable. The Action does not change recommendation ranks, personal
ratings, catalogue compatibility or editorial production authority.

The repository token requests `copilot-requests: write` only in the inference
job. If the pinned model is unavailable, the run may switch once to Copilot
Auto without retrying authentication, quota or malformed-response failures.
Assessments record the model reported by the CLI or the Auto route when it
does not report the model. If the repository owner's entitlement does not admit
that token, an optional Actions secret named `VALET_COPILOT_TOKEN` may be set
by the owner with a fine-grained **Copilot Requests** token. Never reuse or
publish a local CLI/Git credential. See
[Copilot CLI authentication in Actions](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli-in-actions).

## Config sync: published prices and product links

Record prices or product links in the browser, export and give Copilot the
local file. Extract only the records approved for public display:

```powershell
node scripts\sync-website-config.mjs update-spending "<local export>" "<optional second export>"
```

The command merges prices and product links for current owned garment IDs
into `config/garment-spending.json`. It ignores stale/uninstalled IDs and
copies no other export fields. It rejects account/order links, URL credentials,
queries, fragments and malformed prices. Commit and push that small config,
never the raw export. Private ratings, saved looks, photos and notes remain
in their existing browser storage.

A config-only push runs **Config | Sync Garment Spending**, which dispatches
a source-bound Snapshot. Use `publish=true` for a manual refresh. Website
also calls Config beside its validation job, binding the build to the exact
verified config digest. Mixed site pushes already have a site release lane.

The [public site](https://zanark.github.io/Valet-de-chambre/) displays the
committed defaults in **Tools → Spending** immediately, without import or
recovery key. Local overrides remain private; clearing an override reveals
the public default. The earlier unlock workflow is retired. Snapshot
[51856997071](https://github.com/Zanark/Valet-de-chambre/actions/runs/51856997071)
was verified in a fresh phone-sized browser with all 44 exact product links
and their recorded cost total.
