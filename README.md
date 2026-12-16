# Valet de chambre

### A new point of view on what you own.

A personal wardrobe assistant built around the clothes you already own.
Open a photographic fashion-magazine cover, explore seven pieces and discover
ten explained pairings in one non-scrolling viewport. The former 3D presentation is parked.

**Your tools** adds six browser-local workspaces: a garment-photo board,
actual-wear diary, daily assistant/calendar, inspiration matcher, travel capsule
and buy-or-skip comparison. No additional paid service or remote AI is used.

**[Open the wardrobe](https://zanark.github.io/Valet-de-chambre/)** ·
[Engineering book](docs/book/README.md) · [Development diary](docs/journal/README.md) ·
[Magazine edition evidence](docs/MAGAZINE-EDITION.md)

![The photographic magazine cover with the VALET masthead and an original generated adult model](docs/assets/magazine-cover.jpg)

*Issue 02, captured in disposable local Edge on 16 December 2026. A literal
magazine-cover entrance leads into the collection. The model and clothing are
AI-generated illustrations, not photographs of the owner or actual garments.*

## A small collection, thoughtfully paired

Five long-sleeve crew-neck tops—charcoal, white, sand, lilac and brick red—plus
washed blue wide-leg jeans and black cargo trousers. The tops are L; lower
sizes are unknown. Sizing and fit prediction are deliberately deferred.

- Select photographic-style garment cards and compare the selected top/bottom
  in the central photographic palette study, with its name over the model.
- Explore explained color/silhouette pairings, choose a mood, or keep your top.
- Save favorite outfits in this browser and export a JSON backup.
- Use responsive light/dark editorial layouts, keyboard navigation and reduced
  motion; visible image errors never disable outfit selection.
- Switch panels on smaller screens and use Previous/Next or the Screen picker
  for longer collections and forms. There are no nested scrolling panels.

**Realistic imagery, honest limits.** Three art-directed human stories, including
a separately composed mobile cover, establish the magazine's style.
The cover stays fixed; ten locally recoloured derivatives change the central
preview to the selected palette. These are fictional editorials, not exact
garment reconstruction or personal try-on. Product images approximate colors
and silhouettes, not exact garment details or fit. Recommendations use authored
rules. No account, analytics, remote photo upload, remote fonts or runtime AI/backend.
Your optional actual photographs are processed and stored locally, not turned
into fabricated personal try-on pictures. See [the practical edition guide](docs/PRACTICAL-EDITION.md).

![The lilac-and-denim editorial beside the magazine's wardrobe philosophy](docs/assets/magazine-editorial.jpg)

*Historical Issue 02 interior spread, before the single-view redesign.
The current app puts the selected palette in the center instead of stacking
editorial sections below it.*

The owner selected **Vogue as the UI reference**: high-contrast Didone
headlines, upright/italic contrasts, a centered issue masthead, thin rules,
overlapping editorial panels and typography over full-width photography.
Bodoni Moda is self-hosted under the included SIL Open Font License; this is
an independent design, not Vogue's branding or its proprietary type.

![White fashion typography over a dark studio photograph with an angular model pose](docs/assets/magazine-expression.jpg)

*Historical expression story and source for the cargo-trouser palette studies.
All four original human compositions were generated together before integration;
the ten newer colour studies use local raster processing, not new AI calls.*

The original black-and-ivory tuxedo-and-bow-tie favicon reflects the wardrobe
valet identity. See [the single-view source receipt](docs/SINGLE-VIEW-EDITION.md).

## Run and maintain

Use Node 22.12+ and npm. Browser tests use installed Microsoft Edge on Windows;
CI installs its pinned Playwright Chromium.

```powershell
npm ci
npm run dev
npm run build
npm test
npm run test:e2e
```

Open the address printed by Vite with `/Valet-de-chambre/` appended. Build output
is `dist`; GitHub Pages publishes only that directory after checks pass.

New inventory is a reviewed source change in `src/wardrobe.ts`, with matching
pairing rules and reviewed raster studies when needed. Supply new garment
references to the development partner; the static page cannot update its own
repository. Marketplace references remain private. Generated image provenance
is recorded in [the asset manifest](public/editorial/PROVENANCE.json).

Saved state is browser/profile-local, not synchronized across devices.
Legacy Saved outfits export separately. The six new tools have a photo-inclusive
private backup and explicitly confirmed restore, with stale-tab overwrite
protection. Clearing website data can remove both stores; keep private backups
outside the repository before clearing.

See [contributor rules](AGENTS.md), [tracking adoption](docs/TRACKING.md) and
the numbered [workstream index](TODO/00_INDEX.todo).
