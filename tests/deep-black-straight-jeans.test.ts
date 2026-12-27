import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { wardrobe, getGarment, outfitCombinations, outfitEditorialTitle, outfitKey, validOutfit, outfitUsesReference, shacketOuters, type Outfit } from '../src/wardrobe';
import { deepBlackJeansEntries, deepBlackJeansId, deepBlackJeansEdition } from '../src/deep-black-straight-jeans-data';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { fashionReview, fashionReviewIfAvailable } from '../src/fashion-score';
import { matchCollection, combinationRequest } from '../src/collection-builder';
import { outfitTemplate, photoTemplateFor } from '../src/outfit-template';
import { editorialPath, editorialRevision } from '../src/editorial-assets';
import { garmentImageName } from '../src/garment-art';
import { trouserColours } from '../src/fashion';
import { collaredShirtEntries, collaredShirtIds } from '../src/collared-shirts-data';
import { photographicPreviewPending } from '../src/outfit-template';
import { graphicTeeEntries, graphicTeeReferenceOnlyIds } from '../src/graphic-tees-data';
import { blackAcidWashAssessments, blackAcidWashReviewEdition } from '../src/black-acid-wash-assessments';
import { blueIvoryCheckId } from '../src/blue-ivory-check';
import { konohaLeafId } from '../src/konoha-leaf-data';
import { solidOversizedTee, solidOversizedTeeIn, solidOversizedTees } from '../src/solid-oversized-tees';
import { oliveRibbedShacketId } from '../src/olive-ribbed-shacket-data';
import shackets from '../src/shacket-style.json' with { type: 'json' };
import { poloItems, poloProductFor } from '../src/polo-data';
import { brownStraightJeansId } from '../src/brown-straight-fit-jeans';
import { garmentCollectionType } from '../src/collection-filters';
import { publishedSpending } from '../src/published-spending';
import { initialLife, validateLife } from '../src/life';
import { heatherGreyScoreVersion, heatherGreyWaffleEntry, heatherGreyWaffleId, heatherGreyWaffleIn } from '../src/heather-grey-waffle';

describe('deep-black plain relaxed straight jeans', () => {
  const bottomId = deepBlackJeansId;
  const solidTeeKeys = solidOversizedTees.flatMap<Outfit>(tee => [
    { topId: tee.id, bottomId },
    { topId: tee.id, bottomId, tuck: 'tucked' },
    ...wardrobe.filter(inner => inner.model === 'long-sleeve' && inner.id !== konohaLeafId)
      .map<Outfit>(inner => ({ topId: inner.id, bottomId, layered: true, shortSleeveColor: `owned-${tee.id}` })),
    ...shacketOuters().filter(outer => outer.id !== blueIvoryCheckId && outer.id !== 'olive-black-checked-shacket')
      .map(outer => ({ topId: tee.id, bottomId, outerId: outer.id })),
  ]).map(outfitKey).sort();

  it('joins exact owned hems/layers without borrowing cargo identities, reviews or historical references', () => {
    const allLooks = outfitCombinations().filter(look => look.bottomId === deepBlackJeansId);
    const earlierNonGraphic = allLooks.filter(look => !solidOversizedTeeIn(look) && !heatherGreyWaffleIn(look) && look.outerId !== oliveRibbedShacketId && !poloProductFor(look.topId)
      && ![look.topId, look.shortSleeveColor?.replace(/^owned-/, '')].some(id => wardrobe.some(g => g.id === id && g.model === 'graphic-tee')));
    const looks = earlierNonGraphic.filter(look => !collaredShirtIds.includes(look.topId));
    expect(wardrobe.filter(garment => garment.id === deepBlackJeansId)).toHaveLength(1);
    expect(getGarment(deepBlackJeansId)).toMatchObject({ model: 'jeans', family: 'black', texture: 'denim', color: '#171819', size: null });
    expect(trouserColours('jeans').map(bottom => bottom.id)).toContain(deepBlackJeansId);
    expect(looks).toHaveLength(219);
    expect(new Set(looks.map(outfitKey)).size).toBe(219);
    expect(Object.keys(deepBlackJeansEntries[0].compositions).sort()).toEqual(looks.map(outfitKey).sort());
    const newShirtKeys = collaredShirtEntries.flatMap(entry => [
      ...Object.keys(entry.compositions), ...Object.keys(entry.pendingRecommendations ?? {}),
    ]).filter(key => key.split('--')[1] === deepBlackJeansId);
    expect(newShirtKeys).toHaveLength(collaredShirtIds.length * 2);
    const earlierKeys = [...Object.keys(deepBlackJeansEntries[0].compositions), ...newShirtKeys];
    expect(new Set(earlierKeys)).toEqual(new Set(earlierNonGraphic.map(outfitKey)));
    const graphicKeys = graphicTeeEntries.flatMap(entry => [
      ...Object.keys(entry.compositions), ...Object.keys(entry.pendingRecommendations ?? {}),
    ]).filter(key => key.split('--')[1] === deepBlackJeansId);
    const ribbedKeys = [...shackets.innerIds, konohaLeafId].map(topId => `${topId}--${bottomId}--outer-${oliveRibbedShacketId}`);
    const poloKeys = poloItems.flatMap(({ garment }) => [`${garment.id}--${bottomId}`, `${garment.id}--${bottomId}--untucked`]);
    const heatherKeys = Object.keys(heatherGreyWaffleEntry.compositions).filter(key => key.split('--')[1] === bottomId);
    expect(allLooks.map(outfitKey).sort()).toEqual([...earlierKeys, ...graphicKeys, ...solidTeeKeys, ...ribbedKeys, ...poloKeys, ...heatherKeys].sort());
    const groups = outfitCatalogue().filter(group => group.variants[0].garmentIds.includes(deepBlackJeansId) && !collaredShirtIds.includes(group.variants[0].garmentIds[0])
      && !group.variants[0].garmentIds.some(id => id === oliveRibbedShacketId || poloProductFor(id)
        || id === heatherGreyWaffleId || solidOversizedTee(id) || wardrobe.some(g => g.id === id && g.model === 'graphic-tee')));
    expect(groups).toHaveLength(208);
    expect(groups.flatMap(group => group.variants)).toHaveLength(234);
    expect(groups.flatMap(group => group.variants).filter(recipe => recipe.supportedByApp)).toHaveLength(202);
    for (const look of looks) {
      expect(validOutfit(look) && !outfitUsesReference(look)).toBe(true);
      const review = fashionReview(look);
      expect(review.edition).toBe(deepBlackJeansEdition);
      expect(review.points).toHaveLength(5);
      expect(review.note).toContain('solid deep-black plain jeans');
    }
    for (const topId of ['black-oversized-hoodie', 'black-oversized-sweatshirt', 'reference-short-tee', 'olive-ribbed', 'blue-ivory-checked-shacket']) {
      expect(validOutfit({ topId, bottomId: deepBlackJeansId })).toBe(false);
    }
    expect(validOutfit({ topId: 'white-tee', bottomId: deepBlackJeansId, shortSleeveColor: 'red' })).toBe(false);
  });

  describe('brown straight-fit jeans', () => {
    const bottomId = brownStraightJeansId;
    const brownRecipes = outfitCatalogue().flatMap(group => group.variants)
      .filter(recipe => recipe.garmentIds.at(-1) === bottomId);

    it('adds the exact plain-denim hems and owned layers but does not expand the checked palette or reference looks', () => {
      const project = (recipe: typeof brownRecipes[number], id: string) => ({
        key: recipe.key.replace(id, bottomId),
        supported: recipe.supportedByApp,
        layerOrder: recipe.layerOrder,
        privateKeys: recipe.privateOutfitKeys.map(key => key.replace(id, bottomId)).sort(),
      });
      const expected = outfitCatalogue().flatMap(group => group.variants)
        .filter(recipe => recipe.garmentIds.at(-1) === deepBlackJeansId && !recipe.garmentIds.includes(blueIvoryCheckId))
        .map(recipe => project(recipe, deepBlackJeansId));
      const indexed = (rows: typeof expected) => Object.fromEntries(rows.map(row => [row.key, row]));
      expect(new Set(brownRecipes.map(recipe => recipe.key)).size).toBe(brownRecipes.length);
      expect(indexed(brownRecipes.map(recipe => project(recipe, bottomId)))).toEqual(indexed(expected));

      const looks = outfitCombinations().filter(outfit => outfit.bottomId === bottomId);
      expect(looks.map(outfitKey).sort()).toEqual(expected.flatMap(row => row.privateKeys).sort());
      expect(looks.every(outfit => validOutfit(outfit) && !outfitUsesReference(outfit))).toBe(true);
      expect(validOutfit({ topId: 'white-tee', bottomId, outerId: blueIvoryCheckId })).toBe(false);
      expect(validOutfit({ topId: 'white-tee', bottomId, layered: true, shortSleeveColor: 'red' })).toBe(false);
      expect(validOutfit({ topId: 'reference-short-tee', bottomId })).toBe(false);
    });

    it('keeps previews approximate and unreviewed choices unscored rather than borrowing another outfit’s art or points', () => {
      const titles = new Set<string>();
      for (const recipe of brownRecipes) {
        expect(recipe.images).toBeNull();
        if (!recipe.outfit) continue;
        const title = outfitEditorialTitle(recipe.outfit);
        const graphic = recipe.garmentIds.find(id => graphicTeeReferenceOnlyIds.has(id));
        const composition = graphicTeeEntries.find(entry => entry.garment.id === graphic)?.compositions[outfitKey(recipe.outfit)];
        if (graphic) {
          expect(composition).toBeDefined();
          expect(title).toBe(composition?.recommendation.title);
        } else expect(title).toContain('Brown straight-fit jeans');
        expect(titles.has(title), title).toBe(false);
        titles.add(title);
        const assessment = fashionReviewIfAvailable(recipe.outfit, false);
        const acid = blackAcidWashAssessments.get(outfitKey(recipe.outfit));
        if (graphic) expect(assessment).toMatchObject({ edition: composition?.assessment.version });
        else if (heatherGreyWaffleIn(recipe.outfit)) expect(assessment, recipe.key).toMatchObject({ edition: heatherGreyScoreVersion });
        else if (acid) expect(assessment, recipe.key).toMatchObject({ edition: blackAcidWashReviewEdition, points: acid.points });
        else expect(assessment, recipe.key).toBeNull();
        if (photographicPreviewPending(recipe)) {
          expect(outfitTemplate(recipe)).not.toContain('<canvas');
        } else {
          const base = photoTemplateFor(recipe);
          expect(base.masks.bottom, recipe.key).toBeTruthy();
          expect(base.fixedPhotograph ?? false, recipe.key).toBe(false);
          expect(base.limits).toContain('retains its own cut, seams and pockets');
        }
      }
    });

    it('exports the actual sticker and exact hem while retaining independent stored ratings', () => {
      expect(garmentCollectionType(getGarment(bottomId))).toBe('straight-fit-jeans');
      expect(publishedSpending[bottomId]).toEqual({ amountInr: 455, shoppingUrl: 'https://www.amazon.in/dp/B0DVZQK3BT' });
      const look = { topId: 'white-tee', bottomId, tuck: 'untucked' as const };
      const ids = ['white-tee', bottomId];
      expect(matchCollection(ids, look)).toEqual(look);
      const name = garmentImageName(bottomId), path = editorialPath(name);
      const revision = createHash('sha256').update(readFileSync(`public/${path}`)).digest('hex').slice(0, 12);
      const request = combinationRequest(ids, 'https://zanark.github.io/Valet-de-chambre/', undefined, look);
      expect(request).toMatchObject({
        selection: { garmentIds: ids, requestedHem: 'untucked', matchedOutfitKey: outfitKey(look), status: 'catalogued' },
        assessment: null, template: { style: 'full-untucked', generatedImageFiles: 0 },
      });
      expect(request.selection.pieces[1].reference).toMatchObject({
        repositoryPath: `public/${path}`, revision,
        url: `https://zanark.github.io/Valet-de-chambre/${path}?v=${revision}`,
        kind: expect.stringContaining('Not a photograph of the owned jeans'),
      });
      const ratings = { 'white-tee--light-grey-jeans': 5, [`white-tee--${bottomId}`]: 2, [outfitKey(look)]: 4 };
      expect(validateLife(JSON.parse(JSON.stringify({ ...initialLife(), ratings }))).ratings).toEqual(ratings);
    });
  });

  it('catalogues distinct solid-tee hems and layers with only their exact authored assessments', () => {
    const recipes = outfitCatalogue().flatMap(group => group.variants).filter(recipe =>
      recipe.garmentIds.at(-1) === bottomId && recipe.garmentIds.some(solidOversizedTee));
    expect(recipes.flatMap(recipe => recipe.privateOutfitKeys).sort()).toEqual(solidTeeKeys);
    expect(recipes).toHaveLength(solidTeeKeys.length);
    const titles = recipes.map(recipe => {
      expect(recipe.supportedByApp).toBe(true);
      expect(recipe.images).toBeNull();
      const look = recipe.outfit!;
      expect(validOutfit(look) && !outfitUsesReference(look)).toBe(true);
      const acid = blackAcidWashAssessments.get(outfitKey(look));
      const review = fashionReviewIfAvailable(look, false);
      if (acid) expect(review).toMatchObject({ edition: blackAcidWashReviewEdition, points: acid.points });
      else expect(review).toBeNull();
      const title = outfitEditorialTitle(look);
      expect(title).toContain(solidOversizedTeeIn(look)!.garment.name);
      return title;
    });
    expect(new Set(titles).size).toBe(solidTeeKeys.length);
  });

  it('makes plain-denim templates and revisioned products match selections and explicit exports', () => {
    const groups = outfitCatalogue().filter(group => group.variants[0].garmentIds.includes(deepBlackJeansId));
    for (const recipe of groups.flatMap(group => group.variants).filter(recipe => recipe.supportedByApp)) {
      expect(recipe.images).toBeNull();
      if (poloProductFor(recipe.garmentIds[0]) && photographicPreviewPending(recipe)) {
        expect(photographicPreviewPending(recipe)).toBe(true);
        expect(outfitTemplate(recipe)).toContain('Garment references only.');
        expect(recipe.modelPreview?.status).toBe('polo-product-only');
        continue;
      }
      if (collaredShirtIds.includes(recipe.garmentIds[0]) && photographicPreviewPending(recipe)) {
        expect(photographicPreviewPending(recipe)).toBe(true);
        expect(recipe.modelPreview).toMatchObject({ status: 'blocked-no-qualified-full-button-base',
          family: null, sourcePhoto: null, generatedImageFiles: 0 });
        expect(() => photoTemplateFor(recipe)).toThrow(/qualified/);
        expect(outfitTemplate(recipe)).toContain('Model preview unavailable');
        const request = combinationRequest(recipe.garmentIds, 'https://example.com/Valet-de-chambre/', undefined, recipe.outfit!);
        expect(request.template).toBeNull();
        continue;
      }
      if (recipe.garmentIds.some(id => wardrobe.some(g => g.id === id && g.model === 'graphic-tee'))) {
        const family = recipe.garmentIds.length === 3 ? 'graphic-tees-skater' : 'graphic-tees-standalone';
        if (recipe.garmentIds.some(id => graphicTeeReferenceOnlyIds.has(id))) {
          expect(recipe.modelPreview).toMatchObject({ templateRoute: family, artwork: [] });
          expect(outfitTemplate(recipe)).toContain('for garment references only');
          continue;
        }
        expect(photographicPreviewPending(recipe)).toBe(false);
        const template = photoTemplateFor(recipe);
        expect(template.family).toBe(family);
        expect(template.fixedPhotograph ?? false).toBe(false);
        expect(template.masks.bottom).toBeTruthy();
        expect(recipe.modelPreview).toMatchObject({ status: 'ready-masked-photographic-template',
          family, graphicTeeHem: 'untucked', printPreserving: true, generatedImageFiles: 0 });
        expect(template.limits).toContain('Retained cargo-denim pockets, cut and straight legs');
        expect(outfitTemplate(recipe)).toContain('Print-preserving photographic template');
        continue;
      }
      const template = photoTemplateFor(recipe);
      expect(template.masks.bottom).toBeTruthy();
      expect(template.fixedPhotograph).not.toBe(true);
      expect(template.family).not.toMatch(/cargo|carpenter/);
    }
    const look = { topId: 'white-tee', bottomId: deepBlackJeansId, tuck: 'untucked' as const };
    expect(matchCollection([look.topId, look.bottomId], look)).toEqual(look);
    const request = combinationRequest([look.topId, look.bottomId], 'https://zanark.github.io/Valet-de-chambre/', undefined, look);
    expect(request.selection.status).toBe('catalogued');
    expect(request.assessment?.edition).toBe(deepBlackJeansEdition);
    expect(request.template?.style).toBe('full-untucked');
    expect(request.selection.pieces[1].reference.url).toContain('deep-black-straight-jeans.webp?v=483f8b9af254');
    const name = garmentImageName(deepBlackJeansId);
    const hash = createHash('sha256').update(readFileSync(`public/${editorialPath(name)}`)).digest('hex');
    expect(editorialRevision(name)).toBe(hash.slice(0, 12));
  });
});
