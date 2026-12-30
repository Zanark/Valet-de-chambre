import { expect, type Locator, type Page } from '@playwright/test';
import { initialLife, type LifeState } from '../../src/life';
import { outfitCombinations, outfitKey } from '../../src/wardrobe';
import outlinedProducts from '../../public/editorial/garments/outlined/manifest.json' with { type: 'json' };

const outlinedProductsById = new Map(outlinedProducts.garments.map(edition => [edition.id, edition]));
const collectionProductsById = new Map(outlinedProducts.collectionEditions.map(edition => [edition.id, edition]));

function expectedProduct(image: { path: string; sha256: string; width: number; height: number } | undefined, id: string, pageUrl: string) {
  if (!image) throw new Error(`No current outlined product for ${id}.`);
  const url = new URL(image.path, new URL('/Valet-de-chambre/editorial/garments/outlined/', pageUrl));
  url.searchParams.set('v', image.sha256.slice(0, 12));
  return { image, url: url.href };
}

export function expectedOutlinedProduct(id: string, pageUrl: string) {
  return expectedProduct(outlinedProductsById.get(id), id, pageUrl);
}

export function expectedCollectionProduct(id: string, pageUrl: string) {
  return expectedProduct(collectionProductsById.get(id) ?? outlinedProductsById.get(id), id, pageUrl);
}

export async function enter(page: Page): Promise<void> {
  await page.getByRole('link', { name: 'OPEN THE ISSUE' }).click();
  await expect(page.locator('#cover')).toBeHidden();
  await expect(page.locator('#issue')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

export async function seedPrivateWardrobe(page: Page, state: LifeState): Promise<void> {
  await page.goto('./'); await enter(page);
  await expect(page.locator('#random-pick')).toBeEnabled();
  await page.evaluate(data => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open('valet-private-wardrobe', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result, tx = db.transaction('private', 'readwrite');
      tx.objectStore('private').put(data, 'wardrobe');
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }), state);
  await page.reload(); await enter(page);
  await expect(page.locator('#random-pick')).toBeEnabled();
}

export function excludedWardrobe(): LifeState {
  const state = initialLife();
  state.ratings = Object.fromEntries(outfitCombinations().map(look => [outfitKey(look), 1]));
  return state;
}

export async function setTheme(page: Page, theme: 'light' | 'dark'): Promise<void> {
  if (await page.locator('#theme').getAttribute('aria-pressed') !== String(theme === 'dark')) await page.locator('#theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  await expect(page.locator('.palette-veil')).toHaveCount(0);
}

export async function openPanel(page: Page, panel: string): Promise<void> {
  if (panel === 'stylist') {
    await page.locator('.tabs [data-nav=tools]').click();
    await expect(page.locator('#tools-view')).toHaveAttribute('aria-busy', 'false');
    await tool(page, 'pairings');
  } else {
    await page.locator('.tabs [data-nav=studio]').click();
    await page.locator(`.panel-tabs [data-panel="${panel}"]`).click();
  }
}

function screenContext(element: Element) {
  const details = element.closest<HTMLDetailsElement>('details.style-family');
  const options = element.closest<HTMLDetailsElement>('details[data-style-options]');
  const summary = element.closest('summary');
  let closedToolAncestor = false;
  for (let ancestor = summary?.parentElement?.parentElement ?? element.parentElement; ancestor; ancestor = ancestor.parentElement) {
    if (ancestor.matches('details:not([open])')) closedToolAncestor = true;
  }
  const unit = element.closest<HTMLElement>('[data-screen]');
  const host = unit?.closest('#garments,#saved-grid,#stylist-pages,#about-pages,.tool-content');
  const navigation = host?.id === 'garments' ? '#inventory-pages'
    : host?.id === 'saved-grid' ? '#saved-pages'
    : host?.id === 'stylist-pages' ? '#stylist-navigation'
    : host?.id === 'about-pages' ? '#about-navigation' : '#tools-view .screen-pager';
  return {
    panel: element.closest('.wardrobe') ? 'wardrobe' : element.closest('.combinations') ? 'combinations'
      : element.closest('.stylist') ? 'stylist' : element.closest('.outfit-desk') ? 'preview' : undefined,
    visiblePanel: element.closest('section,aside')?.checkVisibility(),
    family: details && !details.open && summary?.parentElement !== details ? details.dataset.styleFamily : undefined,
    styleOptions: !!options && !options.open && summary?.parentElement !== options,
    collectionTypes: !!element.closest('#collection-types') && !document.querySelector<HTMLDetailsElement>('#collection-type-picker')?.open,
    tool: !!element.closest('.tool-content') && closedToolAncestor,
    summary: !!summary,
    scroll: !!element.closest('#garments,#combination-pages,.tool-content'),
    place: unit ? { page: unit.dataset.screen!, navigation } : undefined,
  };
}

export async function screen(page: Page, locator: Locator): Promise<Locator> {
  await locator.waitFor({ state: 'attached' });
  const context = await locator.evaluate(screenContext);
  const changed = (context.panel && !context.visiblePanel) || context.family || context.collectionTypes || context.tool;
  if (context.panel && !context.visiblePanel) await openPanel(page, context.panel);
  if (context.family) await page.locator(`[data-style-family="${context.family}"]>summary`).click();
  if (context.collectionTypes) await page.locator('#collection-type-picker>summary').click();
  if (context.tool) {
    const ancestors = context.summary
      ? 'xpath=ancestor-or-self::summary/parent::details/ancestor::details[not(@open)]/summary'
      : 'xpath=ancestor::details[not(@open)]/summary';
    for (const summary of (await locator.locator(ancestors).all()).reverse()) await summary.click();
  }
  const place = changed ? (await locator.evaluate(screenContext)).place : context.place;
  if (place) await page.locator(`${place.navigation} select`).selectOption(place.page);
  if (context.styleOptions) await locator.locator('xpath=ancestor::details[@data-style-options]/summary').click();
  await expect(locator).toBeVisible();
  if (context.scroll) await locator.scrollIntoViewIfNeeded();
  return locator;
}

export async function click(page: Page, locator: Locator): Promise<void> {
  await (await screen(page, locator)).click();
}
export async function expectPreviewNotes(page: Page, trigger: Locator, ...notes: (string | RegExp)[]): Promise<void> {
  await click(page, trigger);
  const dialog = page.locator('#fashion-dialog');
  await expect(dialog).toBeVisible();
  for (const note of notes) await expect(dialog.locator('#fashion-preview-notes')).toContainText(note);
  await dialog.getByRole('button', { name: 'Close score' }).click();
  await expect(dialog).toBeHidden();
}
export async function openStyle(page: Page, id: string): Promise<Locator> {
  const family = page.locator(`.style-family[data-style-family="${id}"]`);
  const summary = family.locator(':scope>summary');
  await screen(page, summary);
  if (!await family.evaluate(element => (element as HTMLDetailsElement).open)) await summary.click();
  return family;
}
export async function boardCard(page: Page, key: string): Promise<Locator> {
  const card = page.locator(`[data-open-board="${key}"]`);
  if (!await card.count()) {
    const pager = page.locator('#boards-page');
    const pages = await pager.locator('option').evaluateAll(options => options.map(option => option.getAttribute('value')!));
    for (const value of pages) {
      await pager.selectOption(value);
      if (await card.count()) break;
    }
  }
  await expect(card).toHaveCount(1);
  return card;
}
export async function openOptions(page: Page): Promise<void> {
  const toggle = page.getByRole('button', { name: /^(Open|Close) options menu$/ });
  if (await toggle.getAttribute('aria-expanded') !== 'true') await toggle.click();
  await expect(page.getByRole('region', { name: 'Magazine options' })).toBeVisible();
}
export async function choosePieces(page: Page, topId: string, bottomId: string): Promise<void> {
  await click(page, page.locator('#selection-clear'));
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await page.locator('#search').fill('');
  await page.locator('[data-category=all]').click();
  await click(page, page.locator(`[data-garment="${topId}"]`));
  await click(page, page.locator(`[data-garment="${bottomId}"]`));
}
export async function explorePiece(page: Page, id: string): Promise<void> {
  if (!await page.locator(`[data-selected-piece="${id}"]`).count()) {
    await openPanel(page, 'wardrobe');
    await page.locator('#search').fill('');
    await page.locator('[data-category=all]').click();
    await click(page, page.locator(`[data-garment="${id}"]`));
  }
  await openPanel(page, 'preview');
  const piece = page.locator(`[data-browse-garment="${id}"]`);
  if (await piece.getAttribute('aria-pressed') !== 'true') await click(page, piece);
}
export async function chooseShacket(page: Page, outerId: string, topId = 'white-tee', bottom: 'cargo' | 'denim' = 'cargo'): Promise<void> {
  if (outerId === 'olive-black-checked-shacket' && bottom !== 'cargo') throw new Error('Olive checks support black cargo jeans only.');
  const family = await openStyle(page, 'autumn-shacket');
  await family.locator('[data-gallery-outer="autumn-shacket"]').selectOption(outerId);
  await family.locator('[data-gallery-top="autumn-shacket"]').selectOption(topId);
  const bottomControl = family.locator('[data-gallery-bottom="autumn-shacket"]');
  const bottomId = bottom === 'cargo' ? 'black-cargos' : 'blue-jeans';
  if (await bottomControl.inputValue() !== bottomId) await bottomControl.selectOption(bottomId);
  await click(page, family.locator('button.style-card[data-use-style="autumn-shacket"]'));
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', outerId);
}
export async function fill(page: Page, locator: Locator, value: string): Promise<void> {
  await (await screen(page, locator)).fill(value);
}
export async function select(page: Page, locator: Locator, value: string): Promise<void> {
  await (await screen(page, locator)).selectOption(value);
}
export async function tool(page: Page, id: string): Promise<void> {
  if (await page.locator('#tool-picker').isVisible()) await page.locator('#tool-picker').selectOption(id);
  else await page.locator(`[data-tool="${id}"]`).click();
  await expect(page.locator(`#tool-${id}`)).toBeVisible();
}
export async function openTools(page: Page): Promise<void> {
  await page.goto('./'); await enter(page);
  await page.locator('[data-nav=tools]').click();
  await expect(page.locator('#tools-view')).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('.tool-content')).toBeVisible();
}

export async function bounds(page: Page): Promise<void> {
  const problem = await page.evaluate(() => {
    const roots = [...document.querySelectorAll<HTMLElement>('#cover,#issue,dialog[open],.workspace,.tool-content,#garments,#saved-grid,#stylist-pages,#combination-pages,#random-view')];
    for (const root of roots) {
      if (!root.checkVisibility()) continue;
      const box = root.getBoundingClientRect();
      const workspace = root.closest<HTMLElement>('.editorial-ui .issue-shell main');
      const scrolls = workspace && getComputedStyle(workspace).overflowY === 'auto'
        && (workspace.scrollHeight > workspace.clientHeight
          || root.matches('.workspace[data-panel="wardrobe"]'));
      if (scrolls) {
        const host = workspace.getBoundingClientRect();
        if (host.top < -1 || host.bottom > innerHeight + 1) return 'scrolling workspace: outside viewport';
      }
      if (box.left < -1 || box.right > innerWidth + 1
        || (!scrolls && (box.top < -1 || box.bottom > innerHeight + 1))) return `${root.id || root.className}: outside viewport`;
      const galleryScroll = (scrolls && root.matches('.workspace[data-panel="wardrobe"]'))
        || ['garments', 'combination-pages'].includes(root.id)
        || ((root.id === 'saved-grid' || root.id === 'board-dialog' || root.classList.contains('tool-content'))
          && getComputedStyle(root).overflowY === 'auto' && root.tabIndex === 0)
        || (root.id === 'about-dialog' && getComputedStyle(root).overflowY === 'auto'
          && !!root.querySelector('[role=region][aria-label][tabindex="0"]'));
      if ((!galleryScroll && root.scrollHeight > root.clientHeight + 1) || root.scrollWidth > root.clientWidth + 1) return `${root.id || root.className}: ${root.scrollWidth}x${root.scrollHeight} exceeds ${root.clientWidth}x${root.clientHeight}`;
    }
    return '';
  });
  expect(problem).toBe('');
}
