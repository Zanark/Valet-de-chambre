# Website release gates and local visual audits

The owner's22 December priority correction supersedes the older requirement
that a native wallpaper capture must block every ordinary website update.
Run50894212677/job157097938395 captured305 dark/285 light frames but no
adjacent pairs within100ms. That optical evidence remains failed/insufficient;
it was not a compilation failure and is not relabelled as a pass.

Website updates still runs runner guards, the production build, domain tests
and every browser case **except** those explicitly tagged
`@local-visual-audit`. Currently that tag selects exactly four cases:

- Painted wallpaper continuity in dark.
- Painted wallpaper continuity in light.
- Uniform transparent material without extra opaque card/control frames.
- Clear garment corners revealing the wallpaper without changing cloth or labels.

The material audits cover cosmetic styling. Keyboard access, readable
contrast, layouts, image/mask integrity, reduced motion/transparency, visible
storage failures, ratings and exports stay release-blocking. Do not tag an
essential workflow just to obtain a green release. The deployment's exact-main
guard and publication permissions are unchanged.

The five previously excluded desktop sweatshirt journeys are release-blocking
again. They use the exact carpenter assessment when one is authored for that
ordered look.

Run the retained local audit with `npm run test:visual`. Its original strict
native timestamps, raster dimensions, sample count and12-unit pixel limit are
unchanged. Default `npm run test:e2e` still runs everything; the workflow alone
uses `--grep-invert '@local-visual-audit'`.

Add clothing has its own scoped local/hosted qualification and direct Pages
deployment. Both workflows share `wardrobe-pages`, so they are logically
separate but publication/deployment is serialized. A triggered run does not
establish a successful deployment or public-site verification.
