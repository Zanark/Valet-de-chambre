import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import registry from '../../src/outfit-photo-templates.json' with { type: 'json' };
import { konohaLeafId as id } from '../../src/konoha-leaf-data';
import { blueIvoryCheckId } from '../../src/blue-ivory-check';
import oliveCheck from '../../src/olive-check-style.json' with { type: 'json' };
import { shacketCombinations } from '../../src/wardrobe';
import { oliveRibbedShacketId } from '../../src/olive-ribbed-shacket-data';
import { wardrobeCounts } from '../wardrobe-counts';
import { boardCard, bounds, click, enter, expectPreviewNotes, openOptions, openStyle } from './viewport-helpers';

const laterOuters = new Set([blueIvoryCheckId, oliveCheck.garment.id, oliveRibbedShacketId]);
const additionalLooks = shacketCombinations().filter(look => look.topId === id && laterOuters.has(look.outerId ?? ''));
// Each ordinary bottom has one standalone board with both hems and five original shacket boards.
const originalBoards = wardrobeCounts.ordinaryBottoms * (1 + 5);
const originalChoices = wardrobeCounts.ordinaryBottoms * (2 + 5);

test('konoha-leaf-long-sleeve onboarding retains multicolour panels across all nine routes, selectors, saved hems and exports', async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await click(page, page.locator('[data-category="top"]'));
  await page.locator('#search').fill('embroidered Konoha');
  const product = page.locator(`#garments [data-garment="${id}"]`);
  await expect(product).toHaveCount(1);
  await expect(product.locator('.garment-info')).toHaveText('Konoha Leaf oversized full-sleeve T-shirt');
  await expect(product.locator('.garment-info > :not(strong)')).toHaveCount(0);
  await expect(product.locator('img')).toHaveAttribute('src', /outlined\/konoha-leaf-long-sleeve\.webp\?v=[a-f0-9]{12}$/);
  await expect.poll(() => product.locator('img').evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  await click(page, product);
  await expect(page.locator(`[data-selected-piece="${id}"]`)).toHaveCount(1);
  const full = await openStyle(page, 'minimal');
  await expect(full.locator(`[data-gallery-top=minimal] option[value="${id}"]`)).toHaveCount(1);
  const skater = await openStyle(page, 'grunge');
  await expect(skater.locator(`[data-gallery-top=grunge] option[value="${id}"]`)).toHaveCount(0);
  const shacket = await openStyle(page, 'autumn-shacket');
  await expect(shacket.locator(`[data-gallery-top=autumn-shacket] option[value="${id}"]`)).toHaveCount(1);
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption(id);
  await expect(page.locator('#boards-count')).toContainText(`${originalBoards + additionalLooks.length} of`);
  await expect(page.locator('#board-grid canvas')).toHaveCount(0);
  for (const [bottom, suffix] of [['blue-jeans', 'jeans'], ['black-cargos', 'cargo'], ['grey-pleated-joggers', 'pleated']]) {
    for (const hem of ['tucked', 'untucked', 'shacket']) {
      const key = hem === 'shacket' ? `${id}--navy-corduroy-shacket--${bottom}--layered` : `${id}--${bottom}--${hem}`;
      const initial = hem === 'shacket' ? key : `${id}--${bottom}--tucked`;
      await click(page, await boardCard(page, initial));
      if (hem === 'untucked') await page.locator('#board-variant').selectOption(key);
      const preview = page.locator('#board-detail [data-template-key]');
      await expect(preview).toHaveAttribute('data-template-family', `konoha-leaf-${hem}-${suffix}`);
      await expect(preview).toHaveAttribute('data-template-ready', 'true');
      await expect(preview.locator('.template-construction-note')).toHaveCount(0);
      await expectPreviewNotes(page, page.locator('#board-score button'), 'without top recolouring');
      const template = (registry as Record<string, { photo: string; masks: { top?: string; bottom?: string; outer?: string } }>)[`konoha-leaf-${hem}-${suffix}`];
      expect(template.masks.top).toBeUndefined();
      const untouched = await preview.evaluate(async (element, registered) => {
        const canvas = element.querySelector('canvas')!;
        const width = canvas.width, height = canvas.height;
        const decode = async (path: string) => {
          const image = new Image(); image.crossOrigin = 'anonymous'; image.src = new URL(path, location.href).href; await image.decode();
          const copy = document.createElement('canvas'); copy.width = width; copy.height = height;
          const context = copy.getContext('2d')!; context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, width, height).data;
        };
        const original = await decode(registered.photo);
        const masks = await Promise.all(Object.values(registered.masks).map(decode));
        const actual = canvas.getContext('2d')!.getImageData(0, 0, width, height).data;
        let changedOutside = 0, unchanged = 0;
        for (let offset = 0; offset < actual.length; offset += 4) {
          if (masks.some(mask => mask[offset] > 0)) continue;
          unchanged++;
          if ([0, 1, 2, 3].some(channel => actual[offset + channel] !== original[offset + channel])) changedOutside++;
        }
        return { changedOutside, unchanged };
      }, { photo: template.photo, masks: Object.fromEntries(Object.entries(template.masks).filter((entry): entry is [string, string] => typeof entry[1] === 'string')) });
      expect(untouched.changedOutside).toBe(0);
      expect(untouched.unchanged).toBeGreaterThan(10000);
      const downloading = page.waitForEvent('download');
      await click(page, page.locator('#board-export'));
      const request = JSON.parse(await readFile((await (await downloading).path())!, 'utf8'));
      expect(request.selection.garmentIds).toEqual(hem === 'shacket' ? [id, 'navy-corduroy-shacket', bottom] : [id, bottom]);
      expect(request.selection.requestedHem).toBe(hem === 'shacket' ? null : hem);
      expect(request.template.masks.top).toBeUndefined();
      expect(request.imageGeneration).toMatchObject({ eligible: false, automaticGeneration: false, personalRating: null });
      expect(request.assessment.scope).toContain('Konoha Leaf');
      await click(page, page.locator('#board-close'));
    }
  }
  await click(page, await boardCard(page, `${id}--black-cargos--tucked`));
  await page.locator('#board-variant').selectOption(`${id}--black-cargos--untucked`);
  await click(page, page.locator('#board-use'));
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await click(page, page.locator('#look-rating button.personal-rating'));
  await page.locator('#personal-rating-dialog input[value="4"]').check();
  await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
  await click(page, page.locator('#save-look'));
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  await page.locator('#compare-left').selectOption(`${id}--black-cargos--tucked`);
  await page.locator('#compare-left-hem').selectOption(`${id}--black-cargos--untucked`);
  await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-family', 'konoha-leaf-untucked-cargo');
  await openOptions(page); await page.locator('#export-data').click();
  const downloading = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const handoff = JSON.parse(await readFile((await (await downloading).path())!, 'utf8'));
  const choices = handoff.outfitChoices.filter((choice: { outfit: { topId: string } }) => choice.outfit.topId === id);
  expect(choices.filter((choice: { outfit: { outerId?: string } }) => !laterOuters.has(choice.outfit.outerId ?? ''))).toHaveLength(originalChoices);
  expect(choices.filter((choice: { outfit: { outerId?: string } }) => laterOuters.has(choice.outfit.outerId ?? ''))).toHaveLength(additionalLooks.length);
  expect(handoff.preferences.saved.some((look: { id: string }) => look.id === `${id}--black-cargos--untucked`)).toBe(true);
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });
  await bounds(page);
});
