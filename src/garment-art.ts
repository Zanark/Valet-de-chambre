import { wardrobe } from './wardrobe';
import collaredProducts from './collared-shirts-products.json' with { type: 'json' };
import { oliveRibbedShacketId } from './olive-ribbed-shacket-data';
import { poloProductFor } from './polo-data';
import { isSuppliedTraditionalReference, silverGreyLinenTrousersId } from './traditional-wear-data';
import { businessCasualBracesRole } from './business-casual-braces-data';
import { brownStraightJeansId } from './brown-straight-fit-jeans';
import { blackSwordsmanGraphicTeeId } from './black-swordsman-graphic-tee-assessments';
import { graphicTeeSupplementaryBack } from './graphic-tees-data';
import { accessoryProductName, bodyAccessoryFor } from './body-accessories';

export const goldAccentsProductLimits = 'Pressed garment approximation based on the supplied ivory-and-gold reference. Individual floral placement and details differ; not a photograph of the actual garment or evidence of fit.';
export const silverGreyLinenProductLimits = 'Pressed garment-only approximation derived from the supplied silver-grey trouser reference, with fuller legs to represent the owner-confirmed relaxed linen cut. Not an actual garment photograph or evidence of linen weave, size or personal fit.';

const ownerImages = new Set([
  ...collaredProducts.garments
    .filter(product => 'ownerSupplied' in product && product.ownerSupplied)
    .map(product => product.id),
  'black-padded-cycling-shorts', 'black-bandana', 'black-arm-sleeves',
  'navy-adidas-shorts', 'lilac-relaxed-shorts', 'white-waffle-texture-shorts',
  'white-athletic-shorts', 'black-active-shorts', 'navy-jersey-shorts', 'heather-grey-shorts',
  'grey-striped-ankle-socks', 'navy-blue-ankle-socks', 'black-adidas-ankle-socks', 'black-striped-ankle-socks',
  'dark-grey-artengo-ankle-socks', 'heather-grey-ankle-socks', 'white-grey-ankle-socks', 'orange-grip-ankle-socks',
  'grey-striped-crew-socks', 'white-crew-socks', 'navy-ribbed-crew-socks', 'cream-ribbed-crew-socks', 'olive-ribbed-crew-socks',
  'black-jockey-crew-socks', 'navy-jockey-crew-socks', 'grey-jockey-crew-socks', 'navy-adidas-crew-socks', 'off-white-adidas-crew-socks',
  'black-adidas-crew-socks', 'brown-adidas-crew-socks', 'charcoal-ribbed-crew-socks', 'beige-ribbed-crew-socks',
  'white-crocodile-crew-socks', 'black-ribbed-crew-socks',
  'konoha-head-band', 'white-ediko-cap', 'black-ediko-cap',
  'hook-belt', 'nylon-belt', 'matte-black-leather-belt', 'stretch-belt', 'glossy-buckle-leather-belt',
  'black-knee-sleeves', 'blue-black-fitness-gloves', 'green-emblem-wrist-support-band',
  'grey-melange-quarter-zip-jersey', 'ochre-yellow-quarter-zip-jersey',
  'black-performance-tee', 'navy-blue-panel-jersey', 'turquoise-navy-jersey',
  'neon-green-athletic-jersey', 'red-adidas-cotton-athletic-jersey',
  'red-adidas-three-stripe-athletic-jersey', 'orange-adidas-training-jersey', 'black-batman-athletic-tee',
  'black-cuffed-athletic-joggers', 'black-active-joggers', 'black-lounge-joggers', 'black-side-stripe-athletic-joggers',
  'brown-sneakers', 'black-sneakers', 'dark-grey-sneakers', 'white-sneakers',
  'white-grey-mid-top-sneakers', 'beige-chunky-sneakers', 'black-glitter-mojari', 'beige-glitter-mojari',
  'beige-leaf-green-mid-top-sneakers',
  'black-high-top-sneakers',
  'navy-wide-leg-sweatpants', 'black-wide-leg-sweatpants', 'light-grey-wide-leg-sweatpants', 'olive-wide-leg-sweatpants',
  'heather-grey-half-sleeve', 'black-acid-wash-oversized-tee',
  blackSwordsmanGraphicTeeId,
  'microsoft-hackathon-graphic-tee', 'faaaaaah-graphic-tee', 'lavender-chill-out-graphic-tee', 'unreal-engine-graphic-tee',
]);

export function garmentPhotoDescription(id: string): string {
  if (bodyAccessoryFor(id)) return 'Accessory-only product reference';
  if (id === oliveRibbedShacketId) return 'Garment cutout from the supplied product image';
  if (id === 'yellow-floral-bandana') return 'Floral material preview on the black bandana drape';
  if (id === 'shirt-tucker-belt' || id === 'back-support-belt') return 'Garment-only product approximation';
  if (['bewakoof-brown-athletic-joggers', 'bewakoof-blue-athletic-joggers', 'black-paisley-athletic-joggers', 'black-chunky-sneakers'].includes(id))
    return 'Garment-only product reference derived from the supplied image';
  if (id === 'gold-accents-kurta') return 'Pressed Gold Accents garment approximation; floral detail may differ';
  if (id === silverGreyLinenTrousersId) return 'Pressed relaxed-fit linen trouser approximation';
  if (id === brownStraightJeansId) return 'Recoloured plain straight-leg denim product approximation';
  if (isSuppliedTraditionalReference(id)) return 'Supplied traditional garment reference';
  if (id === 'mint-dress-shirt') return 'Pressed garment approximation based on the supplied product';
  if (businessCasualBracesRole(id) || poloProductFor(id)) return 'Garment cutout from the supplied product image';
  return ownerImages.has(id) ? 'Garment cutout from the supplied product image' : 'Generated product approximation';
}

export function garmentImageName(id: string): string {
  if (bodyAccessoryFor(id)) return accessoryProductName(id);
  return wardrobe.some(garment => garment.id === id) ? `garments/outlined/${id}` : id;
}

export function garmentCollectionPhoto(id: string): { name: string; alt?: string } {
  if (id === blackSwordsmanGraphicTeeId) return {
    name: `garments/collection/${id}`,
    alt: 'Berserk Black Swordsman graphic tee: front at left and back at right, retaining the original sleeve overlap.',
  };
  return { name: garmentImageName(id) };
}

export function garmentBackReferenceName(id: string): string | undefined {
  if (graphicTeeSupplementaryBack(id)) return `garments/back/${id}`;
}
