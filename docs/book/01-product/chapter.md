<a id="ch01"></a>
# 1. The wardrobe is the product

**Question:** What must a wardrobe assistant know before it can suggest anything?

By the end of this chapter, you should be able to separate an owned garment,
a product reference and a rendered approximation. That distinction is the
foundation for every later feature. If it is lost, the website can become an
attractive catalogue of things its owner never bought.

## Start with possession, not possibility

The initial brief asks for a static website that knows the owner's clothes,
recommends combinations and shows those combinations on a central 3D human.
The owner supplies seven marketplace reference images. The first five identify
long-sleeve crew-neck tops: charcoal, white, sand, lilac and brick red.
Only the tops are specified as L. The last two images identify washed blue
wide-leg jeans and black cargo trousers. Lower sizes are unknown, and sizing
is explicitly deferred.

A photograph contains more than the thing being described. Sunglasses,
necklaces, footwear and other garments on a reference model are not evidence
of ownership. Therefore `wardrobe` in `src/wardrobe.ts` contains exactly seven
records. The descriptive names are our labels, not verified marketplace titles,
brands, fiber compositions or exact color measurements.

![FIG-01: Inventory to preview](../../assets/wardrobe-flow.svg)

*FIG-01. The inventory is the shared source for selection, pairing and rendering.
Arrows show data flow; none implies that an image becomes a measured 3D scan.*

The important boundary in the figure is between a reference and an inventory
record. A reference helps us author a record; it is not interpreted afresh in
the visitor's browser. The public website uses original flat illustrations
and generated meshes. No marketplace photo is needed for runtime operation.
This keeps photo rights and retention separate from the website's ability to
show clothing.

## A product promise with a visible limit

A 3D model means that the shirt has surfaces around the torso and sleeves,
not merely a picture facing the camera. It does not mean that those surfaces
reconstruct the owner's exact garment. One front photograph does not establish
the back, thickness, sewing pattern, body proportions or behavior under gravity.
The fitting room says that its models are stylized and are not a fit simulation.

This limitation is not a reason to remove the viewer. A rotatable approximation
can still answer a narrower question: does a pale top over dark utility trousers
produce the kind of color contrast the owner wants? It cannot answer whether a
particular sleeve will fit around the owner's wrist.

### Worked example CH01-W01: admit one top

Suppose a new photo shows the owned lilac long sleeve. First, identify the
garment category as `top`. Next, choose a stable ID such as `lilac-tee`, a display
name, a representative color and the existing `long-sleeve` shape. Record size
L because the owner supplied it. Do not copy the pictured jeans into the inventory:
the statement concerns the top. Finally, use the same record for the card,
recommendation pair and mesh material. The visible result should agree across
all three surfaces.

### Changed-condition retry CH01-R01

The next reference shows two owned garments, and the owner explicitly names both.
What changes? Two records may now be admitted, one for each confirmed item. The
rule was never "one image equals one item"; it was "ownership must be explicit."
If one item uses a new silhouette, the geometry and pairing rules also need
extension. Merely changing a thumbnail would leave the 3D claim unsupported.

<a id="ch01-q01"></a>
**CH01-Q01.** Why not make every object visible in a reference selectable?
[Attempt first, then read the explanation.](#ch01-a01)

## Answers and connections

<a id="ch01-a01"></a>
**CH01-A01.** Visibility proves appearance in the photograph, not possession.
Adding the model's accessories would let a recommendation depend on items the
owner cannot wear. Check the actual inventory length and category counts in
`tests/wardrobe.test.ts`; then compare the records with the supplied scope.
[Return to CH01-Q01.](#ch01-q01)

Chapter 2 builds combinations only after this ownership boundary is established.
Evidence: S01, S02 and S05 in the source register. Exact color fidelity,
body measurements and cloth simulation are outside V1.
