import { readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import style from '../../src/olive-check-style.json' with { type: 'json' };
import { boardCard, click, enter, openStyle } from './viewport-helpers';
import { outfitCatalogue } from '../../src/outfit-catalogue';
import { photoTemplateFor } from '../../src/outfit-template';
import { expectPhotographicMasks } from './photographic-mask-helpers';

for (const width of [1440, 390]) {
  test(`olive-black-checked-shacket onboarding retains nine open looks, full inner sleeves and black denim only at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1100 });
    await page.goto('./'); await enter(page);
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(style.garment.id);
    await expect(page.locator('#boards-count')).toContainText('9 of ');
    await expect(page.locator('#board-grid .board-card')).toHaveCount(9);
    await expect(page.locator('#board-grid canvas')).toHaveCount(0);
    const closedKey = `white-tee--${style.garment.id}--black-cargos--layered`;
    await expect(page.locator(`[data-open-board="${style.garment.id}--black-cargos--tucked"]`)).toHaveCount(0);
    await click(page, await boardCard(page, closedKey));
    const template = page.locator('#board-detail [data-template-key]');
    await expect(template).toHaveAttribute('data-template-ready', 'true');
    await expect(template).toHaveAttribute('data-template-photo', /shacket-cargo-central-v1\.webp/);
    await expect(page.locator('#board-variant option')).toHaveCount(1);
    const pending = page.waitForEvent('download');
    await click(page, page.locator('#board-export'));
    const download = await pending;
    const request = JSON.parse(await readFile((await download.path())!, 'utf8'));
    expect(request.selection).toMatchObject({ garmentIds: ['white-tee', style.garment.id, 'black-cargos'], requestedHem: null });
    expect(request.template).toMatchObject({ sleeves: 'straight', availableSleeves: ['straight', 'rolled'] });
    expect(request.imageGeneration.eligible).not.toBe(true);
    await click(page, page.locator('#board-close'));
    await page.locator('#board-mode').selectOption('layered');
    await expect(page.locator('#board-grid .board-card')).toHaveCount(9);
    for (const inner of style.innerIds) {
      await click(page, await boardCard(page, `${inner}--${style.garment.id}--black-cargos--layered`));
      await expect(template).toHaveAttribute('data-template-ready', 'true');
      const recipe = outfitCatalogue().flatMap(group => group.variants).find(recipe =>
        recipe.key === `${inner}--${style.garment.id}--black-cargos--layered`)!;
      await expectPhotographicMasks(template, photoTemplateFor(recipe, 'straight'));
      await expect(page.locator('#board-detail [data-board-piece]')).toHaveCount(3);
      await expect(page.locator('#board-detail [data-board-piece=black-cargos] img')).toBeVisible();
      await click(page, page.locator('#board-close'));
    }
    await page.getByRole('button', { name: 'Styles', exact: true }).click();
    const family = await openStyle(page, 'autumn-shacket');
    await family.locator('select[data-gallery-outer="autumn-shacket"]').selectOption(style.garment.id);
    const top = family.locator('select[data-gallery-top="autumn-shacket"]');
    const bottom = family.locator('select[data-gallery-bottom="autumn-shacket"]');
    const options = family.locator('details[data-style-options]');
    const sleeveControl = options.locator('select[data-gallery-sleeves="autumn-shacket"]');
    const card = family.locator('button.style-card[data-use-style="autumn-shacket"]');
    await expect(bottom.locator('option')).toHaveCount(1);
    await expect(bottom).toHaveValue('black-cargos');
    await expect(options.locator('label:not([hidden]) > [data-gallery-hem]')).toHaveCount(0);
    expect(await top.locator('option').evaluateAll(elements =>
      elements.map(element => (element as HTMLOptionElement).value).sort())).toEqual([...style.innerIds].sort());
    for (const inner of ['white-tee', style.retainedInnerId]) {
      await top.selectOption(inner);
      const recipe = outfitCatalogue().flatMap(group => group.variants).find(recipe =>
        recipe.key === `${inner}--${style.garment.id}--black-cargos--layered`)!;
      for (const sleeves of ['straight', 'rolled'] as const) {
        if (!await options.evaluate((details: HTMLDetailsElement) => details.open)) await options.locator('summary').click();
        await sleeveControl.selectOption(sleeves);
        await expect(card).toHaveAttribute('data-outfit-key', `${inner}--black-cargos--outer-${style.garment.id}`);
        const template = card.locator('[data-template-key]');
        await expect(template).toHaveAttribute('data-template-key', recipe.key);
        await expectPhotographicMasks(template, photoTemplateFor(recipe, sleeves));
        await writeFile(testInfo.outputPath(`olive-${inner}-${sleeves}.png`),
          Buffer.from(await template.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL('image/png').split(',')[1]), 'base64'));
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
