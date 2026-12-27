import { boardForOutfit, type OutfitBoardRecipe } from './outfit-boards';
import { hasOutfitArtwork, outfitCoverImage, type Outfit } from './wardrobe';
import { garmentOnlyPreview, suppliedWornPreview } from './outfit-catalogue';

export function outfitPreviewFor(outfit: Outfit):
  | { kind: 'editorial'; image: string }
  | { kind: 'template' | 'supplied-reference' | 'garment-board'; recipe: OutfitBoardRecipe }
  | { kind: 'unavailable' } {
  if (hasOutfitArtwork(outfit)) return { kind: 'editorial', image: outfitCoverImage(outfit) };
  const recipe = boardForOutfit(outfit);
  return recipe?.supportedByApp
    ? { kind: suppliedWornPreview(recipe) ? 'supplied-reference'
      : garmentOnlyPreview(recipe)?.status === 'sweatpants-board-only' ? 'garment-board' : 'template', recipe }
    : { kind: 'unavailable' };
}
