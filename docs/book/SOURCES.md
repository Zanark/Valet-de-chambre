# Source and claim register

Reviewed scope: first-party V1, 2026-12-15. The edition manifest records exact
source hashes; this register explains what those bytes support and do not support.

| ID | Source | Supports | Limit |
|---|---|---|---|
| S01 | `src/wardrobe.ts`: wardrobe, recommendations, validOutfit | Seven records, category invariant, finite pair generation and authored rules | No scientific color or fit accuracy |
| S02 | `src/main.ts`: wear, renderRecommendation, persist, showFallback | UI transitions, explicit empty result and visible failures | A DOM update is not a physical fit check |
| S03 | `src/studio.ts`: clothSurface, createFigure, setOutfit | Ring meshes, named bone hierarchy, garment/material ownership | Rigid bone parenting, not weighted skin or cloth simulation |
| S04 | `src/storage.ts`: loadPreferences, savePreferences | Validated browser-local preferences and surfaced errors | No cross-tab reconciliation or cross-device sync |
| S05 | `tests/wardrobe.test.ts` | Inventory, all ten pairs, filters and storage failure cases | Bounded unit evidence |
| S06 | `tests/browser/studio.spec.ts` | Actual browser selection, canvas startup, persistence, mobile and failure UI | Emulated mobile viewport, not a physical phone fleet |
| S07 | `.github/workflows/pages.yml`, `vite.config.ts` | Public base path, predeploy checks, dist-only publication | Actual run status must be read independently |
| S08 | `TODO/01_WARDROBE_STUDIO.todo` through `03_DEPLOYMENT.todo`, `docs/DELIVERY.md` | Recorded milestone evidence and remaining limits | Human acceptance stays distinct |

The initial garment scope comes from the owner's actual brief and seven supplied
images. Reference image files and raw chat are deliberately omitted from the
public corpus; public facts are the garment descriptions and explicit V1 limits.
No private cross-project architecture or social content is a source.

## Glossary

**Mesh:** vertices and triangles forming a surface.

**Material:** parameters describing surface response to light.

**Bone:** a transform node in an articulated hierarchy.

**Local frame:** coordinates relative to a parent transform.

**Cartesian product:** every member of one set paired with every member of another.

**WebGL:** the browser graphics API used by this renderer.

**Fit simulation:** physical/body-aware prediction, not implemented here.

**Static deployment:** serving built files without an application backend.
