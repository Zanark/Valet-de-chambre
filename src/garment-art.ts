import { wardrobe } from './wardrobe';
import collaredProducts from './collared-shirts-products.json' with { type: 'json' };
import { oliveRibbedShacketId } from './olive-ribbed-shacket-data';
import { poloProductFor } from './polo-data';
import { isSuppliedTraditionalReference } from './traditional-wear-data';
import { businessCasualBracesRole } from './business-casual-braces-data';

const ownerImages = new Set(collaredProducts.garments
  .filter(product => 'fixedPhotograph' in product && product.fixedPhotograph)
  .map(product => product.id));

export function garmentPhotoDescription(id: string): string {
  if (id === oliveRibbedShacketId) return 'Photo-derived garment reference with reconstructed sleeve ends';
  if (isSuppliedTraditionalReference(id)) return 'Supplied traditional garment reference';
  if (businessCasualBracesRole(id)) return 'Owner-supplied garment image';
  return ownerImages.has(id) || poloProductFor(id) ? 'Owner-supplied garment image' : 'Generated product approximation';
}

export function garmentImageName(id: string): string {
  return wardrobe.some(garment => garment.id === id) ? `garments/outlined/${id}` : id;
}
