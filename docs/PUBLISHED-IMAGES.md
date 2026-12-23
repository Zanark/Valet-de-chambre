# Pictures without local copies

The Git repository remains the image source of truth. This is checkout/cache
cleanup, not `git rm`, a smaller Git history, or permission to delete private
references. Production still ships every tracked public asset at its existing
URL. Localhost can omit verified raster files and load their exact published
GitHub bytes instead. Internet access is required in that mode.

## What identifies a published image?

`scripts/published-images.json` records1003 raster paths, their byte counts,
SHA256 values, Git blob identities and one full published source commit. The
first admission downloaded every actual Pages image and compared it with the
published Git blob. A commit-pinned `raw.githubusercontent.com` URL recovers
the same bytes without depending on a later update to `main`.

SVG/text resources, fonts and source metadata stay local. The initial attempt
to include an old SVG found differing checkout/deployment line endings; binary
cleanup does not silently normalize that mismatch into an exact-byte pass.

## Localhost and new garments

Vite development checks its public directory; Vite preview checks its actual
build output. A missing registered image receives a302 to its pinned GitHub
URL. Existing local files take precedence, including edits and new garments.
Unknown paths are not redirected. A failed remote image keeps the existing
visible failure treatment, not a substitute or newly generated image.
Registered root-relative public URLs are supported too: development CSS can
retain `/editorial/grain.png` or the blurred cover URL when local inputs are
absent. Requiring only the Pages prefix would turn those real requests into
404s. The same allowlist and local-file precedence apply to both forms;
an unknown root-relative path is not a new remote fallback.

Photographic bases and masks load with `crossOrigin = 'anonymous'` before
setting `src`; displayed editorials use `crossorigin="anonymous"` too.
Both hosts advertise CORS. Without this, an image can appear successfully yet
taint the canvas and prevent masked recolouring/export or editorial palette
sampling. The browser regression redirects an actual editorial, bases and
masks through a second HTTP origin, reads pixels and requires the actual
sampled palette rather than the default.

Before direct Python preparation or copying a local rehearsal, run:

```powershell
npm run images:restore
```

Build, domain-test, browser-test and npm onboarding hooks restore required Git
originals automatically. Existing files are never overwritten. An isolated
rehearsal inside this checkout restores missing registered inputs into its own
public tree from the enclosing repository, without changing the parent index.
Ordinary CI checkouts already contain all images, so restoration is a no-op;
production artifacts retain historical URLs and do not rely on this middleware.

Restoration is temporary, not the desired final thin-checkout state. After the
last local validation, re-prune verified restored copies before closing delivery.
Re-admit newly deployed images first; never remove unpublished or unequal files.
Then require physical absence and inspect the actual response chain. Copy image
address reports the original localhost `src` even when its302 supplies pinned
GitHub bytes; it does not identify which disk supplied the response.

## Admit, review, then remove

After the new source is pushed **and actually deployed**, use its full commit:

```powershell
npm run images:verify -- <published-full-sha>
npm run images:plan
npm run images:prune
```

Verification requires published remote `main`, exact actual-public bytes and
canvas-compatible CORS. It writes the registry only after all images pass.
The plan is private `.local/published-images/plan.json`. Review its exact
candidates and retained changed files before applying. An apply requires
verification no older than24 hours and a fresh pinned-host byte check.

Cleanup removes only byte-identical registered public working files and
matching public/dist mirrors beneath ignored `.local`. It preserves root
`dist`, every `served-dist`, nested Git source trees, the entire protected `style-variant-boundary`,
private/native references, review captures outside those mirrors, symlinks,
unpublished images and differing bytes. It rechecks each file immediately
before removal. Only canonical tracked working-image paths receive local
skip-worktree flags; no image deletion is staged or pushed.

An ignored parent does not make a nested Git checkout disposable. Nested source
trees and their indexes are preserved. Only an untracked
`dist` beneath a checkout whose origin is this exact public repository can
contribute build-cache images; tracked output, another repository and unknown
origins stay untouched. Apply rechecks that output is still untracked.

An ignored timestamped cleanup receipt is written before deletion and updated
even on failure. It records every planned/removed exact path, byte count,
SHA256 and immutable URL. These URLs can recover old disposable mirror copies
if needed; `images:restore` restores the canonical working files. The receipt
does not claim that logical bytes equal physical free-space change on a shared
PC. Git objects, browser caches, private masters and active output remain
separate storage.

## Delivery evidence

Actual public admission:772 images /172403333 bytes, source
`26e548f952359d4200876b60c6f82a5e9d712f5b`. All agree with deployed Pages bytes.
Four routing/safety cases initially expose a Windows path separator, Vite's
port0 default and the distinct preview output directory; corrected cases plus
isolated rehearsal restoration receive explicit regression coverage.
The complete local invocation passes all195 functional cases without skips,
retries or errors. Six focused image guards include nested-checkout custody.
With all772 canonical images actually absent, three existing Edge journeys
pass against each isolated development/preview server: all42 product decodes,
Styles, masked pixel/hem preservation and the automatic board. Canonical
restore verifies all772 hashes and clears skip flags; a separate recovery
build retains the identical compiled application and passes123 domains.

The first actual cleanup removes9885 copies /2183732529 bytes. A restore and
second cleanup remove1544 recreated/test copies /344806666 bytes. Do not add
these receipts and claim that much new space: excluding agent-created build
copies and the recovery round trip leaves **9113 pre-existing copies /
2011329196 file bytes** removed, about2.0GB (1.87GiB). All654 protected
image/entry hashes and17 nested public-source index digests remain unchanged.
The two owned test servers are stopped; the protected5173 process is not.
Exact Website50958959665 successfully builds/tests/deploys8bff293. The actual
public entry and JS/CSS match the qualified candidate. The later nested-source
cleanup safeguard and its sixth regression are qualified locally; their source
publication/hosted outcome is recorded separately in workstream94.

A subsequent consumer trace finds that the displayed editorial also feeds
`photoColors`, independently of the template loader. An isolated production
fixture reproduces the actual `getImageData` SecurityError before the
shared photograph helper receives anonymous CORS. Earlier navigation
timeouts do not prove canvas taint; later development-only attempts stall
on pending static images/fonts, before the sampling assertion. The corrected
production fixture passes editorial pixels, actual palette selection and
template export, and all seven affected functional browser cases pass.
Build,123 domains and six image guards also pass. Website50964281252 for
093d35e is deliberately cancelled as superseded, not reported successful.
The corrected application still requires its exact hosted/public release.

The corrected complete local invocation subsequently stops after89 passes
on comparison image decoding;105 later cases are skipped. The isolated
case reproduces it. Direct browser observation finds offscreen lazy images
that have not made a request, not failed HTTP bodies. Scroll the actual
images into view before awaiting decode, preserving all viewport/theme/
bounds assertions and the original timeout. All five comparison cases pass.
Website50969139928 is cancelled as superseded before publishing this test
correction; its successful build and guards are not a completed release.

The next complete local diagnostic executes all195 cases:194 pass and the
Tools image-decode assertion times out, with no skipped cases. Exact hosted
Website50971484360 fails at the same assertion after168 passes/26 unrun.
An isolated pass does not erase those failures. The existing screen helper
now brings each required automatic-board/card image into view before decode.
All fourteen coupled editorial/mask/comparison/Tools cases pass without
retries, skipped cases or a larger timeout. Compiled application bytes are
unchanged; the replacement exact hosted/public release is still pending.

Final local qualification catches and corrects that root-relative CSS gap.
Build,123 domains and six image guards pass; guards now exercise both URL
forms and retain unknown-path rejection. The Collection journey uses
DOM/font readiness and its existing explicit42-product/style image checks;
earlier development load/navigation timeouts remain failed attempts, not
proof that the images were readable. All three real journeys now pass on
each image-free mode. Separate checks read the actual editorial pixels,
require the sampled palette, observe nine remote redirects and zero failed
images per mode, and verify both root-relative CSS assets.

The last restore/build/re-evict receipt is
`cleanup-1797916048056.json`:1544 recreated/test files, not additional
pre-existing savings. All772 canonical images are absent with checkout-only
skip flags; no image deletion is staged. The net remains9113 pre-existing
copies /2011329196 file bytes. All654 protected hashes, the protected HTTP
entry and17 nested public-file-list/skip-flag digests match their baselines.
Owned test servers are stopped. Website50976573037 is cancelled as
superseded; exact final hosted/public qualification remains pending.

That final boundary closes with source
`122e8026ecd138bdffc4c9fd88d89b691ed794b6` and successful
[Website50979160386](https://github.com/Zanark/Valet-de-chambre/actions/runs/50979160386).
The native log records six image guards,123 domains and all195 functional
browser cases passing together in30.5 minutes; deployment completes22 December
11:20:17IST. The four explicitly local optical audits remain separate, not
silently passed. Actual public HTML, JavaScript and CSS match the final
candidate bytes. Three independent public Collection/Styles/mask/hem/board
journeys then pass with no skips, flakes or errors.

No public asset has changed in Git since the original772-body admission.
Final custody verification at11:22:21IST still finds772 absent canonical
rasters and772 checkout-only skip flags,654 unchanged protected hashes and
HTTP entry, and17 unchanged nested public-file-list/skip-flag digests.
Only the protected5173/PID4144 remains listening. The net pre-existing
removal stays9113 copies /2011329196 file bytes. The delivered arrangement
retains Git originals and local onboarding; remote-backed localhost needs
internet. This is verified delivery, not owner appearance approval or a
renewed frozen book/journal edition.

Workstream94 is complete; scoped remote readback verifies its issue93 Closed
and Project22 item Done. Completion documentation does not trigger a new
application deployment.

## 23 December: restored copies are not permanent

The owner's charcoal image still returns local200 because all772 formerly
pruned rasters have physically returned through the build/test hooks. This is
a missed post-validation cleanup, not merely a confusing copied URL. Refresh
admission against actual published856f3fb:1003 images/251646835bytes agree with
Pages and Git. A non-Git verification copy and an older rehearsal with a stale
index fail before a fresh exact-source clone qualifies the expanded registry.
That clone builds the same deployed JS/CSS and passes163 domains, six image
guards and the explicit cross-origin browser regression.

The final guarded receipt removes30657 copies/7623709438bytes. One thousand
and three of those are validation-created build copies, not pre-existing
savings: the net original removal is29654 copies/**7372062603file bytes**,
about7.37GB or6.87GiB. Separately pruning the validation clone's recreated
public inputs does not increase that number. This is file-byte accounting,
not measured physical free-space change.

Before/after hash equality preserves948 rootdist files,743 protected served-dist
files,23 nested indexes/14570 public files,185 changed copies and root index
entries. All1003 registered canonical rasters are physically absent with1003
checkout-only skip flags. Every registered route on actual5180 returns the
exact immutable GitHub302; the existing listener remains PID176048. Two fresh
desktop/phone contexts decode charcoal, read editorial pixels and export a
ready masked canvas without visible image/template failures. The DOM source
remains localhost; its actual successful responses come from GitHub. No explicit
owner-browser/server restart or rootdist replacement is performed. Publishing
and qualifying the refreshed registry is a separate remaining boundary.

That boundary closes withca7f087 and
[Website51234832342](https://github.com/Zanark/Valet-de-chambre/actions/runs/51234832342).
The first attempt passes build/seven shards but times out in the existing
charcoal personal-ratings case:265 passed, one failed, nine unrun; no deployment.
The exact original-deadline case passes locally in21.7s. Rerun only the failed
native job on unchanged source, assertions and deadline: its34 cases pass,
then deployment succeeds03:40:13Z. The final selected eight reports cover all275
exact identities without skips or automatic test retries. This is a successful
job rerun, not an uninterrupted first-attempt pass or an explained timeout.

Actual public bundles match the isolated candidate and prior delivered release.
All95 source-bound public assets agree,90 byte-exact/five JSON newline-only.
At09:13IST all1003 canonical images remain absent/skip-flagged with no tracked
deletion. The reported charcoal's final pinned GitHub response is200,
144774bytes and its original exact SHA256. The5180 listener remains PID176048.
No application/test/public-tree change was needed; retain the final re-prune
rule for the next legitimate restoration cycle.
