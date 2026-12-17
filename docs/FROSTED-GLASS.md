# Frost on the interface, not on the clothes

This receipt preserves the initial release and its actual qualification.
The owner later rejected its opaque framing and bright dark-mode studio.
[Glass refinement](GLASS-REFINEMENT.md) records the superseding material,
content-sized dialogs, masthead and Collection layout; earlier passing
checks were not appearance approval.

The later [calm gradient wallpaper](GLASS-REFINEMENT.md#calm-gradient-wallpaper)
repaints the independent ambient layer, not the glass foreground or garments.
Its application/visual qualification remains owner-paused.

## What transfers from the reference

The owner's 17 December 2026 request was to understand the frosted-glass
website reference and apply it to VALET. The complete reference discussion
was read, followed by the public [Market Tea chapter](https://github.com/Zanark/SpillTheMarketTea/blob/bbac5bfc231e7bc7171320647fb3989f48738077/docs/chapters/09-website-glass-ui.md)
and actual stylesheet. That chapter pins `e139d9a1e1183600003ed59303a98018822901ab`;
the inspected clean local stylesheet was at
`e56a39451702618df4ed2470dd1ef34c1e6af13d`. These are reference-source
observations, not a new qualification or deployment of the other website.
Private conversations and cross-project context are not publication inputs.

The transferable mechanism has independent owners: ambient background paint,
backdrop blur, translucent fill, restrained edge highlight and fully opaque
foreground ink. Blur alone cannot guarantee contrast. Parent opacity or
foreground blur would dim the words and clothes along with the background.
Market Tea's adjustable photograph requires a separate tone policy; VALET's
interface uses bounded ambient paint instead. Its slider, photograph masks,
newspaper typography and reading controls are not copied as new features.

## The VALET material

The existing `src/viewport.css` owns the entire runtime change. A fixed,
noninteractive ambient layer sits inside the isolated issue shell, behind
the interface rather than over the photographic studio. Warm stone and sage
remain restrained against charcoal; the cover and garment files are unchanged.

| Surface | Normal supported appearance | Readability/failure boundary |
| --- | --- | --- |
| Collection, Combine, Styling, Saved, tools, random and panel navigation | 24px backdrop blur, .9 saturation, independent diagonal glint and 1px inset edge | Light ivory tint .82; dark charcoal tint .88; sharp theme ink |
| Main header | Denser charcoal .76, 16px backdrop blur | Existing ivory lettering, visible light focus ring |
| Garment/style/saved cards | Quiet translucent paint without another blur layer | Selected cards retain explicit solid selection treatment |
| Search, form fields and menus | Solid theme surface | Input readability does not depend on the canvas |
| Information, AI and personal-rating dialogs | Solid theme surface; 8px blur on the backdrop only | Focus, native radios and internal scrolling retained |
| Main/random studio and clothing imagery | Existing clear scene and subject treatment | No glass blur, new mask, crop, recolouring or dimming on garments |

The material's inset edges do not consume layout width. Existing fixed-height
ownership, 3:4 showcases, native gallery scrolling and compact breakpoints
remain. Normal desktop explanatory text becomes 14px/1.7 with a slightly
more generous random-copy gap. Short/phone layouts retain their bounded
existing rhythm rather than copying a newspaper's padding and crowding out
the model. Bodoni/Inter hierarchy and square editorial proportions stay.
Hover no longer fades an entire card and its text through parent opacity.

No new control, preference, state, event handler, dependency, image or
generation call is introduced. There is no runtime JavaScript change.
Personal scores, AI assessments and recommendation eligibility stay independent.

## Independent fallbacks

Solid theme surfaces are the baseline. Only a supported backdrop-filter branch
adds translucent fill and blur. Reduced transparency removes the scoped ambient
layer, glint and glass filters; it does not erase the existing transparent model.
Forced colors use system Canvas/CanvasText/Highlight and explicit selection/focus
without decorative shadows. Reduced motion retains readable frost but removes
transitions through the existing global rule. These are separate preferences,
not a single accessibility switch.

## Qualification and actual correction

Build and all 30 unit cases pass. The first focused glass run passed two of
three cases. Its responsive case found a strict test-selector ambiguity:
the main navigation and empty archive both legitimately contain a studio
action. Scoping that test to `.tabs` fixes the assertion without altering
the application or choosing an arbitrary first match.

The first complete run passed 46/47. An additional empty-Saved geometry
assertion at 320x568 exposed 728px of content inside the 568px issue shell.
A disposable-page comparison removed the entire new material block: the
same 728px overflow remained. This is a pre-existing short-screen empty-state
limitation, not a glass regression; it is not repaired or claimed qualified
by this styling task. The new responsive case stays focused on workspace
galleries, the clear studio, the personal dialog and random recommendations.
Existing private-tool coverage retains its 320x640 and short-landscape matrix.
The corrected complete local run passes all 47 cases together, including all
44 pre-existing workflows. Build and all 30 unit cases also pass.

The new tests resolve actual computed tint/ink/glint colors and check both
black and white extremes with and without the maximum glint. They separately
sample a real rendered hard-edge probe to prove backdrop softening while
foreground filter/opacity remain unchanged. The unsupported path is exercised
by removing only the CSS enhancement branch in a disposable page, not by
claiming a browser without native support was tested. Reduced-transparency
media is emulated through Chromium's media interface; forced colors and
reduced motion are independent cases.

New responsive coverage includes desktop, phone, 320x568 and short landscape,
both themes, all three scrolling/Styling panels, personal-dialog keyboard
behavior and random. Saved and private-tool workflows retain their existing
cases; the empty-Saved limitation above is explicit. Exact-source public
qualification remains pending at this local checkpoint. No new image viewing,
human visual acceptance, physical-device/Safari/screen-reader qualification
or renewed book/journal PDF review is claimed.

## Exact-source public qualification

Source `ad7e6af9cb209242a28f903d47ca70e818f5cc0f` passes exact hosted
run `50040934847`, including its independent Chromium suite and Pages deploy.
All 47 independent public Edge cases pass together in one uninterrupted
3.3-minute run. The three new material cases run against the actual deployed
CSS; existing private scores, recovery, galleries and all160 image decodes
also pass. This does not qualify the pre-existing empty-Saved limitation.

The actual successful Linux Pages archive contains300 files, SHA256
`bc52dc314ab731fcb34c2cb2bd168fb90ce976c2b07ea0141dbc061d95c830c9`.
Eight selected served resources match that artifact: index, compiled CSS/JS,
three provenance/manifest documents and two representative previews.
This is not a renewed216-resource or visual-image review.

The compiled JavaScript body remains121006 bytes with SHA256
`09ec65ad654af73e355c7d5b6d0177b537487f8a203bd505312fdc515a2c3be0`,
identical to the personal-rating release. Its Vite filename changes from
`index-Og2JpiW_.js` to `index-Y9ALDWdx.js`; comparing the old filename first
would falsely suggest changed code. Actual content hashes establish this
boundary. Tracking completion and owner visual acceptance remain distinct.
