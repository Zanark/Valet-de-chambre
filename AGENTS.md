# Contributor contract

This is a static TypeScript/Vite/Three.js application. Keep browser runtime code
under `src`, tests under `tests`, public-safe static assets under `public`.
No server, account, analytics, credentials, or remote AI is part of V1.
Build-time Fashion Scoring may send only public garment facts and exact styling
to Copilot in Actions. No model requests occur in the website. The owner may
publish matched garment prices and public product links as site defaults.
Never commit raw browser exports, private ratings, saved looks or photos.

The ongoing product inputs are owned garments and personal outfit ratings.
Tools must derive useful output from those inputs without wear logging,
laundry updates, weather answers or trip/inspiration/purchase questionnaires.
A generated rotation is a suggestion, never proof of actual wear. Preserve
legacy private records and photo overrides without requiring their upkeep;
backup/recovery is optional maintenance, not a daily workflow.

The inventory source is `src/wardrobe.ts`. Add only explicitly owned garments;
reference-model accessories are not inventory. Garment colors and geometry are
approximations. Never call this a body scan, accurate sizing, cloth simulation,
or personal likeness. Five supplied tops are L; lower sizes remain unknown.

Owned garment Collection, selected-piece and private-tool cards use realistic
garment-only raster product imagery, without people. Never use SVG, cartoon or
icon clothing drawings as their default or fallback. Generated product images
are approximations, not photographs of the actual owned garments. Preserve local
photo overrides and report failed images visibly. Outfit editorials retain their
fictional adult Indian male models; garment-only does not mean vector art.
New and replacement Collection product thumbnails must show the well-pressed
garment only, on true transparency with a smooth white sticker edge. The
owner's original-wrinkles exception is limited to the exact Aqua-Mint sticker
identified in `docs/COLLECTION-PRODUCT-QUALITY.md`; all other checks apply. Preserve
weave, purposeful drape, pleats and seams. Review the actual final raster at
native and card scale on both light and dark, then bind sign-off to its exact
path and hash. Pixel checks cannot establish pressing or an owner approval.
See `docs/COLLECTION-PRODUCT-QUALITY.md`; old fixed editions are not a precedent
for bypassing review on a new thumbnail.
Normal Collection gallery cards show only the garment image and name.
Construction, fabric and size descriptions belong in Tools Inventory, not
gallery paragraphs, numbered labels or text badges. Preserve accessible
selection state, description-based search and visible image failures.
Athletic, Footwear and Others are owned, inventory-only tabs after Accessories.
They never appear in All pieces, outfit selection, boards, model previews,
ratings, Fashion Scoring or recommendations. Identical owned copies share one garment ID and card. Show
the owner's total as a top-right badge only for quantities greater than one;
this is the sole quantity exception to image-and-name cards. Spending prices
are per item, and totals include all copies. Wide inventory-only galleries
use six cards per row; narrower screens remain responsive. Number of pieces
sorts by the owned quantity, not outfit coverage or price. Each owned pair
of arm sleeves, knee sleeves, fitness gloves, socks or footwear counts as one unit.
Footwear prices are per pair. A reference model's shoes do not establish ownership.
Do not assign another design's picture to a claimed pair.

Sweatpants are selectable Bottoms, not an inventory-only tab or a Styles
preset. Combine one pair with one owned graphic tee (untucked) or one
eligible oversized half-sleeve tee (both hems). No layers or accessories.
Use exact product boards and clearly disclose missing construction-matched
worn imagery. Do not substitute denim, cargo or pintuck trouser previews.

Styles overview cards stay concise and consistent: name, short description
and View variants. Keep construction/support/approximation explanations in
the expanded options or relevant detail view, not long overview paragraphs.
Within each style use one Bottom picker across compatible trouser types.
Use Top for a single piece and Inner / Outer for layers, with any hem or
sleeve options in Styling details. Browsing must not apply an outfit.
The blue/ivory and olive/black checked shackets are owner-confirmed oversized,
open-only outers over tucked full-sleeve inners. Both have straight and rolled
outer-sleeve previews, with inner sleeves down; reuse the corduroy construction
at the owner's request and disclose retained weave/pocket geometry. Sleeve
presentation shares the original ordered outfit/rating identity. Withdraw
the rejected studio previews and closed looks from active choices, but retain
historical private keys, ratings, boards and recovery/export metadata.
The Mandarin table-tennis activity thumbnail uses the olive-green Mandarin
full-button shirt with light buttons and black cargo jeans, at the owner's
explicit correction. Its construction matches the brown Mandarin shirt,
not the earlier short-placket popover; use the latest supplied dark-green
reference rather than the superseded brighter olive correction.
It is thumbnail-only; never substitute
it for outfit previews, product photographs or exact-combination artwork.

The complete All outfits catalogue assembles photographic garment boards from
the existing owned-product raster assets; do not generate or store a new raster
for every combination. Keep all scoped recipes, exact pieces and layer order
visible, preserve private photo overrides, and label boards as arrangements,
not worn-fit or tucked-hem photographs. Existing on-person editorials are a
separate presentation, not replaced, multiplied or counted by board coverage.

The drawn mannequin interpretation is rejected. Quick-look templates reuse
realistic fictional-model photographs with garment-only masked recolouring.
Each style has its own base; standalone tucked/untucked looks use separate
photographs. Reused style poses are intentional previews, not newly generated
dedicated outfit editorials. Preserve photographic shading and all unmasked
pixels; base fabric/geometry remain approximate, not exact fit or likeness.
All outfits grid cards show only garment boards and names. Model previews
appear after opening the card, enlarged to match the garment-board frame.
Never replace individual garment photographs with drawings or model templates.
Use the exact existing AI editorial instead wherever it is available, even
below the prospective rating threshold. Templates fill unpictured quick-look
gaps only; report failed editorials visibly, without a silent template fallback.

Naruto and Kakashi each have an explicit owner-directed exception: their own
unchanged photograph for the owned black cargo jeans and black cargo joggers. Keep their real selection,
rating, board and export identities separate, but do not recolour or generate
image variants. Disclose retained photographed jogger geometry for denim.

Ben10 Alien Force has a separate, later explicit owner-directed exception:
ONLY Black Cargo Jeans (`black-cargos`) and Dark Blue Cargo Jeans
(`indigo-cargo-jeans`, currently named Dark indigo cargo jeans) use one
unchanged owner-authorized fixed photograph. Keep their real selection,
rating, garment-board and export keys separate; do not recolour or generate
bottom-colour variants. Disclose retained photographed black denim for the
dark-blue choice. The closed standalone jacket has no inner or extra hem
variants. Its Omnitrix and green translucent skeletal Big Chill projection
are display props, not owned inventory. This item-specific exception does
not repeal the generic durably saved3/5 personal-rating plus separate
production-authority gate for other new outfit editorials below.

New AI outfit editorials require this exact ordered combination's readable,
durably saved personal rating of3/5 or higher and separate production
authority. Unrated, low-rated, unavailable and visit-only ratings are
ineligible. Metadata/template coverage remains complete without those
images; preserve existing editorials and export requests. The browser never
generates automatically. This gate does not apply to garment-only product
references. See `docs/OUTFIT-COLOUR-TEMPLATES.md`.

Every distinct pictured outfit needs a visibly different pose from all other
outfits. Head-angle changes, recolouring and mirroring do not establish a new
pose. Pose-uniqueness verification is PAUSED at the owner's explicit direction.
Do not reopen the full pose contact sheet, build a pose registry, or run visual
or numerical uniqueness checks until the owner explicitly re-enables them.
Distinctive poses remain an art direction, not a currently enforced review gate.
Continue checking the new image's clothing, anatomy, framing and visible shoes;
do not claim its pose has been verified unique.
Future dedicated editorials use extravagant, surprising model poses, including
funny and wildly theatrical options. Keep clothing readable, anatomy plausible,
and faces and complete shoes visible. Reused style templates remain previews;
this direction neither authorizes unrated production nor requires replacing
existing editorials.
The clean photograph and cover of the same outfit may share its pose; showing
that same outfit elsewhere in the UI is not a second outfit.

Image mastheads must spell **VALET de CHAMBRE** exactly. The later explicit
correction supersedes the older CHAMBERE artwork brief. Render lettering
deterministically rather than trusting generated text; keep clean editorials
and garment-only photographs free of unnecessary mastheads.
Preserve the established full-bleed luxury cover identity: oversized warm-ivory
high-contrast serif masthead, small italic de and overlaid serif outfit headline.
Do not introduce a cream mat, inset photograph, generic sans-serif caption or
category footer. Qualify the composition against the owner's reference, not
only spelling, bounds and hashes; keep faces and complete shoes visible.
New outfit replacements use standalone native photographic masters, not small
panels cut from multi-outfit generation sheets or enlarged thumbnail exports.
Keep their high-resolution clean/cover routing and export hashes consistent;
do not overwrite historical URLs or claim that upscaling restores fabric detail.

Maintain keyboard controls, responsive layouts, reduced motion, visible storage
failures, and a usable 2D fallback. Render on demand when idle; dispose replaced
geometries. Do not silently hide failures behind success messages.

Run `npm run build`, `npm test`, `npm run test:e2e` for affected application changes.
Browser tests use installed Edge locally and Chromium in CI. Use disposable
browser contexts; do not drive or restart the user's browser.

Published raster images may be absent from this PC's working files. Their
verified registry is `scripts/published-images.json`; Vite development and
preview redirect missing registered images to immutable public GitHub URLs.
Existing local images, including unpublished garments, take precedence.
Keep anonymous CORS for photographic canvas bases/masks and displayed
editorial palette sampling. Preserve registered root-relative CSS image
routes as well as the Pages-prefixed routes.
Run `npm run images:restore` before direct Python/onboarding commands or
copying a local rehearsal. Build/test/npm onboarding hooks restore required
Git originals automatically; isolated rehearsals restore into their own tree.
After the last local validation, re-prune verified restored copies before
closing delivery. Confirm actual file absence and the remote response chain;
a copied localhost image URL alone does not establish where its bytes live.
After actual deployment, run `npm run images:verify -- <published-full-sha>`,
review `npm run images:plan`, then use `npm run images:prune`. Never `git rm`
these images: checkout-only skip-worktree flags keep GitHub/deployment assets
intact. Preserve private/unpublished sources, changed bytes, root `dist` and
protected/served-dist output and nested Git sources/indexes. Only untracked
dist output in an exact-origin Valet rehearsal can supply disposable build
copies; other/unknown repositories stay untouched. Remote-backed localhost needs internet; failures
remain visible. Git history/objects and browser caches are separate storage.

Keep the numbered `TODO` workstreams, technical book in `docs/book`, and separate
newest-first development journal in `docs/journal` current. Their render outputs
and review receipts are distinct from source and human acceptance. Private
product references, captures, virtual environments and staging stay in ignored
`.local`. Never deploy that directory or any context store.

Repository publication is to Zanark/Valet-de-chambre, Pages path
`/Valet-de-chambre/`. Use the development manual's credential runner as Zanark;
never alter shared global credentials or Git identity. Only commit intended
reviewed changes, with required session trailers. Snapshot is trigger-only:
push the eligible commit or dispatch when needed, without waiting for or
checking Snapshot run status. Report the trigger, not unverified completion.
