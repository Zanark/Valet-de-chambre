import type { Garment } from './wardrobe';
import { cosplayGarmentIds } from './cosplay-data';
import { brownStraightJeansId } from './brown-straight-fit-jeans';
import { isInventoryOnlyCategory } from './inventory-category';

export const collectionCategories = [
  { id: 'all', label: 'All pieces' },
  { id: 'top', label: 'Tops' },
  { id: 'bottom', label: 'Bottoms' },
  { id: 'accessory', label: 'Haberdashery' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'athletic', label: 'Athletic' },
  { id: 'footwear', label: 'Footwear' },
  { id: 'other', label: 'Others' },
] as const;
export type CollectionCategory = typeof collectionCategories[number]['id'];
export const collectionTypes = [
  { id: 'oversized-full-sleeves', label: 'Oversized full sleeves', category: 'top' },
  { id: 'ribbed-full-sleeves', label: 'Ribbed full sleeves', category: 'top' },
  { id: 'henley', label: 'Henley', category: 'top' },
  { id: 'mandarin-collar', label: 'Mandarin Collar Full Sleeve Shirts', category: 'top' },
  { id: 'colored-shirts', label: 'Colored Shirts', category: 'top' },
  { id: 'oversized-polo-shirts', label: 'Oversized Polo Shirts', category: 'top' },
  { id: 'indian-traditional-wear', label: 'Indian Traditional Wear', category: 'top' },
  { id: 'oversized-half-sleeves', label: 'Oversized half sleeves', category: 'top' },
  { id: 'hoodies', label: 'Hoodies', category: 'top' },
  { id: 'sweatshirts', label: 'Sweatshirts', category: 'top' },
  { id: 'shackets', label: 'Shackets', category: 'top' },
  { id: 'jackets', label: 'Jackets', category: 'top' },
  { id: 'cosplay', label: 'Cosplay', category: 'top' },
  { id: 'cargo-joggers', label: 'Cargo joggers', category: 'bottom' },
  { id: 'sweatpants', label: 'Sweatpants', category: 'bottom' },
  { id: 'pleated-joggers', label: 'Pleated Joggers', category: 'bottom' },
  { id: 'carpenter-jeans', label: 'Carpenter jeans', category: 'bottom' },
  { id: 'cargo-jeans', label: 'Cargo jeans', category: 'bottom' },
  { id: 'cargo-trousers', label: 'Cargo trousers', category: 'bottom' },
  { id: 'straight-joggers', label: 'Straight joggers', category: 'bottom' },
  { id: 'painters-jeans', label: 'Painters jeans', category: 'bottom' },
  { id: 'wide-leg-jeans', label: 'Wide-leg jeans', category: 'bottom' },
  { id: 'straight-fit-jeans', label: 'Straight fit jeans', category: 'bottom' },
  { id: 'other-jeans', label: 'Jeans / cut unspecified', category: 'bottom' },
  { id: 'shorts', label: 'Shorts', category: 'bottom' },
  { id: 'traditional-bottoms', label: 'Traditional bottoms', category: 'bottom' },
  { id: 'tailored-trousers', label: 'Tailored trousers', category: 'bottom' },
  { id: 'business-casual-accessories', label: 'Tie & Suspenders', category: 'accessory' },
  { id: 'dupatta', label: 'Dupatta', category: 'accessory' },
  { id: 'belts', label: 'Belts', category: 'accessory' },
  { id: 'rings', label: 'Rings', category: 'accessories' },
  { id: 'watches', label: 'Watches', category: 'accessories' },
  { id: 'necklaces', label: 'Necklaces', category: 'accessories' },
  { id: 'sleeveless-vests', label: 'Sleeveless vests', category: 'other' },
  { id: 'jersey-vests', label: 'Jersey vests', category: 'other' },
  { id: 'boxer-shorts', label: 'Boxer shorts', category: 'other' },
  { id: 'casual-shorts', label: 'Shorts', category: 'other' },
  { id: 'ankle-socks', label: 'Ankle socks', category: 'other' },
  { id: 'full-length-socks', label: 'Full-length socks', category: 'other' },
  { id: 'headwear', label: 'Headwear', category: 'other' },
  { id: 'swimming-trunks', label: 'Swimming trunks', category: 'athletic' },
  { id: 'swimming-caps', label: 'Swimming caps', category: 'athletic' },
  { id: 'swimming-goggles', label: 'Swimming goggles', category: 'athletic' },
  { id: 'cycling-shorts', label: 'Cycling shorts', category: 'athletic' },
  { id: 'bandanas', label: 'Bandanas', category: 'athletic' },
  { id: 'arm-sleeves', label: 'Arm sleeves', category: 'athletic' },
  { id: 'back-support', label: 'Back support', category: 'athletic' },
  { id: 'knee-sleeves', label: 'Knee sleeves', category: 'athletic' },
  { id: 'fitness-gloves', label: 'Fitness gloves', category: 'athletic' },
  { id: 'wrist-support', label: 'Wrist support', category: 'athletic' },
  { id: 'quarter-zip-jerseys', label: 'Quarter-zip jerseys', category: 'athletic' },
  { id: 'athletic-short-sleeves', label: 'Short-sleeve tops', category: 'athletic' },
  { id: 'athletic-joggers', label: 'Joggers', category: 'athletic' },
  { id: 'sneakers', label: 'Sneakers', category: 'footwear' },
  { id: 'mojari', label: 'Mojari', category: 'footwear' },
] as const;
export type CollectionType = typeof collectionTypes[number]['id'];

export function garmentCollectionType(garment: Garment): CollectionType {
  if (garment.model === 'stitched-top') return 'oversized-full-sleeves';
  if (cosplayGarmentIds.has(garment.id)) return 'cosplay';
  switch (garment.model) {
    case 'hoodie': return 'hoodies';
    case 'sweatshirt': return 'sweatshirts';
    case 'mandarin-shirt': return 'mandarin-collar';
    case 'collared-popover-shirt':
    case 'collared-shirt': return 'colored-shirts';
    case 'polo-shirt': return 'oversized-polo-shirts';
    case 'kurta':
    case 'sherwani': return 'indian-traditional-wear';
    case 'traditional-bottom': return 'traditional-bottoms';
    case 'tailored-trousers': return 'tailored-trousers';
    case 'necktie':
    case 'suspenders': return 'business-casual-accessories';
    case 'dupatta': return 'dupatta';
    case 'ring': return 'rings';
    case 'watch': return 'watches';
    case 'necklace': return 'necklaces';
    case 'sleeveless-vest': return 'sleeveless-vests';
    case 'jersey-vest': return 'jersey-vests';
    case 'boxer-shorts': return 'boxer-shorts';
    case 'casual-shorts': return 'casual-shorts';
    case 'ankle-socks': return 'ankle-socks';
    case 'crew-socks': return 'full-length-socks';
    case 'headwear': return 'headwear';
    case 'belt': return 'belts';
    case 'swimming-trunks': return 'swimming-trunks';
    case 'swimming-cap': return 'swimming-caps';
    case 'swimming-goggles': return 'swimming-goggles';
    case 'cycling-shorts': return 'cycling-shorts';
    case 'bandana': return 'bandanas';
    case 'arm-sleeves': return 'arm-sleeves';
    case 'back-support': return 'back-support';
    case 'knee-sleeves': return 'knee-sleeves';
    case 'fitness-gloves': return 'fitness-gloves';
    case 'wrist-support': return 'wrist-support';
    case 'quarter-zip-jersey': return 'quarter-zip-jerseys';
    case 'athletic-short-sleeve': return 'athletic-short-sleeves';
    case 'athletic-joggers': return 'athletic-joggers';
    case 'sneakers': return 'sneakers';
    case 'mojari': return 'mojari';
    case 'shacket': return 'shackets';
    case 'jacket': return 'jackets';
    case 'short-sleeve': return 'oversized-half-sleeves';
    case 'graphic-tee': return 'oversized-half-sleeves';
    case 'long-sleeve': return garment.neckline === 'henley' ? 'henley'
      : garment.texture === 'vertical-rib' ? 'ribbed-full-sleeves' : 'oversized-full-sleeves';
    case 'cargo': return garment.texture === 'denim' ? 'cargo-jeans' : 'cargo-trousers';
    case 'cargo-jogger': return 'cargo-joggers';
    case 'sweatpants': return 'sweatpants';
    case 'pleated-jogger': return 'pleated-joggers';
    case 'carpenter-jeans': return 'carpenter-jeans';
    case 'jeans': return ['blue-jeans', 'light-grey-jeans', 'deep-black-straight-jeans', brownStraightJeansId].includes(garment.id)
      ? 'straight-fit-jeans' : 'other-jeans';
  }
}

export function matchesCollection(garment: Garment, category: CollectionCategory, type: CollectionType | 'all'): boolean {
  const section = garment.model === 'belt' ? 'accessory' : garment.category === 'outerwear' ? 'top' : garment.category;
  return (category === 'all' ? !isInventoryOnlyCategory(garment.category) : section === category)
    && (type === 'all' || garmentCollectionType(garment) === type);
}

export function collectionTypeInCategory(type: typeof collectionTypes[number], category: CollectionCategory): boolean {
  if (category !== 'all') return type.category === category;
  return !isInventoryOnlyCategory(type.category) && type.id !== 'belts';
}
