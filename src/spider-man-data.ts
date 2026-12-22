import type { OnboardedEntry } from './garment-onboarding';

type Judgment = [inner: string, bottom: string, name: string, untucked: number[], tucked: number[], note: string, tuckNote: string];
const judgments: Judgment[] = [
  ['black-henley', 'black-cargos', 'Webline / Midnight Denim',
    [28, 19, 17, 14, 15], [28, 19, 16, 13, 14],
    'True-black sleeves extend the black side panels above black cargo denim, isolating the bright red webbed torso and chest spider. Smooth sleeves and denim pockets support the graphic without another hue. The free oversized hem retains the shirt silhouette against straighter utility legs; concealed Henley buttons and unknown inner clearance earn no bonus.',
    'The tucked waist clarifies the denim boundary but can bunch two oversized layers and interrupt the lower web grid. Actual waist clearance and red dye remain unknown.'],
  ['black-henley', 'black-cargo-joggers', 'Webline / Midnight Gather',
    [28, 19, 19, 13, 15], [28, 19, 17, 13, 14],
    'Black sleeves, side panels and baggy black gathered legs form a quiet surround for the red spider-and-web field. Broad lower volume balances the free oversized tee; cargo flaps remain secondary to the chest graphic. Close blacks may merge and concealed placket bulk is unknown, rather than automatically adding texture points.',
    'Tucking reveals the gathered-jogger waist but compresses the broad upper silhouette and shortens the visible web field. The controlled black frame remains strong; actual doubled-layer bulk is unmeasured.'],
  ['black-henley', 'brown-cargo-joggers', 'Webline / Umber Gather',
    [25, 16, 19, 12, 14], [25, 16, 17, 12, 13],
    'Black sleeves repeat the side panels while warm brown baggy joggers introduce a second warm field beneath saturated red. The chest spider remains legible and broad free-hem volumes agree, but brown pocket detail shares attention with the web grid. Exact brown/red dyes and hidden Henley-placket clearance are unknown.',
    'The tucked hem separates red from brown more decisively at the waist, yet adds possible doubled-layer bulk and truncates the oversized graphic. The warm competing fields remain a real tradeoff.'],
  ['red-tee', 'black-cargos', 'Scarlet Echo / Midnight Denim',
    [27, 18, 17, 13, 14], [27, 18, 16, 12, 14],
    'Brick-red smooth full sleeves echo rather than exactly match the brighter red webbed tee over black cargo denim. Black underarm panels and straight utility legs keep a graphic boundary; the sleeves enlarge the coloured area and compete slightly with the spider. The free hem preserves oversized character, with both red matching and inner bulk unknown.',
    'Tucking emphasizes the straight denim waist but reduces the visible web field and may gather two oversized crews. It does not resolve the uncertain brick-red versus printed-red match.'],
  ['red-tee', 'black-cargo-joggers', 'Scarlet Echo / Midnight Gather',
    [27, 18, 19, 12, 15], [27, 18, 17, 12, 14],
    'Brick-red sleeves extend the saturated torso against black panels and black gathered utility legs. The repeated red reads deliberately costume-led while broad joggers balance the loose half sleeve. Several reds need not match and the web grid already supplies detail; oversized inner clearance remains unknown.',
    'The tuck exposes the jogger waist and concentrates the red field, but sacrifices the free oversized line and risks doubled smooth-cloth bunching. Black pockets stay supporting detail, not a second focal claim.'],
  ['red-tee', 'brown-cargo-joggers', 'Scarlet Echo / Umber Gather',
    [24, 15, 19, 12, 13], [24, 15, 17, 11, 12],
    'Brick-red sleeves, brighter webbed red torso and warm brown gathered legs create three warm fields, with black side panels supplying the main restraint. Broad untucked utility volume is coherent, but sleeve colour and brown pocket shapes compete with the chest spider. Actual dye harmony and doubled oversized lengths are uncertain.',
    'A tucked waist sharpens the red/brown join while introducing possible layered bulk and cutting the lower web pattern. This remains the busiest warm palette, not a stronger result simply because it has more colour.'],
  ['charcoal-tee', 'black-cargos', 'Smoke Frame / Midnight Denim',
    [27, 18, 17, 13, 14], [27, 18, 16, 12, 14],
    'Smooth charcoal sleeves step gently away from black side panels and black cargo denim, leaving the red webbed torso dominant. The quiet tonal sleeve boundary helps separate the layer without a new hue. The free oversized hem works against straighter utility legs, with exact dark separation and oversized-inner clearance unverified.',
    'Tucking articulates the denim waist but can compress two oversized smooth layers and interrupt the web field. The restrained charcoal frame remains useful, not evidence that the actual dyes or fit are calibrated.'],
  ['charcoal-tee', 'black-cargo-joggers', 'Smoke Frame / Midnight Gather',
    [27, 18, 19, 12, 14], [27, 18, 17, 12, 14],
    'Charcoal full sleeves make a subtle value step around the red-and-black torso above black baggy gathered legs. The quiet dark frame preserves one red focus and broad lower volume balances the free tee. Close blacks and charcoal can flatten together; exact inner volume and hem clearance are unknown.',
    'The tuck gives the jogger waistband a clearer role but concentrates cloth at the waist and reduces the oversized free line. Strong red hierarchy remains, with no automatic silhouette bonus for a tuck.'],
  ['charcoal-tee', 'brown-cargo-joggers', 'Smoke Frame / Umber Gather',
    [24, 16, 19, 12, 13], [24, 16, 17, 11, 13],
    'Cool charcoal sleeves and warm brown gathered legs surround a saturated red torso with black side panels. The chest spider still leads, but several dark temperature shifts weaken the simpler red/black hierarchy. Broad loose volumes agree; smooth cloth, utility flaps and the web print have distinct roles, while dyes and layer clearance remain unknown.',
    'The tuck makes the brown waist explicit but can bunch both oversized layers and shorten the webbed field. More exposed brown does not cure the competing warm/cool support colours.'],
  ['charcoal-ribbed', 'black-cargos', 'Rib Shadow / Midnight Denim',
    [27, 18, 17, 13, 14], [27, 18, 16, 12, 14],
    'Fine charcoal vertical-rib sleeves separate from the smooth red webbed tee and black panels above black cargo denim. The ribs provide modest tonal structure without adding hue; sleeve lines, spiderweb and denim pockets can compete at close range. The free oversized hem is credible against straight cargo legs, with true bulk and drape unknown.',
    'Tucking reveals the straight denim waist but may bunch the ribbed inner beneath the smooth graphic outer and crop the lower web pattern. Concealed texture is not scored as extra interest.'],
  ['charcoal-ribbed', 'black-cargo-joggers', 'Rib Shadow / Midnight Gather',
    [27, 18, 19, 13, 14], [27, 18, 17, 12, 14],
    'Charcoal rib sleeves supply a quiet textured boundary around the smooth red-and-black web field, with black gathered joggers balancing the loose upper volume. One red focal area stays readable; fine ribs and cargo flaps remain secondary but can compete with the grid nearby. Real sleeve clearance and dark dye separation are unmeasured.',
    'The tuck clarifies the jogger waistband while concentrating ribbed and smooth cloth at one point and shortening the outer graphic. It remains a distinct hem judgment, not a new personal rating or a guarantee of neat fit.'],
  ['charcoal-ribbed', 'brown-cargo-joggers', 'Rib Shadow / Umber Gather',
    [24, 16, 19, 12, 13], [24, 16, 17, 11, 12],
    'Charcoal vertical ribs, smooth red web print, black side panels and warm brown gathered utility legs make the most surface-divided dark frame. Broad free hems and gathered legs cohere, but rib lines and brown pocket shapes share attention with the spider. Colour calibration, inner length and real oversized clearance remain unknown.',
    'Tucking exposes the warm brown waist but can pile ribbed inner and smooth outer cloth over it and interrupt the lower grid. The added waist boundary does not remove the competing surface and temperature changes.'],
];

export const spiderManEntries: OnboardedEntry[] = [{
  garment: {
    id: 'spider-man-half-sleeve', name: 'Spider-Man red oversized half sleeve',
    category: 'top', model: 'short-sleeve', family: 'red', color: '#df1025', neckline: 'crew', size: null,
    detail: 'Owned red smooth oversized crew-neck half sleeve · Black web grid and front spider graphic · Black side/underarm panels · No spider shown on supplied back · Cosplay over black/red/charcoal full sleeves, black cargo jeans or black/brown cargo joggers · Untucked by default; tucked optional · Size, fibre, dimensions and fit unknown',
  },
  compositions: Object.fromEntries(judgments.flatMap(([topId, bottomId, name, untucked, tucked, note, tuckNote]) =>
    (['untucked', 'tucked'] as const).map(hem => {
      const explanation = hem === 'tucked' ? `${note} Tucked variant: ${tuckNote}` : note;
      return [`${topId}--${bottomId}--outer-spider-man-half-sleeve${hem === 'tucked' ? '--tucked' : ''}`, {
        recommendation: {
          title: `${name} / ${hem === 'tucked' ? 'Waistline' : 'Freefall'}`,
          mood: 'statement', reason: explanation, score: 0, status: 'held' as const,
          principle: 'A red webbed oversized tee with an explicitly chosen full-sleeve frame and owned cargo bottom',
          focalPoint: 'The red web grid and black front spider; pose and city earn no points',
        },
        assessment: {
          points: hem === 'tucked' ? tucked : untucked, note: explanation,
          version: 'valet-fashion-v34-spider-man', reviewed: '2026-12-23', reviewer: 'Copilot',
          evidence: '24 exact hem-specific authored five-component judgments, 30/20/20/15/15. Bounded face-free supplied front/back garment review: smooth red crew tee, web grid, front spider and black side/underarm panels; no back spider shown. Black cargo jeans are denim; black/brown joggers retain their owned gathered-cuff identities. Black Henley, red oversized smooth crew, charcoal smooth crew and charcoal ribbed full sleeves only. Size, fibre, calibrated dye, actual layer clearance and personal fit unknown. Reused separate hem-specific fictional-model photographs retain approximate photographed jogger geometry even for denim; only garment masks recolour. Pose, inverted city, model and shoes earn no clothing points. No personal rating or new exact-outfit editorial inferred. Pose-uniqueness review is paused.',
        },
      }];
    }))),
}];
