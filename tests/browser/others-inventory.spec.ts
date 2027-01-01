import { expect, test } from '@playwright/test';
import { click, enter, expectedOutlinedProduct, openPanel, tool } from './viewport-helpers';

const vests = [
  ['white-sleeveless-vest', 2], ['pink-sleeveless-vest', 3], ['mint-sleeveless-vest', 3],
  ['navy-sleeveless-vest', 3], ['black-sleeveless-vest', 3], ['maroon-sleeveless-vest', 1], ['black-jersey-vest', 2],
  ['red-striped-jersey-vest', 1], ['light-grey-jersey-vest', 2], ['olive-jersey-vest', 1],
] as const;
const shorts = [
  'navy-adidas-shorts', 'lilac-relaxed-shorts', 'white-waffle-texture-shorts',
  'white-athletic-shorts', 'black-active-shorts', 'navy-jersey-shorts', 'heather-grey-shorts',
] as const;
const socks = [
  ['grey-striped-ankle-socks', 1], ['navy-blue-ankle-socks', 1], ['black-adidas-ankle-socks', 3],
  ['black-striped-ankle-socks', 1], ['dark-grey-artengo-ankle-socks', 1], ['heather-grey-ankle-socks', 1],
  ['white-grey-ankle-socks', 1], ['orange-grip-ankle-socks', 1],
] as const;
const crewSocks = [
  ['grey-striped-crew-socks', 1], ['white-crew-socks', 2], ['navy-ribbed-crew-socks', 1], ['cream-ribbed-crew-socks', 1],
  ['olive-ribbed-crew-socks', 1], ['black-jockey-crew-socks', 2], ['navy-jockey-crew-socks', 1], ['grey-jockey-crew-socks', 2],
  ['navy-adidas-crew-socks', 1], ['off-white-adidas-crew-socks', 1], ['black-adidas-crew-socks', 1], ['brown-adidas-crew-socks', 1],
  ['charcoal-ribbed-crew-socks', 1], ['beige-ribbed-crew-socks', 1],
  ['white-crocodile-crew-socks', 1], ['black-ribbed-crew-socks', 1],
] as const;
const sockIds = new Set<string>([...socks, ...crewSocks].map(([id]) => id));
const headwear = ['konoha-head-band', 'white-ediko-cap', 'black-ediko-cap'] as const;
const belts = ['hook-belt', 'nylon-belt', 'matte-black-leather-belt', 'stretch-belt',
  'glossy-buckle-leather-belt', 'shirt-tucker-belt'] as const;
const others = [...vests, ['checked-boxer-shorts', 10] as const, ...shorts.map(id => [id, 1] as const), ...socks,
  ...crewSocks, ...headwear.map(id => [id, 1] as const)];
const athletic = [
  ['black-swimming-trunks', 'swimming-trunks', 1],
  ['black-swimming-cap', 'swimming-caps', 1],
  ['green-accent-swimming-goggles', 'swimming-goggles', 1],
  ['black-padded-cycling-shorts', 'cycling-shorts', 2],
  ['black-bandana', 'bandanas', 5],
  ['yellow-floral-bandana', 'bandanas', 3],
  ['black-arm-sleeves', 'arm-sleeves', 2, 'pairs'],
  ['back-support-belt', 'back-support', 1],
  ['black-knee-sleeves', 'knee-sleeves', 1, 'pairs'],
  ['blue-black-fitness-gloves', 'fitness-gloves', 1, 'pairs'],
  ['green-emblem-wrist-support-band', 'wrist-support', 1],
  ['grey-melange-quarter-zip-jersey', 'quarter-zip-jerseys', 1],
  ['ochre-yellow-quarter-zip-jersey', 'quarter-zip-jerseys', 1],
  ['bewakoof-brown-athletic-joggers', 'athletic-joggers', 1],
  ['bewakoof-blue-athletic-joggers', 'athletic-joggers', 1],
  ['black-performance-tee', 'athletic-short-sleeves', 1],
  ['navy-blue-panel-jersey', 'athletic-short-sleeves', 1],
  ['turquoise-navy-jersey', 'athletic-short-sleeves', 1],
  ['neon-green-athletic-jersey', 'athletic-short-sleeves', 1],
  ['red-adidas-cotton-athletic-jersey', 'athletic-short-sleeves', 1],
  ['red-adidas-three-stripe-athletic-jersey', 'athletic-short-sleeves', 1],
  ['orange-adidas-training-jersey', 'athletic-short-sleeves', 1],
  ['black-batman-athletic-tee', 'athletic-short-sleeves', 1],
  ['black-cuffed-athletic-joggers', 'athletic-joggers', 1],
  ['black-active-joggers', 'athletic-joggers', 1],
  ['black-lounge-joggers', 'athletic-joggers', 1],
  ['black-paisley-athletic-joggers', 'athletic-joggers', 1],
  ['black-side-stripe-athletic-joggers', 'athletic-joggers', 1],
] as const;
const typeSizes = new Map([['sleeveless-vests', 6], ['casual-shorts', shorts.length], ['bandanas', 2], ['ankle-socks', 8],
  ['full-length-socks', crewSocks.length], ['headwear', 3], ['belts', 6], ['quarter-zip-jerseys', 2],
  ['athletic-short-sleeves', 8], ['athletic-joggers', 7]]);
const ids = new Set<string>([...[...others, ...athletic].map(([id]) => id), ...belts]);
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

for (const viewport of [{ width: 1440, height: 900 }, { width: 320, height: 740 }]) {
  test(`Others shows one read-only product card per item and badges only multiples at ${viewport.width}px`,
    { tag: '@onboarding-inventory' }, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    const selection = page.locator('#selected-look [data-selected-piece]');
    const selected = () => selection.evaluateAll(pieces => pieces.map(piece => piece.getAttribute('data-selected-piece')));
    const before = await selected();
    await openPanel(page, 'wardrobe');
    const filters = page.getByRole('group', { name: 'Filter garments' }).getByRole('button');
    expect(await filters.evaluateAll(items => items.map(item => (item as HTMLButtonElement).dataset.category)))
      .toEqual(['all', 'top', 'bottom', 'accessory', 'accessories', 'athletic', 'footwear', 'other']);
    await expect(page.locator('#garments [data-garment-record]')).toHaveCount(0);
    const othersTab = page.getByRole('button', { name: /^Others\b/ });
    await othersTab.focus(); await page.keyboard.press('Enter');
    await expect(othersTab).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.outfit-desk')).toBeHidden();
    await expect(page.locator('#garments .garment-card')).toHaveCount(others.length);
    const firstRow = await page.locator('#garments .garment-card').evaluateAll(cards => {
      const top = cards[0].getBoundingClientRect().top;
      return cards.filter(card => Math.abs(card.getBoundingClientRect().top - top) < 1).length;
    });
    expect(firstRow).toBe(viewport.width === 1440 ? 6 : 2);
    await expect(page.locator('#garments button')).toHaveCount(0);
    await expect(page.locator('#garments .garment-quantity')).toHaveCount(12);
    for (const [id, quantity] of others) {
      const card = page.locator(`[data-garment-record="${id}"]`);
      const image = card.locator('img');
      const url = new URL(expectedOutlinedProduct(id, page.url()).url);
      await expect(image).toHaveAttribute('src', `${url.pathname}${url.search}`);
      const badge = card.locator('.garment-quantity');
      if (quantity > 1) {
        await expect(badge).toHaveText(String(quantity));
        await expect(badge).toHaveAccessibleName(`${quantity} owned ${sockIds.has(id) ? 'pairs' : 'copies'}`);
        const [label, frame] = await Promise.all([badge.boundingBox(), card.locator('.garment-art').boundingBox()]);
        expect(label!.x + label!.width).toBeLessThan(frame!.x + frame!.width);
        expect(frame!.x + frame!.width - label!.x - label!.width).toBeLessThan(12);
        expect(label!.y - frame!.y).toBeGreaterThan(0);
        expect(label!.y - frame!.y).toBeLessThan(12);
      } else await expect(badge).toHaveCount(0);
    }
    const lightBlue = page.locator('[data-garment-record=mint-sleeveless-vest]');
    const label = lightBlue.getByText('Light blue sleeveless vest', { exact: true });
    await expect(label).toBeVisible();
    await lightBlue.locator('img').scrollIntoViewIfNeeded();
    await expect.poll(() => lightBlue.locator('img').evaluate(img => (img as HTMLImageElement).naturalWidth)).toBe(600);
    await label.click();
    expect(await selected()).toEqual(before);
    if (viewport.width === 1440) {
      await page.locator('#collection-sort-label').click();
      await page.getByRole('button', { name: 'Number of pieces', exact: true }).click();
      const cardIds = () => page.locator('[data-garment-record]').evaluateAll(cards =>
        cards.map(card => card.getAttribute('data-garment-record')));
      expect((await cardIds()).slice(0, 5)).toEqual([
        'checked-boxer-shorts', 'pink-sleeveless-vest', 'mint-sleeveless-vest', 'navy-sleeveless-vest', 'black-sleeveless-vest',
      ]);
      await page.getByRole('button', { name: 'Sort ascending', exact: true }).click();
      expect((await cardIds()).slice(0, 3)).toEqual([
        'maroon-sleeveless-vest', 'red-striped-jersey-vest', 'olive-jersey-vest',
      ]);
    }
    await page.getByRole('button', { name: /^All pieces\b/ }).click();
    await expect(page.locator('#garments [data-garment-record]')).toHaveCount(0);
    await page.locator('#search').fill('Light blue sleeveless vest');
    await expect(page.locator('#garments .garment-card')).toHaveCount(0);
  });
}

for (const [id, type, tab, quantity, unit] of [
  ...athletic.map(([id, type, quantity, unit = 'copies']) => [id, type, 'Athletic', quantity, unit] as const),
  ['checked-boxer-shorts', 'boxer-shorts', 'Others', 10, 'copies'],
  ['maroon-sleeveless-vest', 'sleeveless-vests', 'Others', 1, 'copies'],
  ...shorts.map(id => [id, 'casual-shorts', 'Others', 1, 'copies'] as const),
  ...socks.map(([id, quantity]) => [id, 'ankle-socks', 'Others', quantity, 'pairs'] as const),
  ...crewSocks.map(([id, quantity]) => [id, 'full-length-socks', 'Others', quantity, 'pairs'] as const),
  ...headwear.map(id => [id, 'headwear', 'Others', 1, 'copies'] as const),
  ...belts.map(id => [id, 'belts', 'Haberdashery', 1, 'copies'] as const),
] as const) {
  test(`${id} onboarding shows the reviewed product only in ${tab}`, async ({ page }) => {
    await page.goto('./'); await enter(page);
    await openPanel(page, 'wardrobe');
    const card = page.locator(`[data-garment-record="${id}"]`);
    await expect(card).toHaveCount(0);
    const category = page.getByRole('button', { name: new RegExp(`^${tab}\\b`) });
    await category.focus(); await page.keyboard.press('Enter');
    await expect(category).toHaveAttribute('aria-pressed', 'true');
    if (tab === 'Haberdashery') {
      await expect(page.locator('#garments [data-garment]')).toHaveCount(3);
    } else {
      await expect(page.locator('.outfit-desk')).toBeHidden();
      await expect(page.locator('#garments [data-garment]')).toHaveCount(0);
    }
    if (id === 'black-bandana') {
      await page.locator('#collection-sort-label').click();
      await page.getByRole('button', { name: 'Number of pieces', exact: true }).click();
      await expect(page.locator('#garments .garment-card').first()).toHaveAttribute('data-garment-record', id);
    }
    await click(page, page.locator(`[data-collection-type="${type}"]`));
    await expect(page.locator('#garments .garment-card')).toHaveCount(typeSizes.get(type) ?? 1);
    await expect(page.locator('.outfit-desk')).toBeHidden();
    await expect(page.locator('#garments [data-garment]')).toHaveCount(0);
    if (id === 'black-adidas-ankle-socks' || id === 'white-crew-socks') {
      await page.locator('#collection-sort-label').click();
      await page.getByRole('button', { name: 'Number of pieces', exact: true }).click();
      await expect(page.locator('#garments .garment-card').first()).toHaveAttribute('data-garment-record', id);
      if (id === 'white-crew-socks') {
        await expect(page.locator('#garments .garment-card').nth(1)).toHaveAttribute('data-garment-record', 'black-jockey-crew-socks');
        await expect(page.locator('#garments .garment-card').nth(2)).toHaveAttribute('data-garment-record', 'grey-jockey-crew-socks');
      }
    }
    if (id === 'yellow-floral-bandana') {
      await expect(page.locator('[data-garment-record=black-bandana] .garment-quantity')).toHaveText('5');
    }
    const image = card.locator('img');
    const product = expectedOutlinedProduct(id, page.url());
    const url = new URL(product.url);
    if (id === 'green-accent-swimming-goggles') {
      await expect(card).toContainText('Clear swimming goggles with green accents');
    }
    await expect(image).toHaveAttribute('src', `${url.pathname}${url.search}`);
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(node => (node as HTMLImageElement).naturalWidth)).toBe(product.image.width);
    const badge = card.locator('.garment-quantity');
    if (quantity > 1) {
      await expect(badge).toHaveText(String(quantity));
      await expect(badge).toHaveAccessibleName(`${quantity} owned ${unit}`);
    } else await expect(badge).toHaveCount(0);
  });
}

test('Inventory-only records cannot be chosen for boards or ratings and Spending uses unit prices for all copies',
  { tag: '@onboarding-inventory' }, async ({ page }) => {
  const shoppingRequests: string[] = [];
  page.on('request', request => { if (new URL(request.url()).hostname === 'www.amazon.in') shoppingRequests.push(request.url()); });
  await page.goto('./'); await enter(page);
  await openPanel(page, 'boards');
  const options = async (selector: string) => page.locator(`${selector} option`).evaluateAll(items =>
    items.map(item => (item as HTMLOptionElement).value));
  expect((await options('#board-garment')).some(id => ids.has(id))).toBe(false);
  await page.locator('.topbar [data-nav=tools]').click();
  await tool(page, 'combinations');
  expect((await options('#combination-garment')).some(id => ids.has(id))).toBe(false);
  await tool(page, 'spending');
  await page.locator('#spending-category').selectOption('sleeveless-vests');
  await expect(page.locator('.spending-piece')).toHaveCount(6);
  const pink = page.locator('[data-spending-piece=pink-sleeveless-vest]');
  await expect(pink).toContainText(`${currency.format(233)} each`);
  await expect(pink.locator('a')).toHaveAttribute('href', 'https://www.amazon.in/dp/B0GS6JZXY9');
  await expect(page.locator('[data-spending-piece=maroon-sleeveless-vest]')).toContainText('Cost unknown');
  await page.locator('#spending-category').selectOption('jersey-vests');
  await expect(page.locator('.spending-piece')).toHaveCount(4);
  const grey = page.locator('[data-spending-piece=light-grey-jersey-vest]');
  await expect(grey).toContainText(`${currency.format(167)} each`);
  await expect(grey.locator('a')).toHaveAttribute('href', 'https://www.amazon.in/dp/B0FLX3D1LN');
  await click(page, grey.locator('button'));
  await expect(page.getByLabel('Amount per item (INR, optional)')).toHaveValue('167');
  await click(page, page.locator('#spending-overview'));
  await expect(page.locator('[data-spending-category=sleeveless-vests]')).toContainText(`15 owned · ${currency.format(3262)} recorded`);
  await expect(page.locator('[data-spending-category=boxer-shorts]')).toContainText('10 unknown');
  await expect(page.locator('[data-spending-category=casual-shorts]')).toContainText('7 unknown');
  await expect(page.locator('[data-spending-category=quarter-zip-jerseys]')).toContainText('2 unknown');
  await expect(page.locator('[data-spending-category=athletic-short-sleeves]')).toContainText('8 unknown');
  await expect(page.locator('[data-spending-category=athletic-joggers]')).toContainText('7 unknown');
  await expect(page.locator('[data-spending-category=ankle-socks]')).toContainText('10 unknown');
  await expect(page.locator('[data-spending-category=full-length-socks]')).toContainText('19 unknown');
  await expect(page.locator('[data-spending-category=belts]')).toContainText(`6 owned · ${currency.format(1914)} recorded`);
  await expect(page.locator('[data-spending-category=back-support]')).toContainText(`1 owned · ${currency.format(299)} recorded`);
  await page.keyboard.press('Escape');
  await page.locator('#spending-category').selectOption('belts');
  const nylon = page.locator('[data-spending-piece=nylon-belt]');
  await expect(nylon).toContainText(currency.format(189));
  await expect(nylon.locator('a')).toHaveCount(0);
  await expect(page.locator('[data-spending-piece=hook-belt] a')).toHaveAttribute('href', 'https://www.amazon.in/dp/B0H3BZDTXR');
  await expect(page.locator('[data-spending-category=jersey-vests]')).toContainText(`6 owned · ${currency.format(1002)} recorded`);
  expect(shoppingRequests).toEqual([]);
});
