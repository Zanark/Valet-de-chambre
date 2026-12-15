# V1 delivery evidence

## Local implementation, 2026-12-15

The original repository contained only a two-line README. The supplied brief
authorized a static wardrobe site and deployment without follow-up questions.
Seven owned pieces were identified: five L long sleeves, washed blue wide-leg
jeans and black cargo trousers. Lower sizing is deferred.

The initial typecheck rejected a saved-look ID check after an outfit-only
type guard. The corrected boundary validates both outfit categories and the
canonical saved-look ID. No broad cast or silently accepted unknown garment
was used to bypass the error.

Strict typecheck and production build passed. Six unit cases and four local
headless Edge browser cases passed at the 23:17 IST milestone. The browser
cases exercised real WebGL startup, all seven selectors, front/back/rotation/
zoom, search, empty search, category filters, locked empty mood intersection,
pairing application, save/reload/remove/export, theme persistence, emulated
390-pixel mobile layout, no third-party requests, corrupt storage, context loss
and reduced motion. Disposable profiles were used.

Actual desktop, mobile, dark and back-view captures are in ignored
`.local/screenshots`. The first visual review found small text and a missing
space in the mobile stylist heading; both were corrected before the second
passing run. Rounded shoulder geometry was added and the final run repeated.

## Publication boundary

The public website is https://zanark.github.io/Valet-de-chambre/.

The first hosted run, 49607811067 for 62789ee2ee806680835b5782df3a0b1e0df72890,
failed before browser checks: ubuntu-latest resolved to Ubuntu 26.04, unsupported
by pinned Playwright 1.57.0. Both jobs were changed to Ubuntu 24.04; this preserves
the intended browser version and check coverage. No failed build was deployed.

Corrected commit `fc7c00972a1a0c1f9dec80e5d92e3f2d48a7c3d1` passed build,
all six unit cases and the original four hosted Chromium browser cases in
[run 49608168962](https://github.com/Zanark/Valet-de-chambre/actions/runs/49608168962).
Pages deployment completed at 2026-12-15T17:55:48Z.

The public HTTPS site then passed all six disposable Edge browser cases,
including two newly added failure cases: WebGL unavailable at startup and
browser storage writes rejected. Both cases also passed locally. The added
canvas mock initially needed an explicit `HTMLCanvasElement` receiver type;
strict typecheck caught and verified that correction.

The public checks exercised the actual 3D canvas, every garment, camera
controls, pairings, browser saves/export, dark theme and mobile viewport.
Actual public desktop, back, mobile and dark captures were produced.
All four deployed CSS/JavaScript chunks matched the local production bytes.
The HTML and favicon matched after UTF-8 decoding, newline normalization and
omitting blank lines: Windows checkout line endings differ from the Linux
build, so byte-for-byte HTML identity is not asserted. The favicon also
matched the committed source blob exactly. No third-party runtime requests
were observed by the public browser check.

To repeat the public behavior qualification without launching a local server:

```powershell
$env:LIVE_URL = 'https://zanark.github.io/Valet-de-chambre/'
npm run test:e2e
```

Only built `dist` is eligible for Pages. Product references in `.local` and
private context, browser state, dependencies and virtual environments are
excluded. Public source uses original illustrations and procedural models.

## Limits

Garment geometry, inferred backs, colors, neutral mannequin and drape are
approximate. There is no physical cloth simulation, personal body scan, size
prediction, account, AI model or remote wardrobe storage. Rule scores are
editorial ordering, not measured fit or style probabilities.

Owner aesthetic acceptance, physical-phone qualification, assistive-technology
certification and personalized fit remain unclaimed.
