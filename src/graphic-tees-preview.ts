import contract from './graphic-tees-contract.json' with { type: 'json' };
import artwork from './graphic-tees-templates.json' with { type: 'json' };
import photoTemplates from './outfit-photo-templates.json' with { type: 'json' };
import { graphicTeeBottomIds, graphicTeeIds } from './graphic-tees-data';
import { blackSwordsmanGraphicTeeId } from './black-swordsman-graphic-tee-assessments';

type GraphicRecipe = { garmentIds: string[]; images?: unknown; hem?: string | null };
const printArtwork: Readonly<Partial<Record<string, (typeof artwork.garments)[keyof typeof artwork.garments]>>> = artwork.garments;
const graphicTeeIn = ({ garmentIds }: GraphicRecipe) => garmentIds[garmentIds.length === 3 ? 1 : 0];

export function graphicTeeTemplateRoute(recipe: GraphicRecipe): 'graphic-tees-standalone' | 'graphic-tees-skater' | null {
  const ids = recipe.garmentIds;
  if (!graphicTeeBottomIds.includes(ids[ids.length - 1])) return null;
  if (ids.length === 2 && graphicTeeIds.has(ids[0]) && recipe.hem === 'untucked') {
    return 'graphic-tees-standalone';
  }
  if (ids.length === 3 && contract.innerIdsAtReview.includes(ids[0])
    && graphicTeeIds.has(ids[1]) && recipe.hem === contract.innerHem) {
    return 'graphic-tees-skater';
  }
  return null;
}
export function graphicTeeArtwork(recipe: GraphicRecipe) {
  return printArtwork[graphicTeeIn(recipe)] ?? [];
}
export function graphicTeePreviewIssue(recipe: GraphicRecipe) {
  if (!graphicTeeTemplateRoute(recipe)) return 'No qualified Graphic Tees route for this hem or ordered selection.';
  if (graphicTeeIn(recipe) === blackSwordsmanGraphicTeeId) {
    return 'The supplied print is for garment references only. No on-model print or plain tee is substituted.';
  }
  if (!graphicTeeArtwork(recipe).length) return 'Exact front print artwork is unavailable. A plain tee is not substituted.';
  return null;
}
export function graphicTeePreviewPending(recipe: GraphicRecipe): boolean {
  return !recipe.images && recipe.garmentIds.some(id => graphicTeeIds.has(id))
    && !!graphicTeePreviewIssue(recipe);
}
export function graphicTeePreviewMetadata(recipe: GraphicRecipe) {
  if (recipe.images || !recipe.garmentIds.some(id => graphicTeeIds.has(id))) return null;
  const route = graphicTeeTemplateRoute(recipe);
  const issue = graphicTeePreviewIssue(recipe);
  const base = route && !issue ? photoTemplates[route] : null;
  const referenceOnly = graphicTeeIn(recipe) === blackSwordsmanGraphicTeeId;
  return {
    status: base ? 'ready-masked-photographic-template' : !route ? 'unsupported-graphic-template-route'
      : 'graphic-template-artwork-unavailable',
    garmentIds: [...recipe.garmentIds],
    hem: recipe.hem ?? null, graphicTeeHem: 'untucked', innerHem: recipe.garmentIds.length === 3 ? 'tucked' : null,
    sourcePhoto: base?.photo ?? null, sourceSHA256: base?.sha256 ?? null, family: base?.family ?? null,
    ...(referenceOnly ? { templateRoute: route } : {}),
    generatedImageFiles: 0, printPreserving: !!base, artworkSide: 'front',
    artwork: base ? graphicTeeArtwork(recipe).map(fragment => ({ ...fragment, box: [...fragment.box] })) : [],
    limits: base ? `${base.limits} ${contract.preview.limits}` : issue,
  };
}
export const graphicTeePreviewLimits = contract.preview.limits;
