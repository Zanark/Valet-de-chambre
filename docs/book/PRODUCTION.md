# Edition production

For an ordinary full checkout, run `npm run docs` after building the application
and reviewing canonical chapters. For the intentionally thin current checkout,
avoid root npm hooks: they restore registered application rasters. Run the
renderer directly for documentation-only work:

```powershell
$env:BOOK_PRIVATE='1'
$env:BOOK_EDITION='v4-publication-candidate'
node scripts\build-book.mjs
```

`BOOK_PRIVATE=1` selects ignored `.local\book-editions\<edition>`; otherwise the
historical `docs\book\editions\<edition>` route is unchanged. Choose a new edition
name for every attempt. Neither route restores or prunes application images.
The local Node pipeline uses pinned `marked` and Playwright with installed Edge.
It reads only the seven ordered chapters, source register, three original SVG
diagrams and explicitly allowlisted JPEG magazine/butler screenshots. The
existing `butler-cover.jpg` is the chapter1 historical entrance figure, not
permission to embed arbitrary local files. It embeds figures into an offline HTML reader and prints a PDF with
bookmarks, internal links, folios and serif prose.

The complete allowlist also names chapter6's `paired-editorials.svg` and the
two already-used editorial WebPs. Missing allowlisted public WebPs are read
from exact HEAD Git objects into memory; the manifest records their Git origin
and SHA-256. No network download, canonical-file restoration or image generation
is involved. Any other figure path fails. Duplicate learning/navigation IDs
also fail, even if a link would otherwise find the first matching element.

The output directory must not already exist. Set `BOOK_EDITION` deliberately
for a subsequent edition; never overwrite a reviewed one. Generated HTML, PDF
and a manifest retain their own source cutoff, hashes, browser identity and
source-file mapping. They do not prove semantic or visual review.

Use the isolated local journal venv's PyMuPDF for native text/geometry/link
checks and actual raster pages. Record the precise inspected pages and artifact
hash in a separate review receipt. Open the HTML with offline mode and test
navigation independently. No cloud renderer, borrowed dependencies, remote
font request or proprietary font redistribution is part of this pipeline.

This is a compact seven-chapter introductory book, not an exhaustive source atlas.
Sources are public-safe authored prose, original diagrams and a reviewed screenshot; private references and
context stores are excluded. The renderer does not claim PDF/UA conformance.
