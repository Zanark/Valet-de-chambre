# Request-boundaries engineering-book candidate

This is a **blocked production candidate**, not a newly approved reading edition.
The prior reviewed editions remain unchanged.

- PDF: `C:\devdesk\homedesk\Valet-de-chambre\.local\book-editions\v7-request-boundaries-2\wardrobe-engineering.pdf`
- Offline reader: `C:\devdesk\homedesk\Valet-de-chambre\.local\book-editions\v7-request-boundaries-2\index.html`
- Manifest: `C:\devdesk\homedesk\Valet-de-chambre\.local\book-editions\v7-request-boundaries-2\manifest.json`
- PDF SHA256: `350fdbaf4bf13037f84bc12415bbc09b15fa8565c71609898f21ffb7b613085a`

The candidate has206 pages,192 bookmarks and40 hash-verified frozen source
snapshots. Its narrative stops at S214/the05:29 recording checkpoint, before
the later brown deployment and independent public readback. A first candidate
is preserved separately. The second corrects an explicitly historical final
supplement and cover branding; its other204 pages are pixel-identical.

Native checks retain1889 HTML text blocks, zero missing blocks and zero
out-of-page words;154 internal annotations have valid destinations. Disposable
offline Edge loads all eight embedded image assets, checks128 targets and
follows contents/chapter5/answer/question without HTTP requests or page errors.
`native-source-page-map.json` records actual chapter-heading page matches;
`production-identity.json` and `production-tools` freeze captured adapters,
dependencies and font identities. These are byte and navigation checks, not
proof that every intended diagram was rendered.

All three actual contact sheets were inspected. Native pages actually read:
**1,2,4,5,6,19,29,30,36,110,131,138,143,155,156,206**.
Unchanged native pages from the first candidate are reused only where the
pixel comparison establishes identity. Unlisted pages have overview-only
inspection, not fresh whole-book proofreading.

The additional native inspection finds a real production failure: page131
prints Mermaid source instead of its diagram. The offline HTML contains
**37 unrendered Mermaid blocks**. Text-survival and bounds checks pass because
the wrong presentation still contains readable source text. The existing
eight-image check never counted these intended diagrams. Therefore the
candidate is **not production-qualified**. Render those blocks locally into a
distinct new candidate, then recheck pagination, diagram legibility and
exact-byte review; do not overwrite or silently relabel either existing PDF.

Forty source-file links are not portable self-contained source downloads;
explicit external references need internet when selected. No PDF/UA,
screen-reader conformance, human acceptance or remote PDF publication is claimed.
