import { getGarment, historicalGarments, outfitCombinations, outfitImage, outfitKey, outfitMode, outfitTuck, outfitUsesReference, reviewedTrouser, validOutfit, type Outfit, type ShortSleeveColor } from './wardrobe';
import { layeredReviews, lightOliveLayeredReviews, longReviews, outerOrder, ownedHalfSleeveReviews, ownedHalfSleeveTuckedReviews, ownedOliveHalfSleeveReviews, ownedWhiteHalfSleeveReviews, whiteLilacDenimReview, scoreEdition, scoreRubric, shortReviews, untuckedReviews, type Rating } from './fashion-score-data';

export { scoreEdition, scoreRubric };

export function fashionReview(outfit: Outfit) {
  if (!validOutfit(outfit)) throw new Error('Fashion review requires a valid wardrobe composition.');
  const mode = outfitMode(outfit), trouser = reviewedTrouser(outfit.bottomId);
  if (!trouser) throw new Error('This exact trouser colour needs a new authored fashion assessment.');
  const outer = outfit.shortSleeveColor ?? 'charcoal';
  let points: Rating, note: string;
  if (outer === 'cloud-white') {
    [points, note] = whiteLilacDenimReview;
  } else if (outer === 'light-olive') {
    [points, note] = lightOliveLayeredReviews[trouser];
  } else if (mode === 'short' && !outfitUsesReference(outfit)) {
    [points, note] = outfit.topId === 'white-half-sleeve'
      ? ownedWhiteHalfSleeveReviews[outfitTuck(outfit) === 'tucked' ? 'tucked' : 'untucked'][trouser]
      : outfit.topId === 'olive-half-sleeve'
      ? ownedOliveHalfSleeveReviews[outfitTuck(outfit) === 'tucked' ? 'tucked' : 'untucked'][trouser]
      : (outfitTuck(outfit) === 'tucked' ? ownedHalfSleeveTuckedReviews : ownedHalfSleeveReviews)[trouser];
  } else if (mode === 'short') {
    [points, note] = shortReviews[outer][trouser];
  } else {
    const family = getGarment(outfit.topId).family;
    if (family === 'black' || family === 'denim') throw new Error('No top review for this garment family.');
    if (outfit.tuck === 'untucked') {
      if (family === 'olive') throw new Error('Withdrawn ownership has no new untucked assessment.');
      [points, note] = untuckedReviews[family][trouser];
    } else if (mode === 'long') [points, note] = longReviews[family][trouser];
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
  const withdrawn = historicalGarments.some(g => g.id === outfit.topId);
  const reference = outfitUsesReference(outfit);
  return {
    total, points, note, reference, image: outfitImage(outfit),
    band: total >= 90 ? 'Exceptional in this edit' : total >= 80 ? 'Strong pairing'
      : total >= 70 ? 'Considered pairing' : total >= 60 ? 'Conditional pairing' : 'Needs refinement',
    basis: withdrawn ? 'Historical reference / ownership withdrawn' : reference ? 'Provisional / pictured reference' : 'Owned pairing / AI editorial',
    scope: withdrawn
      ? 'The owner withdrew green full-sleeve ownership. This retained illustration and its old component points are historical references, not an owned outfit or current recommendation. Any short-sleeve layer is also unconfirmed.'
      : reference
      ? outer === 'light-olive'
        ? 'Scores the product-reference muted khaki-olive outer with crossed V stitching over white sleeves and the selected trousers. Olive ownership, calibrated cloth colour and actual fit are not confirmed; historical darker olive identities are unchanged.'
        : `Scores the illustrated ${outer} short sleeve${mode === 'layered' ? ' over the selected long sleeve' : ''}, not a confirmed owned garment identity. The separately owned charcoal half sleeve does not convert this historical reference selection into inventory or establish its actual construction.`
      : `Scores the described owned ${mode === 'layered' ? 'inner, half-sleeve outer and trousers' : 'top and trousers'}${mode === 'short' ? ` with the half sleeve ${outfitTuck(outfit)}` : outfitTuck(outfit) === 'untucked' ? ' with a free untucked hem' : ''}, not personal fit, exact fabric, footwear, set lighting or the model.`,
  };
}

export function scoreBadge(outfit: Outfit, interactive = false): string {
  if (!validOutfit(outfit)) throw new Error('Fashion score requires a valid wardrobe composition.');
  if (!reviewedTrouser(outfit.bottomId)) return '<span class="fashion-score" data-score-basis="pending"><span>Fashion score</span><strong>Pending</strong><em>Exact colour review not created</em></span>';
  const review = fashionReview(outfit), tag = interactive ? 'button' : 'span';
  return `<${tag} class="fashion-score" data-score="${review.total}" data-score-basis="${review.reference ? 'reference' : 'owned'}"${interactive ? ` type="button" data-fashion-score="${outfitKey(outfit)}" aria-haspopup="dialog" aria-label="Fashion score ${review.total} out of 100. ${review.basis}. Read the breakdown"` : ''}><span>Fashion score</span><strong>${review.total}<small>/100</small></strong><em>${review.basis}</em></${tag}>`;
}

export function scoreBreakdown(identity: string | Outfit): string {
  const combinations = outfitCombinations();
  let outfit = typeof identity === 'string' ? combinations.find(look => outfitKey(look) === identity) : identity;
  if (!outfit && typeof identity === 'string') {
    const pictures = combinations.filter(look => outfitImage(look) === identity);
    if (new Set(pictures.map(look => JSON.stringify(fashionReview(look)))).size > 1) {
      throw new Error('This illustration has distinct owned and reference reviews. Choose an exact outfit identity.');
    }
    outfit = pictures[0];
  }
  if (!outfit) throw new Error('No reviewed fashion score exists for this illustration.');
  const review = fashionReview(outfit);
  const withdrawn = historicalGarments.some(g => g.id === outfit.topId);
  const paletteName = (color: ShortSleeveColor): string => ({ charcoal: 'charcoal', white: 'white', sand: 'sand', lilac: 'lilac', red: 'brick red', brown: 'brown', olive: 'olive', grey: 'silver grey', 'light-olive': 'muted khaki olive', 'cloud-white': 'owned white waffle' })[color];
  return `<p class="score-total">${review.total}<small>/100</small><span>${review.band}</span></p><p class="score-basis">${review.basis}</p><p>${review.scope}</p><dl class="score-components">${scoreRubric.map((part, i) => `<div><dt>${part.name}</dt><dd>${review.points[i]}<span>/${part.maximum}</span></dd></div>`).join('')}</dl><h3>The reasoning</h3><p>${review.note}</p>${review.reference && !withdrawn ? `<p>The ${paletteName(outfit.shortSleeveColor ?? 'charcoal')} short-sleeve colour belongs to the pictured study, not confirmed inventory.${outfitMode(outfit) === 'layered' ? ` The owned inner/trouser base separately scores ${fashionReview({ topId: outfit.topId, bottomId: outfit.bottomId }).total}/100.` : ''}</p>` : ''}<p class="score-method">AI-authored editorial judgment, not a fit prediction or measured percentage. No runtime AI requests.</p><details class="score-provenance"><summary>Assessment method and review limits</summary><p class="score-method">${scoreEdition.reviewer} applied rubric ${scoreEdition.version} on ${scoreEdition.reviewed}. ${scoreEdition.evidence} Points are a subjective current editorial judgment, not a measured percentage of attractiveness or scientific colour accuracy. Model appearance, lighting and backdrop earn no points. No AI request occurs when you open or change a look. Historical records remain readable; eligibility follows current ownership and the authored recommendation edit.</p></details>`;
}
