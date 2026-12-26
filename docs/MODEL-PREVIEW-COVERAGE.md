# Audit every owned outfit model preview

**Coverage | Audit Model Previews** runs on trusted `main` when the
preview source or media changes, or when its audit implementation changes.
It can also be dispatched on `main` from
Actions. It reads the exact run commit and does not deploy, edit the wardrobe,
call an image service or read private ratings.

The unit of validation is the exact ordered garment set and styling variant.
Both hems count; a combination passes only if every variant passes. The audit
also checks straight and rolled sleeves where both presentations exist, and
includes preview-only layers shown in All outfits. Historical/unowned
references and retired private records are not current owned combinations.
A garment-only board, activity thumbnail or placeholder never counts.

The scanner uses the app's catalogue and its actual preview resolvers. It
accepts the registered editorial, unchanged supplied or fixed worn photo, or
registered photographic template. It checks that current selectable owned
keys occur in the catalogue and that resolved routes match the exact choice.
The raster pass decodes shared files once, checks known revisions and geometry,
and tests masks against their photographic bases. It does not claim visual
approval, exact fit, unpictured back prints or a separate editorial for every
outfit.

The Traditional correction routes nine supplied photos across exact garment
and accessory choices. The media census reports these as `supplied`, not
`editorial`. It checks each registered route, dimensions and image hash.
The Collection product gate separately checks the garment stickers.

The job summary highlights missing keys and reasons. Download the
`model-preview-coverage-<full SHA>` artifact for the complete Markdown list
and JSON containing every exact variant, affected assets and diagnostics. If
there are many gaps, the summary shows at most 200 and tells you how many
remain in the artifact. The last step fails if any variant is missing or the
audit was incomplete. Fix the identified source or media, then rerun against
the corrected commit; retrying unchanged data does not fix coverage.

The startup [baseline run](https://github.com/Zanark/Valet-de-chambre/actions/runs/51983709399)
reported 169 exact missing variants: 168 Eepy choices and the Full Size
Sherwani pair. The repair keeps the same 9,879 variant keys. It transfers
Eepy's exact front print without a rear view and registers a separate
neutral Sherwani base with independent coat and trouser masks.

For an already restored checkout with the locked npm dependencies and Pillow:

```powershell
node --test tests\model-preview-coverage.test.mjs
node scripts\check-model-preview-coverage.mjs scan .local\model-preview-coverage\report
node scripts\check-model-preview-coverage.mjs gate .local\model-preview-coverage\report
```

Use a disposable checkout if image pruning is active. The audit uses bytes in
`public`, not browser caches or remote fallbacks. It deliberately separates
missing previews from the distinct new-editorial rating gate.
