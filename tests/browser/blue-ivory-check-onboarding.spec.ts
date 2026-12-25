import { readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { onboardedEntries } from '../../src/onboarded-garments.generated';
import { outfitCatalogue } from '../../src/outfit-catalogue';
import { outfitKey } from '../../src/wardrobe';
import { blueIvoryCheckId as id } from '../../src/blue-ivory-check';
import blueIvoryStyle from '../../src/blue-ivory-check-style.json' with { type: 'json' };
import { deepBlackJeansEntries, deepBlackJeansId } from '../../src/deep-black-straight-jeans-data';
import { editorialPath } from '../../src/editorial-assets';
import { garmentImageName } from '../../src/garment-art';
import { photoTemplateFor } from '../../src/outfit-template';
import { expectPhotographicMasks } from './photographic-mask-helpers';
import { click, enter, openOptions, openStyle } from './viewport-helpers';

const requested = new Set((process.env.VALET_ONBOARDING_IDS ?? '').split(',').filter(Boolean));
const entry = onboardedEntries.find(entry => entry.garment.id === id);
const groups = outfitCatalogue().filter(group => group.variants.some(variant => variant.garmentIds.includes(id)));
const variants = groups.flatMap(group => group.variants.filter(variant => variant.supportedByApp));
const legacyVariants = variants.filter(variant => blueIvoryStyle.bottomIds.includes(variant.outfit!.bottomId));
const newKeys = Object.keys(deepBlackJeansEntries[0].compositions).filter(key => key.endsWith(`--outer-${id}`));
const currentBottomIds = [...blueIvoryStyle.bottomIds, deepBlackJeansId];
if (entry && (!requested.size || requested.has(id))) {
  for (const { width, part } of [{ width: 1440, part: 0 }, { width: 1440, part: 1 }, { width: 390, part: 0 }]) {
    test(`${id} onboarding reproduces open-only sleeve constructions and exact private handoffs at ${width}px part ${part + 1}`, async ({ page }, testInfo) => {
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
      expect(legacyVariants).toHaveLength(54);
      expect(legacyVariants.flatMap(variant => variant.privateOutfitKeys).sort())
        .toEqual(Object.keys(entry.compositions).filter(key => !key.startsWith(`${id}--`)).sort());
      expect(variants.flatMap(variant => variant.privateOutfitKeys).sort())
        .toEqual([...legacyVariants.flatMap(variant => variant.privateOutfitKeys), ...newKeys].sort());
      expect(variants.map(variant => variant.key).sort()).toEqual(blueIvoryStyle.innerIds.flatMap(topId =>
        currentBottomIds.map(bottomId => `${topId}--${id}--${bottomId}--layered`)).sort());
      expect(variants.filter(variant => variant.outfit!.bottomId === deepBlackJeansId)).toHaveLength(9);
      expect(new Set(variants.map(variant => variant.key)).size).toBe(variants.length);
      expect(variants.every(variant => variant.garmentIds.length === 3 && variant.hem === null)).toBe(true);
      const partitionSize = Math.ceil(variants.length / 2);
      const selected = width === 1440 ? variants.slice(part * partitionSize, (part + 1) * partitionSize)
        : variants.filter(variant => ['white-tee', 'konoha-leaf-long-sleeve'].includes(variant.outfit!.topId)
          && ['black-cargos', 'blue-jeans', 'blue-grey-carpenter-jeans'].includes(variant.outfit!.bottomId));
      for (const variant of selected) {
        const groupIndex = groups.findIndex(group => group.variants.some(candidate => candidate.key === variant.key));
        await page.locator('#boards-page').selectOption(String(Math.floor(groupIndex / 12)));
        await click(page, page.locator(`[data-open-board="${groups[groupIndex].variants[0].key}"]`));
        const template = page.locator('#board-detail [data-template-key]');
        await expect(template).toHaveAttribute('data-template-key', variant.key);
        await expect(template).toHaveAttribute('data-template-ready', 'true');
        await expectPhotographicMasks(template, photoTemplateFor(variant, 'straight'));
        if (selected.indexOf(variant) < 3) await template.screenshot({ path: testInfo.outputPath(`${variant.key}.png`) });
        const pending = page.waitForEvent('download');
        await click(page, page.locator('#board-export'));
        const exported = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
        expect(exported.selection.garmentIds).toEqual(variant.garmentIds);
        expect(exported.selection.matchedOutfitKey).toBe(outfitKey(variant.outfit!));
        if (variant.outfit!.outerId) expect(exported.selection.requestedOutfitKey).toBe(outfitKey(variant.outfit!));
        expect(exported.selection.requestedHem).toBeNull();
        expect(exported.template).toMatchObject({ sleeves: 'straight', availableSleeves: ['straight', 'rolled'] });
        expect(exported.selection.layerOrder).toEqual(variant.garmentIds.slice(0, -1));
        expect(exported.imageGeneration).toMatchObject({ eligible: false, personalRating: null, automaticGeneration: false });
        expect(exported.selection.pieces.find((piece: { id: string }) => piece.id === id).reference.repositoryPath)
          .toBe(`public/${editorialPath(garmentImageName(id))}`);
        await click(page, page.locator('#board-close'));
      }
      await page.getByRole('button', { name: 'Compare', exact: true }).click();
      const comparedClosed = variants.find(variant => variant.outfit!.topId === 'white-tee' && variant.outfit!.bottomId === 'black-cargos')!;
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
      const family = await openStyle(page, 'autumn-shacket');
      const outer = family.locator('select[data-gallery-outer="autumn-shacket"]');
      const top = family.locator('select[data-gallery-top="autumn-shacket"]');
      const bottom = family.locator('select[data-gallery-bottom="autumn-shacket"]');
      const button = family.locator('button.style-card[data-use-style="autumn-shacket"]');
      const options = family.locator('details[data-style-options]');
      const sleeveControl = options.locator('select[data-gallery-sleeves="autumn-shacket"]');
      await outer.selectOption(id);
      await expect(family.locator('[data-style-family],[data-blue-ivory-mode], label:not([hidden]) > [data-gallery-hem]')).toHaveCount(0);
      await expect(family.locator('.style-card')).toHaveCount(1);
      const bottoms = await bottom.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value));
      expect(bottoms.filter(bottomId => bottomId !== deepBlackJeansId).sort())
        .toEqual(['black-cargos', 'blue-grey-carpenter-jeans', 'blue-jeans', 'deep-charcoal-cargos', 'indigo-cargo-jeans', 'light-grey-jeans']);
      expect(bottoms.sort()).toEqual([...currentBottomIds].sort());
      await bottom.selectOption('black-cargos');
      await top.selectOption('white-tee');
      const whiteCargo = `white-tee--black-cargos--outer-${id}`;
      await expect(button).toHaveAttribute('data-outfit-key', whiteCargo);
      await click(page, button);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(3);
      await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', id);
      expect(errors).toEqual([]);
      expect(await page.evaluate(() => JSON.parse(localStorage.getItem('valet-wardrobe-v1')!).outfit))
        .toEqual({ topId: 'white-tee', bottomId: 'black-cargos', outerId: id });
      await page.reload(); await enter(page);
      await page.getByRole('button', { name: 'Styles', exact: true }).click();
      await openStyle(page, 'autumn-shacket');
      await expect(outer).toHaveValue(id);
      await expect(top).toHaveValue('white-tee');
      await expect(bottom).toHaveValue('black-cargos');
      await expect(button).toHaveAttribute('data-outfit-key', whiteCargo);
      expect(await sleeveControl.locator('option').evaluateAll(elements =>
        elements.map(element => (element as HTMLOptionElement).value).sort())).toEqual(['rolled', 'straight']);
      const selectSleeves = async (sleeves: 'straight' | 'rolled') => {
        if (!await options.evaluate((details: HTMLDetailsElement) => details.open)) await options.locator('summary').click();
        await sleeveControl.selectOption(sleeves);
      };
      const stylePreview = button.locator('[data-template-key]');
      for (const [trouser, bottomId] of [['jeans', 'blue-jeans'], ['cargo', 'black-cargos'], ['carpenter-jeans', 'blue-grey-carpenter-jeans']]) {
        await bottom.selectOption(bottomId);
        const recipe = variants.find(variant => variant.outfit!.topId === 'white-tee' && variant.outfit!.bottomId === bottomId)!;
        for (const sleeves of ['straight', 'rolled'] as const) {
          await selectSleeves(sleeves);
          await expect(button).toHaveAttribute('data-outfit-key', `white-tee--${bottomId}--outer-${id}`);
          await expect(stylePreview).toHaveAttribute('data-template-key', recipe.key);
          await expectPhotographicMasks(stylePreview, photoTemplateFor(recipe, sleeves));
          await writeFile(testInfo.outputPath(`blue-white-${trouser}-${sleeves}.png`),
            Buffer.from(await stylePreview.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL('image/png').split(',')[1]), 'base64'));
        }
      }
      await bottom.selectOption('black-cargos');
      await top.selectOption('konoha-leaf-long-sleeve');
      const konoha = variants.find(variant => variant.outfit!.topId === 'konoha-leaf-long-sleeve'
        && variant.outfit!.bottomId === 'black-cargos')!;
      await expect(bottom).toHaveValue('black-cargos');
      for (const sleeves of ['straight', 'rolled'] as const) {
        await selectSleeves(sleeves);
        await expect(button).toHaveAttribute('data-outfit-key', `konoha-leaf-long-sleeve--black-cargos--outer-${id}`);
        await expect(stylePreview).toHaveAttribute('data-template-key', konoha.key);
        await expectPhotographicMasks(stylePreview, photoTemplateFor(konoha, sleeves));
        await writeFile(testInfo.outputPath(`blue-konoha-${sleeves}.png`),
          Buffer.from(await stylePreview.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL('image/png').split(',')[1]), 'base64'));
      }
      await top.selectOption('white-tee');
      await expect(sleeveControl).toHaveValue('rolled');
      await expect(button).toHaveAttribute('data-outfit-key', whiteCargo);
      await click(page, button);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(3);
      await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', id);
      await expect(page.locator('#look-photo [data-template-sleeves]')).toHaveAttribute('data-template-sleeves', 'rolled');
      await click(page, page.locator('#look-rating button.personal-rating'));
      await page.locator('#personal-rating-dialog input[value="4"]').check();
      await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
      await click(page, page.locator('#save-look'));
      await page.reload(); await enter(page);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#look-rating button.personal-rating')).toHaveAttribute('data-personal-rating', whiteCargo);
      await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
      await openOptions(page); await page.locator('#export-data').click();
      const pending = page.waitForEvent('download'); await page.locator('#download-preferences').click();
      const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
      expect(handoff.preferences.outfit).toEqual({ topId: 'white-tee', bottomId: 'black-cargos', outerId: id });
      expect(handoff.preferences.saved.some((look: { id: string }) => look.id === whiteCargo)).toBe(true);
      expect(handoff.privateTools.ratings[whiteCargo]).toBe(4);
      const exportedVariants: { garmentIds: string[]; key: string; privateOutfitKeys: string[] }[] =
        handoff.imageCoverage.combinations.filter((recipe: { garmentIds: string[] }) => recipe.garmentIds.includes(id));
      expect(exportedVariants.filter(recipe => blueIvoryStyle.bottomIds.includes(recipe.garmentIds.at(-1)!))).toHaveLength(54);
      expect(exportedVariants.map(recipe => recipe.key).sort()).toEqual(variants.map(variant => variant.key).sort());
      expect(exportedVariants.filter(recipe => recipe.garmentIds.at(-1) === deepBlackJeansId)
        .flatMap(recipe => recipe.privateOutfitKeys).sort()).toEqual([...newKeys].sort());
      expect(handoff.retiredOutfitChoices.filter((recipe: { garmentIds: string[] }) => recipe.garmentIds.includes(id))).toHaveLength(6);
    });
  }
}
