import contract from './graphic-tees-contract.json' with { type: 'json' };
import artwork from './graphic-tees-templates.json' with { type: 'json' };
import photoTemplates from './outfit-photo-templates.json' with { type: 'json' };

type GraphicRecipe = { garmentIds: string[]; images?: unknown; hem?: string | null };
export function graphicTeeTemplateRoute(recipe: GraphicRecipe): 'graphic-tees-standalone' | 'graphic-tees-skater' | null {
  const ids = recipe.garmentIds;
  if (!contract.bottomIdsAtReview.includes(ids[ids.length - 1])) return null;
  if (ids.length === 2 && contract.garmentIds.includes(ids[0]) && recipe.hem === 'untucked') {
    return 'graphic-tees-standalone';
  }
  if (ids.length === 3 && contract.innerIdsAtReview.includes(ids[0])
    && contract.garmentIds.includes(ids[1]) && recipe.hem === 'tucked') {
    return 'graphic-tees-skater';
  }
  return null;
}
export function graphicTeeArtwork(recipe: GraphicRecipe) {
  const id = recipe.garmentIds[recipe.garmentIds.length === 3 ? 1 : 0];
  return artwork.garments[id as keyof typeof artwork.garments];
}
export function graphicTeePreviewPending(recipe: GraphicRecipe): boolean {
  return !recipe.images && recipe.garmentIds.some(id => contract.garmentIds.includes(id))
    && !graphicTeeTemplateRoute(recipe);
}
export function graphicTeePreviewMetadata(recipe: GraphicRecipe) {
  if (recipe.images || !recipe.garmentIds.some(id => contract.garmentIds.includes(id))) return null;
  const route = graphicTeeTemplateRoute(recipe);
  const base = route ? photoTemplates[route] : null;
  return {
    status: base ? 'ready-masked-photographic-template' : 'unsupported-graphic-template-route',
    garmentIds: [...recipe.garmentIds],
    hem: recipe.hem ?? null, graphicTeeHem: 'untucked', innerHem: recipe.garmentIds.length === 3 ? 'tucked' : null,
    sourcePhoto: base?.photo ?? null, sourceSHA256: base?.sha256 ?? null, family: base?.family ?? null,
    generatedImageFiles: 0, printPreserving: !!base, artworkSide: 'front',
    artwork: base ? graphicTeeArtwork(recipe).map(fragment => ({ ...fragment, box: [...fragment.box] })) : [],
    limits: base ? `${base.limits} ${contract.preview.limits}` : 'No qualified Graphic Tees route for this hem or ordered selection.',
  };
}
export const graphicTeePreviewLimits = contract.preview.limits;
export const graphicTeeProductReferenceKind = `${contract.product.method} ${contract.product.limits}`;
