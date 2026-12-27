import { expect, test } from '@playwright/test';
import { bounds, openTools, screen, setTheme, tool } from './viewport-helpers';

for (const width of [2457, 1440]) {
  for (const theme of ['dark', 'light'] as const) {
test(`Tools give bounded controls and visual results distinct space rather than flattening every panel at ${width}px in ${theme}`, async ({ page }) => {
  await openTools(page);
    await page.setViewportSize({ width, height: 1100 });
      await setTheme(page, theme);
      for (const id of ['board', 'diary', 'daily', 'inspiration', 'capsule', 'purchase', 'colour']) {
        await tool(page, id);
        const geometry = await page.locator(`#tool-${id}`).evaluate(host => {
          const box = (element: Element) => element.getBoundingClientRect();
          const controls = host.querySelector('.tool-controls');
          const results = host.querySelector('.tool-results,.board-stage');
          return {
            body: box(host.querySelector('.tool-body')!).width,
            inputs: [...host.querySelectorAll('form input:not([type=hidden]),form select,form textarea')].map(element => box(element).width),
            buttons: [...host.querySelectorAll('form button')].filter(element => element.checkVisibility()).map(element => ({ width: box(element).width, height: box(element).height })),
            columns: controls && results ? box(results).left - box(controls).right : null,
            stage: host.querySelector('.board-stage') ? box(host.querySelector('.board-stage')!).width : null,
            swatches: [...host.querySelectorAll('.colour-palette .swatches i')].map(element => box(element).height),
          };
        });
        expect(geometry.body).toBeLessThanOrEqual(1440);
        expect(geometry.inputs.every(width => width <= 672)).toBe(true);
        expect(geometry.buttons.every(button => button.width < 300 && button.height >= 44)).toBe(true);
        if (geometry.columns !== null) expect(geometry.columns).toBeGreaterThanOrEqual(24);
        if (geometry.stage !== null) expect(geometry.stage).toBeGreaterThan(500);
        if (id === 'colour') {
          expect(geometry.swatches.length).toBeGreaterThan(0);
          expect(geometry.swatches.every(height => height >= 100)).toBe(true);
          const cards = await page.locator('.colour-palette').evaluateAll(cards => cards.map(card => ({
            row: Math.round(card.getBoundingClientRect().top),
            summary: card.querySelector('summary')!.getBoundingClientRect().top,
            swatches: card.querySelector('.swatches')!.getBoundingClientRect().top,
          })));
          for (const row of new Set(cards.map(card => card.row))) {
            const siblings = cards.filter(card => card.row === row);
            for (const key of ['summary', 'swatches'] as const) {
              expect(Math.max(...siblings.map(card => card[key])) - Math.min(...siblings.map(card => card[key]))).toBeLessThan(1);
            }
          }
        }
        await bounds(page);
      }
      const buttons = await page.locator('.tool-tabs button').evaluateAll(elements => elements.map(element => {
        const rect = element.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      }));
      expect(buttons.every(button => button.width < 230 && button.height >= 44)).toBe(true);
});
}
}

for (const size of [{ width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
  test(`automatic Tools preserve complete imagery, disclosure navigation and uncramped visual cards at ${size.width}x${size.height}`, async ({ page }) => {
    await openTools(page);
    await page.setViewportSize(size);
    for (const theme of ['dark', 'light'] as const) {
      await setTheme(page, theme);
      await tool(page, 'board');
      const image = page.locator('.automatic-board img').first();
      await screen(page, image);
      await image.evaluate(image => (image as HTMLImageElement).decode());
      await expect(page.locator('#board-form')).toHaveCount(0);
      expect(await page.locator('.automatic-board').evaluate(element => element.clientWidth)).toBeGreaterThan(220);
      await bounds(page);
      await tool(page, 'daily');
      const card = page.locator('.tool-results .tool-card').first();
      await screen(page, card);
      expect(await card.locator('.outfit-board').evaluate(element => element.clientHeight)).toBeGreaterThanOrEqual(600);
      expect(await card.locator('img').count()).toBeGreaterThanOrEqual(2);
      for (const image of await card.locator('img').all()) {
        await screen(page, image);
        await image.evaluate((image: HTMLImageElement) => image.decode());
      }
      const painted = await card.evaluate(card => {
        const width = card.getBoundingClientRect().width;
        return { width, photos: [...card.querySelectorAll('img')].map(image => {
          const box = image.getBoundingClientRect();
          const scale = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight);
          return { width: image.naturalWidth * scale, fit: getComputedStyle(image).objectFit };
        }) };
      });
      expect(painted.width).toBeLessThanOrEqual(380);
      expect(painted.photos.every(photo => photo.width >= Math.min(180, painted.width * .55) && photo.fit === 'contain'), JSON.stringify({ size, theme, painted })).toBe(true);
      await bounds(page);
      await tool(page, 'purchase');
      expect(await page.locator('.automatic-stats').evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
      await bounds(page);
      await tool(page, 'colour');
      await expect(page.locator('[data-palette]').first().locator('details')).not.toHaveAttribute('open');
      await screen(page, page.locator('[data-palette]').first().locator('summary'));
      await page.locator('[data-palette]').first().locator('summary').click();
      await expect(page.locator('[data-palette]').first()).toContainText('Watch for:');
      await bounds(page);
      const backup = page.locator(size.width <= 700 ? '.tool-picker [data-open-backup]' : '.tool-tabs [data-tool=backup]');
      await backup.focus(); await page.keyboard.press('Enter');
      await expect(size.width <= 700 ? page.locator('#backup-heading') : page.locator('[data-tool=backup]')).toBeFocused();
      await expect(page.locator('#restore-form')).toBeVisible();
      await bounds(page);
    }
  });
}
