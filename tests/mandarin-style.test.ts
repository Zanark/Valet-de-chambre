import { afterEach, describe, expect, it, vi } from 'vitest';
import style from '../src/mandarin-style.json' with { type: 'json' };
import type { Garment } from '../src/wardrobe';
import type { OnboardedEntry } from '../src/garment-onboarding';

async function installMockEntries(versions: Record<string, string> = {}) {
  vi.resetModules();
  vi.doMock('../src/onboarded-garments.generated', async () => {
    const actual = await vi.importActual<typeof import('../src/onboarded-garments.generated')>('../src/onboarded-garments.generated');
    const bottoms: Garment[] = [
      { id: 'blue-jeans', name: 'Washed blue jeans', model: 'jeans' },
      { id: 'black-cargos', name: 'Black cargo jeans', model: 'cargo', texture: 'denim' },
      { id: 'deep-charcoal-cargos', name: 'Deep charcoal cargo jeans', model: 'cargo', texture: 'denim' },
      { id: 'olive-cargos', name: 'Olive cargo jeans', model: 'cargo', texture: 'denim' },
      { id: 'light-grey-jeans', name: 'Light-grey jeans', model: 'jeans' },
      ...actual.onboardedEntries.map(entry => entry.garment).filter(bottom => bottom.category === 'bottom'
        && (['jeans', 'carpenter-jeans', 'pleated-jogger'].includes(bottom.model)
          || bottom.model === 'cargo' && bottom.texture === 'denim')),
    ].map(bottom => ({ category: 'bottom', color: '#888888', family: 'grey', detail: 'Test bottom', size: null, ...bottom } as Garment));
    const entries: OnboardedEntry[] = style.garments.map(descriptor => {
      const garment: Garment = { id: descriptor.id, name: descriptor.id, category: 'top', color: descriptor.color,
        family: descriptor.family as Garment['family'], model: 'mandarin-shirt', neckline: 'mandarin',
        detail: `${descriptor.construction} band-collar shirt; test install only`, size: null };
      return { garment, compositions: Object.fromEntries(bottoms.map(bottom => [`${garment.id}--${bottom.id}`, {
        recommendation: { title: `${garment.name} / ${bottom.name}`, mood: 'minimal', reason: 'Held test fixture; no curated promotion.',
          score: 0, status: 'held', principle: 'Fixture composition', focalPoint: 'Actual band collar' },
        assessment: { points: [24, 15, 16, 12, 12], note: 'Synthetic authored fixture, not a production fashion judgment.',
          version: versions[descriptor.id] ?? 'test-mandarin-only', reviewed: '2026-12-24', reviewer: 'Test fixture', evidence: 'Mock installed entries' },
      }])) };
    });
    return { ...actual, onboardedEntries: [
      ...actual.onboardedEntries.filter(entry => !style.garments.some(descriptor => descriptor.id === entry.garment.id)),
      ...entries,
    ] };
  });
  vi.doMock('../src/outfit-photo-templates.json', async () => {
    const actual = await vi.importActual<{ default: typeof import('../src/outfit-photo-templates.json') }>('../src/outfit-photo-templates.json');
    return { default: { ...actual.default, ...Object.fromEntries(['button-through', 'popover'].flatMap(construction =>
      ['jeans', 'pleated'].map(kind => {
        const key = `mandarin-${construction}-${kind}`;
        return [key, { family: key, photo: `test/${key}.webp`, sha256: 'a'.repeat(64),
          masks: { top: `test/${key}-top.png`, bottom: `test/${key}-bottom.png` }, limits: 'Test registered actual-construction base.' }];
      }))) } };
  });
}

afterEach(() => {
  vi.doUnmock('../src/onboarded-garments.generated');
  vi.doUnmock('../src/outfit-photo-templates.json');
  vi.resetModules();
});

describe('Action-installed mandarin construction', () => {
  it('does not install registry descriptors or pending bottoms before an Action', async () => {
    const domain = await import('../src/wardrobe');
    const { onboardedEntries } = await import('../src/onboarded-garments.generated');
    const installed = onboardedEntries.filter(entry => style.garments.some(descriptor => descriptor.id === entry.garment.id));
    expect(domain.mandarinTops().map(garment => garment.id)).toEqual(installed.map(entry => entry.garment.id));
    expect(domain.mandarinCombinations()).toHaveLength(installed.length * domain.mandarinBottoms().length);
    for (const descriptor of style.garments) {
      const isInstalled = installed.some(entry => entry.garment.id === descriptor.id);
      expect(domain.wardrobe.some(garment => garment.id === descriptor.id)).toBe(isInstalled);
      expect(domain.validOutfit({ topId: descriptor.id, bottomId: 'black-cargos' })).toBe(isInstalled);
    }
    const { fashionDirections } = await import('../src/fashion');
    expect(fashionDirections.some(direction => direction.id === style.styleId)).toBe(installed.length > 0);
  });

  it('admits only standalone untucked exact pairs across actual denim/carpenter/pleated classifications', async () => {
    await installMockEntries();
    const domain = await import('../src/wardrobe');
    const bottoms = domain.mandarinBottoms();
    expect(bottoms.length).toBeGreaterThan(0);
    expect(bottoms.some(bottom => bottom.model === 'cargo-jogger')).toBe(false);
    expect(bottoms.filter(bottom => bottom.model === 'cargo').every(bottom => bottom.texture === 'denim')).toBe(true);
    const looks = domain.mandarinCombinations();
    expect(looks).toHaveLength(style.garments.length * bottoms.length);
    expect(new Set(looks.map(domain.outfitKey)).size).toBe(looks.length);
    for (const look of looks) {
      expect(domain.validOutfit(look)).toBe(true);
      expect(domain.validOutfit({ ...look, tuck: 'untucked' })).toBe(true);
      expect(domain.outfitKey({ ...look, tuck: 'untucked' })).toBe(`${look.topId}--${look.bottomId}`);
      expect(domain.outfitTuck(look)).toBe('untucked');
      expect(domain.outfitMode(look)).toBe('mandarin');
      expect(domain.outfitGarmentIds(look)).toEqual([look.topId, look.bottomId]);
      for (const invalid of [{ tuck: 'tucked' }, { layered: true }, { layered: false },
        { shortSleeveColor: 'charcoal' }, { outerId: 'navy-corduroy-shacket' }, { bottomId: 'black-cargo-joggers' }]) {
        expect(domain.validOutfit({ ...look, ...invalid })).toBe(false);
      }
      expect(domain.describeOutfit(look).score).toBe(0);
    }
    expect(domain.recommendations().some(look => domain.outfitMode(look) === 'mandarin')).toBe(false);
  });

  it('joins every installed exact key through Styles, catalogue and actual-construction templates', async () => {
    await installMockEntries();
    const domain = await import('../src/wardrobe');
    const { outfitCatalogue } = await import('../src/outfit-catalogue');
    const { photoTemplateFor } = await import('../src/outfit-template');
    const { fashionDirections, fashionShirts, fashionTrouserColours } = await import('../src/fashion');
    const { wardrobeCounts } = await import('./wardrobe-counts');
    const selected = fashionDirections.find(direction => direction.id === style.styleId)!;
    expect(selected.name).toBe('Mandarin Collar Full Sleeve Shirts');
    expect(selected.variants).toHaveLength(4);
    expect(fashionShirts(selected).map(garment => garment.id).sort()).toEqual(style.garments.map(garment => garment.id).sort());
    expect(fashionTrouserColours(selected, 'cargo-jogger')).toEqual([]);
    const catalogue = outfitCatalogue();
    const recipes = catalogue.flatMap(group => group.variants).filter(recipe => recipe.mode === 'mandarin');
    expect(recipes).toHaveLength(style.garments.length * domain.mandarinBottoms().length);
    for (const recipe of recipes) {
      expect(recipe.supportedByApp).toBe(true);
      expect(recipe.hem).toBe('untucked');
      expect(recipe.privateOutfitKeys).toEqual([recipe.garmentIds.join('--')]);
      const construction = style.garments.find(garment => garment.id === recipe.garmentIds[0])!.construction;
      const kind = domain.getGarment(recipe.garmentIds[1]).model === 'pleated-jogger' ? 'pleated' : 'jeans';
      expect(photoTemplateFor(recipe).family).toBe(`mandarin-${construction}-${kind}`);
    }
    expect(wardrobeCounts.mandarinLooks).toBe(recipes.length);
    expect(wardrobeCounts.garments).toBe(domain.wardrobe.length);
    expect(wardrobeCounts.groups).toBe(catalogue.length);
  });

  it.each([
    ['brown-mandarin-collar-shirt', 'mandarin-brown-private-v1'],
    ['olive-green-mandarin-collar-shirt', 'valet-fashion-2026-12-24-olive-mandarin-untucked'],
    ['black-mandarin-collar-shirt', 'valet-fashion-mandarin-black-v2-button-through'],
  ])('does not mislabel the new exact %s review as predating cargo denim', async (topId, version) => {
    await installMockEntries({ [topId]: version });
    const { fashionReview } = await import('../src/fashion-score');
    const review = fashionReview({ topId, bottomId: 'black-cargos' });
    expect(review.edition).toBe(version);
    expect(review.points).toEqual([24, 15, 16, 12, 12]);
    expect(review.basis).toBe('Owned pairing / AI editorial');
    expect(review.scope).not.toContain('pre-correction snapshot');
    expect(fashionReview({ topId: 'black-henley', bottomId: 'black-cargos' }).basis)
      .toBe('Owned pairing / denim reassessment pending');
  });

  it('retains the denim warning for an unrecognized Mandarin review instead of exempting the whole family', async () => {
    await installMockEntries();
    const { fashionReview } = await import('../src/fashion-score');
    const review = fashionReview({ topId: 'brown-mandarin-collar-shirt', bottomId: 'black-cargos' });
    expect(review.edition).toBe('test-mandarin-only');
    expect(review.basis).toBe('Owned pairing / denim reassessment pending');
    expect(review.scope).toContain('pre-correction snapshot');
  });

  it('preserves exact private automatic-tool, storage and combination-request identities', async () => {
    await installMockEntries();
    const domain = await import('../src/wardrobe');
    const { fashionDirections, fashionOutfit } = await import('../src/fashion');
    const { initialLife, validateLife, todayPickCandidates } = await import('../src/life');
    const { combinationRequest, matchCollection } = await import('../src/collection-builder');
    const { initialPreferences, loadPreferences } = await import('../src/storage');
    const selected = fashionDirections.find(direction => direction.id === style.styleId)!;
    const variant = selected.variants.find(variant => variant.id === 'mandarin-carpenter-jeans')!;
    const look = fashionOutfit(variant, false, 'charcoal', 'reddish-brown-carpenter-jeans', 'black-mandarin-collar-shirt');
    const key = domain.outfitKey(look);
    const state = initialLife();
    state.ratings[key] = 4;
    state.photos[key] = 'data:image/png;base64,test';
    expect(validateLife(state).ratings[key]).toBe(4);
    expect(todayPickCandidates(state).map(domain.outfitKey)).toContain(key);
    expect(matchCollection([look.bottomId, look.topId])).toEqual(look);
    const request = combinationRequest([look.topId, look.bottomId], 'https://example.test/Valet-de-chambre/', undefined, look);
    expect(request.selection.matchedOutfitKey).toBe(key);
    expect(request.selection.requestedHem).toBe('untucked');
    const preferences = { ...initialPreferences(), outfit: { ...look, tuck: 'untucked' as const }, saved: [{ ...look, id: key }] };
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) }).saved[0].id).toBe(key);
  });

  it('exports the same exact outfit, saved rating, assessment and held recommendation independently', async () => {
    await installMockEntries();
    const domain = await import('../src/wardrobe');
    const { fashionDirections, fashionOutfit } = await import('../src/fashion');
    const { initialLife } = await import('../src/life');
    const { preferenceExport } = await import('../src/preferences-export');
    const { initialPreferences } = await import('../src/storage');
    const selected = fashionDirections.find(direction => direction.id === style.styleId)!;
    const variant = selected.variants.find(variant => variant.id === 'mandarin-carpenter-jeans')!;
    const look = fashionOutfit(variant, false, 'charcoal', 'reddish-brown-carpenter-jeans', 'black-mandarin-collar-shirt');
    const key = domain.outfitKey(look);
    const state = initialLife();
    state.ratings[key] = 4;
    state.photos[key] = 'data:image/png;base64,test';
    const preferences = { ...initialPreferences(), outfit: { ...look, tuck: 'untucked' as const }, saved: [{ ...look, id: key }] };
    const exported = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] });
    const choice = exported.outfitChoices.find(choice => choice.key === key)!;
    expect(choice.template?.style).toBe('mandarin-button-through-jeans');
    expect(choice.fashionAssessment.edition).toBe('test-mandarin-only');
    expect(choice.personalRating).toBe(4);
    expect(choice.recommendation.rank).toBe(0);
  });
});
