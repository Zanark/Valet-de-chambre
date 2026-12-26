import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { combinationRequest } from '../src/collection-builder';
import { initialLife, rateOutfit } from '../src/life';
import { boardForOutfit } from '../src/outfit-boards';
import { suppliedWornPreview } from '../src/outfit-catalogue';
import { outfitPreviewFor } from '../src/outfit-preview';
import { outfitQuickLook } from '../src/outfit-template';
import { preferenceExport } from '../src/preferences-export';
import { initialPreferences } from '../src/storage';
import { hasOutfitArtwork, outfitGarmentIds, outfitKey, validOutfit } from '../src/wardrobe';
import { suppliedTraditionalPhotos } from './fixtures/supplied-traditional-photos';

it('routes each supplied Traditional Wear image to its exact outfit and both exports without converting it to an editorial', () => {
  const privateData = initialLife();
  const choices = suppliedTraditionalPhotos.map(({ outfit, garmentIds, key, hash }, index) => {
    const rating = index % 5 + 1;
    expect(validOutfit(outfit)).toBe(true);
    expect(outfitKey(outfit)).toBe(key);
    expect(outfitGarmentIds(outfit)).toEqual(garmentIds);
    expect(hasOutfitArtwork(outfit)).toBe(false);
    rateOutfit(privateData, outfit, rating);

    const board = boardForOutfit(outfit)!;
    const supplied = suppliedWornPreview(board)!;
    expect(board.key).toBe(`${garmentIds.join('--')}--untucked`);
    expect(supplied).toMatchObject({ sourceSHA256: hash, hem: 'untucked', width: 864, height: 1152, garmentIds, generatedImageFiles: 0 });
    expect(supplied.image.revision).toBe(hash.slice(0, 12));
    const bytes = readFileSync(supplied.image.repositoryPath);
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(hash);
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([864, 1152]);
    expect(outfitPreviewFor(outfit)).toMatchObject({ kind: 'supplied-reference', recipe: { key: board.key } });
    expect(outfitQuickLook(board)).toContain(`data-supplied-worn-key="${board.key}"`);
    expect(outfitQuickLook(board)).not.toContain('<canvas');
    expect(board.board.pieces.every(piece => piece.image.webPath !== supplied.image.webPath)).toBe(true);
    expect(suppliedWornPreview(boardForOutfit({ ...outfit, tuck: 'tucked' }))).toBeUndefined();
    expect(suppliedWornPreview(boardForOutfit({ ...outfit, outerId: 'navy-corduroy-shacket' }))).toBeUndefined();
    expect(combinationRequest(garmentIds, 'https://example.com/Valet-de-chambre/', undefined, outfit)).toMatchObject({
      selection: { garmentIds, matchedOutfitKey: key, requestedHem: 'untucked' },
      modelPreview: supplied, template: null,
    });
    return { key, rating, supplied };
  });

  const handoff = preferenceExport({ preferences: initialPreferences(), privateData, session: {}, storageWarnings: [] });
  for (const { key, rating, supplied } of choices) {
    expect(handoff.outfitChoices.find(choice => choice.key === key)).toMatchObject({
      personalRating: rating, artworkAvailable: false, modelPreview: supplied, template: null,
    });
  }
});

it('never borrows a supplied photograph when a different bottom or accessory is selected', () => {
  for (const outfit of [
    { topId: 'cyan-silver-dupatta-kurta', bottomId: 'cyan-silver-dupatta-trousers', accessoryId: null },
    { topId: 'black-kurta', bottomId: 'cyan-silver-dupatta-trousers', accessoryId: 'silver-gray-dupatta' },
    { topId: 'gold-accents-kurta', bottomId: 'gold-accents-trousers', accessoryId: 'silver-gray-dupatta' },
    { topId: 'gold-accents-kurta', bottomId: 'cyan-silver-dupatta-trousers' },
  ] as const) {
    expect(outfitPreviewFor(outfit).kind).toBe('template');
    expect(suppliedWornPreview(boardForOutfit(outfit))).toBeUndefined();
  }
});
