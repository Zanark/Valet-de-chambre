import { expect } from 'vitest';
import { eepyGraphicTeeId } from '../src/graphic-tees-data';
import type { OutfitVariant } from '../src/outfit-catalogue';
import { outfitTemplate, photographicPreviewPending, photoTemplateFor } from '../src/outfit-template';

const preview = { status: 'graphic-product-only', sourcePhoto: null, artwork: [], generatedImageFiles: 0 };

export const isEepyProductOnly = (ids: readonly string[]) => ids.includes(eepyGraphicTeeId);

export function expectEepyProductOnly(recipe: OutfitVariant): boolean {
  if (!isEepyProductOnly(recipe.garmentIds)) return false;
  expect(recipe).toMatchObject({ supportedByApp: true, images: null, modelPreview: preview });
  expect(photographicPreviewPending(recipe)).toBe(true);
  const html = outfitTemplate(recipe);
  expect(html).toContain('No worn preview was requested');
  expect(html).not.toContain('<canvas');
  expect(() => photoTemplateFor(recipe)).toThrow('No worn preview was requested');
  return true;
}

export function expectEepyProductOnlyExport(value: { template: unknown; modelPreview: unknown }) {
  expect(value).toMatchObject({ template: null, modelPreview: preview });
}
