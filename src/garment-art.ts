import { wardrobe } from './wardrobe';

export function garmentImageName(id: string): string {
  return wardrobe.some(garment => garment.id === id) ? `garments/outlined/${id}` : id;
}
