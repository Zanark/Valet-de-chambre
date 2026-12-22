import { expect, test } from '@playwright/test';
import { collectionTypes, matchesCollection } from '../../src/collection-filters';
import { wardrobe } from '../../src/wardrobe';
import { enter, openOptions, setTheme } from './viewport-helpers';

for (const viewport of [{ width: 1440, height: 1100 }, { width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
  test(`Collection types wrap and filter within the selected parent at ${viewport.width}x${viewport.height}`, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await page.locator('.panel-tabs [data-panel=wardrobe]').click();
    const picker = page.locator('#collection-type-picker');
    await expect(picker).not.toHaveAttribute('open');
    const collapsedHeader = await page.locator('.wardrobe').evaluate(panel =>
      panel.querySelector('#garments')!.getBoundingClientRect().top - panel.getBoundingClientRect().top);
    expect(collapsedHeader).toBeLessThanOrEqual(420);
    expect(await picker.locator('summary').evaluate(element => getComputedStyle(element).fontSize)).toBe('24px');
    expect(await page.locator('.wardrobe').evaluate(element => parseFloat(getComputedStyle(element).rowGap))).toBeGreaterThanOrEqual(12);
    const status = await page.locator('#collection-status').evaluate(element => {
      const style = getComputedStyle(element);
      return { align: style.textAlign, padding: [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft] };
    });
    expect(status).toEqual({ align: 'left', padding: ['6px', '24px', '6px', '24px'] });
    expect(await page.locator('#garments').evaluate(element => element.clientHeight)).toBeGreaterThanOrEqual(260);
    await picker.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(picker).toHaveAttribute('open', '');
    const expandedHeader = await page.locator('.wardrobe').evaluate(panel =>
      panel.querySelector('#garments')!.getBoundingClientRect().top - panel.getBoundingClientRect().top);
    expect(expandedHeader - collapsedHeader).toBeGreaterThan(80);
    const buttons = page.locator('#collection-types button');
    const cards = page.locator('#garments [data-garment]');
    const selection = await page.locator('[data-selected-piece]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-selected-piece')));
    await expect(buttons).toHaveCount(collectionTypes.length + 1);
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      expect(await page.locator('#collection-types').evaluate(root => {
        const box = root.getBoundingClientRect();
        return root.scrollWidth <= root.clientWidth + 1 && root.scrollHeight <= root.clientHeight + 1
          && getComputedStyle(root).overflowX === 'visible'
          && [...root.children].every(child => {
            const rect = child.getBoundingClientRect();
            const style = getComputedStyle(child);
            return rect.width >= 44 && rect.height >= 44 && rect.left >= box.left - 1
              && rect.right <= box.right + 1 && rect.top >= box.top - 1 && rect.bottom <= box.bottom + 1
              && style.borderTopLeftRadius === '0px' && style.borderTopRightRadius === '0px'
              && style.borderBottomLeftRadius === '0px' && style.borderBottomRightRadius === '0px';
          });
      })).toBe(true);
    }
    if (viewport.height > 700) await page.screenshot({ path: testInfo.outputPath('collection-types.png') });
    await page.locator('[data-category=top]').click();
    await expect(buttons).toHaveCount(collectionTypes.filter(type => type.category === 'top').length + 1);
    await expect(page.locator('[data-collection-type=cargo-trousers]')).toHaveCount(0);
    const henley = page.locator('[data-collection-type=henley]');
    await henley.focus(); await page.keyboard.press('Enter');
    await expect(henley).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#collection-type-label')).toHaveText('Henley');
    await picker.locator('summary').click();
    await expect(picker).not.toHaveAttribute('open');
    await expect(henley).toBeHidden();
    await expect(page.locator('#collection-type-label')).toHaveText('Henley');
    await expect(cards).toHaveCount(wardrobe.filter(item => matchesCollection(item, 'top', 'henley')).length);
    await picker.locator('summary').click();
    await expect(cards).toHaveCount(wardrobe.filter(item => matchesCollection(item, 'top', 'henley')).length);
    await page.locator('#search').fill('white');
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toHaveAttribute('data-garment', 'white-henley');
    await page.locator('[data-category=bottom]').click();
    await expect(page.locator('#collection-type-label')).toHaveText('All types');
    await expect(page.locator('[data-collection-type=all]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-collection-type=henley]')).toHaveCount(0);
    await expect(cards).toHaveCount(0);
    await page.locator('#search').fill('');
    await page.locator('[data-collection-type=cargo-trousers]').click();
    await expect(cards).toHaveCount(wardrobe.filter(item => matchesCollection(item, 'bottom', 'cargo-trousers')).length);
    await page.locator('[data-collection-type=straight-fit-jeans]').click();
    await expect(cards).toHaveCount(2);
    await expect(cards.locator('.garment-info')).toContainText(['Straight fit denim', 'Straight fit denim']);
    await expect(page.locator('#garments [data-garment=blue-jeans]')).toHaveCount(1);
    await expect(page.locator('#garments [data-garment=light-grey-jeans]')).toHaveCount(1);
    await page.locator('[data-category=all]').click();
    await expect(buttons).toHaveCount(collectionTypes.length + 1);
    await expect(cards).toHaveCount(wardrobe.length);
    expect(await page.locator('[data-selected-piece]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-selected-piece')))).toEqual(selection);
    const empty = collectionTypes.find(type => !wardrobe.some(item => matchesCollection(item, 'all', type.id)));
    if (empty) {
      await page.locator(`[data-collection-type="${empty.id}"]`).click();
      await expect(cards).toHaveCount(0);
      await expect(page.locator('#garments .empty-state')).toBeVisible();
    }
    await page.locator('[data-category=all]').click();
    const gallery = page.locator('#garments');
    await gallery.focus(); await page.keyboard.press('PageDown');
    await expect.poll(() => gallery.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
  });
}

test('all workspaces and dialogs suppress scrollbar chrome without suppressing native scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  const checkScrollbars = async (): Promise<void> => {
    expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('*')].filter(node =>
      node.checkVisibility() && /auto|scroll/.test(`${getComputedStyle(node).overflowY} ${getComputedStyle(node).overflowX}`)
    ).map(node => {
      const style = getComputedStyle(node);
      return { id: node.id || node.tagName, width: style.scrollbarWidth, gutter: style.scrollbarGutter,
        webkit: getComputedStyle(node, '::-webkit-scrollbar').display };
    }).filter(node => node.width !== 'none' || node.gutter !== 'auto' || node.webkit !== 'none'))).toEqual([]);
  };
  for (const panel of ['wardrobe', 'preview', 'compare', 'combinations', 'boards', 'stylist']) {
    await page.locator(`.panel-tabs [data-panel="${panel}"]`).click();
    await checkScrollbars();
  }
  for (const view of ['random', 'saved', 'tools']) {
    await page.locator(`[data-nav="${view}"]`).first().click();
    if (view === 'tools') await expect(page.locator('#tools-view')).toHaveAttribute('aria-busy', 'false');
    await checkScrollbars();
  }
  await openOptions(page);
  await page.locator('#about-button').click();
  await expect(page.locator('#about-dialog')).toBeVisible();
  await checkScrollbars();
  await page.keyboard.press('Escape');
  await expect(page.locator('#about-dialog')).toBeHidden();
});
