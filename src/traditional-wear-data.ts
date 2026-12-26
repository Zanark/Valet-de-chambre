import type { OnboardedEntry } from './garment-onboarding';
import type { Garment, Outfit, Recommendation } from './wardrobe';

export const traditionalStyleId = 'indian-traditional-wear';
export const traditionalStyleName = 'Indian Traditional Wear';
export const aquaMintKurtaId = 'cyan-silver-dupatta-kurta';
export const silverGrayDupattaId = 'silver-gray-dupatta';
export const silverGreyLinenTrousersId = 'cyan-silver-dupatta-trousers';
export const legacyAquaDupattaKey = `${aquaMintKurtaId}--${silverGreyLinenTrousersId}`;
export const aquaDupattaCombinationKey = `${aquaMintKurtaId}--${silverGrayDupattaId}--${silverGreyLinenTrousersId}`;
export const traditionalOverview = {
  name: 'styles/indian-traditional-diwali-v1',
  alt: 'Diwali style overview only: a fictional adult Indian man offers a box of kaju katli, wearing an untucked Yellow Kurta and beige pleated joggers, with lit diyas behind him.',
};

const garments = [
  { id: 'black-kurta', name: 'Black Kurta', category: 'top', model: 'kurta', neckline: 'mandarin', color: '#222126', family: 'black', size: null,
    detail: 'Owned black full-sleeved kurta with a stand collar, short decorative placket, knee-length side-vented hem and tonal diamond texture with small reflective details. Black Pajama is its original pairing. Product depiction is approximate; size, fibre and fit are unknown.' },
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
  { id: 'gold-accents-kurta', name: 'Gold Accents', category: 'top', model: 'kurta', neckline: 'mandarin', color: '#e8dfcd', family: 'white', size: null,
    detail: 'Ivory full-sleeved kurta with warm gold floral motifs, a stand collar, a short button placket and side vents. The supplied front view does not identify the pattern technique. Originally pictured with Matching Ivory Trousers. Size, fibre and fit are unknown.' },
  { id: 'gold-accents-trousers', name: 'Matching Ivory Trousers', category: 'bottom', model: 'traditional-bottom', color: '#e4dac7', family: 'white', size: null,
    detail: 'Plain warm ivory trousers from the pictured Gold Accents set, with a flat front waistband, a visible fly and narrow open hems. Size, fibre and fit are unknown.' },
  { id: aquaMintKurtaId, name: 'Aqua-Mint Kurta', category: 'top', model: 'kurta', neckline: 'mandarin', color: '#76bdc1', family: 'blue', size: null,
    detail: 'Light aqua-mint kurta with a stand collar, a short button placket, roll-tab cuffs and a side-vented hem. Its silver-gray dupatta is a separate optional piece. Size, fibre and fit are unknown.' },
  { id: silverGreyLinenTrousersId, name: 'Silver-Grey Linen Trousers', category: 'bottom', model: 'traditional-bottom', color: '#d4d0ca', family: 'grey', size: null,
    detail: 'Owned standalone pale silver-grey trousers in owner-confirmed linen with a relaxed fit. The front reference shows a flat waistband, a visible fly and open hems. The product image approximates the fuller leg; size, linen weight, exact dimensions and personal fit are unknown.' },
  { id: silverGrayDupattaId, name: 'Silver-Gray Dupatta', category: 'accessory', model: 'dupatta', color: '#c9c9c2', family: 'grey', size: null,
    detail: 'Owned silver-gray dupatta with a light woven appearance, soft folds and small drop-fringe ornaments. Optional with the specified kurta pairings, not with sherwanis. Size and fibre are unknown.' },
] satisfies Garment[];

export const traditionalEntries: OnboardedEntry[] = garments.map(garment => ({ garment, compositions: {} }));
const suppliedReferences = new Set(['mehendi-kurta', 'full-size-sherwani', 'burgundy-sherwani-trousers',
  'vest-jacket-sherwani', 'pink-sherwani-trousers', 'gold-accents-kurta', 'gold-accents-trousers',
  aquaMintKurtaId, silverGreyLinenTrousersId, silverGrayDupattaId]);
export const isSuppliedTraditionalReference = (id: string) => suppliedReferences.has(id);

const silverGreyLinenRecipes = [
  { id: 'black-kurta-silver-grey-linen', topId: 'black-kurta', bottomId: silverGreyLinenTrousersId, direction: 'Matte black mojari and short textured curls.' },
  { id: 'mehendi-kurta-silver-grey-linen', topId: 'mehendi-kurta', bottomId: silverGreyLinenTrousersId, direction: 'Tan jutti and loose side-swept waves.' },
  { id: 'gold-accents-silver-grey-linen', topId: 'gold-accents-kurta', bottomId: silverGreyLinenTrousersId, direction: 'Warm tan mojari and a softly combed side part.' },
] as const;
export type SilverGreyLinenRecipeId = typeof silverGreyLinenRecipes[number]['id'];

export const traditionalRecipes = [
  { id: 'black-kurta-set', topId: 'black-kurta', bottomId: 'black-kurta-pajama', direction: 'Matte black mojari and short textured curls.' },
  { id: 'yellow-kurta-beige', topId: 'yellow-kurta', bottomId: 'beige-pleated-joggers', direction: 'Dark brown mojari and a softly waved side part.' },
  { id: 'mehendi-kurta-black', topId: 'mehendi-kurta', bottomId: 'black-pleated-joggers', direction: 'Black jutti and a swept-back textured top.' },
  { id: 'mehendi-kurta-beige', topId: 'mehendi-kurta', bottomId: 'beige-pleated-joggers', direction: 'Tan jutti and loose side-swept waves.' },
  { id: 'full-size-sherwani-set', topId: 'full-size-sherwani', bottomId: 'burgundy-sherwani-trousers', direction: 'Dark burgundy mojari and polished combed-back hair.' },
  { id: 'vest-jacket-sherwani-set', topId: 'vest-jacket-sherwani', bottomId: 'pink-sherwani-trousers', direction: 'Ivory jutti and soft brushed-back waves.' },
  { id: 'gold-accents-set', topId: 'gold-accents-kurta', bottomId: 'gold-accents-trousers', direction: 'Warm tan mojari and a softly combed side part.' },
  { id: 'cyan-silver-dupatta-set', topId: aquaMintKurtaId, bottomId: silverGreyLinenTrousersId, direction: 'Pewter-grey jutti and short swept-back waves.' },
  ...silverGreyLinenRecipes,
] as const;

export const traditionalRecipeFor = (topId: unknown, bottomId: unknown) =>
  traditionalRecipes.find(recipe => recipe.topId === topId && recipe.bottomId === bottomId);
const topIds = new Set<string>(traditionalRecipes.map(recipe => recipe.topId));
const kurtaIds = new Set<string>(garments.filter(garment => garment.model === 'kurta').map(garment => garment.id));
export const isTraditionalTop = (id: string) => topIds.has(id);
export const isTraditionalKurta = (id: string) => kurtaIds.has(id);

export const isLegacyAquaPair = ({ topId, bottomId }: Pick<Outfit, 'topId' | 'bottomId'>) =>
  topId === aquaMintKurtaId && bottomId === silverGreyLinenTrousersId;

export function traditionalAccessory(outfit: Outfit): typeof silverGrayDupattaId | undefined {
  // Stored aqua pairs with no accessory field predate the split and wore the dupatta.
  return outfit.accessoryId === silverGrayDupattaId || (outfit.accessoryId === undefined && isLegacyAquaPair(outfit))
    ? silverGrayDupattaId : undefined;
}

export function traditionalRecommendation(top: Garment, bottom: Garment, accessory?: Garment): Omit<Recommendation, keyof Outfit> {
  return {
    title: `${top.name}${accessory ? ` / ${accessory.name}` : ''} / ${bottom.name}`, status: 'held', score: 0, mood: 'statement',
    reason: `${top.name} stays untucked with ${bottom.name}${accessory ? ` and the ${accessory.name}` : ''}. ${bottom.id === silverGreyLinenTrousersId
      ? 'The linen trousers are a standalone relaxed-fit choice.' : "This follows the owner's exact pairing."} Fashion assessment remains separate.`,
    principle: 'Keep the traditional silhouette and the specified pieces',
    focalPoint: top.name,
  };
}
