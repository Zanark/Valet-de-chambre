import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import products from '../public/editorial/garments/solid-oversized-v1/manifest.json' with { type: 'json' };
import { combinationRequest } from '../src/collection-builder';
import { editorialPath, editorialRevision } from '../src/editorial-assets';
import { fashionReviewIfAvailable, scoreRubric } from '../src/fashion-score';
import { garmentImageName } from '../src/garment-art';
import { initialLife, rateOutfit, validateLife } from '../src/life';
import { boardForOutfit } from '../src/outfit-boards';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { photographicPreviewPending, photoTemplateFor } from '../src/outfit-template';
import { preferenceExport } from '../src/preferences-export';
import { publishedSpending, spendingWithPublishedDefaults } from '../src/published-spending';
import { initialPreferences } from '../src/storage';
import { getGarment, outfitCombinations, outfitEditorialTitle, outfitGarmentIds, outfitHasSweatpants, outfitKey, outfitTuck, recommendations, validOutfit, wardrobe, type Outfit } from '../src/wardrobe';
import { blackAcidWashTeeId } from '../src/solid-oversized-tees';
import { blackAcidWashAssessments, blackAcidWashReviewEdition } from '../src/black-acid-wash-assessments';
import acidWashProducts from '../public/editorial/garments/black-acid-wash-v1/provenance.json' with { type: 'json' };

const midBlue = 'mid-blue-solid-oversized-tee';
const skyBlue = 'sky-blue-solid-oversized-tee';
const teeIds = [
  'blush-beige-solid-oversized-tee', skyBlue, 'light-grey-solid-oversized-tee', 'olive-solid-oversized-tee',
  'brown-ringer-oversized-tee', 'navy-ringer-oversized-tee', 'anthracite-grey-solid-oversized-tee',
  'sand-solid-oversized-tee', midBlue, 'algae-green-solid-oversized-tee',
  'warm-brown-solid-oversized-tee', 'black-solid-oversized-tee',
  'warm-off-white-grey-solid-oversized-tee', 'russet-solid-oversized-tee',
  'purple-solid-oversized-tee', 'indian-red-solid-oversized-tee',
];
const isBatchTee = (id: string | undefined) => id !== undefined && teeIds.includes(id);
const teeTokens = new Set(teeIds.map(id => `owned-${id}`));
const ordinaryBottoms = [
  'blue-jeans', 'light-grey-jeans', 'deep-black-straight-jeans', 'brown-straight-fit-jeans',
  'black-cargos', 'deep-charcoal-cargos', 'olive-cargos', 'indigo-cargo-jeans',
  'beige-pleated-joggers', 'black-pleated-joggers', 'navy-blue-pleated-joggers',
  'olive-green-pleated-joggers', 'brown-pleated-joggers', 'grey-pleated-joggers',
];
const carpenterBottoms = [
  'reddish-brown-carpenter-jeans', 'olive-green-carpenter-jeans', 'blue-grey-carpenter-jeans', 'deep-black-carpenter-jeans',
];
const crewInners = [
  'charcoal-tee', 'white-tee', 'sand-tee', 'lilac-tee', 'red-tee', 'grey-ribbed',
  'light-blue-long-sleeve', 'camel-ribbed', 'charcoal-ribbed', 'olive-green-ribbed', 'baby-pink-long-sleeve', 'navy-blue-long-sleeve',
];
const henleyInners = ['brown-waffle', 'black-henley', 'maroon-henley', 'green-henley', 'white-henley'];
const shackets = [
  'navy-corduroy-shacket', 'black-corduroy-shacket', 'blue-denim-shacket', 'red-grey-checked-shacket', 'grey-red-checked-shirt',
  'olive-ribbed-shacket',
];
const excludedShackets = ['blue-ivory-checked-shacket', 'olive-black-checked-shacket'];

const identity = (ids: string[], hem: ReturnType<typeof outfitTuck>, key: string) => `${ids.join('--')}--${hem ?? 'layered'}: ${key}`;
const expectedFor = (tee: string) => [
  ...[...ordinaryBottoms, ...carpenterBottoms].flatMap(bottom => [
    identity([tee, bottom], 'untucked', `${tee}--${bottom}`),
    identity([tee, bottom], 'tucked', `${tee}--${bottom}--tucked`),
  ]),
  ...ordinaryBottoms.flatMap(bottom => [...crewInners, ...henleyInners].map(inner =>
    identity([inner, tee, bottom], null, `${inner}--${bottom}--owned-${tee}`))),
  ...carpenterBottoms.flatMap(bottom => crewInners.map(inner =>
    identity([inner, tee, bottom], null, `${inner}--${bottom}--owned-${tee}`))),
  ...shackets.flatMap(outer => ordinaryBottoms.map(bottom =>
    identity([tee, outer, bottom], null, `${tee}--${bottom}--outer-${outer}`))),
];
const expected = teeIds.flatMap(expectedFor);

const looks = outfitCombinations().filter(look => !outfitHasSweatpants(look)
  && (isBatchTee(look.topId) || isBatchTee(look.outerId) || teeTokens.has(look.shortSleeveColor ?? '')));
const recipes = outfitCatalogue().flatMap(group => group.variants).filter(recipe => recipe.garmentIds.some(isBatchTee)
  && !recipe.garmentIds.some(piece => getGarment(piece).model === 'sweatpants'));
const productBase = 'editorial/garments/solid-oversized-v1';
const hash = (path: string) => createHash('sha256').update(readFileSync(new URL(`../public/${path}`, import.meta.url))).digest('hex');

function expectExactIdentities(actual: string[], label: string) {
  const wanted = new Set(expected), seen = new Set(actual);
  expect({
    missing: expected.filter(key => !seen.has(key)).slice(0, 5),
    unexpected: actual.filter(key => !wanted.has(key)).slice(0, 5),
    duplicates: actual.length - seen.size,
  }, label).toEqual({ missing: [], unexpected: [], duplicates: 0 });
}

describe('solid oversized tees', () => {
  it('enumerates the exact 36 standalone, 286 Skater and 84 open-shacket looks per tee', () => {
    expect(expected).toHaveLength(406 * teeIds.length);
    expectExactIdentities(looks.map(look => identity(outfitGarmentIds(look), outfitTuck(look), outfitKey(look))), 'selectable looks');
    expect(recipes).toHaveLength(expected.length);
    expectExactIdentities(recipes.flatMap(recipe => recipe.privateOutfitKeys.map(key =>
      `${recipe.key}: ${key}`)), 'ordered board variants and private keys');

    const invalid = teeIds.flatMap(topId => [
      ...excludedShackets.map(outerId => ({ topId, outerId, bottomId: 'black-cargos' })),
      ...carpenterBottoms.flatMap(bottomId => henleyInners.map(inner => ({
        topId: inner, bottomId, layered: true as const, shortSleeveColor: `owned-${topId}`,
      }))),
      { topId, bottomId: 'black-cargo-joggers' },
      { topId, outerId: 'navy-corduroy-shacket', bottomId: 'black-cargos', tuck: 'untucked' },
      { topId, outerId: 'navy-corduroy-shacket', bottomId: 'deep-black-carpenter-jeans' },
    ]);
    expect(invalid.filter(validOutfit)).toEqual([]);
  });

  describe('black acid wash oversized tee', () => {
    const tee = blackAcidWashTeeId;
    const isExact = (look: Outfit) => !outfitHasSweatpants(look)
      && (look.topId === tee || look.shortSleeveColor === `owned-${tee}`);

    it('joins all exact owned choices and their independent notes without borrowing an editorial or a legacy score', () => {
      const looks = outfitCombinations().filter(isExact);
      const groups = outfitCatalogue().filter(group => group.variants.some(variant => variant.garmentIds.includes(tee)
        && !variant.garmentIds.some(piece => getGarment(piece).model === 'sweatpants')));
      const variants = groups.flatMap(group => group.variants);
      expect(looks.map(look => identity(outfitGarmentIds(look), outfitTuck(look), outfitKey(look))).sort()).toEqual(expectedFor(tee).sort());
      expect(variants.flatMap(variant => variant.privateOutfitKeys.map(key => `${variant.key}: ${key}`)).sort()).toEqual(expectedFor(tee).sort());
      expect(groups).toHaveLength(388);
      expect([...blackAcidWashAssessments.keys()].sort()).toEqual(looks.map(outfitKey).sort());
      expect(new Set(looks.map(outfitEditorialTitle)).size).toBe(looks.length);
      const notes = new Set<string>();
      for (const variant of variants) {
        expect(variant.supportedByApp && !variant.images && !photographicPreviewPending(variant)).toBe(true);
        const base = photoTemplateFor(variant);
        const teeMask = variant.garmentIds[0] === tee ? base.masks.top : base.masks.outer;
        expect(Boolean(teeMask && base.masks.bottom && !base.fixedPhotograph && !base.contrastTrim), variant.key).toBe(true);
        expect(base.limits).toContain('does not reproduce the mottled acid-wash finish');
      }
      for (const look of looks) {
        const review = fashionReviewIfAvailable(look, false)!;
        expect(review, outfitKey(look)).toMatchObject({ edition: blackAcidWashReviewEdition, reference: false });
        expect(review.points.every((points, i) => Number.isInteger(points) && points >= 0 && points <= scoreRubric[i].maximum)).toBe(true);
        expect(review.points.reduce((sum, points) => sum + points, 0)).toBe(review.total);
        notes.add(review.note);
      }
      expect(notes.size).toBe(looks.length);
      expect(recommendations('all', { category: 'top', id: tee })).toEqual([]);
      expect([
        { topId: tee, bottomId: 'black-cargo-joggers' },
        { topId: tee, bottomId: 'black-cargos', outerId: 'blue-ivory-checked-shacket' },
        { topId: tee, bottomId: 'black-cargos', outerId: 'olive-black-checked-shacket' },
        { topId: tee, bottomId: 'deep-black-carpenter-jeans', outerId: 'navy-corduroy-shacket' },
        { topId: 'black-henley', bottomId: 'deep-black-carpenter-jeans', layered: true, shortSleeveColor: `owned-${tee}` },
        { topId: tee, bottomId: 'black-cargos', layered: true },
      ].filter(validOutfit)).toEqual([]);
    });

    it('retains exact hem and layer ratings and exports the reviewed reference in both data formats', () => {
      const bottomId = 'black-cargos';
      const outfit = { topId: tee, bottomId };
      const tucked = { ...outfit, tuck: 'tucked' } as const;
      const layered = { ...outfit, outerId: 'olive-ribbed-shacket' };
      const ids = outfitGarmentIds(layered);
      const { opaque, transparent, outlined } = acidWashProducts.editions;
      for (const [asset, edition] of [[`garments/${tee}`, opaque],
        [`garments/transparent/${tee}`, transparent], [garmentImageName(tee), outlined]] as const) {
        expect(editorialPath(asset)).toBe(edition.path);
        expect(editorialRevision(asset)).toBe(edition.sha256.slice(0, 12));
        expect(hash(edition.path)).toBe(edition.sha256);
      }
      const state = initialLife();
      const fixture = [[outfit, 1], [tucked, 4], [layered, 2], [{ ...outfit, topId: 'black-solid-oversized-tee' }, 5]] as const;
      for (const [look, rating] of fixture) rateOutfit(state, look, rating);
      const restored = validateLife(JSON.parse(JSON.stringify(state)));
      expect(restored.ratings).toEqual(Object.fromEntries(fixture.map(([look, rating]) => [outfitKey(look), rating])));

      const request = combinationRequest(ids, 'https://example.com/Valet-de-chambre/', undefined, layered);
      expect(request.selection).toMatchObject({
        garmentIds: ids, layerOrder: ids.slice(0, 2), matchedOutfitKey: outfitKey(layered), outerId: layered.outerId,
      });
      expect(request.selection.pieces[0].reference).toMatchObject({
        repositoryPath: `public/${outlined.path}`, revision: outlined.sha256.slice(0, 12), kind: expect.stringContaining('cut from the supplied image'),
      });
      expect(request.template).toMatchObject({ garmentIds: ids, generatedImageFiles: 0, limits: expect.stringContaining('does not reproduce') });
      expect(request.assessment?.edition).toBe(blackAcidWashReviewEdition);

      const handoff = preferenceExport({ preferences: initialPreferences(), privateData: restored, session: {}, storageWarnings: [] });
      const choices = handoff.outfitChoices.filter(choice => choice.garmentIds.includes(tee));
      expect(choices.filter(choice => !outfitHasSweatpants(choice.outfit)).map(choice => choice.key).sort())
        .toEqual([...blackAcidWashAssessments.keys()].sort());
      expect(choices.filter(choice => outfitHasSweatpants(choice.outfit)).map(choice => choice.key).sort())
        .toEqual(wardrobe.filter(g => g.model === 'sweatpants').flatMap(g => [`${tee}--${g.id}`, `${tee}--${g.id}--tucked`]).sort());
      expect(choices.find(choice => choice.key === outfitKey(layered))).toMatchObject({
        personalRating: 2, artworkAvailable: false, template: { limits: request.template!.limits },
      });
      const references = handoff.imageCoverage.combinations.filter(variant => variant.garmentIds.includes(tee));
      expect(references).toHaveLength(406 + 2 * wardrobe.filter(g => g.model === 'sweatpants').length);
      expect(references.every(variant => {
        const image = variant.board.pieces.find(piece => piece.garmentId === tee)?.image;
        return image?.repositoryPath === `public/${outlined.path}` && image.revision === outlined.sha256.slice(0, 12);
      })).toBe(true);
    });
  });

  it('uses the existing hash-bound product rasters and keeps older similar colors separate', () => {
    expect(products.garments.map(row => row.id).sort()).toEqual([...teeIds].sort());
    for (const { id, name, bodyColor, editions } of products.garments) {
      expect(wardrobe.filter(garment => garment.id === id)).toHaveLength(1);
      expect(getGarment(id)).toMatchObject({ name, color: bodyColor, category: 'top', model: 'short-sleeve', neckline: 'crew', size: null });
      expect(getGarment(id).texture).toBeUndefined();
      const active = garmentImageName(id);
      expect(active).toBe(`garments/outlined/${id}`);
      for (const [route, edition] of [[`garments/${id}`, editions.product],
        [`garments/transparent/${id}`, editions.transparent], [active, editions.outlined]] as const) {
        expect(editorialPath(route)).toBe(`${productBase}/${edition.path}`);
        expect(editorialRevision(route)).toBe(edition.sha256.slice(0, 12));
        expect(hash(editorialPath(route))).toBe(edition.sha256);
      }
    }

    for (const [token, id] of [
      ['navy-blue', 'navy-half-sleeve'], ['warm-sand', 'sand-half-sleeve'], ['light-olive', 'olive-half-sleeve'],
    ] as const) {
      const legacy: Outfit = { topId: 'white-tee', bottomId: 'black-cargos', layered: true, shortSleeveColor: token };
      expect(validOutfit(legacy)).toBe(true);
      expect(outfitKey(legacy)).toBe(`white-tee--black-cargos--${token}`);
      expect(outfitGarmentIds(legacy)).toEqual(['white-tee', id, 'black-cargos']);
      expect(editorialPath(garmentImageName(id))).not.toContain('solid-oversized-v1');
    }
  });

  it('resolves reusable photographic masks, without borrowing an editorial or a legacy fashion score', () => {
    const trimColors = new Map(products.garments.map(product => [product.id, product.contrastTrim]));
    const trimAssets = new Map<string, string>();
    const invalidTemplates = recipes.filter(recipe => {
      if (!recipe.supportedByApp || !recipe.outfit || recipe.images || photographicPreviewPending(recipe)) return true;
      const role = isBatchTee(recipe.garmentIds[0]) ? 'top' : 'outer';
      const color = trimColors.get(recipe.garmentIds[role === 'top' ? 0 : 1]);
      const base = photoTemplateFor(recipe);
      const trim = base.contrastTrim;
      if (trim) trimAssets.set(trim.path, trim.sha256);
      return base.fixedPhotograph || !base.masks[role] || !base.masks.bottom
        || (color ? trim?.color !== color || trim.role !== role : trim !== undefined);
    }).map(recipe => recipe.key);
    expect(invalidTemplates.slice(0, 5)).toEqual([]);
    for (const [path, sha256] of trimAssets) expect(hash(path)).toBe(sha256);
    expect(looks.filter(look => fashionReviewIfAvailable(look, false) !== null).slice(0, 5).map(outfitKey)).toEqual([]);
  });

  it('round-trips separate Mid blue ratings and exports one exact open-shacket request', () => {
    const untucked: Outfit = { topId: midBlue, bottomId: 'black-cargos' };
    const tucked: Outfit = { ...untucked, tuck: 'tucked' };
    const layered: Outfit = { ...untucked, outerId: 'navy-corduroy-shacket' };
    const state = initialLife();
    rateOutfit(state, untucked, 2);
    rateOutfit(state, tucked, 4);
    rateOutfit(state, layered, 5);
    rateOutfit(state, { ...untucked, topId: skyBlue }, 1);
    rateOutfit(state, { ...untucked, topId: 'navy-half-sleeve' }, 3);
    expect(validateLife(JSON.parse(JSON.stringify(state))).ratings).toEqual({
      [`${midBlue}--black-cargos`]: 2,
      [`${midBlue}--black-cargos--tucked`]: 4,
      [`${midBlue}--black-cargos--outer-navy-corduroy-shacket`]: 5,
      [`${skyBlue}--black-cargos`]: 1,
      'navy-half-sleeve--black-cargos': 3,
    });
    expect(photoTemplateFor(boardForOutfit(tucked)!).photo).not.toBe(photoTemplateFor(boardForOutfit(untucked)!).photo);

    const garmentIds = [midBlue, 'navy-corduroy-shacket', 'black-cargos'];
    const key = `${midBlue}--black-cargos--outer-navy-corduroy-shacket`;
    const site = 'https://example.com/Valet-de-chambre/';
    const request = combinationRequest(garmentIds, site, '2026-12-26T00:00:00.000Z', layered);
    expect(request.selection).toMatchObject({
      garmentIds, matchedOutfitKey: key, requestedOutfitKey: key, layerOrder: garmentIds.slice(0, 2),
      status: 'catalogued', outerId: 'navy-corduroy-shacket',
    });
    const { path, sha256 } = products.garments.find(row => row.id === midBlue)!.editions.outlined;
    expect(request.selection.pieces[0].reference).toMatchObject({
      repositoryPath: `public/${productBase}/${path}`,
      url: `${site}${productBase}/${path}?v=${sha256.slice(0, 12)}`,
    });
    expect(request.template).toMatchObject({
      garmentIds, approximate: true, generatedImageFiles: 0,
      masks: { top: expect.any(String), bottom: expect.any(String) },
    });
  });

  it('records each new plain tee at INR 999 while keeping the waffle tee, private ratings and product exports distinct', () => {
    const brown = 'warm-brown-solid-oversized-tee', black = 'black-solid-oversized-tee', waffle = 'deep-black-oversized-tee';
    const state = initialLife();
    const worn = (topId: string): Outfit => ({ topId, bottomId: 'black-cargos', tuck: 'tucked' });
    for (const [id, rating] of [[brown, 2], [black, 4], [waffle, 1]] as const) rateOutfit(state, worn(id), rating);
    const restored = validateLife(JSON.parse(JSON.stringify(state)));
    expect(restored.ratings).toEqual({ [outfitKey(worn(brown))]: 2, [outfitKey(worn(black))]: 4, [outfitKey(worn(waffle))]: 1 });
    expect(restored.garmentSpending).toEqual({});
    expect(publishedSpending[brown]).toEqual({ amountInr: 999 });
    expect(publishedSpending[black]).toEqual({ amountInr: 999 });
    expect(publishedSpending[waffle].amountInr).toBe(499);
    expect(spendingWithPublishedDefaults({ [brown]: { amountInr: 900 } })[brown].amountInr).toBe(900);
    expect(getGarment(waffle).texture).toBe('waffle');

    const handoff = preferenceExport({ preferences: initialPreferences(), privateData: restored, session: {}, storageWarnings: [] });
    for (const [id, rating] of [[brown, 2], [black, 4]] as const) {
      const outfit = worn(id), board = boardForOutfit(outfit)!;
      const product = products.garments.find(item => item.id === id)!.editions.outlined;
      const request = combinationRequest([id, 'black-cargos'], 'https://example.com/Valet-de-chambre/', undefined, outfit);
      expect(request.selection.pieces[0].reference).toMatchObject({
        repositoryPath: `public/${productBase}/${product.path}`, revision: product.sha256.slice(0, 12),
      });
      expect(request.template?.limits).toContain('plain smooth tee');
      expect(photoTemplateFor(board).limits).toContain('retains the charcoal base');
      expect(handoff.outfitChoices.find(choice => choice.key === outfitKey(outfit))).toMatchObject({
        personalRating: rating, artworkAvailable: false,
        garmentIds: [id, 'black-cargos'], template: { limits: request.template!.limits },
      });
    }
  });
});
