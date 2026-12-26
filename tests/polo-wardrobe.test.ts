import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { combinationRequest, garmentLooks, matchCollection } from '../src/collection-builder';
import { garmentCollectionType } from '../src/collection-filters';
import { editorialPath, editorialRevision } from '../src/editorial-assets';
import { fashionDirections, fashionTrouserColours } from '../src/fashion';
import { fashionReviewIfAvailable } from '../src/fashion-score';
import { initialLife, rateOutfit, todayPickCandidates, validateLife } from '../src/life';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { outfitImageCoverage } from '../src/outfit-image-coverage';
import { outfitQuickLook, photographicPreviewPending, photoTemplateFor } from '../src/outfit-template';
import { poloItems, poloOverview, poloStyleId } from '../src/polo-data';
import { preferenceExport } from '../src/preferences-export';
import { initialPreferences } from '../src/storage';
import { changeStyleLook, initialStyleLook, styleOptions } from '../src/style-selection';
import { getGarment, outfitCombinations, outfitGarmentIds, outfitKey, outfitTuck, outfitUsesReference, validOutfit, wardrobe } from '../src/wardrobe';

const tops = ['forest-polo', 'golf-green-polo', 'ivory-cyan-polo'];
const jeans = ['blue-jeans', 'light-grey-jeans', 'deep-black-straight-jeans'];
const pleated = ['beige-pleated-joggers', 'black-pleated-joggers', 'navy-blue-pleated-joggers',
  'olive-green-pleated-joggers', 'brown-pleated-joggers', 'grey-pleated-joggers'];
const bottoms = [...jeans, ...pleated];
const expectedKeys = tops.flatMap(top => bottoms.flatMap(bottom => [`${top}--${bottom}`, `${top}--${bottom}--untucked`])).sort();
const hash = (path: string) => createHash('sha256').update(readFileSync(`public/${path}`)).digest('hex');
const looks = outfitCombinations().filter(look => tops.includes(look.topId));
const recipes = outfitCatalogue().flatMap(group => group.variants).filter(recipe => tops.includes(recipe.garmentIds[0]));

describe('Oversized Polo Shirts', () => {
  it('enumerates only the three supplied tops, nine scoped bottoms and two standalone hems', () => {
    expect(poloItems.map(item => item.garment.id)).toEqual(tops);
    expect(looks.map(outfitKey).sort()).toEqual(expectedKeys);
    expect(recipes.flatMap(recipe => recipe.privateOutfitKeys).sort()).toEqual(expectedKeys);
    expect(expectedKeys).toHaveLength(54);
    expect(new Set(recipes.map(recipe => recipe.garmentIds.join('--'))).size).toBe(27);
    for (const topId of tops) {
      expect(getGarment(topId)).toMatchObject({ model: 'polo-shirt', size: null, neckline: 'spread' });
      expect(garmentCollectionType(getGarment(topId))).toBe('oversized-polo-shirts');
      for (const bottom of wardrobe.filter(g => g.category === 'bottom')) {
        expect(validOutfit({ topId, bottomId: bottom.id, tuck: 'tucked' })).toBe(bottoms.includes(bottom.id));
        expect(validOutfit({ topId, bottomId: bottom.id, tuck: 'untucked' })).toBe(bottoms.includes(bottom.id));
        for (const extra of [{ layered: true }, { shortSleeveColor: 'charcoal' }, { outerId: 'navy-corduroy-shacket' }]) {
          expect(validOutfit({ topId, bottomId: bottom.id, ...extra })).toBe(false);
        }
      }
      expect(validOutfit({ topId: 'white-tee', bottomId: 'blue-jeans', outerId: topId })).toBe(false);
    }
    expect(looks.every(look => !outfitUsesReference(look) && fashionReviewIfAvailable(look, false) === null)).toBe(true);
    expect(todayPickCandidates(initialLife()).filter(look => tops.includes(look.topId)).map(outfitKey).sort()).toEqual(expectedKeys);
  });

  it('shows the unchanged products and the golf scene only in the style overview', () => {
    const style = fashionDirections.find(item => item.id === poloStyleId)!;
    const initial = initialStyleLook(poloStyleId, { topId: 'white-tee', bottomId: 'black-cargos' });
    expect(style.name).toBe('Oversized Polo Shirts');
    expect(initial.pieces).toEqual({ top: 'golf-green-polo', bottom: 'beige-pleated-joggers', outer: '', hem: 'tucked' });
    expect(styleOptions(poloStyleId, initial, 'top')).toEqual(tops);
    expect(styleOptions(poloStyleId, initial, 'bottom')).toEqual(bottoms);
    expect(styleOptions(poloStyleId, initial, 'hem')).toEqual(['tucked', 'untucked']);
    expect(styleOptions(poloStyleId, initial, 'outer')).toEqual([]);
    expect(fashionTrouserColours(style, 'cargo')).toEqual([]);
    expect(fashionTrouserColours(style, 'carpenter-jeans')).toEqual([]);
    const two = changeStyleLook(poloStyleId, initial, 'hem', 'untucked');
    expect(outfitTuck(changeStyleLook(poloStyleId, two, 'bottom', 'blue-jeans').outfit)).toBe('untucked');
    expect(() => changeStyleLook(poloStyleId, two, 'bottom', 'black-cargos')).toThrow();
    const coverage = outfitImageCoverage();
    expect(coverage.styleOverviewImages.find(row => row.styleId === poloStyleId)).toMatchObject({
      coverageKey: 'golf-green-polo--beige-pleated-joggers--tucked',
      image: { webPath: 'editorial/styles/oversized-polos-golf-v1.webp' },
    });
    expect(editorialRevision(poloOverview.name)).toBe(hash(editorialPath(poloOverview.name)).slice(0, 12));
    for (const { garment, product } of poloItems) {
      expect(hash(product.path)).toBe(product.sha256);
      for (const type of ['', 'outlined/', 'transparent/']) {
        expect(editorialPath(`garments/${type}${garment.id}`)).toBe(product.path);
      }
      expect(garmentLooks(garment.id)).toHaveLength(18);
    }
    for (const recipe of recipes) {
      expect(recipe).toMatchObject({ images: null, modelPreview: { status: 'polo-product-only', sourcePhoto: null } });
      expect(photographicPreviewPending(recipe)).toBe(true);
      expect(outfitQuickLook(recipe)).not.toMatch(/<canvas|<img|oversized-polos-golf/);
      expect(() => photoTemplateFor(recipe)).toThrow('No qualified worn polo preview');
    }
  });

  it('exports exact hem keys and independently persisted ratings without manufacturing a Forest model', () => {
    const data = initialLife();
    const tucked = { topId: 'forest-polo', bottomId: 'blue-jeans' };
    const untucked = { ...tucked, tuck: 'untucked' as const };
    rateOutfit(data, tucked, 4);
    rateOutfit(data, untucked, 2);
    expect(validateLife(JSON.parse(JSON.stringify(data))).ratings).toEqual({
      'forest-polo--blue-jeans': 4, 'forest-polo--blue-jeans--untucked': 2,
    });
    const handoff = preferenceExport({ preferences: initialPreferences(), privateData: data, session: {}, storageWarnings: [] });
    const forest = poloItems[0].product;
    for (const [outfit, rating] of [[tucked, 4], [untucked, 2]] as const) {
      const ids = outfitGarmentIds(outfit), key = outfitKey(outfit);
      expect(matchCollection(ids, outfit)).toEqual(outfit);
      const request = combinationRequest(ids, 'https://example.com/Valet-de-chambre/', undefined, outfit);
      expect(request).toMatchObject({ assessment: null, template: null,
        selection: { garmentIds: ids, matchedOutfitKey: key, requestedHem: outfitTuck(outfit) },
        modelPreview: { status: 'polo-product-only', sourcePhoto: null },
      });
      expect(request.selection.pieces[0].reference.url).toBe(`https://example.com/Valet-de-chambre/${forest.path}?v=${forest.sha256.slice(0, 12)}`);
      expect(handoff.outfitChoices.find(row => row.key === key)).toMatchObject({
        personalRating: rating, artworkAvailable: false, modelPreview: request.modelPreview, template: null,
      });
    }
  });
});
