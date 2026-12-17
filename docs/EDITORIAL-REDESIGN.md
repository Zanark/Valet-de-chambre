# An editorial wardrobe, with the same controls

Historical release boundary: the later [layer/scroll/random feedback](LAYERS-SCROLL-RANDOM.md)
adds explicitly requested behavior after this completed visual-only release.
Its collection scrolling and restored layer cards supersede those parts below;
they are not retroactive claims about this release's unchanged runtime code.

The [18 December entrance correction](#desktop-entrance-surround) also
supersedes this historical release's solid desktop cover surround, not its
sharp portrait or the current close-fitting outfit previews.

The 17 December 2026 brief is explicitly visual-only: use the owner's two
luxury-menswear design boards to restyle the existing wardrobe, without
changing its behavior. Commerce in the references is not a request for new
shopping features. The private boards are neither published assets nor
replacement garment pictures.

## The visual system

Charcoal `#171715` frames the application; soft ivory `#F4F0E8` provides the
light-theme paper surfaces. Warm stone `#C6BBAA` separates secondary areas.
Burgundy `#783B3B` marks selected states; sage `#898B7A` is a restrained notice
accent. Muted grey `#85847F` is retained as a design token, with darker small
secondary copy on ivory and lighter copy on dark paper for legibility.

Locally hosted Inter supplies the interface; the existing Bodoni Moda supplies
editorial headings and garment names. The original cover's typeface, portrait,
right-aligned T/E ink relationship and stationary head/bow-tie foreground remain.
Its old blurred photographic surround and shadow give way to a quiet charcoal
frame. See [font provenance and licenses](../public/fonts/README.md).

Desktop now places the collection, Combine or Styling on the left and the
dominant model photograph on the right. Small screens retain the existing
panel buttons, including The look. Portrait garment frames remain 3:4; short
landscape retains horizontal cards. Hairlines, rectangular controls, generous
type and restrained selected/focus states replace the former white dashboard
surfaces. The photograph's gradient is a text-legibility scrim, not a glow.
Both existing themes remain functional and visually distinct.

The same treatment extends to the saved archive, all six private tools,
native form controls, empty states, page navigation, visible errors, status
messages and the existing information dialog. Browser-owned native tooltips
remain native: no JavaScript tooltip replacement or new control was added.

## A presentation boundary that can be checked

Application changes are confined to `src/style.css`, `src/viewport.css` and
the additional licensed font. Runtime TypeScript, event handlers, state schemas,
wardrobe data, image paths and all existing editorial images must match baseline
`1182043d2c515e6af3790439ba690dd060cd108e`. Test edits change only the deliberately
reversed desktop geometry and removed blur expectation.

CSS is not behavior-free in practice. Larger type changes measured page
capacity, so the existing pager may produce a different number of screens.
It still measures the actual content, preserves fields/focus and exposes the
same records and controls. Its implementation is unchanged. No hidden overflow,
line clamp or smaller-than-contract label was used to force a pass.

The first complete browser run found Bodoni glyphs extending below a tight
label line box and a two-pixel narrow-board caption overflow. Increasing leading
and allowing caption words to wrap fixed those causes. The next collection
run exposed a three-pixel card-space shortfall; reserving actual label space and
using a compact small-phone composition fixed it. The original assertions still
check complete labels, every garment, all six sizes and no nested scrolling.

## Qualification

The final complete local run at 05:14 IST passes `npm run build`,23 unit cases
and all32 disposable Edge browser cases. Twenty-two production-build states
were captured across desktop, laptop, tablet, phone and short landscape,
including both themes, all six tools, archive and dialog. Loaded local fonts,
bounded geometry and absence of browser/resource errors were checked for each.
Actual contact sheets and native collection/gallery spot checks are separate
visual evidence; they do not establish physical-device coverage or owner taste.
Visual inspection also led to aligned card rows, a single-line narrow panel
navigation and a stronger photograph-legibility scrim.

Source `e451af591530895766018601cd658468c3124875` passed hosted run
`49935471048`, including Pages deployment. Independent public qualification
completed at 05:27 IST: all32 Edge cases pass in one run, and26 served resources
match the qualified production build byte-for-byte, including both bundles,
three fonts, the new license and unchanged editorial/depth images. The bulk
160-image decode case took about1.3minutes within the existing120second
public-network allowance.

Twenty-two actual public states were captured with loaded fonts, bounded
geometry and no browser/resource errors. Their contact sheet was inspected,
with native-size inspection of the1440x1100 collection,390x844 light collection
and320x568 dark collection. This is agent visual review of those views, not
physical-device coverage, full accessibility certification or owner taste.
The first attempted verification command stopped at a PowerShell parsing error
before executing; corrected sequencing then ran the actual checks above.
Owner aesthetic acceptance and further book/journal PDF production/review
remain separate.

## Desktop entrance surround

On 18 December the owner explicitly requested the liked blurred background
back on the desktop front entrance. This is different from the earlier
rejection of blurred empty space inside individual outfit previews.

The original `.cover::before` already supplied the butler photograph and
35px blur. A later rule in the same stylesheet deliberately replaced both
with solid charcoal. That solid override now applies only at700px and below.
Above that width the separate photographic layer returns, overscanned105px
inside the clipped entrance so its filter edges stay outside the viewport.
It remains behind the sharp centered2:3 magazine and ignores pointer events.
Typography, entry action, mobile surround and interior outfit layout do not
change; no new animation, image generation or private-state migration occurs.

The existing wide-entrance browser source now checks the photographic blur,
unfiltered cover/magazine, pointer pass-through, narrow fallback and keyboard
entry. Its earlier intentional no-blur expectation is updated. These cases
are authored, not run: application/browser/release checks and new PDF work
remain owner-paused. Source restoration is not visual acceptance or an
observed Pages deployment.
