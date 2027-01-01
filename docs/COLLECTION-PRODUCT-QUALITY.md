# Collection product publication gate

For the Heather grey waffle and Black Acid Wash oversized tees, distinguish
source garment finish from photographic template texture. The reviewed
cutouts retain the actual waffle or mottled finish from the supplied front;
a reused model photograph can disclose but cannot reproduce that detail.

Every new or changed owned Collection product must show only the garment,
with transparent surroundings and a smooth white sticker edge. Garments must
be well pressed except for the exact owner-authorized Aqua-Mint edition below.
This is separate from outfit editorials, style art, historical assets, browser
photo overrides and the decision that a garment is owned.

Body-worn inventory records in Accessories use the same transparent,
smooth-contour product check, but no cloth-pressing claim. Their exact receipt
uses `accessoryOnly` and `smoothWhiteStickerEdge`, both true. The display
edition is registered in the current outlined manifest. Its separate worn
preview can show the relevant body part only after opening the item, and
does not create an outfit asset. The bound paths and hashes for both views
are recorded in `config/accessory-photos.json`.

1. Register the exact active outlined PNG or WebP in the product routing and
   current outlined manifest. Use a new immutable URL for a replacement; keep
   historical sources and image URLs intact. A distinct product-card edition
   belongs in the manifest's `collectionEditions`, separate from the
   standard outline used by outfit references and exports. The pieces may
   reuse the reviewed Collection card edition. The gate checks the actual
   Collection route and requires that specific edition's review.
2. Inspect the exact finished outlined raster at Collection scale and native
   size over light and dark backgrounds. Confirm garment-only presentation,
   clean pressed fabric (not erased construction seams, purposeful drape,
   piping or ribs) and a realistic, continuous, smooth white contour without
   remnants or cut-off edges. Numerical results cannot certify these findings.
3. In `config/collection-product-reviews.json`, add or replace the garment's
   row with the actual displayed edition and an actual review:

   ```json
   {
     "schemaVersion": 1,
     "reviews": [{
       "garmentId": "example-garment",
       "path": "public/editorial/garments/revisions/example-garment-v2-outlined.webp",
       "sha256": "<full lowercase SHA-256 of that outlined file>",
       "reviewer": "<name of the person or agent who actually reviewed it>",
       "reviewedAt": "<ISO 8601 timestamp, including Z or UTC offset>",
       "criteria": {
         "garmentOnly": true,
         "wellPressed": true,
         "smoothWhiteStickerEdge": true
       }
     }]
   }
   ```

   Do not copy sign-off from another rendition, invent review, or treat owner
   approval as evidenced by an agent review. Clothing Actions requests may
   commit the actual reviewed receipt before the already reviewed outline
   bytes are prepared by Actions; that pending row does not count as an active
   approved thumbnail. The integrated bytes must match exactly.
4. If the ID was retained from the transition baseline, append its ID to
   `retired` in `scripts/collection-product-transition.json` in the same
   change. Also retire an ID if removing it from the current inventory. Do
   not rewrite the frozen `originals` tuples or re-enable retired exemptions.

The baseline is the 134 active owned `ID / repository path / SHA-256` tuples
from `ad2446b7dc632b7c25af002c0858c73dd73bcb0e`, matched to their actual routing
and Git image bytes. It allows unchanged older images, including explicitly
retained owner-fixed editions, to stay active without pretending they meet
today's visual rule. It is not a filename pattern, moving Git baseline, or
absence-of-review shortcut. Replacement or reactivation after retirement
requires exact review, including on subsequent releases. Deleting a receipt
does not turn that asset into a legacy exception.

The owner asked to keep the original wrinkles on Aqua-Mint Kurta only. The
gate requires `wellPressed: false` for `cyan-silver-dupatta-kurta` at
`public/editorial/garments/traditional-sticker-v3/cyan-silver-dupatta-kurta-outlined.webp`
with SHA-256 `529eb3890fc3853c9f0c3aece50d9e12fe0b8a17e3bd95cafa88536d66ad40b6`.
The other two visual criteria and every source, built-byte and pixel check
still apply. A different path, garment or raster does not inherit this
exception. The earlier pressed edition remains in history; no transition
exemption is reopened.

The first migration explicitly reviewed the recent-product audit scope,
not every historical photograph. Grey Floral initially retained its opaque
source. After the owner requested a matching sticker, the active cutout
received its own exact review and the old exemption retired. The original
PNG stays available. Gojo's unchanged original is not labelled as having
passed the new thumbnail standard.

For TODO188, the Yellow and Black Kurta outlined editions use the left and
right panels, respectively, of one supplied reference. Their current
`sourceReference` records the sheet hash and the individual panel, not a
public path for the private sheet or a claim that the earlier opaque images
were the inputs. The two lossless outlines retain the original scale, cut,
diamond texture and reflections with localized sleeve-shadow retouch. The
printed labels and backdrop stay out of both cutouts. The previous outlined
editions stay in history; the older opaque/transparent and worn photographs
keep their existing routes. Local visual attestation is not owner approval.

For TODO190, the Olive ribbed shacket uses the newly supplied full front
instead of the previously reconstructed sleeve ends. The registered product
receipt identifies the private input by hash; only its garment-only derivatives
are public. Neutral cast shadows in both sleeve openings are excluded from
the matte. The smoothed fabric alpha stays inside that matte so only the
white contour, and not dark background pixels, extends past the garment.
A proportional resize keeps the checked and ribbed card heights comparable
without changing either garment's identity or worn previews.

For TODO192, the current cycling-shorts editions use the owner's supplied
inside-out view. Local retouch removes the retail tag without changing the
protected blue pad or mesh pixels. The clear goggle outlines keep optical
transmission through the lenses; the exterior contour must not make those
regions opaque. The bandana and sleeves use the left and right panels of
the owner's supplied reference, respectively. Their cutouts exclude the
mannequin, hands and backdrop, retain visible drape, cuffs and thumb openings,
and do not reconstruct hidden cloth. The earlier dark-goggle and generated
cycling-gear drafts are not published product editions.

For TODO194, the maroon vest samples colour from the supplied worn reference
but recolours the same reviewed pressed, garment-only master as the other
cotton vests. No model pixels are copied into the product or its outline.

For TODO195, the three shorts retain the visible fabric pixels from their
individual supplied panels. The central lilac pair is attributed explicitly
in the input receipt, not presented as a two-panel source. Only garment
editions are public. For TODO196, the supplied yellow floral print is
transferred locally onto the reviewed black bandana drape. Both yellow alpha
masks match the corresponding black masks, but the product is a separate
material approximation with its own immutable image and review.

For TODO198, the ankle-sock products use the two visible socks in each
panel of the supplied sheet. Each transparent edition retains two separate
sock silhouettes. The sheet, captions and backdrop are private; the
presentation rims do not join the two socks. One photographed pair is
enough to represent the three owned pairs of the Black Adidas design.

For TODO199, all full-length sock thumbnails show two separate socks.
Eleven reuse actual two-sock reference views. For black and brown Adidas
crew and beige ribbed crew, repeat the one supplied view twice without
mirroring it or inventing a reverse. The source-pixel cores of the two
copies match exactly. Their unserved single-sock drafts are not public
editions. The olive count does not duplicate its product.

For TODO201, the Konoha Head Band already had a true-alpha source. The
new proportional crop retains its plate, rivets and emblem, and adds a
separate presentation contour without redrawing the emblem. It remains
an inventory-only headwear item, not an outfit accessory.

For TODO200 and TODO202, the five belt cutouts and two Ediko caps retain
the pictured construction and surface details, including the caps' tan
patches and the belt openings. The shirt tucker and back support are
separate garment-only photographic approximations; the worn references
and rejected schematic drafts are not public product editions.

For TODO203, the knee sleeves retain both cuffs, the fitness gloves retain
the supplied palm-and-back arrangement, and the wrist wrap comes from the
unworn product view. The open thumb loop and visible print stay intact.
Minimal same-photo fabric at the wrist wrap's clipped ends closes the
display crop without establishing its length. None of the worn photos,
annotations, backgrounds or equipment becomes a product asset.

For TODO204 and TODO205, the four shorts and two quarter-zip jerseys use
their separate supplied panels. The cutouts retain the shorts' leg gaps
and the jerseys' thumb openings, seams and original fabric marks. The
ochre cuff uses a bounded same-photo repair where a decorative sparkle
covered the fabric; the repair does not alter the cuff's silhouette.

For TODO206, the Bewakoof joggers come from two worn references. The
standalone products keep the visible pockets, drawstrings and cuffs;
limited patches use fabric from the same reference where a hand, shirt or
shoe hid an edge. Those patches do not establish the actual hidden
construction or fit.

For TODO208, the neon jersey uses the supplied front without replacing
or recolouring its markings. The clean matte leaves both underarm notches
open, even where the sleeve prints reach the silhouette. The cutout keeps
the pictured neck label as image detail, not as confirmed inventory sizing.

For TODO209, the separate red cotton jersey uses the supplied front. The
white chest print and fabric inside the matte are unchanged. Only the
fractional edge is cleaned; the background, captions and underarm shadows
are excluded.

For TODO207, the first catalogue cutouts passed the pixel gate but failed
visual review for distracting incidental creases. The revised products
reduce local wrinkle contrast in the same source fabric while leaving
panel and print geometry, marks, seams, cuffs and open leg gaps intact.
Shadows along sewn joins and gathers are retained when they show the
construction. The larger second sheet supplies the same three joggers.

For TODO210, the paisley-stripe joggers keep the visible fabric, drawcord
and both side stripes. Same-photo fabric completes only the shirt-hidden
top edge. The traced visible hems do not imply that shoe-covered fabric
or a different view was recovered.

For TODO211 and TODO212, use the three-stripe and training tees' distinct
front references. The red silhouette closes around both sets of pale sleeve
stripes. The orange reference has short bars on one sleeve only. In both
products the interiors remain native-scale; only the edges are matted.
Neither the blank neck label nor the training-tee caption supplies size
or fibre evidence.

The two standalone crew-sock references in TODO213 and TODO217 each
already show both socks. Trace the two separate silhouettes rather than
duplicating one, and keep enough clearance at their nearest points that
the white rim does not join them. The dark pair retains its original
folded cuffs, grain and toe seams.

The Batman tee in TODO214 keeps its exact supplied chest print. The pale
panels on the joggers in TODO215 are fabric bounded by dark outer piping,
not holes for the background. Their opaque companion composites the
same cutout over a neutral ground rather than keeping the studio shadow.

Footwear follows the same raster and exact visual-review gate. For a shoe,
the pressed-presentation criterion means clean product-only presentation with
the pictured construction and surface intact, not that footwear was ironed.
Remove studio shadows at the visible outsole edge without erasing seams,
lace openings or dark portions of the sole. The black chunky cutout keeps
what can be seen in the worn photo rather than inventing the concealed
collar; the beige chunky shoes retain their original overlap without the
display box. Each glitter mojari uses the one supplied shoe to depict an
owned pair without drawing or duplicating the other shoe. The unmatched
White mid-top reference is recorded in TODO226, not reused from Beige chunky.

For TODO241, the two black high tops share one pair card. Preserve the
off-white toe caps and midsoles while removing the pure white set and real
cast shadow. The reference does not establish a manufacturer or size.

For TODO216, the front of the supplied Black Swordsman sheet is the
reviewed Collection sticker. Local cutout and proportional resizing retain
the chest print, washed surface, neckline and seams. The source front
overlaps the back's left sleeve; the supplementary back cutout retains that
occlusion, is not a Collection thumbnail and does not invent hidden cloth.
Tools Inventory and both exports point to its own revisioned path. The
exact front-only review and source hashes do not apply to the back cutout.

The gate resolves the app's actual public Collection URLs and checks the
current manifest, cache token, local source bytes and (during publication)
built bytes. Newly reviewed assets must be single PNG/WebP rasters with true
empty alpha, opaque fabric, an unclipped border, a predominantly near-white
two-pixel exterior perimeter at a common 800px scale and a translucent
transition in the original pixels. Interior openings surrounded by the
garment are excluded from the perimeter calculation so the gate does not
reward filling them with white. Notches connected to the frame remain part of
the exterior. These thresholds catch missing or broken stickers; they are not
a press, realism or subject detector.

To check within a disposable exact-source rehearsal:

```powershell
npm run images:restore
python -m pip install -r scripts\requirements-onboarding.txt
node scripts\check-collection-products.mjs
npm run build
node scripts\check-collection-products.mjs --dist dist
```

For draft pixels only, run `python scripts\check-collection-product-raster.py
<outline-path>`; this is not source registration or approval. Snapshot and
Website verify built bytes before Pages upload. Clothing checks the integrated
source, then the built artifact; recovery requires proof the originating run
actually passed that gate. Reviewed additions check the exact shared
qualification artifact before upload. Historic read-only garment checks and
the explicitly pinned emergency rollback are not new Collection releases.
Snapshot remains a trigger-only handoff; do not watch it or claim completion.
