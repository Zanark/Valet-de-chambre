# Pictures without local copies

The Git repository remains the image source of truth. This is checkout/cache
cleanup, not `git rm`, a smaller Git history, or permission to delete private
references. Production still ships every tracked public asset at its existing
URL. Localhost can omit verified raster files and load their exact published
GitHub bytes instead. Internet access is required in that mode.

## What identifies a published image?

`scripts/published-images.json` records772 raster paths, their byte counts,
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

Photographic bases and masks load with `crossOrigin = 'anonymous'` before
setting `src`. Both hosts advertise CORS. Without this, an image can appear
successfully yet taint the canvas and prevent masked recolouring/export.
The browser regression uses an actual second HTTP origin to catch that case.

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
`dist`, every `served-dist`, the entire protected `style-variant-boundary`,
private/native references, review captures outside those mirrors, symlinks,
unpublished images and differing bytes. It rechecks each file immediately
before removal. Only canonical tracked working-image paths receive local
skip-worktree flags; no image deletion is staged or pushed.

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
Cleanup, complete browser qualification and source/public delivery are recorded
in workstream94 as they actually complete, not inferred from admission.
