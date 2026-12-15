# Contributor contract

This is a static TypeScript/Vite/Three.js application. Keep browser runtime code
under `src`, tests under `tests`, public-safe static assets under `public`.
No server, account, analytics, credentials, or remote AI is part of V1.

The inventory source is `src/wardrobe.ts`. Add only explicitly owned garments;
reference-model accessories are not inventory. Garment colors and geometry are
approximations. Never call this a body scan, accurate sizing, cloth simulation,
or personal likeness. Five supplied tops are L; lower sizes remain unknown.

Maintain keyboard controls, responsive layouts, reduced motion, visible storage
failures, and a usable 2D fallback. Render on demand when idle; dispose replaced
geometries. Do not silently hide failures behind success messages.

Run `npm run build`, `npm test`, `npm run test:e2e` for affected application changes.
Browser tests use installed Edge locally and Chromium in CI. Use disposable
browser contexts; do not drive or restart the user's browser.

Keep the numbered `TODO` workstreams, technical book in `docs/book`, and separate
newest-first development journal in `docs/journal` current. Their render outputs
and review receipts are distinct from source and human acceptance. Private
product references, captures, virtual environments and staging stay in ignored
`.local`. Never deploy that directory or any context store.

Repository publication is to Zanark/Valet-de-chambre, Pages path
`/Valet-de-chambre/`. Use the development manual's credential runner as Zanark;
never alter shared global credentials or Git identity. Only commit intended
reviewed changes, with required session trailers.
