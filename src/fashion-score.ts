import { getGarment, outfitCombinations, outfitImage, outfitMode, validOutfit, type Outfit, type ShortSleeveColor } from './wardrobe';
import { layeredReviews, longReviews, outerOrder, scoreEdition, scoreRubric, shortReviews, type Rating } from './fashion-score-data';

export { scoreEdition, scoreRubric };

export function fashionReview(outfit: Outfit) {
  if (!validOutfit(outfit)) throw new Error('Fashion review requires a valid wardrobe composition.');
  const mode = outfitMode(outfit), bottom = getGarment(outfit.bottomId);
  const trouser = bottom.family === 'denim' ? 'denim' : 'black';
  const outer = outfit.shortSleeveColor ?? 'charcoal';
  let points: Rating, note: string;
  if (mode === 'short') {
    [points, note] = shortReviews[outer][trouser];
  } else {
    const family = getGarment(outfit.topId).family;
    if (family === 'black' || family === 'denim') throw new Error('No top review for this garment family.');
    if (mode === 'long') [points, note] = longReviews[family][trouser];
    else {
      const index = outerOrder.indexOf(outer);
      points = layeredReviews[family][trouser][index];
      note = layeredReviews[family].notes[index];
      note += trouser === 'black'
        ? ' Black cargos provide a dark, pocket-detailed anchor; dark upper fields receive less value separation.'
        : ' Washed blue denim supplies a cooler, lighter relaxed base; pale upper fields receive less value separation.';
    }
  }
  if (!points || !note || points.some((value, i) => !Number.isInteger(value) || value < 0 || value > scoreRubric[i].maximum)) {
    throw new Error('Fashion review is missing or outside its reviewed rubric. A new Copilot assessment is required.');
  }
  const total = points.reduce((sum, value) => sum + value, 0);
  const reference = mode !== 'long';
  return {
    total, points, note, reference, image: outfitImage(outfit),
    band: total >= 90 ? 'Exceptional in this edit' : total >= 80 ? 'Strong pairing'
      : total >= 70 ? 'Considered pairing' : total >= 60 ? 'Conditional pairing' : 'Needs refinement',
    basis: reference ? 'Provisional / pictured reference' : 'Owned pairing / AI editorial',
    scope: reference
      ? `Scores the illustrated ${outer} short sleeve${mode === 'layered' ? ' over the selected long sleeve' : ''}, not a confirmed owned garment. Your actual half-sleeve garment and colours remain unknown; its full fashion score is not established.`
      : 'Scores the described owned top and trousers, not personal fit, exact fabric, footwear or the model.',
  };
}

export function scoreBadge(outfit: Outfit, interactive = false): string {
  const review = fashionReview(outfit), tag = interactive ? 'button' : 'span';
  return `<${tag} class="fashion-score" data-score="${review.total}" data-score-basis="${review.reference ? 'reference' : 'owned'}"${interactive ? ` type="button" data-fashion-score="${review.image}" aria-haspopup="dialog" aria-label="Fashion score ${review.total} out of 100. ${review.basis}. Read the breakdown"` : ''}><span>Fashion score</span><strong>${review.total}<small>/100</small></strong><em>${review.basis}</em></${tag}>`;
}

export function scoreBreakdown(image: string): string {
  const outfit = outfitCombinations().find(look => outfitImage(look) === image);
  if (!outfit) throw new Error('No reviewed fashion score exists for this illustration.');
  const review = fashionReview(outfit);
  const paletteName = (color: ShortSleeveColor): string => ({ charcoal: 'charcoal', white: 'white', sand: 'sand', lilac: 'lilac', red: 'brick red', brown: 'brown', olive: 'olive', grey: 'silver grey' })[color];
  return `<p class="score-total">${review.total}<small>/100</small><span>${review.band}</span></p><p class="score-basis">${review.basis}</p><p>${review.scope}</p><dl class="score-components">${scoreRubric.map((part, i) => `<div><dt>${part.name}</dt><dd>${review.points[i]}<span>/${part.maximum}</span></dd></div>`).join('')}</dl><h3>The reasoning</h3><p>${review.note}</p>${review.reference ? `<p>The ${paletteName(outfit.shortSleeveColor ?? 'charcoal')} short-sleeve colour belongs to the pictured study, not confirmed inventory.${outfitMode(outfit) === 'layered' ? ` The owned inner/trouser base separately scores ${fashionReview({ topId: outfit.topId, bottomId: outfit.bottomId }).total}/100.` : ''}</p>` : ''}<p class="score-method">${scoreEdition.reviewer} applied rubric ${scoreEdition.version} on ${scoreEdition.reviewed}. ${scoreEdition.evidence} Points are a subjective current editorial judgment, not a measured percentage of attractiveness or scientific colour accuracy. Model appearance, lighting and backdrop earn no points. No AI request occurs when you open or change a look. Recommendation eligibility and historical records are unchanged.</p>`;
}
