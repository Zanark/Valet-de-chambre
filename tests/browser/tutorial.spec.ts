import { expect, test, type Page } from '@playwright/test';
import { tutorialSteps } from '../../src/tutorial-data';
import { click, enter, openOptions, setTheme, tool } from './viewport-helpers';
import { readStored } from './private-fixtures';

async function start(page: Page) {
  await openOptions(page);
  await page.getByRole('button', { name: 'Guided tutorial', exact: true }).click();
  await expect(page.locator('#tutorial-dialog')).toBeVisible();
}

for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
  test(`@guided-tutorial every topic navigates safely at ${size.width}x${size.height}`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize(size); await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await expect(page.locator('#tools-view')).toHaveAttribute('aria-busy', 'false');
    await setTheme(page, size.width === 390 ? 'dark' : 'light');
    const stored = await readStored(page);
    const preferences = await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'));
    let downloads = 0; page.on('download', () => { downloads++; });
    await start(page);
    for (const [index, step] of tutorialSteps.entries()) {
      await expect(page.locator('#tutorial-title')).toHaveText(step.title);
      await expect(page.locator('#tutorial-error')).toBeHidden();
      await expect(page.locator('#tutorial-progress')).toHaveText(`Step ${index + 1} of ${tutorialSteps.length}`);
      if (step.tool) await expect(page.locator(`#tool-${step.tool}`)).toBeVisible();
      const bounds = await page.locator('#tutorial-dialog').boundingBox();
      expect(bounds!.x).toBeGreaterThanOrEqual(0); expect(bounds!.y).toBeGreaterThanOrEqual(0);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(size.width);
      expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(size.height);
      const placement = await page.evaluate(selector => {
        const dialog = document.querySelector('#tutorial-dialog')!, card = dialog.querySelector('.tutorial-card')!;
        const frame = dialog.querySelector('.tutorial-highlight')!.getBoundingClientRect();
        const target = document.querySelector(selector)!.getBoundingClientRect();
        const next = dialog.querySelector('[data-tour=next]')!.getBoundingClientRect();
        const cardBox = card.getBoundingClientRect();
        return { frame: { x: frame.x, y: frame.y }, target: { x: Math.max(4, target.x), y: Math.max(4, target.y) },
          blurred: getComputedStyle(dialog, '::backdrop').backdropFilter,
          nextVisible: next.y >= cardBox.y && next.bottom <= cardBox.bottom };
      }, step.target);
      expect(placement.frame.x).toBeCloseTo(placement.target.x, 0);
      expect(placement.frame.y).toBeCloseTo(placement.target.y, 0);
      expect(placement.blurred).toBe('none');
      expect(placement.nextVisible).toBe(true);
      await page.locator('[data-tour=next]').click();
    }
    await expect(page.locator('#tutorial-dialog')).toBeHidden();
    await expect(page.locator('.editorial-menu-toggle')).toBeFocused();
    expect(await readStored(page)).toEqual(stored);
    expect(await page.evaluate(() => localStorage.getItem('valet-wardrobe-v1'))).toEqual(preferences);
    expect(downloads).toBe(0);
  });
}

test('@guided-tutorial jump, Back, Escape and replay restore unfinished native tools drafts', async ({ page }) => {
  await page.goto('./'); await enter(page); await page.locator('.tabs [data-nav=tools]').click();
  await tool(page, 'spending');
  await page.locator('#spending-amount').fill('4321');
  await start(page);
  await page.locator('#tutorial-chapter').selectOption(String(tutorialSteps.findIndex(step => step.tool === 'photos')));
  await expect(page.locator('#tutorial-title')).toHaveText('Garment photographs');
  await page.locator('[data-tour=previous]').click();
  await expect(page.locator('#tutorial-title')).toHaveText('Spending');
  await page.keyboard.press('Escape');
  await expect(page.locator('#tool-spending')).toBeVisible();
  await expect(page.locator('#spending-amount')).toHaveValue('4321');
  await tool(page, 'backup');
  await page.locator('#restore-form [name=backup]').setInputFiles({ name: 'unfinished.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await page.locator('#restore-form [name=confirm]').check();
  await start(page);
  await page.locator('#tutorial-chapter').selectOption(String(tutorialSteps.findIndex(step => step.tool === 'backup')));
  await click(page, page.locator('[data-tour=close]'));
  await expect(page.locator('#tool-backup')).toBeVisible();
  await expect(page.locator('#restore-form [name=confirm]')).toBeChecked();
  expect(await page.locator('#restore-form [name=backup]').evaluate((input: HTMLInputElement) => input.files?.[0]?.name)).toBe('unfinished.json');
  await start(page);
  await expect(page.locator('#tutorial-title')).toHaveText(tutorialSteps[0].title);
  await page.keyboard.press('Escape');
});

test('@guided-tutorial unavailable targets are explicit and a keyboard user can still exit', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await expect(page.locator('#tools-view')).toHaveAttribute('aria-busy', 'false');
  await page.locator('.selection-rail').evaluate(node => node.remove());
  await start(page);
  await page.locator('#tutorial-chapter').selectOption(String(tutorialSteps.findIndex(step => step.id === 'selection')));
  await expect(page.locator('#tutorial-error')).toContainText('not available');
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.querySelector('#tutorial-dialog')!.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.locator('#tutorial-dialog')).toBeHidden();
});
