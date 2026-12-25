# How a garment gets onto Valet

**A walkthrough for deciding what to move from Copilot to GitHub Actions.** This
describes the current workflow wiring, with the ten oversized tees'
image-only commit `16a2f8b` as a dated example. It distinguishes three things:
what I do now, what GitHub Actions does now, and what we could move later.
Nothing here changes or runs the pipeline. Historical counts and times below
are examples, not new qualification or delivery claims.

**Separate chapter:** [GitHub Actions architecture and a faster deployment
design](GITHUB-ACTIONS-ARCHITECTURE.md) maps every current trigger, job,
workflow call and artifact handoff, then shows how a shared build and
explicit promotion could work.

## The whole flow at a glance

```text
You supply owned-garment references and instructions
  -> I identify the actual item, construction, colors and styling rules
  -> I choose a route: artwork only / supported request / custom integration
  -> I produce a public-safe garment-only image, or pick a suitable master
  -> I settle compatibility and exceptions; code enumerates exact recipes
  -> I record recommendation intent; new fashion assessments can be deferred
  -> I select or prepare the photographic bases and masks that can depict it
  -> I review the proposed product images and rendered previews
  -> I hand off committed inputs or a reviewed request to GitHub Actions
  -> GitHub Actions reproduces and installs supported request packages,
     or tests already-installed source, depending on the chosen workflow
  -> GitHub Actions builds, tests, freezes and/or deploys the chosen artifact
  -> Scoring assesses pending exact keys independently and requests a refresh
  -> Separately, Config ships sealed owner records; the browser applies them
  -> I distinguish source pushed, Pages deployed and the live site verified
  -> Optional follow-up: receipts, documentation, tracking and local image cleanup
```

Two loops are not obvious from the diagram. The **reviewed request** path
currently has a local draft/render and a hosted reproduction; Actions does not
make the first draft for me. A **fast site snapshot** and **full site
qualification** can run on the same source independently; sending an explicit
clothing test is a third option, not a prerequisite for a fast snapshot.

Here, moving work **off this PC** means executing deterministic jobs on a
GitHub runner, with no personal browser or permanent localhost service involved.
It does not mean air-gapped: checkout, dependencies, artifacts and Pages need
network access. It does not mean putting private photos, raw phone exports,
plaintext links/prices, recovery keys or browser state into Git or Actions
artifacts. Config ships only sealed owner records. **Scoring calls Copilot
from a runner with public garment evidence; no workflow calls an image
model and the browser never calls an AI reviewer.**

## 1. Interpret the request and identify the garment

**I do:** Read the request and compare all of the supplied views with the actual
installed wardrobe. Decide whether the request is for one new owned item,
another physically owned color, a correction to an existing item, or just
extra reference photos. Identify the sleeve length, neckline, cut, visible
texture, closures, pockets, seams, trim and other construction details that
matter to photos and styling. Keep owner-confirmed facts apart from photo
observations and unknowns. I record an approximate color, not a measured dye
or a size/fabric composition inferred from a photo. If there are contradictory
views, I use the item-specific evidence and leave unresolved details unknown.

I reuse an ID for a correction; I give an actually distinct garment a new
stable ID. An existing waffle olive tee and a separate smooth olive tee are not
the same item. A reference model's other clothes, a motorcycle and accessories
are not automatically things you own. An image-only request is not authority to
change inventory, add combinations or score them. A request to add a garment
is not by itself authority to generate a dedicated outfit editorial.

**GitHub Actions does:** Nothing on the chat or incoming photos. Once it
receives structured inputs, it can check the stable ID, ownership declaration,
schema, supported model and required fields; it cannot independently establish
that you own the item or resolve a photo mismatch.

**Next / automation decision:** Hand off an approved set of facts and explicit
scope. A form or script could normalize names, suggest an ID and show possible
inventory collisions. Ownership, disputed facts and exceptions stay with you
and me. Source: [`wardrobe.ts`](../src/wardrobe.ts), `wardrobe` and
`historicalGarments`; [`onboard-garment.mjs`](../scripts/onboard-garment.mjs),
`inventory`, `validateManifest` and `request`.

## 2. Pick the route before starting a batch

| What we are doing | What I hand off | What Actions actually does |
| --- | --- | --- |
| **Artwork only** | Image files and their provenance. Existing-item image corrections may also need a revised path/hash and swatch. No new inventory unless separately authorized. | There is no artwork-only onboarding Action. A normal eligible push can build and deploy whatever is in `public`; it does not make an unused raster appear in Collection. `[skip ci]` suppressed the push-triggered checks and Pages runs on the ten-tee commit. |
| **New color or item in a supported Actions construction** | Reviewed `onboarding/requests/<id>/manifest.json` and `product.png`, exact approved recipe identities and the necessary existing support/tests. A v2 request may defer the scores. | `onboard-garment.yml` plans, prepares, integrates, qualifies, and can publish source plus Pages. It is the only workflow that installs packages. Successful publication can dispatch Scoring afterward. |
| **New construction or new styling rule** | I implement the model/recipe/template support and public assets first. Examples: full-button shirts, a new compatible shacket inner, or a print route the old masks cannot express. | The original Action will not write new construction code for me. For its explicitly supported preauthored IDs, `qualify-reviewed-additions.yml` can verify the already-installed work and optionally deploy it. Otherwise applicable site and test-only workflows operate on the already-integrated source. |
| **Correction to an installed item** | Reuse the original garment ID. Change only the relevant data, assets, recipe rules or display. | The site workflows can build the corrected source and run the applicable tests. The original request ledger binds published manifests to their original hashes; editing an accepted `add` request is not an update mechanism. |
| **Rehearse or test without publishing** | A supported `verify-existing` request for an exact existing item, or an installed source SHA and IDs. | The original pipeline supports a nonpublishing rehearsal; `test-garments.yml` is a separate read-only test route for installed IDs. A rehearsal is not an add, and test-only cannot deploy anything. |

**How I decide whether the request route fits.** It supports ordinary long
and short sleeves within known model/texture/neckline constraints. The current
controller also has explicit contracts for named shackets (navy and black
corduroy, the denim-look outer, and named checked shackets), the closed Hoodie
Fever hoodie/cargo-jogger set, one qualified cargo-denim item, a qualified
carpenter construction, named Mandarin shirts, and the supported collared
popover. The checks are restrictive: a model name or valid swatch does not
qualify a new cut. Full-button spread-collar shirts and Graphic Tees are not
generic request inputs merely because the website can display them.

| Garment category | What I settle | What the existing Actions can take from there |
| --- | --- | --- |
| Plain or waffle oversized short sleeve | Construction, fabric, color, standalone hems and permitted half-over-full roles. Ringer trim and tee-under-shacket need their own treatment. | The original Action can install a reviewed short-sleeve request for its existing routes. Specifying `crew` does not add a trim mask or authorize shacket-inner combinations. |
| Smooth or ribbed full sleeve; supported Henley | Actual neckline/placket, texture, standalone hems and which existing outers can cover it. | The original Action can install reviewed supported requests. Known smooth Henleys use their applicable top mask. Shacket-inner rows are conditional on the registered inner scope, not all crew tops. |
| Open shacket; Mandarin; collared popover | Establish open versus closed wear, actual closure/collar and the registered construction and bottom scope. Account for color and pattern retention. | The original Action has named adapters for these cases. The independent mixed batch rule does not make an arbitrary jacket or full-button shirt admissible. The current runtime can retire an earlier styling without deleting its private identity. |
| Hoodie and cargo jogger | Distinguish the closed Hoodie Fever set from later or different pieces; establish bagginess, cuffs and pockets. | The named Hoodie Fever requests qualify as a constrained group. Later sand cargo joggers use the preauthored lane, not the original four-by-four add adapter. With new bottoms, route selection still needs a real supported contract. |
| Denim and carpenter bottoms | Identify actual pocket/leg construction and account for the new bottom in existing eligible top and layer scopes. | The original Action admits specific qualified denim/carpenter cases. The preauthored lane accepts the separately integrated deep-black straight and deep-black carpenter IDs; it does not author their reverse compatibility. |
| Graphic tees and full-button collared shirts | Produce the right product references, retain prints/closures and implement any missing preview support. | The current preauthored lane knows the five graphic and two shirt IDs. It only packages/tests reviewed installed work and has a current product-path/preview caveat described below. |
| Other constructions, such as a new pleated jogger, sweatshirt or costume | Establish specific allowed hems, bottoms, layers and any owner-authorized fixed-photo reuse. Implement what the installed app does not already support. | Presence in the website is not permission for the original Action to add arbitrary members. Applicable fast/full/test-only workflows can build or test integrated source; new intake adapters require deliberate implementation. |

**How Actions batches.** Parallel asset work does not imply parallel writes to
`main`. The original workflow uses a Windows preparation matrix with
**at most four packages in flight**, then one integration and one qualified
publisher. Mixing new long and short sleeves is not admitted just to save a
run: the second batch needs the actual inventory from the first. The Hoodie
Fever set has explicit simultaneous-partner rules and shared assessments
must agree. A mixed batch of specifically supported independent Mandarin,
popover and shacket items is allowed only if revalidating against the combined
inventory leaves each reviewed recipe unchanged. I can work on unrelated
images or code while a publishing run proceeds, but a conflicting push can
invalidate the source it planned against.

**Next / automation decision:** Put route selection behind a capability report
derived from real registered constructions, not a guessed category. It should
answer *why* an item fits, requires a new template/adapter, or is artwork only.
Today parts of that decision are represented by `qualifiedShacket`,
`qualifiedHoodieConstruction`, `validateManifest` and `validateBatch` in
[`onboard-garment.mjs`](../scripts/onboard-garment.mjs).

## 3. Produce the garment-only product image

**I do:** Start from the best appropriate source. I can recolor an existing
realistic garment-only raster when its construction is a reasonable match;
keep the original light and folds and, for a ringer tee, use separate collar
and cuff colors. For a cut that cannot be represented honestly by recoloring,
I create or prepare a new realistic garment-only master when authorized.
For printed garments I retain the relevant front/back artwork rather than
pretending a plain recolor reproduces the print. If you supply an exact
approved replacement, I can preserve its bytes and use lossless crops where
needed instead of redrawing it. Source product photos and on-model listing
references stay private unless an exact publishable image is authorized.
An on-model crop, a vector garment drawing and a screenshot of the website are
not replacements for a product photograph.

**GitHub Actions does:** The original request requires the **already prepared**,
public-safe `product.png`: a **600 × 800 RGBA** garment raster with clear corners
and opaque fabric. [`prepare-garment-package.py`](../scripts/prepare-garment-package.py)
checks that input and produces these reproducible files:

| Output | Purpose |
| --- | --- |
| `opaque.webp` | Garment composited on a studio backing. |
| `transparent.webp` | Cutout retaining alpha for reuse. |
| `outlined.webp` | White contour and soft shadow from the alpha mask; the contour is a display treatment, not a clothing detail. |
| `previews/*.png`, `review.png` | Full photographic preview renders for review and a contact sheet; these are not one new publishable editorial per outfit. |
| `templates.json`, `prepared.json` | Exact recipe-to-base/mask mapping, limits, versions and hashes; a separate package receipt records reviewed/draft status and input/output identity. |

Actions does not interpret phone photographs, invent missing trim or generate
the first raster. The separate reviewed-additions workflow does not even make
these derivatives: it checks the asset editions I already committed and
compares them with the build.

**Next / automation decision:** Move normalization, scaling, crop/alpha work
with an approved mask, recoloring from an approved base/palette/trim mask,
encoding, contact sheets and hashes to a **nonpublishing producer**. The
ordinary three derivatives are already reproducible in CI; the missing piece
is a first-pass producer that accepts suitable public-safe inputs without
requiring a finished reviewed request. Deciding a master is representative,
specifying a new accurate mask and approving the likeness of the garment
still require judgment. Source: `prepare` above and
[`render-garment-outlines.py`](../scripts/render-garment-outlines.py).

## 4. Define compatibility, then enumerate exact recipes

**I do:** First decide the actual style and roles: standing alone, tucked or
untucked if legal, half sleeve over full sleeve for Skater, or an inner
under an open shacket. I state which bottoms and outerwear are in scope.
I keep an aesthetically weak but allowed recipe separate from an incompatible
one. For a new bottom I check the reverse direction: which existing tops,
hems and layers are allowed to pair with it? A new color does not justify
unlocking every bottom that exists, or adding an old reference-color study
to owned inventory.

I keep these sets distinct:

| Set | Meaning |
| --- | --- |
| **Ordered combination** | The exact garment IDs in order, e.g. `[tee, shacket, jeans]`; the board groups styling variants of the same pieces. |
| **Styling variant** | One allowed hem or styling of that group. A standalone short tee's base key is normally untucked, with a distinct `--tucked` key. The usual long-sleeve default is tucked. An open shacket key identifies the actual `--outer-<id>`. Rules vary by construction. |
| **App-supported variant / private key** | An outfit the application can select and validate, with any retained saved aliases kept distinct. Some prospective boards are not selectable model outfits. |
| **Template-covered / already pictured / eligible for new artwork** | A reusable preview route, existing exact editorial imagery, and permission to make new artwork are three separate facts. |

For the ten recent tees, **"tee under shacket" is a new pairing role**, not
the existing Skater half-sleeve-as-outer role. At this source,
`shacketInners()` normally requires specified **long-sleeve** crew inners.
The Actions `recipes()` branch for an ordinary short sleeve creates
standalone rows and half-over-full rows; it does not grant that tee a new
shacket-inner route. That requires deliberate changes to the runtime
compatibility, ordered keys, coverage, preview construction and exports.
The two contrast-trim tees also need their trim represented if model previews
are to show it. None of this was started in the image-only batch.

To see the identity distinction, take the existing dusky blue half sleeve
and black cargo jeans. `[navy-half-sleeve, black-cargos]` names one garment
group. Its standalone outfit keys include `navy-half-sleeve--black-cargos`
for untucked and `navy-half-sleeve--black-cargos--tucked` for tucked.
Putting that same tee over the cloud white long sleeve changes the ordered
pieces to `[white-tee, navy-half-sleeve, black-cargos]` and uses the existing
Skater key `white-tee--black-cargos--navy-blue`. The internal `navy-blue`
token is preserved even though the visible name is Dusky blue. A shacket
above a tee would instead put the tee first and use the shacket's actual
`outerId`; that is not an alias of the Skater look.

**GitHub Actions does:** `recipes()` deterministically expands the **supported
request** rules; `validateManifest()` rejects missing or extra exact keys;
batch checks catch some partner conflicts. It does not decide a new styling
rule. Its request enumerator is not the same implementation as the runtime
catalogue; for example the ordinary request branch starts with jeans and cargo,
whereas the app has additional explicitly implemented families.
The preauthored qualification lane snapshots supplied composition maps and
checks shared assessments; scoped tests check the application separately.

**Next / automation decision:** Move the set joins, exact key manifests,
group/variant counts and missing/extra comparisons fully to code. The best
candidate is a common recipe planner used by both CI and the runtime, with
explicit compatibility and preserved historical aliases. This removes
manual key assembly without letting software silently decide what *should*
go together. Sources: `validOutfit`, `outfitKey`, `outfitGarmentIds`,
`outfitCombinations` and `shacketInners` in
[`wardrobe.ts`](../src/wardrobe.ts);
[`outfit-image-coverage.ts`](../src/outfit-image-coverage.ts) and
[`outfit-catalogue.ts`](../src/outfit-catalogue.ts).

## 5. Separate the fashion review from recommendation choices

**I do:** I settle the allowed combinations and any separate recommendation
intent. New v2 packages can record a held recommendation with rank 0 and
`assessment: null`; all exact recipe rows are still required. I don't need
to author the pending scores for a supported item. Older published v1 packages
keep their authored assessments and stay immutable.

**GitHub Actions does:** The separate Scoring workflow assesses the exact
ordered composition, including the visible hem and actual selected bottom,
from public metadata only. It uses five component judgments:
color relationship (**30**), value/focal hierarchy (**20**), silhouette and
layering (**20**), texture/detail integration (**15**), and style coherence
(**15**). A supported model must give concrete reasoning and a limitation. A
separate publisher rejects missing keys, malformed or out-of-range points,
and changed evidence, then commits only the generated assessment ledger.
Scoring can run on demand, after the full Website workflow, or after a
successful Clothing deployment. It requests Snapshot for the new score commit.
If inference fails, it leaves the earlier scores and pending looks alone.
The website only reads and presents scored data. Your personal
**1–5** rating is a third, independent input kept in your browser. The
explicit ordered-combination rating applies to both hems; when absent,
the read path uses the lowest recorded legacy variant rating without
rewriting those original variants. That resolution affects neither the
authored rubric points nor the recommendation rank.

**Next / automation decision:** Keep broad manual refreshes bounded and use
the exact evidence fingerprints to avoid rescoring unchanged outfits.
Neither a model response nor a personal rating should change the recommendation
rank, guarantee real fit or qualify an outfit for new artwork by itself.
See [the scoring runbook](WEBSITE-AUTOMATION.md#fashion-scoring). Sources:
[`fashion-score.ts`](../src/fashion-score.ts), `fashionReview`;
[`fashion-score-data.ts`](../src/fashion-score-data.ts);
[`outfit-catalogue.ts`](../src/outfit-catalogue.ts), `combinationRating`;
[`onboard-garment.mjs`](../scripts/onboard-garment.mjs), `validateManifest`.

## 6. Choose how each outfit is pictured

**I do:** Keep four separate outputs out of one another's way:

1. **Garment-only photos** are the individual product references. Collection
   cards have the garment image and name; detailed construction goes in Tools
   Inventory. A photo override stays local and takes precedence.
2. **Garment boards** arrange the chosen product references in order. They
   are labels and reusable rasters, not a new image for every outfit, not
   photographed fit, and not proof of a tucked hem. The All outfits grid
   shows these boards and names; opening a card shows the corresponding model
   preview separately.
3. **Photographic quick looks** reuse an appropriate fictional-model base.
   Standalone tucked and untucked use different bases, and the template is
   chosen for the style and trouser construction. A mask defines which
   garment pixels may change; faces, backgrounds, shoes and other unmasked
   pixels do not change. Recoloring cannot remove waffle, add a full button
   placket, recreate a hem or change the cut. Disclose what is retained or
   mark a route unavailable. For a graphic print, the retained artwork and
   its placement are separate inputs. A **Styles overview thumbnail** is a
   browsing image, not an exact outfit or a substitute for any of the above.
4. **Dedicated editorials** are separate outfit photos and magazine covers.
   Exact existing art takes precedence, even if its current rating is low.
   A broken existing editorial reports the failure, not a silent fallback.
   For a *new* dedicated editorial I need a readable, durably saved personal
   rating of **at least 3/5** for the exact ordered combination plus separate
   production authority. Unrated, lower, unreadable or visit-only ratings do
   not qualify. When authorized, the work includes a standalone native
   photographic master, garment/hem/layer, anatomy, framing and complete-shoe
   review, a separately lettered cover with the exact `VALET de CHAMBRE`
   masthead and consistent revision/export routing. Global pose-uniqueness
   verification remains paused by owner direction.

**GitHub Actions does:** In the request path, the Python preparer reads the
registered bases and masks, renders the reviewed color variants using
photographic luminance, verifies unchanged unmasked pixels/alpha, and
deduplicates the renders for identical preview compositions. It does not
generate a new model or master, invent masks, select a pose, author a style
thumbnail or generate dedicated art. On the live site it is **the browser**,
not an Action, that assembles boards and renders their masked quick looks
from shipped assets on demand. The browser never calls an image model.

**Next / automation decision:** Template routing for known constructions,
rendering a review grid and pixel/alpha comparisons can be automated. Novel
geometry, print positioning, trim mask creation and the judgment that the
base matches the promised cut are not covered by the existing automation.
The Pages runner must not get private IndexedDB data to work around the
dedicated-art gate. Sources: [`outfit-preview.ts`](../src/outfit-preview.ts),
[`outfit-template.ts`](../src/outfit-template.ts), `photoTemplateFor` and
`renderOutfitTemplates`; [`outfit-boards.ts`](../src/outfit-boards.ts);
[`outfit-photo-templates.json`](../src/outfit-photo-templates.json);
[`main.ts`](../src/main.ts), `imageGenerationPolicy`.

## 7. Review the draft, then bind approval to the actual bytes

**I do on the current request route:**

1. Prepare the manifest. It contains the stable garment facts, explicit
   ownership and public-safe declarations, actual preparing-session UUID,
   source path/hash and provenance, exact `compositions`, and image review
   fields. The old v1 scores remain required for those historical packets;
   v2 can ship held recipes for independent scoring later.
   The committed source is at `onboarding/requests/<id>/product.png`.
2. Derive the recipe scope before writing assessments. The CLI `describe`
   validates a completed manifest; the exported `inventory()` and `recipes()`
   can derive the scope while authoring it. The local `--draft` preparation
   still depends on `describe`: it needs the exact recipe rows and
   syntactically valid output hashes. The documented all-zero draft hashes
   are placeholders only; they do not establish approval.
3. Render a draft and inspect what actually came out: product front/back where
   meaningful, cut, photographic shading, margins, trim/print, real rendered
   colors for both legal hems, and any masks that leave the wrong cloth or
   collar visible. A contact sheet is a review aid; use native detail for
   edges or difficult constructions. Never mark a glance at an unrecolored
   base as review of an exact colored preview.
4. Record reviewer, date, findings and the four actual output SHA-256 hashes
   (`opaque`, `transparent`, `outlined`, `templates`). Reproduce without
   `--draft` to bind `prepared.json` to the final manifest bytes. A changed
   input, output or relevant recipe after review invalidates that binding.
   Agent review is not owner acceptance, and neither means anything was
   published.

**GitHub Actions does:** The hosted preparation matrix reruns the same
non-draft producer with Node 22, Python 3.12 and the pinned onboarding
dependencies. It refuses a changed product, registered base or output hash.
It keeps public-safe partial package artifacts on preparation failure. The
reviewed-additions lane has a different handoff: a committed packet under
`docs/releases/reviewed-additions/` binds the already installed app, tests,
workflows and public assets to Git blobs plus the actual product edition
hashes and actual review. It does not render a first draft or approve one.

**Next / automation decision:** This is the clearest repeated work to remove
from this PC: run a **read-only draft producer** on GitHub, inspect its
public-safe review artifact, record an approval against those exact bytes
and let the release job reuse or reproducibly verify them. This is a
proposal, not something the original workflow can do today. Pushing a
draft to `onboarding/requests/**` on `main` is the wrong way to do it:
that push is a publishing trigger, not a draft submission. Source:
[`GARMENT-ACTIONS.md`](GARMENT-ACTIONS.md) and `prepare` in
[`prepare-garment-package.py`](../scripts/prepare-garment-package.py).

For our review, the current handoff therefore breaks into four different
inputs. Only the last one is evidence that a draft was actually reviewed:

| Input | Who supplies it | Example fields |
| --- | --- | --- |
| **Garment brief** | You confirm ownership and requested styling; I translate them into the record. | Stable ID, `model`, neckline, construction, approximate swatch, known size or `null`. No raw phone export. |
| **Asset brief** | I supply or approve the public-safe image input and describe where it came from. | Local package path, product SHA-256, photographic source provenance; which registered base/masks portray the requested variation. |
| **Recipe and editorial brief** | Code enumerates admitted IDs/hems; I supply recommendation intent. Scoring supplies new editorial judgments. | One `compositions` entry per exact key, with a recommendation row. V2 may carry `assessment: null` with rank 0/held; v1 accounted for five score components in the request. No personal stars. |
| **Review binding** | A reviewer records the decision; tooling produces the hashes. | Actual reviewer/date/findings plus `review.outputs` for the three garment editions and `templates.json`. The preparer then records the final manifest hash. |

## 8. Register the garment and wire it through the website

**I do for custom integration:** Put new owned facts in the authoritative
inventory graph, using the existing product/style modules rather than
duplicating a family card for each color. Wire the new piece through the real
consumers. Some update automatically from inventory, others have explicit
type, construction or ID selectors:

| Surface | Work that matters |
| --- | --- |
| Inventory, Collection, product references | Same stable ID, actual construction, color/label, category filter and search; consistent opaque/transparent/outlined paths; correct selected-piece and Tools imagery. |
| Styles and Combine | Put a color variation under the existing style; add deliberate compatibility and buttons for the actual legal hems and roles. Don't pretend a board-only recipe can be applied as a supported look. |
| All outfits, Compare and artwork coverage | Show the correct ordered pieces, route the opened preview, preserve app/board-only distinctions and explicit image errors. Reused preview and exact editorial counts stay separate. |
| Private and automatic tools | Keep existing ratings, saved looks, photo overrides, history and legacy keys valid. Eligibility for Today, rotation and the mini-capsule is not the same as authoring a recipe. Do not create private defaults from a raw phone export. |
| Exports | Keep exact keys, order, hems, reference paths and revisions in combination requests and the wider preference/image-coverage exports. The export button is not an image generator or a private-data upload. |
| Dates and revisions | Update image paths/hash revisions without destroying old URLs and history. Collection's **Date added online** reads `collection-added.json`; record the actual first online availability, not the art date or a guessed push date. Undated pieces sort last. |

**GitHub Actions does for supported request packages:** `integrate` copies the
reviewed source PNG, three product editions and template metadata. It
updates `onboarding/registry.json`, regenerates the Actions portion of
`src/onboarded-garments.generated.ts` **without dropping authored imports
and spreads**, updates product manifests and image revisions, and records the
expected source changes. It refuses to overwrite historical art. It relies
on UI/template/export support already in the code; it does not author a new
filter, build a previously unsupported model route, enter first-online dates
or fix broken lookups. `qualify-reviewed-additions.yml` does not do this
integration: **it starts after the custom code and assets are committed**.

**Next / automation decision:** Centralize mechanical inventory/manifest
registration, revision propagation and coverage snapshots for the common
case. There is already a safe starting point:
[`register-current-product-editions.mjs`](../scripts/register-current-product-editions.mjs)
verifies all selected hashes and aliases before updating the three manifests
while retaining history. Its current CLI is wired to the shirts and Graphic
Tee correction inputs and expects existing IDs; it is not a general new-item
installer. Sources: `integrate` and `generatedEntriesSource` in
[`onboard-garment.mjs`](../scripts/onboard-garment.mjs);
[`garment-art.ts`](../src/garment-art.ts),
[`editorial-assets.ts`](../src/editorial-assets.ts),
[`collection-sort.ts`](../src/collection-sort.ts),
[`collection-builder.ts`](../src/collection-builder.ts) and
[`preferences-export.ts`](../src/preferences-export.ts).

## 9. Qualify the source, without blocking the next item on local tests

**I do:** Choose the lane warranted by the request. When qualification is
wanted, I write or update focused cases for new behavior: the **actual garment
ID**, legal variants and layers, image or fallback behavior, selectors,
phone use, and private-data/export implications. Tests should not pass by
counting unrelated entries, accepting a wrong fallback, skipping an ID or
loosening deadlines. I read failing evidence and repair the actual broken
behavior or stale assumption. The recent image-only override explicitly
skipped tests; it is not a passed qualification or a new default test policy
for every route.

**GitHub Actions does for exact garments:** The original package lane runs
package/workflow and Python preparation guards, integrates all selected
packages once, then calls the same scoped checker through npm. The test-only
and preauthored lanes use the reusable `garment-test-job.yml` and a trusted
immutable source instead of running the package preparation. The standard
checker sequence is:

1. Build once (`tsc --noEmit` plus Vite) and run the curated domain tests.
2. Run the missing-raster/blocked-storage browser case.
3. Run the inventory cases and the selected garments' exact-ID browser
   cases, whose titles start `<id> onboarding `. General inventory coverage
   cannot stand in for a missing per-item case.
4. Run automatic-tools and maintenance recovery cases in a separate browser
   process. CI uses Chromium in disposable contexts against the runner's own
   production preview, not your phone, your desktop browser or the live site.
5. Reject skipped, retried, failed, empty or missing expected cases; reject
   changed qualification inputs. Save results, stage timings and failure
   artifacts. A later not-run stage is not a pass.

The optional broader local audit is not part of that normal exact-garment
lane. The normal **full Website** workflow is separate: it checks
infrastructure and domain tests, then all its configured browser cases
across eight Windows shards against the very same compiled artifact. It
excludes `@local-visual-audit`. The **fast Website** workflow runs its small
release-status/workflow and theme tests plus a build; it is not a zero-test
deployment and says so in the public receipt. See the complete workflow list
below. The `onboard-garment.mjs check` entry needs the npm environment; hosted
jobs invoke it or the shared qualification wrapper accordingly.

**Next / automation decision:** This execution is already primarily hosted
and should not be repeated on this PC by default for public-only delivery.
Consolidate build/test inputs into one frozen build per chosen lane and reuse
results only for identical source and artifacts. The fast and full lanes
currently build independently, with different release receipts; do not
call the fast bytes fully qualified just because a sibling run reached green.
Mechanical checks and
fixtures for registered constructions can be shared; judging whether a
new behavior deserves a test, or why one failed, is still engineering work.
Source: [`check-garment-onboarding.mjs`](../scripts/check-garment-onboarding.mjs),
`plan`, `verifyReport` and `fingerprint`;
[`qualification-action.mjs`](../scripts/qualification-action.mjs).

## 10. Publish the source, then deploy the right artifact

**I do:** Keep the commit to intended public-safe files, excluding private
references, downloads, credentials, local staging and unrelated dirty work.
Use the scoped publishing identity and the actual session trailers.
For an already-integrated website change a normal `main` push can trigger the
regular site lanes. For a reviewed request, I push the **request**, not the
already generated integration commit. An authorized request-path push already
triggers its workflow; I don't dispatch a duplicate. Manual original
onboarding and preauthored qualification default to no publication unless
explicitly turned on. I capture the exact source SHA and run ID, then do
independent work instead of timing everything by waiting for the terminal.

**GitHub Actions does on the request path:**

1. **Validate/freeze:** Record the original SHA, selected IDs, generated
   Git tree/diff, hashes of the allowed source files, and hashes of the
   distribution while `dist` actually exists. Save the exact source and
   prepared artifacts. The workflow uploads the qualified `dist` as the
   Pages artifact only for a publishing run.
2. **Publish source:** On a separate Windows runner, restore the frozen
   files against the original planned SHA. Recheck paths, hashes, tree and
   expected integration; compare remote `main` to the planned parent.
   Commit only integration paths, push normally, read back the source SHA.
   **No repeat integration or rebuild.** This is a second commit after the
   submitted request.
3. **Deploy:** The Pages job deploys the already-qualified artifact directly.
   It does not rely on another workflow being triggered by an Actions-token
   commit. It reports a deployment URL separately from the source push. In
   this revision the normal route checks freshness in the publisher; the
   `deploy` job's extra remote-main recheck applies only to recovery. The
   ordinary fast/full and reviewed-additions deploy jobs have their own
   final stale-source checks.

**Other lanes:** Reviewed-additions publication uses a frozen artifact from
the exact already-committed source. It rechecks the artifact and reviewed
product bytes without rebuilding or creating another commit. Fast and full
Website deploy their own qualified artifacts only while their source is
still `main`. Multiple lanes share `wardrobe-pages`; ordinary fast/full
**deploy jobs** take that lock, while the original onboarding and optional
reviewed-additions workflows declare it at **workflow** level. Thus their
preparation and qualification can occupy the shared slot, not just their
final deploy. Testing-only runs do not publish or take that Pages slot.
For the same SHA, fast and full are distinct deployments; the shared lock
serializes them but does not by itself give the full artifact precedence.
Read the live receipt rather than infer what is public from which workflow
finished testing.

**If something fails:** Check the last actual successful stage. A package
failure is not yet an integrated garment. A failed full run does not undo an
already published fast snapshot. A failed publish job can even occur
*after* pushing source. For that specific original-pipeline case, the
recovery branch accepts the failed run ID plus its exact published full SHA,
with `publish=true` and no new request. It verifies run provenance, the
published commit's parent/tree and run trailer, and unchanged approved
application/asset bytes on a safe descendant of `main`. If the original
artifacts remain available it reuses that Pages artifact, not new image
generation, another integration or build. Stale `main`, changed runtime
bytes or expired artifacts can block recovery. The pinned Henley rollback
is a different workflow, not the recovery or the new-garment publisher.

**Next / automation decision:** These handoffs already exist. Improve the
status reporting and only change serialization after deciding how to keep
one safe publisher against the intended source. Parallel image preparation
and testing need not mean several concurrent commits to `main`.
Source: [`onboard-garment.yml`](../.github/workflows/onboard-garment.yml),
`validate`, `publish`, `recover` and `deploy`;
[`qualify-reviewed-additions.yml`](../.github/workflows/qualify-reviewed-additions.yml),
`artifact` and `deploy`.

## 11. Read back production and finish the optional closeout

**I do:** When the request includes production follow-up, check the actual
[Pages site](https://zanark.github.io/Valet-de-chambre/), not just the
checkout or a GitHub blob URL. For the regular site lanes read
[`release-status.json`](https://zanark.github.io/Valet-de-chambre/release-status.json)
for the exact SHA/run and minimal vs. full verification level, read the HTML's
actual bundle URLs, and verify the changed product routes/bytes and relevant
UI behavior. The public receipt is produced by the fast/full lanes,
not universally by every deployment workflow. For other lanes use the exact
run, deployed artifact and public URLs. Test in a disposable browser if a
user-facing check is requested; do not drive the owner's browser.

If image custody work is in scope, `npm run images:verify -- <published-full-sha>`
requires that actual remote `main` source, compares the public raster bytes
against tracked Git blobs and checks anonymous-CORS response headers.
`images:plan` and `images:prune` are separate **local** operations after
verification and the last local build/test that restores images. Pruning
removes only permitted, verified local duplicates, not Git images, private
masters, changed files, protected build outputs or nested Git sources.
The build/test hooks restore missing tracked originals as needed; an optional
local Vite redirect for evicted images is not how Pages ships production images.

The ordinary closeout can update the numbered TODO, issue/Project, technical
book/source register and separate development journal. Local staging receipts,
book/journal render/review work, republishing a reusable skill and context
offload are separate work, not dependencies of a garment appearing online.
None ran as part of writing this document or the earlier image-only batch.

**GitHub Actions does today:** Deploys the artifact and reports workflow/deploy
results. The normal onboarding, reviewed-additions and test-only workflows
do **not** independently read back the live site's exact bytes or admit this
PC's image registry, prune its disk, or update documentation/tracking for me.

**Next / automation decision:** Add a small post-deploy job to verify the
target SHA, changed image routes/hashes/CORS and, if useful, a focused
synthetic UI check. Record the actual first-online timestamp from that
release, not from commit time or an asset-only push. Keep the full image
registry scan and this PC's cleanup out of the critical path. Generate a
machine receipt automatically; keep decisions, honest setbacks and human
acceptance as review notes. Sources:
[`write-release-status.mjs`](../scripts/write-release-status.mjs),
[`published-images.mjs`](../scripts/published-images.mjs),
[`PUBLISHED-IMAGES.md`](PUBLISHED-IMAGES.md).

## Every checked-in GitHub Actions workflow

| Workflow | Trigger and execution | What it can leave behind / what it cannot do |
| --- | --- | --- |
| [**Clothing · Onboard Owned Garments**](../.github/workflows/onboard-garment.yml) | Request-path push or manual selection. Plan → prepare up to four packages at once → validate together → publish and deploy if authorized. Distinct recovery path. | Installs reviewed packages, not new product masters or dedicated editorials. Can dispatch Scoring after a successful install; no deployed changes from rehearsal. |
| [**Check · Test Installed Garments**](../.github/workflows/test-garments.yml) | Agent/manual. Explicit installed IDs and optional trusted immutable SHA. | Qualification reports only, no integration or deploy. |
| [**Shared · Verify Garment Scope**](../.github/workflows/garment-test-job.yml) | Called by Check and Qualify. Verifies ancestry before executing selected source. | Source/tree and distribution hashes; scoped tests; optional built asset. No standalone dispatch. |
| [**Qualify · Validate Reviewed Additions**](../.github/workflows/qualify-reviewed-additions.yml) | Agent/manual. Already-installed IDs, an exact SHA and reviewed packet. | Frozen qualification; optional deploy with `publish=true`. Does not install or author a garment. |
| [**Snapshot · Deploy Fast Snapshot**](../.github/workflows/fast-pages.yml) | Eligible `main` push, manual dispatch, or targeted dispatch from Config or Scoring. | Type-check, fast checks, exact source/config check and minimally tested Pages. No full test gate. |
| [**Website · Qualify Website Release**](../.github/workflows/pages.yml) | Eligible `main` push or manual deployment. Calls Config while independent guards run. One build feeds eight browser shards. | Qualified deploy if guards, build and browser shards pass. Its completion can independently trigger Scoring. |
| [**Config · Sync Owner Records**](../.github/workflows/config-sync.yml) | Owner-profile push, Website reusable call, or manual dispatch. | Verifies sealed bytes without a key. A standalone config-only push or manual `publish=true` dispatches Snapshot. A Website call returns the verified digest, not a second deployment. |
| [**Scoring · Assess Outfit Combinations**](../.github/workflows/fashion-scoring.yml) | Manual, after Website completes on current main, or explicit Clothing dispatch. | Builds validated Copilot assessment data; only the ledger is committed. Snapshot then publishes that new SHA. No owner records or runtime AI. |
| [**Rollback · Restore Historical Site**](../.github/workflows/deploy-qualified.yml) | Disabled on GitHub; published definition retained for emergencies and historical receipts. | A pinned older Henley build, not current main or the package recovery branch. |
| [**Tutorial · Check Guided Tour**](../.github/workflows/tutorial.yml) | Agent/manual only. | Tutorial companions and browser evidence; no deploy and no habitual build off garment pushes. |

The checkout/build jobs install their declared tools and dependencies; those
setup costs may repeat across lanes. `checkout` selects the source,
`setup-node`/`setup-python` and the package managers provide the build tools,
`upload-artifact`/`download-artifact` transfer packages and receipts between
runners, `upload-pages-artifact` packages the static files for Pages and
`deploy-pages` makes that artifact public. Those are mechanics, not approvals.
Original package preparation and
publication artifacts, reviewed-additions evidence and the full Website
browser shard reports specify seven-day retention where configured. The
tutorial artifact specifies fourteen days. An artifact labelled `.local` on
a runner can still be uploaded by a workflow; the folder name is **not**
a privacy guarantee.

### The owner's separate config flow

**You:** Rate/save outfits and tag garments in the browser, export and provide
the local file. **I:** Seal the selected fields locally, commit the encrypted
snapshot and push. For older exports supplied only as price/link corrections,
`seal-spending` matches the current owned IDs, merges those fields only and
ignores missing/uninstalled garments; it does not touch saved outfits or ratings.
**Config:** Verify the sealed snapshot and bind the Pages build to it. **Your
browser:** Use the recovery key in **Tools → Backup & restore** and select
**Apply prices and links** or **Apply full owner profile**. No key, raw export
or private plaintext goes to GitHub or Scoring.

The two supplied older exports contained the same **44 matched price/link
pairs**. Reprocessing them in spending-only mode is a no-op because encrypted
revision 1 already has their exact values. The earlier dates in an export do
not change inventory or remove later garments. See
[Config sync](WEBSITE-AUTOMATION.md#config-sync-durable-owner-data) for the
command and unlock steps.

## Worked example: what happened with the ten smooth oversized tees

- **What I did:** Used the product references to select approximate colors;
  made ten independent product sets from the existing smooth garment-only
  photographic raster, with ivory collar/cuff treatments for the two ringer
  tees. The [image manifest](../public/editorial/garments/solid-oversized-v1/manifest.json)
  contains ten IDs and **30 WebP files**, three per item. I also prepared and
  registered the revised Light Green sweatshirt artwork for its existing ID,
  and added the requested spacing below Collection's sort control.
- **What GitHub Actions did:** Nothing for that push. The authorized
  `[skip ci]` source commit
  [`16a2f8b`](https://github.com/Zanark/Valet-de-chambre/commit/16a2f8bd3b8833e8b4311473797342d1781c175e)
  did not run onboarding, testing or deployment. "Images pushed" meant
  repository bytes, not public product cards. There is no
  `onboarding/requests/...` packet for that image set in the commit.
- **What would happen next, if authorized:** Feed the product images into
  the chosen intake; add those IDs to the live wardrobe; implement and
  enumerate the requested tee-under-shacket compatibility and honest
  preview/trim routes; supply judgments if enabled; qualify and publish via
  the chosen lane. No combinations or scores for these ten are implied by
  the artwork. Even if a later build copies the files to Pages, the images
  don't become wardrobe items merely because the URLs exist.

## Review agenda: what to move first

| Priority | Opportunity | What can run without me | Decision we need to make together |
| --- | --- | --- | --- |
| **1. Product draft on a runner** | The largest manual-to-hosted gap for straightforward colors. | Given a registered smooth master and approved swatches/trim masks: transform the pixels, prepare all editions, generate one contact sheet and hash outputs. A matrix can work on multiple garments before a single join. | What source and color recipes we trust; whether one batch visual approval is sufficient for routine colors; how to hand runners public-safe inputs **without** triggering publication. |
| **2. Canonical recipe planning** | Avoid manual key joins and drift between request tooling and runtime. | Enumerate partner/hem/layer rows, support flags, template paths, counts and missing/extra diffs from one versioned rule source. Produce exact worklists. | Which constructions and layer roles are allowed. Start with a plain smooth tee; treat a ringer and short-sleeve tee under a shacket as separately specified compatibility. |
| **3. Data-only integration** | Stop manually touching product manifests, revisions and repetitive wiring. | Generate inventory entries, asset references, version metadata and review worksheets for a known construction. Apply a focused patch without rewriting historical URLs or private keys. | Define the exception boundary. A genuinely new cut, mask or UI path should ask for an authored adapter, not quietly use something nearby. |
| **4. Approval and artifact reuse** | Remove repeated production without losing the exact bytes reviewed. | Bind a human/agent decision to one draft artifact hash and trusted source; reuse that build/package or fail on a mismatch. Record proof automatically. | What must be reviewed visually, who can authorize public deployment, and which artifact versions are retained. Do not turn a hash into an approval. |
| **5. Qualification and release decoupling** | This is partly implemented already. Fast, full, scoped and publish-only responsibilities still overlap. | Run selected tests once per immutable candidate; publish the chosen artifact; perform a cheap SHA/changed-asset public readback; generate phase timers and a receipt. | Decide which checks block fast publication versus only prevent the **qualified** label, and how to narrow the deploy lock without letting stale or competing sources go live. |
| **6. Keep judgment explicit** | The purpose is fewer mechanical tasks, not guesses disguised as automation. | Produce review sheets, highlight unknowns and deviations, and expose evidence in task summaries. | Ownership, unusual garment facts, new construction/design, aesthetic assessment, personal ratings, copyright/privacy clearance and dedicated image/production authority remain deliberate decisions. |

**Concrete drift to resolve before expanding the preauthored lane.**
[`reviewed-wardrobe-additions.mjs`](../scripts/reviewed-wardrobe-additions.mjs)
still asserts the original canonical product-path shape and reports the
Graphic Tee preview as blocked in its packet descriptor. At the inspected
source the two collared products use revisioned ironed paths, and
[`graphic-tees-preview.ts`](../src/graphic-tees-preview.ts) has real
print-preserving template routes while the current artwork is reached via
the revision map. This is a source-level mismatch, **not** a new failed run.
The packet should derive effective product/preview identity from the same
registry as the application before we rely on it for this revised batch.

**How to measure whether a garment really takes under ten minutes.** Start
the clock at the actual request. Record separate timestamps for input facts
ready, first product draft, review accepted, source ready, push, workflow
queued/started, exact tests complete, Pages deployment and live readback.
Record runner setup, failed attempts and rework. Measure elapsed wall time;
do not add overlapping parallel-job durations. Report `image-ready`,
`installed/source-pushed`, `Pages-deployed` and `live-verified` separately.
For example, the historical deep-black corduroy case took **20m 14s** to
local readiness while its successful automatic gate took only **3m 50s**.
Moving just that gate would not account for the rest. Use one representative
plain garment and one construction exception to compare the old and new
critical paths; nothing in this document establishes a ten-minute result.
See [the measured performance record](GARMENT-ONBOARDING-PERFORMANCE.md).
