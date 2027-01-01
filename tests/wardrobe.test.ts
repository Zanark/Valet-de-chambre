import { wardrobeCounts } from './wardrobe-counts';
import { describe, expect, it } from 'vitest';
import { getGarment, describeOutfit, hasOutfitArtwork, outfitCombinations, outfitCoverImage, outfitEditorialTitle, outfitGarmentIds, outfitImage, outfitKey, outfitLabel, outfitMode, outfitOuter, outfitTuck, outfitUsesReference, ownedCombinations, randomRecommendation, recommendations, reviewedTrouser, shortSleeveReference, validOutfit, wardrobe } from '../src/wardrobe';
import { fashionDirections, fashionOutfit, fashionShirts, halfSleeveColours, trouserColours, trouserKind } from '../src/fashion';
import { combinationRequest, garmentLooks, matchCollection, ownedPieces } from '../src/collection-builder';
import { fashionReview, fashionReviewIfAvailable, scoreBadge, scoreBreakdown, scoreRubric } from '../src/fashion-score';
import { fashionAutomationRubric } from '../src/fashion-evidence';
import { initialPreferences, loadPreferences, savePreferences } from '../src/storage';
import { createPerlinNoise } from '../src/perlin-noise';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { initialLife, rateOutfit, todayPickCandidates, validateLife } from '../src/life';
import { preferenceExport } from '../src/preferences-export';
import { outfitImageCoverage } from '../src/outfit-image-coverage';
import { editorialAsset, editorialPath, editorialRevision } from '../src/editorial-assets';
import { garmentImageName } from '../src/garment-art';
import qualityEdition from '../src/editorial-quality.json';
import brandEdition from '../src/editorial-brand.json';
import { colourContexts, colourGuideView, colourPalettes, colourSources } from '../src/colour-guide';
import { currentReviewRows } from '../src/fashion-score-data';
import { boardForOutfit, outfitBoard, outfitBoardRecipes } from '../src/outfit-boards';
import { combinationRating, effectiveRatings, outfitCatalogue } from '../src/outfit-catalogue';
import { rateCombination } from '../src/life';
import { outfitTemplate, photoTemplateFor, photographicPreviewPending } from '../src/outfit-template';
import { compositionIdentity, wardrobeInsights } from '../src/wardrobe-insights';
import { onboardedEntries } from '../src/onboarded-garments.generated';
import { checkedColour } from '../src/checked-pattern';
import cosplay from '../src/cosplay-style.json' with { type: 'json' };
import { cosplayCombinations, isCosplayOutfit, isOutfitGarment } from '../src/wardrobe';
import raimon from '../src/raimon-style.json' with { type: 'json' };
import naruto from '../src/naruto-style.json' with { type: 'json' };
import kakashi from '../src/kakashi-style.json' with { type: 'json' };
import yuji from '../src/yuji-style.json' with { type: 'json' };
import { cosplayHems } from '../src/cosplay-hems';
import { standaloneCosplayFor, standaloneCosplayLooks, standaloneCostumeLooks, standaloneHems } from '../src/standalone-cosplay';
import spiderManStitched from '../src/spider-man-stitched-style.json';
import { carpenterJeansIds } from '../src/carpenter-jeans-data';
import { carpenterOuters, garmentQuantity, type Outfit } from '../src/wardrobe';
import { konohaLeafId } from '../src/konoha-leaf-data';
import mandarinStyle from '../src/mandarin-style.json' with { type: 'json' };
import { blueIvoryCheckId } from '../src/blue-ivory-check';
import { darkBrownHoodieEdition, darkBrownHoodieEntries, darkBrownHoodieId } from '../src/dark-brown-hoodie-data';
import hoodieStyle from '../src/hoodie-style.json' with { type: 'json' };
import sweatshirtStyle from '../src/sweatshirt-style.json' with { type: 'json' };
import { mauveJoggerEdition, mauveJoggerEntries, mauveJoggerId } from '../src/mauve-jogger-data';
import { sandJoggerEdition, sandJoggerId } from '../src/sand-jogger-data';
import { deepBlackJeansEdition, deepBlackJeansId } from '../src/deep-black-straight-jeans-data';
import { brownStraightJeansId, brownStraightJeansProductLimits } from '../src/brown-straight-fit-jeans';
import { graphicTeeEntries, graphicTeeIds, graphicTeeProducts, graphicTeeReferenceOnlyIds } from '../src/graphic-tees-data';
import { blackSwordsmanGraphicTeeId } from '../src/black-swordsman-graphic-tee-assessments';
import { solidOversizedTeeIn } from '../src/solid-oversized-tees';
import { poloProductFor, poloStyleName } from '../src/polo-data';
import poloStickers from '../src/polo-sticker-products.json' with { type: 'json' };
import { registeredShirtBases } from '../src/registered-shirt-construction';
import { isTraditionalTop, traditionalStyleName } from '../src/traditional-wear-data';
import traditionalProducts from '../src/traditional-wear-products.json' with { type: 'json' };
import businessCasualBracesProducts from '../src/business-casual-braces-products.json' with { type: 'json' };
import sweatpantsProducts from '../src/sweatpants-products.json' with { type: 'json' };
import { oliveRibbedProductLimits, oliveRibbedShacketId } from '../src/olive-ribbed-shacket-data';
import ribbedShacketProduct from '../public/editorial/garments/sources/olive-ribbed-shacket-supplied-20261227-v1.json' with { type: 'json' };
import solidTeeProducts from '../public/editorial/garments/solid-oversized-v1/manifest.json' with { type: 'json' };
import { collaredShirtIds, floralCollaredShirtId } from '../src/collared-shirts-data';
import { outfitHasSweatpants } from '../src/wardrobe';
import graphicTeesContract from '../src/graphic-tees-contract.json' with { type: 'json' };
import graphicProducts from '../src/graphic-tees-sticker-products.json' with { type: 'json' };
import collaredProducts from '../src/collared-shirts-products.json' with { type: 'json' };
import { heatherGreyProductLimits, heatherGreyScoreVersion, heatherGreyWaffleEntry, heatherGreyWaffleId, heatherGreyWaffleIn, heatherGreyWaffleOuter } from '../src/heather-grey-waffle';
import { blackAcidWashAssessments } from '../src/black-acid-wash-assessments';
import acidWashProduct from '../public/editorial/garments/black-acid-wash-v1/provenance.json' with { type: 'json' };

describe('Heather grey waffle half sleeve', () => {
  it('joins exactly the legal waffle set to one product, both hems and an independently assessed photographic preview', () => {
    const id = heatherGreyWaffleId;
    expect(wardrobe.filter(garment => garment.id === id)).toEqual([
      expect.objectContaining({ category: 'top', model: 'short-sleeve', texture: 'waffle', neckline: 'crew', size: null }),
    ]);
    expect(garmentQuantity(id)).toBe(2);
    expect(getGarment('light-grey-solid-oversized-tee').texture).toBeUndefined();
    expect(getGarment('grey-ribbed').model).toBe('long-sleeve');
    const legacy = outfitCombinations().filter(outfit => validOutfit(outfit) && !outfitUsesReference(outfit) && !outfitHasSweatpants(outfit)
      && outfitGarmentIds(outfit).includes('sand-half-sleeve'));
    const expected = new Set(legacy.map(outfit => outfitKey(outfit.topId === 'sand-half-sleeve'
      ? { ...outfit, topId: id } : { ...outfit, shortSleeveColor: heatherGreyWaffleOuter })));
    const all = outfitCombinations().filter(heatherGreyWaffleIn);
    const looks = all.filter(look => !outfitHasSweatpants(look));
    const manual = all.filter(outfitHasSweatpants);
    expect(manual.map(outfitKey).sort()).toEqual(wardrobe.filter(g => g.model === 'sweatpants')
      .flatMap(g => [`${id}--${g.id}`, `${id}--${g.id}--tucked`]).sort());
    const keys = looks.map(outfitKey);
    expect(keys).toHaveLength(expected.size);
    expect(new Set(keys)).toEqual(expected);
    expect(new Set(Object.keys(heatherGreyWaffleEntry.compositions))).toEqual(expected);
    expect(new Set(looks.map(outfitEditorialTitle)).size).toBe(expected.size);

    const variants = outfitBoardRecipes().filter(recipe => recipe.garmentIds.includes(id)
      && !recipe.garmentIds.some(piece => getGarment(piece).model === 'sweatpants'));
    expect(variants).toHaveLength(expected.size);
    for (const recipe of variants) {
      const { outfit, garmentIds, hem } = recipe;
      expect(recipe.supportedByApp && validOutfit(outfit)).toBe(true);
      expect(recipe.images).toBeNull();
      expect(outfitGarmentIds(outfit!)).toEqual(garmentIds);
      expect(outfitTuck(outfit!)).toBe(hem);
      expect(outfitKey(matchCollection([...garmentIds].reverse(), outfit!)!)).toBe(outfitKey(outfit!));
      const assessment = fashionReview(outfit!);
      expect(assessment).toMatchObject({ edition: heatherGreyScoreVersion, reference: false, note: expect.any(String) });
      expect(assessment.points.length).toBe(scoreRubric.length);
      expect(assessment.points.every((point, index) => Number.isInteger(point) && point >= 0 && point <= scoreRubric[index].maximum)).toBe(true);
      expect(assessment.total).toBe(assessment.points.reduce((sum, point) => sum + point, 0));
      const template = photoTemplateFor(recipe);
      expect(template.masks[garmentIds.length === 2 ? 'top' : 'outer']).toBeTruthy();
      expect(template.masks.bottom).toBeTruthy();
      expect(template.limits).toContain('does not reconstruct this tee’s exact heather grain');
      if (recipe.key === `black-henley--${id}--blue-jeans--layered`) {
        expect(template.limits).toContain('visible outer button placket that the owned crew tee does not have');
      }
    }

    const layered: Outfit = { topId: 'white-tee', bottomId: 'black-cargos', layered: true, shortSleeveColor: heatherGreyWaffleOuter };
    expect(validOutfit({ ...layered, topId: 'konoha-leaf-long-sleeve' })).toBe(false);
    expect(validOutfit({ ...layered, bottomId: 'black-cargo-joggers' })).toBe(false);
    expect(validOutfit({ ...layered, topId: 'black-henley', bottomId: 'deep-black-carpenter-jeans' })).toBe(false);
    expect(validOutfit({ ...layered, topId: id })).toBe(false);
    expect(outfitKey({ ...layered, shortSleeveColor: 'grey' })).toBe('white-tee--black-cargos--grey');
    expect(outfitKey(layered)).toBe('white-tee--black-cargos--owned-heather-grey-half-sleeve');
    const carpenter = looks.filter(outfit => getGarment(outfit.bottomId).model === 'carpenter-jeans');
    expect(new Set(todayPickCandidates(initialLife()).filter(heatherGreyWaffleIn).map(outfitKey)))
      .toEqual(new Set(carpenter.map(outfitKey)));
  });

  it('keeps both hems and layer distinct in private records and in the combination request', () => {
    const id = heatherGreyWaffleId;
    const untucked: Outfit = { topId: id, bottomId: 'black-cargos' };
    const tucked: Outfit = { ...untucked, tuck: 'tucked' };
    const layered: Outfit = { topId: 'black-henley', bottomId: 'blue-jeans', layered: true, shortSleeveColor: heatherGreyWaffleOuter };
    const legacy: Outfit = { topId: 'grey-ribbed', bottomId: 'black-cargos', layered: true, shortSleeveColor: 'charcoal' };
    const looks = [untucked, tucked, layered, legacy], ratings = [1, 4, 3, 5];
    const state = initialLife();
    for (const [index, look] of looks.entries()) rateOutfit(state, look, ratings[index]);
    const restored = validateLife(JSON.parse(JSON.stringify(state)));
    expect(looks.map(look => restored.ratings[outfitKey(look)])).toEqual(ratings);
    for (const outfit of looks.slice(0, 3)) {
      const key = outfitKey(outfit), garmentIds = outfitGarmentIds(outfit);
      const request = combinationRequest(garmentIds, 'https://example.test/Valet-de-chambre/', '2026-12-27', outfit);
      const product = request.selection.pieces.find(piece => piece.id === id)!.reference;
      const image = `public/editorial/garments/outlined/${id}.webp`;
      const exactHash = createHash('sha256').update(readFileSync(image)).digest('hex');
      expect(product).toMatchObject({ repositoryPath: image, revision: exactHash.slice(0, 12), kind: expect.stringContaining('cutout') });
      expect(new URL(product.url).searchParams.get('v')).toBe(product.revision);
      expect(request.selection).toMatchObject({ status: 'catalogued', matchedOutfitKey: key, garmentIds, requestedHem: outfitTuck(outfit) });
      expect(request.template).toMatchObject({ garmentIds, hem: outfitTuck(outfit), approximate: true, generatedImageFiles: 0 });
      expect(request.assessment).toMatchObject({ edition: heatherGreyScoreVersion });
    }
  });
});

function expectGraphicPreview(recipe: ReturnType<typeof outfitBoardRecipes>[number]) {
  const layered = recipe.garmentIds.length === 3;
  const family = layered ? 'graphic-tees-skater' : 'graphic-tees-standalone';
  expect(recipe.images).toBeNull();
  expect(recipe.hem).toBe(layered ? 'tucked' : 'untucked');
  if (recipe.garmentIds.some(id => graphicTeeReferenceOnlyIds.has(id))) {
    expect(photographicPreviewPending(recipe)).toBe(true);
    expect(recipe.modelPreview).toMatchObject({ status: 'graphic-template-artwork-unavailable', templateRoute: family, artwork: [] });
    expect(outfitTemplate(recipe)).toContain('for garment references only');
    expect(outfitTemplate(recipe)).not.toContain('<canvas');
    return;
  }
  expect(photographicPreviewPending(recipe)).toBe(false);
  expect(recipe.modelPreview).toMatchObject({ status: 'ready-masked-photographic-template', family,
    graphicTeeHem: 'untucked', innerHem: layered ? 'tucked' : null, printPreserving: true,
    generatedImageFiles: 0, garmentIds: recipe.garmentIds });
  expect(photoTemplateFor(recipe)).toMatchObject({ family,
    photo: `editorial/graphic-templates/${layered ? 'skater' : 'standalone'}-native.webp` });
  expect(photoTemplateFor(recipe).fixedPhotograph ?? false).toBe(false);
  expect(photoTemplateFor(recipe).masks.bottom).toBeTruthy();
  expect(outfitTemplate(recipe)).toContain('Print-preserving photographic template');
  expect(outfitTemplate(recipe)).not.toContain('Model preview unavailable');
}

const originalCosplay = cosplay.looks.filter(recipe => !('hems' in recipe));
const cosplayVariantCount = cosplay.looks.reduce((sum, recipe) => sum + recipe.innerIds.length * recipe.bottomIds.length * cosplayHems(recipe).length, 0)
  + standaloneCosplayLooks.reduce((sum, look) => sum + look.bottomIds.length * standaloneHems(look).length, 0);

describe('same-fit mauve cargo joggers', () => {
  const topIds = [...hoodieStyle.garmentIds, ...sweatshirtStyle.garmentIds, raimon.garmentId];
  const keys = topIds.map(topId => `${topId}--${mauveJoggerId}`);
  const graphicKeys = graphicTeeEntries.flatMap(entry => [
    ...Object.keys(entry.compositions), ...Object.keys(entry.pendingRecommendations ?? {}),
  ])
    .filter(key => key.split('--')[1] === mauveJoggerId);

  it('mauve-cargo-joggers onboarding joins every declared hoodie, sweatshirt and standalone jersey without expanding restricted cosplay palettes', () => {
    expect(wardrobe.filter(garment => garment.id === mauveJoggerId)).toHaveLength(1);
    expect(getGarment(mauveJoggerId)).toMatchObject({ category: 'bottom', model: 'cargo-jogger',
      family: 'lilac', color: '#8c7686', size: null });
    const endpoint = outfitCombinations().filter(look => look.bottomId === mauveJoggerId);
    expect(endpoint.filter(look => topIds.includes(look.topId) && !look.layered).map(outfitKey)).toEqual(keys);
    expect(endpoint.map(outfitKey).sort()).toEqual([...keys, ...graphicKeys].sort());
    expect(new Set(endpoint.map(outfitKey)).size).toBe(endpoint.length);
    expect(Object.keys(mauveJoggerEntries[0].compositions)).toEqual(keys);
    const groups = outfitCatalogue().filter(group => group.variants[0].garmentIds.includes(mauveJoggerId));
    expect(groups.filter(group => topIds.includes(group.variants[0].garmentIds[0])
      && group.variants[0].garmentIds.length === 2).map(group => group.key)).toEqual(keys);
    expect(groups.flatMap(group => group.variants.flatMap(variant => variant.privateOutfitKeys)).sort())
      .toEqual([...keys, ...graphicKeys].sort());
    expect(groups.filter(group => keys.includes(group.key)).every(group => group.variants.length === 1 && group.variants[0].hem === 'untucked'
      && group.variants[0].supportedByApp && !group.variants[0].images)).toBe(true);
    for (const top of wardrobe.filter(garment => garment.category === 'top')) {
      expect(validOutfit({ topId: top.id, bottomId: mauveJoggerId }))
        .toBe(topIds.includes(top.id) || graphicKeys.includes(`${top.id}--${mauveJoggerId}`));
    }
    for (const look of endpoint.filter(look => graphicKeys.includes(outfitKey(look)))) {
      const key = outfitKey(look);
      const exact = graphicTeeEntries.find(entry => entry.compositions[key])?.compositions[key];
      if (exact) {
        expect(fashionReview(look)).toMatchObject({ edition: exact.assessment.version,
          points: exact.assessment.points, reference: false });
      } else {
        expect(fashionReviewIfAvailable(look, false)).toBeNull();
        expect(describeOutfit(look)).toMatchObject({ status: 'held', score: 0 });
      }
      expect(validOutfit({ ...look, tuck: 'tucked' })).toBe(false);
      const recipe = boardForOutfit(look)!;
      expectGraphicPreview(recipe);
      expect(matchCollection(outfitGarmentIds(look), look)).toEqual(look);
    }
    for (const look of cosplay.looks) for (const topId of look.innerIds) {
      expect(validOutfit({ topId, outerId: look.outerId, bottomId: mauveJoggerId })).toBe(false);
    }
    for (const topId of topIds) {
      const look = { topId, bottomId: mauveJoggerId };
      expect(validOutfit({ ...look, tuck: 'tucked' })).toBe(false);
      expect(validOutfit({ ...look, outerId: 'navy-corduroy-shacket' })).toBe(false);
      const review = fashionReview(look);
      expect(review).toMatchObject({ edition: mauveJoggerEdition, reference: false });
      expect(review.points.every((point, index) => Number.isInteger(point) && point >= 0
        && point <= scoreRubric[index].maximum)).toBe(true);
      expect(review.note).toMatch(/mauve/i);
      expect(describeOutfit(look)).toMatchObject({ score: 0, status: 'held' });
      expect(hasOutfitArtwork(look)).toBe(false);
      const recipe = boardForOutfit(look)!;
      expect(photoTemplateFor(recipe).masks.bottom).toBeTruthy();
      expect(matchCollection([topId, mauveJoggerId], look)).toEqual(look);
    }
    expect(new Set(topIds.map(topId => outfitEditorialTitle({ topId, bottomId: mauveJoggerId }))).size).toBe(keys.length);
  });

  it('mauve-cargo-joggers onboarding preserves exact ratings, local photos, source hashes and both exported product references', () => {
    const state = initialLife();
    const looks = topIds.map(topId => ({ topId, bottomId: mauveJoggerId }));
    const old = { topId: 'black-oversized-hoodie', bottomId: 'brown-cargo-joggers' };
    for (const look of looks) rateOutfit(state, look, 4);
    rateOutfit(state, old, 2);
    state.photos[`garment:${mauveJoggerId}`] = 'data:image/jpeg;base64,AAAA';
    const preferences = { ...initialPreferences(), outfit: looks[0], saved: [
      { ...old, id: outfitKey(old) }, { ...looks[0], id: keys[0] },
    ] };
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    const handoff = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] }, true);
    const choices = handoff.outfitChoices.filter(choice => choice.outfit.bottomId === mauveJoggerId);
    expect(choices.filter(choice => keys.includes(choice.key)).map(choice => choice.key)).toEqual(keys);
    expect(choices.map(choice => choice.key).sort()).toEqual([...keys, ...graphicKeys].sort());
    for (const choice of choices.filter(choice => graphicKeys.includes(choice.key))) {
      expect(choice).toMatchObject({ personalRating: null, artworkAvailable: false });
      const family = choice.garmentIds.length === 3 ? 'graphic-tees-skater' : 'graphic-tees-standalone';
      if (choice.garmentIds.some(id => graphicTeeReferenceOnlyIds.has(id))) {
        expect(choice).toMatchObject({ template: null, modelPreview: { templateRoute: family, artwork: [] } });
        continue;
      }
      expect(choice.template).toMatchObject({ style: family, garmentIds: choice.garmentIds, generatedImageFiles: 0 });
      expect(choice.modelPreview).toMatchObject({ status: 'ready-masked-photographic-template',
        family, graphicTeeHem: 'untucked', printPreserving: true, generatedImageFiles: 0 });
    }
    expect(handoff.outfitChoices.find(choice => choice.key === outfitKey(old))?.personalRating).toBe(2);
    expect(handoff.privateTools?.photos[`garment:${mauveJoggerId}`]).toBe(state.photos[`garment:${mauveJoggerId}`]);
    const revision = editorialRevision(garmentImageName(mauveJoggerId));
    const bytes = readFileSync(`public/editorial/garments/outlined/${mauveJoggerId}.webp`);
    expect(createHash('sha256').update(bytes).digest('hex').slice(0, 12)).toBe(revision);
    for (const look of looks) {
      const request = combinationRequest(outfitGarmentIds(look), 'https://example.com/Valet-de-chambre/', undefined, look);
      expect(request.assessment?.edition).toBe(mauveJoggerEdition);
      expect(request.selection.pieces[1].reference.url).toBe(`https://example.com/Valet-de-chambre/editorial/garments/outlined/${mauveJoggerId}.webp?v=${revision}`);
      expect(request.template).toMatchObject({ hem: 'untucked', generatedImageFiles: 0 });
      const choice = handoff.outfitChoices.find(choice => choice.key === outfitKey(look))!;
      expect(choice).toMatchObject({ personalRating: 4, artworkAvailable: false });
      expect(outfitBoard(boardForOutfit(look)!, id => id === mauveJoggerId
        ? state.photos[`garment:${id}`] : undefined)).toContain('data:image/jpeg;base64,AAAA');
    }
    const candidates = todayPickCandidates(state).filter(look => look.bottomId === mauveJoggerId);
    expect(candidates.some(look => keys.includes(outfitKey(look)))).toBe(false);
    expect(candidates.every(look => graphicKeys.includes(outfitKey(look))
      && validOutfit(look) && !hasOutfitArtwork(look))).toBe(true);
    const insights = wardrobeInsights(Object.fromEntries(keys.map(key => [key, 5])))
      .filter(entry => entry.look.bottomId === mauveJoggerId);
    expect(insights.filter(entry => keys.includes(outfitKey(entry.look))).map(entry => outfitKey(entry.look)).sort())
      .toEqual([...keys].sort());
    expect(insights.filter(entry => keys.includes(outfitKey(entry.look))).every(entry => entry.rating === 5)).toBe(true);
    const graphics = insights.filter(entry => graphicKeys.includes(outfitKey(entry.look)));
    expect(graphics.map(entry => outfitKey(entry.look)).sort()).toEqual([...graphicKeys].sort());
    expect(insights.map(entry => outfitKey(entry.look)).sort()).toEqual([...keys, ...graphicKeys].sort());
    for (const entry of graphics) {
      expect(entry.rating).toBeUndefined();
      expect(hasOutfitArtwork(entry.look)).toBe(false);
      const recipe = boardForOutfit(entry.look)!;
      expectGraphicPreview(recipe);
    }
  });
});

describe('dark brown same-fit hoodie integration', () => {
  const looks = hoodieStyle.bottomIds.map(bottomId => ({ topId: darkBrownHoodieId, bottomId }));
  const expectedKeys = looks.map(outfitKey);

  it('dark-brown-oversized-hoodie onboarding enumerates every scoped untucked jogger recipe and excludes every other owned partner', () => {
    expect(wardrobe.filter(garment => garment.id === darkBrownHoodieId)).toHaveLength(1);
    expect(getGarment(darkBrownHoodieId)).toMatchObject({
      category: 'top', model: 'hoodie', neckline: 'hooded', size: null, family: 'brown', color: '#49352b',
    });
    expect(getGarment(darkBrownHoodieId).texture).toBeUndefined();
    expect(outfitCombinations().filter(look => outfitGarmentIds(look).includes(darkBrownHoodieId)).map(outfitKey))
      .toEqual(expectedKeys);
    expect(ownedCombinations().filter(look => look.topId === darkBrownHoodieId).map(outfitKey).sort()).toEqual([...expectedKeys].sort());
    const groups = outfitCatalogue().filter(group => group.variants[0].garmentIds.includes(darkBrownHoodieId));
    expect(groups.map(group => group.key).sort()).toEqual([...expectedKeys].sort());
    expect(groups.flatMap(group => group.variants.map(recipe => recipe.privateOutfitKeys.join('|'))).sort()).toEqual([...expectedKeys].sort());
    for (const bottom of wardrobe.filter(garment => garment.category === 'bottom')) {
      expect(validOutfit({ topId: darkBrownHoodieId, bottomId: bottom.id })).toBe(hoodieStyle.bottomIds.includes(bottom.id));
    }
    for (const look of looks) {
      expect(outfitTuck(look)).toBe('untucked');
      expect(outfitKey({ ...look, tuck: 'untucked' })).toBe(outfitKey(look));
      for (const extra of [{ tuck: 'tucked' }, { layered: true }, { layered: false },
        { shortSleeveColor: 'charcoal' }, ...wardrobe.filter(g => g.category === 'outerwear').map(g => ({ outerId: g.id }))]) {
        expect(validOutfit({ ...look, ...extra })).toBe(false);
      }
      const recipe = boardForOutfit(look)!;
      expect(recipe).toMatchObject({ key: `${outfitKey(look)}--untucked`, hem: 'untucked', mode: 'hoodie',
        supportedByApp: true, imageStatus: 'missing', layerOrder: [darkBrownHoodieId] });
      expect(photoTemplateFor(recipe)).toMatchObject({ family: 'hoodie-untucked',
        photo: 'editorial/template-photos/hoodie-joggers.webp',
        masks: { top: 'editorial/template-masks/hoodie-joggers-top.png', bottom: 'editorial/template-masks/hoodie-joggers-bottom.png' } });
      expect(hasOutfitArtwork(look)).toBe(false);
      expect(matchCollection(outfitGarmentIds(look), look)).toEqual(look);
    }
    expect(garmentLooks(darkBrownHoodieId).map(outfitKey)).toEqual(expectedKeys);
    const style = fashionDirections.find(style => style.id === hoodieStyle.styleId)!;
    expect(fashionShirts(style).map(top => top.id)).toEqual(hoodieStyle.garmentIds);
    for (const look of looks) expect(fashionOutfit(style.variants[0], false, 'charcoal', look.bottomId, darkBrownHoodieId)).toEqual(look);
  });

  it('dark-brown-oversized-hoodie onboarding keeps its original judgments and separately authored new-colour review independent from personal ratings', () => {
    expect(Object.keys(darkBrownHoodieEntries[0].compositions)).toEqual(expectedKeys.filter(key => ![mauveJoggerId, sandJoggerId].some(id => key.endsWith(id))));
    expect(new Set(looks.map(outfitEditorialTitle)).size).toBe(looks.length);
    for (const look of looks) {
      const exact = onboardedEntries.find(entry => entry.compositions[outfitKey(look)])!.compositions[outfitKey(look)];
      const review = fashionReview(look);
      expect(review).toMatchObject({ edition: look.bottomId === sandJoggerId ? sandJoggerEdition : look.bottomId === mauveJoggerId ? mauveJoggerEdition : darkBrownHoodieEdition,
        points: exact.assessment.points, reference: false });
      expect(review.total).toBe(exact.assessment.points.reduce((sum, value) => sum + value, 0));
      expect(review.points.every((point, index) => Number.isInteger(point) && point >= 0 && point <= scoreRubric[index].maximum)).toBe(true);
      expect(review.note).toMatch(/brown/i);
      expect(describeOutfit(look)).toMatchObject({ score: 0, status: 'held', title: exact.recommendation.title });
      expect(recommendations().map(outfitKey)).not.toContain(outfitKey(look));
      expect(fashionReview({ topId: 'pink-oversized-hoodie', bottomId: look.bottomId }).edition)
        .toBe(look.bottomId === sandJoggerId ? sandJoggerEdition : look.bottomId === mauveJoggerId ? mauveJoggerEdition : 'valet-fashion-v20-hoodie-joggers');
    }
    expect(looks.filter(look => look.bottomId !== sandJoggerId).map(look => fashionReview(look).total)).toEqual([81, 86, 90, 75, 86]);
  });

  it('dark-brown-oversized-hoodie onboarding preserves exact private records, overridden photos, both exports and rating-led tool identities', () => {
    const state = initialLife();
    const old = { topId: 'pink-oversized-hoodie', bottomId: 'black-cargo-joggers' };
    const preferences = { ...initialPreferences(), outfit: looks[0], saved: [
      { ...old, id: outfitKey(old) }, ...looks.map(look => ({ ...look, id: outfitKey(look) })),
    ] };
    let raw = '';
    savePreferences({ setItem: (_key, value) => { raw = value; } }, preferences);
    expect(loadPreferences({ getItem: () => raw })).toEqual(preferences);
    rateOutfit(state, old, 3);
    for (const [index, look] of looks.entries()) rateOutfit(state, look, index % 4 + 2);
    rateCombination(state, expectedKeys[0], 5);
    state.photos[`garment:${darkBrownHoodieId}`] = 'data:image/jpeg;base64,AAAA';
    state.laundry.push(darkBrownHoodieId);
    state.plans.push({ ...looks[1], date: '2026-12-24', note: 'Optional historical fixture' });
    state.diary.push({ ...looks[0], id: 'hoodie-test-history', date: '2026-12-24', occasion: '', note: '',
      verdict: 'again', favorite: true, photo: `garment:${darkBrownHoodieId}` });
    state.capsules.push({ id: 'hoodie-test-capsule', name: 'Historical fixture', garments: [darkBrownHoodieId, ...hoodieStyle.bottomIds],
      outfits: looks, requested: looks.length, possible: looks.length });
    state.recommendationHistory.push({ date: '2026-12-24', key: outfitKey(old) });
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    const handoff = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] }, true);
    const choices = handoff.outfitChoices.filter(choice => choice.outfit.topId === darkBrownHoodieId);
    expect(choices.map(choice => choice.key)).toEqual(expectedKeys);
    expect(choices.map(choice => choice.personalRating)).toEqual([2, 3, 4, 5, 2, 3]);
    expect(choices[0].effectivePersonalRating).toBe(5);
    expect(handoff.privateTools).toEqual(state);
    expect(handoff.outfitChoices.find(choice => choice.key === outfitKey(old))?.personalRating).toBe(3);
    for (const [index, look] of looks.entries()) {
      const ids = outfitGarmentIds(look), recipe = boardForOutfit(look)!;
      const request = combinationRequest(ids, 'https://example.com/Valet-de-chambre/', '2026-12-24T00:00:00Z', look);
      expect(request.selection).toMatchObject({ garmentIds: ids, requestedHem: 'untucked',
        matchedOutfitKey: expectedKeys[index], layerOrder: [darkBrownHoodieId] });
      expect(request.assessment?.edition).toBe(look.bottomId === sandJoggerId ? sandJoggerEdition : look.bottomId === mauveJoggerId ? mauveJoggerEdition : darkBrownHoodieEdition);
      expect(request.template).toMatchObject({ style: 'hoodie-untucked', garmentIds: ids, hem: 'untucked', generatedImageFiles: 0 });
      expect(choices[index].template).toMatchObject({ style: 'hoodie-untucked', garmentIds: ids, hem: 'untucked', generatedImageFiles: 0 });
      expect(outfitBoard(recipe, id => id === darkBrownHoodieId ? state.photos[`garment:${id}`] : undefined))
        .toContain('data:image/jpeg;base64,AAAA');
    }
    expect(todayPickCandidates(state).some(look => look.topId === darkBrownHoodieId)).toBe(false);
    const insights = wardrobeInsights(Object.fromEntries(expectedKeys.map(key => [key, 5])));
    expect(insights.filter(entry => entry.look.topId === darkBrownHoodieId).map(entry => outfitKey(entry.look)).sort()).toEqual([...expectedKeys].sort());
  });

  it('dark-brown-oversized-hoodie onboarding exports the reviewed outlined bytes and their exact cache revision', () => {
    const provenance = JSON.parse(readFileSync('public/editorial/garments/sources/dark-brown-oversized-hoodie-colour-v1.json', 'utf8'));
    expect(provenance.review.state).toBe('agent-product-review-complete');
    for (const [role, directory] of [['opaque', ''], ['transparent', 'transparent/'], ['outlined', 'outlined/']] as const) {
      const bytes = readFileSync(`public/editorial/garments/${directory}${darkBrownHoodieId}.webp`);
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(provenance.assets[role].sha256);
      const manifest = JSON.parse(readFileSync(`public/editorial/garments/${directory}manifest.json`, 'utf8'));
      expect(manifest.garments.find((entry: { id: string }) => entry.id === darkBrownHoodieId))
        .toMatchObject(provenance.assets[role]);
    }
    const revision = provenance.assets.outlined.sha256.slice(0, 12);
    expect(editorialRevision(garmentImageName(darkBrownHoodieId))).toBe(revision);
    for (const look of looks) {
      const request = combinationRequest(outfitGarmentIds(look), 'https://example.com/Valet-de-chambre/', undefined, look);
      expect(request.selection.pieces[0].reference).toMatchObject({
        repositoryPath: `public/editorial/garments/outlined/${darkBrownHoodieId}.webp`, revision,
        url: `https://example.com/Valet-de-chambre/editorial/garments/outlined/${darkBrownHoodieId}.webp?v=${revision}`,
      });
    }
  });
});

describe('Spider-Man owned half-sleeve exact hem integration', () => {
  const recipe = cosplay.looks.find(look => look.outerId === 'spider-man-half-sleeve')!;
  it('joins precisely the allowed four sleeve inners, three real cargo bottoms and two opt-in hems', () => {
    expect(recipe.innerIds).toEqual(['black-henley', 'red-tee', 'charcoal-tee', 'charcoal-ribbed']);
    expect(recipe.bottomIds).toEqual(['black-cargos', 'black-cargo-joggers', 'brown-cargo-joggers']);
    const looks = outfitCombinations().filter(look => look.outerId === recipe.outerId);
    const expected = recipe.innerIds.flatMap(topId => recipe.bottomIds.flatMap(bottomId => [
      `${topId}--${bottomId}--outer-${recipe.outerId}`,
      `${topId}--${bottomId}--outer-${recipe.outerId}--tucked`,
    ]));
    expect(looks.map(outfitKey).sort()).toEqual(expected.sort());
    expect(looks).toHaveLength(24);
    expect(garmentLooks(recipe.outerId)).toHaveLength(24);
    expect(new Set(looks.map(outfitEditorialTitle)).size).toBe(24);
    expect(outfitCatalogue().filter(group => group.variants[0].garmentIds.includes(recipe.outerId))).toHaveLength(12);
    for (const bottom of wardrobe.filter(g => g.category === 'bottom')) {
      for (const inner of wardrobe.filter(g => g.model === 'long-sleeve')) {
        expect(validOutfit({ topId: inner.id, outerId: recipe.outerId, bottomId: bottom.id, tuck: 'tucked' }))
          .toBe(recipe.innerIds.includes(inner.id) && recipe.bottomIds.includes(bottom.id));
      }
    }
    expect(getGarment(recipe.outerId)).toMatchObject({ model: 'short-sleeve', family: 'red', size: null, neckline: 'crew' });
    expect(getGarment(recipe.outerId).texture).toBeUndefined();
    expect(validOutfit({ topId: recipe.outerId, bottomId: 'black-cargos' })).toBe(false);
    for (const legacy of originalCosplay) {
      const base = { topId: legacy.defaultInnerId, bottomId: legacy.defaultBottomId, outerId: legacy.outerId };
      expect(outfitKey(base)).toBe(`${base.topId}--${base.bottomId}--outer-${base.outerId}`);
      expect(validOutfit({ ...base, tuck: 'tucked' })).toBe(false);
    }
  });
  it('keeps exact authored v34 reviews, separate normal masked hem bases, private records and both handoffs', () => {
    const looks = outfitCombinations().filter(look => look.outerId === recipe.outerId);
    const state = initialLife();
    const defaultLook = looks.find(look => look.topId === recipe.defaultInnerId && look.bottomId === recipe.defaultBottomId && !look.tuck)!;
    const tucked = { ...defaultLook, tuck: 'tucked' as const };
    rateOutfit(state, defaultLook, 2);
    rateOutfit(state, tucked, 4);
    state.photos[recipe.outerId] = 'data:image/jpeg;base64,AAAA';
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    const preferences = { ...initialPreferences(), outfit: tucked,
      saved: [defaultLook, tucked].map(look => ({ ...look, id: outfitKey(look) })) };
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) }).outfit).toEqual(tucked);
    const exported = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] });
    const exportedLooks = exported.outfitChoices.filter(choice => choice.outfit.outerId === recipe.outerId);
    expect(exportedLooks).toHaveLength(24);
    expect(exportedLooks.find(choice => choice.key === outfitKey(defaultLook))?.personalRating).toBe(2);
    expect(exportedLooks.find(choice => choice.key === outfitKey(tucked))?.personalRating).toBe(4);
    for (const look of looks) {
      const ids = outfitGarmentIds(look), hem = outfitTuck(look);
      expect(fashionReview(look)).toMatchObject({ edition: 'valet-fashion-v34-spider-man', reference: false });
      expect(fashionReview(look).scope).not.toContain('reassessment pending');
      expect(describeOutfit(look).status).toBe('held');
      expect(hasOutfitArtwork(look)).toBe(false);
      expect(matchCollection(ids, look)).toEqual(look);
      const board = boardForOutfit(look)!;
      expect(board.hem).toBe(hem);
      expect(photoTemplateFor(board)).toMatchObject({ family: `cosplay-spider-man-${hem}` });
      expect(photoTemplateFor(board).fixedPhotograph).not.toBe(true);
      expect(Object.keys(photoTemplateFor(board).masks).sort()).toEqual(['bottom', 'top']);
      const request = combinationRequest(ids, 'https://example.com/Valet-de-chambre/', '2026-12-23T00:00:00Z', look);
      expect(request.selection).toMatchObject({ requestedOutfitKey: outfitKey(look), matchedOutfitKey: outfitKey(look), requestedHem: hem, layerOrder: ids.slice(0, 2) });
      expect(request.selection.outerStyling).toContain(hem!);
      expect(request.selection.pieces.every(piece => /outlined.*\.webp\?v=[a-f0-9]{12}$/.test(piece.reference.url))).toBe(true);
    }
  });
});

describe('named restricted Cosplay recipes', () => {
  it('joins exactly 34 ordered untucked sets without adding standalone graphics or generic layers', () => {
    const looks = cosplayCombinations().filter(look => originalCosplay.some(recipe => recipe.outerId === look.outerId));
    expect(looks).toHaveLength(34);
    expect(originalCosplay.map(recipe => recipe.innerIds.length * recipe.bottomIds.length)).toEqual([9, 2, 3, 20]);
    const actual = outfitCombinations().filter(look => originalCosplay.some(recipe => recipe.outerId === look.outerId));
    expect(actual.map(outfitKey)).toEqual(looks.map(outfitKey));
    for (const recipe of originalCosplay) {
      for (const inner of wardrobe.filter(garment => garment.category === 'top')) {
        for (const bottom of wardrobe.filter(garment => garment.category === 'bottom')) {
          const look = { topId: inner.id, outerId: recipe.outerId, bottomId: bottom.id };
          const allowed = recipe.innerIds.includes(inner.id) && recipe.bottomIds.includes(bottom.id);
          expect(validOutfit(look)).toBe(allowed);
          expect(validOutfit({ ...look, tuck: 'untucked' })).toBe(allowed);
          expect(validOutfit({ ...look, tuck: 'tucked' })).toBe(false);
          expect(validOutfit({ ...look, layered: true })).toBe(false);
        }
      }
      expect(validOutfit({ topId: recipe.outerId, bottomId: recipe.defaultBottomId })).toBe(false);
      expect(halfSleeveColours().some(garment => garment.id === recipe.outerId)).toBe(false);
      expect(validOutfit({ topId: 'white-tee', bottomId: 'black-cargos', layered: true, shortSleeveColor: `owned-${recipe.outerId}` })).toBe(false);
    }
    const greenJoggers = outfitCombinations().filter(look => look.bottomId === 'green-cargo-joggers');
    expect(greenJoggers.filter(isCosplayOutfit)).toEqual([
      { topId: 'black-henley', outerId: 'ben-ten-classic-half-sleeve', bottomId: 'green-cargo-joggers' },
    ]);
    const graphicKeys = graphicTeeEntries.flatMap(entry => [
      ...Object.keys(entry.compositions), ...Object.keys(entry.pendingRecommendations ?? {}),
    ])
      .filter(key => key.split('--')[1] === 'green-cargo-joggers');
    expect(greenJoggers.filter(look => !isCosplayOutfit(look)).map(outfitKey).sort()).toEqual(graphicKeys.sort());
  });
  it('keeps names, scores, products, masks, board roles and both exports exact and separately rated', () => {
    const input = { preferences: initialPreferences(), privateData: initialLife(), session: {}, storageWarnings: [] };
    const handoff = preferenceExport(input);
    for (const look of cosplayCombinations().filter(look => originalCosplay.some(recipe => recipe.outerId === look.outerId))) {
      const ownerRecipe = cosplay.looks.find(recipe => recipe.outerId === look.outerId)!;
      const ids = [look.topId, look.outerId!, look.bottomId];
      expect(outfitGarmentIds(look)).toEqual(ids);
      expect(outfitTuck(look)).toBe('untucked');
      expect(outfitUsesReference(look)).toBe(false);
      expect(hasOutfitArtwork(look)).toBe(false);
      expect(fashionReview(look)).toMatchObject({ edition: 'valet-fashion-v30-cosplay', reference: false });
      expect(fashionReview(look).scope).not.toContain('open untucked corduroy');
      const board = boardForOutfit(look)!;
      expect(board).toMatchObject({ name: ownerRecipe.name, hem: 'untucked', layerOrder: ids.slice(0, 2), supportedByApp: true, privateOutfitKeys: [outfitKey(look)] });
      expect(outfitBoard(board, () => undefined)).toContain('Inner');
      expect(outfitBoard(board, () => undefined)).toContain('Outer');
      expect(outfitBoard(board, () => undefined)).not.toContain('Inner tucked');
      const base = photoTemplateFor(board);
      expect(base.family).toBe(`cosplay-${ownerRecipe.id}`);
      expect(base.masks.outer).toBeUndefined();
      expect(Boolean(base.masks.top)).toBe(ownerRecipe.innerIds.length > 1);
      expect(matchCollection(ids)).toEqual(look);
      const request = combinationRequest(ids, 'https://example.com/Valet-de-chambre/', '2026-12-22T00:00:00Z', look);
      expect(request.selection).toMatchObject({ garmentIds: ids, requestedHem: 'untucked', layerOrder: ids.slice(0, 2), outerId: look.outerId });
      expect(request.selection.outerStyling).not.toContain('tucked;');
      expect(request.selection.pieces.every(piece => /outlined.*\.webp\?v=[a-f0-9]{12}$/.test(piece.reference.url))).toBe(true);
      expect(handoff.outfitChoices.find(choice => choice.key === outfitKey(look))).toMatchObject({
        garmentIds: ids, artworkAvailable: false, personalRating: null, template: { style: base.family, approximate: true },
      });
    }
  });
  it('round-trips the charcoal Albedo exception and private ratings without broadening the other variants', () => {
    const look = { topId: 'maroon-henley', outerId: 'albedo-omniverse-half-sleeve', bottomId: 'deep-charcoal-cargos' };
    const state = initialLife();
    rateOutfit(state, look, 4);
    state.photos[look.outerId] = 'data:image/jpeg;base64,AAAA';
    state.plans.push({ ...look, date: '2026-12-23', note: 'Retained costume' });
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    expect(loadPreferences({ getItem: () => JSON.stringify({ ...initialPreferences(), outfit: look, saved: [{ ...look, id: outfitKey(look) }] }) }).outfit).toEqual(look);
    for (const outerId of ['ben-ten-classic-half-sleeve', 'ben-ten-omniverse-half-sleeve']) {
      expect(validOutfit({ ...look, outerId, topId: 'charcoal-tee' })).toBe(false);
      expect(validOutfit({ ...look, outerId, topId: 'black-henley' })).toBe(false);
    }
    const family = fashionDirections.find(style => style.id === 'cosplay')!;
    expect(family.variants.map(variant => variant.id)).toEqual([...cosplay.looks.map(recipe => recipe.id), ...standaloneCostumeLooks.map(recipe => recipe.id)]);
    expect(family.overviewOutfit).toMatchObject({ outerId: 'ben-ten-classic-half-sleeve' });
    expect(family.variants[2].outfit.bottomId).toBe('brown-cargo-joggers');
    expect(family.variants[3].outfit).toEqual(look);
  });
});

describe('standalone Raimon Cosplay', () => {
  it('covers every ordinary owned bottom without a dummy inner, tucked variant or new generic outer', () => {
    const looks = outfitCombinations().filter(look => look.topId === raimon.garmentId);
    expect(looks).toEqual(raimon.bottomIds.map(bottomId => ({ topId: raimon.garmentId, bottomId })));
    expect(new Set(raimon.bottomIds)).toEqual(new Set(wardrobe.filter(g => g.category === 'bottom'
      && g.id !== 'green-cargo-joggers' && !['pleated-jogger', 'carpenter-jeans', 'traditional-bottom', 'tailored-trousers', 'sweatpants'].includes(g.model)).map(g => g.id)));
    for (const bottom of wardrobe.filter(g => ['pleated-jogger', 'traditional-bottom', 'tailored-trousers', 'sweatpants'].includes(g.model))) {
      expect(validOutfit({ topId: raimon.garmentId, bottomId: bottom.id })).toBe(false);
    }
    expect(cosplayCombinations()).toHaveLength(cosplayVariantCount);
    expect(halfSleeveColours().some(g => g.id === raimon.garmentId)).toBe(false);
    const family = fashionDirections.find(style => style.id === 'cosplay')!;
    const variant = family.variants.find(item => item.id === raimon.id)!;
    for (const look of looks) {
      expect(validOutfit(look)).toBe(true);
      expect(validOutfit({ ...look, tuck: 'untucked' })).toBe(true);
      for (const invalid of [{ tuck: 'tucked' }, { layered: true }, { shortSleeveColor: 'charcoal' }, { outerId: 'navy-corduroy-shacket' }]) {
        expect(validOutfit({ ...look, ...invalid })).toBe(false);
      }
      expect(outfitMode(look)).toBe('short');
      expect(outfitOuter(look)).toBeUndefined();
      expect(outfitGarmentIds(look)).toEqual([raimon.garmentId, look.bottomId]);
      expect(outfitTuck(look)).toBe('untucked');
      expect(outfitUsesReference(look)).toBe(false);
      expect(fashionOutfit(variant, false, 'charcoal', look.bottomId)).toEqual(look);
      if (look.bottomId === brownStraightJeansId) expect(fashionReviewIfAvailable(look, false)).toBeNull();
      else {
        const review = fashionReview(look);
        expect(review.edition).toBe(look.bottomId === deepBlackJeansId ? deepBlackJeansEdition : look.bottomId === sandJoggerId ? sandJoggerEdition : look.bottomId === mauveJoggerId ? mauveJoggerEdition : 'valet-fashion-v31-raimon');
        if (![deepBlackJeansId, sandJoggerId].includes(look.bottomId)) expect(review.scope).toContain('without an inner layer');
        expect(review.scope).not.toContain('require reassessment');
        expect(review.total).toBe(review.points.reduce((sum, point) => sum + point, 0));
      }
      expect(hasOutfitArtwork(look)).toBe(false);
    }
    expect(validOutfit({ topId: raimon.garmentId, bottomId: 'green-cargo-joggers' })).toBe(false);
    expect(validOutfit({ topId: 'white-tee', bottomId: 'black-cargos', layered: true, shortSleeveColor: `owned-${raimon.garmentId}` })).toBe(false);
  });
  it('joins exact boards, both exports and private ratings while keeping the football out of inventory', () => {
    const life = initialLife();
    const defaults = { topId: raimon.garmentId, bottomId: raimon.defaultBottomId };
    rateOutfit(life, defaults, 4);
    life.photos[raimon.garmentId] = 'data:image/jpeg;base64,AAAA';
    life.plans.push({ ...defaults, date: '2026-12-24', note: 'Raimon' });
    expect(validateLife(JSON.parse(JSON.stringify(life)))).toEqual(life);
    expect(loadPreferences({ getItem: () => JSON.stringify({ ...initialPreferences(), outfit: defaults, saved: [{ ...defaults, id: outfitKey(defaults) }] }) }).outfit).toEqual(defaults);
    const exported = preferenceExport({ preferences: initialPreferences(), privateData: life, session: {}, storageWarnings: [] });
    for (const bottomId of raimon.bottomIds) {
      const look = { topId: raimon.garmentId, bottomId };
      const board = boardForOutfit(look)!;
      expect(board).toMatchObject({ cosplayId: raimon.id, garmentIds: [raimon.garmentId, bottomId], layerOrder: [raimon.garmentId], hem: 'untucked', supportedByApp: true, privateOutfitKeys: [outfitKey(look)] });
      expect(board).not.toHaveProperty('outerId');
      expect(matchCollection(board.garmentIds)).toEqual(look);
      const base = photoTemplateFor(board);
      expect(base.family).toBe('cosplay-goenji-shuuya-untucked');
      expect(Object.keys(base.masks)).toEqual(['bottom']);
      expect(base.limits).toContain('even for denim');
      const request = combinationRequest(board.garmentIds, 'https://zanark.github.io/Valet-de-chambre/', '2026-12-22T18:00:00Z', look);
      expect(request.selection).toMatchObject({ garmentIds: [raimon.garmentId, bottomId], matchedOutfitKey: outfitKey(look), requestedHem: 'untucked', layerOrder: [raimon.garmentId] });
      expect(request.selection.pieces[0].reference.url).toContain(editorialRevision(garmentImageName(raimon.garmentId))!);
      if (bottomId === brownStraightJeansId) expect(request.assessment).toBeNull();
      else expect(request.assessment?.edition).toBe(bottomId === deepBlackJeansId ? deepBlackJeansEdition : bottomId === sandJoggerId ? sandJoggerEdition : bottomId === mauveJoggerId ? mauveJoggerEdition : 'valet-fashion-v31-raimon');
      expect(exported.outfitChoices.find(choice => choice.key === outfitKey(look))).toMatchObject({ garmentIds: board.garmentIds, artworkAvailable: false, template: { style: base.family } });
    }
    expect(wardrobe.filter(g => g.id === raimon.garmentId)).toHaveLength(1);
    expect(wardrobe.some(g => /football$|omnitrix|necklace|glasses/i.test(g.id))).toBe(false);
  });
});

describe.each([
  { config: naruto, edition: 'valet-fashion-v32-naruto' },
  { config: kakashi, edition: 'valet-fashion-v33-kakashi' },
])('closed $config.name jacket with one unchanged photograph', ({ config, edition }) => {
  it('admits only both owned black cargos, without disguising the jacket as a shirt or opening a new layer', () => {
    const looks = outfitCombinations().filter(look => look.topId === config.garmentId);
    expect(looks).toEqual(config.bottomIds.map(bottomId => ({ topId: config.garmentId, bottomId })));
    expect(getGarment(config.garmentId)).toMatchObject({ category: 'outerwear', model: 'jacket', size: null });
    const variant = fashionDirections.find(style => style.id === 'cosplay')!.variants.find(item => item.id === config.id)!;
    for (const bottom of wardrobe.filter(g => g.category === 'bottom')) {
      const look = { topId: config.garmentId, bottomId: bottom.id };
      expect(validOutfit(look)).toBe(config.bottomIds.includes(bottom.id));
      for (const invalid of [{ tuck: 'tucked' }, { layered: true }, { shortSleeveColor: 'charcoal' }, { outerId: 'navy-corduroy-shacket' }]) {
        expect(validOutfit({ ...look, ...invalid })).toBe(false);
      }
    }
    for (const look of looks) {
      expect(outfitMode(look)).toBe('jacket');
      expect(outfitUsesReference(look)).toBe(false);
      expect(outfitTuck(look)).toBe('untucked');
      expect(outfitKey({ ...look, tuck: 'untucked' })).toBe(outfitKey(look));
      expect(fashionOutfit(variant, false, 'charcoal', look.bottomId)).toEqual(look);
      expect(fashionReview(look)).toMatchObject({ edition, reference: false });
      expect(fashionReview(look).scope).toContain('unchanged shared photograph');
      expect(fashionReview(look).basis).not.toContain('reassessment pending');
      expect(describeOutfit(look).status).toBe('held');
      expect(validOutfit({ topId: 'white-tee', outerId: config.garmentId, bottomId: look.bottomId })).toBe(false);
      expect(hasOutfitArtwork(look)).toBe(false);
    }
  });
  it('preserves selected pieces, separate private identities and both exports while sharing the exact same unmasked photo', () => {
    const life = initialLife();
    const defaults = { topId: config.garmentId, bottomId: config.defaultBottomId };
    rateOutfit(life, defaults, 4);
    life.photos[config.garmentId] = 'data:image/jpeg;base64,AAAA';
    const preferences = { ...initialPreferences(), outfit: defaults, saved: [{ ...defaults, id: outfitKey(defaults) }] };
    expect(validateLife(JSON.parse(JSON.stringify(life)))).toEqual(life);
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) }).outfit).toEqual(defaults);
    const handoff = preferenceExport({ preferences, privateData: life, session: {}, storageWarnings: [] });
    const photos = new Set<string>();
    for (const bottomId of config.bottomIds) {
      const look = { topId: config.garmentId, bottomId };
      const ids = [config.garmentId, bottomId], board = boardForOutfit(look)!;
      expect(matchCollection(ids)).toEqual(look);
      expect(ownedCombinations()).toContainEqual(look);
      expect(board).toMatchObject({ cosplayId: config.id, mode: 'jacket', garmentIds: ids, hem: 'untucked', layerOrder: [config.garmentId] });
      const base = photoTemplateFor(board);
      expect(base.fixedPhotograph).toBe(true);
      expect(base.masks).toEqual({});
      photos.add(base.photo);
      const request = combinationRequest(ids, 'https://zanark.github.io/Valet-de-chambre/', '2026-12-22T19:00:00Z', look);
      expect(request.selection).toMatchObject({ garmentIds: ids, requestedHem: 'untucked', matchedOutfitKey: outfitKey(look), layerOrder: [config.garmentId] });
      expect(request.selection.pieces[0].reference.url).toMatch(new RegExp(`outlined/${config.garmentId}\\.webp\\?v=[a-f0-9]{12}$`));
      expect(request.assessment!.edition).toBe(edition);
      expect(handoff.outfitChoices.find(choice => choice.key === outfitKey(look))).toMatchObject({ garmentIds: ids, artworkAvailable: false, template: { style: base.family } });
    }
    expect(photos.size).toBe(1);
    expect(garmentLooks(config.garmentId)).toHaveLength(2);
  });
});

describe('checked open cotton outers', () => {
  it('distinguishes dominant red checks from grey checks with fine red lines without colouring other garments', () => {
    expect(checkedColour('grey-red-checked-shirt', 0, 10)).toBe('#79353d');
    expect(checkedColour('grey-red-checked-shirt', 8, 8)).toBe('#dedbd5');
    expect(checkedColour('grey-red-checked-shirt', 30, 30)).toBe('#282729');
    expect(checkedColour('red-grey-checked-shacket', 8, 8)).toBe('#762e36');
    expect(checkedColour('navy-corduroy-shacket', 8, 8)).toBeUndefined();
  });
  it('preserves ordered open-layer identities and distinct reviewed products for each registered checked piece', () => {
    for (const id of ['red-grey-checked-shacket', 'grey-red-checked-shirt'].filter(id => wardrobe.some(g => g.id === id))) {
      const looks = outfitCombinations().filter(look => look.topId !== konohaLeafId && !solidOversizedTeeIn(look)
        && look.outerId === id && look.bottomId !== 'indigo-cargo-jeans'
        && getGarment(look.bottomId).model !== 'pleated-jogger');
      expect(looks).toHaveLength(56);
      expect(new Set(looks.map(outfitKey)).size).toBe(56);
      expect(getGarment(id)).toMatchObject({ category: 'outerwear', model: 'shacket', texture: 'checks', size: null });
      for (const look of looks) {
        expect(validOutfit(look)).toBe(true);
        expect(outfitGarmentIds(look)).toEqual([look.topId, id, look.bottomId]);
        if (look.bottomId === brownStraightJeansId) expect(fashionReviewIfAvailable(look, false)).toBeNull();
        else expect(fashionReview(look).edition).toBe(look.bottomId === 'deep-black-straight-jeans' ? 'valet-fashion-v54-deep-black-straight-jeans' : 'valet-fashion-v22-checked-cotton-outers');
        expect(outfitTuck(look)).toBeNull();
        const recipe = boardForOutfit(look)!;
        expect(photoTemplateFor(recipe).family).toBe('shacket-checks');
        expect(photoTemplateFor(recipe).masks.outer).toContain('shacket-checks-');
      }
      expect(validOutfit({ topId: id, bottomId: 'black-cargos' })).toBe(false);
    }
  });
});

describe('owned deep-black corduroy shacket', () => {
  it('covers every exact smooth-inner and ordinary-bottom set without borrowing navy pixels or old scores', () => {
    const id = 'black-corduroy-shacket';
    expect(getGarment(id)).toMatchObject({ category: 'outerwear', model: 'shacket', texture: 'corduroy', color: '#151517', family: 'black', size: null });
    expect(getGarment(id).detail).toContain('not independently confirmed');
    const expected = ['charcoal-tee', 'white-tee', 'sand-tee', 'lilac-tee', 'red-tee',
      'light-blue-long-sleeve', 'baby-pink-long-sleeve', 'navy-blue-long-sleeve']
      .flatMap(topId => ['blue-jeans', 'black-cargos', 'deep-charcoal-cargos', 'olive-cargos', 'light-grey-jeans', 'indigo-cargo-jeans', 'deep-black-straight-jeans', brownStraightJeansId]
        .map(bottomId => `${topId}--${bottomId}--outer-${id}`));
    const looks = outfitCombinations().filter(look => look.topId !== konohaLeafId && !solidOversizedTeeIn(look)
      && look.outerId === id && getGarment(look.bottomId).model !== 'pleated-jogger');
    expect(looks.map(outfitKey).sort()).toEqual(expected.sort());
    for (const look of looks) {
      expect(validOutfit(look)).toBe(true);
      expect(outfitGarmentIds(look)).toEqual([look.topId, id, look.bottomId]);
      expect(outfitTuck(look)).toBeNull();
      expect(hasOutfitArtwork(look)).toBe(false);
      if (look.bottomId === brownStraightJeansId) expect(fashionReviewIfAvailable(look, false)).toBeNull();
      else expect(fashionReview(look).edition).toBe(look.bottomId === 'deep-black-straight-jeans' ? 'valet-fashion-v54-deep-black-straight-jeans' : 'valet-fashion-v25-black-corduroy');
      const base = photoTemplateFor(boardForOutfit(look)!);
      expect(base.family).toBe('shacket-corduroy');
      expect(base.masks.outer).toBeDefined();
      expect(base.limits).toContain('not independently confirmed');
      const request = combinationRequest(outfitGarmentIds(look), 'https://zanark.github.io/Valet-de-chambre/', '2026-12-22T06:00:00Z', look);
      expect(request.selection.garmentIds).toEqual(outfitGarmentIds(look));
    }
    expect(validOutfit({ topId: id, bottomId: 'black-cargos' })).toBe(false);
    expect(validOutfit({ topId: 'white-tee', outerId: id, bottomId: 'black-cargo-joggers' })).toBe(false);
  });
});

describe('owned blue denim shacket', () => {
  it('keeps solid-colour outer identities, material provenance and photo limitations separate from cotton checks', () => {
    for (const outer of wardrobe.filter(garment => garment.id === 'blue-denim-shacket')) {
      expect(outer).toMatchObject({ category: 'outerwear', model: 'shacket', texture: 'denim', family: 'denim', size: null });
      expect(outer.detail).toContain('60% polyester / 40% cotton');
      expect(outer.detail).toContain('per listing');
      const looks = outfitCombinations().filter(look => look.topId !== konohaLeafId && !solidOversizedTeeIn(look)
        && look.outerId === outer.id && look.bottomId !== 'indigo-cargo-jeans'
        && getGarment(look.bottomId).model !== 'pleated-jogger');
      expect(looks).toHaveLength(56);
      expect(new Set(looks.map(outfitKey)).size).toBe(56);
      expect(checkedColour(outer.id, 0, 0)).toBeUndefined();
      for (const look of looks) {
        expect(validOutfit(look)).toBe(true);
        expect(outfitGarmentIds(look)).toEqual([look.topId, outer.id, look.bottomId]);
        expect(outfitTuck(look)).toBeNull();
        if (look.bottomId === brownStraightJeansId) expect(fashionReviewIfAvailable(look, false)).toBeNull();
        else {
          expect(fashionReview(look).edition).toBe(look.bottomId === 'deep-black-straight-jeans' ? 'valet-fashion-v54-deep-black-straight-jeans' : 'valet-fashion-v23-blue-denim-shacket');
          expect(fashionReview(look).scope).not.toContain('cotton outer');
        }
        const base = photoTemplateFor(boardForOutfit(look)!);
        expect(base.family).toBe('shacket-denim');
        expect(base.masks.outer).toBeDefined();
        expect(base.limits).toContain('Original corduroy weave, two chest pockets');
      }
      expect(validOutfit({ topId: outer.id, bottomId: 'black-cargos' })).toBe(false);
    }
  });
});

const laterGarment = (id: string) => id === brownStraightJeansId || onboardedEntries.some(entry => entry.garment.id === id);
const baselineOutfit = (look: Parameters<typeof outfitGarmentIds>[0]) =>
  !outfitGarmentIds(look).some(laterGarment);
const baselineRecipe = (recipe: { garmentIds: string[] }) =>
  !recipe.garmentIds.some(laterGarment);

describe('owner-confirmed oversized smooth crews', () => {
  it('keeps the original five sizes and applies only the blue detail correction without mutating its archive', () => {
    for (const id of ['charcoal-tee', 'white-tee', 'sand-tee', 'lilac-tee', 'red-tee']) {
      expect(getGarment(id)).toMatchObject({ size: 'L', model: 'long-sleeve' });
      expect(getGarment(id).detail).toContain('Oversized design · Smooth fabric');
    }
    const archived = onboardedEntries.find(entry => entry.garment.id === 'light-blue-long-sleeve')!.garment;
    expect(archived.detail).toContain('Size and personal fit unknown');
    expect(archived.detail).not.toContain('Oversized');
    const current = getGarment(archived.id);
    expect(current).toEqual({ ...archived, detail: expect.stringContaining('Oversized design') });
    expect(current.detail).toContain('Size, exact dimensions and personal fit unknown');
    expect(current).not.toBe(archived);
  });
  it('discloses the old-cut scoring limitation without changing historical component points or unrelated reviews', () => {
    const oldPoints: Record<string, number[]> = {
      'charcoal-tee': [20, 7, 16, 7, 6],
      'white-tee': [28, 19, 17, 10, 12],
      'sand-tee': [27, 18, 17, 10, 13],
      'lilac-tee': [27, 18, 16, 9, 12],
      'red-tee': [28, 18, 17, 11, 14],
      'light-blue-long-sleeve': onboardedEntries.find(entry => entry.garment.id === 'light-blue-long-sleeve')!
        .compositions['light-blue-long-sleeve--black-cargos'].assessment.points,
    };
    for (const [topId, points] of Object.entries(oldPoints)) {
      const review = fashionReview({ topId, bottomId: 'black-cargos' });
      expect(review.points).toEqual(points);
      expect(review.scope).toMatch(/oversized/i);
      expect(review.scope).toMatch(/not.*(?:recalibrat|reassess)/i);
      expect(review.scope).toMatch(/bulk|clearance/i);
    }
    for (const topId of ['grey-ribbed', 'brown-waffle', 'black-henley', 'maroon-henley', 'green-henley', 'white-henley']) {
      const review = fashionReview({ topId, bottomId: 'black-cargos' });
      expect(review.scope).not.toContain('this smooth full-sleeve crew has an oversized cut');
      expect(review.scope).toContain('denim texture and drape require reassessment');
      expect(review.basis).toBe('Owned pairing / denim reassessment pending');
      expect(fashionReview({ topId, bottomId: 'blue-jeans' }).scope).not.toMatch(/(?:recalibrat|reassess)/i);
    }
    const looksByKey = new Map(outfitCombinations().map(outfit => [outfitKey(outfit), outfit]));
    for (const entry of onboardedEntries) for (const [key, composition] of Object.entries(entry.compositions)) {
      if (!/v18/.test(composition.assessment.version)) continue;
      const look = looksByKey.get(key)!;
      expect(fashionReview(look).scope).not.toContain('this smooth full-sleeve crew has an oversized cut');
      if (!['black-cargos', 'deep-charcoal-cargos', 'olive-cargos'].includes(look.bottomId)) {
        expect(fashionReview(look).scope).not.toMatch(/(?:recalibrat|reassess)/i);
      }
    }
  });
});

describe('smooth colour Henley identities', () => {
  it.each(['maroon-henley', 'green-henley', 'white-henley'])('reviews and preserves every exact %s composition without crew or historical aliases', topId => {
    const garment = getGarment(topId);
    expect(garment).toMatchObject({ model: 'long-sleeve', neckline: 'henley', size: null });
    expect(garment.texture).toBeUndefined();
    const looks = outfitCombinations().filter(look => look.topId === topId && baselineOutfit(look));
    expect(looks).toHaveLength(30);
    expect(new Set(looks.map(outfitImage)).size).toBe(25);
    expect(new Set(looks.map(outfitEditorialTitle)).size).toBe(25);
    expect(looks.every(look => validOutfit(look) && !outfitUsesReference(look) && !hasOutfitArtwork(look))).toBe(true);
    for (const shortSleeveColor of ['white', 'sand', 'brown', 'olive', 'light-olive', 'cloud-white'] as const) {
      expect(validOutfit({ topId, bottomId: 'blue-jeans', layered: true, shortSleeveColor })).toBe(false);
    }
    const recipes = outfitCatalogue().flatMap(group => group.variants).filter(recipe => recipe.garmentIds[0] === topId && baselineRecipe(recipe));
    expect(recipes).toHaveLength(35);
    expect(recipes.filter(recipe => recipe.supportedByApp)).toHaveLength(25);
    for (const recipe of recipes) {
      expect(photoTemplateFor(recipe).masks.top).toMatch(/black-henley-top\.png$/);
      if (recipe.outfit) expect(fashionReview(recipe.outfit)).toMatchObject({ edition: 'valet-fashion-v14-smooth-colour-henleys', reference: false });
    }
    const state = initialLife();
    const saved = looks.slice(0, 3);
    saved.forEach((look, i) => rateOutfit(state, look, i + 1));
    const restored = validateLife(JSON.parse(JSON.stringify(state)));
    expect(restored.ratings).toEqual(state.ratings);
    const preferences = { ...initialPreferences(), outfit: saved[0], saved: saved.map(look => ({ ...look, id: outfitKey(look) })) };
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    const exported = preferenceExport({ preferences, privateData: restored, session: {}, storageWarnings: [] });
    expect(exported.outfitChoices.filter(choice => choice.outfit.topId === topId && baselineOutfit(choice.outfit))).toHaveLength(30);
    const request = combinationRequest(outfitGarmentIds(saved[0]), 'https://example.com/Valet-de-chambre/', '2026-12-21T15:00:00Z', saved[0]);
    expect(request.selection.pieces[0].reference.repositoryPath).toBe(`public/editorial/garments/outlined/${topId}.webp`);
    expect(todayPickCandidates(restored).some(look => look.topId === topId)).toBe(false);
  });
  it('preserves all 607 earlier exact-key reviews and all black Henley rows byte-for-byte', () => {
    const previousRows = Object.fromEntries(Object.entries(currentReviewRows).filter(([key]) => !/(maroon|green|white)-henley/.test(key)));
    expect(createHash('sha256').update(JSON.stringify(previousRows)).digest('hex')).toBe('7da6d1d7afdf9bd5e2b378a16f0970634e03b1799c7e9fdca83d68017ba14a57');
    expect(outfitCombinations().filter(look => baselineOutfit(look) && !['maroon-henley', 'green-henley', 'white-henley', 'black-henley'].includes(look.topId))).toHaveLength(607);
    const white = fashionReview({ topId: 'white-henley', bottomId: 'black-cargos' });
    expect(white.points).not.toEqual(fashionReview({ topId: 'white-tee', bottomId: 'black-cargos' }).points);
    expect(white.note).toContain('four-button');
  });
});

describe('smooth black Henley onboarding', () => {
  it('adds every legal hem/layer and no historical unowned outer studies', () => {
    expect(getGarment('black-henley')).toMatchObject({ model: 'long-sleeve', neckline: 'henley', family: 'black', size: null });
    expect(getGarment('black-henley').texture).toBeUndefined();
    const looks = outfitCombinations().filter(look => look.topId === 'black-henley' && baselineOutfit(look));
    const expected = wardrobe.filter(item => item.category === 'bottom' && item.model !== 'cargo-jogger'
      && !laterGarment(item.id)).flatMap(bottom =>
      ['', '--untucked', '--reference', '--charcoal', '--warm-sand', '--navy-blue'].map(suffix => `black-henley--${bottom.id}${suffix}`));
    expect(looks.map(outfitKey).sort()).toEqual(expected.sort());
    expect(looks.every(look => validOutfit(look) && !outfitUsesReference(look) && !hasOutfitArtwork(look))).toBe(true);
    for (const shortSleeveColor of ['white', 'sand', 'brown', 'light-olive', 'cloud-white'] as const) {
      expect(validOutfit({ topId: 'black-henley', bottomId: 'blue-jeans', layered: true, shortSleeveColor })).toBe(false);
    }
    const recipes = outfitCatalogue().flatMap(group => group.variants).filter(recipe => recipe.garmentIds.includes('black-henley') && baselineRecipe(recipe));
    expect(recipes).toHaveLength(35);
    expect(recipes.filter(recipe => recipe.supportedByApp)).toHaveLength(25);
    expect(recipes.filter(recipe => !recipe.supportedByApp)).toHaveLength(10);
    expect(new Set(looks.map(outfitEditorialTitle)).size).toBe(25);
    for (const recipe of recipes) {
      expect(photoTemplateFor(recipe).family).toBe(recipe.mode === 'layered' ? 'skater-henley' : `henley-${recipe.hem}`);
      expect(photoTemplateFor(recipe).masks.top).toMatch(/black-henley-top\.png$/);
      if (recipe.outfit) expect(fashionReview(recipe.outfit)).toMatchObject({ edition: 'valet-fashion-v13-smooth-black-henley', reference: false });
    }
    const brown = outfitCatalogue().flatMap(group => group.variants).find(recipe =>
      recipe.garmentIds[0] === 'brown-waffle' && recipe.mode === 'long')!;
    expect(photoTemplateFor(brown).masks.top).toBeUndefined();
    expect(fashionShirts(fashionDirections[2]).map(item => item.id)).toEqual(['brown-waffle', 'black-henley', 'maroon-henley', 'green-henley', 'white-henley',
      ...onboardedEntries.filter(entry => entry.garment.neckline === 'henley').map(entry => entry.garment.id)]);
    expect(fashionShirts(fashionDirections[1]).some(item => item.id === 'black-henley')).toBe(false);
    for (const variant of fashionDirections[2].variants) {
      expect(fashionOutfit(variant, true, 'charcoal', variant.outfit.bottomId, 'black-henley'))
        .toMatchObject({ topId: 'black-henley', tuck: 'untucked' });
    }
  });
  it('preserves independent private hems/layers, exact exports and artwork-gated automatic eligibility', () => {
    const tucked = { topId: 'black-henley', bottomId: 'olive-cargos' };
    const untucked = { ...tucked, tuck: 'untucked' as const };
    const layered = { topId: 'black-henley', bottomId: 'light-grey-jeans', layered: true, shortSleeveColor: 'warm-sand' as const };
    const old = { topId: 'brown-waffle', bottomId: 'blue-jeans' };
    const state = initialLife();
    for (const [look, rating] of [[tucked, 4], [untucked, 1], [layered, 5], [old, 2]] as const) rateOutfit(state, look, rating);
    const restored = validateLife(JSON.parse(JSON.stringify(state)));
    expect(restored.ratings).toEqual({ 'black-henley--olive-cargos': 4, 'black-henley--olive-cargos--untucked': 1,
      'black-henley--light-grey-jeans--warm-sand': 5, 'brown-waffle--blue-jeans': 2 });
    expect(todayPickCandidates(restored).some(look => look.topId === 'black-henley')).toBe(false);
    expect(recommendations()).toHaveLength(10);
    const request = combinationRequest(outfitGarmentIds(untucked), 'https://example.com/Valet-de-chambre/', '2026-12-21T14:37:29Z', untucked);
    expect(request.selection.pieces[0].reference.repositoryPath).toBe('public/editorial/garments/outlined/black-henley.webp');
    expect(request.selection.pieces[0].reference.url).toMatch(/[?&]v=[a-f0-9]{12}/);
    const preferences = { ...initialPreferences(), outfit: untucked, saved: [tucked, untucked, layered, old].map(look => ({ ...look, id: outfitKey(look) })) };
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    const exported = preferenceExport({ preferences, privateData: restored, session: {}, storageWarnings: [] });
    expect(exported.preferences.saved).toEqual(preferences.saved);
    expect(exported.privateTools.ratings).toEqual(restored.ratings);
    expect(exported.imageCoverage.combinations.filter(recipe => recipe.garmentIds.includes('black-henley') && baselineRecipe(recipe))).toHaveLength(35);
    expect(exported.outfitChoices.filter(choice => choice.outfit.topId === 'black-henley' && baselineOutfit(choice.outfit))).toHaveLength(30);
  });
});

describe('smooth navy half-sleeve onboarding', () => {
  it('adds exactly the requested owned hem/layer sets without a waffle identity or reference aliases', () => {
    const garment = wardrobe.find(item => item.id === 'navy-half-sleeve')!;
    expect(garment).toMatchObject({ family: 'navy', model: 'short-sleeve', neckline: 'crew', size: null });
    expect(garment.texture).toBeUndefined();
    expect(garment.detail).toContain('Smooth uniform fabric, not waffle');
    const looks = outfitCombinations().filter(look => outfitGarmentIds(look).includes(garment.id));
    const expected = wardrobe.filter(item => item.category === 'bottom' && !['cargo-jogger', 'traditional-bottom', 'tailored-trousers'].includes(item.model)).flatMap(bottom => [
      `navy-half-sleeve--${bottom.id}`, `navy-half-sleeve--${bottom.id}--tucked`,
      ...wardrobe.filter(item => bottom.model !== 'sweatpants' && item.model === 'long-sleeve' && item.id !== konohaLeafId
        && (bottom.model !== 'carpenter-jeans' || item.neckline !== 'henley')).map(inner => `${inner.id}--${bottom.id}--navy-blue`),
    ]);
    expect(looks.map(outfitKey).sort()).toEqual(expected.sort());
    expect(new Set(looks.filter(look => !outfitHasSweatpants(look)).map(outfitEditorialTitle)).size)
      .toBe(expected.length - wardrobeCounts.sweatpantLooksWith(garment.id));
    expect(looks.every(look => validOutfit(look) && !outfitUsesReference(look) && !hasOutfitArtwork(look))).toBe(true);
    for (const topId of ['olive-ribbed', 'reference-short-tee', ...halfSleeveColours().map(item => item.id)]) {
      expect(validOutfit({ topId, bottomId: 'black-cargos', layered: true, shortSleeveColor: 'navy-blue' })).toBe(false);
    }
    expect(validOutfit({ topId: 'white-tee', bottomId: 'blue-jeans', shortSleeveColor: 'navy-blue' })).toBe(false);
    expect(validOutfit({ topId: garment.id, bottomId: 'blue-jeans', tuck: 'half-tucked' })).toBe(false);
  });
  it('preserves existing navy assessments and photographic hems while allowing newly reviewed skater inners', () => {
    const groups = outfitCatalogue().filter(group => group.variants[0].garmentIds.includes('navy-half-sleeve') && baselineRecipe(group.variants[0]));
    expect(groups).toHaveLength(60);
    expect(groups.flatMap(group => group.variants)).toHaveLength(65);
    for (const group of groups) for (const variant of group.variants) {
      expect(variant.supportedByApp).toBe(true);
      const outfit = variant.outfit!;
      expect(fashionReview(outfit)).toMatchObject({
        reviewed: '2026-12-21', edition: ['maroon-henley', 'green-henley', 'white-henley'].includes(outfit.topId) ? 'valet-fashion-v14-smooth-colour-henleys' : outfit.topId === 'black-henley' ? 'valet-fashion-v13-smooth-black-henley' : 'valet-fashion-v12-dusky-blue-correction', reference: false,
      });
      expect(fashionReview(outfit).note.toLowerCase()).toContain('dusky blue');
      expect(describeOutfit(outfit)).toMatchObject({ score: 0, status: 'held' });
      expect(describeOutfit(outfit).reason).toContain('uniform, not waffle');
      expect(photoTemplateFor(variant).family).toBe(variant.mode === 'short' ? `half-${variant.hem}`
        : getGarment(outfit.topId).neckline === 'henley' ? 'skater-henley' : 'skater');
    }
    const oversized = fashionDirections.find(style => style.id === 'oversized-half-sleeve')!;
    expect(fashionDirections).toHaveLength(wardrobeCounts.styleFamilies);
    expect(fashionShirts(oversized).some(garment => garment.id === 'navy-half-sleeve')).toBe(true);
    for (const variant of fashionDirections[0].variants) for (const inner of wardrobe.filter(item => item.model === 'long-sleeve')) {
      if (inner.id === konohaLeafId || variant.id === 'skater-carpenter' && inner.neckline === 'henley') {
        expect(() => fashionOutfit(variant, false, 'navy-blue', variant.outfit.bottomId, inner.id)).toThrow('sleeve type and neckline');
        continue;
      }
      const look = fashionOutfit(variant, false, 'navy-blue', variant.outfit.bottomId, inner.id);
      expect(outfitGarmentIds(look)).toEqual([inner.id, 'navy-half-sleeve', variant.outfit.bottomId]);
    }
    expect(fashionReview({ topId: 'sand-half-sleeve', bottomId: 'black-cargos' }).reviewed).toBe('2026-12-20');
    expect(recommendations()).toHaveLength(10);
  });
  it('round-trips both hems, a layer, old reference ratings and the two exact product exports independently', () => {
    const base = { topId: 'navy-half-sleeve', bottomId: 'olive-cargos' };
    const tucked = { ...base, tuck: 'tucked' as const };
    const layered = { topId: 'lilac-tee', bottomId: 'black-cargos', layered: true, shortSleeveColor: 'navy-blue' as const };
    const old = { topId: 'white-tee', bottomId: 'blue-jeans', shortSleeveColor: 'sand' as const };
    const state = initialLife();
    rateOutfit(state, base, 4); rateOutfit(state, tucked, 1);
    rateOutfit(state, layered, 5); rateOutfit(state, old, 2);
    const restored = validateLife(JSON.parse(JSON.stringify(state)));
    expect(restored.ratings).toEqual({
      'navy-half-sleeve--olive-cargos': 4, 'navy-half-sleeve--olive-cargos--tucked': 1,
      'lilac-tee--black-cargos--navy-blue': 5, 'white-tee--blue-jeans--sand': 2,
    });
    const insights = wardrobeInsights(restored.ratings);
    expect(insights.find(entry => entry.key === compositionIdentity(layered))).toMatchObject({ rating: 5, excluded: false });
    expect(insights.find(entry => entry.key === compositionIdentity(tucked))).toMatchObject({ rating: 1, excluded: true });
    expect(todayPickCandidates(restored).map(outfitKey)).not.toContain(outfitKey(layered));
    expect(todayPickCandidates(restored).map(outfitKey)).not.toContain(outfitKey(tucked));
    const ids = outfitGarmentIds(layered);
    const request = combinationRequest(ids, 'https://example.com/Valet-de-chambre/', '2026-12-21T12:00:00Z', layered);
    expect(request.selection.garmentIds).toEqual(ids);
    expect(request.selection.pieces[1].reference.repositoryPath).toBe('public/editorial/garments/outlined/navy-half-sleeve.webp');
    expect(request.selection.pieces[1].reference.url).toMatch(/[?&]v=[a-f0-9]{12}/);
    const preferences = { ...initialPreferences(), outfit: tucked,
      saved: [base, tucked, layered, old].map(look => ({ ...look, id: outfitKey(look) })) };
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    const exported = preferenceExport({ preferences, privateData: restored, session: {}, storageWarnings: [] });
    expect(exported.preferences.saved).toEqual(preferences.saved);
    expect(exported.privateTools.ratings).toEqual(restored.ratings);
    const count = wardrobeCounts.unrestrictedOuterLooks + wardrobeCounts.sweatpantLooksWith('navy-half-sleeve');
    expect(exported.imageCoverage.combinations.filter(item => item.garmentIds.includes('navy-half-sleeve'))).toHaveLength(count);
    expect(exported.outfitChoices.filter(choice => outfitGarmentIds(choice.outfit).includes('navy-half-sleeve'))).toHaveLength(count);
  });
});

describe('warm sand half-sleeve onboarding', () => {
  it('adds one distinct owned waffle colour with ten hem variants and thirty-five owned layers', () => {
    expect(wardrobe.filter(garment => garment.id === 'sand-half-sleeve')).toEqual([
      expect.objectContaining({ family: 'sand', model: 'short-sleeve', texture: 'waffle', neckline: 'crew', size: null }),
    ]);
    const looks = outfitCombinations().filter(look => outfitGarmentIds(look).includes('sand-half-sleeve'));
    const expected = wardrobe.filter(garment => garment.category === 'bottom' && !['cargo-jogger', 'traditional-bottom', 'tailored-trousers'].includes(garment.model)).flatMap(bottom => [
      `sand-half-sleeve--${bottom.id}`, `sand-half-sleeve--${bottom.id}--tucked`,
      ...wardrobe.filter(garment => bottom.model !== 'sweatpants' && garment.model === 'long-sleeve' && garment.id !== konohaLeafId
        && (bottom.model !== 'carpenter-jeans' || garment.neckline !== 'henley')).map(inner => `${inner.id}--${bottom.id}--warm-sand`),
    ]);
    expect(looks.map(outfitKey).sort()).toEqual(expected.sort());
    expect(new Set(looks.filter(look => !outfitHasSweatpants(look)).map(outfitEditorialTitle)).size)
      .toBe(expected.length - wardrobeCounts.sweatpantLooksWith('sand-half-sleeve'));
    expect(looks.every(look => validOutfit(look) && !outfitUsesReference(look) && !hasOutfitArtwork(look))).toBe(true);
    expect(looks.filter(look => outfitMode(look) === 'short').map(outfitTuck)).toEqual(
      Array.from({ length: wardrobeCounts.ordinaryBottoms + wardrobeCounts.carpenters + wardrobeCounts.sweatpantGroupsWith('sand-half-sleeve') }, () => ['untucked', 'tucked']).flat(),
    );
    const oldReference = { topId: 'white-tee', bottomId: 'black-cargos', shortSleeveColor: 'sand' as const };
    expect(outfitUsesReference(oldReference)).toBe(true);
    expect(outfitOuter(oldReference)).toBeUndefined();
    for (const topId of ['olive-ribbed', 'reference-short-tee', 'sand-half-sleeve']) {
      expect(validOutfit({ topId, bottomId: 'black-cargos', layered: true, shortSleeveColor: 'warm-sand' })).toBe(false);
    }
    expect(validOutfit({ topId: 'white-tee', bottomId: 'black-cargos', shortSleeveColor: 'warm-sand' })).toBe(false);
  });
  it('joins every new exact row to an authored assessment, proper photographic base and unchanged eligibility', () => {
    const additions = outfitCatalogue().filter(group => group.variants[0].garmentIds.includes('sand-half-sleeve') && baselineRecipe(group.variants[0]));
    expect(additions).toHaveLength(60);
    expect(additions.flatMap(group => group.variants)).toHaveLength(65);
    for (const group of additions) for (const variant of group.variants) {
      expect(variant.outfit).not.toBeNull();
      const look = variant.outfit!;
      expect(fashionReview(look)).toMatchObject({ reviewed: look.topId.endsWith('-henley') ? '2026-12-21' : '2026-12-20', reference: false,
        edition: ['maroon-henley', 'green-henley', 'white-henley'].includes(look.topId) ? 'valet-fashion-v14-smooth-colour-henleys' : look.topId === 'black-henley' ? 'valet-fashion-v13-smooth-black-henley' : 'valet-fashion-v10-sand-half-sleeve' });
      expect(fashionReview(look).note).toMatch(/sand|peach-beige/i);
      expect(describeOutfit(look)).toMatchObject({ score: 0, status: 'held' });
      const base = photoTemplateFor(variant);
      expect(base.family).toBe(variant.mode === 'short' ? `half-${variant.hem}` : getGarment(look.topId).neckline === 'henley' ? 'skater-henley' : 'skater');
    }
    const family = fashionDirections.find(style => style.id === 'oversized-half-sleeve')!;
    expect(fashionShirts(family).some(garment => garment.id === 'sand-half-sleeve')).toBe(true);
    for (const variant of fashionDirections[0].variants) {
      const look = fashionOutfit(variant, false, 'warm-sand', variant.outfit.bottomId, 'grey-ribbed');
      expect(outfitGarmentIds(look)).toEqual(['grey-ribbed', 'sand-half-sleeve', variant.outfit.bottomId]);
    }
    expect(fashionReview({ topId: 'sand-tee', bottomId: 'black-cargos' }).reviewed).toBe('2026-12-19');
    expect(recommendations()).toHaveLength(10);
  });
  it('exports and restores the new ordered combination without manufacturing a personal rating', () => {
    const group = outfitCatalogue().find(group => group.key === 'lilac-tee--sand-half-sleeve--olive-cargos')!;
    const state = initialLife();
    expect(combinationRating(group, state.ratings, state.combinationRatings)).toBeUndefined();
    rateCombination(state, group.key, 4);
    const restored = validateLife(JSON.parse(JSON.stringify(state)));
    expect(combinationRating(group, restored.ratings, restored.combinationRatings)).toBe(4);
    const ids = group.variants[0].garmentIds;
    const request = combinationRequest(ids, 'https://example.com/Valet-de-chambre/', '2026-12-20T12:30:00Z', group.variants[0].outfit!);
    expect(request.selection.garmentIds).toEqual(ids);
    expect(request.selection.pieces.find(piece => piece.id === 'sand-half-sleeve')?.reference.repositoryPath)
      .toBe('public/editorial/garments/outlined/sand-half-sleeve.webp');
    const handoff = preferenceExport({ preferences: initialPreferences(), privateData: restored, session: {}, storageWarnings: [] });
    expect(handoff.combinationChoices.find(choice => choice.key === group.key)?.personalRating).toBe(4);
    expect(handoff.imageCoverage.summary.garmentCombinations).toBe(wardrobeCounts.groups);
  });
});

describe('one garment combination with hem variants', () => {
  it('routes current variants to exact style-and-hem masks without offering retired tucked stitched variants', () => {
    const bases = new Map<string, ReturnType<typeof photoTemplateFor>>();
    const pending: string[] = [];
    const unavailable: string[] = [];
    let sweatpantVariants = 0;
    for (const recipe of outfitCatalogue().flatMap(group => group.variants)) {
      if (recipe.outfit && outfitHasSweatpants(recipe.outfit)) {
        expect(recipe).toMatchObject({ supportedByApp: true, images: null,
          modelPreview: { status: 'sweatpants-board-only', sourcePhoto: null } });
        expect(outfitTemplate(recipe)).not.toContain('<canvas');
        expect(() => photoTemplateFor(recipe)).toThrow('No construction-matched worn preview');
        sweatpantVariants++;
        continue;
      }
      if (recipe.modelPreview?.status === 'owner-supplied-worn-reference') {
        expect(recipe).toMatchObject({
          supportedByApp: true, hem: isTraditionalTop(recipe.garmentIds[0]) ? 'untucked' : 'tucked', images: null,
        });
        expect(recipe.modelPreview).toMatchObject({ garmentIds: recipe.garmentIds, hem: recipe.hem });
        expect(() => photoTemplateFor(recipe)).toThrow('does not use a recoloured template');
        continue;
      }
      if (isTraditionalTop(recipe.garmentIds[0])) {
        expect(recipe).toMatchObject({ supportedByApp: true, images: null });
        if (recipe.modelPreview?.status === 'traditional-product-only') {
          expect(outfitTemplate(recipe)).toContain('Garment references only.');
          expect(() => photoTemplateFor(recipe)).toThrow('No qualified worn traditional preview');
        } else {
          expect(recipe.modelPreview).toMatchObject({ status: 'ready-masked-photographic-template', sourcePhoto: photoTemplateFor(recipe).photo });
          expect(outfitTemplate(recipe)).toContain('<canvas');
        }
        continue;
      }
      if (poloProductFor(recipe.garmentIds[0]) && photographicPreviewPending(recipe)) {
        expect(recipe).toMatchObject({ supportedByApp: true, images: null, modelPreview: { status: 'polo-product-only', sourcePhoto: null } });
        expect(outfitTemplate(recipe)).toContain('Garment references only.');
        expect(() => photoTemplateFor(recipe)).toThrow('No qualified worn polo preview');
        continue;
      }
      if (photographicPreviewPending(recipe)) {
        if (recipe.garmentIds.some(id => graphicTeeReferenceOnlyIds.has(id))) {
          expectGraphicPreview(recipe);
          continue;
        }
        if (collaredShirtIds.includes(recipe.garmentIds[0])) {
          expect(recipe.supportedByApp).toBe(true);
          expect(recipe.images).toBeNull();
          expect(recipe.modelPreview).toMatchObject({ status: 'blocked-no-qualified-full-button-base',
            family: null, sourcePhoto: null, generatedImageFiles: 0 });
          expect(outfitTemplate(recipe)).toContain('Model preview unavailable');
          expect(() => photoTemplateFor(recipe)).toThrow(/qualified/);
          unavailable.push(...recipe.privateOutfitKeys);
          continue;
        }
        expect(recipe.garmentIds[0]).toBe(spiderManStitched.garmentId);
        expect(recipe.hem).toBe('tucked');
        expect(outfitTemplate(recipe)).toContain('Tucked model preview not available');
        expect(() => photoTemplateFor(recipe)).toThrow();
        pending.push(recipe.key);
        continue;
      }
      const base = photoTemplateFor(recipe);
      bases.set(`${base.family}|${base.photo}|${JSON.stringify(base.masks)}`, base);
      if (recipe.cosplayId === 'ben-10-alien-force') {
        expect(recipe.hem).toBe('untucked');
        expect(base).toMatchObject({ family: 'cosplay-ben-10-alien-force', fixedPhotograph: true, masks: {} });
      } else if (recipe.mode === 'mandarin') {
        expect(recipe.hem).toBe('untucked');
        const descriptor = mandarinStyle.garments.find(garment => garment.id === recipe.garmentIds[0])!;
        const kind = getGarment(recipe.garmentIds.at(-1)!).model === 'pleated-jogger' ? 'pleated' : 'jeans';
        expect(base.family).toBe(`mandarin-${descriptor.construction}${descriptor.fixedTop ? `-${kind}` : ''}`);
      } else if (recipe.garmentIds.some(id => graphicTeeIds.has(id))) {
        expectGraphicPreview(recipe);
        expect(base.family).toBe(recipe.garmentIds.length === 3 ? 'graphic-tees-skater' : 'graphic-tees-standalone');
      } else if (recipe.mode !== 'layered') expect(base.family).toContain(recipe.hem ?? 'tucked');
    }
    expect(pending).toEqual([]);
    expect(unavailable).toEqual([]);
    expect(sweatpantVariants).toBe(wardrobeCounts.sweatpantVariants);
    expect(new Set([...bases.values()].map(base => base.family))).toEqual(new Set([
      'full-tucked', 'full-untucked', 'henley-tucked', 'henley-untucked',
      'half-tucked', 'half-untucked', 'skater', 'skater-henley',
      'graphic-tees-standalone', 'graphic-tees-skater',
      'ringer-tucked', 'ringer-untucked', 'ringer-skater',
      ...(wardrobe.some(garment => garment.category === 'outerwear' && garment.model === 'shacket') ? ['shacket'] : []),
      ...(wardrobe.some(garment => garment.category === 'outerwear' && garment.texture === 'checks') ? ['shacket-checks'] : []),
      ...(wardrobe.some(garment => garment.id === 'blue-denim-shacket') ? ['shacket-denim'] : []),
      ...(wardrobe.some(garment => garment.id === 'black-corduroy-shacket') ? ['shacket-corduroy'] : []),
      ...(wardrobe.some(garment => garment.id === blueIvoryCheckId)
        ? ['', 'konoha-'].flatMap(inner => ['jeans', 'cargo'].map(bottom => `oversized-check-${inner}straight-${bottom}`)) : []),
      ...(wardrobe.some(garment => garment.id === 'olive-black-checked-shacket')
        ? ['oversized-check-straight-cargo', 'oversized-check-konoha-straight-cargo'] : []),
      ...(wardrobeCounts.hoodies ? ['hoodie-untucked'] : []),
      ...(wardrobeCounts.sweatshirts ? ['sweatshirt-oversized-untucked', 'sweatshirt-relaxed-untucked'] : []),
      ...(wardrobeCounts.coloredShirts ? ['colored-shirts-popover-tucked-jeans', 'colored-shirts-popover-untucked-jeans'] : []),
      ...Object.keys(registeredShirtBases),
      ...wardrobe.filter(garment => garment.model === 'mandarin-shirt').flatMap(garment => {
        const descriptor = mandarinStyle.garments.find(descriptor => descriptor.id === garment.id)!;
        return descriptor.fixedTop ? ['jeans', 'pleated'].map(kind => `mandarin-${descriptor.construction}-${kind}`) : [`mandarin-${descriptor.construction}`];
      }),
      'cosplay-fantastic-four', 'cosplay-ben-ten-classic', 'cosplay-ben-ten-omniverse', 'cosplay-albedo-omniverse',
      ...standaloneCosplayLooks.map(look => `cosplay-${look.id}${look.id === 'ben-10-alien-force' ? '' : '-untucked'}`),
      'cosplay-spider-man-untucked', 'cosplay-spider-man-tucked',
      'pleated-full-tucked', 'pleated-full-untucked', 'pleated-henley-tucked', 'pleated-henley-untucked',
      'pleated-half-tucked', 'pleated-half-untucked', 'pleated-sweatshirt-untucked', 'pleated-layered', 'pleated-shacket',
      'carpenter-regular-half-tucked', 'carpenter-regular-half-untucked', 'carpenter-regular-skater',
      'carpenter-wide-half-tucked', 'carpenter-wide-half-untucked', 'carpenter-wide-skater',
      ...['tucked', 'untucked', 'shacket'].flatMap(hem => ['jeans', 'cargo', 'pleated'].map(bottom => `konoha-leaf-${hem}-${bottom}`)),
    ]));
    for (const base of bases.values()) {
      const photograph = readFileSync(new URL(`../public/${base.photo}`, import.meta.url));
      expect(createHash('sha256').update(photograph).digest('hex')).toBe(base.sha256);
      for (const role of ['top', 'outer', 'bottom'] as const) {
        const path = base.masks[role];
        if (!path) continue;
        const png = readFileSync(new URL(`../public/${path}`, import.meta.url));
        expect([png.readUInt32BE(16), png.readUInt32BE(20)])
          .toEqual([base.crop?.width ?? base.width ?? 600, base.crop?.height ?? base.height ?? 800]);
        if (base.maskSHA256?.[role]) expect(createHash('sha256').update(png).digest('hex')).toBe(base.maskSHA256[role]);
      }
    }
  });
  it('groups every ordered owned set once and keeps exact art and private aliases', () => {
    const catalogue = outfitCatalogue();
    expect(catalogue).toHaveLength(wardrobeCounts.groups);
    expect(catalogue.reduce((count, group) => count + group.variants.length, 0)).toBe(wardrobeCounts.variants);
    const base = catalogue.find(group => group.key === 'white-tee--black-cargos')!;
    expect(base.variants.map(variant => variant.hem)).toEqual(['tucked', 'untucked']);
    expect(base.variants.every(variant => variant.garmentIds.join('--') === base.key)).toBe(true);
    expect(catalogue.flatMap(group => group.variants).filter(variant => variant.images)).toHaveLength(57);
    expect(catalogue.every(group => !group.key.includes('reference') && !group.key.split('--').includes('olive-ribbed'))).toBe(true);
  });
  it('recognises any legacy variant rating without rewriting conflicting values', () => {
    const group = outfitCatalogue().find(group => group.key === 'brown-waffle--blue-jeans')!;
    const ratings = { 'brown-waffle--blue-jeans': 1, 'brown-waffle--blue-jeans--untucked': 5 };
    expect(combinationRating(group, {})).toBeUndefined();
    expect(combinationRating(group, { 'brown-waffle--blue-jeans--untucked': 5 })).toBe(5);
    expect(combinationRating(group, ratings)).toBe(1);
    expect(combinationRating(group, ratings, { [group.key]: 4 })).toBe(4);
    expect(ratings).toEqual({ 'brown-waffle--blue-jeans': 1, 'brown-waffle--blue-jeans--untucked': 5 });
  });
  it('rates board-only layers, round-trips old backups and validates exact combination keys', () => {
    const old = initialLife();
    const { combinationRatings: omitted, ...backup } = old;
    expect(omitted).toEqual({});
    const state = validateLife(backup);
    state.ratings['brown-waffle--blue-jeans'] = 1;
    rateCombination(state, 'red-tee--white-half-sleeve--black-cargos', 5);
    rateCombination(state, 'brown-waffle--blue-jeans', 4);
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    const handoff = preferenceExport({ preferences: initialPreferences(), privateData: state, session: {}, storageWarnings: [] });
    expect(handoff.combinationChoices).toHaveLength(wardrobeCounts.groups);
    expect(handoff.combinationChoices.find(group => group.key === 'red-tee--white-half-sleeve--black-cargos')?.personalRating).toBe(5);
    expect(effectiveRatings(state.ratings, state.combinationRatings)['brown-waffle--blue-jeans']).toBe(4);
    expect(state.ratings['brown-waffle--blue-jeans']).toBe(1);
    rateCombination(state, 'brown-waffle--blue-jeans');
    expect(effectiveRatings(state.ratings, state.combinationRatings)['brown-waffle--blue-jeans']).toBe(1);
    for (const key of ['reference-short-tee--black-cargos', 'black-cargos--white-half-sleeve--red-tee', 'white-tee--black-cargos--untucked']) {
      expect(() => rateCombination(state, key, 5)).toThrow('owned garment combination');
      expect(() => validateLife({ ...state, combinationRatings: { [key]: 5 } })).toThrow();
    }
    expect(() => rateCombination(state, 'white-tee--black-cargos', 0)).toThrow();
    expect(() => rateCombination(state, 'white-tee--black-cargos', 2.5)).toThrow();
  });
});

type ProductRaster = { path: string; sha256: string; width?: number; height?: number };
type ProductManifestEntry = ProductRaster & {
  id: string;
  source?: string;
  sourceSHA256?: string;
  sourceReference?: { panel: string; sha256: string };
  maskSource?: string;
  maskSourceSHA256?: string;
  opaqueSourceSHA256?: string;
  revision?: string;
  fixedPhotograph?: boolean;
};
type ProductManifest = {
  garments: ProductManifestEntry[];
  historicalEditions: ProductManifestEntry[];
  sources: ProductRaster[];
  schemaVersion?: number;
  method?: string;
  limits?: string;
};

function expectProductRaster(url: URL, { sha256, width, height }: ProductRaster, requireWebPAlpha = false) {
  const bytes = readFileSync(url);
  if (requireWebPAlpha) expect(url.pathname).toMatch(/\.webp$/);
  if (url.pathname.endsWith('.png')) {
    expect(bytes.subarray(0, 16).toString('hex'), url.pathname).toBe('89504e470d0a1a0a0000000d49484452');
    if (width !== undefined && height !== undefined) {
      expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], url.pathname).toEqual([width, height]);
    }
  } else {
    expect(url.pathname).toMatch(/\.webp$/);
    expect(bytes.toString('latin1', 0, 4), url.pathname).toBe('RIFF');
    expect(bytes.toString('latin1', 8, 12), url.pathname).toBe('WEBP');
    expect(bytes.readUInt32LE(4) + 8, url.pathname).toBe(bytes.length);
    if (requireWebPAlpha) {
      // VP8L stores the alpha-used bit in its image header; VP8X uses a container feature flag.
      const chunk = bytes.toString('latin1', 12, 16);
      const alpha = chunk === 'VP8L' && bytes[20] === 0x2f && (bytes[24] & 0x10) !== 0
        || chunk === 'VP8X' && (bytes[20] & 0x10) !== 0;
      expect(alpha, url.pathname).toBe(true);
    }
  }
  expect(createHash('sha256').update(bytes).digest('hex'), url.pathname).toBe(sha256);
}

describe('complete reusable photographic outfit boards', () => {
  it('covers every styled owned recipe with exact ordered product assets without increasing editorial coverage', () => {
    const coverage = outfitImageCoverage(), recipes = outfitBoardRecipes();
    expect(recipes).toHaveLength(wardrobeCounts.variants);
    expect(new Set(recipes.map(recipe => recipe.key)).size).toBe(wardrobeCounts.variants);
    const root = new URL('../public/editorial/garments/outlined/', import.meta.url);
    const manifest = JSON.parse(readFileSync(new URL('manifest.json', root), 'utf8')) as ProductManifest;
    const outlined = new Map(manifest.garments.map(entry => [entry.id, entry]));
    const paths = new Set<string>();
    for (const recipe of recipes) {
      expect(recipe.board.pieces.map(piece => piece.garmentId)).toEqual(recipe.garmentIds);
      const html = outfitBoard(recipe, () => undefined);
      expect((html.match(/<img /g) ?? []).length).toBe(recipe.garmentIds.length);
      expect(html).not.toMatch(/<svg|<canvas|<video/);
      for (const piece of recipe.board.pieces) {
        expect(html).toContain(`data-board-piece="${piece.garmentId}"`);
        const current = outlined.get(piece.garmentId)!;
        expect(piece.image.revision).toBe(current.sha256.slice(0, 12));
        if (!paths.has(piece.image.repositoryPath)) {
          const url = new URL(current.path, root);
          expect(new URL(`../${piece.image.repositoryPath}`, import.meta.url).href).toBe(url.href);
          if (piece.garmentId === 'van-gogh-skull-graphic-tee') {
            const sticker = graphicProducts.garments.find(garment => garment.id === piece.garmentId)!.editions.outlined;
            expect(piece.image.repositoryPath).toBe(`public/${sticker.path}`);
            expect(current.sha256).toBe(sticker.sha256);
          } else if (piece.garmentId === floralCollaredShirtId) {
            const sticker = collaredProducts.garments.find(garment => garment.id === piece.garmentId)!.editions.outlined;
            expect(piece.image.repositoryPath).toBe(`public/${sticker.path}`);
            expect(current.sha256).toBe(sticker.sha256);
          }
          expectProductRaster(url, current);
          expect(current.sha256.slice(0, 12)).toBe(editorialRevision(garmentImageName(piece.garmentId)));
          paths.add(piece.image.repositoryPath);
        }
      }
    }
    expect(paths.size).toBe(wardrobeCounts.outfitPieces);
    expect(coverage.boardCoverage).toMatchObject({ availableBoards: wardrobeCounts.groups, stylingVariants: wardrobeCounts.variants, missingBoards: 0, generatedImagesPerBoard: 0, storedRasterFilesPerBoard: 0 });
    expect(coverage.summary).toMatchObject({ availablePhotos: 57, missingPhotos: wardrobeCounts.missingPhotos, requiresAppSupport: wardrobeCounts.prospective });
  });
  it('keeps hems, layer order, legacy keys and private photo overrides distinct from fabricated worn images', () => {
    const tucked = boardForOutfit({ topId: 'white-tee', bottomId: 'black-cargos' })!;
    const untucked = boardForOutfit({ topId: 'white-tee', bottomId: 'black-cargos', tuck: 'untucked' })!;
    expect(tucked.key).not.toBe(untucked.key);
    expect(tucked.board.pieces).toEqual(untucked.board.pieces);
    expect(boardForOutfit({ topId: 'olive-ribbed', bottomId: 'black-cargos' })).toBeUndefined();
    const future = outfitBoardRecipes().find(recipe => recipe.key === 'red-tee--white-half-sleeve--black-cargos--layered')!;
    expect(future.outfit).toBeNull();
    const html = outfitBoard(future, id => id === 'red-tee' ? 'blob:private-photo' : undefined);
    expect(html).toContain('src="blob:private-photo"');
    expect(html.indexOf('data-board-piece="red-tee"')).toBeLessThan(html.indexOf('data-board-piece="white-half-sleeve"'));
    expect(html).toContain('Inner tucked / outer untucked');
    expect(JSON.stringify(future.board)).not.toContain('blob:private-photo');
    expect(future.privateOutfitKeys).toEqual([]);
  });
});

describe('contextual colour guide', () => {
  it('distinguishes owned assessed recipes from unowned examples and attributes every research link', () => {
    for (const palette of colourPalettes) {
      expect(palette.sources.every(id => colourSources.some(source => source.id === id))).toBe(true);
      if (palette.outfit) {
        expect(validOutfit(palette.outfit)).toBe(true);
        expect(outfitUsesReference(palette.outfit)).toBe(false);
        expect(fashionReview(palette.outfit).total).toBeGreaterThan(0);
      }
    }
    for (const context of Object.keys(colourContexts) as (keyof typeof colourContexts)[]) {
      const html = colourGuideView(context);
      for (const palette of colourPalettes) expect(html.includes(`data-palette="${palette.id}"`))
        .toBe(context === 'all' || context === palette.context);
      expect(html).toContain('No skin, ethnicity or body is scored');
      expect(html).toContain('not a claim that the hues cannot coexist');
      expect(html).toContain(`${wardrobeCounts.privateKeys} selectable and historical outfit identities`);
    }
  });
  it('contains authored five-bottom rows rather than inferred scores, including the restricted white layer', () => {
    expect(Object.keys(currentReviewRows)).toHaveLength(133);
    expect(Object.values(currentReviewRows).flatMap(row => row[0]).filter(Boolean)).toHaveLength(662);
  });
});

describe('owned outfit image coverage', () => {
  it('resolves every current cover to a corrected, source-bound edition in the UI and both exports without changing clean photos', () => {
    const coverage = outfitImageCoverage();
    const replacements: Record<string, { path: string; sha256: string }> = { ...brandEdition.assets, ...qualityEdition.assets };
    const nativeEditions: Record<string, { path: string }> = qualityEdition.assets;
    const receipt = JSON.parse(readFileSync(new URL(`../${brandEdition.receipt}`, import.meta.url), 'utf8')) as {
      outputs: { name: string; source?: { path: string; sha256: string }; path?: string; sha256?: string }[];
    };
    for (const outfit of outfitCombinations().filter(look => hasOutfitArtwork(look) && outfitCoverImage(look).startsWith('combinations/covers/'))) {
      const coverName = outfitCoverImage(outfit), replacement = replacements[coverName];
      expect(replacement, coverName).toBeDefined();
      expect(editorialAsset(coverName)).toContain(`${replacement.path}?v=${replacement.sha256.slice(0, 12)}`);
      expect(createHash('sha256').update(readFileSync(new URL(`../public/${replacement.path}`, import.meta.url))).digest('hex')).toBe(replacement.sha256);
      if (!outfitUsesReference(outfit)) {
        const exported = coverage.combinations.find(item => item.privateOutfitKeys.includes(outfitKey(outfit)))!;
        expect(exported.images!.cover.repositoryPath).toBe(`public/${replacement.path}`);
        const clean = outfitImage(outfit);
        expect(editorialPath(clean)).toBe(nativeEditions[clean]?.path ?? `editorial/${clean}.webp`);
      }
    }
    for (const output of receipt.outputs.filter(item => item.source)) {
      expect(createHash('sha256').update(readFileSync(new URL(`../${output.source!.path}`, import.meta.url))).digest('hex')).toBe(output.source!.sha256);
    }
  });
  it('records a style-only action photograph against its existing composition without replacing canonical art or adding inventory', () => {
    const coverage = outfitImageCoverage();
    expect(coverage.styleOverviewImages.map(overview => overview.styleId))
      .toEqual(fashionDirections.filter(style => style.overviewArt).map(style => style.id));
    expect(coverage.styleOverviewImages[0].coverageKey).toBe('sand-tee--charcoal-half-sleeve--black-cargos--layered');
    for (const overview of coverage.styleOverviewImages.filter(overview => hasOutfitArtwork(overview.outfit))) {
    const canonical = coverage.combinations.find(item => item.key === overview.coverageKey)!;
    expect(canonical.images!.clean.webPath).toBe(`editorial/${outfitImage(overview.outfit)}.webp`);
    expect(overview.image.webPath).not.toBe(canonical.images!.clean.webPath);
    const bytes = readFileSync(new URL(`../${overview.image.repositoryPath}`, import.meta.url));
    const hash = createHash('sha256').update(bytes).digest('hex');
    const receipt = JSON.parse(readFileSync(new URL(`../${overview.image.repositoryPath.replace('.webp', '.json')}`, import.meta.url), 'utf8'));
    expect(hash).toBe(receipt.sha256);
    expect(overview.image.revision).toBe(hash.slice(0, 12));
    expect(receipt.outfit).toEqual(overview.outfit);
    expect(receipt.size).toEqual([1086, 1448]);
    if (overview.styleId === 'minimal') {
      expect(overview.coverageKey).toBe('lilac-tee--blue-jeans--tucked');
      expect(outfitTuck(overview.outfit)).toBe('tucked');
      expect(overview.image.webPath).toBe('editorial/styles/full-sleeve-flowers-denim.webp');
    }
    }
    expect(wardrobe.some(garment => /skateboard|controller|spectacles|book|bouquet/i.test(garment.name))).toBe(false);
    expect(coverage.summary).toMatchObject({ styledPhotoTarget: wardrobeCounts.variants, availablePhotos: 57, missingPhotos: wardrobeCounts.missingPhotos, availableFiles: 114 });
  });
  it('enumerates every scoped owned composition and hem without counting private aliases or references as extra photos', () => {
    const coverage = outfitImageCoverage();
    expect(coverage.summary).toEqual({
      garmentCombinations: wardrobeCounts.groups, styledPhotoTarget: wardrobeCounts.variants, availablePhotos: 57, missingPhotos: wardrobeCounts.missingPhotos,
      supportedStyledCombinations: wardrobeCounts.supported, missingWithinApp: wardrobeCounts.missingSupported, requiresAppSupport: wardrobeCounts.prospective,
      pairedDeliverableTarget: wardrobeCounts.variants * 2, availableFiles: 114, missingDeliverableFiles: wardrobeCounts.missingPhotos * 2,
    });
    expect(new Set(coverage.combinations.map(item => item.key)).size).toBe(wardrobeCounts.variants);
    expect(coverage.combinations.every(item => item.garmentIds.every(id => wardrobe.some(g => g.id === id)))).toBe(true);
    const layer = coverage.combinations.find(item => item.key === 'grey-ribbed--charcoal-half-sleeve--black-cargos--layered')!;
    expect(layer).toMatchObject({ supportedByApp: true, imageStatus: 'available', hem: null });
    expect(layer.privateOutfitKeys).toEqual(expect.arrayContaining(['grey-ribbed--black-cargos--reference', 'grey-ribbed--black-cargos--charcoal']));
    const future = coverage.combinations.find(item => item.key === 'red-tee--white-half-sleeve--black-cargos--layered')!;
    expect(future).toMatchObject({ supportedByApp: false, imageStatus: 'missing', missingReason: 'composition-not-supported', outfit: null, images: null, privateOutfitKeys: [] });
    expect(coverage.combinations.find(item => item.key === 'red-tee--olive-cargos--tucked')).toMatchObject({
      supportedByApp: true, missingReason: 'artwork-not-created', images: null,
    });
    const owned = outfitCombinations().filter(outfit => !outfitUsesReference(outfit));
    expect(coverage.combinations.flatMap(item => item.privateOutfitKeys).sort()).toEqual(owned.map(outfitKey).sort());
    expect(new Set(coverage.combinations.flatMap(item => item.images ? [item.images.clean.webPath] : []))).toEqual(
      new Set(owned.filter(hasOutfitArtwork).map(outfit => editorialPath(outfitImage(outfit)))),
    );
  });
  it('binds every covered photo and cover to actual distinct current raster bytes and their published revision', () => {
    const covered = outfitImageCoverage().combinations.filter(item => item.images);
    const cleanHashes = new Set<string>();
    for (const item of covered) {
      for (const [edition, image] of Object.entries(item.images!)) {
        const bytes = readFileSync(new URL(`../${image.repositoryPath}`, import.meta.url));
        expect(bytes.subarray(8, 12).toString()).toBe('WEBP');
        const hash = createHash('sha256').update(bytes).digest('hex');
        expect(image.revision).toBe(hash.slice(0, 12));
        if (edition === 'clean') cleanHashes.add(hash);
      }
    }
    expect(cleanHashes.size).toBe(covered.length);
  });
  it('uses the native standalone replacement in both UI and exports without altering its legacy files or outfit identity', () => {
    const outfit = { topId: 'lilac-tee', bottomId: 'blue-jeans', tuck: 'untucked' as const };
    const identity = outfitKey(outfit);
    const entry = outfitImageCoverage().combinations.find(item => item.privateOutfitKeys.includes(identity))!;
    expect(entry.images).not.toBeNull();
    for (const [name, edition] of Object.entries(qualityEdition.assets)) {
      const bytes = readFileSync(new URL(`../public/${edition.path}`, import.meta.url));
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(edition.sha256);
      expect(edition.width).toBeGreaterThanOrEqual(1000);
      expect(edition.width * 4).toBe(edition.height * 3);
      expect(editorialAsset(name)).toContain(`${edition.path}?v=${edition.sha256.slice(0, 12)}`);
      const exported = name.includes('/covers/') ? entry.images!.cover : entry.images!.clean;
      expect(exported).toMatchObject({ repositoryPath: `public/${edition.path}`, revision: edition.sha256.slice(0, 12) });
    }
    expect(outfitKey(outfit)).toBe(identity);
    expect(outfitEditorialTitle(outfit)).toBe('Pastel in motion');
    expect(editorialPath('combinations/editorial/lilac-tee--blue-jeans--tucked'))
      .toBe('editorial/combinations/editorial/lilac-tee--blue-jeans--tucked.webp');
  });
});

describe('looks containing an owned garment', () => {
  it('requires every selected piece, preserves ordered layer and hem keys, and leaves empty selections empty', () => {
    const ids = ['sand-tee', 'charcoal-half-sleeve', 'black-cargos'];
    const expected = outfitCombinations().filter(look => !outfitUsesReference(look)
      && ids.every(id => outfitGarmentIds(look).includes(id)));
    expect(garmentLooks(ids).map(outfitKey).sort()).toEqual(
      [...new Map(expected.map(look => [outfitImage(look), look])).values()].map(outfitKey).sort());
    expect(garmentLooks(['sand-tee', 'black-cargos']).map(outfitKey)).toEqual(expect.arrayContaining(garmentLooks(ids).map(outfitKey)));
    expect(garmentLooks(['white-tee', 'black-cargos']).map(outfitTuck)).toEqual(expect.arrayContaining(['tucked', 'untucked']));
    expect(garmentLooks([])).toEqual([]);
    expect(garmentLooks(['sand-tee', 'red-tee', 'black-cargos'])).toEqual([]);
    expect(() => garmentLooks(['reference-short-tee'])).toThrow('Not an owned collection piece');
  });

  it('finds a half sleeve as both a standalone top and an outer without reference-only or duplicate identities', () => {
    const looks = garmentLooks('charcoal-half-sleeve');
    expect(looks.some(look => look.topId === 'charcoal-half-sleeve' && outfitTuck(look) === 'untucked')).toBe(true);
    expect(looks.some(look => look.topId === 'charcoal-half-sleeve' && outfitTuck(look) === 'tucked')).toBe(true);
    expect(looks.some(look => look.topId === 'sand-tee' && look.bottomId === 'black-cargos' && outfitMode(look) === 'layered')).toBe(true);
    expect(looks.every(look => !outfitUsesReference(look) && outfitGarmentIds(look).includes('charcoal-half-sleeve'))).toBe(true);
    expect(new Set(looks.map(outfitKey)).size).toBe(looks.length);
    expect(new Set(looks.map(outfitImage)).size).toBe(looks.length);
  });
  it('includes unpictured trouser colours and preserves the exact white-over-lilac denim constraint', () => {
    const looks = garmentLooks('deep-charcoal-cargos');
    expect(looks.some(look => outfitMode(look) === 'short')).toBe(true);
    expect(looks.some(look => outfitMode(look) === 'long' && look.topId === 'brown-waffle')).toBe(true);
    expect(looks.some(look => outfitMode(look) === 'layered')).toBe(true);
    expect(looks.every(look => look.bottomId === 'deep-charcoal-cargos' && !hasOutfitArtwork(look))).toBe(true);
    const whiteLayers = garmentLooks('white-half-sleeve').filter(look => outfitMode(look) === 'layered' && !carpenterJeansIds.has(look.bottomId));
    expect(whiteLayers.map(look => [look.topId, look.bottomId])).toEqual([
      ['lilac-tee', 'blue-jeans'], ['lilac-tee', 'light-grey-jeans'],
      ['lilac-tee', 'deep-black-straight-jeans'],
      ...wardrobe.filter(garment => garment.id === 'indigo-cargo-jeans').map(garment => ['lilac-tee', garment.id]),
      ['lilac-tee', brownStraightJeansId],
    ]);
    expect(() => garmentLooks('reference-short-tee')).toThrow('Not an owned collection piece');
  });
});

describe('realistic garment-only product assets', () => {
  it('exports a complete hash-bound photographic reference for every owned garment', () => {
    const root = new URL('../public/editorial/garments/', import.meta.url);
    const directories = [root, new URL('transparent/', root), new URL('outlined/', root)] as const;
    const manifests = directories.map(directory =>
      JSON.parse(readFileSync(new URL('manifest.json', directory), 'utf8')) as ProductManifest);
    const [manifest, cutouts, outlined] = manifests;
    const lightGreen = 'light-green-sweatshirt';
    const expectMappedEdition = (record: ProductRaster, edition: ProductRaster, directory: URL) => {
      expect(record).toMatchObject({ sha256: edition.sha256, width: edition.width, height: edition.height });
      expect(new URL(record.path, directory).href).toBe(new URL(`../public/${edition.path}`, import.meta.url).href);
    };
    const expectMappedSource = (record: ProductManifestEntry, edition: ProductRaster,
      sources: ProductRaster[], directory: URL) => {
      const source = sources.find(item => item.path === record.source)!;
      expect(record.sourceSHA256).toBe(edition.sha256);
      expectMappedEdition(source, edition, directory);
      expectProductRaster(new URL(source.path, directory), source);
    };
    expect(manifest.schemaVersion).toBe(1);
    expect(manifest.method).toBeTruthy();
    expect(manifest.limits).toBeTruthy();
    const ids = wardrobe.map(garment => garment.id);
    const outfitIds = wardrobe.filter(isOutfitGarment).map(garment => garment.id);
    const request = combinationRequest(outfitIds, 'https://example.com/Valet-de-chambre/');
    const garmentProductIds = wardrobe.filter(garment => garment.category !== 'accessories').map(garment => garment.id).sort();
    for (const current of [manifest, cutouts]) {
      expect(current.garments.map(entry => entry.id).sort()).toEqual(garmentProductIds);
    }
    expect(outlined.garments.map(entry => entry.id).sort()).toEqual(ids.sort());
    expect(request.selection.pieces.map(piece => piece.id).sort()).toEqual(outfitIds.sort());
    for (const piece of request.selection.pieces) {
      const polo = poloProductFor(piece.id);
      const sticker = poloStickers.garments.find(item => item.id === piece.id);
      const scopedProduct = traditionalProducts.garments.find(item => item.id === piece.id)
        ?? businessCasualBracesProducts.garments.find(item => item.id === piece.id)
        ?? sweatpantsProducts.garments.find(item => item.id === piece.id)
        ?? (polo && sticker ? { editions: { opaque: polo, ...sticker.editions } } : undefined)
        ?? (piece.id === oliveRibbedShacketId ? ribbedShacketProduct : undefined);
      if (scopedProduct) {
        const source = ('sourceEdition' in scopedProduct ? scopedProduct.sourceEdition : undefined) ?? scopedProduct.editions.opaque;
        for (const [directory, current, edition] of [[root, manifest, scopedProduct.editions.opaque],
          [new URL('transparent/', root), cutouts, scopedProduct.editions.transparent],
          [new URL('outlined/', root), outlined, scopedProduct.editions.outlined]] as const) {
          const record = current.garments.find((row: { id: string }) => row.id === piece.id);
          if (!record) throw new Error(`Missing registered product: ${piece.id}`);
          expectMappedEdition(record, edition, directory);
          if ('sourceReference' in edition && edition.sourceReference) {
            expect(record.sourceReference).toEqual(edition.sourceReference);
            expect(record.source).toBeUndefined();
            expect(record.sourceSHA256).toBeUndefined();
          } else {
            expectMappedSource(record, source, current.sources, directory);
          }
          expect(createHash('sha256').update(readFileSync(new URL(record.path, directory))).digest('hex')).toBe(edition.sha256);
        }
        const { path, sha256 } = scopedProduct.editions.outlined, revision = sha256.slice(0, 12);
        expect(piece.reference).toMatchObject({ repositoryPath: `public/${path}`, revision,
          url: `https://example.com/Valet-de-chambre/${path}?v=${revision}` });
        if (piece.id === oliveRibbedShacketId) expect(piece.reference.kind).toBe(oliveRibbedProductLimits);
        continue;
      }
      if (piece.id === acidWashProduct.id) {
        const [studio, cutout, sticker] = manifests.map(m => m.garments.find(row => row.id === piece.id)!);
        for (const [kind, current, directory] of [
          ['opaque', studio, directories[0]], ['transparent', cutout, directories[1]], ['outlined', sticker, directories[2]],
        ] as const) {
          expectMappedEdition(current, acidWashProduct.editions[kind], directory);
          expectProductRaster(new URL(current.path, directory), current);
        }
        expect(studio).toMatchObject({ inputReference: acidWashProduct.inputReference });
        expect(cutout.sourceSHA256).toBe(studio.sha256);
        expect(sticker.sourceSHA256).toBe(cutout.sha256);
        expect(piece.reference.repositoryPath).toBe(`public/${acidWashProduct.editions.outlined.path}`);
        expect(piece.reference.revision).toBe(sticker.sha256.slice(0, 12));
        continue;
      }
      const entry = manifest.garments.find(image => image.id === piece.id)!;
      const cutout = cutouts.garments.find(image => image.id === piece.id)!;
      const outline = outlined.garments.find(image => image.id === piece.id)!;
      const graphic = graphicProducts.garments.find(garment => garment.id === piece.id);
      const collared = collaredProducts.garments.find(garment => garment.id === piece.id);
      const solid = solidTeeProducts.garments.find(garment => garment.id === piece.id);
      const solidRoot = 'editorial/garments/solid-oversized-v1';
      const product = graphic ?? collared;
      if (piece.id === floralCollaredShirtId) {
        expect(collared).toMatchObject({ ownerSupplied: true });
        expect(collared?.editions.native).toMatchObject({ path: 'editorial/garments/grey-floral-collared-shirt-owner-v1.png',
          sha256: 'dc97351b6222f2b43a73a26920efab9a47c1805343d8f1d87a6418c4ae7fac10', width: 864, height: 1152 });
      }
      const revisionStem = piece.id === 'reddish-brown-carpenter-jeans' ? `revisions/${piece.id}-relaxed-v2`
        : ['blue-ivory-checked-shacket', 'olive-black-checked-shacket'].includes(piece.id) ? `revisions/${piece.id}-oversized-open-v3`
        : piece.id === 'olive-green-mandarin-collar-shirt' ? `revisions/${piece.id}-full-button-v3`
        : piece.id === 'pink-clay-sweatshirt' ? `revisions/${piece.id}-light-v3`
        : piece.id === lightGreen ? `revisions/${piece.id}-reference-v2`
        : ['beige-cargo-joggers', 'grey-cargo-joggers', 'brown-cargo-joggers', 'black-oversized-hoodie',
          'pink-oversized-hoodie', 'green-oversized-hoodie', 'light-blue-oversized-hoodie'].includes(piece.id)
          ? `revisions/${piece.id}-clean-v2` : null;
      const records = [entry, cutout, outline];
      for (const [index, kind] of (['opaque', 'transparent', 'outlined'] as const).entries()) {
        const record = records[index], directory = directories[index];
        expectProductRaster(new URL(record.path, directory), record, (!!solid || !!collared) && kind !== 'opaque');
        if (solid) {
          const edition = solid.editions[kind === 'opaque' ? 'product' : kind];
          const path = `${solidRoot}/${edition.path}`;
          expectMappedEdition(record, { ...edition, path }, directory);
          const sourcePath = `editorial/garments/${solidTeeProducts.source.path.slice(3)}`;
          expectMappedSource(record, { ...solidTeeProducts.source, path: sourcePath, width: 600, height: 800 }, manifests[index].sources, directory);
          const alias = kind === 'opaque' ? `garments/${piece.id}` : `garments/${kind}/${piece.id}`;
          expect(editorialPath(alias)).toBe(path);
          expect(editorialRevision(alias)).toBe(record.sha256.slice(0, 12));
        } else if (product) {
          const aliasDirectory = kind === 'opaque' ? '' : `${kind}/`;
          const alias = `garments/${aliasDirectory}${piece.id}`;
          const edition = product.editions[kind];
          expectMappedEdition(record, edition, directory);
          if ('sourceReference' in edition && edition.sourceReference) {
            expect(record.sourceReference).toEqual(edition.sourceReference);
            expect(record.source).toBeUndefined();
          } else if (piece.id === 'microsoft-hackathon-graphic-tee' && kind === 'transparent') {
            expect(record).toMatchObject({ inputReference: { sha256: graphic?.sourceSHA256 } });
            expect(record.source).toBeUndefined();
          } else {
            const fromCutout = piece.id === 'microsoft-hackathon-graphic-tee' || kind === 'outlined'
              && [blackSwordsmanGraphicTeeId, 'lavender-chill-out-graphic-tee', 'unreal-engine-graphic-tee'].includes(piece.id);
            const source = fromCutout
              ? product.editions.transparent : collared?.editions.native
                ?? ('sourceEdition' in product ? product.sourceEdition : undefined) ?? product.editions.opaque;
            expectMappedSource(record, source, manifests[index].sources, directory);
          }
          expect(editorialPath(alias)).toBe(product.editions[kind].path);
          expect(editorialRevision(alias)).toBe(record.sha256.slice(0, 12));
        }
      }
      if (collared) {
        if (piece.id !== floralCollaredShirtId) expect(collared.editions.opaque.path).toBe(`editorial/garments/${piece.id}-ironed-20261225.webp`);
        expect(collared.editions.transparent.path).not.toBe(collared.editions.outlined.path);
      }
      if (!product && !solid) {
        expect(entry.path).toBe(`${revisionStem ?? piece.id}.webp`);
        expect([entry.width, entry.height]).toEqual([600, 800]);
        expect(cutout.opaqueSourceSHA256).toBe(entry.sha256);
        expect(outline.sourceSHA256).toBe(cutout.sha256);
      }
      if (piece.id === lightGreen) {
        expect(entry.source).toBe(`transparent/${lightGreen}.webp`);
        expect(cutout.path).toBe(`../${revisionStem}-transparent.webp`);
        expect(new URL(outline.source!, directories[2]).href).toBe(new URL(cutout.path, directories[1]).href);
        for (const [kind, suffix, record] of [['', '', entry], ['transparent/', '-transparent', cutout]] as const) {
          expect(editorialPath(`garments/${kind}${lightGreen}`)).toBe(`editorial/garments/${revisionStem}${suffix}.webp`);
          expect(editorialRevision(`garments/${kind}${lightGreen}`)).toBe(record.sha256.slice(0, 12));
        }
      } else if (piece.id === brownStraightJeansId) {
        const grey = manifest.garments.find(asset => asset.id === 'light-grey-jeans')!;
        const greyCutout = cutouts.garments.find(asset => asset.id === 'light-grey-jeans')!;
        expect(entry).toMatchObject({
          source: grey.path, sourceSHA256: grey.sha256,
          maskSource: `transparent/${greyCutout.path}`, maskSourceSHA256: greyCutout.sha256,
        });
        expect(cutout).toMatchObject({ source: greyCutout.path, sourceSHA256: greyCutout.sha256 });
        expect(new URL(outline.source!, directories[2]).href).toBe(new URL(cutout.path, directories[1]).href);
      } else if ([blackSwordsmanGraphicTeeId, 'unreal-engine-graphic-tee'].includes(piece.id)) {
        expect(entry.sourceReference).toMatchObject({ sha256: graphic?.sourceSHA256, panel: 'front' });
        expect(entry.source).toBeUndefined();
      } else if (piece.id === heatherGreyWaffleId) {
        const source = { kind: 'supplied front product image',
          sha256: '171347baafb55d9b22fecae18199f4b80294e17aaf782a012db0647034781c88', width: 1024, height: 1536 };
        expect(entry).toMatchObject({ sourceReference: source });
        expect(cutout).toMatchObject({ sourceReference: source, opaqueSourceSHA256: entry.sha256 });
        expect(entry.source).toBeUndefined();
        expect(cutout.source).toBeUndefined();
        expect(new URL(outline.source!, directories[2]).href).toBe(new URL(cutout.path, directories[1]).href);
      } else {
        expect(manifest.sources.some(source => source.path === entry.source)).toBe(true);
      }
      expect(editorialRevision(garmentImageName(piece.id))).toBe(outline.sha256.slice(0, 12));
      const productPath = product?.editions.outlined.path
        ?? (solid && `${solidRoot}/${solid.editions.outlined.path}`)
        ?? `editorial/garments/${revisionStem ? `${revisionStem}-outlined` : `outlined/${piece.id}`}.webp`;
      expect(new URL(outline.path, directories[2]).href).toBe(new URL(`../public/${productPath}`, import.meta.url).href);
      expect(piece.reference.repositoryPath).toBe(`public/${productPath}`);
      expect(piece.reference.revision).toBe(outline.sha256.slice(0, 12));
      expect(piece.reference.url).toBe(`https://example.com/Valet-de-chambre/${productPath}?v=${outline.sha256.slice(0, 12)}`);
      if (graphic) {
        expect(piece.reference.kind).toBe(graphic.limits);
      } else if (collared) {
        expect(piece.reference.kind).toContain(collared.method);
        expect(piece.reference.kind).toContain(piece.id === floralCollaredShirtId ? 'original opaque PNG remains unchanged'
          : 'Not a photograph of the actual owned garment');
      } else if (piece.id === brownStraightJeansId) {
        expect(piece.reference.kind).toBe(brownStraightJeansProductLimits);
      } else if (piece.id === oliveRibbedShacketId) {
        expect(piece.reference.kind).toBe(oliveRibbedProductLimits);
      } else if (piece.id === heatherGreyWaffleId) {
        expect(piece.reference.kind).toBe(heatherGreyProductLimits);
      } else expect(piece.reference.kind).toContain('not an actual garment photograph');
    }
    const ironed = JSON.parse(readFileSync(new URL('../src/graphic-tees-ironed-products.json', import.meta.url), 'utf8')) as {
      garments: { id: string; revision: string; fixedPhotograph?: boolean; generatedBlank?: ProductRaster;
        editions: { product: ProductRaster } }[];
    };
    expect(ironed.garments.find(garment => garment.id === 'van-gogh-skull-graphic-tee')).toMatchObject({
      fixedPhotograph: true,
      editions: { product: { path: 'editorial/garments/ironed-graphic-v2/van-gogh-owner-approved-6803ca.png',
        sha256: 'fce35982e086261c5eb86d08c1655b65ea0996039fa3c9af5b8ee10a3ba6aefd', width: 1536, height: 1024 } },
    });
    expect(manifest.historicalEditions.filter(entry => entry.id === floralCollaredShirtId)).toEqual([]);
    for (const current of [cutouts, outlined]) {
      expect(current.historicalEditions.filter(entry => entry.id === floralCollaredShirtId)).toEqual([
        expect.objectContaining({ path: '../grey-floral-collared-shirt-owner-v1.png',
          sha256: 'dc97351b6222f2b43a73a26920efab9a47c1805343d8f1d87a6418c4ae7fac10' }),
      ]);
    }
    for (const id of [lightGreen, ...graphicTeesContract.garmentIds,
      ...collaredProducts.garments.map(garment => garment.id).filter(id => id !== floralCollaredShirtId)]) {
      const histories = manifests.map(current => current.historicalEditions.filter(entry => entry.id === id));
      const graphic = ironed.garments.find(garment => garment.id === id);
      const collared = collaredProducts.garments.find(garment => garment.id === id);
      const [opaque, cutout, outline] = histories.map(rows => {
        const original = rows.filter(entry => entry.path === `${id}.webp`);
        expect(original).toHaveLength(1);
        return original[0];
      });
      expect(opaque).toMatchObject({ path: `${id}.webp`, width: 600, height: 800 });
      expect(cutout).toMatchObject({ path: `${id}.webp`, opaqueSourceSHA256: opaque.sha256 });
      expect(outline).toMatchObject({ path: `${id}.webp`, sourceSHA256: cutout.sha256 });
      expect(new URL(outline.source!, directories[2]).href).toBe(new URL(cutout.path, directories[1]).href);
      if (id !== lightGreen) expect(opaque.sourceSHA256).toBe(cutout.sha256);
      if (collared) {
        const cleanV3 = `${id}-ironed-20261225-clean-v3.webp`;
        const previousCutout = histories[1].find(entry => entry.path === cleanV3)!;
        const previousOutline = histories[2].find(entry => entry.path === `../transparent/${cleanV3}`)!;
        expect(previousCutout.sha256).toBe(previousOutline.sha256);
        expectMappedSource(previousCutout, collared.editions.native, cutouts.sources, directories[1]);
        expectMappedSource(previousOutline, collared.editions.native, outlined.sources, directories[2]);
      }
      for (const [index, rows] of histories.entries()) {
        const directory = directories[index];
        expect(new Set(rows.map(entry => new URL(entry.path, directory).href)).size).toBe(rows.length);
        for (const entry of rows) expectProductRaster(new URL(entry.path, directory), entry);
        if (graphic) {
          const historical = rows.filter(entry => entry.revision === graphic.revision);
          expect(historical).toHaveLength(1);
          const [entry] = historical;
          expectMappedEdition(entry, graphic.editions.product, directory);
          expectMappedSource(entry, graphic.generatedBlank ?? graphic.editions.product, manifests[index].sources, directory);
          if (graphic.fixedPhotograph) expect(entry.fixedPhotograph).toBe(true);
        } else if (collared && index === 2) {
          const priorOpaque = new URL(`../public/${collared.editions.opaque.path}`, import.meta.url).href;
          const entry = rows.find(entry => new URL(entry.path, directory).href === priorOpaque)!;
          expectMappedEdition(entry, collared.editions.opaque, directory);
          expectMappedSource(entry, collared.editions.native, manifests[index].sources, directory);
        }
      }
    }
    for (const source of manifest.sources) {
      expectProductRaster(new URL(source.path, root), source);
    }
  });
});

describe('trouser type and exact colour', () => {
  it('keeps deep charcoal independent of black cargos in private ratings and saved preferences', () => {
    const black = { topId: 'white-tee', bottomId: 'black-cargos', tuck: 'untucked' as const };
    const charcoal = fashionOutfit(fashionDirections[1].variants[0], true, 'charcoal', 'deep-charcoal-cargos');
    const state = initialLife();
    rateOutfit(state, black, 1);
    rateOutfit(state, charcoal, 5);
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    expect(state.ratings[outfitKey(black)]).toBe(1);
    expect(state.ratings[outfitKey(charcoal)]).toBe(5);
    const preferences = { ...initialPreferences(), outfit: charcoal, saved: [black, charcoal].map(look => ({ ...look, id: outfitKey(look) })) };
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
  });
  it('keeps style families stable and varies colours only inside their construction type', () => {
    expect(trouserColours('cargo').map(g => g.id)).toEqual(['black-cargos', 'deep-charcoal-cargos', 'olive-cargos',
      ...wardrobe.filter(garment => garment.id === 'indigo-cargo-jeans').map(garment => garment.id)]);
    expect(trouserColours('jeans').map(g => g.id)).toEqual(['blue-jeans', 'light-grey-jeans', 'deep-black-straight-jeans', brownStraightJeansId]);
    expect(fashionDirections).toHaveLength(wardrobeCounts.styleFamilies);
    expect(fashionDirections.flatMap(style => style.variants)).toHaveLength(wardrobeCounts.styleVariants);
    const cargo = fashionDirections[0].variants[0], denim = fashionDirections[0].variants[1];
    expect(fashionOutfit(cargo, false, 'charcoal', 'olive-cargos').bottomId).toBe('olive-cargos');
    expect(fashionOutfit(denim, false, 'cloud-white', 'light-grey-jeans')).toMatchObject({
      bottomId: 'light-grey-jeans', shortSleeveColor: 'cloud-white', layered: true,
    });
    expect(() => fashionOutfit(cargo, false, 'charcoal', 'light-grey-jeans')).toThrow('cargo or denim type');
    expect(() => trouserKind('white-tee')).toThrow();
  });
  it('assesses new colours independently without inventing their images or recommendation eligibility', () => {
    for (const bottomId of ['olive-cargos', 'light-grey-jeans', 'deep-charcoal-cargos']) {
      const look = { topId: 'charcoal-half-sleeve', bottomId, tuck: 'untucked' as const };
      expect(validOutfit(look)).toBe(true);
      expect(outfitCombinations().some(item => outfitKey(item) === outfitKey(look))).toBe(true);
      expect(hasOutfitArtwork(look)).toBe(false);
      expect(describeOutfit(look)).toMatchObject({ status: 'held', score: 0 });
      expect(fashionReview(look).points).not.toEqual(fashionReview({ ...look, bottomId: 'black-cargos' }).points);
      expect(fashionReview(look).points).not.toEqual(fashionReview({ ...look, bottomId: 'blue-jeans' }).points);
      expect(scoreBadge(look)).toContain('data-score-basis="owned"');
      expect(matchCollection(ownedPieces(look))).toBeUndefined();
      expect(recommendations().some(item => item.bottomId === bottomId)).toBe(false);
      const request = combinationRequest(ownedPieces(look), 'https://example.com/Valet-de-chambre/', '2030-01-01T00:00:00Z', look);
      expect(request.selection.requestedHem).toBe('untucked');
      expect(request.selection.pieces[1].reference.repositoryPath).toBe(`public/editorial/garments/outlined/${bottomId}.webp`);
      expect(request.selection.pieces[1].reference.url).toBe(`https://example.com/Valet-de-chambre/editorial/garments/outlined/${bottomId}.webp?v=${editorialRevision(garmentImageName(bottomId))}`);
      expect(request.assessment).toEqual(fashionReview(look));
    }
    expect(hasOutfitArtwork(fashionOutfit(fashionDirections[0].variants[1], false, 'cloud-white'))).toBe(true);
    const candidates = todayPickCandidates(initialLife());
    expect(candidates.filter(look => !carpenterJeansIds.has(look.bottomId)
      && !['colored-shirts', 'mandarin', 'polo', 'traditional'].includes(outfitMode(look))
      && !outfitGarmentIds(look).some(id => graphicTeeIds.has(id))).every(hasOutfitArtwork)).toBe(true);
    const graphics = candidates.filter(look => outfitGarmentIds(look).some(id => graphicTeeIds.has(id)));
    expect(graphics.map(outfitKey).sort())
      .toEqual([...new Set(graphicTeeEntries.flatMap(({ garment, compositions, pendingRecommendations }) => [
        ...Object.keys(compositions), ...Object.keys(pendingRecommendations ?? {}),
        `${garment.id}--${brownStraightJeansId}`,
        ...graphicTeesContract.innerIdsAtReview.map(inner => `${inner}--${brownStraightJeansId}--owned-${garment.id}`),
      ]))].sort());
    for (const look of graphics) {
      expect(validOutfit(look)).toBe(true);
      expect(hasOutfitArtwork(look)).toBe(false);
      const recipe = boardForOutfit(look)!;
      expect(recipe.images).toBeNull();
      expectGraphicPreview(recipe);
    }
  });
  it('round-trips exact pending-colour ratings and tool records without copying reviewed assessments', () => {
    const look = { topId: 'lilac-tee', bottomId: 'light-grey-jeans', layered: true, shortSleeveColor: 'cloud-white' as const };
    const old = { ...look, bottomId: 'blue-jeans' }, state = initialLife();
    state.plans.push({ ...look, date: '2030-01-01', note: '' });
    rateOutfit(state, old, 2);
    rateOutfit(state, look, 4);
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    expect(state.ratings[outfitKey(old)]).toBe(2);
    const preferences = { ...initialPreferences(), outfit: look };
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    const handoff = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] });
    expect(handoff.outfitChoices.find(item => item.key === outfitKey(look))).toMatchObject({
      artworkAvailable: false, fashionAssessment: fashionReview(look), personalRating: 4,
    });
  });
});

describe('consolidated oversized half sleeves', () => {
  it('uses the same construction cards for every owned shirt colour without changing exact keys, art or hems', () => {
    const family = fashionDirections.find(style => style.id === 'oversized-half-sleeve')!;
    expect(family.variants).toHaveLength(3);
    const identities = new Set<string>();
    for (const shirt of halfSleeveColours()) for (const variant of family.variants) for (const untucked of [false, true]) {
      const look = fashionOutfit(variant, untucked, 'charcoal', variant.outfit.bottomId, shirt.id);
      expect(validOutfit(look)).toBe(true);
      expect(outfitKey(look)).toBe(`${shirt.id}--${variant.outfit.bottomId}${untucked ? '' : '--tucked'}`);
      expect(outfitImage(look)).toBe(`combinations/editorial/${shirt.id}--${variant.outfit.bottomId}--${untucked ? 'untucked' : 'tucked'}`);
      expect(hasOutfitArtwork(look)).toBe(!carpenterJeansIds.has(look.bottomId) && ['charcoal-half-sleeve', 'olive-half-sleeve', 'white-half-sleeve'].includes(shirt.id));
      identities.add(outfitKey(look));
    }
    expect(identities.size).toBe(wardrobeCounts.unrestrictedHalfSleeves * family.variants.length * 2);
    const cargo = family.variants[0];
    expect(fashionOutfit(cargo, true, 'charcoal', 'olive-cargos', 'white-half-sleeve')).toEqual({
      topId: 'white-half-sleeve', bottomId: 'olive-cargos',
    });
    expect(() => fashionOutfit(cargo, true, 'charcoal', 'black-cargos', 'reference-short-tee')).toThrow('sleeve type');
    expect(() => fashionOutfit(cargo, true, 'charcoal', 'black-cargos', 'white-tee')).toThrow('sleeve type');
    expect(() => fashionOutfit(fashionDirections[1].variants[0], true, 'charcoal', 'black-cargos', 'white-half-sleeve')).toThrow('sleeve type');
  });
});

describe('style-first clothing options', () => {
  it('keeps ribbed with regular full sleeves, preserves the Henley exception and resolves exact shirt, trouser colour and hem', () => {
    const full = fashionDirections.find(style => style.id === 'minimal')!;
    const henley = fashionDirections.find(style => style.id === 'texture')!;
    expect(fashionShirts(full).map(garment => garment.id)).toEqual(wardrobe.filter(garment => garment.model === 'long-sleeve' && garment.neckline !== 'henley').map(garment => garment.id));
    expect(fashionShirts(henley).map(garment => garment.id)).toEqual(['brown-waffle', 'black-henley', 'maroon-henley', 'green-henley', 'white-henley']);
    const keys = new Set<string>();
    for (const style of [full, henley]) for (const shirt of fashionShirts(style)) for (const variant of style.variants.filter(item => !standaloneCosplayFor(item.outfit.topId))) {
      for (const bottom of trouserColours(trouserKind(variant.outfit.bottomId))) for (const untucked of [false, true]) {
        const look = fashionOutfit(variant, untucked, 'charcoal', bottom.id, shirt.id);
        expect(validOutfit(look)).toBe(true);
        expect(outfitKey(look)).toBe(`${shirt.id}--${bottom.id}${untucked ? '--untucked' : ''}`);
        keys.add(outfitKey(look));
      }
    }
    expect(keys.size).toBe(wardrobeCounts.longSleeves * wardrobe.filter(garment =>
      garment.model === 'cargo' || garment.model === 'jeans').length * 2);
    expect(() => fashionOutfit(full.variants[0], true, 'charcoal', 'black-cargos', 'brown-waffle')).toThrow('neckline');
    const ribbed = fashionOutfit(full.variants[0], true, 'charcoal', 'black-cargos', 'grey-ribbed');
    expect(outfitImage(ribbed)).toBe('combinations/editorial/grey-ribbed--black-cargos--untucked');
    const state = initialLife();
    rateOutfit(state, ribbed, 2);
    expect(validateLife(JSON.parse(JSON.stringify(state)))?.ratings[outfitKey(ribbed)]).toBe(2);
    const layer = fashionDirections[0].variants[1];
    expect(fashionOutfit(layer, false, 'charcoal', 'blue-jeans', 'grey-ribbed').topId).toBe('grey-ribbed');
    expect(fashionOutfit(layer, false, 'light-olive', 'blue-jeans', 'grey-ribbed').topId).toBe('white-tee');
    expect(fashionOutfit(layer, false, 'cloud-white', 'blue-jeans', 'grey-ribbed').topId).toBe('lilac-tee');
  });
});

describe('preference handoff', () => {
  it('keeps exact shared-image identities, personal ratings, saves and wear favourites separate from authored scores', () => {
    const preferences = initialPreferences(), privateData = initialLife();
    const unknown = { topId: 'grey-ribbed', bottomId: 'black-cargos', layered: true };
    const charcoal = { ...unknown, shortSleeveColor: 'charcoal' as const };
    const added: [Outfit, number][] = [
      [{ topId: heatherGreyWaffleId, bottomId: 'black-cargos' }, 1],
      [{ topId: heatherGreyWaffleId, bottomId: 'black-cargos', tuck: 'tucked' }, 4],
      [{ ...unknown, shortSleeveColor: heatherGreyWaffleOuter }, 3],
    ];
    preferences.outfit = unknown;
    preferences.saved = [{ ...charcoal, id: outfitKey(charcoal) }];
    privateData.ratings = { [outfitKey(unknown)]: 1, [outfitKey(charcoal)]: 5 };
    for (const [outfit, rating] of added) rateOutfit(privateData, outfit, rating);
    privateData.diary = [{ ...unknown, id: 'wear-1', date: '2026-01-03', occasion: 'Fixture', note: 'Private fixture', verdict: 'again', favorite: true }];
    privateData.blocked = [outfitKey(unknown)];
    const session = { search: 'grey', tool: { brief: 'Unsubmitted fixture' } };
    const before = structuredClone({ preferences, privateData, session });
    const result = preferenceExport({ preferences, privateData, session, storageWarnings: ['Visit-only fixture'] });
    expect(result.preferences).toEqual(preferences);
    expect(result.privateTools).toEqual(privateData);
    expect(result.session).toEqual(session);
    expect(result.storageWarnings).toEqual(['Visit-only fixture']);
    expect(result.imageCoverage).toEqual(outfitImageCoverage());
    expect(result.imageCoverage.inventory).toMatchObject({
      garments: wardrobeCounts.garments, others: wardrobeCounts.others, athletic: wardrobeCounts.athletic, footwear: wardrobeCounts.footwear,
    });
    expect(result.inventory).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: 'checked-boxer-shorts', category: 'other', quantity: 10 }),
      expect.objectContaining({ id: 'black-adidas-ankle-socks', category: 'other', quantity: 3 }),
      expect.objectContaining({ id: 'black-arm-sleeves', category: 'athletic', quantity: 2 }),
      expect.objectContaining({ id: heatherGreyWaffleId, category: 'top', quantity: 2 }),
    ]));
    const a = result.outfitChoices.find(outfit => outfit.key === outfitKey(unknown))!;
    const b = result.outfitChoices.find(outfit => outfit.key === outfitKey(charcoal))!;
    expect(a).toMatchObject({ personalRating: 1, saved: false, blocked: true, favoriteWearEntryIds: ['wear-1'] });
    expect(b).toMatchObject({ personalRating: 5, saved: true, blocked: false, favoriteWearEntryIds: [] });
    expect(a.fashionAssessment).toEqual(fashionReview(unknown));
    expect(b.fashionAssessment).toEqual(fashionReview(charcoal));
    expect(a.recommendation.rank).toBe(describeOutfit(unknown).score);
    expect(result.outfitChoices).toHaveLength(outfitCombinations().length);
    for (const [outfit, rating] of added) {
      const key = outfitKey(outfit), garmentIds = outfitGarmentIds(outfit);
      const request = combinationRequest(garmentIds, 'https://example.test/Valet-de-chambre/', '2026-12-27', outfit);
      expect(result.outfitChoices.find(choice => choice.key === key)).toMatchObject({
        garmentIds, personalRating: rating, artworkAvailable: false, fashionAssessment: { edition: heatherGreyScoreVersion },
        template: { sourceSHA256: request.template!.sourceSHA256 },
      });
      const variant = result.imageCoverage.combinations.find(item => item.privateOutfitKeys.includes(key))!;
      const reference = request.selection.pieces.find(piece => piece.id === heatherGreyWaffleId)!.reference;
      expect(variant.board.pieces.find(piece => piece.garmentId === heatherGreyWaffleId)?.image)
        .toMatchObject({ repositoryPath: reference.repositoryPath, revision: reference.revision });
    }
    result.preferences.saved.length = 0;
    result.privateTools.ratings[outfitKey(unknown)] = 3;
    expect({ preferences, privateData, session }).toEqual(before);
  });
  it('omits photo bytes by default, includes them only on request, and retains private state and omission identities without mutation', () => {
    const privateData = initialLife();
    privateData.photos = { reference: 'data:image/jpeg;base64,AAAA' };
    privateData.referenceColors = ['#abcdef'];
    const input = { preferences: initialPreferences(), privateData, session: {}, storageWarnings: [] };
    const without = preferenceExport(input), withPhotos = preferenceExport(input, true);
    expect(without.privateTools.photos).toEqual({});
    expect(without.privacy.omittedPhotoKeys).toEqual(['reference']);
    expect(without.privateTools.referenceColors).toEqual(['#abcdef']);
    expect(withPhotos.privateTools.photos).toEqual(privateData.photos);
    expect(withPhotos.privacy.omittedPhotoKeys).toEqual([]);
    expect(privateData.photos.reference).toBe('data:image/jpeg;base64,AAAA');
    expect(() => preferenceExport({ ...input, privateData: { ...privateData, ratings: { wrong: 5 } } })).toThrow('invalid');
  });
});

describe('owned inventory and pairings', () => {
  it.each(['charcoal-half-sleeve', 'olive-half-sleeve'])('keeps %s standalone identities separate from historical short references', id => {
    const garment = wardrobe.find(g => g.id === id)!;
    expect(garment).toMatchObject({ category: 'top', family: id === 'charcoal-half-sleeve' ? 'charcoal' : 'olive', model: 'short-sleeve', texture: 'waffle', size: null });
    expect(garment.detail).toContain('Crossed V stitching');
    for (const bottomId of ['blue-jeans', 'black-cargos']) {
      const owned = { topId: garment.id, bottomId }, reference = { topId: shortSleeveReference.id, bottomId };
      expect(validOutfit(owned)).toBe(true);
      expect(outfitMode(owned)).toBe('short');
      expect(outfitKey(owned)).toBe(`${id}--${bottomId}`);
      expect(outfitImage(owned)).toBe(`combinations/editorial/${id}--${bottomId}--untucked`);
      expect(outfitUsesReference(owned)).toBe(false);
      expect(outfitUsesReference(reference)).toBe(true);
      expect(outfitKey(owned)).not.toBe(outfitKey(reference));
      expect(outfitCombinations().filter(o => o.topId === garment.id && o.bottomId === bottomId)).toEqual([
        owned, { ...owned, tuck: 'tucked' },
      ]);
      expect(describeOutfit(owned).status).not.toBe('unconfirmed');
      expect(describeOutfit(reference).status).toBe('unconfirmed');
      for (const unsupported of [{ layered: true }, { shortSleeveColor: 'charcoal' }, { tuck: 'half-tucked' }]) {
        expect(validOutfit({ ...owned, ...unsupported })).toBe(false);
      }
    }
    const allOwned = ownedCombinations();
    expect(allOwned.filter(outfitHasSweatpants)).toHaveLength(wardrobeCounts.sweatpantGroups);
    const owned = allOwned.filter(look => !outfitHasSweatpants(look));
    expect(owned.filter(look => !outfitGarmentIds(look).some(id => graphicTeeIds.has(id))))
      .toHaveLength((wardrobeCounts.tops - graphicTeeIds.size - wardrobeCounts.restrictedTops - wardrobeCounts.hoodies - wardrobeCounts.sweatshirts - wardrobeCounts.standaloneHoodies - wardrobeCounts.stitchedTops - wardrobeCounts.coloredShirts - wardrobeCounts.mandarinShirts - wardrobeCounts.poloShirts - wardrobeCounts.traditionalTops - wardrobeCounts.bracesSet) * wardrobeCounts.ordinaryBottoms
      + wardrobeCounts.hoodieLooks + wardrobeCounts.sweatshirtLooks + wardrobeCounts.carpenters * carpenterOuters().length + wardrobeCounts.coloredShirtGroups + wardrobeCounts.mandarinLooks + wardrobeCounts.poloGroups + wardrobeCounts.traditionalPairs + wardrobeCounts.bracesSet + standaloneCosplayLooks.reduce((sum, look) => sum + look.bottomIds.length, 0));
    expect(owned.filter(look => outfitGarmentIds(look).some(id => graphicTeeIds.has(id))).map(outfitKey).sort())
      .toEqual([...new Set(graphicTeeEntries.flatMap(({ garment, compositions, pendingRecommendations }) => [
        ...Object.keys(compositions), ...Object.keys(pendingRecommendations ?? {}), `${garment.id}--${brownStraightJeansId}`,
      ]))]
        .filter(key => key.split('--').length === 2).sort());
  });
  it('preserves the original owned-short free hem and adds a real, independent tucked composition for each bottom', () => {
    const looks = ['black-cargos', 'blue-jeans'].flatMap(bottomId => {
      const base = { topId: 'charcoal-half-sleeve', bottomId };
      const tucked = { ...base, tuck: 'tucked' as const };
      const explicitFree = { ...base, tuck: 'untucked' as const };
      expect([base, tucked, explicitFree].every(validOutfit)).toBe(true);
      expect([base, tucked, explicitFree].map(outfitTuck)).toEqual(['untucked', 'tucked', 'untucked']);
      expect(outfitKey(explicitFree)).toBe(outfitKey(base));
      expect(outfitImage(explicitFree)).toBe(outfitImage(base));
      expect(fashionReview(explicitFree)).toEqual(fashionReview(base));
      expect(outfitKey(tucked)).toBe(`${outfitKey(base)}--tucked`);
      expect(outfitImage(tucked)).toBe(`combinations/editorial/charcoal-half-sleeve--${bottomId}--tucked`);
      expect(fashionReview(base).note).toContain('untucked hem');
      expect(fashionReview(tucked).note).toContain('waistband');
      expect(fashionReview(tucked).scope).toContain('half sleeve tucked');
      expect(describeOutfit(tucked)).toMatchObject({ status: 'held', score: 0 });
      const image = (look: typeof base) => readFileSync(new URL(`../public/editorial/${outfitImage(look)}.webp`, import.meta.url));
      expect(image(tucked).equals(image(base))).toBe(false);
      return [base, tucked];
    });
    expect(new Set(looks.map(outfitKey)).size).toBe(4);
    const preferences = { ...initialPreferences(), outfit: looks[1], saved: looks.map(look => ({ ...look, id: outfitKey(look) })) };
    const state = initialLife();
    looks.forEach((look, i) => rateOutfit(state, look, i + 1));
    state.boards = [{ ...looks[1], id: 'tucked-short', name: 'Tucked short', positions: [50, 25, 50, 75] }];
    state.plans = [{ ...looks[3], date: '2030-01-01', note: '' }];
    state.diary = [{ ...looks[1], id: 'tucked-wear', date: '2020-01-01', occasion: '', note: '', verdict: 'again', favorite: true }];
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    const exported = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] });
    looks.forEach((look, i) => expect(exported.outfitChoices.find(o => o.key === outfitKey(look))).toMatchObject({
      saved: true, personalRating: i + 1, outfit: look, fashionAssessment: { reference: false },
    }));
    expect(outfitTuck({ topId: 'white-tee', bottomId: 'black-cargos' })).toBe('tucked');
    expect(outfitTuck({ topId: 'white-tee', bottomId: 'black-cargos', tuck: 'untucked' })).toBe('untucked');
    expect(outfitTuck({ topId: shortSleeveReference.id, bottomId: 'black-cargos' })).toBeNull();
    expect(outfitTuck({ topId: 'white-tee', bottomId: 'black-cargos', layered: true })).toBeNull();
    expect(outfitTuck({ topId: 'olive-ribbed', bottomId: 'black-cargos' })).toBeNull();
    expect(validOutfit({ topId: 'white-tee', bottomId: 'black-cargos', tuck: 'tucked' })).toBe(false);
    expect(validOutfit({ topId: shortSleeveReference.id, bottomId: 'black-cargos', tuck: 'tucked' })).toBe(false);
  });
  it('keeps owned room photographs and historical reference saves, private ratings and handoff records independent', () => {
    const owned = { topId: 'charcoal-half-sleeve', bottomId: 'blue-jeans' };
    const reference = { topId: shortSleeveReference.id, bottomId: owned.bottomId, layered: false };
    const oldColoured = { topId: shortSleeveReference.id, bottomId: owned.bottomId, shortSleeveColor: 'charcoal' as const };
    const looks = [owned, reference, oldColoured];
    expect(new Set(looks.map(outfitImage)).size).toBe(2);
    expect(outfitImage(reference)).toBe('combinations/short/charcoal--blue-jeans');
    expect(outfitImage(oldColoured)).toBe(outfitImage(reference));
    expect(new Set(looks.map(outfitKey)).size).toBe(3);
    const preferences = { ...initialPreferences(), outfit: owned, saved: looks.map(look => ({ ...look, id: outfitKey(look) })) };
    const state = initialLife();
    looks.forEach((look, i) => rateOutfit(state, look, i + 1));
    state.boards = [{ ...owned, id: 'half-board', name: 'Owned half sleeve', positions: [50, 25, 50, 75] }];
    state.plans = [{ ...owned, date: '2030-01-01', note: '' }];
    state.diary = [{ ...owned, id: 'half-wear', date: '2020-01-01', occasion: '', note: '', verdict: 'again', favorite: true }];
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    const exported = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] });
    looks.forEach((look, i) => expect(exported.outfitChoices.find(o => o.key === outfitKey(look))).toMatchObject({
      saved: true, personalRating: i + 1, fashionAssessment: { reference: i !== 0 },
    }));
    expect(exported.outfitChoices.find(o => o.key === outfitKey(owned))!.favoriteWearEntryIds).toEqual(['half-wear']);
    expect(exported.outfitChoices.find(o => o.key === outfitKey(reference))!.favoriteWearEntryIds).toEqual([]);
  });
  it('keeps untucked composition, image, scores and private identities distinct through persistence and export', () => {
    const tucked = { topId: 'brown-waffle', bottomId: 'blue-jeans' };
    const untucked = { ...tucked, tuck: 'untucked' as const };
    expect(validOutfit(untucked)).toBe(true);
    expect(outfitKey(tucked)).toBe('brown-waffle--blue-jeans');
    expect(outfitKey(untucked)).toBe('brown-waffle--blue-jeans--untucked');
    expect(outfitImage(untucked)).toBe('combinations/editorial/brown-waffle--blue-jeans--untucked');
    expect(fashionReview(untucked).note).toContain('hem worn out');
    expect(fashionReview(tucked).note).not.toContain('hem worn out');
    for (const invalid of [{ ...untucked, layered: true }, { ...untucked, shortSleeveColor: 'white' },
      { ...untucked, topId: shortSleeveReference.id }, { ...untucked, tuck: 'tucked' }, { ...untucked, topId: 'olive-ribbed' }]) {
      expect(validOutfit(invalid)).toBe(false);
    }
    const preferences = { ...initialPreferences(), outfit: untucked,
      saved: [tucked, untucked].map(look => ({ ...look, id: outfitKey(look) })) };
    const state = initialLife();
    rateOutfit(state, tucked, 1); rateOutfit(state, untucked, 5);
    state.boards = [{ ...untucked, id: 'untucked', name: 'Fixture', positions: [50, 25, 50, 75] }];
    state.plans = [{ ...untucked, date: '2030-01-01', note: '' }];
    state.diary = [{ ...untucked, id: 'wear', date: '2020-01-01', occasion: '', note: '', verdict: 'again', favorite: true }];
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    const exported = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] });
    expect(exported.outfitChoices.find(o => o.key === outfitKey(untucked))).toMatchObject({
      outfit: untucked, saved: true, personalRating: 5, favoriteWearEntryIds: ['wear'],
    });
    expect(exported.outfitChoices.find(o => o.key === outfitKey(tucked))).toMatchObject({ personalRating: 1 });
  });
  it('withdraws inferred green ownership without destroying historical keys or personal records', () => {
    const old = { topId: 'olive-ribbed', bottomId: 'black-cargos' };
    expect(wardrobe.some(g => g.id === old.topId)).toBe(false);
    expect(recommendations().some(o => o.topId === old.topId)).toBe(false);
    expect(fashionDirections.flatMap(d => d.variants).some(v => v.outfit.topId === old.topId)).toBe(false);
    expect(validOutfit(old)).toBe(true);
    expect(describeOutfit(old)).toMatchObject({ status: 'unconfirmed', score: 0 });
    expect(fashionReview(old)).toMatchObject({ reference: true, basis: 'Historical reference / ownership withdrawn' });
    const preferences = { ...initialPreferences(), outfit: old, saved: [{ ...old, id: outfitKey(old) }] };
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) })).toEqual(preferences);
    const state = initialLife();
    state.laundry = ['olive-ribbed'];
    rateOutfit(state, old, 4);
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
  });
  it('retains the original five L tops without inventing sizes or extra styling inventory', () => {
    expect(wardrobe).toHaveLength(wardrobeCounts.garments);
    expect(wardrobe.filter((g) => g.category === 'top')).toHaveLength(wardrobeCounts.tops);
    expect(wardrobe.filter((g) => g.model === 'long-sleeve')).toHaveLength(wardrobeCounts.longSleeves);
    expect(wardrobe.filter((g) => g.model === 'short-sleeve')).toHaveLength(wardrobeCounts.halfSleeves);
    expect(wardrobe.filter(g => g.size === 'L').map(g => g.id)).toEqual(['charcoal-tee', 'white-tee', 'sand-tee', 'lilac-tee', 'red-tee']);
    expect(getGarment('black-henley').size).toBeNull();
    expect(wardrobe.filter((g) => g.model === 'short-sleeve').every((g) => g.size === null)).toBe(true);
    expect(wardrobe.filter((g) => g.texture).every((g) => g.size === null)).toBe(true);
    expect(wardrobe.filter((g) => g.category === 'bottom')).toHaveLength(wardrobeCounts.bottoms);
    expect(wardrobe.filter((g) => g.category === 'bottom').every((g) => g.size === null)).toBe(true);
  });
  it('recommends only reviewed pairs with an explicit colour principle and focal point', () => {
    const looks = recommendations();
    expect(looks).toHaveLength(10);
    expect(new Set(looks.map(outfitKey)).size).toBe(10);
    expect(looks.every(validOutfit)).toBe(true);
    expect(looks.every(l => l.status === 'recommended' && l.principle && l.focalPoint)).toBe(true);
    expect(looks[0].topId).toBe('red-tee');
    expect(describeOutfit({ topId: 'sand-tee', bottomId: 'black-cargos' }).reason).toContain('Black grounds');
  });
  it('withholds rejected, manual and unpictured directions from the curated edit without invalidating history', () => {
    const looks = recommendations().map(outfitKey);
    for (const outfit of ownedCombinations()) {
      const review = describeOutfit(outfit);
      expect(looks.includes(outfitKey(outfit))).toBe(review.status === 'recommended' && hasOutfitArtwork(outfit));
    }
    expect(recommendations('all', { category: 'top', id: 'charcoal-tee' })).toEqual([]);
    const rejected = { topId: 'charcoal-tee', bottomId: 'blue-jeans', layered: true };
    expect(validOutfit(rejected)).toBe(true);
    expect(describeOutfit(rejected)).toMatchObject({ status: 'held', score: 0 });
    expect(describeOutfit({ ...rejected, shortSleeveColor: 'white' })).toMatchObject({ status: 'unconfirmed', score: 0 });
    expect(describeOutfit({ ...rejected, layered: false }).status).toBe('held');
    const variants = fashionDirections.flatMap(direction => direction.variants);
    expect(variants.filter(v => outfitMode(v.outfit) === 'long' && getGarment(v.outfit.bottomId).model !== 'pleated-jogger'
      && getGarment(v.outfit.topId).model !== 'shacket')
      .every(v => describeOutfit(v.outfit).status === 'recommended')).toBe(true);
    for (const variant of variants.filter(v => getGarment(v.outfit.bottomId).model === 'pleated-jogger')) {
      if (getGarment(variant.outfit.topId).model === 'mandarin-shirt') {
        const recommendation = onboardedEntries.find(entry => entry.garment.id === variant.outfit.topId)!
          .compositions[outfitKey(variant.outfit)].recommendation;
        expect(describeOutfit(variant.outfit)).toMatchObject({ status: recommendation.status, score: recommendation.score });
      } else {
        expect(describeOutfit(variant.outfit).status).toBe('held');
      }
    }
    expect(fashionDirections[0].variants.every(v => outfitMode(v.outfit) === 'layered'
      && (['pleated-jogger', 'carpenter-jeans'].includes(getGarment(v.outfit.bottomId).model)
        ? v.outfit.shortSleeveColor === 'charcoal' : !v.outfit.shortSleeveColor))).toBe(true);
  });
  it('groups trouser swaps in one style family while preserving both exact outfit identities', () => {
    for (const [topId, mode] of [['white-tee', 'layered'], ['white-tee', 'long'], ['brown-waffle', 'long'], ['charcoal-half-sleeve', 'short']]) {
      const families = fashionDirections.filter(direction => !['psuedo-pleats', 'carpenter-jeans', graphicTeesContract.styleId].includes(direction.id) && direction.variants.some(variant =>
        !variant.outfit.outerId && fashionShirts(direction).some(shirt => shirt.id === topId) && outfitMode(variant.outfit) === mode));
      expect(families).toHaveLength(1);
      const outfits = families[0].variants.map(variant => variant.outfit);
      expect(new Set(outfits.map(outfit => outfit.bottomId))).toEqual(new Set(['black-cargos', 'blue-jeans',
        ...(mode === 'layered' ? ['grey-pleated-joggers', 'olive-green-carpenter-jeans'] : mode === 'short' ? ['reddish-brown-carpenter-jeans'] : [])]));
      expect(new Set(outfits.map(outfitKey)).size).toBe(outfits.length);
      expect(outfits.every(validOutfit)).toBe(true);
    }
    expect(fashionDirections.map(d => d.name)).toEqual(['Skater fashion', 'Full-sleeve casual', 'Henley casual', 'Oversized Half Sleeve',
      ...(wardrobe.some(garment => garment.model === 'shacket') ? ['Autumn shacket'] : []),
      ...(wardrobe.some(garment => garment.id === 'olive-black-checked-shacket') ? ['Olive / black checked shacket, open'] : []),
      ...(wardrobeCounts.hoodies ? ['Hoodie Fever'] : []), ...(wardrobeCounts.sweatshirts ? ['Sweatshirts'] : []),
      ...(wardrobeCounts.coloredShirts ? ['Business Casual'] : []), ...(wardrobeCounts.mandarinShirts ? [mandarinStyle.name] : []),
      'Psuedo Pleats', 'Carpenter jeans', 'Cosplay',
      ...(wardrobe.some(garment => garment.id === blueIvoryCheckId) ? ['Blue / ivory checked shacket'] : []),
      poloStyleName,
      traditionalStyleName,
      graphicTeesContract.name]);
    expect(fashionDirections.at(-1)?.id).toBe(graphicTeesContract.styleId);
    const graphics = fashionDirections.find(direction => direction.id === graphicTeesContract.styleId)!;
    expect(graphics.variants.map(variant => variant.id)).toEqual(['graphic-standalone', 'graphic-denim',
      'graphic-jogger', 'graphic-pintuck', 'graphic-carpenter', 'graphic-layered']);
    expect(fashionShirts(graphics).map(garment => garment.id)).toEqual(graphicTeeProducts.map(garment => garment.id));
    expect(fashionDirections.filter(direction => direction.familyId).map(direction => [direction.id, direction.familyId]))
      .toEqual([
        ...(wardrobe.some(garment => garment.id === 'olive-black-checked-shacket')
          ? [['olive-check-open', 'autumn-shacket']] : []),
        ...(wardrobe.some(garment => garment.id === blueIvoryCheckId)
          ? [['blue-ivory-checked-shirt', 'autumn-shacket']] : []),
      ]);
    expect(fashionShirts(fashionDirections[1]).some(shirt => shirt.id === 'grey-ribbed')).toBe(true);
    expect(fashionShirts(fashionDirections[2]).some(shirt => shirt.id === 'brown-waffle')).toBe(true);
  });
  it('uses one gallery card per composition without merging tucked and untucked identities', () => {
    const variants = fashionDirections.flatMap(style => style.variants);
    expect(variants).toHaveLength(wardrobeCounts.styleVariants);
    const identities = new Set<string>();
    for (const variant of variants) {
      const tucked = fashionOutfit(variant, false), untucked = fashionOutfit(variant, true);
      expect(validOutfit(tucked) && validOutfit(untucked)).toBe(true);
      if (outfitGarmentIds(variant.outfit).some(id => graphicTeeIds.has(id))) {
        expect(untucked).toEqual(tucked);
        expect(outfitGarmentIds(tucked).some(id => graphicTeeIds.has(id))).toBe(true);
        expect(outfitLabel(tucked)).toContain('untucked');
        expect(validOutfit({ ...tucked, tuck: 'tucked' })).toBe(false);
        expect(variant.outfit.tuck).toBe(variant.outfit.layered ? undefined : 'untucked');
      } else {
        expect(variant.outfit.tuck).toBeUndefined();
        if (variant.id === 'spider-man' || variant.id === spiderManStitched.id) {
          expect([tucked, untucked].map(outfitTuck)).toEqual(['tucked', 'untucked']);
          expect(outfitKey(tucked)).toBe(`${outfitKey(untucked)}--tucked`);
        }
        else if (isCosplayOutfit(variant.outfit) || ['olive-check-closed', 'business-casual-braces'].includes(variant.id) || ['layered', 'hoodie', 'sweatshirt', 'mandarin', 'shacket-shirt', 'traditional'].includes(outfitMode(variant.outfit))) expect(untucked).toEqual(tucked);
        else if (outfitMode(variant.outfit) === 'short') {
          expect(untucked).toEqual(variant.outfit);
          expect(outfitKey(tucked)).toBe(`${outfitKey(variant.outfit)}--tucked`);
          expect([tucked, untucked].map(outfitTuck)).toEqual(['tucked', 'untucked']);
          expect(outfitImage(untucked)).not.toBe(outfitImage(tucked));
        }
        else {
          expect(outfitKey(untucked)).toBe(`${outfitKey(tucked)}--untucked`);
          expect(outfitImage(untucked)).not.toBe(outfitImage(tucked));
        }
      }
      identities.add(outfitKey(tucked)); identities.add(outfitKey(untucked));
    }
    expect(identities.size).toBe(wardrobeCounts.styleIdentities);
  });
  it('respects top locks and mood filters including an empty intersection', () => {
    expect(recommendations('all', { category: 'top', id: 'red-tee' })).toHaveLength(2);
    expect(recommendations('minimal', { category: 'top', id: 'red-tee' })).toEqual([]);
    expect(recommendations('statement').every((g) => g.mood === 'statement')).toBe(true);
    expect(recommendations('minimal', { category: 'top', id: 'grey-ribbed' }).map(g => g.bottomId)).toEqual(['black-cargos']);
  });
  it('randomizes reviewed bases and held owned layers without repeating the preceding outfit', () => {
    const all = Array.from({ length: 20 }, (_, i) => randomRecommendation(undefined, () => (i + .5) / 20));
    expect(new Set(all.map(outfitKey)).size).toBe(20);
    expect(all.filter(look => outfitMode(look) === 'long')).toHaveLength(10);
    expect(all.filter(look => outfitMode(look) === 'layered')).toHaveLength(10);
    for (const look of all) {
      expect(validOutfit(look)).toBe(true);
      expect(look.shortSleeveColor).toBeUndefined();
      expect(describeOutfit({ topId: look.topId, bottomId: look.bottomId }).status).toBe('recommended');
      expect(look.status).toBe(look.layered ? 'held' : 'recommended');
      for (const draw of [0, .5, .99999]) expect(outfitKey(randomRecommendation(look, () => draw))).not.toBe(outfitKey(look));
    }
  });
  it('rejects unknown garments and category-swapped combinations', () => {
    expect(validOutfit({ topId: 'blue-jeans', bottomId: 'white-tee' })).toBe(false);
    expect(validOutfit({ topId: 'white-tee', bottomId: 'missing' })).toBe(false);
    expect(() => describeOutfit({ topId: 'missing', bottomId: 'blue-jeans' })).toThrow();
  });
  it('distinguishes single tops and independent outer colours without expanding owned recommendations', () => {
    const single = { topId: 'grey-ribbed', bottomId: 'black-cargos' };
    const layered = { ...single, shortSleeveColor: 'white' as const };
    const short = { ...layered, topId: shortSleeveReference.id };
    expect([single, layered, short].map(outfitMode)).toEqual(['long', 'layered', 'short']);
    expect(new Set([single, layered, short, { ...layered, shortSleeveColor: 'red' as const }].map(outfitKey)).size).toBe(4);
    expect(describeOutfit(layered).reason).toContain('Two explicitly selected tops');
    expect(describeOutfit(short).reason).toContain('bare forearms');
    expect(validOutfit({ ...single, shortSleeveColor: 'unowned-blue' })).toBe(false);
    expect(recommendations().every(look => outfitMode(look) === 'long')).toBe(true);
    expect(wardrobe).toHaveLength(wardrobeCounts.garments);
  });
  it('maps historical charcoal layer aliases to the confirmed outer without merging their private keys', () => {
    const single = { topId: 'grey-ribbed', bottomId: 'black-cargos' };
    const reference = { ...single, layered: true as const };
    const legacy = { ...single, shortSleeveColor: 'charcoal' as const };
    expect(outfitMode(reference)).toBe('layered');
    expect(validOutfit(reference)).toBe(true);
    expect(new Set([single, reference, legacy].map(outfitKey)).size).toBe(3);
    expect(outfitImage(reference)).toBe(outfitImage(legacy));
    expect(describeOutfit(reference).reason).toContain('three owned pieces');
    expect(outfitOuter(reference)?.id).toBe('charcoal-half-sleeve');
    expect(outfitGarmentIds(reference)).toEqual(['grey-ribbed', 'charcoal-half-sleeve', 'black-cargos']);
    expect(outfitUsesReference(reference)).toBe(false);
    expect(validOutfit({ ...reference, topId: shortSleeveReference.id })).toBe(false);
    const state = { ...initialPreferences(), outfit: reference, saved: [reference, legacy].map(look => ({ ...look, id: outfitKey(look) })) };
    expect(loadPreferences({ getItem: () => JSON.stringify(state) })).toEqual(state);
  });
  it.each(['white', 'sand', 'lilac', 'red', 'brown', 'olive', 'grey'] as const)('retains the historical %s outer as reference art, not owned inventory', shortSleeveColor => {
    const outfit = { topId: 'white-tee', bottomId: 'black-cargos', shortSleeveColor };
    expect(validOutfit(outfit)).toBe(true);
    expect(outfitUsesReference(outfit)).toBe(true);
    expect(outfitOuter(outfit)).toBeUndefined();
    expect(outfitGarmentIds(outfit)).toEqual(['white-tee', 'reference-short-tee', 'black-cargos']);
    expect(outfitKey(outfit)).toBe(`white-tee--black-cargos--${shortSleeveColor}`);
    expect(outfitImage(outfit)).toBe(`combinations/layered/white-tee--black-cargos--${shortSleeveColor}`);
    expect(fashionReview(outfit).reference).toBe(true);
  });
  it('keeps new colour-unknown short-only saves distinct from both historical charcoal forms', () => {
    const single = { topId: shortSleeveReference.id, bottomId: 'black-cargos', layered: false };
    const oldImplicit = { topId: single.topId, bottomId: single.bottomId };
    const oldColoured = { ...oldImplicit, shortSleeveColor: 'charcoal' as const };
    expect(validOutfit(single)).toBe(true);
    expect(outfitMode(single)).toBe('short');
    expect(outfitKey(single)).not.toBe(outfitKey(oldImplicit));
    expect(outfitKey(single)).not.toBe(outfitKey(oldColoured));
    expect(outfitImage(single)).toBe(outfitImage(oldColoured));
    const state = { ...initialPreferences(), outfit: single,
      saved: [single, oldColoured].map(look => ({ ...look, id: outfitKey(look) })) };
    expect(loadPreferences({ getItem: () => JSON.stringify(state) })).toEqual(state);
    expect(validOutfit({ topId: 'grey-ribbed', bottomId: single.bottomId, layered: false, shortSleeveColor: 'white' })).toBe(false);
  });
  it('retains historical receipts and binds current paired editions without falsifying old hashes', () => {
    const directory = new URL('../public/editorial/combinations/', import.meta.url);
    const manifest = JSON.parse(readFileSync(new URL('manifest.json', directory), 'utf8')) as {
      outputs: { path: string; sha256: string }[];
    };
    const rooms = JSON.parse(readFileSync(new URL('sources/editorial-scenes.json', directory), 'utf8')) as {
      outputs: { path: string; sha256: string }[];
      batches: Record<string, { path: string; sha256: string }>;
    };
    const covers = JSON.parse(readFileSync(new URL('sources/editorial-covers.json', directory), 'utf8')) as {
      casting: { path: string; sha256: string };
      framing: { path: string; sha256: string };
      batches: Record<string, { cast: string; sources: Record<string, { path: string; sha256: string; size: number[] }>;
        outputs: { path: string; sha256: string; edition: string; title: string; cell: number;
          crop: number[]; contentBox: number[] }[] }>;
    };
    const framing = JSON.parse(readFileSync(new URL(covers.framing.path, directory), 'utf8')) as {
      batches: Record<string, Record<string, { sha256: string; size: number[]; boxes: number[][] }>>;
    };
    const revisions = JSON.parse(readFileSync(new URL('../src/editorial-image-revisions.json', import.meta.url), 'utf8')) as Record<string, string>;
    const presentation = JSON.parse(readFileSync(new URL('sources/editorial-presentations.json', directory), 'utf8')) as {
      outputs: { path: string; sha256: string; edition: string; previousSHA256: string }[];
    };
    const overrides = new Map(presentation.outputs.map(output => [output.path, output]));
    const delivered = (output: { path: string; sha256: string }) => overrides.get(output.path) ?? output;
    const editions = Object.values(covers.batches).flatMap(batch => batch.outputs);
    const replacements = new Map(editions.filter(output => output.edition === 'clean')
      .map(output => [output.path, { ...output, sha256: delivered(output).sha256 }]));
    for (const override of overrides.values()) {
      const historical = editions.find(output => output.path === override.path);
      expect(historical).toBeDefined();
      expect(override.previousSHA256).toBe(historical!.sha256);
    }
    const current = new Map(rooms.outputs.map(output => [output.path, output]));
    replacements.forEach((output, path) => current.set(path, output));
    const combinations = outfitCombinations();
    expect(new Set(combinations.map(outfitKey)).size).toBe(wardrobeCounts.privateKeys);
    expect(manifest.outputs).toHaveLength(178);
    expect(rooms.outputs).toHaveLength(52);
    expect(Object.keys(rooms.batches)).toHaveLength(13);
    const paths = (reference: boolean) => [...new Set(combinations.filter(o => hasOutfitArtwork(o) && outfitUsesReference(o) === reference)
      .map(o => `${outfitImage(o).replace('combinations/', '')}.webp`))].sort();
    expect([...current.keys()].sort()).toEqual(paths(false));
    expect(current.size).toBe(57);
    expect(editions).toHaveLength(114);
    expect(Object.keys(covers.batches)).toHaveLength(15);
    expect(new Set(Object.values(covers.batches).map(batch => batch.cast))).toEqual(new Set(['single-top', 'henley', 'skater', 'half-sleeve']));
    for (const path of paths(true)) expect(manifest.outputs.some(output => output.path === path)).toBe(true);
    for (const output of [covers.casting, covers.framing, ...manifest.outputs, ...current.values(), ...editions,
      ...Object.values(rooms.batches), ...Object.values(covers.batches).flatMap(batch => Object.values(batch.sources))]) {
      expect(createHash('sha256').update(readFileSync(new URL(output.path, directory))).digest('hex')).toBe(delivered(output).sha256);
    }
    for (const [name, batch] of Object.entries(covers.batches)) {
      for (const output of batch.outputs) {
        const layout = framing.batches[name][output.edition];
        expect(layout.sha256).toBe(batch.sources[output.edition].sha256);
        expect(layout.size).toEqual(batch.sources[output.edition].size);
        expect(output.crop).toEqual(layout.boxes[output.cell]);
        const [left, top, right, bottom] = output.crop;
        const [x, y, endX, endY] = output.contentBox;
        expect((endX - x) / (endY - y)).toBeCloseTo((right - left) / (bottom - top), 2);
        expect(revisions[`combinations/${output.path.slice(0, -5)}`]).toBe(delivered(output).sha256.slice(0, 12));
      }
    }
    for (const name of ['charcoal-tee', 'lilac-tee']) {
      for (const layout of Object.values(framing.batches[name])) {
        expect(layout.boxes[0][3]).toBeLessThan(718);
        expect(layout.boxes[2][1]).toBeGreaterThan(719);
      }
    }
    for (const look of combinations) {
      const clean = `${outfitImage(look).replace('combinations/', '')}.webp`;
      const published = replacements.get(clean);
      if (!published) expect(outfitCoverImage(look)).toBe(outfitImage(look));
      else {
        expect(outfitCoverImage(look)).toBe(outfitImage(look).replace('/editorial/', '/covers/'));
        expect(outfitEditorialTitle(look)).toBe(published.title);
        const cover = editions.find(output => output.path === clean.replace('editorial/', 'covers/'))!;
        expect(cover.title).toBe(published.title);
        expect(cover.sha256).not.toBe(published.sha256);
      }
    }
  });
  it('retains the historical rollback pairs byte-exactly beneath the separately corrected active covers', () => {
    const root = new URL('../', import.meta.url);
    const directory = new URL('public/editorial/combinations/', root);
    type Photo = { path: string; sha256: string };
    const presentation = JSON.parse(readFileSync(new URL('sources/editorial-presentations.json', directory), 'utf8')) as {
      edition: string;
      requestedBrand: string;
      historicalLettering: string;
      brandCorrection: { status: string };
      source: { revision: string; receipt: string; receiptSHA256: string };
      guard: Photo;
      outputs: (Photo & { edition: string; pairedPhoto: Photo; restoredFrom: Photo & { revision: string } })[];
    };
    const historical = JSON.parse(readFileSync(new URL(presentation.source.receipt, directory), 'utf8')) as {
      batches: Record<string, { outputs: (Photo & { edition: string })[] }>;
    };
    const originals = new Map(Object.values(historical.batches).flatMap(batch => batch.outputs).map(row => [row.path, row]));
    const digest = (path: string) => createHash('sha256').update(readFileSync(new URL(path, directory))).digest('hex');
    expect(digest(presentation.source.receipt)).toBe(presentation.source.receiptSHA256);
    expect(createHash('sha256').update(readFileSync(new URL(presentation.guard.path, root))).digest('hex'))
      .toBe(presentation.guard.sha256);
    expect(presentation.edition).toBe('byte-exact-historical-full-bleed-rollback');
    expect(presentation.requestedBrand).toBe('VALET de CHAMBRE');
    expect(presentation.historicalLettering).toContain('CHAMBERE');
    expect(presentation.brandCorrection.status).toBe('blocked');
    expect(presentation.outputs.map(output => output.path).sort()).toEqual([...originals.keys()].sort());
    const covers = presentation.outputs.filter(output => output.edition === 'cover');
    const expected = [...new Set(outfitCombinations().filter(look => hasOutfitArtwork(look) && !outfitUsesReference(look))
      .map(look => `${outfitCoverImage(look).replace('combinations/', '')}.webp`))].sort();
    expect(covers.map(output => output.path).sort()).toEqual(expected);
    const revisions = JSON.parse(readFileSync(new URL('src/editorial-image-revisions.json', root), 'utf8')) as Record<string, string>;
    for (const output of presentation.outputs) {
      expect(output.sha256).toBe(originals.get(output.path)!.sha256);
      expect(digest(output.path)).toBe(output.sha256);
      expect(output.restoredFrom.sha256).toBe(output.sha256);
      expect(output.restoredFrom.revision).toBe(presentation.source.revision);
      const counterpart = output.edition === 'cover' ? output.path.replace('covers/', 'editorial/')
        : output.path.replace('editorial/', 'covers/');
      expect(output.pairedPhoto.path).toBe(counterpart);
      expect(output.pairedPhoto.sha256).toBe(originals.get(counterpart)!.sha256);
      expect(digest(counterpart)).toBe(output.pairedPhoto.sha256);
      expect(revisions[`combinations/${output.path.slice(0, -5)}`]).toBe(output.sha256.slice(0, 12));
    }
  });
  it('keeps newer editions held together and partitions3 anchors plus54 originals without claiming global uniqueness', () => {
    const root = new URL('../public/editorial/combinations/', import.meta.url);
    type Photo = { path: string; sha256: string };
    const review = JSON.parse(readFileSync(new URL('sources/editorial-pose-review.json', root), 'utf8')) as {
      catalogueWideRuleSatisfied: boolean; reviewedReplacements: Photo[]; lockedAnchors: Photo[];
      retainedOriginals: Photo[]; unresolvedOriginals: string[];
      heldQualifiedPhotos: { intendedPath: string; active: boolean; heldCleanSHA256: string;
        heldCoverSHA256: string; activeHistoricalCleanSHA256: string }[];
    };
    const old = JSON.parse(readFileSync(new URL('sources/editorial-covers.json', root), 'utf8')) as {
      batches: Record<string, { outputs: (Photo & { edition: string })[] }>;
    };
    const clean = new Map(Object.values(old.batches).flatMap(batch => batch.outputs)
      .filter(output => output.edition === 'clean').map(output => [output.path, output]));
    expect(review.reviewedReplacements).toEqual([]);
    expect(review.catalogueWideRuleSatisfied).toBe(false);
    expect(review.retainedOriginals).toHaveLength(54);
    expect(review.heldQualifiedPhotos).toHaveLength(22);
    expect(review.unresolvedOriginals).toHaveLength(32);
    const partition = [...review.retainedOriginals.map(output => output.path), ...review.lockedAnchors.map(output => output.path)];
    expect(new Set(partition).size).toBe(partition.length);
    expect(partition.sort()).toEqual([...clean.keys()].sort());
    const replacementPartition = [...review.heldQualifiedPhotos.map(output => output.intendedPath), ...review.unresolvedOriginals];
    expect(new Set(replacementPartition).size).toBe(replacementPartition.length);
    expect(replacementPartition.sort()).toEqual(review.retainedOriginals.map(output => output.path).sort());
    const digest = (path: string) => createHash('sha256').update(readFileSync(new URL(path, root))).digest('hex');
    for (const output of review.retainedOriginals) {
      expect(output.sha256).toBe(clean.get(output.path)!.sha256);
      expect(digest(output.path)).toBe(output.sha256);
    }
    for (const output of review.heldQualifiedPhotos) {
      expect(output.active).toBe(false);
      expect(output.heldCleanSHA256).toMatch(/^[a-f0-9]{64}$/);
      expect(output.heldCoverSHA256).toMatch(/^[a-f0-9]{64}$/);
      expect(digest(output.intendedPath)).toBe(output.activeHistoricalCleanSHA256);
      expect(digest(output.intendedPath)).not.toBe(output.heldCleanSHA256);
      expect(digest(output.intendedPath.replace('editorial/', 'covers/'))).not.toBe(output.heldCoverSHA256);
    }
    expect(review.lockedAnchors.map(output => output.path).sort()).toEqual([
      'editorial/lilac-tee--black-cargos--tucked.webp',
      'editorial/lilac-tee--blue-jeans--cloud-white.webp',
      'editorial/sand-tee--black-cargos--charcoal.webp',
    ]);
    for (const output of review.lockedAnchors) {
      expect(output.sha256).toBe(clean.get(output.path)!.sha256);
      expect(digest(output.path)).toBe(output.sha256);
    }
    for (const path of review.unresolvedOriginals) expect(digest(path)).toBe(clean.get(path)!.sha256);
  });
  describe('historical artwork command', () => {
    const root = new URL('../', import.meta.url);
    const directory = new URL('public/editorial/combinations/', root);
    const presentation = JSON.parse(readFileSync(new URL('sources/editorial-presentations.json', directory), 'utf8')) as {
      outputs: { path: string; sha256: string }[];
    };
    const snapshot = () => presentation.outputs.map(output => createHash('sha256')
      .update(readFileSync(new URL(output.path, directory))).digest('hex'));
    const python = process.platform === 'win32' ? 'python' : 'python3';
    const args = [fileURLToPath(new URL('scripts/render-editorial-brand.py', root)), '--root', fileURLToPath(root)];
    it('blocks accidental matte re-export without changing bytes', () => {
      const before = snapshot();
      const blocked = spawnSync(python, args, { encoding: 'utf8' });
      expect(blocked.status).toBe(2);
      expect(blocked.stderr).toContain('Matte re-export disabled');
      expect(snapshot()).toEqual(before);
    });
    it('verifies the historical rollback without changing bytes', () => {
      const before = snapshot();
      const verified = spawnSync(python, [...args, '--verify'], { encoding: 'utf8' });
      expect(verified.status).toBe(0);
      expect(verified.stdout).toContain('CHAMBRE correction remains blocked');
      expect(snapshot()).toEqual(before);
    });
  });
  it('adds only the owned white waffle and exact lilac/denim layer, leaving historical white reference keys alone', () => {
    const layer = { topId: 'lilac-tee', bottomId: 'blue-jeans', layered: true, shortSleeveColor: 'cloud-white' as const };
    expect(validOutfit(layer)).toBe(true);
    expect(outfitGarmentIds(layer)).toEqual(['lilac-tee', 'white-half-sleeve', 'blue-jeans']);
    expect(outfitOuter(layer)?.texture).toBe('waffle');
    expect(outfitUsesReference(layer)).toBe(false);
    for (const change of [{ topId: 'white-tee' }, { bottomId: 'black-cargos' }, { layered: false }]) {
      expect(validOutfit({ ...layer, ...change })).toBe(false);
    }
    const historical = { ...layer, shortSleeveColor: 'white' as const };
    expect(outfitUsesReference(historical)).toBe(true);
    expect(outfitKey(historical)).not.toBe(outfitKey(layer));
    expect(outfitImage(historical)).not.toBe(outfitImage(layer));
    expect(fashionOutfit(fashionDirections[0].variants[1], false, 'cloud-white')).toEqual(layer);
    expect(fashionOutfit(fashionDirections[0].variants[0], false, 'cloud-white')).toEqual(fashionDirections[0].variants[0].outfit);
    const state = initialLife();
    rateOutfit(state, historical, 1); rateOutfit(state, layer, 5);
    expect(validateLife(JSON.parse(JSON.stringify(state)))).toEqual(state);
    for (const id of ['charcoal-half-sleeve', 'olive-half-sleeve', 'white-half-sleeve', 'sand-half-sleeve']) {
      expect(getGarment(id).texture).toBe('waffle');
    }
    const white = wardrobe.find(item => item.id === 'white-half-sleeve')!;
    expect(white.size).toBeNull();
    expect(outfitCombinations().filter(look => look.topId === white.id)).toHaveLength(
      2 * (wardrobeCounts.ordinaryBottoms + wardrobeCounts.carpenters) + wardrobeCounts.sweatpantLooksWith(white.id),
    );
  });
});

describe('Copilot-authored fashion reviews', () => {
  it('maps only the white-inner light-olive layer to the owned olive half sleeve, retaining darker references', () => {
    for (const variant of fashionDirections[0].variants) {
      const olive = fashionOutfit(variant, false, 'light-olive');
      expect(validOutfit(olive)).toBe(true);
      expect(outfitUsesReference(olive)).toBe(false);
      expect(outfitKey(olive)).not.toBe(outfitKey(variant.outfit));
      expect(outfitImage(olive)).toContain('--light-olive');
      expect(outfitLabel(olive)).toContain('Olive oversized half sleeve');
      expect(outfitGarmentIds(olive)).toEqual(['white-tee', 'olive-half-sleeve', olive.bottomId]);
      expect(outfitOuter(olive)?.id).toBe('olive-half-sleeve');
      expect(fashionReview(olive)).toMatchObject({ reference: false });
      expect(fashionReview(olive).note).toMatch(/olive/i);
      expect(validOutfit({ ...olive, topId: 'grey-ribbed' })).toBe(carpenterJeansIds.has(olive.bottomId));
      expect(validOutfit({ ...olive, layered: false })).toBe(false);
    }
    const historic = { topId: 'white-tee', bottomId: 'black-cargos', shortSleeveColor: 'olive' as const };
    expect(outfitUsesReference(historic)).toBe(true);
    expect(outfitOuter(historic)).toBeUndefined();
    expect(outfitImage(historic)).toBe('combinations/layered/white-tee--black-cargos--olive');
    expect(outfitGarmentIds(historic)).toEqual(['white-tee', 'reference-short-tee', 'black-cargos']);
    expect(wardrobe.some(g => g.id === 'light-olive' || g.id === 'olive-ribbed')).toBe(false);
  });
  const scoredCatalogue = outfitCombinations();
  const historicTrouserLooks = scoredCatalogue.filter(look => reviewedTrouser(look.bottomId));
  const actionPending = new Set(onboardedEntries.flatMap(entry => Object.keys(entry.pendingRecommendations ?? {})));
  const scoredBatches = Array.from({ length: Math.ceil(scoredCatalogue.length / 2000) }, (_, index) => ({
    batch: index + 1, looks: scoredCatalogue.slice(index * 2000, (index + 1) * 2000),
  }));
  it('keeps the complete supported and historical-assessment catalogue counts', () => {
    expect(scoredCatalogue).toHaveLength(wardrobeCounts.privateKeys);
    expect(historicTrouserLooks).toHaveLength(wardrobeCounts.legacyTrouserKeys);
    expect(new Set(historicTrouserLooks.map(outfitImage)).size).toBe(wardrobeCounts.legacyTrouserImages);
  });
  it.each(scoredBatches)('covers every supported identity with a bounded assessment or exact deferral (batch $batch)', ({ looks }) => {
    for (const look of looks) {
      const key = outfitKey(look);
      const currentTee = heatherGreyWaffleIn(look) || blackAcidWashAssessments.has(key);
      const deferred = outfitHasSweatpants(look)
        ? !onboardedEntries.some(entry => Object.hasOwn(entry.compositions, key))
        : (look.bottomId === brownStraightJeansId && !currentTee && !outfitGarmentIds(look).some(id => graphicTeeReferenceOnlyIds.has(id)))
          || actionPending.has(key)
          || (!currentTee && (Boolean(solidOversizedTeeIn(look)) || look.outerId === oliveRibbedShacketId))
          || Boolean(poloProductFor(look.topId)) || isTraditionalTop(look.topId);
      const review = deferred ? fashionReviewIfAvailable(look) : fashionReview(look);
      if (deferred) {
        expect(fashionReviewIfAvailable(look, false)).toBeNull();
        expect(describeOutfit(look)).toMatchObject({ status: 'held', score: 0 });
        if (!review) {
          expect(scoreBadge(look)).toContain('Editorial assessment pending');
          continue;
        }
        expect(review.edition).toBe(fashionAutomationRubric);
      }
      if (!review) throw new Error('Missing expected fashion review.');
      expect(review.points).toHaveLength(5);
      review.points.forEach((value, part) => {
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(scoreRubric[part].maximum);
      });

      expect(review.total).toBe(review.points.reduce((sum, value) => sum + value, 0));
      expect(review.note.length).toBeGreaterThan(deferred ? 50 : 80);
      expect(review.reference).toBe(outfitUsesReference(look));
      expect(scoreBadge(look)).toContain(`${review.total}<small>/100`);
    }
  });
  it('scores confirmed charcoal aliases as owned without replacing historical keys, points or recommendation ranks', () => {
    const base = { topId: 'white-tee', bottomId: 'black-cargos' };
    const unknown = { ...base, layered: true }, old = { ...base, shortSleeveColor: 'charcoal' as const };
    expect(fashionReview(base)).toMatchObject({ total: 86, reference: false });
    expect(fashionReview(unknown)).toMatchObject({ total: 91, reference: false });
    expect(fashionReview(unknown)).toEqual(fashionReview(old));
    expect(outfitKey(unknown)).not.toBe(outfitKey(old));
    expect(scoreBreakdown(outfitImage(unknown))).toContain('Owned pairing / cut reassessment pending');
    expect(scoreBreakdown(outfitImage(unknown))).not.toContain('not confirmed inventory');
    expect(describeOutfit(unknown)).toMatchObject({ score: 0, status: 'held' });
    const reference = { ...base, shortSleeveColor: 'white' as const };
    expect(scoreBreakdown(outfitKey(reference))).toContain('does not convert this historical reference selection into inventory');
    expect(scoreBreakdown(outfitKey(reference))).toContain('base separately scores 86/100');
    expect(recommendations()).toHaveLength(10);
    expect(recommendations()[0]).toMatchObject({ topId: 'red-tee', score: 12 });
    const casualBrown = fashionReview({ topId: 'brown-waffle', bottomId: 'blue-jeans' });
    expect(casualBrown.band).toBe('Conditional pairing');
    expect(casualBrown.note).toContain('not evidence that brown/blue cannot work elsewhere');
  });
  it('opens the exact owned or reference assessment rather than the first shared-picture match', () => {
    const owned = { topId: 'charcoal-half-sleeve', bottomId: 'black-cargos' };
    const reference = { topId: shortSleeveReference.id, bottomId: owned.bottomId, layered: false };
    expect(fashionReview(owned)).toMatchObject({ reference: false, basis: 'Owned pairing / denim reassessment pending' });
    expect(fashionReview(owned).points).not.toEqual(fashionReview(reference).points);
    expect(scoreBadge(owned, true)).toContain(`data-fashion-score="${outfitKey(owned)}"`);
    expect(scoreBreakdown(outfitKey(owned))).toContain('Owned pairing / denim reassessment pending');
    expect(scoreBreakdown(owned)).toContain('V collar seam');
    expect(scoreBreakdown(outfitKey(reference))).toContain('Provisional / pictured reference');
    expect(scoreBreakdown(outfitImage(owned))).toContain('Owned pairing / denim reassessment pending');
    expect(scoreBreakdown(outfitImage(reference))).toContain('Provisional / pictured reference');
  });
  it('assesses outer changes and low-definition layers independently and refuses unsupported inputs', () => {
    const base = { topId: 'white-tee', bottomId: 'black-cargos' };
    const graphic = fashionReview({ ...base, shortSleeveColor: 'charcoal' });
    const sameColour = fashionReview({ ...base, shortSleeveColor: 'white' });
    expect(graphic.total).toBeGreaterThan(sameColour.total);
    expect(sameColour.total).toBeLessThan(fashionReview(base).total);
    expect(fashionReview({ topId: shortSleeveReference.id, bottomId: base.bottomId, layered: false }).reference).toBe(true);
    expect(() => fashionReview({ ...base, topId: 'missing' })).toThrow('valid wardrobe');
    expect(() => scoreBreakdown('combinations/long/missing')).toThrow('No reviewed fashion score');
  });
});

describe('owned Yuji Itadori hoodie', () => {
  it('yuji-itadori-hoodie onboarding joins exactly three authorized standalone outfits without leaking into Hoodie Fever', () => {
    const looks = outfitCombinations().filter(look => look.topId === yuji.garmentId);
    expect(looks).toEqual(yuji.bottomIds.map(bottomId => ({ topId: yuji.garmentId, bottomId })));
    expect(getGarment(yuji.garmentId)).toMatchObject({ category: 'top', model: 'hoodie', neckline: 'hooded', size: null });
    const family = fashionDirections.find(style => style.id === 'cosplay')!;
    const variant = family.variants.find(variant => variant.id === yuji.id)!;
    expect(fashionShirts(fashionDirections.find(style => style.id === 'hoodie-fever')!).some(g => g.id === yuji.garmentId)).toBe(false);
    for (const bottom of wardrobe.filter(g => g.category === 'bottom')) {
      expect(validOutfit({ topId: yuji.garmentId, bottomId: bottom.id })).toBe(yuji.bottomIds.includes(bottom.id));
    }
    for (const look of looks) {
      expect(outfitTuck(look)).toBe('untucked');
      expect(outfitKey({ ...look, tuck: 'untucked' })).toBe(outfitKey(look));
      for (const extra of [{ tuck: 'tucked' }, { outerId: 'navy-corduroy-shacket' }, { layered: true }, { shortSleeveColor: 'charcoal' }]) {
        expect(validOutfit({ ...look, ...extra })).toBe(false);
      }
      expect(fashionOutfit(variant, false, 'charcoal', look.bottomId)).toEqual(look);
      expect(outfitGarmentIds(look)).toEqual([yuji.garmentId, look.bottomId]);
      expect(hasOutfitArtwork(look)).toBe(false);
      expect(fashionReview(look)).toMatchObject({ edition: 'valet-fashion-v35-yuji-itadori', reference: false, basis: 'Owned pairing / AI editorial' });
      expect(fashionReview(look).scope).not.toContain('without layers, denim or straight cargos');
      expect(fashionReview(look).points).toHaveLength(5);
      const board = outfitCatalogue().find(group => group.key === `${yuji.garmentId}--${look.bottomId}`)!;
      expect(board.variants).toHaveLength(1);
      expect(board.variants[0]).toMatchObject({ cosplayId: yuji.id, garmentIds: outfitGarmentIds(look), hem: 'untucked', privateOutfitKeys: [outfitKey(look)] });
      const base = photoTemplateFor(board.variants[0]);
      expect(base.fixedPhotograph).not.toBe(true);
      expect(Object.keys(base.masks)).toEqual(['bottom']);
      expect(base.limits).toContain('every unmasked pixel remain unchanged');
      expect(matchCollection(outfitGarmentIds(look), look)).toEqual(look);
    }
  });
  it('yuji-itadori-hoodie onboarding preserves exact private ratings, photo overrides and both export identities', () => {
    const life = initialLife();
    life.photos[yuji.garmentId] = 'data:image/jpeg;base64,AAAA';
    const old = { topId: 'naruto-jacket', bottomId: 'black-cargos' };
    rateOutfit(life, old, 2);
    yuji.bottomIds.forEach((bottomId, index) => rateOutfit(life, { topId: yuji.garmentId, bottomId }, index + 3));
    expect(validateLife(JSON.parse(JSON.stringify(life)))).toEqual(life);
    const preferences = { ...initialPreferences(), outfit: { topId: yuji.garmentId, bottomId: yuji.defaultBottomId } };
    const handoff = preferenceExport({ preferences, privateData: life, session: {}, storageWarnings: [] });
    expect(handoff.privateTools.ratings[outfitKey(old)]).toBe(2);
    const choices = handoff.outfitChoices.filter(choice => choice.outfit.topId === yuji.garmentId);
    expect(choices.map(choice => choice.outfit.bottomId)).toEqual(yuji.bottomIds);
    for (const choice of choices) {
      expect(choice.template).toMatchObject({ kind: 'masked-photographic-colour-preview', fixedPhotograph: false, masks: { bottom: 'editorial/cosplay-templates/yuji-itadori-bottom-mask.png' } });
      const request = combinationRequest(choice.garmentIds, 'https://example.com/Valet-de-chambre/', '2026-12-23T00:00:00Z', choice.outfit);
      expect(request.selection).toMatchObject({ garmentIds: choice.garmentIds, matchedOutfitKey: choice.key, requestedHem: 'untucked', layerOrder: [yuji.garmentId] });
      expect(request.assessment!.edition).toBe('valet-fashion-v35-yuji-itadori');
      expect(request.selection.pieces[0].reference.url).toContain(editorialRevision(garmentImageName(yuji.garmentId))!);
    }
  });
});

describe('browser-owned persistence', () => {
  it('keeps Perlin texture locally coherent and seamless across its repeat boundary', () => {
    const noise = createPerlinNoise(() => .5);
    for (const [x, y] of [[.23, .79], [3.42, 2.61], [7.999, -1.32]]) {
      expect(noise(x + 8, y)).toBeCloseTo(noise(x, y), 10);
      expect(noise(x, y + 8)).toBeCloseTo(noise(x, y), 10);
      expect(Math.abs(noise(x + .001, y) - noise(x, y))).toBeLessThan(.01);
    }
    expect(noise(.23, .79)).not.toBe(noise(3.42, 2.61));
    expect(Math.abs(noise(7.999, .79) - noise(.001, .79))).toBeLessThan(.01);
  });
  it('round-trips optional Perlin strength and exports it without migrating legacy preferences', () => {
    const legacy = initialPreferences();
    expect(loadPreferences({ getItem: () => JSON.stringify(legacy) })).not.toHaveProperty('perlinStrength');
    for (const perlinStrength of [0, 35, 100]) {
      const state = { ...legacy, perlinStrength };
      let raw = '';
      savePreferences({ setItem: (_key, value) => { raw = value; } }, state);
      expect(loadPreferences({ getItem: () => raw })).toEqual(state);
      expect(preferenceExport({ preferences: state, privateData: initialLife(), session: {}, storageWarnings: [] })
        .preferences.perlinStrength).toBe(perlinStrength);
    }
    for (const perlinStrength of [-1, 101, null, '35', true]) {
      expect(() => loadPreferences({ getItem: () => JSON.stringify({ ...legacy, perlinStrength }) })).toThrow('unsupported');
    }
  });
  it('round-trips backing transparency independently, exports it and rejects malformed values', () => {
    const legacy = initialPreferences();
    expect(loadPreferences({ getItem: () => JSON.stringify(legacy) })).not.toHaveProperty('garmentTransparency');
    for (const garmentTransparency of [0, 100, 200]) {
      const state = { ...legacy, garmentTransparency, garmentTransparencyScale: 200 as const, perlinStrength: 35, surfaceStrength: 200 };
      let raw = '';
      savePreferences({ setItem: (_key, value) => { raw = value; } }, state);
      expect(loadPreferences({ getItem: () => raw })).toEqual(state);
      expect(preferenceExport({ preferences: state, privateData: initialLife(), session: {}, storageWarnings: [] })
        .preferences.garmentTransparency).toBe(garmentTransparency);
    }
    for (const garmentTransparency of [-1, 201, 0.5, null, '50', true]) {
      expect(() => loadPreferences({ getItem: () => JSON.stringify({ ...legacy, garmentTransparency, garmentTransparencyScale: 200 }) })).toThrow('unsupported');
    }
  });
  it('migrates the old backing scale once without changing visual alpha or other preferences', () => {
    for (const oldValue of [0, 25, 50, 100]) {
      const old = { ...initialPreferences(), garmentTransparency: oldValue, surfaceStrength: 175, perlinStrength: 19 };
      const migrated = loadPreferences({ getItem: () => JSON.stringify(old) });
      expect(migrated).toEqual({ ...old, garmentTransparency: oldValue * 2, garmentTransparencyScale: 200 });
      expect(1 - migrated.garmentTransparency! / 200).toBe(1 - oldValue / 100);
      let raw = '';
      savePreferences({ setItem: (_key, value) => { raw = value; } }, migrated);
      expect(loadPreferences({ getItem: () => raw })).toEqual(migrated);
      expect(preferenceExport({ preferences: migrated, privateData: initialLife(), session: {}, storageWarnings: [] })
        .preferences).toEqual(migrated);
    }
    for (const state of [{ garmentTransparency: 101 }, { garmentTransparency: 50, garmentTransparencyScale: 100 }]) {
      expect(() => loadPreferences({ getItem: () => JSON.stringify({ ...initialPreferences(), ...state }) })).toThrow('unsupported');
    }
    let raw = '';
    savePreferences({ setItem: (_key, value) => { raw = value; } }, { ...initialPreferences(), garmentTransparency: 100 });
    expect(loadPreferences({ getItem: () => raw }).garmentTransparency).toBe(100);
  });
  it('round-trips optional surface strength endpoints without migrating old preferences or losing private outfit keys', () => {
    const legacy = initialPreferences();
    expect(loadPreferences({ getItem: () => JSON.stringify(legacy) })).toEqual(legacy);
    expect(loadPreferences({ getItem: () => JSON.stringify(legacy) })).not.toHaveProperty('surfaceStrength');
    for (const surfaceStrength of [0, 100, 200]) {
      const state = { ...legacy, surfaceStrength };
      let raw = '';
      savePreferences({ setItem: (_key, value) => { raw = value; } }, state);
      expect(loadPreferences({ getItem: () => raw })).toEqual(state);
      expect(preferenceExport({ preferences: state, privateData: initialLife(), session: {}, storageWarnings: [] })
        .preferences.surfaceStrength).toBe(surfaceStrength);
    }
    for (const surfaceStrength of [-1, 201, null, '100', true]) {
      expect(() => loadPreferences({ getItem: () => JSON.stringify({ ...legacy, surfaceStrength }) })).toThrow('unsupported');
    }
  });
  it('round-trips an outfit, theme, and saved look', () => {
    let raw: string | null = null;
    const storage = { getItem: () => raw, setItem: (_key: string, value: string) => { raw = value; } };
    const state = initialPreferences();
    state.theme = 'dark';
    state.saved.push({ ...state.outfit, id: outfitKey(state.outfit) });
    savePreferences(storage, state);
    expect(loadPreferences(storage)).toEqual(state);
  });
  it('surfaces corruption, unknown inventory and storage failures instead of claiming persistence', () => {
    expect(() => loadPreferences({ getItem: () => '{oops' })).toThrow();
    expect(() => loadPreferences({ getItem: () => JSON.stringify({ ...initialPreferences(), saved: [{ topId: 'no', bottomId: 'blue-jeans', id: 'x' }] }) })).toThrow();
    expect(() => loadPreferences({ getItem: () => JSON.stringify({ ...initialPreferences(), saved: [{ ...initialPreferences().outfit, id: '"><img src=x>' }] }) })).toThrow();
    expect(() => savePreferences({ setItem: () => { throw new Error('full'); } }, initialPreferences())).toThrow('full');
  });
  it('keeps legacy single-top saves and distinct new colour/mode identities across reload', () => {
    const legacy = { topId: 'sand-tee', bottomId: 'black-cargos' };
    const looks = [legacy, { ...legacy, shortSleeveColor: 'white' as const },
      { ...legacy, shortSleeveColor: 'red' as const },
      { topId: shortSleeveReference.id, bottomId: legacy.bottomId, shortSleeveColor: 'red' as const }];
    const state = { ...initialPreferences(), outfit: looks[3], saved: looks.map(look => ({ ...look, id: outfitKey(look) })) };
    expect(loadPreferences({ getItem: () => JSON.stringify(state) })).toEqual(state);
    expect(() => loadPreferences({ getItem: () => JSON.stringify({ ...state,
      saved: [{ ...looks[1], id: outfitKey(legacy) }] }) })).toThrow('unsupported');
  });
});
