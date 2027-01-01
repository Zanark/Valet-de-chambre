import { expect, test } from '@playwright/test';
import { collectionCategories, collectionTypes, matchesCollection } from '../../src/collection-filters';
import { isInventoryOnlyCategory } from '../../src/inventory-category';
import { outfitWardrobe, wardrobe } from '../../src/wardrobe';
import { collectionAddedDates, sortCollection } from '../../src/collection-sort';
import { enter, openOptions, openPanel, setTheme } from './viewport-helpers';

const outfitTypes = collectionTypes.filter(type => !isInventoryOnlyCategory(type.category) && type.id !== 'belts');

for (const viewport of [{ width: 1440, height: 1100 }, { width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
  test(`Collection types wrap and filter within the selected parent at ${viewport.width}x${viewport.height}`, { tag: '@onboarding-inventory' }, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await page.locator('.panel-tabs [data-panel=wardrobe]').click();
    await expect(page.locator('.wardrobe .section-heading .eyebrow')).toHaveCount(0);
    const picker = page.locator('#collection-type-picker');
    await expect(picker).not.toHaveAttribute('open');
    const collapsedHeader = await page.locator('.wardrobe').evaluate(panel =>
      panel.querySelector('#garments')!.getBoundingClientRect().top - panel.getBoundingClientRect().top);
    expect(collapsedHeader).toBeLessThanOrEqual(420);
    const filterGroup = page.getByRole('group', { name: 'Filter garments' });
    const filters = await filterGroup.getByRole('button').evaluateAll(nodes => nodes.map(node => {
      const { top, width, height, left, right } = node.getBoundingClientRect();
      return { top, width, height, left, right, clipped: node.scrollWidth > node.clientWidth + 1 };
    }));
    expect(filters).toHaveLength(collectionCategories.length);
    const bounds = (await filterGroup.boundingBox())!;
    expect(filters.every(filter => !filter.clipped && filter.width >= 44 && filter.height >= 44
      && filter.left >= bounds.x - 1 && filter.right <= bounds.x + bounds.width + 1)).toBe(true);
    const rows = [...new Set(filters.map(filter => filter.top))];
    if (viewport.width <= 600) {
      expect(rows.map(y => filters.filter(filter => filter.top === y).length)).toEqual([4, 4]);
    } else {
      expect(rows).toHaveLength(1);
    }
    expect(await page.locator('.wardrobe .section-number').evaluate(element => getComputedStyle(element).fontSize))
      .toBe(viewport.width <= 360 ? '80px' : '96px');
    expect(await page.locator('#search').evaluate(element => getComputedStyle(element).fontSize)).toBe('14px');
    expect((await page.locator('.wardrobe .search').boundingBox())!.height).toBeGreaterThanOrEqual(48);
    const searchIcon = page.locator('.wardrobe .search-icon');
    await expect(searchIcon).toHaveAttribute('aria-hidden', 'true');
    const iconBox = (await searchIcon.boundingBox())!;
    const inputBox = (await page.locator('#search').boundingBox())!;
    expect(iconBox.y + iconBox.height / 2).toBeCloseTo(inputBox.y + inputBox.height / 2, 0);
    expect(await picker.locator('summary').evaluate(element => getComputedStyle(element).fontSize)).toBe('9.6px');
    expect((await picker.locator('summary').boundingBox())!.height).toBeGreaterThanOrEqual(48);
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
    expect(await cards.locator('.garment-info').evaluateAll(nodes => nodes.map(node => ({
      text: node.textContent, children: node.children.length, name: node.querySelector('strong')?.textContent,
    })))).toEqual(sortCollection(outfitWardrobe, 'added', 'desc').map(item => ({ text: item.name, children: 1, name: item.name })));
    await expect(cards.locator('.garment-number,.selected-check')).toHaveCount(0);
    const selection = await page.locator('[data-selected-piece]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-selected-piece')));
    await expect(buttons).toHaveCount(outfitTypes.length + 1);
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      await page.locator('#search').focus();
      await expect(page.locator('#search')).toBeFocused();
      expect(await page.locator('.wardrobe .search').evaluate(element => {
        const wrapper = getComputedStyle(element);
        const input = getComputedStyle(element.querySelector('input')!);
        return { style: wrapper.outlineStyle, width: wrapper.outlineWidth, offset: wrapper.outlineOffset,
          radius: parseFloat(wrapper.borderRadius), input: input.outlineStyle };
      })).toEqual({ style: 'solid', width: '2px', offset: '3px', radius: 9, input: 'none' });
      expect(await page.locator('#collection-types').evaluate(root => {
        const box = root.getBoundingClientRect();
        return root.scrollWidth <= root.clientWidth + 1 && root.scrollHeight <= root.clientHeight + 1
          && getComputedStyle(root).overflowX === 'visible'
          && [...root.children].every(child => {
            const rect = child.getBoundingClientRect();
            const style = getComputedStyle(child);
            return rect.width >= 44 && rect.height >= (innerWidth <= 1050 ? 44 : 38) && rect.left >= box.left - 1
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
    await page.locator('[data-collection-type=cargo-joggers]').click();
    for (const id of ['beige-cargo-joggers', 'grey-cargo-joggers', 'brown-cargo-joggers']) {
      const product = page.locator(`#garments [data-garment="${id}"] img`);
      await product.scrollIntoViewIfNeeded();
      await expect(product).toHaveAttribute('src', new RegExp(`revisions/${id}-clean-v2-outlined\\.webp\\?v=[a-f0-9]{12}$`));
      await expect.poll(() => product.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBe(600);
    }
    await page.locator('[data-collection-type=cargo-jeans]').click();
    expect(await cards.evaluateAll(nodes => nodes.map(node => node.getAttribute('data-garment')).sort()))
      .toEqual(['black-cargos', 'deep-charcoal-cargos', 'indigo-cargo-jeans', 'olive-cargos']);
    await expect(cards.locator('.garment-info')).toContainText([/cargo jeans/, /cargo jeans/, /cargo jeans/, /cargo jeans/]);
    await page.locator('[data-collection-type=cargo-trousers]').click();
    await expect(cards).toHaveCount(wardrobe.filter(item => matchesCollection(item, 'bottom', 'cargo-trousers')).length);
    await page.locator('[data-collection-type=straight-fit-jeans]').click();
    const straightFitIds = ['blue-jeans', 'brown-straight-fit-jeans', 'deep-black-straight-jeans', 'light-grey-jeans'];
    await expect(cards).toHaveCount(straightFitIds.length);
    await expect(cards.locator('.garment-info')).toContainText(sortCollection(wardrobe.filter(item =>
      matchesCollection(item, 'bottom', 'straight-fit-jeans')), 'added', 'desc').map(item => item.name));
    expect(await cards.evaluateAll(nodes => nodes.map(node => node.getAttribute('data-garment')).sort()))
      .toEqual(straightFitIds);
    await page.locator('[data-collection-type=traditional-bottoms]').click();
    expect(await cards.evaluateAll(nodes => nodes.map(node => node.getAttribute('data-garment')).sort()))
      .toEqual(['black-kurta-pajama', 'burgundy-sherwani-trousers', 'cyan-silver-dupatta-trousers', 'gold-accents-trousers', 'pink-sherwani-trousers']);
    await page.locator('[data-category=top]').click();
    await expect(page.locator('[data-collection-type=traditional-bottoms]')).toHaveCount(0);
    await page.locator('[data-collection-type=indian-traditional-wear]').click();
    expect(await cards.evaluateAll(nodes => nodes.map(node => node.getAttribute('data-garment')).sort()))
      .toEqual(['black-kurta', 'cyan-silver-dupatta-kurta', 'full-size-sherwani', 'gold-accents-kurta', 'mehendi-kurta', 'vest-jacket-sherwani', 'yellow-kurta']);
    const footwear = filterGroup.getByRole('button', { name: /^Footwear\b/ });
    await footwear.focus(); await page.keyboard.press('Enter');
    await expect(footwear).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.outfit-desk')).toBeHidden();
    await expect(page.locator('#collection-status')).toBeHidden();
    await expect(cards).toHaveCount(0);
    const footwearCards = page.locator('#garments [data-garment-record]');
    await expect(footwearCards).toHaveCount(wardrobe.filter(item => item.category === 'footwear').length);
    expect(await buttons.evaluateAll(nodes => nodes.map(node => (node as HTMLButtonElement).dataset.collectionType)))
      .toEqual(['all', 'sneakers', 'mojari']);
    await page.locator('[data-category=all]').click();
    await expect(buttons).toHaveCount(outfitTypes.length + 1);
    await expect(cards).toHaveCount(outfitWardrobe.length);
    expect(await page.locator('[data-selected-piece]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-selected-piece')))).toEqual(selection);
    const empty = outfitTypes.find(type => !wardrobe.some(item => matchesCollection(item, 'all', type.id)));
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

for (const width of [2457, 1440, 390, 320]) {
  test(`Collection sorting defaults to newest online and keeps independent accessible controls at ${width}px`, { tag: '@onboarding-inventory' }, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page); await openPanel(page, 'wardrobe');
    const picker = page.locator('#collection-sort-picker');
    const label = page.locator('#collection-sort-label');
    const direction = page.locator('#collection-sort-direction');
    const cards = page.locator('#garments [data-garment]');
    const ids = () => cards.evaluateAll(nodes => nodes.map(node => node.getAttribute('data-garment')));
    const selection = await page.locator('[data-selected-piece]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-selected-piece')));
    await expect(label).toHaveText('Sort: Date added online');
    await expect(direction).toHaveAttribute('data-direction', 'desc');
    expect(await ids()).toEqual(sortCollection(outfitWardrobe, 'added', 'desc').map(item => item.id));
    const recentlyVerified = [
      'warm-brown-solid-oversized-tee', 'black-solid-oversized-tee', 'mint-dress-shirt',
      'teal-checked-necktie', 'black-clip-on-braces', 'charcoal-tailored-trousers',
    ];
    expect((await ids()).filter(id => id && recentlyVerified.includes(id))).toEqual(recentlyVerified);
    const dates = (await ids()).flatMap(id => id && collectionAddedDates[id] ? [Date.parse(collectionAddedDates[id].addedAt)] : []);
    expect(dates.length).toBeGreaterThan(0);
    expect(dates).toEqual([...dates].sort((a, b) => b - a));
    await direction.focus(); await page.keyboard.press('Enter');
    await expect(picker).not.toHaveAttribute('open');
    await expect(direction).toHaveAttribute('aria-label', 'Sort descending');
    expect(await ids()).toEqual(sortCollection(outfitWardrobe, 'added', 'asc').map(item => item.id));
    await label.focus(); await page.keyboard.press('Enter');
    await expect(picker).toHaveAttribute('open');
    await page.locator('[data-collection-sort=name]').focus(); await page.keyboard.press('Enter');
    await expect(label).toBeFocused();
    await expect(picker).not.toHaveAttribute('open');
    expect(await ids()).toEqual(sortCollection(outfitWardrobe, 'name', 'asc').map(item => item.id));
    await page.locator('[data-category=top]').click();
    await page.locator('#search').fill('shirt');
    const filtered = wardrobe.filter(item => matchesCollection(item, 'top', 'all') && `${item.name} ${item.detail}`.toLowerCase().includes('shirt'));
    expect(await ids()).toEqual(sortCollection(filtered, 'name', 'asc').map(item => item.id));
    await direction.click();
    expect(await ids()).toEqual(sortCollection(filtered, 'name', 'desc').map(item => item.id));
    await label.click(); await page.keyboard.press('Escape');
    await expect(picker).not.toHaveAttribute('open');
    await expect(label).toBeFocused();
    await label.click(); await page.locator('#search').click();
    await expect(picker).not.toHaveAttribute('open');
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      await label.click();
      await expect(page.getByText('Online dates use successful website publications, not purchase or local file dates.', { exact: true })).toHaveCount(0);
      const bounds = await page.locator('.collection-sort-control').evaluate(control => {
        const row = control.parentElement!.getBoundingClientRect();
        const box = control.getBoundingClientRect();
        const toggle = control.querySelector('#collection-sort-direction')!.getBoundingClientRect();
        const method = control.querySelector('summary')!.getBoundingClientRect();
        const menu = control.querySelector('.collection-sort-options')!.getBoundingClientRect();
        return { aligned: Math.abs(method.top - toggle.top) < 1 && Math.abs(method.height - toggle.height) < 1,
          inside: box.left >= row.left && box.right <= row.right + 1 && menu.left >= 0 && menu.right <= innerWidth,
          targets: toggle.width >= 44 && toggle.height >= 44 && method.height >= 44,
          compact: box.width <= (innerWidth <= 360 ? 148 : 174) };
      });
      expect(bounds).toEqual({ aligned: true, inside: true, targets: true, compact: true });
      await page.screenshot({ path: testInfo.outputPath(`collection-sort-${theme}.png`) });
      await label.click();
    }
    expect(await page.locator('[data-selected-piece]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-selected-piece')))).toEqual(selection);
    await page.reload(); await enter(page); await openPanel(page, 'wardrobe');
    await expect(label).toHaveText('Sort: Date added online');
    await expect(direction).toHaveAttribute('data-direction', 'desc');
  });
}

test('Inventory keeps garment descriptions and sizes outside the image-and-name-only Collection', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await page.locator('.topbar [data-nav=tools]').click();
  await expect(page.locator('#tools-view')).toHaveAttribute('aria-busy', 'false');
  await page.locator('#tool-picker').selectOption('inventory');
  const inventory = page.locator('#tool-inventory');
  await expect(inventory.locator('[data-inventory-garment]')).toHaveCount(wardrobe.length);
  for (const item of wardrobe) {
    const record = inventory.locator(`[data-inventory-garment="${item.id}"]`);
    await expect(record.locator('h4')).toHaveText(item.name);
    await expect(record).toContainText(item.detail);
    await expect(record).toContainText(`Size ${item.size ?? 'unknown'}`);
  }
  await page.locator('.topbar [data-nav=studio]').click();
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await page.locator('#search').fill('fine-knit');
  await expect(page.locator('#garments [data-garment]')).toHaveCount(
    wardrobe.filter(item => `${item.name} ${item.detail}`.toLowerCase().includes('fine-knit')).length);
  await expect(page.locator('#garments .garment-info > :not(strong)')).toHaveCount(0);
});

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
    await openPanel(page, panel);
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
