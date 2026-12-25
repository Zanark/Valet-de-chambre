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
  'Local garment-only supplied-photo raster extraction with disclosed neckline cleanup; colour, unseen fabric and geometry remain approximate. Not a generated studio image or worn-fit photograph.';
