<a id="ch03"></a>
# 3. Clothes that occupy space

**Historical implementation, parked 16 December 2026.** This chapter preserves
the original V1 geometry lesson. Issue 02 does not import `studio.ts`, start
WebGL, render these meshes or present the result as its current interface.
The owner rejected the fabric appearance; working geometry was not aesthetic
acceptance. Read this chapter for the archived coordinate-frame design, not
instructions for the current photographic magazine.

**Question:** What turns a garment card into clothing the mannequin can wear?

This chapter introduces meshes, materials and coordinate frames, then follows
the same garment through them. You should be able to change a sleeve without
mistaking a rendering error for a bad recommendation.

## Think in rings before triangles

A mesh is a set of vertices connected into triangles. A material tells the
renderer how light interacts with those triangles. In `clothSurface`, the
garment starts as a sequence of elliptical rings. Each ring defines its height,
center and two radii. Forty-eight angular segments sample its circumference.
Adjacent rings are joined by two triangles per segment.

The torso grows from a hem near the hips through the waist and chest, then
narrows toward the neck opening. Each sleeve follows a separate sequence of
rings whose centers travel outward and downward. Trouser legs have their own
profiles; jeans keep a wider lower-leg radius than cargos. Cargo pockets and
flaps are additional box meshes. The collar and hems use torus geometry.
Those are actual surfaces around the figure, including an inferred back.

![FIG-03: Coordinate ownership](../../assets/coordinate-frames.svg)

*FIG-03. A chest bone owns the shirt group's local frame. Figure-space geometry
is translated into that frame once; adding the same offset twice moves the shirt.*

V1's skeleton is a named hierarchy of `THREE.Bone` objects: hips, chest, head,
arms and legs. Body parts and garment groups attach to the relevant bones.
This is bone-parented rigid geometry, not a continuously weighted skin. Sleeves
do not bend across elbow bones, and fabric does not collide with the body.
That is why an articulated hierarchy is not a claim of animation-ready cloth.

### Worked example CH03-W01: place the shirt

The chest bone is 1.47 scene units above the figure origin. Torso vertices are
authored in figure space, around heights 1.035 through 1.652. After attaching
the shirt group to the chest, reset the group's local position to zero. A mesh
offset of -1.47 then makes a vertex at 1.55 land at:

`chest 1.47 + mesh -1.47 + vertex 1.55 = figure height 1.55`.

This arithmetic is worth checking before adjusting the camera. A plausible
camera change can hide a coordinate error from one angle but not fix it.

### Changed-condition retry CH03-R01

Move the chest attachment to 1.52 while preserving all figure-space vertex
heights. To keep the garment in its current place, the mesh conversion must
become -1.52. To deliberately move the garment with the chest, retain a genuine
chest-local shape instead. The choice depends on what coordinate space the
geometry promises; do not mix the two conventions.

<a id="ch03-q01"></a>
**CH03-Q01.** Why can a shirt disappear below the mannequin even though its
vertex heights look correct? [Attempt before continuing.](#ch03-a01)

## Light, texture and an honest approximation

A local canvas creates a tiny repeating weave texture. It perturbs the
material's surface normal through a bump map; it does not add fabric volume.
Small sinusoidal ring offsets add irregularity to the silhouette. Neither
technique simulates gravity, seams under tension or a particular fabric.

The figure uses a neutral untextured head and body parts. It is deliberately
not a likeness of the owner or the people in the reference photos. Lighting,
tone mapping and screen differences also change perceived color. The viewer
is useful for a directional palette decision, not a calibrated purchase or
sizing decision.

Geometry changes must be reviewed from front, back and an oblique angle.
Typechecking can verify that the radius is numeric, but cannot tell us whether
the shoulder looks connected or whether a pocket floats away from the leg.
The tests prove canvas startup and garment-ID propagation; actual screenshots
provide a separate visual check.

## Rendering only when something changes

Orbit controls fire a change event on interaction, which renders a frame.
Resizing and changing the outfit also render. When idle there is no application
animation-frame loop. Explicit auto-rotation starts one loop using elapsed
seconds; hidden tabs and reduced-motion preferences stop it. Device pixel ratio
is capped at 1.75 to bound pixel work, not to promise a frame-rate benchmark.

Replacing an outfit disposes the old garment geometries. Shared materials and
the weave texture remain until the studio itself is disposed. Resource ownership
is the design principle: replacement frees what it owns without breaking what
the next outfit shares. Runtime failures expose the illustrated preview instead
of pretending the 3D model loaded.

## Answer and extension boundary

<a id="ch03-a01"></a>
**CH03-A01.** Inspect the complete transform chain. A group attached with a
world-preserving operation may already carry a negative local translation.
Subtracting the chest height again in the mesh applies the conversion twice.
Check the arithmetic, reset the group frame deliberately, and inspect multiple
angles. [Return to CH03-Q01.](#ch03-q01)

For a future posed avatar, choose a deformation contract before adding poses:
either keep rigid segments, introduce properly weighted `SkinnedMesh` geometry,
or adopt an authored asset format with a known skeleton. A photo alone supplies
none of those contracts. Evidence: S03 and S06.
