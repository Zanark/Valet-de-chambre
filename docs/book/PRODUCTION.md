# Edition production

Run `npm run docs` after building the application and reviewing canonical chapters.
The local Node pipeline uses pinned `marked` and Playwright with installed Edge.
It reads only the seven ordered chapters, source register, three original SVG
diagrams and an allowlisted JPEG magazine screenshot. It embeds figures into an offline HTML reader and prints a PDF with
bookmarks, internal links, folios and serif prose.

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
