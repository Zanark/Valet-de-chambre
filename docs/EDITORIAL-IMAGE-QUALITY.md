# A larger file is not more photographic detail

The owner rejected the illustrated-looking **Pastel in motion** cover on
19 December2026. Its clean/cover source panels were541x726 pixels inside
four-outfit sheets. Exporting them at600x800 and displaying them larger did
not restore skin, stitching or denim detail. The source also contained a
repeated swirling denim pattern absent from the supplied washed-jeans reference.
This is a source-art problem as well as a pixel-budget problem, not an image
CSS filter.

## The repaired example

The untucked lilac/washed-blue-jeans identity now has one newly generated
standalone1086x1448 photograph: about four times the original panel's native
pixels, not a resampled enlargement. Its existing fictional adult Indian model,
walking composition, terracotta room, untucked crew long sleeve and white
styling shoes remain the brief. The original jeans product reference guides
natural denim rather than the old generated pattern. Colour, fabric, face
details and construction are still approximations, not actual fit or likeness.

The paired cover is made from that same master. Installed Edge renders the
repository's Bodoni fonts with exact **VALET de CHAMBRE** and its own serif
headline. A reviewed head-only occlusion restores source pixels above the
letters; it does not move the person, remove furniture, invent a new floor or
turn the scene into a cream-matted card. A tiny same-colour type stroke retains
thin serif strokes after raster export. The photograph remains full bleed.

`scripts/render-editorial-quality.mjs` accepts the native master and its
source-sized reviewed occlusion mask and writes only into ignored `.local`.
It refuses input under1000px wide, a non3:4 master, mismatched masks or
out-of-frame ink. It never enlarges a photograph. Pillow encodes opaque
native-size quality96 WebPs; `render.json` binds output, master, mask and
local-font hashes. Originals and product references remain private.

## Current art and historical bytes are different things

`src/editorial-quality.json` maps only this exact clean/cover pair to immutable
`editorial/quality/v1/` assets. `editorialPath` and `editorialRevision` own that
resolution together. Main preview, galleries and both image-coverage exports
therefore agree about active paths and hashes. Old600x800 files and their old
revision table remain byte-exact for historical evidence and already-open
clients. A new picture changes neither the outfit key nor a private rating,
saved look, score or coverage count.

There are still57 covered combinations/114 active paired files, not58 because
one was replaced. Other legacy sheet-derived pictures are **not repaired by
this one example**. Catalogue-wide pose uniqueness and remaining historical
masthead spelling stay unresolved. This bounded comparison is not a new
full-catalogue visual audit or owner appearance acceptance.

## Qualification

The actual source and native replacement are visually inspected, including
natural denim, complete frame, face and full-bleed typography. Automated
checks bind actual bytes and exported revisions, decode the1086x1448 image
in desktop/phone previews and preserve the historical rollback verifier.
Workstream55 records final application/local qualification. README work
remains paused; no frozen-document renewal or public deployment is implied.
