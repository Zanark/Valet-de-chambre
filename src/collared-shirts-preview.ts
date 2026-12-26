import contract from './collared-shirts-contract.json' with { type: 'json' };
import { collaredShirtIds, floralCollaredShirtId } from './collared-shirts-data';
import { registeredShirtPhotoTemplateFor, type ShirtPreviewRecipe } from './registered-shirt-construction';
import products from './collared-shirts-products.json' with { type: 'json' };

export function fullButtonCollaredPreviewPending(recipe: ShirtPreviewRecipe): boolean {
  return !recipe.images && collaredShirtIds.includes(recipe.garmentIds[0]) && !registeredShirtPhotoTemplateFor(recipe);
}

export const fullButtonCollaredPreviewLimits = contract.preview.limits;

export function collaredPreviewLimit(id: string): string {
  return id === floralCollaredShirtId
    ? 'The owner-supplied image shows the full-button shirt only, with its unrolled sleeves and upright flowers. Garment boards show the exact selected pieces and hem as an arrangement, not a worn photograph.'
    : fullButtonCollaredPreviewLimits;
}

export function fullButtonCollaredPreviewMetadata(recipe: ShirtPreviewRecipe) {
  return fullButtonCollaredPreviewPending(recipe) ? {
    status: contract.preview.status,
    garmentIds: [...recipe.garmentIds],
    hem: recipe.hem ?? null,
    sourcePhoto: null,
    family: null,
    generatedImageFiles: 0,
    limits: collaredPreviewLimit(recipe.garmentIds[0]),
  } : null;
}

const floralProduct = products.garments.find(product => product.id === floralCollaredShirtId)!;
export function collaredShirtProductReferenceKind(id: string): string {
  return id === floralCollaredShirtId
    ? `${floralProduct.method}. ${floralProduct.limits}`
    : 'Copilot-reviewed AI-generated ironed garment-only product approximation; colour, collar, fabric and geometry remain approximate. Not a photograph of the actual owned garment or a worn-fit photograph.';
}
