import { wardrobe } from './wardrobe';
import collaredProducts from './collared-shirts-products.json' with { type: 'json' };

export function garmentImageName(id: string): string {
  if (!wardrobe.some(garment => garment.id === id)) return id;
  const revisedProduct = collaredProducts.garments.find(garment => garment.id === id);
  return revisedProduct
    ? revisedProduct.editions.opaque.path.replace(/^editorial\//, '').replace(/\.webp$/, '')
    : `garments/outlined/${id}`;
}
