import { boardForOutfit, type OutfitBoardRecipe } from './outfit-boards';
import { hasOutfitArtwork, outfitCoverImage, type Outfit } from './wardrobe';

export function outfitPreviewFor(outfit: Outfit):
  | { kind: 'editorial'; image: string }
  | { kind: 'template'; recipe: OutfitBoardRecipe }
  | { kind: 'unavailable' } {
  if (hasOutfitArtwork(outfit)) return { kind: 'editorial', image: outfitCoverImage(outfit) };
  const recipe = boardForOutfit(outfit);
  return recipe?.supportedByApp ? { kind: 'template', recipe } : { kind: 'unavailable' };
}
