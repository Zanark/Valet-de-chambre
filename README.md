# Valet de chambre

### Your everyday, *well dressed.*

A personal wardrobe assistant built around the clothes you already own.
Explore seven pieces, discover ten pairings, and try them on a rotatable
3D mannequin.

**[Open the wardrobe](https://zanark.github.io/Valet-de-chambre/)** ·
[Engineering book](docs/book/README.md) · [Development diary](docs/journal/README.md) ·
[Delivery evidence](docs/DELIVERY.md)

![The wardrobe studio with a sand long sleeve and black cargo trousers](docs/assets/studio-desktop.png)

*The actual V1 studio: the owned collection on the left, original 3D garment
geometry in the center, and explained pairings on the right. Local Edge capture,
15 December 2026; this is a stylized preview, not a personal body scan.*

## A small collection, thoughtfully paired

Five long-sleeve crew-neck tops—charcoal, white, sand, lilac and brick red—plus
washed blue wide-leg jeans and black cargo trousers. The tops are L; lower
sizes are unknown. Sizing and fit prediction are deliberately deferred.

- Select garments and see the mannequin change; drag or use keyboard-friendly
  buttons to rotate, inspect the back, zoom or reset.
- Explore explained color/silhouette pairings, choose a mood, or keep your top.
- Save favorite outfits in this browser and export a JSON backup.
- Use the responsive light/dark studio with reduced-motion support and a
  usable illustrated fallback when 3D is unavailable.

**Real 3D, honest limits.** Sleeves, collars, trouser legs and cargo pockets are
meshes, not image overlays. Shape, fabric, back views, colors and mannequin
proportions are approximations. This is not a scan, a likeness, cloth physics
or an accurate fit simulation. Recommendations use authored rules, not an
AI service. No account, analytics, photo upload or runtime backend.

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
pairing rules and geometry when needed. Supply new garment references to the
development partner; V1 does not pretend a static page can update its own
repository or infer a true 3D garment from one photo. Marketplace reference
photos remain private local inputs; public previews are original.

Saved state is browser/profile-local and not synchronized across devices or
tabs. Clearing website data removes it; export before clearing. V1 exports
backups but does not yet import them.

See [contributor rules](AGENTS.md), [tracking adoption](docs/TRACKING.md) and
the numbered [workstream index](TODO/00_INDEX.todo).
