import contract from './collared-shirts-contract.json' with { type: 'json' };

export function fullButtonCollaredPreviewPending(recipe: {
  garmentIds: string[];
  images?: unknown;
}): boolean {
  return !recipe.images && contract.garmentIds.includes(recipe.garmentIds[0]);
}

export const fullButtonCollaredPreviewLimits = contract.preview.limits;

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
    limits: fullButtonCollaredPreviewLimits,
  } : null;
}

export const collaredShirtProductReferenceKind =
  'Copilot-reviewed AI-generated ironed garment-only product approximation; colour, collar, fabric and geometry remain approximate. Not a photograph of the actual owned garment or a worn-fit photograph.';
