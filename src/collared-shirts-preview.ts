import contract from './collared-shirts-contract.json' with { type: 'json' };
import { collaredShirtIds, floralCollaredShirtId } from './collared-shirts-data';

export function fullButtonCollaredPreviewPending(recipe: {
  garmentIds: string[];
  images?: unknown;
}): boolean {
  return !recipe.images && collaredShirtIds.includes(recipe.garmentIds[0]);
}

export const fullButtonCollaredPreviewLimits = contract.preview.limits;

export function collaredPreviewLimit(id: string): string {
  return id === floralCollaredShirtId
    ? 'The owner-supplied image shows the full-button shirt only, with its unrolled sleeves and upright flowers. Garment boards show the exact selected pieces and hem as an arrangement, not a worn photograph.'
    : fullButtonCollaredPreviewLimits;
}

export function fullButtonCollaredPreviewMetadata(recipe: {
  garmentIds: string[];
  images?: unknown;
  hem?: string | null;
}) {
  return fullButtonCollaredPreviewPending(recipe) ? {
    status: contract.preview.status,
    garmentIds: recipe.garmentIds,
    hem: recipe.hem ?? null,
    sourcePhoto: null,
    family: null,
    generatedImageFiles: 0,
    limits: collaredPreviewLimit(recipe.garmentIds[0]),
  } : null;
}

export function collaredShirtProductReferenceKind(id: string): string {
  return id === floralCollaredShirtId
    ? 'Exact owner-supplied garment-only product reference, displayed unchanged. Not sizing, fabric or worn-fit evidence.'
    : 'Copilot-reviewed AI-generated ironed garment-only product approximation; colour, collar, fabric and geometry remain approximate. Not a photograph of the actual owned garment or a worn-fit photograph.';
}
