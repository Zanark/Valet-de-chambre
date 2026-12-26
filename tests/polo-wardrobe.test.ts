import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { combinationRequest, garmentLooks, matchCollection } from '../src/collection-builder';
import { garmentCollectionType } from '../src/collection-filters';
import { collaredShirtIds } from '../src/collared-shirts-data';
import { editorialPath, editorialRevision } from '../src/editorial-assets';
import { fashionDirections, fashionTrouserColours } from '../src/fashion';
import { fashionReviewIfAvailable } from '../src/fashion-score';
import { initialLife, rateOutfit, todayPickCandidates, validateLife } from '../src/life';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { outfitImageCoverage } from '../src/outfit-image-coverage';
import { outfitQuickLook, outfitPreviewNotes, photographicPreviewPending, photoTemplateFor } from '../src/outfit-template';
import { poloItems, poloOverview, poloStyleId } from '../src/polo-data';
import poloStickers from '../src/polo-sticker-products.json' with { type: 'json' };
import { registeredShirtBases, registeredShirtPhotoTemplateFor } from '../src/registered-shirt-construction';
import { preferenceExport } from '../src/preferences-export';
import { initialPreferences } from '../src/storage';
import { changeStyleLook, initialStyleLook, styleOptions } from '../src/style-selection';
import { getGarment, outfitCombinations, outfitGarmentIds, outfitKey, outfitTuck, outfitUsesReference, validOutfit, wardrobe } from '../src/wardrobe';

const tops = ['forest-polo', 'golf-green-polo', 'ivory-cyan-polo'];
const jeans = ['blue-jeans', 'light-grey-jeans', 'deep-black-straight-jeans'];
const pleated = ['beige-pleated-joggers', 'black-pleated-joggers', 'navy-blue-pleated-joggers',
  'olive-green-pleated-joggers', 'brown-pleated-joggers', 'grey-pleated-joggers'];
const bottoms = [...jeans, ...pleated, 'brown-straight-fit-jeans'];
const expectedKeys = tops.flatMap(top => bottoms.flatMap(bottom => [`${top}--${bottom}`, `${top}--${bottom}--untucked`])).sort();
const hash = (path: string) => createHash('sha256').update(readFileSync(`public/${path}`)).digest('hex');
const looks = outfitCombinations().filter(look => tops.includes(look.topId));
const recipes = outfitCatalogue().flatMap(group => group.variants).filter(recipe => tops.includes(recipe.garmentIds[0]));
const registered = (top: string, hem: string | null) => registeredShirtBases[`${top}-${hem}`];

describe('Oversized Polo Shirts', () => {
  it('enumerates only the three supplied tops, ten scoped bottoms and two standalone hems', () => {
    expect(poloItems.map(item => item.garment.id)).toEqual(tops);
    expect(looks.map(outfitKey).sort()).toEqual(expectedKeys);
    expect(recipes.flatMap(recipe => recipe.privateOutfitKeys).sort()).toEqual(expectedKeys);
    expect(expectedKeys).toHaveLength(60);
    expect(new Set(recipes.map(recipe => recipe.garmentIds.join('--'))).size).toBe(30);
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
      const sticker = poloStickers.garments.find(row => row.id === garment.id)!;
      expect(hash(product.path)).toBe(product.sha256);
      expect(editorialPath(`garments/${garment.id}`)).toBe(product.path);
      for (const kind of ['transparent', 'outlined'] as const) {
        const edition = sticker.editions[kind];
        expect(edition.path).not.toBe(product.path);
        expect(editorialPath(`garments/${kind}/${garment.id}`)).toBe(edition.path);
        expect(hash(edition.path)).toBe(edition.sha256);
      }
      expect(garmentLooks(garment.id)).toHaveLength(20);
    }
  });

  it('routes only qualified polo photographs by exact shirt and hem, never the golf thumbnail', () => {
    const sources = new Set<string>();
    for (const top of tops) for (const hem of ['tucked', 'untucked'] as const) {
      const family = `${top}-${hem}`;
      const row = registered(top, hem);
      for (const recipe of recipes.filter(item => item.garmentIds[0] === top && item.hem === hem)) {
        expect(recipe.images).toBeNull();
        expect(photographicPreviewPending(recipe)).toBe(!row);
        if (row) {
          expect(photoTemplateFor(recipe)).toMatchObject({ family, ...row, retainTopPhotograph: true, limits: expect.stringContaining(row.limits) });
          expect(recipe.modelPreview).toMatchObject({ status: 'ready-masked-photographic-template', family,
            sourcePhoto: row.photo, sourceSHA256: row.sha256, masks: { bottom: row.masks.bottom }, generatedImageFiles: 0 });
          expect(outfitQuickLook(recipe)).toContain(`data-template-family="${family}"`);
          expect(outfitPreviewNotes(recipe).join(' ')).toContain(row.limits);
        } else {
          expect(recipe.modelPreview).toMatchObject({ status: 'polo-product-only', sourcePhoto: null });
          expect(outfitQuickLook(recipe)).not.toMatch(/<canvas|<img|oversized-polos-golf/);
          expect(() => photoTemplateFor(recipe)).toThrow('No qualified worn polo preview');
        }
      }
      if (row) {
        expect(sources.has(row.photo)).toBe(false);
        sources.add(row.photo);
      }
    }
  });

  it('exports exact hem keys, separate ratings and the reviewed shared photo when registered', () => {
    const data = initialLife();
    const tucked = { topId: 'forest-polo', bottomId: 'blue-jeans' };
    const untucked = { ...tucked, tuck: 'untucked' as const };
    rateOutfit(data, tucked, 4);
    rateOutfit(data, untucked, 2);
    expect(validateLife(JSON.parse(JSON.stringify(data))).ratings).toEqual({
      'forest-polo--blue-jeans': 4, 'forest-polo--blue-jeans--untucked': 2,
    });
    const handoff = preferenceExport({ preferences: initialPreferences(), privateData: data, session: {}, storageWarnings: [] });
    const forest = poloStickers.garments.find(row => row.id === 'forest-polo')!.editions.outlined;
    for (const [outfit, rating] of [[tucked, 4], [untucked, 2]] as const) {
      const ids = outfitGarmentIds(outfit), key = outfitKey(outfit);
      expect(matchCollection(ids, outfit)).toEqual(outfit);
      const request = combinationRequest(ids, 'https://example.com/Valet-de-chambre/', undefined, outfit);
      const hem = outfitTuck(outfit);
      const row = registered(outfit.topId, hem);
      const template = row ? {
        style: `${outfit.topId}-${hem}`, sourcePhoto: row.photo, sourceSHA256: row.sha256, masks: row.masks,
        maskSHA256: row.maskSHA256,
        width: row.width, height: row.height, retainTopPhotograph: true, garmentIds: ids, hem,
        limits: expect.stringContaining(row.limits), generatedImageFiles: 0,
      } : null;
      expect(request).toMatchObject({ assessment: null, template,
        selection: { garmentIds: ids, matchedOutfitKey: key, requestedHem: hem },
        modelPreview: row ? { status: 'ready-masked-photographic-template', sourceSHA256: row.sha256 }
          : { status: 'polo-product-only', sourcePhoto: null },
      });
      expect(request.selection.pieces[0].reference.url).toBe(`https://example.com/Valet-de-chambre/${forest.path}?v=${forest.sha256.slice(0, 12)}`);
      expect(handoff.outfitChoices.find(row => row.key === key)).toMatchObject({
        personalRating: rating, artworkAvailable: false, modelPreview: request.modelPreview, template,
      });
    }
  });
});

it('rejects illegal shirt recipes and gives an exact editorial priority over a registered hem', () => {
  const recipe = recipes.find(item => item.garmentIds[0] === 'forest-polo' && item.garmentIds[1] === 'blue-jeans' && item.hem === 'tucked')!;
  const editorial = { ...recipe, images: { clean: recipe.board.pieces[0].image, cover: recipe.board.pieces[0].image } };
  expect(registeredShirtPhotoTemplateFor(editorial)).toBeUndefined();
  expect(outfitQuickLook(editorial)).toContain(`data-editorial-key="${recipe.key}"`);
  expect(outfitQuickLook(editorial)).not.toContain('<canvas');
  for (const bottomId of ['black-cargos', 'deep-black-carpenter-jeans']) {
    expect(registeredShirtPhotoTemplateFor({ ...recipe, garmentIds: ['forest-polo', bottomId],
      outfit: { topId: 'forest-polo', bottomId } })).toBeUndefined();
  }
  expect(registeredShirtPhotoTemplateFor({ ...recipe, hem: 'untucked' })).toBeUndefined();
  expect(registeredShirtPhotoTemplateFor({ ...recipe, outfit: { ...recipe.outfit!, layered: true } })).toBeUndefined();
  expect(registeredShirtPhotoTemplateFor({ garmentIds: ['grey-floral-collared-shirt', 'beige-pleated-joggers'],
    hem: 'tucked', outfit: { topId: 'grey-floral-collared-shirt', bottomId: 'beige-pleated-joggers' } })).toBeUndefined();
});

it('registers separate reviewed photographs and masks for all six shirts and both hems', () => {
  const keys = [...tops, ...collaredShirtIds].flatMap(top => ['tucked', 'untucked'].map(hem => `${top}-${hem}`));
  expect(Object.keys(registeredShirtBases).sort()).toEqual(keys.sort());
  const rows = keys.map(key => registeredShirtBases[key]!);
  expect(new Set(rows.map(row => row.photo)).size).toBe(12);
  expect(new Set(rows.map(row => row.masks.bottom)).size).toBe(12);
});
