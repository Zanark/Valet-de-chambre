import { describe, expect, it } from 'vitest';
import style from '../src/sweatshirt-style.json';
import { sweatshirtEntries } from '../src/sweatshirt-data';
import { getGarment, wardrobe, sweatshirtTops, sweatshirtBottoms, sweatshirtCombinations, validOutfit, outfitKey, outfitTuck, outfitMode, outfitGarmentIds, outfitCombinations, hasOutfitArtwork, describeOutfit } from '../src/wardrobe';
import { fashionDirections, fashionOutfit, fashionShirts, fashionTrouserColours } from '../src/fashion';
import { garmentCollectionType } from '../src/collection-filters';
import { fashionReview, fashionReviewIfAvailable, scoreRubric } from '../src/fashion-score';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { boardForOutfit, outfitBoard } from '../src/outfit-boards';
import { photoTemplateFor } from '../src/outfit-template';
import { combinationRequest, garmentLooks, matchCollection } from '../src/collection-builder';
import { initialPreferences, loadPreferences, savePreferences } from '../src/storage';
import { initialLife, rateOutfit, todayPickCandidates, validateLife } from '../src/life';
import { preferenceExport } from '../src/preferences-export';
import { automaticCapsule, suggestedRotation, wardrobeInsights } from '../src/wardrobe-insights';
import cargoDenim from '../src/cargo-denim-style.json';
import { pleatedJoggerIds } from '../src/pleated-jogger-data';
import { carpenterJeansIds } from '../src/carpenter-jeans-data';
import colours from '../src/sweatshirt-colours.json';
import { mauveJoggerEdition, mauveJoggerId } from '../src/mauve-jogger-data';
import { sandJoggerEdition, sandJoggerId } from '../src/sand-jogger-data';

const colourIds = new Set(colours.products.map(product => product.id));
const reviewEdition = (topId: string, bottomId: string) => bottomId === sandJoggerId ? sandJoggerEdition : bottomId === mauveJoggerId ? mauveJoggerEdition : colourIds.has(topId) ? colours.version
  : topId === 'pink-clay-sweatshirt' ? 'valet-fashion-v29-light-pink' : cargoDenim.ownerCorrectedIds.includes(bottomId)
    ? 'valet-fashion-v27-cargo-denim-correction' : 'valet-fashion-v26-sweatshirts';

describe('owned Sweatshirts construction boundary', () => {
  const looks = sweatshirtCombinations().filter(look => style.bottomIds.includes(look.bottomId));
  it('covers every current untucked crew across the scoped cargo joggers and cargo denim, without inventing fibre or layers', () => {
    const expected = style.garmentIds.flatMap(topId => style.bottomIds.map(bottomId => `${topId}--${bottomId}`));
    expect(sweatshirtTops().map(top => top.id)).toEqual(style.garmentIds);
    expect(sweatshirtBottoms().filter(bottom => style.bottomIds.includes(bottom.id)).map(bottom => bottom.id)).toEqual(style.bottomIds);
    expect(outfitCombinations().filter(look => style.garmentIds.includes(look.topId) && style.bottomIds.includes(look.bottomId)).map(outfitKey)).toEqual(expected);
    expect(new Set(looks.map(outfitKey)).size).toBe(style.garmentIds.length * style.bottomIds.length);
    for (const top of sweatshirtTops()) {
      expect(top).toMatchObject({ model: 'sweatshirt', neckline: 'crew', size: null });
      expect(top.texture).toBeUndefined();
      expect(garmentCollectionType(top)).toBe('sweatshirts');
      expect(top.detail).toContain(style.oversizedIds.includes(top.id) ? 'per listing' : 'No assumed fibre');
      for (const bottom of wardrobe.filter(garment => garment.category === 'bottom')) {
        expect(validOutfit({ topId: top.id, bottomId: bottom.id })).toBe(style.bottomIds.includes(bottom.id) || pleatedJoggerIds.has(bottom.id) || carpenterJeansIds.has(bottom.id));
      }
    }
    for (const look of looks) {
      expect(validOutfit(look)).toBe(true);
      expect(outfitMode(look)).toBe('sweatshirt');
      expect(outfitTuck(look)).toBe('untucked');
      expect(outfitKey({ ...look, tuck: 'untucked' })).toBe(outfitKey(look));
      for (const extra of [{ tuck: 'tucked' }, { layered: true }, { layered: false },
        { shortSleeveColor: 'charcoal' }, { outerId: 'navy-corduroy-shacket' }]) {
        expect(validOutfit({ ...look, ...extra })).toBe(false);
      }
      expect(hasOutfitArtwork(look)).toBe(false);
      expect(describeOutfit(look)).toMatchObject({ status: 'held', score: 0 });
      expect(garmentLooks(look.topId).filter(look => style.bottomIds.includes(look.bottomId))).toHaveLength(style.bottomIds.length);
      const recipe = boardForOutfit(look)!;
      expect(outfitCatalogue().find(group => group.key === outfitKey(look))!.variants).toEqual([recipe]);
      expect(recipe).toMatchObject({ mode: 'sweatshirt', hem: 'untucked', supportedByApp: true, imageStatus: 'missing' });
      expect(recipe.garmentIds).toEqual([look.topId, look.bottomId]);
      const template = photoTemplateFor(recipe);
      expect(template.family).toBe(`sweatshirt-${style.oversizedIds.includes(look.topId) ? 'oversized' : 'relaxed'}-untucked`);
      expect(template.photo).toContain(look.bottomId.endsWith('-cargo-joggers') ? 'cargo-jogger' : 'cargo-denim');
      expect(template.masks.top && template.masks.bottom).toBeTruthy();
      expect(outfitBoard(recipe, id => id === look.topId ? 'data:image/jpeg;base64,AAAA' : undefined)).toContain('data:image/jpeg;base64,AAAA');
    }
    expect(() => photoTemplateFor({ ...boardForOutfit(looks[0])!, hem: 'tucked' })).toThrow(/Sweatshirts/);
  });

  it('updates only eight light-pink judgments, preserves the other reviews and keeps rating eligibility distinct', () => {
    expect(sweatshirtEntries.flatMap(entry => Object.keys(entry.compositions))
      .filter(key => looks.some(look => outfitKey(look) === key)).sort())
      .toEqual(looks.filter(look => ![mauveJoggerId, sandJoggerId].includes(look.bottomId)).map(outfitKey).sort());
    for (const look of looks) {
      const review = fashionReviewIfAvailable(look, false)!;
      expect(review).toMatchObject({ edition: reviewEdition(look.topId, look.bottomId), reference: false });
      expect(review.points).toHaveLength(5);
      review.points.forEach((point, index) => {
        expect(Number.isInteger(point) && point >= 0 && point <= scoreRubric[index].maximum).toBe(true);
      });
      expect(review.total).toBe(review.points.reduce((sum, point) => sum + point, 0));
      expect(review.note.length).toBeGreaterThan(180);
      if (look.topId === 'pink-clay-sweatshirt') {
        expect(review.note).toMatch(/[Ll]ight.*blush pink|[Pp]ale(?: low-chroma)? blush pink/);
        expect(review.note).not.toMatch(/[Pp]ale dusty|[Pp]ale muted/);
        expect(photoTemplateFor(boardForOutfit(look)!)).toMatchObject({ family: 'sweatshirt-relaxed-untucked' });
        expect(getGarment(look.topId).color).toBe('#efd0d6');
      }
    }
    const direction = fashionDirections.find(direction => direction.id === style.styleId)!;
    expect(fashionDirections.filter(direction => direction.id === style.styleId)).toHaveLength(1);
    expect(fashionShirts(direction).map(top => top.id)).toEqual(style.garmentIds);
    expect(direction.variants.map(variant => variant.id)).toEqual(['sweatshirt-joggers', 'sweatshirt-cargo-denim', 'sweatshirt-pleated', 'sweatshirt-carpenter']);
    expect(fashionTrouserColours(direction, 'jeans')).toEqual([]);
    expect(fashionTrouserColours(direction, 'cargo').map(bottom => bottom.id))
      .toEqual(['indigo-cargo-jeans', 'black-cargos', 'deep-charcoal-cargos', 'olive-cargos']);
    for (const variant of direction.variants) {
      for (const untucked of [true, false]) expect(fashionOutfit(variant, untucked)).toEqual(variant.outfit);
    }
    const life = initialLife();
    const look = looks[0], key = outfitKey(look);
    rateOutfit(life, look, 5);
    expect(life.ratings[key]).toBe(5);
    expect(todayPickCandidates(life).some(candidate => outfitKey(candidate) === key)).toBe(false);
    const insights = wardrobeInsights(life.ratings);
    expect(insights.some(candidate => outfitKey(candidate.look) === key && candidate.rating === 5)).toBe(true);
    expect(suggestedRotation(insights, '2026-12-22').every(candidate => validOutfit(candidate.entry.look))).toBe(true);
    expect(automaticCapsule(insights).outfits.every(candidate => validOutfit(candidate.look))).toBe(true);
  });

  it('preserves exact Saved/ratings/legacy/photo records and every original-bottom row in both export routes', () => {
    const look = looks[0], key = outfitKey(look);
    const preferences = { ...initialPreferences(), outfit: look, saved: [{ ...look, id: key }] };
    const values = new Map<string, string>();
    const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
    savePreferences(storage, preferences);
    expect(loadPreferences(storage)).toMatchObject(preferences);
    const life = initialLife();
    rateOutfit(life, look, 4);
    life.photos[look.topId] = 'data:image/jpeg;base64,AAAA';
    life.laundry = [look.topId];
    life.plans = [{ ...look, date: '2027-01-01', note: 'Retained, not a workflow requirement' }];
    expect(validateLife(JSON.parse(JSON.stringify(life)))).toMatchObject(life);
    const handoff = preferenceExport({ preferences, privateData: life, session: {}, storageWarnings: [] }, true);
    expect(handoff.preferences.saved).toContainEqual({ ...look, id: key });
    expect(handoff.privateTools.photos[look.topId]).toBe(life.photos[look.topId]);
    const rows = handoff.outfitChoices.filter(choice => style.garmentIds.includes(choice.outfit.topId) && style.bottomIds.includes(choice.outfit.bottomId));
    expect(rows.map(choice => choice.key)).toEqual(looks.map(outfitKey));
    for (const row of rows) {
      expect(row.template).toMatchObject({ hem: 'untucked', approximate: true, generatedImageFiles: 0 });
      expect(row.template!.sourceSHA256).toMatch(/^[a-f0-9]{64}$/);
      const ids = outfitGarmentIds(row.outfit);
      expect(matchCollection(ids, row.outfit)).toEqual(row.outfit);
      const request = combinationRequest(ids, 'https://zanark.github.io/Valet-de-chambre/', '2026-12-22T06:26:10.069Z', row.outfit);
      expect(request.selection).toMatchObject({ garmentIds: ids, requestedHem: 'untucked', layerOrder: [row.outfit.topId], status: 'catalogued' });
      expect(request.assessment).toEqual(fashionReview(row.outfit));
      for (const piece of request.selection.pieces) {
        expect(piece.reference.repositoryPath).toBe(piece.id === 'light-green-sweatshirt' ? `public/editorial/garments/revisions/${piece.id}-reference-v2-outlined.webp`
          : piece.id === 'pink-clay-sweatshirt' ? `public/editorial/garments/revisions/${piece.id}-light-v3-outlined.webp`
          : ['beige-cargo-joggers', 'grey-cargo-joggers', 'brown-cargo-joggers'].includes(piece.id)
            ? `public/editorial/garments/revisions/${piece.id}-clean-v2-outlined.webp`
            : `public/editorial/garments/outlined/${piece.id}.webp`);
        expect(piece.reference.url).toMatch(/\.webp\?v=[a-f0-9]{12}$/);
      }
    }
  });
});
