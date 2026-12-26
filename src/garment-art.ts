import { wardrobe } from './wardrobe';
import collaredProducts from './collared-shirts-products.json' with { type: 'json' };

const ownerImages = new Set(collaredProducts.garments
  .filter(product => 'fixedPhotograph' in product && product.fixedPhotograph)
  .map(product => product.id));

export function garmentPhotoDescription(id: string): string {
  return ownerImages.has(id) ? 'Owner-supplied garment image' : 'Generated product approximation';
}

export function garmentImageName(id: string): string {
  return wardrobe.some(garment => garment.id === id) ? `garments/outlined/${id}` : id;
}
