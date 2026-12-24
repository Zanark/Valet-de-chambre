import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { onboardedEntries } from '../../src/onboarded-garments.generated';
import { outfitCatalogue } from '../../src/outfit-catalogue';
import { outfitKey } from '../../src/wardrobe';
import { blueIvoryCheckId as id } from '../../src/blue-ivory-check';
import { editorialPath } from '../../src/editorial-assets';
import { garmentImageName } from '../../src/garment-art';
import { click, enter, openOptions, openStyle } from './viewport-helpers';

const requested = new Set((process.env.VALET_ONBOARDING_IDS ?? '').split(',').filter(Boolean));
const entry = onboardedEntries.find(entry => entry.garment.id === id);
const groups = outfitCatalogue().filter(group => group.variants.some(variant => variant.garmentIds.includes(id)));
const variants = groups.flatMap(group => group.variants.filter(variant => variant.supportedByApp));
if (entry && (!requested.size || requested.has(id))) {
  for (const { width, part } of [{ width: 1440, part: 0 }, { width: 1440, part: 1 }, { width: 390, part: 0 }]) {
    test(`${id} onboarding reproduces both photographic constructions and exact private handoffs at ${width}px part ${part + 1}`, async ({ page }, testInfo) => {
      test.setTimeout(180000);
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1100 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('./'); await enter(page);
      await expect(page.locator(`#garments [data-garment="${id}"] img`))
        .toHaveAttribute('src', new RegExp(`${editorialPath(garmentImageName(id)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\?v=`));
      await page.getByRole('button', { name: 'All outfits', exact: true }).click();
      await page.locator('#board-garment').selectOption(id);
      expect(variants).toHaveLength(60);
      expect(variants.filter(variant => variant.garmentIds.length === 2)).toHaveLength(6);
      expect(variants.flatMap(variant => variant.privateOutfitKeys).sort()).toEqual(Object.keys(entry.compositions).sort());
      const selected = width === 1440 ? variants.slice(part * 30, (part + 1) * 30)
        : variants.filter(variant => variant.garmentIds.length === 2);
      for (const variant of selected) {
        const groupIndex = groups.findIndex(group => group.variants.some(candidate => candidate.key === variant.key));
        await page.locator('#boards-page').selectOption(String(Math.floor(groupIndex / 12)));
        await click(page, page.locator(`[data-open-board="${groups[groupIndex].variants[0].key}"]`));
        const template = page.locator('#board-detail [data-template-key]');
        await expect(template).toHaveAttribute('data-template-key', variant.key);
        await expect(template).toHaveAttribute('data-template-ready', 'true');
        const expected = await readFile(join('.local', 'prepared', id, 'previews', `${variant.key}.png`));
        const difference = await template.locator('canvas').evaluate(async (canvas: HTMLCanvasElement, encoded) => {
          const image = new Image(); image.src = `data:image/png;base64,${encoded}`; await image.decode();
          const comparison = document.createElement('canvas'); comparison.width = 600; comparison.height = 800;
          const context = comparison.getContext('2d')!; context.drawImage(image, 0, 0);
          const wanted = context.getImageData(0, 0, 600, 800).data;
          const actual = canvas.getContext('2d')!.getImageData(0, 0, 600, 800).data;
          let error = 0, changedAlpha = 0, largeErrors = 0;
          for (let offset = 0; offset < actual.length; offset++) {
            if (offset % 4 === 3) { if (actual[offset] !== wanted[offset]) changedAlpha++; }
            else {
              const delta = Math.abs(actual[offset] - wanted[offset]); error += delta;
              if (delta > 4) largeErrors++;
            }
          }
          return { mean: error / (600 * 800 * 3), changedAlpha, largeErrors };
        }, expected.toString('base64'));
        expect(difference.changedAlpha, variant.key).toBe(0);
        expect(difference.mean, variant.key).toBeLessThan(.25);
        expect(difference.largeErrors, variant.key).toBe(0);
        if (selected.indexOf(variant) < 3) await template.screenshot({ path: testInfo.outputPath(`${variant.key}.png`) });
        const pending = page.waitForEvent('download');
        await click(page, page.locator('#board-export'));
        const exported = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
        expect(exported.selection.garmentIds).toEqual(variant.garmentIds);
        expect(exported.selection.matchedOutfitKey).toBe(outfitKey(variant.outfit!));
        if (variant.outfit!.outerId) expect(exported.selection.requestedOutfitKey).toBe(outfitKey(variant.outfit!));
        expect(exported.selection.requestedHem).toBe(variant.garmentIds.length === 2 ? 'untucked' : null);
        expect(exported.selection.layerOrder).toEqual(variant.garmentIds.slice(0, -1));
        expect(exported.imageGeneration).toMatchObject({ eligible: false, personalRating: null, automaticGeneration: false });
        expect(exported.selection.pieces.find((piece: { id: string }) => piece.id === id).reference.repositoryPath)
          .toBe(`public/${editorialPath(garmentImageName(id))}`);
        await click(page, page.locator('#board-close'));
      }
      await page.getByRole('button', { name: 'Compare', exact: true }).click();
      const comparedClosed = variants.find(variant => variant.garmentIds.length === 2 && variant.outfit!.bottomId === 'black-cargos')!;
      const comparedOpen = variants.find(variant => variant.outfit!.topId === 'konoha-leaf-long-sleeve' &&
        variant.outfit!.bottomId === 'blue-grey-carpenter-jeans')!;
      await page.locator('#compare-left').selectOption(comparedClosed.key);
      await page.locator('#compare-right').selectOption(comparedOpen.key);
      for (const [side, variant] of [['left', comparedClosed], ['right', comparedOpen]] as const) {
        await expect(page.locator(`#compare-${side}-result [data-template-key]`)).toHaveAttribute('data-template-key', variant.key);
        await expect(page.locator(`#compare-${side}-result [data-template-key]`)).toHaveAttribute('data-template-ready', 'true');
        await expect(page.locator(`#compare-${side}-hem-label`)).toBeHidden();
      }
      await page.getByRole('button', { name: 'Styles', exact: true }).click();
      const family = await openStyle(page, 'blue-ivory-checked-shirt');
      await expect(family.locator('[data-gallery-tuck],[data-gallery-outer],[data-gallery-outerwear]')).toHaveCount(0);
      const bottoms = await family.locator('[data-gallery-bottom] option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value));
      expect(bottoms.sort()).toEqual(['black-cargos', 'blue-grey-carpenter-jeans', 'blue-jeans', 'deep-charcoal-cargos', 'indigo-cargo-jeans', 'light-grey-jeans']);
      await family.locator('[data-gallery-bottom][data-trouser-kind="cargo"]').selectOption('black-cargos');
      const button = family.locator('[data-style="blue-ivory-cargo"]');
      await expect(button).toHaveAttribute('data-outfit-key', `${id}--black-cargos`);
      await click(page, family.locator('[data-blue-ivory-mode="open"]'));
      await family.locator('[data-gallery-shirt]').selectOption('white-tee');
      await expect(button).toHaveAttribute('data-outfit-key', `white-tee--black-cargos--outer-${id}`);
      await click(page, button);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(3);
      await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', id);
      expect(errors).toEqual([]);
      expect(await page.evaluate(() => JSON.parse(localStorage.getItem('valet-wardrobe-v1')!).outfit))
        .toEqual({ topId: 'white-tee', bottomId: 'black-cargos', outerId: id });
      await page.reload(); await enter(page);
      await page.getByRole('button', { name: 'Styles', exact: true }).click();
      const restored = await openStyle(page, 'blue-ivory-checked-shirt');
      await expect(restored.locator('[data-blue-ivory-mode="open"]')).toHaveAttribute('aria-pressed', 'true');
      await click(page, restored.locator('[data-blue-ivory-mode="closed"]'));
      const closed = `${id}--black-cargos`;
      await expect(restored.locator('[data-style="blue-ivory-cargo"]')).toHaveAttribute('data-outfit-key', closed);
      await click(page, restored.locator('[data-style="blue-ivory-cargo"]'));
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
      await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', '');
      await click(page, page.locator('#look-rating button.personal-rating'));
      await page.locator('#personal-rating-dialog input[value="4"]').check();
      await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
      await click(page, page.locator('#save-look'));
      await page.reload(); await enter(page);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#look-rating button.personal-rating')).toHaveAttribute('data-personal-rating', closed);
      await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
      await openOptions(page); await page.locator('#export-data').click();
      const pending = page.waitForEvent('download'); await page.locator('#download-preferences').click();
      const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
      expect(handoff.preferences.outfit).toEqual({ topId: id, bottomId: 'black-cargos' });
      expect(handoff.preferences.saved.some((look: { id: string }) => look.id === closed)).toBe(true);
      expect(handoff.privateTools.ratings[closed]).toBe(4);
      expect(handoff.imageCoverage.combinations.filter((recipe: { garmentIds: string[] }) => recipe.garmentIds.includes(id))).toHaveLength(60);
    });
  }
}
