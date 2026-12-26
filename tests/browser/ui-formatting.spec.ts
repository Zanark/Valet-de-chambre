import { expect, test, type Page } from '@playwright/test';
import { boardCard, click, enter, openOptions, openPanel, openStyle, screen, setTheme, tool } from './viewport-helpers';

type Census = { surface: string; elements: number; controls: number; issues: string[] };

async function inspect(page: Page, surface: string): Promise<Census> {
  if (process.env.VISUAL_AUDIT === '1') {
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())));
    await page.waitForFunction(() => {
      const root = document.querySelector('dialog[open]') ?? document.querySelector('#issue:not([hidden])') ?? document.querySelector('#cover')!;
      const inView = (element: Element): boolean => {
        if (!element.checkVisibility()) return false;
        let box = element.getBoundingClientRect();
        let left = Math.max(0, box.left), right = Math.min(innerWidth, box.right);
        let top = Math.max(0, box.top), bottom = Math.min(innerHeight, box.bottom);
        for (let parent = element.parentElement; parent; parent = parent.parentElement) {
          const style = getComputedStyle(parent);
          box = parent.getBoundingClientRect();
          if (style.overflowX !== 'visible') { left = Math.max(left, box.left); right = Math.min(right, box.right); }
          if (style.overflowY !== 'visible') { top = Math.max(top, box.top); bottom = Math.min(bottom, box.bottom); }
        }
        return right > left && bottom > top;
      };
      return [...root.querySelectorAll('img')].filter(inView).every(image => image.complete)
        && [...root.querySelectorAll<HTMLElement>('[data-template-key]')].filter(inView)
          .every(element => element.dataset.templateReady === 'true' || element.dataset.templateReady === 'failed');
    });
    await page.locator('img').evaluateAll(async images => {
      await Promise.all(images.filter((image): image is HTMLImageElement =>
        image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0 && image.checkVisibility())
        .map(image => image.decode()));
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    });
    await page.screenshot({
      path: test.info().outputPath('visual', `${surface.replace(/[^a-zA-Z0-9-]/g, '-')}.png`),
      animations: 'disabled',
    });
  }
  return page.evaluate(surface => {
    const root = document.querySelector('dialog[open]') ?? document.querySelector('#issue:not([hidden])') ?? document.querySelector('#cover')!;
    const visible = (element: Element): element is HTMLElement =>
      element instanceof HTMLElement && element.checkVisibility() && getComputedStyle(element).visibility !== 'hidden';
    const elements = [...root.querySelectorAll('*')].filter(visible);
    const issues = new Set<string>();
    const name = (element: HTMLElement) => `${element.id ? `#${element.id}` : `${element.tagName.toLowerCase()}.${[...element.classList].join('.')}`} / ${(element.getAttribute('aria-label') ?? element.innerText).trim().replace(/\s+/g, ' ').slice(0, 80)}`;
    const controls = elements.filter(element => element.matches('button,select,input,textarea,summary,.cover-enter'));
    for (const element of controls) {
      if (element.matches('input[type=hidden]')) continue;
      const target = element.matches('input[type=radio],input[type=checkbox]')
        ? element.closest('label') ?? element : element;
      const box = target.getBoundingClientRect();
      if (box.width < 43.5 || box.height < 43.5) issues.add(`Small target ${name(element)}: ${box.width.toFixed(1)}x${box.height.toFixed(1)}`);
    }
    for (const element of elements) {
      if (!element.matches('p,h2,h3,h4,label,button,summary,figcaption,.garment-info,.style-info')) continue;
      if (element.closest('.cover') || element.matches('.skip-link')) continue;
      if (element.clientWidth && element.scrollWidth > element.clientWidth + 2) {
        issues.add(`Text overflow ${name(element)}: ${element.scrollWidth} > ${element.clientWidth}`);
      }
      if (element.clientHeight && element.scrollHeight > element.clientHeight + 2
        && ['hidden', 'clip'].includes(getComputedStyle(element).overflowY)) {
        issues.add(`Text height overflow ${name(element)}: ${element.scrollHeight} > ${element.clientHeight}`);
      }
    }
    for (const parent of elements.filter(element => element.matches('nav,.rating-actions,.board-actions,.selection-actions,.saved-actions,.recommendation-actions,.style-controls,.style-tops'))) {
      const children = [...parent.children].filter(visible);
      if (parent.matches('.panel-tabs')) {
        const rows = new Map<number, number>();
        children.forEach(child => {
          const top = Math.round(child.getBoundingClientRect().top);
          rows.set(top, (rows.get(top) ?? 0) + 1);
        });
        const counts = [...rows.values()];
        const full = counts.length === 1 && counts[0] === 5;
        const compact = counts.length === 2 && counts[0] === 3 && counts[1] === 2;
        if (!full && !compact) issues.add('Unexpected five-tab navigation rows');
      }
      for (let i = 0; i < children.length; i++) for (let j = i + 1; j < children.length; j++) {
        const a = children[i].getBoundingClientRect(), b = children[j].getBoundingClientRect();
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1
          && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) {
          issues.add(`Overlapping siblings ${name(children[i])} / ${name(children[j])}`);
        }
      }
    }
    const scene = root.querySelector('.outfit-desk[data-mode=selection] .studio-scene');
    if (scene?.checkVisibility()) {
      const caption = root.querySelector('.outfit-desk[data-mode=selection] .outfit-caption')!;
      const board = scene.querySelector('.selection-board')!;
      if (board.getBoundingClientRect().bottom > scene.getBoundingClientRect().bottom + 1) issues.add('Selection board spills beyond its scene');
      if (scene.getBoundingClientRect().bottom > caption.getBoundingClientRect().top + 1) issues.add(`Selection scene overlaps its caption: scene bottom ${scene.getBoundingClientRect().bottom}, caption top ${caption.getBoundingClientRect().top}`);
    }
    const styleRows = new Map<number, number[]>();
    for (const overview of root.querySelectorAll('.style-family:not([open]) > .style-overview')) {
      if (!overview.checkVisibility()) continue;
      const top = Math.round(overview.getBoundingClientRect().top);
      const link = overview.querySelector('.style-variants-link')!;
      styleRows.set(top, [...styleRows.get(top) ?? [], link.getBoundingClientRect().top]);
    }
    for (const links of styleRows.values()) {
      if (Math.max(...links) - Math.min(...links) > 1) issues.add('Uneven style-card action baselines');
    }
    if (document.documentElement.scrollWidth > innerWidth + 1) issues.add('Horizontal viewport overflow');
    return { surface, elements: elements.length, controls: controls.length, issues: [...issues] };
  }, surface);
}

for (const size of [
  { width: 2457, height: 1100 }, { width: 1440, height: 1100 },
  { width: 1024, height: 768 }, { width: 768, height: 1024 },
  { width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 },
]) for (const theme of ['light', 'dark'] as const) test(`complete interface formatting at ${size.width}x${size.height} (${theme})`, async ({ page }, info) => {
  test.setTimeout(180_000);
  await page.setViewportSize(size);
  const census: Census[] = [];
  const timings: { surface: string; elapsed: number; measurement: number }[] = [];
  let previousCapture = Date.now();
  const capture = async (label: string) => {
    const started = Date.now();
    census.push(await inspect(page, label));
    const finished = Date.now();
    timings.push({ surface: label, elapsed: finished - previousCapture, measurement: finished - started });
    previousCapture = finished;
  };
  try {
    await page.goto('./');
    await capture('entrance');
    await enter(page);
    await expect(page.locator('#look-rating .personal-rating')).toBeEnabled();
    await test.step(`Inspect all ${theme} surfaces`, async () => {
      await setTheme(page, theme);
      await page.locator('[data-nav=studio]').first().click();
      for (const panel of ['wardrobe', 'preview', 'compare', 'combinations', 'boards', 'stylist']) {
        await openPanel(page, panel);
        await capture(`${theme}/${panel}`);
        if (panel === 'wardrobe') {
          await page.locator('#search').fill('no matching owned garment');
          await capture(`${theme}/collection-empty`);
          await page.locator('#search').fill('');
          for (const category of ['top', 'bottom', 'all']) {
            await page.locator(`[data-category="${category}"]`).click();
            await capture(`${theme}/collection-${category}`);
          }
        }
        if (panel === 'preview') {
          await click(page, page.locator('#look-rating .fashion-score'));
          await page.locator('.score-provenance summary').click();
          await capture(`${theme}/score-and-method`);
          await page.getByRole('button', { name: 'Close score', exact: true }).click();
          await click(page, page.locator('#look-rating .personal-rating'));
          await capture(`${theme}/rating`);
          await page.locator('#personal-rating-dialog input[value="4"]').check();
          await page.getByRole('button', { name: 'Save my rating', exact: true }).click();
          await click(page, page.locator('#save-look'));
        }
        if (panel === 'compare') {
          await page.locator('#compare-display').selectOption('board');
          await page.locator('#compare-left').selectOption('red-tee--white-half-sleeve--black-cargos--layered');
          await capture(`${theme}/compare-layered-board`);
          await page.locator('#compare-swap').click();
          await capture(`${theme}/compare-swapped`);
        }
        if (panel === 'combinations') {
          const ids = await page.locator('.style-family[data-style-family]').evaluateAll(families => families.map(family => (family as HTMLElement).dataset.styleFamily!));
          for (const id of ids) {
            const family = await openStyle(page, id);
            await capture(`${theme}/style-${id}-expanded`);
            for (const field of ['outer', 'top', 'bottom']) {
              const select = family.locator(`[data-gallery-${field}="${id}"]`);
              if (!await select.isVisible() || !await select.isEnabled()) continue;
              const last = await select.locator('option').last().getAttribute('value');
              await select.selectOption(last!);
            }
            const options = family.locator('details[data-style-options]');
            const summary = options.locator(':scope>summary');
            if (await summary.isVisible()) {
              if (!await options.evaluate(node => (node as HTMLDetailsElement).open)) await summary.click();
              for (const field of ['hem', 'sleeves']) {
                const select = family.locator(`details[data-style-options] [data-gallery-${field}]`);
                if (!await select.isVisible() || !await select.isEnabled()) continue;
                const last = await select.locator('option').last().getAttribute('value');
                await select.selectOption(last!);
              }
            }
            await capture(`${theme}/style-${id}-alternate-options`);
            await family.locator(':scope>summary').click();
          }
        }
        if (panel === 'boards') {
          await page.locator('[data-open-board]').first().click();
          await capture(`${theme}/board-dialog`);
          await page.locator('#board-close').click();
          await page.locator('#board-mode').selectOption('layered');
          await page.locator('#board-hem').selectOption('tucked');
          await capture(`${theme}/boards-empty`);
          await page.locator('#board-hem').selectOption('');
          await page.locator('[data-open-board]').first().click();
          await capture(`${theme}/layered-board-dialog`);
          await page.locator('#board-close').click();
          await page.locator('#board-garment').selectOption('red-tee');
          await click(page, await boardCard(page, 'red-tee--white-half-sleeve--black-cargos--layered'));
          await page.locator('#board-use').click();
          await capture(`${theme}/unpictured-three-piece-selection`);
          await click(page, page.locator('#selection-clear'));
          await capture(`${theme}/empty-selection`);
          await click(page, page.locator('#selection-restore'));
          await page.locator('button[data-panel=boards]').click();
          await page.locator('#board-garment').selectOption('');
          await page.locator('#board-mode').selectOption('');
        }
        if (panel === 'stylist') {
          const pages = await page.locator('#stylist-navigation option').count();
          for (let index = 0; index < pages; index++) {
            await page.locator('#stylist-navigation select').selectOption(String(index));
            await capture(`${theme}/pairing-page-${index + 1}`);
          }
        }
      }
      await page.locator('[data-nav=random]').click();
      await capture(`${theme}/today-before-pick`);
      await page.locator('#random-pick').click();
      await expect(page.locator('#random-pick')).toBeEnabled();
      await capture(`${theme}/today-result`);
      await page.locator('[data-nav=saved]').first().click();
      await capture(`${theme}/saved-populated`);
      const savedRemovals = page.locator('#saved-grid [data-remove]');
      const savedCount = await savedRemovals.count();
      expect(savedCount).toBeGreaterThan(0);
      for (let count = savedCount; count > 0; count--) {
        await click(page, savedRemovals.first());
        await expect(savedRemovals).toHaveCount(count - 1);
      }
      await capture(`${theme}/saved-empty`);
      await page.locator('[data-nav=tools]').first().click();
      for (const id of ['daily', 'diary', 'board', 'inspiration', 'capsule', 'purchase', 'colour']) {
        await tool(page, id);
        await capture(`${theme}/tool-${id}`);
        if (id === 'colour') {
          await page.locator('#colour-context').selectOption('all');
          for (const summary of await page.locator('.tool-content details>summary').all()) {
            if (!await summary.evaluate(element => (element.parentElement as HTMLDetailsElement).open)) await summary.click();
          }
          await expect(page.locator('.tool-content details:not([open])')).toHaveCount(0);
          await capture(`${theme}/colour-all-expanded`);
        }
      }
      for (const id of ['garment-photo-form', 'restore-form']) {
        await tool(page, id === 'garment-photo-form' ? 'photos' : 'backup');
        await screen(page, page.locator(`#${id}`));
        await capture(`${theme}/${id}`);
      }
      await openOptions(page);
      await capture(`${theme}/options-all-sliders`);
      await page.locator('#about-button').click();
      const pages = await page.locator('#about-navigation option').count();
      for (let index = 0; index < pages; index++) {
        await page.locator('#about-navigation select').selectOption(String(index));
        await capture(`${theme}/information-page-${index + 1}`);
      }
      const closeInformation = page.getByRole('button', { name: 'Close information' });
      await closeInformation.focus();
      await expect(closeInformation).toBeFocused();
      const closeBounds = await closeInformation.boundingBox();
      expect(closeBounds!.y).toBeGreaterThanOrEqual(0);
      expect(closeBounds!.y + closeBounds!.height).toBeLessThanOrEqual(size.height);
      await page.keyboard.press('Enter');
      await expect(page.locator('#about-dialog')).not.toBeVisible();
      await openOptions(page);
      await page.locator('#export-data').click();
      await capture(`${theme}/private-export`);
      await page.getByRole('button', { name: 'Close export', exact: true }).click();
    });
  } finally {
    await info.attach('interface-census', { body: JSON.stringify(census, null, 2), contentType: 'application/json' });
    await info.attach('interface-timings', { body: JSON.stringify(timings, null, 2), contentType: 'application/json' });
  }
  const issues = census.flatMap(entry => entry.issues.map(issue => `${entry.surface}: ${issue}`));
  expect(issues, `${issues.length} measured formatting defects; full per-surface census attached`).toEqual([]);
});

test('storage, image, maintenance and export failures keep readable layouts and reachable actions', async ({ page }, info) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', { get() { throw new DOMException('Blocked fixture', 'SecurityError'); } });
    Storage.prototype.setItem = () => { throw new DOMException('Full fixture', 'QuotaExceededError'); };
  });
  const census: Census[] = [];
  try {
    for (const size of [{ width: 1440, height: 1100 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
      await page.setViewportSize(size);
      for (const theme of ['light', 'dark'] as const) {
        await page.goto('./'); await enter(page); await setTheme(page, theme);
        const label = `${size.width}/${theme}`;
        await openOptions(page);
        const slider = page.getByRole('slider', { name: 'Glass opacity strength' });
        await slider.focus(); await page.keyboard.press('End');
        await page.keyboard.press('Escape');
        await expect(page.locator('#storage-notice')).toBeVisible();
        await click(page, page.locator('#look-rating .personal-rating'));
        await expect(page.locator('#personal-rating-status')).toBeVisible();
        census.push(await inspect(page, `${label}/temporary-rating`));
        await page.getByRole('button', { name: 'Close rating', exact: true }).click();
        const source = await page.locator('#look-photo img').evaluate(image => (image as HTMLImageElement).src);
        await page.route(source, route => route.abort());
        await page.reload(); await enter(page); await setTheme(page, theme);
        await page.locator('button[data-panel=preview]').click();
        await expect(page.locator('#look-photo .image-failure')).toBeVisible();
        census.push(await inspect(page, `${label}/image-failure`));
        await page.locator('[data-nav=tools]').first().click();
        await expect(page.locator('#tools-view')).toHaveAttribute('aria-busy', 'false');
        census.push(await inspect(page, `${label}/storage-unreadable`));
        await tool(page, 'backup');
        await (await screen(page, page.locator('#restore-form [name=backup]'))).setInputFiles({
          name: 'invalid-private-tools-backup.json', mimeType: 'application/json', buffer: Buffer.from('{}'),
        });
        await page.locator('#restore-form [name=confirm]').check();
        await click(page, page.locator('#restore-form button'));
        await expect(page.locator('.tool-error')).toBeVisible();
        census.push(await inspect(page, `${label}/invalid-restore`));
        await openOptions(page);
        await page.locator('#export-data').click();
        await page.evaluate(() => { URL.createObjectURL = () => { throw new Error('Blocked download fixture'); }; });
        await page.locator('#download-preferences').click();
        await expect(page.locator('#export-status')).toContainText('Export failed');
        census.push(await inspect(page, `${label}/export-failure`));
        await page.getByRole('button', { name: 'Close export', exact: true }).click();
        await page.unroute(source);
      }
    }
  } finally {
    await info.attach('interface-failure-census', { body: JSON.stringify(census, null, 2), contentType: 'application/json' });
  }
  expect(census.flatMap(entry => entry.issues.map(issue => `${entry.surface}: ${issue}`))).toEqual([]);
});
