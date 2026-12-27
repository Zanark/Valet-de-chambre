import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import contract from '../src/graphic-tees-contract.json' with { type: 'json' };
import stickers from '../src/graphic-tees-sticker-products.json' with { type: 'json' };
import { eepyGraphicTeeId, garudaGraphicTeeId, gojoGraphicTeeId, graphicTeeEntries, graphicTeeIds, graphicTeeImageAlt, isGraphicTeeSelection } from '../src/graphic-tees-data';
import { describeOutfit, getGarment, hasOutfitArtwork, wardrobe, outfitCombinations, outfitGarmentIds, outfitKey, outfitTuck, outfitUsesReference, validOutfit, type Outfit } from '../src/wardrobe';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { fashionDirections, fashionOutfit, fashionShirts, fashionTrouserColours } from '../src/fashion';
import { combinationRequest, garmentLooks, matchCollection } from '../src/collection-builder';
import { checkedShacketSleeves, photographicPreviewPending, photoTemplateFor, outfitQuickLook, setCheckedShacketSleeves } from '../src/outfit-template';
import { graphicTeeArtwork, graphicTeeTemplateRoute } from '../src/graphic-tees-preview';
import { editorialPath, editorialRevision } from '../src/editorial-assets';
import { changeStyleLook, initialStyleLook, styleOptions } from '../src/style-selection';
import { fashionReviewIfAvailable, scoreBadge } from '../src/fashion-score';
import { fashionEvidence } from '../src/fashion-evidence';
import { garmentCollectionType } from '../src/collection-filters';
import { preferenceExport } from '../src/preferences-export';
import { initialLife, rateOutfit, validateLife } from '../src/life';
import { initialPreferences, loadPreferences } from '../src/storage';
import { brownStraightJeansId } from '../src/brown-straight-fit-jeans';
import { blackSwordsmanCompositions, blackSwordsmanGraphicTeeId, blackSwordsmanReviewEdition } from '../src/black-swordsman-graphic-tee-assessments';
import { graphicTeeReferenceOnlyIds } from '../src/graphic-tees-data';

const reviewedIds = new Set(contract.garmentIds);
const isReviewed = (look: Outfit) => contract.bottomIdsAtReview.includes(look.bottomId)
  && isGraphicTeeSelection(look) && outfitGarmentIds(look).some(id => reviewedIds.has(id));
const currentBottoms = [...contract.bottomIdsAtReview, brownStraightJeansId];
const graphicKeysFor = (id: string, bottoms = currentBottoms) => bottoms.flatMap(bottom => [
  `${id}--${bottom}`, ...contract.innerIdsAtReview.map(inner => `${inner}--${bottom}--owned-${id}`),
]).sort();
const expectedGojoKeys = graphicKeysFor(gojoGraphicTeeId);
const styleLooks = (id: string) => garmentLooks(id).filter(isGraphicTeeSelection);
const styleRecipes = (id: string) => outfitCatalogue().flatMap(group => group.variants)
  .filter(recipe => recipe.garmentIds.includes(id) && recipe.outfit && isGraphicTeeSelection(recipe.outfit));

describe('Graphic Tees shared integration', () => {
  it('preserves every authored exact identity and forbids tucking the printed outer', () => {
    const looks = outfitCombinations().filter(isReviewed);
    const authored = graphicTeeEntries.filter(entry => reviewedIds.has(entry.garment.id)).flatMap(entry => Object.keys(entry.compositions));
    expect(looks).toHaveLength(840);
    expect(new Set(looks.map(outfitKey)).size).toBe(840);
    expect(looks.map(outfitKey).sort()).toEqual(authored.sort());
    for (const id of graphicTeeIds) {
      const garment = wardrobe.filter(g => g.id === id);
      expect(garment).toHaveLength(1);
      expect(garmentCollectionType(garment[0])).toBe('oversized-half-sleeves');
      expect(validOutfit({ topId: id, bottomId: 'black-cargos', tuck: 'tucked' })).toBe(false);
      expect(validOutfit({ topId: id, bottomId: 'black-cargos', outerId: 'navy-corduroy-shacket' })).toBe(false);
      expect(validOutfit({ topId: 'brown-waffle', bottomId: 'black-cargos', layered: true, shortSleeveColor: `owned-${id}` })).toBe(false);
    }
    expect(outfitCatalogue().filter(group => group.variants[0].outfit && isReviewed(group.variants[0].outfit))).toHaveLength(840);
  });

  it('joins Black Swordsman to every legal ordered Graphic Tees pairing, with independent assessments and no print transfer', () => {
    const id = blackSwordsmanGraphicTeeId;
    const looks = styleLooks(id);
    const expected = graphicKeysFor(id);
    expect(wardrobe.filter(garment => garment.id === id)).toEqual([expect.objectContaining({
      model: 'graphic-tee', category: 'top', size: null,
    })]);
    expect(looks.filter(look => !look.layered)).toHaveLength(25);
    expect(looks.filter(look => look.layered)).toHaveLength(150);
    expect(looks.map(outfitKey).sort()).toEqual(expected);
    expect(Object.keys(blackSwordsmanCompositions).sort()).toEqual(expected);
    const recipes = new Map(styleRecipes(id).map(recipe => [recipe.privateOutfitKeys[0], recipe]));
    expect([...recipes.keys()].sort()).toEqual(expected);
    expect(new Set(looks.map(look => describeOutfit(look).title)).size).toBe(expected.length);
    for (const look of looks) {
      const key = outfitKey(look);
      const recipe = recipes.get(key)!;
      const route = look.layered ? 'graphic-tees-skater' : 'graphic-tees-standalone';
      expect(validOutfit(look)).toBe(true);
      expect(validOutfit({ ...look, tuck: 'tucked' })).toBe(false);
      expect(outfitTuck(look)).toBe(look.layered ? 'tucked' : 'untucked');
      expect(matchCollection(outfitGarmentIds(look), look)).toEqual(look);
      expect(outfitUsesReference(look) || hasOutfitArtwork(look)).toBe(false);
      const review = fashionReviewIfAvailable(look, false)!;
      expect(review).toMatchObject({ edition: blackSwordsmanReviewEdition, reference: false,
        points: blackSwordsmanCompositions[key].assessment.points });
      expect(review.total).toBe(review.points.reduce((sum, point) => sum + point, 0));
      expect(review.scope).not.toContain('pre-correction');
      expect(describeOutfit(look)).toMatchObject({ status: 'held', score: 0 });
      expect(graphicTeeTemplateRoute(recipe)).toBe(route);
      expect(photoTemplateFor.bind(null, recipe)).toThrow(/garment references only/);
      expect(recipe).toMatchObject({ supportedByApp: true, images: null, modelPreview: {
        status: 'graphic-template-artwork-unavailable', templateRoute: route, artwork: [], printPreserving: false,
      } });
    }
    expect(validOutfit({ topId: 'black-henley', bottomId: 'black-cargos', layered: true, shortSleeveColor: `owned-${id}` })).toBe(false);
    expect(validOutfit({ topId: id, bottomId: 'black-cargos', outerId: 'navy-corduroy-shacket' })).toBe(false);
  });

  it('preserves independent Berserk ratings and exports both source-bound garment views without claiming a model image', () => {
    const id = blackSwordsmanGraphicTeeId;
    const old: Outfit = { topId: 'berserk-red-graphic-tee', bottomId: 'black-cargos' };
    const monochrome: Outfit = { ...old, topId: 'berserk-monochrome-graphic-tee' };
    const standalone: Outfit = { ...old, topId: id };
    const layered: Outfit = { topId: 'white-tee', bottomId: old.bottomId, layered: true, shortSleeveColor: `owned-${id}` };
    const looks = [old, monochrome, standalone, layered];
    const privateData = initialLife();
    looks.forEach((look, index) => rateOutfit(privateData, look, index + 1));
    const preferences = { ...initialPreferences(), outfit: layered, saved: looks.map(look => ({ ...look, id: outfitKey(look) })) };
    const restored = validateLife(JSON.parse(JSON.stringify(privateData)));
    const restoredPreferences = loadPreferences({ getItem: () => JSON.stringify(preferences) });
    const outline = stickers.garments.find(garment => garment.id === id)!.editions;
    const front = { side: 'front', repositoryPath: `public/${outline.outlined.path}`, revision: outline.outlined.sha256.slice(0, 12) };
    const back = { side: 'back', repositoryPath: `public/${outline.back!.path}`, revision: outline.back!.sha256.slice(0, 12) };
    for (const edition of [outline.outlined, outline.back!]) {
      expect(createHash('sha256').update(readFileSync(new URL(`../public/${edition.path}`, import.meta.url))).digest('hex')).toBe(edition.sha256);
    }
    for (const [index, look] of looks.entries()) {
      expect(restored.ratings[outfitKey(look)]).toBe(index + 1);
      expect(restoredPreferences.saved.map(outfitKey)).toContain(outfitKey(look));
    }
    for (const look of [standalone, layered]) {
      const ids = outfitGarmentIds(look);
      const request = combinationRequest(ids, 'https://example.test/Valet-de-chambre/', undefined, look);
      expect(request.selection).toMatchObject({ matchedOutfitKey: outfitKey(look), layerOrder: ids.slice(0, -1), requestedHem: outfitTuck(look) });
      expect(request.selection.pieces.find(piece => piece.id === id)?.reference).toMatchObject({
        repositoryPath: front.repositoryPath, revision: front.revision,
        additionalViews: [{ ...back, url: `https://example.test/Valet-de-chambre/${outline.back!.path}?v=${back.revision}` }],
      });
      expect(request).toMatchObject({ template: null, assessment: { edition: blackSwordsmanReviewEdition },
        modelPreview: { generatedImageFiles: 0, artwork: [], printPreserving: false } });
    }
  });

  it('installs Gojo exactly once with all 175 independently unscored identities and the original six crew inners', () => {
    const gojo = getGarment(gojoGraphicTeeId);
    expect(wardrobe.filter(garment => garment.id === gojo.id)).toEqual([gojo]);
    expect(gojo).toMatchObject({ family: 'lilac', model: 'graphic-tee', category: 'top', neckline: 'crew', size: null });
    expect(gojo.texture).toBeUndefined();
    expect(gojo.detail).toMatch(/Smooth body.*Short sleeves.*wearer-left.*Gojo ORA ORA.*fibre unknown/);
    expect(graphicTeeImageAlt(gojo.id)).toContain('front left and back right');

    const entry = graphicTeeEntries.find(item => item.garment.id === gojo.id)!;
    const looks = styleLooks(gojo.id);
    expect(looks.filter(look => !look.layered)).toHaveLength(25);
    expect(looks.filter(look => look.layered)).toHaveLength(150);
    expect(looks.map(outfitKey).sort()).toEqual(expectedGojoKeys);
    expect(Object.keys(entry.pendingRecommendations!).sort()).toEqual(graphicKeysFor(gojoGraphicTeeId, contract.bottomIdsAtReview));
    expect(Object.keys(entry.compositions)).toEqual([]);
    expect(new Set(looks.map(look => describeOutfit(look).title)).size).toBe(expectedGojoKeys.length);
    for (const look of looks) {
      expect(outfitUsesReference(look) || hasOutfitArtwork(look)).toBe(false);
      expect(validOutfit({ ...look, tuck: 'tucked' })).toBe(false);
      expect(validOutfit({ ...look, outerId: 'navy-corduroy-shacket' })).toBe(false);
      expect(describeOutfit(look)).toMatchObject({ status: 'held', score: 0 });
      // A separately published Scoring ledger can fill these keys; no older points may be inherited.
      expect(fashionReviewIfAvailable(look, false)).toBeNull();
      const evidence = fashionEvidence(look);
      expect(evidence).toMatchObject({
        key: outfitKey(look), scope: 'owned composition',
        hem: look.layered ? 'tucked' : 'untucked',
        styling: look.layered ? 'Tucked inner under untucked graphic tee' : 'untucked',
      });
      expect(evidence.garments[look.layered ? 1 : 0]).toMatchObject({ id: gojo.id, role: look.layered ? 'outer' : 'top' });
    }
    for (const topId of ['black-henley', 'konoha-leaf-long-sleeve', 'light-blue-long-sleeve']) {
      expect(validOutfit({ topId, bottomId: 'black-cargos', layered: true, shortSleeveColor: `owned-${gojo.id}` })).toBe(false);
    }
    expect(validOutfit({ topId: 'white-tee', bottomId: 'black-cargos', outerId: gojo.id })).toBe(false);
    expect(validOutfit({ topId: gojo.id, bottomId: 'black-cargos', layered: true })).toBe(false);
  });

  it('keeps standalone and crew-layer selectors independent, with no tucked graphic variant', () => {
    const style = fashionDirections.find(s => s.id === 'graphic-tees')!;
    expect(fashionDirections.filter(s => s.id === style.id)).toHaveLength(1);
    expect(style.variants).toHaveLength(6);
    expect(new Set(fashionShirts(style).map(g => g.id))).toEqual(graphicTeeIds);
    expect(fashionTrouserColours(style, 'cargo-jogger').map(g => g.id)).toContain('sand-cargo-joggers');
    for (const variant of style.variants) for (const id of graphicTeeIds) {
      const look = fashionOutfit(variant, false, `owned-${id}`, undefined, variant.outfit.layered ? 'white-tee' : id);
      expect(validOutfit(look)).toBe(true);
      expect(outfitGarmentIds(look)).toContain(id);
      expect(outfitTuck(look)).toBe(variant.outfit.layered ? 'tucked' : 'untucked');
      expect(look.tuck).not.toBe('tucked');
    }
  });

  it('adds every exact Garuda recipe to the shared pickers and leaves scoring to the Action', () => {
    const id = garudaGraphicTeeId, garment = getGarment(id);
    expect(wardrobe.filter(item => item.id === id)).toEqual([garment]);
    expect(garment).toMatchObject({ name: 'Garuda', model: 'graphic-tee', category: 'top', neckline: 'crew', size: null });
    expect(garment.detail).toContain('feather prints across both sleeves');
    const expected = graphicKeysFor(id);
    const entry = graphicTeeEntries.find(item => item.garment.id === id)!;
    const looks = styleLooks(id);
    const recipes = styleRecipes(id);
    expect(looks.map(outfitKey).sort()).toEqual(expected);
    expect(recipes.flatMap(recipe => recipe.privateOutfitKeys).sort()).toEqual(expected);
    expect(Object.keys(entry.pendingRecommendations!).sort()).toEqual(graphicKeysFor(id, contract.bottomIdsAtReview));
    expect(looks.filter(look => !look.layered)).toHaveLength(25);
    for (const look of looks) {
      expect(matchCollection(outfitGarmentIds(look), look)).toEqual(look);
      expect(validOutfit({ ...look, tuck: 'tucked' })).toBe(false);
      expect(hasOutfitArtwork(look)).toBe(false);
      expect(fashionReviewIfAvailable(look, false)).toBeNull();
      expect(fashionEvidence(look).garments.find(piece => piece.id === id)?.role).toBe(look.layered ? 'outer' : 'top');
    }
    for (const recipe of recipes) {
      expect(photoTemplateFor(recipe).family).toBe(recipe.garmentIds.length === 3 ? 'graphic-tees-skater' : 'graphic-tees-standalone');
      expect(graphicTeeArtwork(recipe).map(({ path }) => path.split('/').at(-1))).toEqual([
        `${id}-front.png`, `${id}-left-sleeve.png`, `${id}-right-sleeve.png`,
      ]);
    }
    const initial = initialStyleLook('graphic-tees', initialPreferences().outfit);
    const selected = changeStyleLook('graphic-tees', initial, 'outer', id);
    expect(styleOptions('graphic-tees', selected, 'bottom').sort()).toEqual([...currentBottoms].sort());
    expect(styleOptions('graphic-tees', selected, 'top').sort()).toEqual(['', ...contract.innerIdsAtReview].sort());
    const layered = changeStyleLook('graphic-tees', selected, 'top', 'white-tee').outfit;
    const reference = combinationRequest(outfitGarmentIds(layered), 'https://example.com/', undefined, layered)
      .selection.pieces.find(piece => piece.id === id)!.reference;
    expect(reference.repositoryPath).toBe(`public/${editorialPath(`garments/outlined/${id}`)}`);
    expect(new URL(reference.url).searchParams.get('v')).toBe(editorialRevision(`garments/outlined/${id}`));
  });

  it('preserves the approved front-only Eepy print in all 175 previews and both exports', () => {
    const id = eepyGraphicTeeId, garment = getGarment(id);
    const product = stickers.garments.find(item => item.id === id)!;
    expect(garment).toMatchObject({ name: 'Eepy graphic tee', category: 'top', model: 'graphic-tee', size: null });
    expect(product.layout).toBe('front-only');
    expect(Object.keys(product.editions).sort()).toEqual(['opaque', 'outlined', 'transparent']);
    expect(graphicTeeImageAlt(id)).toContain('No back print.');
    const expected = graphicKeysFor(id);
    const looks = styleLooks(id);
    const recipes = styleRecipes(id);
    expect(looks.filter(look => !look.layered)).toHaveLength(25);
    expect(looks.filter(look => look.layered)).toHaveLength(150);
    expect(looks.map(outfitKey).sort()).toEqual(expected);
    expect(recipes.flatMap(recipe => recipe.privateOutfitKeys).sort()).toEqual(expected);
    const recipeByKey = new Map(recipes.map(recipe => [recipe.privateOutfitKeys[0], recipe]));
    const fragments = graphicTeeArtwork(recipes[0]);
    expect(fragments).toEqual([expect.objectContaining({
      path: `editorial/graphic-templates/artwork/${id}-front.png`,
      sourcePath: product.sourceEdition?.path, sourceSHA256: product.sourceEdition?.sha256,
    })]);
    for (const { path, sha256 } of fragments) {
      const bytes = readFileSync(new URL(`../public/${path}`, import.meta.url));
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(sha256);
    }
    expect(looks.every(look => fashionReviewIfAvailable(look, false) === null)).toBe(true);
    const standalone = looks.find(look => !look.layered && look.bottomId === 'black-cargos')!;
    const layered = looks.find(look => look.layered && look.topId === 'white-tee' && look.bottomId === 'black-cargos')!;
    const privateData = initialLife();
    rateOutfit(privateData, standalone, 2);
    rateOutfit(privateData, layered, 4);
    const handoff = preferenceExport({ preferences: initialPreferences(), privateData, session: {}, storageWarnings: [] });
    const choices = new Map(handoff.outfitChoices.filter(choice => choice.garmentIds.includes(id) && isGraphicTeeSelection(choice.outfit))
      .map(choice => [choice.key, choice]));
    expect([...choices.keys()].sort()).toEqual(expected);
    for (const look of looks) {
      const key = outfitKey(look), ids = outfitGarmentIds(look), hem = outfitTuck(look);
      const recipe = recipeByKey.get(key)!;
      const family = look.layered ? 'graphic-tees-skater' : 'graphic-tees-standalone';
      const photo = photoTemplateFor(recipe);
      const template = { style: family, sourcePhoto: photo.photo, sourceSHA256: photo.sha256,
        masks: photo.masks, garmentIds: ids, hem, approximate: true, generatedImageFiles: 0 };
      const modelPreview = {
        status: 'ready-masked-photographic-template', family, sourcePhoto: photo.photo, sourceSHA256: photo.sha256,
        garmentIds: ids, hem, artworkSide: 'front', artwork: fragments, printPreserving: true,
        graphicTeeHem: 'untucked', innerHem: look.layered ? 'tucked' : null, generatedImageFiles: 0,
      };
      expect(recipe).toMatchObject({ supportedByApp: true, images: null, garmentIds: ids, hem, modelPreview });
      expect(photographicPreviewPending(recipe)).toBe(false);
      expect(photo.family).toBe(family);
      expect(outfitQuickLook(recipe)).toContain(`data-template-key="${recipe.key}"`);
      const request = combinationRequest(ids, 'https://example.com/Valet-de-chambre/', undefined, look);
      expect(request.selection).toMatchObject({ matchedOutfitKey: key, garmentIds: ids, requestedHem: hem,
        layerOrder: ids.slice(0, -1) });
      expect(request.selection.pieces.find(piece => piece.id === id)?.reference).toMatchObject({
        repositoryPath: `public/${product.editions.outlined.path}`, revision: product.editions.outlined.sha256.slice(0, 12),
      });
      expect(request).toMatchObject({ assessment: null, template, modelPreview });
      expect(choices.get(key)).toMatchObject({
        personalRating: look === standalone ? 2 : look === layered ? 4 : null,
        artworkAvailable: false, template, modelPreview,
      });
    }
  });

  it('exports distinct standalone and skater templates without changing exact boards and rating keys', () => {
    const variants = outfitCatalogue().flatMap(group => group.variants);
    for (const id of reviewedIds) for (const layered of [false, true]) {
      const look: Outfit = layered
        ? { topId: 'white-tee', bottomId: 'black-cargos', layered: true, shortSleeveColor: `owned-${id}` }
        : { topId: id, bottomId: 'black-cargos', tuck: 'untucked' as const };
      const ids = outfitGarmentIds(look);
      const recipe = variants.find(r => r.privateOutfitKeys.includes(outfitKey(look)))!;
      expect(recipe).toBeTruthy();
      expect(matchCollection(ids, look)).toEqual(look);
      expect(photographicPreviewPending(recipe)).toBe(false);
      const base = photoTemplateFor(recipe);
      expect(base.family).toBe(layered ? 'graphic-tees-skater' : 'graphic-tees-standalone');
      expect(base.crop).toMatchObject({ width: 1024, height: 1536 });
      expect(base.masks.bottom).toBeTruthy();
      expect(!!base.masks.outer).toBe(layered);
      expect(outfitQuickLook(recipe)).toContain('Print-preserving photographic template');
      const request = combinationRequest(ids, 'https://zanark.github.io/Valet-de-chambre/', undefined, look);
      expect(request.selection.garmentIds).toEqual(ids);
      expect(request.selection.matchedOutfitKey).toBe(outfitKey(look));
      expect(request.selection.status).toBe('catalogued');
      expect(request.template).toMatchObject({ style: base.family, generatedImageFiles: 0 });
      expect(request.modelPreview).toMatchObject({
        status: 'ready-masked-photographic-template', printPreserving: true,
        graphicTeeHem: 'untucked', innerHem: layered ? 'tucked' : null,
      });
      expect(request.modelPreview && 'artwork' in request.modelPreview
        ? request.modelPreview.artwork[0].path : null).toContain(`${id}-front`);
      expect(request.selection.pieces.find(g => g.id === id)?.reference.kind).toMatch(/print|photographic/i);
    }
  });

  it('keeps Gojo’s standalone and skater identities distinct through print templates, ratings and both exports', () => {
    const standalone: Outfit = { topId: gojoGraphicTeeId, bottomId: 'black-cargos' };
    const layered: Outfit = { topId: 'white-tee', bottomId: 'black-cargos', layered: true, shortSleeveColor: `owned-${gojoGraphicTeeId}` };
    const old: Outfit = { ...standalone, topId: contract.garmentIds[0] };
    const preferences = { ...initialPreferences(), outfit: layered, saved: [standalone, layered, old].map(look => ({ ...look, id: outfitKey(look) })) };
    const privateData = initialLife();
    [standalone, layered, old].forEach((look, index) => rateOutfit(privateData, look, index + 2));
    privateData.photos[`garment:${gojoGraphicTeeId}`] = 'data:image/png;base64,AAAA';
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    expect(validateLife(JSON.parse(JSON.stringify(privateData)))).toEqual(privateData);
    const handoff = preferenceExport({ preferences, privateData, session: {}, storageWarnings: [] }, true);
    const keys = handoff.outfitChoices.filter(choice => choice.garmentIds.includes(gojoGraphicTeeId)
      && isGraphicTeeSelection(choice.outfit)).map(choice => choice.key);
    expect(keys.sort()).toEqual(expectedGojoKeys);
    expect(handoff.privateTools.photos[`garment:${gojoGraphicTeeId}`]).toBe(privateData.photos[`garment:${gojoGraphicTeeId}`]);
    [standalone, layered].forEach((look, index) => {
      const ids = outfitGarmentIds(look), key = outfitKey(look), hem = outfitTuck(look);
      expect(ids).toEqual(look.layered ? ['white-tee', gojoGraphicTeeId, 'black-cargos'] : [gojoGraphicTeeId, 'black-cargos']);
      expect(matchCollection(ids, look)).toEqual(look);
      const recipe = outfitCatalogue().find(group => group.key === ids.join('--'))!.variants[0];
      const family = look.layered ? 'graphic-tees-skater' : 'graphic-tees-standalone';
      expect(recipe).toMatchObject({
        garmentIds: ids, hem, privateOutfitKeys: [key], images: null,
        styling: look.layered ? 'Crew inner tucked / graphic tee outer untucked' : 'Graphic tee untucked',
      });
      expect(graphicTeeTemplateRoute(recipe)).toBe(family);
      expect(graphicTeeTemplateRoute({ ...recipe, hem: look.layered ? 'untucked' : 'tucked' })).toBeNull();
      expect(photoTemplateFor(recipe).family).toBe(family);
      const modelPreview = {
        family, graphicTeeHem: 'untucked', innerHem: look.layered ? 'tucked' : null,
        artworkSide: 'front', printPreserving: true, generatedImageFiles: 0,
        artwork: [expect.objectContaining({ path: `editorial/graphic-templates/artwork/${gojoGraphicTeeId}-front.png` })],
      };
      const request = combinationRequest(ids, 'https://example.com/Valet-de-chambre/', undefined, look);
      expect(request.selection).toMatchObject({ garmentIds: ids, matchedOutfitKey: key });
      expect(request.modelPreview).toMatchObject(modelPreview);
      const choice = handoff.outfitChoices.find(choice => choice.key === key)!;
      expect(choice).toMatchObject({ personalRating: index + 2, artworkAvailable: false, modelPreview });
      expect(request.assessment).toEqual(fashionReviewIfAvailable(look));
      expect(choice.fashionAssessment).toEqual(request.assessment);
      if (request.assessment === null) expect(scoreBadge(look)).toContain('Editorial assessment pending');
    });
    expect(handoff.outfitChoices.find(choice => choice.key === outfitKey(old))?.personalRating).toBe(4);
  });

  it('keeps cached single-piece looks independent from caller edits and validates every selection', () => {
    const id = 'berserk-red-graphic-tee';
    const first = garmentLooks(id), expected = first.map(outfitKey);
    expect(first.length).toBeGreaterThan(0);
    first[0].topId = 'not-an-owned-garment';
    expect(garmentLooks(id).map(outfitKey)).toEqual(expected);
    expect(() => garmentLooks([id, id])).toThrow('only be selected once');
    expect(() => garmentLooks('not-an-owned-garment')).toThrow('Not an owned');
  });

  it('refreshes checked-sleeve exports without sharing old download masks or dropping graphic metadata', () => {
    const id = 'olive-black-checked-shacket', previous = checkedShacketSleeves(id);
    const input = { preferences: initialPreferences(), privateData: initialLife(), session: {}, storageWarnings: [] };
    const checked = (data: ReturnType<typeof preferenceExport>) =>
      data.outfitChoices.find(choice => choice.outfit.outerId === id && choice.outfit.topId === 'white-tee')!;
    try {
      setCheckedShacketSleeves(id, 'straight');
      const first = preferenceExport(input), firstChoice = checked(first);
      expect(firstChoice.template?.sleeves).toBe('straight');
      firstChoice.template!.masks.bottom = 'tampered-download-mask';
      setCheckedShacketSleeves(id, 'rolled');
      const second = preferenceExport(input), secondChoice = checked(second);
      expect(secondChoice.template?.sleeves).toBe('rolled');
      expect(secondChoice.template?.masks.bottom).not.toBe('tampered-download-mask');
      expect(firstChoice.template?.sleeves).toBe('straight');
      expect(second.outfitChoices.filter(choice => isReviewed(choice.outfit))).toHaveLength(840);
      for (const choice of second.outfitChoices.filter(choice => isGraphicTeeSelection(choice.outfit))) {
        if (choice.garmentIds.some(id => graphicTeeReferenceOnlyIds.has(id))) {
          expect(choice).toMatchObject({ template: null, modelPreview: { status: 'graphic-template-artwork-unavailable', artwork: [] } });
          continue;
        }
        expect(choice).toMatchObject({
          template: { generatedImageFiles: 0 }, modelPreview: { status: 'ready-masked-photographic-template' },
        });
      }
      setCheckedShacketSleeves(id, 'straight');
      expect(checked(preferenceExport(input)).template?.sleeves).toBe('straight');
    } finally {
      setCheckedShacketSleeves(id, previous);
    }
  });
});
