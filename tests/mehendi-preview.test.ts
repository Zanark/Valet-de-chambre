import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { combinationRequest } from '../src/collection-builder';
import { initialLife, rateOutfit } from '../src/life';
import { boardForOutfit } from '../src/outfit-boards';
import { suppliedWornPreview } from '../src/outfit-catalogue';
import { outfitPreviewFor } from '../src/outfit-preview';
import { outfitPreviewNotes } from '../src/outfit-template';
import { preferenceExport } from '../src/preferences-export';
import { initialPreferences } from '../src/storage';
import { hasOutfitArtwork, outfitKey, type Outfit } from '../src/wardrobe';

const topId = 'mehendi-kurta';
const dupattaId = 'silver-gray-dupatta';
const linenId = 'cyan-silver-dupatta-trousers';
const beigeId = 'beige-pleated-joggers';
const blackId = 'black-pleated-joggers';

const plainBeige = ['mehendi-kurta-beige-pleated-joggers-v1', 'abd4b359c5712c15a694006a3db5bce2711dc9d7e283f28ae2f3d94ee1585fc5', 864, 1152] as const;
const plainBlack = ['mehendi-kurta-black-pleated-joggers-worn-v1', '1ae4a94427d36f5681fce73c7cbcde21ee837cf4602855145f95a6e629facede', 864, 1152] as const;
const palePanel = ['mehendi-kurta-silver-dupatta-pale-bottom-owner-5fb16e0b8807', '5fb16e0b880708cefbb07179cabdf1fffcff8250ade3410fd3f98983d9153e9c', 672, 756] as const;
const blackPanel = ['mehendi-kurta-silver-dupatta-black-bottom-owner-41333406f212', '41333406f212b3543e6634cfd62ac4a4013078560d23c6d0c175e703135aa5a7', 672, 756] as const;

it('shares only the named Mehendi photos without sharing boards, ratings, or export keys', { timeout: 10_000 }, () => {
  const privateData = initialLife();
  const choices = [
    [linenId, null, plainBeige, 'differ from the selected Silver-Grey Linen Trousers'],
    [beigeId, null, plainBeige, 'cream and tapered'],
    [blackId, null, plainBlack, 'without the dupatta'],
    [linenId, dupattaId, palePanel, 'differ from the selected Silver-Grey Linen Trousers'],
    [beigeId, dupattaId, palePanel, 'differ from the selected Beige Pleated Joggers'],
    [blackId, dupattaId, blackPanel, 'Unchanged right panel'],
  ] as const;

  const expected = choices.map(([bottomId, accessoryId, [filename, hash, width, height], note], index) => {
    const outfit: Outfit = { topId, bottomId, ...(accessoryId ? { accessoryId } : {}) };
    const garmentIds = accessoryId ? [topId, accessoryId, bottomId] : [topId, bottomId];
    const key = `${topId}--${bottomId}${accessoryId ? `--accessory-${accessoryId}` : ''}`;
    const boardKey = `${garmentIds.join('--')}--untucked`;
    const webPath = `editorial/styling/${filename}.png`;
    const rating = index % 5 + 1;
    expect(outfitKey(outfit)).toBe(key);
    expect(hasOutfitArtwork(outfit)).toBe(false);
    rateOutfit(privateData, outfit, rating);

    const recipe = boardForOutfit(outfit)!;
    expect(recipe).toMatchObject({ key: boardKey, privateOutfitKeys: [key], garmentIds, layerOrder: garmentIds.slice(0, -1), images: null });
    expect(recipe.board.pieces.map(piece => piece.garmentId)).toEqual(garmentIds);
    expect(recipe.board.pieces.some(piece => piece.image.webPath === webPath)).toBe(false);
    const supplied = suppliedWornPreview(recipe)!;
    expect(supplied).toMatchObject({
      sourcePhoto: webPath, sourceSHA256: hash, width, height, garmentIds, hem: 'untucked', generatedImageFiles: 0,
      image: { webPath, repositoryPath: `public/${webPath}`, revision: hash.slice(0, 12) },
    });
    const bytes = readFileSync(supplied.image.repositoryPath);
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(hash);
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([width, height]);
    expect(outfitPreviewFor(outfit)).toMatchObject({ kind: 'supplied-reference', recipe: { key: boardKey } });
    expect(outfitPreviewNotes(recipe).join(' ')).toContain(note);
    expect(combinationRequest(garmentIds, 'https://example.com/Valet-de-chambre/', undefined, outfit)).toMatchObject({
      selection: { garmentIds, matchedOutfitKey: key, requestedHem: 'untucked', layerOrder: garmentIds.slice(0, -1),
        ...(accessoryId ? { accessoryId, requestedOutfitKey: key } : {}) },
      modelPreview: supplied, template: null,
    });
    return { key, rating, supplied, garmentIds };
  });

  const handoff = preferenceExport({ preferences: initialPreferences(), privateData, session: {}, storageWarnings: [] });
  for (const { key, rating, supplied, garmentIds } of expected) {
    expect(handoff.outfitChoices.find(choice => choice.key === key)).toMatchObject({
      garmentIds, combinationKey: garmentIds.join('--'), personalRating: rating, artworkAvailable: false,
      modelPreview: supplied, template: null,
    });
  }
});
