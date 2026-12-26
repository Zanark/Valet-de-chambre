import { outfitForScoreKey, scoreBreakdown } from './fashion-score';
import { boardForOutfit, outfitBoardRecipes } from './outfit-boards';
import { outfitPreviewNotes } from './outfit-template';
import { describeOutfit, getGarment, hasOutfitArtwork, isCosplayOutfit, outfitLabel, outfitMode, outfitTuck, outfitUsesReference, retiredCheckedOutfit, type Outfit } from './wardrobe';
import { standaloneCosplayFor } from './standalone-cosplay';
import { solidOversizedTee } from './solid-oversized-tees';
import { floralCollaredShirtId } from './collared-shirts-data';
import { businessCasualBraces, isBusinessCasualBracesOutfit } from './business-casual-braces-data';

function stylingDescription(look: Outfit): string {
  const mode = outfitMode(look);
  return retiredCheckedOutfit(look)
    ? 'Historical closed styling, retained only for private-record recovery. This oversized shacket is now worn open over full sleeves.'
    : standaloneCosplayFor(look.topId)?.description
    ?? (isCosplayOutfit(look) ? `Named Cosplay. Full-sleeve inner beneath the half sleeve. ${outfitTuck(look) === 'tucked' ? 'Tucked' : 'Untucked'}.`
      : look.outerId ? solidOversizedTee(look.topId)
        ? 'Smooth short-sleeve crew tucked under an open, untucked shacket.'
        : 'Smooth crew tucked. Outer open and untucked.'
      : mode === 'hoodie' ? 'Oversized pullover hoodie, untucked. Baggy cargo joggers. No layers.'
      : mode === 'mandarin' ? 'Mandarin collar full sleeve shirt, standalone untucked only. Selected denim or Pleated Joggers; no cargo joggers or layers.'
      : mode === 'polo' ? `${outfitTuck(look) === 'untucked' ? 'Untucked' : 'Tucked'} standalone polo with ${getGarment(look.bottomId).name}.`
      : mode === 'traditional' ? `Untucked ${getGarment(look.topId).name} with ${getGarment(look.bottomId).name}.`
      : isBusinessCasualBracesOutfit(look) ? businessCasualBraces.styling
      : mode === 'colored-shirts' ? getGarment(look.topId).model === 'collared-shirt'
        ? look.topId === floralCollaredShirtId
          ? 'Business Casual: upright grey florals, full-length button placket and unrolled long sleeves. Tucked or untucked with plain, cargo or carpenter jeans. The product sticker is cut from your supplied image without redrawing the print.'
          : 'Business Casual: standalone full-button spread-collar shirt, both hems. Checked shirt uses ordinary buttons; washed-blue cotton uses press-stud snaps, two flap pockets and orange stitching. Owned plain jeans, cargo denim or carpenter jeans only; no joggers or layers.'
        : 'Business Casual: standalone spread-collar three-button short-placket popover, both hems. Jeans/trousers only; no joggers or layers.'
      : mode === 'sweatshirt' ? `Crew sweatshirt, untucked. ${getGarment(look.bottomId).model === 'pleated-jogger' ? 'Open-hem Pleated Joggers' : getGarment(look.bottomId).model === 'carpenter-jeans' ? 'Carpenter jeans' : 'Cargo joggers or cargo jeans'}. No layers.`
      : mode === 'layered' ? 'Half sleeve over full sleeve.'
      : outfitUsesReference(look) ? ''
      : `${outfitTuck(look) === 'untucked' ? 'Untucked' : 'Tucked'} styling.`);
}

export function setupFashionScoreDialog(root: HTMLElement): void {
  root.insertAdjacentHTML('beforeend', `<dialog id="fashion-dialog" aria-labelledby="fashion-title" aria-describedby="fashion-outfit">
    <form method="dialog"><button class="secondary-button" autofocus>Close score</button></form>
    <div class="fashion-dialog-copy" role="region" aria-label="Fashion score details" tabindex="0"><p class="eyebrow">THE COPILOT EDIT</p><h2 id="fashion-title">Fashion score</h2><p id="fashion-outfit"></p>
      <div id="fashion-breakdown"></div><section id="fashion-preview-notes" aria-labelledby="fashion-preview-title"><h3 id="fashion-preview-title">Preview notes</h3><div></div></section>
      <section id="fashion-styling-reason" aria-labelledby="fashion-styling-title" hidden><h3 id="fashion-styling-title">Why this works</h3><div></div></section>
    </div>
  </dialog>`);
  const dialog = root.querySelector<HTMLDialogElement>('#fashion-dialog')!;
  const outfitName = dialog.querySelector('#fashion-outfit')!;
  const breakdown = dialog.querySelector('#fashion-breakdown')!;
  const previewSection = dialog.querySelector('#fashion-preview-notes')!;
  const preview = previewSection.querySelector('div')!;
  const rationale = dialog.querySelector<HTMLElement>('#fashion-styling-reason')!;
  const copy = dialog.querySelector<HTMLElement>('.fashion-dialog-copy')!;
  const recipes = new Map(outfitBoardRecipes().map(recipe => [recipe.key, recipe]));
  let origin: HTMLButtonElement | undefined;
  const paragraphs = (notes: string[]) => notes.filter(Boolean).map(note => {
    const p = document.createElement('p');
    p.textContent = note;
    return p;
  });
  root.addEventListener('click', event => {
    if (!(event.target instanceof Element) || dialog.open) return;
    const button = event.target.closest<HTMLButtonElement>('button:is([data-fashion-score],[data-fashion-recipe])');
    if (!button) return;
    const { fashionScore, fashionRecipe, fashionSleeves } = button.dataset;
    const outfit = fashionScore ? outfitForScoreKey(fashionScore) : undefined;
    const recipe = fashionRecipe ? recipes.get(fashionRecipe)
      : outfit && !outfitUsesReference(outfit) ? boardForOutfit(outfit) : undefined;
    const viewBoard = button.hasAttribute('data-fashion-board');
    const sleeves = fashionSleeves === 'rolled' || fashionSleeves === 'straight' ? fashionSleeves : undefined;
    const notes = outfit ? [stylingDescription(outfit)] : recipe?.styling ? [recipe.styling] : [];
    const standalone = outfit && standaloneCosplayFor(outfit.topId);
    if (standalone) notes.push(standalone.note);
    if (recipe) {
      if (viewBoard || !outfit || fashionRecipe) notes.push(recipe.board.limit);
      if (recipe.supportedByApp || !viewBoard) notes.push(...outfitPreviewNotes(recipe, sleeves));
    } else if (outfit) {
      notes.push(hasOutfitArtwork(outfit)
        ? 'This published model editorial illustrates the selected styling; it is not exact fit or your likeness.'
        : 'No registered photographic preview for this exact outfit. The selected garment references remain available.');
    }
    if (button.dataset.fashionSuggestion) notes.push(button.dataset.fashionSuggestion);
    if (outfit) {
      outfitName.textContent = outfitLabel(outfit);
      breakdown.innerHTML = scoreBreakdown(outfit);
    } else {
      outfitName.textContent = recipe ? `${recipe.garments.map(garment => garment.name).join(' + ')} / ${recipe.hem ?? 'Layered'}` : '';
      breakdown.innerHTML = recipe
        ? '<p class="score-basis">Not scored.</p><p>The app does not yet support this board-only combination as a selectable outfit. Its exact garment references and combination rating remain available.</p>'
        : '<p role="status">Fashion score details are unavailable for this selection.</p>';
    }
    preview.replaceChildren(...paragraphs(notes));
    if (outfit || recipe) breakdown.querySelector('.score-basis')!.after(previewSection);
    const reasoning = outfit && button.hasAttribute('data-fashion-rationale') ? describeOutfit(outfit) : undefined;
    rationale.hidden = !reasoning;
    rationale.querySelector('div')!.replaceChildren(...paragraphs(reasoning
      ? [`${reasoning.principle}.`, reasoning.reason, `Focal point: ${reasoning.focalPoint}.`] : []));
    origin = button;
    dialog.showModal();
    copy.scrollTop = 0;
  });
  dialog.addEventListener('close', () => {
    if (origin?.isConnected) origin.focus({ preventScroll: true });
  });
}
