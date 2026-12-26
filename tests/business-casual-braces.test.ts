import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { businessCasualBraces } from '../src/business-casual-braces-data';
import { combinationRequest, garmentLooks, matchCollection } from '../src/collection-builder';
import { garmentCollectionType, matchesCollection } from '../src/collection-filters';
import { editorialPath, editorialRevision } from '../src/editorial-assets';
import { fashionEvidence, fashionEvidenceRevision } from '../src/fashion-evidence';
import { initialLife, rateCombination, rateOutfit, todayPickCandidates, validateLife } from '../src/life';
import { boardForOutfit, outfitBoard } from '../src/outfit-boards';
import { garmentCombinationKey } from '../src/outfit-catalogue';
import { outfitImageCoverage } from '../src/outfit-image-coverage';
import { outfitPreviewFor } from '../src/outfit-preview';
import { outfitQuickLook, photoTemplateFor } from '../src/outfit-template';
import { preferenceExport } from '../src/preferences-export';
import { initialPreferences } from '../src/storage';
import { getGarment, hasOutfitArtwork, outfitCombinations, outfitEditorialTitle, outfitGarmentIds, outfitKey, outfitTuck, validOutfit } from '../src/wardrobe';
import products from '../src/business-casual-braces-products.json' with { type: 'json' };

const ids = ['mint-dress-shirt', 'teal-checked-necktie', 'black-clip-on-braces', 'charcoal-tailored-trousers'];
const look = { topId: ids[0], bottomId: ids[3] };
const key = 'mint-dress-shirt--charcoal-tailored-trousers';
const groupKey = ids.join('--');
const recipe = boardForOutfit(look)!;
const sha = (path: string) => createHash('sha256').update(readFileSync(`public/${path}`)).digest('hex');
const photo = 'editorial/styling/business-casual-braces-v1.png';

describe('Business Casual tie-and-suspenders set', () => {
  it('enumerates one exact tucked outfit, requires all four pieces and inventories the accessories separately', () => {
    expect(outfitCombinations().filter(outfit => outfitGarmentIds(outfit).some(id => ids.includes(id))).map(outfitKey))
      .toEqual([key]);
    expect(outfitTuck(look)).toBe('tucked');
    expect(validOutfit({ ...look, tuck: 'untucked' })).toBe(false);
    expect(validOutfit({ ...look, layered: true })).toBe(false);
    expect(validOutfit({ ...look, outerId: 'navy-corduroy-shacket' })).toBe(false);
    expect(validOutfit({ ...look, bottomId: 'blue-jeans' })).toBe(false);
    expect(validOutfit({ ...look, topId: 'white-tee' })).toBe(false);
    expect(matchCollection([...ids].reverse())).toEqual(look);
    for (const id of ids) {
      expect(matchCollection(ids.filter(piece => piece !== id))).toBeUndefined();
      expect(garmentLooks(id).map(outfitKey)).toEqual([key]);
    }
    for (const id of ids.slice(1, 3)) {
      const accessory = getGarment(id);
      expect(matchesCollection(accessory, 'accessory', 'business-casual-accessories')).toBe(true);
      expect(matchesCollection(accessory, 'top', 'all')).toBe(false);
    }
    expect(garmentCollectionType(getGarment(ids[3]))).toBe('tailored-trousers');
    expect(outfitEditorialTitle(look)).toBe('Mint Shirt, Tie and Suspenders');
  });

  it('keeps the published evidence fingerprint for the rename, not for changes to garment facts or styling', () => {
    const evidence = fashionEvidence(look);
    expect(evidence.garments.map(piece => piece.role)).toEqual(['top', 'necktie', 'suspenders', 'bottom']);
    expect(evidence.garments[2]).toMatchObject({ id: ids[2], name: 'Black Clip-on Suspenders' });
    const revision = fashionEvidenceRevision(evidence);
    expect(revision).toBe('c0e5f0a58fd01ba1');
    const differentColour = evidence.garments.map(piece => piece.id === ids[2] ? { ...piece, color: '#663346' } : piece);
    expect(fashionEvidenceRevision({ ...evidence, garments: differentColour })).not.toBe(revision);
    expect(fashionEvidenceRevision({ ...evidence, styling: `${evidence.styling} The tie is removed.` })).not.toBe(revision);
  });

  it('routes the unchanged source photo and separate product crops without counting the photo as a new editorial', () => {
    expect(sha(photo)).toBe('d0c5061177681106a5d9fd1c138b4b7c0832dad2b92843cdf1596e5071c3cc51');
    expect(editorialPath(businessCasualBraces.photo.name)).toBe(photo);
    expect(editorialRevision(businessCasualBraces.photo.name)).toBe('d0c506117768');
    expect(hasOutfitArtwork(look)).toBe(false);
    expect(outfitPreviewFor(look)).toMatchObject({ kind: 'supplied-reference', recipe: { garmentIds: ids, images: null } });
    expect(recipe.modelPreview).toMatchObject({ status: 'owner-supplied-worn-reference', sourcePhoto: photo, generatedImageFiles: 0 });
    expect(outfitQuickLook(recipe)).toContain(`${photo}?v=d0c506117768`);
    expect(outfitQuickLook(recipe)).not.toContain('<canvas');
    expect(() => photoTemplateFor(recipe)).toThrow('does not use a recoloured template');
    for (const product of products.garments) {
      const { path, sha256 } = product.editions.outlined;
      expect(sha(path)).toBe(sha256);
      expect(editorialPath(`garments/outlined/${product.id}`)).toBe(path);
    }
    const board = outfitBoard(recipe, id => id === ids[1] ? 'data:image/jpeg;base64,AAAA' : undefined);
    expect(board).toContain('data:image/jpeg;base64,AAAA');
    expect(board).toContain('>Necktie<');
    expect(board).toContain('>Suspenders<');
    expect(board).not.toContain(photo);
  });

  it('keeps the fixed combination rateable and exports the original photo and all four ordered references', () => {
    const state = initialLife();
    rateOutfit(state, look, 4);
    rateCombination(state, groupKey, 5);
    const restored = validateLife(JSON.parse(JSON.stringify(state)));
    expect(restored.ratings).toEqual({ [key]: 4 });
    expect(restored.combinationRatings).toEqual({ [groupKey]: 5 });
    expect(garmentCombinationKey(look)).toBe(groupKey);
    expect(todayPickCandidates(restored).map(outfitKey)).toContain(key);
    const base = 'https://example.com/Valet-de-chambre/';
    const request = combinationRequest([...ids].reverse(), base, undefined, look);
    expect(request).toMatchObject({
      selection: { garmentIds: ids, requestedHem: 'tucked', matchedOutfitKey: key, layerOrder: ids.slice(0, -1) },
      template: null,
      modelPreview: { status: 'owner-supplied-worn-reference', sourcePhoto: photo },
    });
    expect(request.selection.pieces.map(piece => piece.id)).toEqual(ids);
    expect(request.selection.pieces[2].name).toBe('Black Clip-on Suspenders');
    expect(request.selection.pieces.map(piece => piece.reference.url)).toEqual(ids.map(id => {
      const asset = products.garments.find(product => product.id === id)!.editions.outlined;
      return `${base}${asset.path}?v=${asset.sha256.slice(0, 12)}`;
    }));
    const preferences = initialPreferences();
    preferences.saved.push({ ...look, id: 'existing-business-casual' });
    const handoff = preferenceExport({ preferences, privateData: restored, session: {}, storageWarnings: [] });
    expect(handoff.preferences.saved).toEqual(preferences.saved);
    expect(handoff.inventory.find(piece => piece.id === ids[2])?.name).toBe('Black Clip-on Suspenders');
    expect(handoff.outfitChoices.find(choice => choice.key === key)).toMatchObject({
      garmentIds: ids, saved: true, personalRating: 4, effectivePersonalRating: 5, artworkAvailable: false,
      label: expect.stringContaining('Black Clip-on Suspenders'),
      recommendation: { title: 'Mint Shirt, Tie and Suspenders' },
      template: null, modelPreview: request.modelPreview,
    });
    const coverage = outfitImageCoverage();
    expect(coverage.combinations.find(choice => choice.key === `${groupKey}--tucked`)).toMatchObject({
      name: 'Mint Shirt, Tie and Suspenders',
      styling: expect.stringContaining('black clip-on suspenders'),
      garmentIds: ids, privateOutfitKeys: [key],
      garments: expect.arrayContaining([{ id: ids[2], name: 'Black Clip-on Suspenders' }]),
      modelPreview: { sourcePhoto: photo, sourceSHA256: businessCasualBraces.photo.sha256 },
    });
  });
});
