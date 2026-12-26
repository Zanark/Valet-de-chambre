import type { OnboardedEntry } from './garment-onboarding';
import type { Garment, Outfit, Recommendation } from './wardrobe';

export const oliveRibbedShacketId = 'olive-ribbed-shacket';
export const oliveRibbedShacket = {
  id: oliveRibbedShacketId, name: 'Olive ribbed shacket', category: 'outerwear', model: 'shacket',
  color: '#817d62', family: 'olive', texture: 'vertical-rib', neckline: 'spread', size: null,
  detail: 'Owned muted olive shacket. Full sleeves and vertical ribbed texture confirmed by the owner. Spread collar, light full-front buttons, chest yoke seam, two flap chest pockets and curved hem. The reference crops both sleeve ends; cuff construction, size, fibre and fit are unknown.',
} satisfies Garment;

export const oliveRibbedShacketEntry: OnboardedEntry = { garment: oliveRibbedShacket, compositions: {} };

export const oliveRibbedProductLimits = 'Pressed garment approximation based on the original product reference. The source cropped the sleeve ends; exact cuff construction, colour, fibre and fit are not established.';
export const oliveRibbedPreviewLimits = 'Reused open corduroy shacket photograph. The olive colour is approximate; the photographed rib spacing, seams, pockets, buttons, cuffs and fit do not reproduce the selected shacket exactly.';

export function oliveRibbedShacketRecommendation(inner: Garment, bottom: Garment): Omit<Recommendation, keyof Outfit> {
  return {
    title: `${oliveRibbedShacket.name} over ${inner.name} / ${bottom.name}`,
    mood: 'everyday', score: 0, status: 'held',
    reason: `Open olive ribbed shacket over the tucked ${inner.name} with ${bottom.name}. Vertical ribs, light buttons and paired flap pockets describe the selected outer; exact fit and a separate fashion assessment are not implied.`,
    principle: 'Tucked inner framed by the open, untucked full-sleeve outer',
    focalPoint: 'Muted olive ribbing and the paired chest pockets',
  };
}
