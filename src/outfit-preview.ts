import { boardForOutfit, type OutfitBoardRecipe } from './outfit-boards';
import { hasOutfitArtwork, outfitCoverImage, type Outfit } from './wardrobe';
import { suppliedWornPreview } from './outfit-catalogue';

export function outfitPreviewFor(outfit: Outfit):
  | { kind: 'editorial'; image: string }
  | { kind: 'template' | 'supplied-reference'; recipe: OutfitBoardRecipe }
  | { kind: 'unavailable' } {
  if (hasOutfitArtwork(outfit)) return { kind: 'editorial', image: outfitCoverImage(outfit) };
  const recipe = boardForOutfit(outfit);
  return recipe?.supportedByApp
    ? { kind: suppliedWornPreview(recipe) ? 'supplied-reference' : 'template', recipe }
    : { kind: 'unavailable' };
}
