import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import colours from '../src/sweatshirt-colours.json';
import { sweatshirtColourEntries } from '../src/sweatshirt-colour-data';
import { getGarment, outfitCombinations, outfitKey, sweatshirtBottoms, validOutfit, wardrobe } from '../src/wardrobe';
import { boardForOutfit } from '../src/outfit-boards';
import { photoTemplateFor } from '../src/outfit-template';
import { fashionReview, fashionReviewIfAvailable, scoreRubric } from '../src/fashion-score';
import { fashionAutomationRubric } from '../src/fashion-evidence';
import { editorialPath } from '../src/editorial-assets';
import { garmentImageName } from '../src/garment-art';
import { combinationRequest, matchCollection } from '../src/collection-builder';
import { initialPreferences, loadPreferences, savePreferences } from '../src/storage';
import { initialLife, rateOutfit, validateLife } from '../src/life';
import { preferenceExport } from '../src/preferences-export';
import { automaticCapsule, wardrobeInsights } from '../src/wardrobe-insights';
import { mauveJoggerEdition, mauveJoggerId } from '../src/mauve-jogger-data';
import { sandJoggerEdition, sandJoggerId } from '../src/sand-jogger-data';
import { deepBlackCarpenterEntries } from '../src/deep-black-carpenter-data';

describe('five owner-confirmed Olive-cut sweatshirt colours', () => {
  const ids = new Set(colours.products.map(product => product.id));
  const looks = outfitCombinations().filter(look => ids.has(look.topId));
  it('joins every legal partner to its own review, template and hash-revisioned product, without adopting reference clothing', () => {
    const expected = colours.products.flatMap(product => sweatshirtBottoms().map(bottom => `${product.id}--${bottom.id}`));
    expect(looks.map(outfitKey).sort()).toEqual(expected.sort());
    expect(looks).toHaveLength(100);
    const originalKeys = sweatshirtColourEntries.flatMap(entry => Object.keys(entry.compositions));
    expect(originalKeys).toHaveLength(85);
    expect(originalKeys.sort()).toEqual(expected.filter(key => ![mauveJoggerId, sandJoggerId, 'deep-black-carpenter-jeans'].some(id => key.endsWith(id))).sort());
    const originalScope = sweatshirtBottoms().map(bottom => bottom.id);
    for (const product of colours.products) {
      const garment = getGarment(product.id);
      expect(garment).toMatchObject({ model: 'sweatshirt', neckline: 'crew', size: null });
      expect(garment.detail).toContain('same fit and construction as Olive');
      for (const bottom of wardrobe.filter(garment => garment.category === 'bottom')) {
        expect(validOutfit({ topId: product.id, bottomId: bottom.id })).toBe(originalScope.includes(bottom.id));
      }
    }
    for (const look of looks) {
      for (const extra of [{ tuck: 'tucked' }, { layered: true }, { shortSleeveColor: 'charcoal' }, { outerId: 'navy-corduroy-shacket' }]) {
        expect(validOutfit({ ...look, ...extra })).toBe(false);
      }
      const review = fashionReviewIfAvailable(look, false)!;
      const edition = look.bottomId === sandJoggerId ? sandJoggerEdition : look.bottomId === 'deep-black-carpenter-jeans' ? deepBlackCarpenterEntries[0].compositions[outfitKey(look)].assessment.version : look.bottomId === mauveJoggerId ? mauveJoggerEdition : colours.version;
      expect(review).toMatchObject({ edition,
        reference: false, basis: 'Owned pairing / AI editorial' });
      expect(review.scope).not.toContain('reassessment pending');
      review.points.forEach((point, index) => expect(Number.isInteger(point) && point >= 0 && point <= scoreRubric[index].maximum).toBe(true));
      expect(review.note.length).toBeGreaterThan(250);
      const recipe = boardForOutfit(look)!;
      expect(recipe).toMatchObject({ hem: 'untucked', supportedByApp: true, imageStatus: 'missing' });
      expect(photoTemplateFor(recipe).masks).toMatchObject({ top: expect.any(String), bottom: expect.any(String) });
      const request = combinationRequest([look.topId, look.bottomId], 'https://zanark.github.io/Valet-de-chambre/', '2026-12-24T01:47:40.415Z', look);
      expect(request.assessment).toEqual(fashionReview(look));
      if (look.topId === 'light-green-sweatshirt' && request.assessment?.edition !== fashionAutomationRubric) {
        expect(request.assessment).toHaveProperty('updatePending', true);
      }
      expect(request.selection).toMatchObject({ requestedHem: 'untucked', layerOrder: [look.topId] });
      const piece = request.selection.pieces.find(piece => piece.id === look.topId)!;
      const bytes = readFileSync(piece.reference.repositoryPath);
      const revision = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
      expect(piece.reference.url).toContain(`${editorialPath(garmentImageName(look.topId))}?v=${revision}`);
      expect(matchCollection([look.topId, look.bottomId], look)).toEqual(look);
    }
  });

  it('round-trips each new private identity independently and exports every scoped choice without automatic editorial eligibility', () => {
    const selected = colours.products.map(product => ({ topId: product.id, bottomId: 'black-cargos' }));
    const preferences = { ...initialPreferences(), outfit: selected[0], saved: selected.map(look => ({ ...look, id: outfitKey(look) })) };
    const values = new Map<string, string>();
    const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
    savePreferences(storage, preferences);
    expect(loadPreferences(storage)).toMatchObject(preferences);
    const life = initialLife();
    for (const [index, look] of selected.entries()) {
      rateOutfit(life, look, index % 5 + 1);
      life.photos[look.topId] = 'data:image/jpeg;base64,AAAA';
      life.plans.push({ ...look, date: `2027-01-0${index + 1}`, note: 'Optional legacy plan, not actual wear' });
    }
    expect(validateLife(JSON.parse(JSON.stringify(life)))).toMatchObject(life);
    const exported = preferenceExport({ preferences, privateData: life, session: {}, storageWarnings: [] }, true);
    expect(exported.preferences.saved).toEqual(preferences.saved);
    expect(exported.privateTools.photos).toMatchObject(life.photos);
    const choices = exported.outfitChoices.filter(choice => ids.has(choice.outfit.topId));
    expect(choices.map(choice => choice.key).sort()).toEqual(looks.map(outfitKey).sort());
    for (const choice of choices) expect(choice.template).toMatchObject({ hem: 'untucked', approximate: true, generatedImageFiles: 0 });
    const insights = wardrobeInsights(life.ratings);
    const newInsights = insights.filter(entry => ids.has(entry.look.topId));
    expect(newInsights).toHaveLength(looks.length);
    expect(newInsights.filter(entry => entry.rating !== undefined)).toHaveLength(5);
    expect(newInsights.filter(entry => entry.excluded)).toHaveLength(2);
    expect(automaticCapsule(insights).outfits.every(entry => validOutfit(entry.look))).toBe(true);
  });
});
