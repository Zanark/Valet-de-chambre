import { describe, expect, it } from 'vitest';
import { outfitPreviewFor } from '../src/outfit-preview';
import { outfitQuickLook, outfitPreviewNotes, photoTemplateFor, photographicPreviewPending } from '../src/outfit-template';
import { boardForOutfit } from '../src/outfit-boards';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { hasOutfitArtwork, outfitCoverImage, type Outfit } from '../src/wardrobe';
import { konohaLeafId } from '../src/konoha-leaf-data';
import registry from '../src/outfit-photo-templates.json' with { type: 'json' };
import { registeredShirtBases } from '../src/registered-shirt-construction';

describe('main photographic preview selection', () => {
  it('uses the same registered Konoha olive-cargo quick look as Styles for both hems', () => {
    for (const tuck of ['tucked', 'untucked'] as const) {
      const look: Outfit = { topId: konohaLeafId, bottomId: 'olive-cargos', tuck };
      expect(hasOutfitArtwork(look)).toBe(false);
      const preview = outfitPreviewFor(look);
      expect(preview.kind).toBe('template');
      if (preview.kind !== 'template') throw new Error('Expected the registered quick look.');
      expect(preview.recipe).toBe(boardForOutfit(look));
      expect(photoTemplateFor(preview.recipe).photo).toBe(registry[`konoha-leaf-${tuck}-cargo`].photo);
      const art = outfitQuickLook(preview.recipe);
      expect(art).toContain(`data-template-key="${preview.recipe.key}"`);
      expect(art).not.toContain('<img');
      expect(art).not.toContain('template-construction-note');
      expect(art).toContain('aria-description=');
      expect(art).toContain('without top recolouring');
      expect(art).toContain('template-error');
      expect(outfitPreviewNotes(preview.recipe).join(' ')).toContain('without top recolouring');
    }
  });

  it('routes analogous supported unpictured styles by coverage, not an item or trouser allowlist', () => {
    const recipes = outfitCatalogue().flatMap(group => group.variants)
      .filter(recipe => recipe.supportedByApp && recipe.outfit && !recipe.images);
    const photos = new Set([...Object.values(registry).map(base => base.photo),
      ...Object.values(registeredShirtBases).flatMap(base => base ? [base.photo] : [])]);
    const families = new Set<string>();
    for (const recipe of recipes) {
      const preview = outfitPreviewFor(recipe.outfit!);
      if (recipe.modelPreview?.status === 'owner-supplied-worn-reference') {
        expect(preview.kind).toBe('supplied-reference');
        expect(outfitQuickLook(recipe)).toContain('data-supplied-worn-key');
        expect(outfitQuickLook(recipe)).not.toContain('<canvas');
        continue;
      }
      if (recipe.modelPreview?.status === 'sweatpants-board-only') {
        expect(preview).toEqual({ kind: 'garment-board', recipe });
        expect(photographicPreviewPending(recipe)).toBe(true);
        expect(outfitQuickLook(recipe)).not.toContain('<canvas');
        expect(() => photoTemplateFor(recipe)).toThrow('No construction-matched worn preview');
        continue;
      }
      expect(preview.kind, recipe.key).toBe('template');
      if (preview.kind !== 'template') throw new Error(recipe.key);
      expect(preview.recipe.key).toBe(recipe.key);
      if (recipe.modelPreview?.status === 'polo-product-only' || recipe.modelPreview?.status === 'traditional-product-only') {
        expect(photographicPreviewPending(recipe)).toBe(true);
        expect(outfitQuickLook(recipe)).toContain('Garment references only.');
        expect(outfitQuickLook(recipe)).not.toContain('<canvas');
        expect(() => photoTemplateFor(recipe)).toThrow(/No qualified worn (polo|traditional) preview/);
        continue;
      }
      if (photographicPreviewPending(recipe)) {
        if (recipe.garmentIds[0] === 'spider-man-stitched-top') {
          expect(recipe.hem).toBe('tucked');
          expect(outfitQuickLook(recipe)).toContain('Tucked model preview not available');
        } else if (recipe.modelPreview?.status === 'graphic-template-artwork-unavailable') {
          expect(outfitQuickLook(recipe)).toContain('for garment references only');
          expect(() => photoTemplateFor(recipe)).toThrow(/garment references only/);
        } else {
          expect(recipe.modelPreview?.status).toMatch(/^blocked-no-qualified-(full-button|print-preserving)-base$/);
          expect(outfitQuickLook(recipe)).toContain('Model preview unavailable.');
          expect(() => photoTemplateFor(recipe)).toThrow();
        }
        expect(outfitQuickLook(recipe)).not.toContain('<canvas');
        continue;
      }
      const base = photoTemplateFor(preview.recipe);
      if (recipe.mode === 'traditional') {
        expect(recipe.modelPreview).toMatchObject({ status: 'ready-masked-photographic-template', sourcePhoto: base.photo });
        if (recipe.garmentIds[0] === 'cyan-silver-dupatta-kurta' && !recipe.accessoryId) {
          expect(base.photo).toBe('editorial/templates/kurta-accessory-v1/aqua-mint-plain.webp');
        } else expect(base.photo).toMatch(/^editorial\/templates\/traditional-v1\/[^/]+\.webp$/);
      } else expect(photos.has(base.photo), recipe.key).toBe(true);
      families.add(base.family);
    }
    expect(families.size).toBeGreaterThan(10);
    expect(recipes.some(recipe => recipe.garmentIds[0] === konohaLeafId)).toBe(true);
    expect(recipes.some(recipe => recipe.mode === 'sweatshirt')).toBe(true);
    expect(recipes.some(recipe => recipe.mode === 'layered')).toBe(true);
  });

  it('keeps exact existing editorials ahead of templates, including their visible failure contract', () => {
    const look: Outfit = { topId: 'white-tee', bottomId: 'black-cargos' };
    expect(hasOutfitArtwork(look)).toBe(true);
    expect(outfitPreviewFor(look)).toEqual({ kind: 'editorial', image: outfitCoverImage(look) });
    const recipe = boardForOutfit(look)!;
    const art = outfitQuickLook(recipe);
    expect(art).toContain('data-editorial-key=');
    expect(art).toContain('Model editorial unavailable. No template substituted');
    expect(art).not.toContain('<canvas');
    expect(art).not.toContain('data-template-key=');
    expect(outfitPreviewNotes(recipe).join(' ')).toContain('published model editorial');
  });

  it('does not invent an editorial URL for an unsupported composition', () => {
    expect(outfitPreviewFor({ topId: konohaLeafId, bottomId: 'black-cargo-joggers' }))
      .toEqual({ kind: 'unavailable' });
  });
});
