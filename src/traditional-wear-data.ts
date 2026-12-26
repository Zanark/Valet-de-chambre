import type { OnboardedEntry } from './garment-onboarding';
import type { Garment, Outfit, Recommendation } from './wardrobe';

export const traditionalStyleId = 'indian-traditional-wear';
export const traditionalStyleName = 'Indian Traditional Wear';
export const traditionalOverview = {
  name: 'styles/indian-traditional-diwali-v1',
  alt: 'Diwali style overview only: a fictional adult Indian man offers a box of kaju katli, wearing an untucked Yellow Kurta and beige pleated joggers, with lit diyas behind him.',
};

const garments = [
  { id: 'black-kurta', name: 'Black Kurta', category: 'top', model: 'kurta', neckline: 'mandarin', color: '#222126', family: 'black', size: null,
    detail: 'Owned black full-sleeved kurta with a stand collar, short decorative placket, knee-length side-vented hem and tonal diamond texture with small reflective details. Paired with Black Pajama. Product depiction is approximate; size, fibre and fit are unknown.' },
  { id: 'black-kurta-pajama', name: 'Black Pajama', category: 'bottom', model: 'traditional-bottom', color: '#252426', family: 'black', size: null,
    detail: 'Owned black pajama accompanying the Black Kurta. Gathered drawstring waist, generous front pleats and ankle-narrowing drape in the references. Not joggers or cargo trousers. Size, fibre and fit are unknown.' },
  { id: 'yellow-kurta', name: 'Yellow Kurta', category: 'top', model: 'kurta', neckline: 'mandarin', color: '#e5ad27', family: 'yellow', size: null,
    detail: 'Owned golden-yellow full-sleeved stand-collar kurta with a short chest placket, tonal diamond texture, knee-length hem and side vents. No pajama is included; wear with the owned beige pleated joggers only. Size, fibre and fit are unknown.' },
  { id: 'mehendi-kurta', name: 'Mehendi Kurta', category: 'top', model: 'kurta', neckline: 'mandarin', color: '#56523a', family: 'olive', size: null,
    detail: 'Owned mehendi-olive kurta. The owner specifies the Black Kurta style and supplied a colour and construction approximation, not an actual garment photograph. Stand collar, full sleeves and a short placket as referenced. Size, fibre and fit are unknown.' },
  { id: 'full-size-sherwani', name: 'Full Size Sherwani', category: 'top', model: 'sherwani', neckline: 'mandarin', color: '#663346', family: 'maroon', size: null,
    detail: 'Owned burgundy long sherwani with a standing collar, full front closure, full sleeves and tonal geometric detailing. Use its matching burgundy trousers only. The pictured brooch is not separate inventory. Size, fibre and fit are unknown.' },
  { id: 'burgundy-sherwani-trousers', name: 'Matching Burgundy Trousers', category: 'bottom', model: 'traditional-bottom', color: '#682f44', family: 'maroon', size: null,
    detail: 'Burgundy trousers belonging to the Full Size Sherwani set. The supplied reference shows belt loops, a clean front crease and narrow open hems. Size, fibre and fit are unknown.' },
  { id: 'vest-jacket-sherwani', name: 'Vest Jacket Sherwani', category: 'top', model: 'sherwani', neckline: 'mandarin', color: '#e8b6b0', family: 'pink', size: null,
    detail: 'The supplied pink upper ensemble: a patterned sleeveless buttoned vest over a plain full-sleeved long kurta. Kept together as one top selection; no claim that the layers are sewn together or available separately. Size, fibre and fit are unknown.' },
  { id: 'pink-sherwani-trousers', name: 'Matching Pink Trousers', category: 'bottom', model: 'traditional-bottom', color: '#ebbbb3', family: 'pink', size: null,
    detail: 'Pink trousers belonging to the Vest Jacket Sherwani set. The supplied reference shows belt loops, a plain front and narrow open hems. Size, fibre and fit are unknown.' },
] satisfies Garment[];

export const traditionalEntries: OnboardedEntry[] = garments.map(garment => ({ garment, compositions: {} }));
const suppliedReferences = new Set(['mehendi-kurta', 'full-size-sherwani', 'burgundy-sherwani-trousers',
  'vest-jacket-sherwani', 'pink-sherwani-trousers']);
export const isSuppliedTraditionalReference = (id: string) => suppliedReferences.has(id);

export const traditionalRecipes = [
  { id: 'black-kurta-set', topId: 'black-kurta', bottomId: 'black-kurta-pajama', direction: 'Matte black mojari and short textured curls.' },
  { id: 'yellow-kurta-beige', topId: 'yellow-kurta', bottomId: 'beige-pleated-joggers', direction: 'Dark brown mojari and a softly waved side part.' },
  { id: 'mehendi-kurta-black', topId: 'mehendi-kurta', bottomId: 'black-pleated-joggers', direction: 'Black jutti and a swept-back textured top.' },
  { id: 'mehendi-kurta-beige', topId: 'mehendi-kurta', bottomId: 'beige-pleated-joggers', direction: 'Tan jutti and loose side-swept waves.' },
  { id: 'full-size-sherwani-set', topId: 'full-size-sherwani', bottomId: 'burgundy-sherwani-trousers', direction: 'Dark burgundy mojari and polished combed-back hair.' },
  { id: 'vest-jacket-sherwani-set', topId: 'vest-jacket-sherwani', bottomId: 'pink-sherwani-trousers', direction: 'Ivory jutti and soft brushed-back waves.' },
] as const;

export const traditionalRecipeFor = (topId: unknown, bottomId: unknown) =>
  traditionalRecipes.find(recipe => recipe.topId === topId && recipe.bottomId === bottomId);
const topIds = new Set<string>(traditionalRecipes.map(recipe => recipe.topId));
export const isTraditionalTop = (id: string) => topIds.has(id);

export function traditionalRecommendation(top: Garment, bottom: Garment): Omit<Recommendation, keyof Outfit> {
  return {
    title: `${top.name} / ${bottom.name}`, status: 'held', score: 0, mood: 'statement',
    reason: `${top.name} stays untucked with ${bottom.name}, following the owner's exact pairing. Fashion assessment remains separate.`,
    principle: 'Keep the traditional silhouette and the specified pieces',
    focalPoint: top.name,
  };
}

export function traditionalPreviewMetadata(recipe: { garmentIds: string[]; hem?: string | null; images?: unknown }) {
  const styling = recipe.garmentIds.length === 2 && traditionalRecipeFor(recipe.garmentIds[0], recipe.garmentIds[1]);
  if (recipe.images || !styling) return null;
  return {
    status: 'traditional-product-only', sourcePhoto: null, family: null, generatedImageFiles: 0,
    garmentIds: [...recipe.garmentIds], hem: recipe.hem ?? null,
    limits: 'Garment references only. The Yellow Kurta Diwali scene is the style thumbnail, not a worn outfit preview.',
    stylingDirection: `${styling.direction} Footwear is styling direction, not owned inventory.`,
  };
}
