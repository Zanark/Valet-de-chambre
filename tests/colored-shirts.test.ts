import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import request from '../onboarding/requests/deep-black-collared-popover-shirt/manifest.json' with { type: 'json' };
import type { OnboardedEntry } from '../src/garment-onboarding';
import { brownStraightJeansId } from '../src/brown-straight-fit-jeans';

const id = request.garment.id;
async function install() {
  vi.resetModules();
  vi.doMock('../src/onboarded-garments.generated', async () => {
    const actual = await vi.importActual<typeof import('../src/onboarded-garments.generated')>('../src/onboarded-garments.generated');
    return { ...actual, onboardedEntries: [...actual.onboardedEntries.filter(entry => entry.garment.id !== id),
      { garment: request.garment, compositions: request.compositions } as OnboardedEntry] };
  });
}
afterEach(() => { vi.doUnmock('../src/onboarded-garments.generated'); vi.resetModules(); });

const joinedModules = () => Promise.all([
  import('../src/wardrobe'), import('../src/outfit-catalogue'), import('../src/outfit-template'),
  import('../src/fashion'), import('../src/life'), import('../src/collection-builder'),
  import('../src/preferences-export'), import('../src/storage'), import('./wardrobe-counts'),
]);

describe('Colored Shirts closed construction', () => {
  it('uses installed entries, never the construction descriptor as ownership', async () => {
    const domain = await import('../src/wardrobe');
    const { onboardedEntries } = await import('../src/onboarded-garments.generated');
    const installed = onboardedEntries.some(entry => entry.garment.id === id);
    expect(domain.coloredShirtTops().filter(top => top.id === id).length).toBe(Number(installed));
    expect(domain.validOutfit({ topId: id, bottomId: 'black-cargos' })).toBe(installed);
  });

  it('keeps both normal hems and exact keys while excluding every jogger and any layer', async () => {
    await install();
    const domain = await import('../src/wardrobe');
    const bottoms = domain.coloredShirtBottoms();
    expect(bottoms.map(bottom => bottom.id)).toContain('blue-grey-carpenter-jeans');
    expect(bottoms.every(bottom => bottom.model === 'jeans' || bottom.model === 'carpenter-jeans'
      || bottom.model === 'cargo' && bottom.texture === 'denim')).toBe(true);
    const looks = domain.coloredShirtCombinations().filter(look => look.topId === id);
    const { onboardedEntries } = await import('../src/onboarded-garments.generated');
    const keys = onboardedEntries.flatMap(entry => Object.keys(entry.compositions))
      .filter(key => key.startsWith(`${id}--`));
    expect(new Set(looks.map(domain.outfitKey))).toEqual(new Set([
      ...keys, `${id}--${brownStraightJeansId}`, `${id}--${brownStraightJeansId}--untucked`,
    ]));
    for (const look of looks) {
      expect(domain.validOutfit(look)).toBe(true);
      expect(domain.outfitMode(look)).toBe('colored-shirts');
      expect(domain.outfitGarmentIds(look)).toEqual([id, look.bottomId]);
      expect(domain.outfitKey(look)).toBe(`${id}--${look.bottomId}${look.tuck === 'untucked' ? '--untucked' : ''}`);
      expect(domain.outfitKey({ ...look, tuck: 'tucked' })).toBe(`${id}--${look.bottomId}`);
      for (const invalid of [{ layered: false }, { layered: true }, { shortSleeveColor: 'charcoal' },
        { outerId: 'navy-corduroy-shacket' }, { bottomId: 'black-pleated-joggers' }, { bottomId: 'black-cargo-joggers' }]) {
        expect(domain.validOutfit({ ...look, ...invalid })).toBe(false);
      }
    }
    expect(domain.recommendations().some(look => look.topId === id)).toBe(false);
  });

  describe('installed export and preview joins', () => {
    let modules: Awaited<ReturnType<typeof joinedModules>>;
    beforeAll(async () => { await install(); modules = await joinedModules(); });
    it('joins exact hems through selectors, boards, assessments, bases, private tools and both exports', () => {
    const [domain, { outfitCatalogue }, { photoTemplateFor },
      { fashionDirections, fashionOutfit, fashionShirts, fashionTrouserColours },
      { initialLife, validateLife, todayPickCandidates }, { combinationRequest, matchCollection },
      { preferenceExport }, { initialPreferences, loadPreferences }, { wardrobeCounts }] = modules;
    const family = fashionDirections.find(direction => direction.id === 'colored-shirts')!;
    expect(family.name).toBe('Business Casual');
    expect(family.variants.map(variant => variant.id)).toEqual([
      'colored-shirts-jeans', 'colored-shirts-cargo', 'colored-shirts-carpenter-jeans', 'business-casual-braces',
    ]);
    expect(fashionShirts(family).map(top => top.id)).toEqual([...domain.coloredShirtTops().map(top => top.id), 'mint-dress-shirt']);
    expect(fashionTrouserColours(family, 'pleated-jogger')).toEqual([]);
    expect(fashionTrouserColours(family, 'cargo-jogger')).toEqual([]);
    const variants = outfitCatalogue().flatMap(group => group.variants).filter(recipe => recipe.mode === 'colored-shirts' && recipe.garmentIds[0] === id);
    expect(variants).toHaveLength(domain.coloredShirtCombinations().filter(look => look.topId === id).length);
    for (const recipe of variants) {
      expect(recipe.supportedByApp).toBe(true);
      expect(recipe.privateOutfitKeys).toEqual([domain.outfitKey(recipe.outfit!)]);
      const base = photoTemplateFor(recipe);
      expect(base.family).toBe(`colored-shirts-popover-${recipe.hem}-jeans`);
      expect(Object.keys(base.masks)).toEqual(['bottom']);
    }
    expect(new Set(variants.map(recipe => photoTemplateFor(recipe).photo)).size).toBe(2);
    const selected = family.variants.find(variant => variant.id === 'colored-shirts-carpenter-jeans')!;
    const look = fashionOutfit(selected, true, 'charcoal', 'blue-grey-carpenter-jeans', id);
    const key = domain.outfitKey(look), state = initialLife();
    state.ratings[key] = 4;
    state.photos[key] = 'data:image/png;base64,test';
    expect(validateLife(state).ratings[key]).toBe(4);
    expect(todayPickCandidates(state).map(domain.outfitKey)).toContain(key);
    expect(matchCollection([look.bottomId, id], look)).toEqual(look);
    const exportedRequest = combinationRequest([id, look.bottomId], 'https://example.test/Valet-de-chambre/', undefined, look);
    expect(exportedRequest.selection.matchedOutfitKey).toBe(key);
    expect(exportedRequest.selection.requestedHem).toBe('untucked');
    const preferences = { ...initialPreferences(), outfit: look, saved: [{ ...look, id: key }] };
    expect(loadPreferences({ getItem: () => JSON.stringify(preferences) }).saved[0].id).toBe(key);
    const exported = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] });
    const choice = exported.outfitChoices.find(choice => choice.key === key)!;
    expect(choice.template?.style).toBe('colored-shirts-popover-untucked-jeans');
    expect(choice.personalRating).toBe(4);
    expect(choice.fashionAssessment?.edition).toBe('valet-fashion-v40-deep-black-collared-popover');
    expect(wardrobeCounts.garments).toBe(domain.wardrobe.length);
    expect(wardrobeCounts.groups).toBe(outfitCatalogue().length);
    });
  });
});
