import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import style from '../src/mandarin-style.json' with { type: 'json' };
import oliveColour from '../src/olive-mandarin-colour.json' with { type: 'json' };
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
        ...(descriptor.texture ? { texture: descriptor.texture as Garment['texture'] } : {}),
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
}

afterEach(() => {
  vi.doUnmock('../src/onboarded-garments.generated');
  vi.resetModules();
});

describe('Action-installed mandarin construction', () => {
  it('keeps ivory-slub short-popover photographs distinct and rejects losing its actual texture identity', async () => {
    await installMockEntries();
    const domain = await import('../src/wardrobe');
    const id = 'light-brown-slub-mandarin-shirt';
    const top = domain.getGarment(id);
    const look = { topId: id, bottomId: 'black-cargos' };
    expect(domain.validOutfit(look)).toBe(true);
    expect(top.texture).toBe('slub');
    delete top.texture;
    expect(domain.validOutfit(look)).toBe(false);
    top.texture = 'slub';
    const registry = await vi.importActual<{ default: Record<string, { masks: { top?: string; bottom?: string }; limits: string }> }>('../src/outfit-photo-templates.json');
    for (const kind of ['jeans', 'pleated']) {
      const base = registry.default[`mandarin-short-slub-popover-${kind}`];
      expect(base.masks.top).toBeUndefined();
      expect(base.masks.bottom).toBeTruthy();
      expect(base.limits).toContain('ivory streaks');
      expect(base.limits).toContain('UNMASKED');
    }
  });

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
    const { photoTemplateFor, outfitPreviewNotes } = await import('../src/outfit-template');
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
      const kind = domain.getGarment(recipe.garmentIds[1]).model === 'pleated-jogger' ? 'pleated' : 'jeans';
      const descriptor = style.garments.find(garment => garment.id === recipe.garmentIds[0])!;
      const template = photoTemplateFor(recipe);
      expect(template.family).toBe(`mandarin-${descriptor.construction}${descriptor.fixedTop ? `-${kind}` : ''}`);
      if (descriptor.previewLimits) {
        expect(template.limits).toContain(descriptor.previewLimits);
        expect(outfitPreviewNotes(recipe).join(' ')).toContain(descriptor.previewLimits);
      }
    }
    expect(wardrobeCounts.mandarinLooks).toBe(recipes.length);
    expect(wardrobeCounts.garments).toBe(domain.wardrobe.length);
    expect(wardrobeCounts.groups).toBe(catalogue.length);
  });

  it('does not mislabel any new exact Mandarin review as predating cargo denim', async () => {
    const versions = {
      'brown-mandarin-collar-shirt': 'mandarin-brown-private-v1',
      'black-mandarin-collar-shirt': 'valet-fashion-mandarin-black-v2-button-through',
      'dark-maroon-mandarin-collar-shirt': 'valet-fashion-dark-maroon-mandarin-v1',
      'light-brown-slub-mandarin-shirt': 'light-brown-ivory-slub-v1',
      'navy-striped-mandarin-shirt': 'navy-grouped-stripe-mandarin-v1',
      'baby-pink-textured-mandarin-shirt': 'valet-fashion-baby-pink-basketweave-v1',
      'mint-mandarin-popover-shirt': 'valet-fashion-v48-mint-mandarin-popover',
    };
    await installMockEntries(versions);
    const { fashionReview } = await import('../src/fashion-score');
    for (const [topId, version] of Object.entries(versions)) {
      const review = fashionReview({ topId, bottomId: 'black-cargos' });
      expect(review.edition, topId).toBe(version);
      expect(review.points, topId).toEqual([24, 15, 16, 12, 12]);
      expect(review.basis, topId).toBe('Owned pairing / AI editorial');
      expect(review.scope, topId).not.toContain('pre-correction snapshot');
    }
    expect(fashionReview({ topId: 'black-henley', bottomId: 'black-cargos' }).basis)
      .toBe('Owned pairing / denim reassessment pending');
  });

  it('routes all fifteen corrected olive looks through brown-cut full-button bases without changing private keys, immutable request facts or eligibility', async () => {
    await installMockEntries();
    const domain = await import('../src/wardrobe');
    const { fashionReview } = await import('../src/fashion-score');
    const { onboardedEntries } = await import('../src/onboarded-garments.generated');
    const { outfitCatalogue } = await import('../src/outfit-catalogue');
    const { photoTemplateFor } = await import('../src/outfit-template');
    const original = onboardedEntries.find(entry => entry.garment.id === oliveColour.garmentId)!;
    expect(original.garment.color).toBe('#292d25');
    expect(domain.getGarment(oliveColour.garmentId).color).toBe(oliveColour.color);
    const looks = domain.mandarinCombinations().filter(look => look.topId === oliveColour.garmentId
      && look.bottomId in oliveColour.reviews);
    expect(looks.map(look => look.bottomId).sort()).toEqual(Object.keys(oliveColour.reviews).sort());
    const recipes = outfitCatalogue().flatMap(group => group.variants);
    for (const look of looks) {
      const key = domain.outfitKey(look);
      expect(key).toBe(`${oliveColour.garmentId}--${look.bottomId}`);
      const review = fashionReview(look);
      expect(review.edition).toBe(oliveColour.edition.version);
      expect(review.total).toBe(review.points.reduce((sum, point) => sum + point, 0));
      expect(review.scope).not.toContain('pre-correction snapshot');
      const recommendation = domain.describeOutfit(look);
      expect(recommendation.status).toBe(original.compositions[key].recommendation.status);
      expect(recommendation.score).toBe(original.compositions[key].recommendation.score);
      expect(recommendation.focalPoint).toContain('full line of light buttons');
      const recipe = recipes.find(recipe => recipe.garmentIds.join('--') === key)!;
      const kind = domain.getGarment(look.bottomId).model === 'pleated-jogger' ? 'pleated' : 'jeans';
      const template = photoTemplateFor(recipe);
      expect(template.photo).toBe(`editorial/templates/mandarin/olive-full-button-${kind}-v3.webp`);
      expect(template.family).toBe('mandarin-button-through');
    }
    expect(domain.getGarment('mint-mandarin-popover-shirt').color)
      .toBe(style.garments.find(garment => garment.id === 'mint-mandarin-popover-shirt')!.color);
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

  describe('private handoff', () => {
    async function loadFixture() {
      await installMockEntries();
      const { outfitKey } = await import('../src/wardrobe');
      const { fashionDirections, fashionOutfit } = await import('../src/fashion');
      const { initialLife } = await import('../src/life');
      const { preferenceExport } = await import('../src/preferences-export');
      const { initialPreferences } = await import('../src/storage');
      return { outfitKey, fashionDirections, fashionOutfit, initialLife, preferenceExport, initialPreferences };
    }

    let fixture: Awaited<ReturnType<typeof loadFixture>>;
    beforeAll(async () => { fixture = await loadFixture(); });

    it('exports the same exact outfit, saved rating, assessment and held recommendation independently', () => {
      const { outfitKey, fashionDirections, fashionOutfit, initialLife, preferenceExport, initialPreferences } = fixture;
      const selected = fashionDirections.find(direction => direction.id === style.styleId)!;
      const variant = selected.variants.find(variant => variant.id === 'mandarin-carpenter-jeans')!;
      const look = fashionOutfit(variant, false, 'charcoal', 'reddish-brown-carpenter-jeans', 'black-mandarin-collar-shirt');
      const key = outfitKey(look);
      const state = initialLife();
      state.ratings[key] = 4;
      state.photos[key] = 'data:image/png;base64,test';
      const preferences = { ...initialPreferences(), outfit: { ...look, tuck: 'untucked' as const }, saved: [{ ...look, id: key }] };
      const exported = preferenceExport({ preferences, privateData: state, session: {}, storageWarnings: [] });
      const choice = exported.outfitChoices.find(choice => choice.key === key)!;
      expect(choice.template?.style).toBe('mandarin-button-through');
      expect(choice.fashionAssessment?.edition).toBe('test-mandarin-only');
      expect(choice.personalRating).toBe(4);
      expect(choice.recommendation.rank).toBe(0);
    });
  });
});
