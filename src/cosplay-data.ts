import type { Garment } from './wardrobe';
import type { OnboardedEntry } from './garment-onboarding';
import cosplay from './cosplay-style.json' with { type: 'json' };
import { standaloneCosplayLooks } from './standalone-cosplay';

export const cosplayGarmentIds = new Set([...cosplay.looks.map(look => look.outerId), ...standaloneCosplayLooks.map(look => look.garmentId)]);
export const cosplayLookFor = (outerId: unknown) => cosplay.looks.find(look => look.outerId === outerId);

const products: Garment[] = [
  { id: 'fantastic-four-half-sleeve', name: 'Fantastic 4 ribbed oversized half sleeve', category: 'top', model: 'short-sleeve', family: 'blue', color: '#3987aa', neckline: 'crew', texture: 'horizontal-rib', size: null,
    detail: 'Owner-supplied blue and pale grey oversized half sleeve · Fine horizontal ribs · Round grey crew collar · Circular embroidered 4 chest emblem and small hem patch · Comfy feel per owner · Cosplay only, over white/grey full sleeves with black/beige/grey joggers · Untucked · Size, fibre, dimensions and personal fit unknown' },
  { id: 'ben-ten-classic-half-sleeve', name: 'Ben 10 Classic oversized half sleeve', category: 'top', model: 'short-sleeve', family: 'sand', color: '#e5dfcf', neckline: 'crew', size: null,
    detail: 'Cream/ecru smooth-looking oversized half sleeve · Black central front/back panels, crew collar and sleeve bands · Lime/grey hourglass applique on upper BACK, not chest · Comfy feel per owner · Cosplay only, over black full sleeves, never charcoal, with green cargos · Untucked · Size, fibre and fit unknown' },
  { id: 'ben-ten-omniverse-half-sleeve', name: 'Ben 10 Omniverse oversized half sleeve', category: 'top', model: 'short-sleeve', family: 'black', color: '#191a1b', neckline: 'crew', size: null,
    detail: 'Black smooth-looking oversized half sleeve · Emerald green centre stripe, crew collar, shoulder strips and sleeve bands · White embroidered 10 with green outline · Comfy feel per owner · Cosplay only, black full-sleeve inner and brown/black cargos · Untucked · Size, fibre and fit unknown' },
  { id: 'albedo-omniverse-half-sleeve', name: 'Albedo Omniverse oversized half sleeve', category: 'top', model: 'short-sleeve', family: 'black', color: '#1b1a1b', neckline: 'crew', size: null,
    detail: 'Black smooth-looking oversized half sleeve · Deep red/maroon centre stripe, crew collar, shoulder strips and sleeve bands · White embroidered horizontally MIRRORED 10: 0 on viewer left, reversed 1 on right · Comfy feel per owner · Cosplay only, black/charcoal/red/maroon full sleeves and brown/black cargos, plus owner-requested charcoal cargo jeans · Untucked · Size, fibre and fit unknown' },
  { id: 'green-cargo-joggers', name: 'Green cargo joggers', category: 'bottom', model: 'cargo-jogger', family: 'olive', color: '#68734c', size: null,
    detail: 'Green cargo joggers added at owner direction for Ben 10 Classic · Illustrative baggy gathered-cuff/pocket construction, not a supplied actual-garment photograph · Exact pockets, fibre, weight, size, dimensions and fit unknown · Scoped to Classic Cosplay' },
];

type Judgment = [number[], string];
// Each row is an authored inner/bottom composition, in the explicit recipe order.
const judgments: Record<string, Judgment[]> = {
  'fantastic-four': [
    [[28, 19, 18, 14, 14], 'White smooth sleeves echo the pale shoulder panels and frame the blue ribbed torso above black. The badge remains the focal detail; baggy gathered legs balance the free oversized hem. Strong graphic superhero colour blocking, with unknown inner bulk and real hem clearance.'],
    [[26, 17, 18, 14, 13], 'White sleeves and warm pale beige joggers make a softer light frame for cool blue. The horizontal ribs and circular badge lead while cargo flaps stay lower; similarly light sleeves and trousers dilute the chest focus compared with black. Layer clearance is unmeasured.'],
    [[27, 17, 18, 14, 14], 'White sleeves and pale-grey joggers repeat the silver-grey shoulder panels beneath the blue torso. The controlled cool palette and horizontal ribs support the4 emblem; nearby light values soften the waist. Oversized volume is intentional, not evidence of fit.'],
    [[28, 19, 17, 14, 14], 'White Henley sleeves echo the pale panels against the black jogger base; the blue4 field is clearly isolated. Most buttons are concealed by the outer, so no extra neckline bonus is assumed. The free oversized hem and gathered legs cohere, although inner length and placket bulk are unknown.'],
    [[26, 17, 17, 14, 13], 'White Henley sleeves, blue horizontal ribs and pale beige utility legs form a restrained cool/warm composition. The badge is readable, but the pale lower field shares attention. The concealed placket adds possible layer bulk rather than automatic interest; real lengths remain unknown.'],
    [[27, 17, 17, 14, 14], 'White Henley sleeves and grey joggers echo the pale shoulder panels around blue. Horizontal ribs carry the visible surface detail; the covered button line is not scored as a second focal feature. The cool tonal lower half is softer than black and hem clearance is unverified.'],
    [[27, 18, 18, 13, 14], 'Silver-grey vertical-rib sleeves repeat the pale shoulder stripe while black anchors the blue torso. Different rib directions are visible at the sleeve boundary without adding another hue. A convincing graphic layer, limited by possible competing surface lines and unmeasured oversized-inner bulk.'],
    [[25, 16, 18, 13, 13], 'Grey ribbed sleeves and pale beige joggers introduce quiet warm/cool support around blue. Two rib directions and cargo flaps offer structure but slightly compete with the chest badge; the light lower field weakens the top focus. Actual sleeve clearance and dye separation are unknown.'],
    [[26, 16, 18, 13, 14], 'Grey ribbed sleeves and grey joggers make a tonal frame around the blue4 torso. The colour story is clear, though close sleeve/trouser values and crossing rib directions are busier than smooth white over black. Broad free hems and gathered legs remain coherent; exact drape is unknown.'],
  ],
  'ben-ten-classic': [
    [[28, 19, 18, 13, 15], 'The cream outer and black centre stripe continue into true-black Henley sleeves, with olive-green joggers providing the sole muted colour below. The black stripe remains uninterrupted and the rear applique is not invented on the chest. Loose untucked layers and gathered utility legs clearly express the requested Classic direction; actual pocket design and inner clearance remain approximate.'],
    [[27, 19, 17, 14, 15], 'Cream and black upper colour blocking sits above muted olive-green cargo denim. Black sleeves extend the centre stripe without charcoal dilution, while denim pockets add grounded surface contrast. The oversized free hem can dominate straighter cargo legs and obscure upper pockets; actual denim drape and layer clearance are unknown.'],
  ],
  'ben-ten-omniverse': [
    [[28, 18, 17, 13, 15], 'Emerald panel lines and the white10 lead against a black outer, black Henley sleeves and black cargo denim. The dark column preserves the costume graphic while denim pockets supply secondary texture. Straight legs are less voluminous than the oversized shirt; dark cloth separation and inner bulk remain unknown.'],
    [[28, 18, 18, 12, 15], 'Green stripes and the white10 are the only bright accents in the black outer, black sleeves and black-jogger column. Oversized upper volume and baggy gathered legs support the playful utility direction. Tonal black surfaces can merge; the emblem rather than imagined fabric contrast carries the hierarchy.'],
    [[26, 17, 18, 12, 14], 'Green and white chest graphics lead over black sleeves and warm brown joggers. Brown adds a second earthy field without competing saturation, but the green/brown division is less graphic than all black. The free oversized hem and gathered legs agree; true dye balance and Henley clearance remain unmeasured.'],
  ],
  'albedo-omniverse': [
    [[27, 18, 17, 13, 15], 'Black Henley sleeves continue the black outer above black cargo denim, leaving the muted red stripe and mirrored white10 to lead. Utility denim supports the villain-inspired graphic rather than supplying another accent. Straight legs may read narrower than the oversized torso; dark fabric separation and concealed placket bulk are uncertain.'],
    [[27, 18, 18, 12, 15], 'Black sleeves and black baggy joggers make a dark frame for the maroon stripe and reversed10. Gathered lower volume balances the loose untucked half sleeve. Minimal tonal separation makes the graphic decisive, not the number of black garments; real cloth and inner length remain unknown.'],
    [[25, 16, 18, 12, 14], 'Black sleeves keep the red/white torso graphic clear above warm brown joggers. Brown and maroon share warmth, reducing the sharpness of the dark costume palette. Relaxed volumes cohere, but close warm depths and unverified layer clearance limit the result.'],
    [[27, 18, 17, 14, 15], 'Black sleeves and the black/maroon torso separate from charcoal cargo denim without introducing another hue. The reversed white10 and red stripe remain the graphic focus, while grey denim provides more value separation than black. Straight cargo legs restrain the oversized upper; actual denim drape and concealed Henley bulk remain unknown.'],
    [[26, 17, 18, 12, 14], 'Smooth charcoal sleeves introduce a modest value step between the black outer and black cargo denim. The maroon stripe and mirrored emblem still lead; the sleeve boundary is intentionally softer than red. Straight utility legs restrain the oversized upper volume, with actual dye separation and bulk unknown.'],
    [[26, 17, 19, 12, 14], 'Charcoal sleeves separate gently from black while black gathered joggers continue the dark base. The red stripe remains the single coloured field, and baggy legs echo the oversized half sleeve. The tonal boundary is quieter than the graphic suggests; real inner volume is unmeasured.'],
    [[24, 15, 19, 12, 13], 'Charcoal sleeves and warm brown joggers surround a black-and-maroon torso with several close dark fields. The reversed white10 remains the clear light focus, but the warm/cool dark transitions are less resolved. Broad gathered legs balance the oversized shirt; exact depth and drape remain unknown.'],
    [[26, 17, 18, 13, 14], 'Smooth charcoal sleeves repeat the charcoal cargo denim around the black-and-maroon torso. The tonal frame supports the reversed white10, with denim pockets supplying surface contrast rather than another colour. The inner-to-outer boundary is subtle; oversized-inner clearance, hem length and actual grey matching remain unknown.'],
    [[26, 17, 18, 13, 14], 'Fine charcoal vertical ribs distinguish the sleeves from the black outer above black cargo denim. The red panel and reversed10 stay primary while ribs and denim pockets add supporting structure. Close dark values soften separation, and visible sleeve ribbing can compete at short range; dimensions are unknown.'],
    [[26, 17, 19, 13, 14], 'Charcoal ribbed sleeves step away from the black torso and black gathered joggers without adding hue. Red/white graphics lead, with fine sleeve lines and cargo flaps as secondary detail. The broad upper/lower volumes cohere, though real cloth separation and layer bulk are uncertain.'],
    [[24, 15, 19, 13, 13], 'Charcoal vertical ribs, black torso and warm brown joggers create a layered dark-neutral palette under the maroon stripe. Texture helps separate the fields but also competes with the reversed chest graphic. Gathered utility legs support volume; true dye contrast and inner clearance remain unverified.'],
    [[26, 17, 18, 14, 14], 'Charcoal ribbed sleeves and charcoal cargo denim form a tonal surround for black and maroon. Fine sleeve lines and denim weave provide controlled dark-surface separation while the white reversed10 leads. Ribbing and cargo flaps add secondary detail, not an automatic bonus; real layer clearance and drape remain uncertain.'],
    [[27, 18, 18, 12, 14], 'Brick-red smooth sleeves visibly repeat but do not exactly match the deeper maroon panel over black cargo denim. The white reversed10 remains readable; the brighter sleeves share focal weight with it. Oversized upper cloth against straight utility legs is credible, with actual reds and layer bulk unknown.'],
    [[27, 18, 19, 12, 14], 'Brick-red sleeves extend the red family around a black torso and black gathered legs. The repeated accent makes the layering explicit while the white emblem supplies a light point. Brighter sleeves can compete with the chest stripe; broad silhouettes cohere without proving tuck-free clearance.'],
    [[25, 16, 19, 12, 13], 'Brick-red sleeves, deeper maroon stripe and warm brown joggers create several warm fields around black. The mirrored white10 remains the light focus, but red sleeves and brown pockets share attention. Relaxed volumes are coherent; exact dye harmony and oversized-inner bulk remain unknown.'],
    [[27, 18, 18, 13, 14], 'Brick-red sleeves repeat the deeper maroon stripe above neutral charcoal cargo denim. Grey denim gives the red family a quieter support than brown, though brighter sleeves share attention with the mirrored white10. Straight utility legs temper the free oversized top; exact reds and unknown inner bulk limit confidence.'],
    [[28, 19, 17, 13, 15], 'Maroon Henley sleeves closely echo the outer stripe above black cargo denim, giving one repeated accent and a sharp white reversed emblem. The mostly concealed placket earns no invented detail bonus. A convincing costume palette, though straighter denim and unknown inner bulk can change the oversized balance.'],
    [[28, 19, 18, 12, 15], 'Maroon sleeves repeat the stripe while black baggy joggers extend the dark outer field. The reversed white10 has a clean focal role and gathered lower volume balances the free oversized hem. Strong controlled Albedo character; exact maroon matching and hidden Henley-placket bulk remain unverified.'],
    [[26, 17, 18, 12, 14], 'Maroon sleeves and warm brown gathered joggers make an earthy red/brown relationship around the black torso. Repeating the stripe is more controlled than brighter red sleeves, but brown shares colour attention. Loose utility volume cohere; true dyes, concealed button bulk and actual drape are unknown.'],
    [[28, 19, 17, 14, 15], 'Maroon Henley sleeves repeat the stripe over charcoal cargo denim, keeping one coloured accent and a sharp reversed white10. Grey denim separates the loose black torso from the straight lower silhouette while utility pockets support the costume character. The wrist device, red projection and model pose earn no points; exact maroon matching, hidden placket bulk and actual fit remain unknown.'],
  ],
};

export const cosplayEntries: OnboardedEntry[] = products.map(garment => {
  const look = cosplayLookFor(garment.id);
  return { garment, compositions: Object.fromEntries(look ? look.innerIds.flatMap((innerId, innerIndex) =>
    look.bottomIds.map((bottomId, bottomIndex) => {
      const [points, note] = judgments[look.id][innerIndex * look.bottomIds.length + bottomIndex];
      return [`${innerId}--${bottomId}--outer-${look.outerId}`, {
        recommendation: { title: `${look.name} / ${innerId} / ${bottomId}`, reason: note, score: 0, status: 'held', mood: 'statement',
          principle: 'The owner-defined named cosplay, full sleeves beneath a free half-sleeve hem',
          focalPoint: look.id === 'ben-ten-classic' ? 'Cream and black colour blocking; back applique' : 'The chest emblem and its panel colours' },
        assessment: { points, note, version: 'valet-fashion-v30-cosplay', reviewed: '2026-12-22', reviewer: 'Copilot / gpt-6.1-sol',
          evidence: '34 individually authored composition judgments using the 30/20/20/15/15 rubric. Owner-supplied product views and explicit sleeve/bottom/untucked restrictions, including the later Albedo charcoal-cargo-jeans addition; unknown size, fibre, dye calibration, layer clearance and personal fit. Model pose, Omnitrix prop, red projection, backdrop and footwear earn no points. No personal rating or dedicated exact-outfit editorial eligibility inferred. Reusable style photographs retain approximate inner construction, cargo pockets and leg width.' },
      }];
    })) : []) };
});
