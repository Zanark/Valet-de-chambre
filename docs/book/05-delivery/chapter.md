<a id="ch05"></a>
# 5. From a checkout to a public fitting room

**Question:** How do we know the visitor received the website we tested?

This release chapter connects build output, hosting and evidence. You should be
able to release a small inventory change without publishing private references
or mistaking a green local build for a public website.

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
