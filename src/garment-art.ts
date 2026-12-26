import { wardrobe } from './wardrobe';
import collaredProducts from './collared-shirts-products.json' with { type: 'json' };
import { oliveRibbedShacketId } from './olive-ribbed-shacket-data';
import { poloProductFor } from './polo-data';
import { isSuppliedTraditionalReference } from './traditional-wear-data';
import { businessCasualBracesRole } from './business-casual-braces-data';

export const goldAccentsProductLimits = 'Pressed garment approximation based on the supplied ivory-and-gold reference. Individual floral placement and details differ; not a photograph of the actual garment or evidence of fit.';

const ownerImages = new Set(collaredProducts.garments
  .filter(product => 'ownerSupplied' in product && product.ownerSupplied)
  .map(product => product.id));

export function garmentPhotoDescription(id: string): string {
  if (id === oliveRibbedShacketId) return 'Pressed garment approximation with reconstructed sleeve ends';
  if (id === 'gold-accents-kurta') return 'Pressed Gold Accents garment approximation; floral detail may differ';
  if (isSuppliedTraditionalReference(id)) return 'Supplied traditional garment reference';
  if (id === 'mint-dress-shirt') return 'Pressed garment approximation based on the supplied product';
  if (businessCasualBracesRole(id) || poloProductFor(id)) return 'Garment cutout from the supplied product image';
  return ownerImages.has(id) ? 'Garment cutout from the supplied product image' : 'Generated product approximation';
}

export function garmentImageName(id: string): string {
  return wardrobe.some(garment => garment.id === id) ? `garments/outlined/${id}` : id;
}
