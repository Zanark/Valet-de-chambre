import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import style from '../../src/olive-check-style.json' with { type: 'json' };
import { boardCard, click, enter } from './viewport-helpers';

for (const width of [1440, 390]) {
  test(`olive-black-checked-shacket onboarding retains all ten available looks, both roles and black denim only at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1100 });
    await page.goto('./'); await enter(page);
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(style.garment.id);
    await expect(page.locator('#boards-count')).toContainText('10 of ');
    await expect(page.locator('#board-grid .board-card')).toHaveCount(10);
    await expect(page.locator('#board-grid canvas')).toHaveCount(0);
    const closedKey = `${style.garment.id}--black-cargos`;
    await click(page, await boardCard(page, `${closedKey}--tucked`));
    const template = page.locator('#board-detail [data-template-key]');
    await expect(template).toHaveAttribute('data-template-ready', 'true');
    await expect(template).toHaveAttribute('data-template-photo', /olive-check\/closed-tucked\.webp/);
    await expect(page.locator(`#board-variant option[value="${closedKey}--untucked"]`)).toHaveCount(0);
    const pending = page.waitForEvent('download');
    await click(page, page.locator('#board-export'));
    const download = await pending;
    const request = JSON.parse(await readFile((await download.path())!, 'utf8'));
    expect(request.selection).toMatchObject({ garmentIds: [style.garment.id, 'black-cargos'], requestedHem: 'tucked' });
    expect(request.template.sourcePhoto).toContain('olive-check/closed-tucked.webp');
    expect(request.imageGeneration.eligible).not.toBe(true);
    await click(page, page.locator('#board-close'));
    await page.locator('#board-mode').selectOption('layered');
    await expect(page.locator('#board-grid .board-card')).toHaveCount(9);
    for (const inner of style.innerIds) {
      await click(page, await boardCard(page, `${inner}--${style.garment.id}--black-cargos--layered`));
      await expect(template).toHaveAttribute('data-template-ready', 'true');
      await expect(template).toHaveAttribute('data-template-photo', inner === style.retainedInnerId
        ? /olive-check\/open-konoha\.webp/ : /olive-check\/open\.webp/);
      await expect(page.locator('#board-detail [data-board-piece]')).toHaveCount(3);
      await expect(page.locator('#board-detail [data-board-piece=black-cargos] img')).toBeVisible();
      await click(page, page.locator('#board-close'));
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
