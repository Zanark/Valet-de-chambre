import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pleatedJoggerEntries, pleatedJoggerIds } from '../src/pleated-jogger-data';
import { cosplayCombinations, describeOutfit, getGarment, hasOutfitArtwork, hoodieCombinations, outfitCombinations, outfitGarmentIds, outfitKey, outfitTuck, outfitUsesReference, shacketCombinations, shacketInners, shacketOuters, sweatshirtCombinations, sweatshirtTops, validOutfit, wardrobe } from '../src/wardrobe';
import { fashionDirections, fashionOutfit, fashionShirts, fashionTrouserColours, trouserKind } from '../src/fashion';
import { fashionReview, scoreRubric } from '../src/fashion-score';
import { garmentCollectionType } from '../src/collection-filters';
import { combinationRequest, garmentLooks, matchCollection } from '../src/collection-builder';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { boardForOutfit, outfitBoard } from '../src/outfit-boards';
import { photoTemplateFor } from '../src/outfit-template';
import { initialPreferences, loadPreferences, savePreferences } from '../src/storage';
import { initialLife, rateOutfit, todayPickCandidates, validateLife } from '../src/life';
import { automaticCapsule, suggestedRotation, wardrobeInsights } from '../src/wardrobe-insights';
import { preferenceExport } from '../src/preferences-export';
import { editorialPath, editorialRevision } from '../src/editorial-assets';
import { garmentImageName } from '../src/garment-art';
import { cosplayGarmentIds } from '../src/cosplay-data';
import { konohaLeafEntries, konohaLeafId } from '../src/konoha-leaf-data';

const ids = [...pleatedJoggerIds];
const looks = outfitCombinations().filter(look => pleatedJoggerIds.has(look.bottomId));
const recipes = outfitCatalogue().flatMap(group => group.variants).filter(recipe => pleatedJoggerIds.has(recipe.garmentIds.at(-1)!));
const sha256 = (path: string) => createHash('sha256').update(readFileSync(path)).digest('hex');
const pairs = (values: string[]) => new Set(values);

describe('Pleated Joggers bounded owned integration', () => {
  it('keeps six exact bottom identities, construction facts and explicitly approximate grey', () => {
    expect(ids).toEqual(['beige-pleated-joggers', 'black-pleated-joggers', 'navy-blue-pleated-joggers',
      'olive-green-pleated-joggers', 'brown-pleated-joggers', 'grey-pleated-joggers']);
    for (const id of ids) {
      const garment = getGarment(id);
      expect(garment).toMatchObject({ category: 'bottom', model: 'pleated-jogger', size: null });
      expect(garmentCollectionType(garment)).toBe('pleated-joggers');
      expect(trouserKind(id)).toBe('pleated-jogger');
      expect(garment.texture).toBeUndefined();
      expect(garment.detail).toMatch(/Drawstring waist.*pintuck.*Side pockets and rear pocket/);
      expect(garment.detail).toMatch(/Fibre, size, weight, dimensions and personal fit unknown/);
    }
    expect(getGarment('grey-pleated-joggers').detail).toContain('No grey reference photo supplied');
    expect(new Set(ids.map(id => getGarment(id).color)).size).toBe(6);
  });

  it('joins every legal exact key to authored reviews, templates, boards and Collection without reference or cosplay permission leaks', () => {
    const ordinary = wardrobe.filter(g => ['long-sleeve', 'short-sleeve'].includes(g.model)
      && !cosplayGarmentIds.has(g.id));
    for (const id of ids) {
      const current = looks.filter(look => look.bottomId === id);
      const entry = pleatedJoggerEntries.find(entry => entry.garment.id === id)!;
      const konohaKeys = Object.keys(konohaLeafEntries[0].compositions).filter(key => key.startsWith(`${konohaLeafId}--${id}`));
      expect(konohaKeys).toHaveLength(7);
      expect(current).toHaveLength(186);
      expect(pairs(current.map(outfitKey))).toEqual(pairs([...Object.keys(entry.compositions), ...konohaKeys]));
      expect(current.every(validOutfit)).toBe(true);
      expect(current.every(look => !outfitUsesReference(look))).toBe(true);
      expect(current.filter(look => !look.outerId && !look.layered && !look.shortSleeveColor)).toHaveLength(55);
      for (const top of ordinary) {
        expect(current.filter(look => look.topId === top.id && !look.outerId && !look.layered)).toHaveLength(2);
      }
      expect(current.filter(look => look.layered)).toHaveLength(86);
      expect(current.filter(look => look.outerId)).toHaveLength(shacketOuters().length * shacketInners().length);
      expect(current.filter(look => getGarment(look.topId).model === 'sweatshirt')).toHaveLength(sweatshirtTops().length);
      expect(garmentLooks(id)).toHaveLength(186);
      for (const look of current) {
        const key = outfitKey(look);
        const recipe = boardForOutfit(look)!;
        const review = fashionReview(look);
        expect(recipe).toMatchObject({ supportedByApp: true, imageStatus: 'missing', images: null });
        expect(recipe.garmentIds).toEqual(outfitGarmentIds(look));
        expect(photoTemplateFor(recipe).family).toMatch(look.topId === konohaLeafId
          ? /^konoha-leaf-(tucked|untucked|shacket)-pleated$/ : /^pleated-/);
        expect(matchCollection(outfitGarmentIds(look), look)).toEqual(look);
        expect(hasOutfitArtwork(look)).toBe(false);
        if (look.topId !== konohaLeafId) {
          expect(describeOutfit(look)).toMatchObject({ status: 'held', score: 0 });
          expect(review).toMatchObject({ edition: 'valet-fashion-v35-stitched-pintucks', reference: false });
        } else expect(review.reference).toBe(false);
        review.points.forEach((point, index) => expect(Number.isInteger(point) && point >= 0 && point <= scoreRubric[index].maximum).toBe(true));
        expect(review.total).toBe(review.points.reduce((sum, point) => sum + point, 0));
        expect(review.note).toContain(getGarment(look.topId).name);
        expect(review.note).toContain(getGarment(id).name.replace(/^[a-z]/, c => c.toUpperCase()).split(' Pleated')[0].toLowerCase());
        expect(review.note).not.toContain('cargo joggers');
        expect(key).not.toContain('reference');
      }
    }
    expect(new Set(looks.map(outfitKey)).size).toBe(1116);
    expect(new Set(looks.map(look => describeOutfit(look).title)).size).toBe(1116);
    expect(recipes).toHaveLength(1314);
    expect(recipes.filter(recipe => !recipe.supportedByApp)).toHaveLength(198);
    expect(recipes.every(recipe => photoTemplateFor(recipe).masks.bottom)).toBe(true);
    for (const look of [...hoodieCombinations(), ...cosplayCombinations()]) expect(pleatedJoggerIds.has(look.bottomId)).toBe(false);
    for (const id of ids) {
      expect(validOutfit({ topId: 'reference-short-tee', bottomId: id })).toBe(false);
      expect(validOutfit({ topId: 'black-oversized-hoodie', bottomId: id })).toBe(false);
      expect(validOutfit({ topId: 'white-tee', bottomId: id, layered: true, shortSleeveColor: 'light-olive' })).toBe(true);
      expect(validOutfit({ topId: 'lilac-tee', bottomId: id, layered: true, shortSleeveColor: 'light-olive' })).toBe(false);
      expect(validOutfit({ topId: 'lilac-tee', bottomId: id, layered: true, shortSleeveColor: 'cloud-white' })).toBe(false);
      expect(validOutfit({ topId: 'white-tee', bottomId: id, shortSleeveColor: 'red' })).toBe(false);
    }
  });

  it('keeps the exact owner style spelling, tucked lead and legal alternate hems across all selectable ordinary tops', () => {
    const style = fashionDirections.find(style => style.id === 'psuedo-pleats')!;
    expect(style.name).toBe('Psuedo Pleats');
    expect(fashionDirections.filter(style => style.id === 'psuedo-pleats')).toHaveLength(1);
    expect(style.overviewOutfit).toEqual({ topId: 'black-henley', bottomId: 'grey-pleated-joggers' });
    expect(fashionTrouserColours(style, 'pleated-jogger').map(g => g.id)).toEqual(ids);
    expect(fashionShirts(style)).toHaveLength(30);
    for (const top of fashionShirts(style)) for (const bottom of ids) for (const untucked of [false, true]) {
      const look = fashionOutfit(style.variants[0], untucked, 'charcoal', bottom, top.id);
      expect(validOutfit(look)).toBe(true);
      expect(outfitTuck(look)).toBe(top.model === 'sweatshirt' || untucked ? 'untucked' : 'tucked');
      expect(boardForOutfit(look)).toBeTruthy();
    }
    expect(() => fashionOutfit(style.variants[0], false, 'charcoal', ids[0], 'naruto-orange-jacket')).toThrow();
    expect(shacketCombinations().filter(look => pleatedJoggerIds.has(look.bottomId))).toHaveLength(270);
    expect(sweatshirtCombinations().filter(look => pleatedJoggerIds.has(look.bottomId))).toHaveLength(30);
  });

  it('binds six photographic product triples, white contours and nine mask sets to actual bytes without fabric redraws', () => {
    const outlined = JSON.parse(readFileSync('public/editorial/garments/outlined/manifest.json', 'utf8'));
    for (const id of ids) {
      const name = garmentImageName(id);
      const entry = outlined.garments.find((entry: { id: string }) => entry.id === id);
      expect(sha256(`public/${editorialPath(name)}`)).toBe(entry.sha256);
      expect(editorialRevision(name)).toBe(entry.sha256.slice(0, 12));
      expect(sha256(`public/editorial/garments/transparent/${id}.webp`)).toBe(entry.sourceSHA256);
      expect(readFileSync(`public/editorial/garments/${id}.webp`).subarray(0, 4).toString()).toBe('RIFF');
    }
    const bases = new Map(recipes.filter(recipe => recipe.garmentIds[0] !== konohaLeafId).map(recipe => {
      const base = photoTemplateFor(recipe);
      return [base.photo, base];
    }));
    expect(bases.size).toBe(9);
    for (const base of bases.values()) {
      expect(sha256(`public/${base.photo}`)).toBe(base.sha256);
      for (const mask of Object.values(base.masks)) expect(readFileSync(`public/${mask!}`).subarray(1, 4).toString()).toBe('PNG');
      expect(base.constructionRepair).toBeDefined();
      const repair = base.constructionRepair!;
      expect(sha256(`public/${repair.mask}`)).toBe(repair.maskSHA256);
      expect(sha256(`public/${repair.hiddenDrawcordMask}`)).toBe(repair.hiddenDrawcordMaskSHA256);
      expect(sha256(`public/${repair.historicalPhoto}`)).not.toBe(base.sha256);
    }
    expect(photoTemplateFor(boardForOutfit({ topId: 'black-henley', bottomId: ids[0] })!).photo)
      .not.toBe(photoTemplateFor(boardForOutfit({ topId: 'black-henley', bottomId: ids[0], tuck: 'untucked' })!).photo);
  });

  it('round-trips ratings, saved keys, photos and both exports; private tools use ratings without inventing wear or editorial eligibility', () => {
    const look = { topId: 'black-henley', bottomId: 'grey-pleated-joggers', tuck: 'untucked' as const };
    const key = outfitKey(look);
    const preferences = { ...initialPreferences(), outfit: look, saved: [{ ...look, id: key }] };
    const values = new Map<string, string>();
    const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
    savePreferences(storage, preferences);
    expect(loadPreferences(storage)).toMatchObject(preferences);
    const life = initialLife();
    life.photos[look.bottomId] = 'data:image/jpeg;base64,AAAA';
    life.diary = [{ ...look, id: 'legacy-pleated', date: '2026-12-22', occasion: 'everyday', verdict: 'again', note: 'Private preserved record', favorite: true }];
    rateOutfit(life, look, 5);
    expect(validateLife(JSON.parse(JSON.stringify(life)))).toMatchObject(life);
    const handoff = preferenceExport({ preferences, privateData: life, session: {}, storageWarnings: [] }, true);
    const choices = handoff.outfitChoices.filter(choice => pleatedJoggerIds.has(choice.outfit.bottomId));
    expect(pairs(choices.map(choice => choice.key))).toEqual(pairs(looks.map(outfitKey)));
    expect(handoff.preferences.saved[0].id).toBe(key);
    expect(handoff.privateTools.photos[look.bottomId]).toBe(life.photos[look.bottomId]);
    const insights = wardrobeInsights(life.ratings);
    expect(insights.find(entry => outfitKey(entry.look) === key)).toMatchObject({ rating: 5, excluded: false });
    expect(automaticCapsule(insights).garmentIds).toContain(look.bottomId);
    expect(suggestedRotation(insights, '2026-12-23').every(row => validOutfit(row.entry.look))).toBe(true);
    expect(todayPickCandidates(life).some(row => pleatedJoggerIds.has(row.bottomId))).toBe(false);
    expect(outfitBoard(boardForOutfit(look)!, id => life.photos[id])).toContain(life.photos[look.bottomId]);
    mkdirSync('.local/pleated-joggers', { recursive: true });
    writeFileSync('.local/pleated-joggers/domain-coverage.json', JSON.stringify({
      supported: looks.length, catalogue: recipes.length, prospective: recipes.filter(row => !row.supportedByApp).length,
      orderedSets: new Set(recipes.map(row => row.garmentIds.join('--'))).size,
      assessed: choices.length, templateBases: new Set(recipes.map(row => photoTemplateFor(row).photo)).size,
      byGarment: ids.map(id => ({ id, supported: looks.filter(row => row.bottomId === id).length,
        catalogue: recipes.filter(row => row.garmentIds.at(-1) === id).length })),
      editorialPhotos: 0, fabricatedRatings: 0,
    }, null, 2));
  });

  for (const bottom of ids) it(`exports every exact hem and layer containing ${bottom} with its real revisioned contour product`, () => {
    for (const candidate of looks.filter(look => look.bottomId === bottom)) {
      const request = combinationRequest(outfitGarmentIds(candidate), 'https://zanark.github.io/Valet-de-chambre/', '2026-12-23T00:00:00Z', candidate);
      expect(request.selection.requestedHem).toBe(outfitTuck(candidate));
      expect(request.assessment!.edition).toBe(candidate.topId === konohaLeafId
        ? konohaLeafEntries[0].compositions[outfitKey(candidate)].assessment.version : 'valet-fashion-v35-stitched-pintucks');
      const piece = request.selection.pieces.find(piece => piece.id === candidate.bottomId)!;
      expect(piece.reference.url).toMatch(/outlined\/[\w-]+\.webp\?v=[a-f0-9]{12}$/);
      expect(sha256(piece.reference.repositoryPath)).toBe(sha256(`public/editorial/garments/outlined/${candidate.bottomId}.webp`));
    }
  });
});
