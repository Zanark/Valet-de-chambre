export type InventoryOnlyCategory = 'other' | 'athletic';

export function isInventoryOnlyCategory(category: string): category is InventoryOnlyCategory {
  return category === 'other' || category === 'athletic';
}
