export type InventoryOnlyCategory = 'other' | 'athletic' | 'footwear' | 'accessories';

export function isInventoryOnlyCategory(category: string): category is InventoryOnlyCategory {
  return category === 'other' || category === 'athletic' || category === 'footwear' || category === 'accessories';
}
