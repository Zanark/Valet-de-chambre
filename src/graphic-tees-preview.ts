import contract from './graphic-tees-contract.json' with { type: 'json' };

export function graphicTeePreviewPending(recipe: { garmentIds: string[]; images?: unknown }): boolean {
  return !recipe.images && recipe.garmentIds.some(id => contract.garmentIds.includes(id));
}
export function graphicTeePreviewMetadata(recipe: {
  garmentIds: string[]; images?: unknown; hem?: string | null;
}) {
  return graphicTeePreviewPending(recipe) ? {
    status: contract.preview.status, garmentIds: recipe.garmentIds,
    hem: recipe.hem ?? null, graphicTeeHem: 'untucked', innerHem: recipe.garmentIds.length === 3 ? 'tucked' : null,
    sourcePhoto: null, family: null, generatedImageFiles: 0, printPreserving: false,
    limits: contract.preview.limits,
  } : null;
}
export const graphicTeePreviewLimits = contract.preview.limits;
export const graphicTeeProductReferenceKind = `${contract.product.method} ${contract.product.limits}`;
