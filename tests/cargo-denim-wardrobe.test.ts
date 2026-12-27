import { describe, expect, it } from 'vitest';
import { onboardedEntries } from '../src/onboarded-garments.generated';
import { garmentCollectionType } from '../src/collection-filters';
import { describeOutfit, getGarment, hasOutfitArtwork, outfitCombinations, outfitEditorialTitle, outfitGarmentIds, outfitKey, outfitUsesReference, shacketOuters, sweatshirtCombinations, validOutfit, wardrobe, type Outfit } from '../src/wardrobe';
import { fashionReview, fashionReviewIfAvailable } from '../src/fashion-score';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { outfitTemplate, photoTemplateFor, photographicPreviewPending } from '../src/outfit-template';
import { fashionDirections, fashionOutfit } from '../src/fashion';
import { initialPreferences, loadPreferences, savePreferences } from '../src/storage';
import { initialLife, rateCombination } from '../src/life';
import { preferenceExport } from '../src/preferences-export';
import { combinationRequest, matchCollection } from '../src/collection-builder';
import { cosplayCombinations } from '../src/wardrobe';
import { konohaLeafEntries, konohaLeafId } from '../src/konoha-leaf-data';
import mandarinStyle from '../src/mandarin-style.json' with { type: 'json' };
import { blueIvoryCheckId } from '../src/blue-ivory-check';
import sweatshirtColours from '../src/sweatshirt-colours.json' with { type: 'json' };
import oliveMandarin from '../src/olive-mandarin-colour.json' with { type: 'json' };
import { collaredShirtEntries, collaredShirtIds } from '../src/collared-shirts-data';
import { registeredShirtBases } from '../src/registered-shirt-construction';
import { graphicTeeEntries, graphicTeeIds } from '../src/graphic-tees-data';
import { graphicTeeReferenceOnlyIds } from '../src/graphic-tees-data';
import { blackAcidWashAssessments, blackAcidWashReviewEdition } from '../src/black-acid-wash-assessments';
import { solidOversizedTee, solidOversizedTeeIn, solidOversizedTees } from '../src/solid-oversized-tees';
import { oliveRibbedShacketId } from '../src/olive-ribbed-shacket-data';
import shackets from '../src/shacket-style.json' with { type: 'json' };
import { heatherGreyWaffleEntry, heatherGreyWaffleId } from '../src/heather-grey-waffle';

const entry = onboardedEntries.find(entry => entry.garment.id === 'indigo-cargo-jeans');
describe.skipIf(!entry)('owned dark indigo cargo denim', () => {
  const bottomId = 'indigo-cargo-jeans';
  const blackOuter = onboardedEntries.find(entry => entry.garment.id === 'black-corduroy-shacket');
  const addedKeys = Object.keys(blackOuter?.compositions ?? {}).filter(key => key.includes(`--${bottomId}--`));
  const checkedKeys = Object.keys(onboardedEntries.find(entry => entry.garment.id === blueIvoryCheckId)?.compositions ?? {})
    .filter(key => key.includes(`--${bottomId}`) && !key.startsWith(`${blueIvoryCheckId}--`));
  const sweatshirtKeys = sweatshirtCombinations().filter(look => look.bottomId === bottomId).map(outfitKey);
  const cosplayKeys = cosplayCombinations().filter(look => look.bottomId === bottomId).map(outfitKey);
  const konohaKeys = Object.keys(konohaLeafEntries[0].compositions).filter(key => key.startsWith(`${konohaLeafId}--${bottomId}`));
  const shirtEntries = onboardedEntries.filter(entry => ['collared-popover-shirt', 'mandarin-shirt'].includes(entry.garment.model));
  const shirtKeys = shirtEntries.flatMap(entry => Object.keys(entry.compositions).filter(key => key.startsWith(`${entry.garment.id}--${bottomId}`)));
  const shirtGroups = shirtEntries.filter(entry => shirtKeys.some(key => key.startsWith(`${entry.garment.id}--`))).length;
  const legacyKeys = [...Object.keys(entry?.compositions ?? {}), ...addedKeys, ...sweatshirtKeys,
    ...cosplayKeys, ...konohaKeys, ...shirtKeys, ...checkedKeys];
  const legacyKeySet = new Set(legacyKeys);
  const legacyIds = new Set(legacyKeys.flatMap(key => key.split('--').map(id => id.replace(/^(outer-|owned-)/, ''))));
  const currentEntries = [...collaredShirtEntries, ...graphicTeeEntries, heatherGreyWaffleEntry];
  const currentAuthored = new Map(currentEntries.flatMap(entry => Object.entries(entry.compositions))
    .filter(([key]) => key.split('--')[1] === bottomId));
  const currentPending = new Map(currentEntries.flatMap(entry => Object.entries(entry.pendingRecommendations ?? {}))
    .filter(([key]) => key.split('--')[1] === bottomId));
  const currentKeys = [...currentAuthored.keys(), ...currentPending.keys()];
  const ribbedKeys = [...shackets.innerIds, konohaLeafId].map(topId => `${topId}--${bottomId}--outer-${oliveRibbedShacketId}`);
  const solidTeeKeys = solidOversizedTees.flatMap<Outfit>(tee => [
    { topId: tee.id, bottomId },
    { topId: tee.id, bottomId, tuck: 'tucked' },
    ...wardrobe.filter(inner => inner.model === 'long-sleeve' && inner.id !== konohaLeafId)
      .map<Outfit>(inner => ({ topId: inner.id, bottomId, layered: true, shortSleeveColor: `owned-${tee.id}` })),
    ...shacketOuters().filter(outer => outer.id !== blueIvoryCheckId && outer.id !== 'olive-black-checked-shacket')
      .map(outer => ({ topId: tee.id, bottomId, outerId: outer.id })),
  ]).map(outfitKey).sort();
  it('covers exactly every supported owned recipe without promoting historical references, joggers or old scores', () => {
    expect(entry!.garment).toMatchObject({ category: 'bottom', model: 'cargo', texture: 'denim', family: 'denim', size: null });
    expect(garmentCollectionType(entry!.garment)).toBe('cargo-jeans');
    const endpoint = outfitCombinations().filter(look => look.bottomId === bottomId);
    const looks = endpoint.filter(look => legacyKeySet.has(outfitKey(look)));
    expect(addedKeys).toHaveLength(blackOuter ? 8 : 0);
    expect(Object.keys(entry!.compositions)).toHaveLength(184);
    expect(konohaKeys).toHaveLength(7);
    expect(new Set(looks.map(outfitKey))).toEqual(new Set([...Object.keys(entry!.compositions), ...addedKeys, ...sweatshirtKeys, ...cosplayKeys, ...konohaKeys, ...shirtKeys, ...checkedKeys]));
    expect(new Set(looks.map(outfitKey)).size).toBe(191 + addedKeys.length + sweatshirtKeys.length + cosplayKeys.length + shirtKeys.length + checkedKeys.length);
    expect(endpoint.map(outfitKey).sort()).toEqual([...legacyKeys, ...currentKeys, ...solidTeeKeys, ...ribbedKeys].sort());
    expect(new Set(endpoint.map(outfitKey)).size).toBe(endpoint.length);
    for (const look of endpoint.filter(look => !legacyKeySet.has(outfitKey(look)) && !solidOversizedTeeIn(look))) {
      const key = outfitKey(look);
      const authored = currentAuthored.get(key);
      expect(validOutfit(look)).toBe(true);
      expect(outfitUsesReference(look)).toBe(false);
      if (look.outerId === oliveRibbedShacketId) {
        expect(fashionReviewIfAvailable(look, false)).toBeNull();
        expect(describeOutfit(look)).toMatchObject({ status: 'held', score: 0 });
      } else if (authored) {
        expect(describeOutfit(look)).toMatchObject(authored.recommendation);
        expect(fashionReviewIfAvailable(look, false)).toMatchObject({ edition: authored.assessment.version,
          points: authored.assessment.points, reference: false });
      } else {
        const pending = currentPending.get(key);
        if (!pending) throw new Error(`Missing installed recommendation for ${key}`);
        expect(fashionReviewIfAvailable(look, false)).toBeNull();
        expect(describeOutfit(look)).toMatchObject(pending);
      }
      expect(hasOutfitArtwork(look)).toBe(false);
    }
    for (const look of looks.filter(look => look.topId !== konohaLeafId)) {
      expect(validOutfit(look)).toBe(true);
      expect(outfitUsesReference(look)).toBe(false);
      expect(hasOutfitArtwork(look)).toBe(false);
      if (getGarment(look.topId).model === 'mandarin-shirt') {
        const recommendation = shirtEntries.find(entry => entry.garment.id === look.topId)!.compositions[outfitKey(look)].recommendation;
        expect(describeOutfit(look)).toMatchObject({ status: recommendation.status, score: recommendation.score });
      } else {
        expect(describeOutfit(look)).toMatchObject({ status: 'held', score: 0 });
      }
      expect(fashionReview(look)).toMatchObject({
        edition: look.topId === oliveMandarin.garmentId ? oliveMandarin.edition.version : shirtEntries.find(entry => entry.garment.id === look.topId)?.compositions[outfitKey(look)]?.assessment.version ?? (sweatshirtColours.products.some(product => product.id === look.topId) ? sweatshirtColours.version : look.topId === blueIvoryCheckId || look.outerId === blueIvoryCheckId ? 'valet-fashion-blue-ivory-check-v1' : look.topId === 'ben-10-alien-force-jacket' ? 'valet-fashion-v37-ben-10-alien-force' : look.topId === 'yuji-itadori-hoodie' ? 'valet-fashion-v35-yuji-itadori' : look.topId === 'raimon-jersey' ? 'valet-fashion-v31-raimon' : look.topId === 'pink-clay-sweatshirt' ? 'valet-fashion-v29-light-pink' : getGarment(look.topId).model === 'sweatshirt' ? 'valet-fashion-v26-sweatshirts'
          : look.outerId === 'black-corduroy-shacket' ? 'valet-fashion-v25-black-corduroy' : 'valet-fashion-v24-indigo-cargo-denim'), reference: false,
      });
    }
    for (const outer of shacketOuters()) {
      expect(looks.filter(look => look.outerId === outer.id)).toHaveLength(
        outer.id === 'olive-black-checked-shacket' || outer.id === oliveRibbedShacketId ? 0 : 9);
    }
    expect(validOutfit({ topId: 'reference-short-tee', bottomId })).toBe(false);
    expect(validOutfit({ topId: 'olive-ribbed', bottomId })).toBe(false);
    expect(validOutfit({ topId: 'white-tee', bottomId, shortSleeveColor: 'red' })).toBe(false);
    expect(validOutfit({ topId: 'black-oversized-hoodie', bottomId })).toBe(false);
    expect(validOutfit({ topId: 'lilac-tee', bottomId, layered: true, shortSleeveColor: 'cloud-white' })).toBe(true);
  });
  it('retains prospective board limits and routes every supported palette to the cargo photo, not invented denim geometry', () => {
    const endpoint = outfitCatalogue().filter(group => group.variants[0].garmentIds.at(-1) === bottomId
      && !group.variants[0].garmentIds.some(solidOversizedTee));
    const groups = endpoint.filter(group => group.variants[0].garmentIds.every(id => legacyIds.has(id)));
    expect(groups).toHaveLength(181 + addedKeys.length + sweatshirtKeys.length + cosplayKeys.length + shirtGroups + checkedKeys.length);
    const variants = groups.flatMap(group => group.variants);
    expect(variants).toHaveLength(206 + addedKeys.length + sweatshirtKeys.length + cosplayKeys.length + shirtKeys.length + checkedKeys.length);
    expect(variants.filter(variant => variant.supportedByApp)).toHaveLength(174 + addedKeys.length + sweatshirtKeys.length + cosplayKeys.length + shirtKeys.length + checkedKeys.length);
    expect(variants.filter(variant => !variant.supportedByApp)).toHaveLength(32);
    const additions = endpoint.filter(group => !group.variants[0].garmentIds.every(id => legacyIds.has(id)))
      .flatMap(group => group.variants);
    expect(additions.flatMap(variant => variant.privateOutfitKeys).sort()).toEqual([...currentKeys, ...ribbedKeys].sort());
    for (const variant of additions) {
      expect(variant.supportedByApp).toBe(true);
      expect(variant.images).toBeNull();
      const request = combinationRequest(variant.garmentIds, 'https://example.com/Valet-de-chambre/', undefined, variant.outfit!);
      expect(request.selection).toMatchObject({ garmentIds: variant.garmentIds, requestedHem: variant.hem,
        matchedOutfitKey: outfitKey(variant.outfit!), layerOrder: variant.garmentIds.slice(0, -1), status: 'catalogued' });
      if (variant.outerId === oliveRibbedShacketId) {
        expect(request.template).toMatchObject({ garmentIds: variant.garmentIds, generatedImageFiles: 0,
          limits: expect.stringContaining('rib spacing') });
        continue;
      }
      if (variant.garmentIds.includes(heatherGreyWaffleId)) {
        const family = variant.hem === null
          ? (getGarment(variant.garmentIds[0]).neckline === 'henley' ? 'skater-henley' : 'skater')
          : `half-${variant.hem}`;
        expect(request.template).toMatchObject({ style: family, garmentIds: variant.garmentIds, generatedImageFiles: 0,
          limits: expect.stringContaining('does not reconstruct this tee’s exact heather grain') });
      } else if (variant.garmentIds.some(id => graphicTeeIds.has(id))) {
        const family = variant.garmentIds.length === 3 ? 'graphic-tees-skater' : 'graphic-tees-standalone';
        if (variant.garmentIds.some(id => graphicTeeReferenceOnlyIds.has(id))) {
          expect(request).toMatchObject({ template: null, modelPreview: { templateRoute: family, artwork: [] } });
          expect(outfitTemplate(variant)).toContain('for garment references only');
          continue;
        }
        const base = photoTemplateFor(variant);
        expect(photographicPreviewPending(variant)).toBe(false);
        expect(base.family).toBe(family);
        expect(base.fixedPhotograph ?? false).toBe(false);
        expect(variant.modelPreview).toMatchObject({ status: 'ready-masked-photographic-template',
          family, printPreserving: true, graphicTeeHem: 'untucked',
          innerHem: variant.garmentIds.length === 3 ? 'tucked' : null, generatedImageFiles: 0 });
        expect(outfitTemplate(variant)).toContain('Print-preserving photographic template');
        expect(outfitTemplate(variant)).not.toContain('Model preview unavailable');
        expect(request.template).toMatchObject({ style: family, garmentIds: variant.garmentIds, hem: variant.hem,
          sourcePhoto: base.photo, masks: base.masks, generatedImageFiles: 0 });
        expect(request.modelPreview).toEqual(variant.modelPreview);
      } else {
        expect(collaredShirtIds).toContain(variant.garmentIds[0]);
        const family = `${variant.garmentIds[0]}-${variant.hem}`;
        if (registeredShirtBases[family]) {
          expect(request.template).toMatchObject({ style: family, masks: registeredShirtBases[family]!.masks });
          expect(request.modelPreview).toMatchObject({ status: 'ready-masked-photographic-template', family });
        } else {
          expect(photographicPreviewPending(variant)).toBe(true);
          expect(() => photoTemplateFor(variant)).toThrow(/qualified/);
          expect(outfitTemplate(variant)).toContain('Model preview unavailable');
          expect(request.template).toBeNull();
          expect(request.modelPreview).toMatchObject({ status: 'blocked-no-qualified-full-button-base', family: null,
            sourcePhoto: null, garmentIds: variant.garmentIds, hem: variant.hem, generatedImageFiles: 0 });
        }
      }
      expect(variant.garmentIds.some(id => id === heatherGreyWaffleId || graphicTeeIds.has(id) || collaredShirtIds.includes(id))).toBe(true);
    }
    for (const variant of variants) {
      if (variant.mode === 'mandarin') {
        const descriptor = mandarinStyle.garments.find(garment => garment.id === variant.garmentIds[0])!;
        expect(photoTemplateFor(variant).family).toBe(`mandarin-${descriptor.construction}${descriptor.fixedTop ? '-jeans' : ''}`);
        expect(variant.images).toBeNull();
        continue;
      }
      if (variant.garmentIds.includes(blueIvoryCheckId)) {
        expect(photoTemplateFor(variant).family).toMatch(/^oversized-check-(konoha-)?straight-cargo$/);
        expect(variant.images).toBeNull();
        continue;
      }
      if (variant.garmentIds[0] === konohaLeafId) {
        expect(photoTemplateFor(variant).family).toMatch(/^konoha-leaf-(tucked|untucked|shacket)-cargo$/);
        expect(variant.images).toBeNull();
        continue;
      }
      expect(photoTemplateFor(variant).photo).toMatch(variant.mode === 'colored-shirts'
        ? /templates\/colored-shirts\/popover-(tucked|untucked)\.webp$/ : variant.mode === 'mandarin'
        ? /templates\/mandarin\/mandarin-(?:button-through|popover)-jeans\.webp$/ : variant.cosplayId === 'ben-10-alien-force'
        ? /templates\/cosplay\/ben-10-alien-force-native-big-chill-v\d+\.webp$/ : variant.cosplayId === 'yuji-itadori'
        ? /cosplay-templates\/yuji-itadori\.webp$/ : variant.cosplayId === 'goenji-shuuya'
        ? /cosplay-templates\/goenji-shuuya\.webp$/ : variant.mode === 'sweatshirt'
        ? /sweatshirt-templates\/(?:oversized|relaxed)-cargo-denim\.webp$/
        : /(?:black-cargos|shacket-cargo-central-v1)\.webp$/);
      expect(variant.images).toBeNull();
    }
    const style = fashionDirections.find(style => style.id === 'grunge')!;
    expect(fashionOutfit(style.variants[0], false, 'cloud-white', bottomId))
      .toEqual({ topId: 'lilac-tee', bottomId, layered: true, shortSleeveColor: 'cloud-white' });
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
      const authoredAcidWash = blackAcidWashAssessments.get(outfitKey(look));
      const review = fashionReviewIfAvailable(look, false);
      if (authoredAcidWash) expect(review).toMatchObject({ edition: blackAcidWashReviewEdition, points: authoredAcidWash.points });
      else expect(review).toBeNull();
      const title = outfitEditorialTitle(look);
      expect(title).toContain(solidOversizedTeeIn(look)!.garment.name);
      return title;
    });
    expect(new Set(titles).size).toBe(solidTeeKeys.length);
  });
  it('round-trips an independent exact rating, saved outfit and both exports with revisioned product references', () => {
    const outfit = { topId: 'white-tee', bottomId };
    const key = outfitKey(outfit), combination = outfitGarmentIds(outfit).join('--');
    const selectable: Outfit[] = [outfit, { ...outfit, tuck: 'untucked' },
      { topId: 'lilac-tee', bottomId, layered: true, shortSleeveColor: 'cloud-white' }];
    for (const look of selectable) {
      expect(matchCollection(outfitGarmentIds(look), look)).toEqual(look);
    }
    const values = new Map<string, string>();
    const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
    const preferences = { ...initialPreferences(), outfit, saved: [{ ...outfit, id: key }] };
    savePreferences(storage, preferences);
    expect(loadPreferences(storage)).toMatchObject({ outfit, saved: preferences.saved });
    const life = initialLife();
    rateCombination(life, combination, 4);
    const variant = outfitCatalogue().find(group => group.key === combination)!.variants.find(variant => variant.hem === 'tucked')!;
    const request = combinationRequest(variant.garmentIds, 'https://example.com/Valet-de-chambre/', '2026-12-22T00:00:00Z', outfit);
    expect(request.selection.requestedHem).toBe('tucked');
    expect(request.selection.status).toBe('catalogued');
    expect(request.selection.garmentIds).toEqual(variant.garmentIds);
    expect(request.selection.pieces.at(-1)!.reference.repositoryPath).toBe(`public/editorial/garments/outlined/${bottomId}.webp`);
    const handoff = preferenceExport({ preferences, privateData: life, session: {}, storageWarnings: [] });
    expect(handoff.preferences.outfit).toEqual(outfit);
    expect(handoff.privateTools.combinationRatings[combination]).toBe(4);
    expect(handoff.outfitChoices.find(choice => choice.key === key)!.fashionAssessment?.edition).toBe('valet-fashion-v24-indigo-cargo-denim');
  });
});
