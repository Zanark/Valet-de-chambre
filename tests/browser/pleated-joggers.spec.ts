import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { pleatedJoggerProducts } from '../../src/pleated-jogger-data';
import { wardrobe } from '../../src/wardrobe';
import { boardCard, bounds, click, enter, openOptions, openStyle, screen } from './viewport-helpers';

for (const garment of pleatedJoggerProducts) {
  test(`${garment.id} onboarding qualifies its real product, nine masked construction routes, exact ratings and both exports`, async ({ page }) => {
    test.setTimeout(90000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await click(page, page.locator('[data-category="bottom"]'));
    await click(page, page.locator('[data-collection-type="pleated-joggers"]'));
    expect(await page.locator('#garments [data-garment]').evaluateAll(cards => cards.map(card => (card as HTMLElement).dataset.garment)))
      .toEqual(pleatedJoggerProducts.map(product => product.id));
    const product = page.locator(`[data-garment="${garment.id}"]`);
    await screen(page, product);
    await expect(product.locator('.garment-info')).toHaveText(garment.name);
    await expect(product.locator('.garment-info > :not(strong)')).toHaveCount(0);
    await expect(product.locator('img')).toHaveAttribute('src', new RegExp(`garments/outlined/${garment.id}\\.webp\\?v=[a-f0-9]{12}`));
    await expect.poll(() => product.locator('img').evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth === 600)).toBe(true);
    await click(page, product);
    await expect(page.locator(`[data-selected-piece="${garment.id}"]`)).toHaveCount(1);
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    const family = await openStyle(page, 'psuedo-pleats');
    await expect(family.locator('summary strong')).toHaveText('Psuedo Pleats');
    await expect(family.locator('summary img')).toHaveAttribute('src', /styles\/psuedo-pleats-protein-mart\.webp\?v=/);
    await expect.poll(() => family.locator('summary img').evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth >= 1000)).toBe(true);
    expect(await family.locator('[data-gallery-bottom] option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value)))
      .toEqual(pleatedJoggerProducts.map(product => product.id));
    const shirtIds = await family.locator('[data-gallery-shirt] option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value));
    expect(shirtIds).toHaveLength(29);
    expect(shirtIds.every(id => ['long-sleeve', 'short-sleeve', 'sweatshirt'].includes(wardrobe.find(garment => garment.id === id)!.model))).toBe(true);
    const directory = `.local/pleated-joggers/browser/${garment.id}`;
    await mkdir(directory, { recursive: true });

    const routes = [
      { style: 'psuedo-pleats', card: 'psuedo-pleats', top: 'black-henley', hem: 'tucked', base: 'henley-tucked' },
      { style: 'psuedo-pleats', card: 'psuedo-pleats', top: 'black-henley', hem: 'untucked', base: 'henley-untucked' },
      { style: 'psuedo-pleats', card: 'psuedo-pleats', top: 'white-tee', hem: 'tucked', base: 'full-tucked' },
      { style: 'psuedo-pleats', card: 'psuedo-pleats', top: 'white-tee', hem: 'untucked', base: 'full-untucked' },
      { style: 'psuedo-pleats', card: 'psuedo-pleats', top: 'navy-half-sleeve', hem: 'tucked', base: 'half-tucked' },
      { style: 'psuedo-pleats', card: 'psuedo-pleats', top: 'navy-half-sleeve', hem: 'untucked', base: 'half-untucked' },
      { style: 'psuedo-pleats', card: 'psuedo-pleats', top: 'grey-oversized-sweatshirt', hem: 'untucked', base: 'sweatshirt' },
      { style: 'grunge', card: 'skater-pleated', top: 'white-tee', hem: 'layered', base: 'layered' },
      { style: 'autumn-shacket', card: 'shacket-pleated', top: 'white-tee', hem: 'layered', base: 'shacket' },
    ];
    for (const route of routes) {
      await page.locator('.panel-tabs [data-panel=combinations]').click();
      const current = await openStyle(page, route.style);
      if (route.style === 'grunge') await click(page, current.locator('[data-gallery-outer="warm-sand"]'));
      await current.locator('[data-gallery-shirt]').selectOption(route.top);
      await current.locator('[data-gallery-bottom][data-trouser-kind="pleated-jogger"]').selectOption(garment.id);
      if (route.hem !== 'layered' && route.base !== 'sweatshirt') await click(page, current.locator(`[data-gallery-tuck="${route.hem}"]`));
      if (route.base === 'sweatshirt') await expect(current.locator('[data-gallery-tuck]:visible')).toHaveCount(0);
      await click(page, current.locator(`[data-style="${route.card}"]`));
      await page.locator('.panel-tabs [data-panel=preview]').click();
      const preview = page.locator('#look-photo [data-template-key]');
      await expect(preview).toHaveAttribute('data-template-family', `pleated-${route.base}${route.base === 'sweatshirt' ? '-untucked' : ''}`);
      await expect(preview).toHaveAttribute('data-template-ready', 'true');
      await expect(preview.locator('.template-construction-note')).toBeVisible();
      if (garment.id === 'grey-pleated-joggers') await expect(preview.locator('.template-construction-note')).toContainText('Grey has no supplied photograph');
      await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(route.hem === 'layered' ? 3 : 2);
      const audit = await preview.evaluate(async element => {
        const canvas = element.querySelector('canvas')!;
        const rendered = canvas.getContext('2d')!.getImageData(0, 0, 600, 800).data;
        const photo = (element as HTMLElement).dataset.templatePhoto!;
        const decode = async (path: string) => {
          const image = new Image(); image.crossOrigin = 'anonymous'; image.src = new URL(path, location.href).href; await image.decode();
          const copy = document.createElement('canvas'); copy.width = 600; copy.height = 800;
          const context = copy.getContext('2d')!; context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, 600, 800).data;
        };
        const source = await decode(photo);
        const roles = /\/(?:layered|shacket)\.webp$/.test(photo) ? ['top', 'outer', 'bottom'] : ['top', 'bottom'];
        const masks = await Promise.all(roles.map(role => decode(photo.replace('.webp', `-${role}.png`))));
        let changed = 0, outsideChanged = 0, unmasked = 0;
        for (let offset = 0; offset < rendered.length; offset += 4) {
          const inside = masks.some(mask => mask[offset] > 0);
          const different = [0, 1, 2, 3].some(channel => rendered[offset + channel] !== source[offset + channel]);
          if (!inside) { unmasked++; if (different) outsideChanged++; }
          if (different) changed++;
        }
        return { changed, outsideChanged, unmasked, png: canvas.toDataURL('image/png').split(',')[1] };
      });
      expect(audit.changed).toBeGreaterThan(10000);
      expect(audit.outsideChanged).toBe(0);
      expect(audit.unmasked).toBeGreaterThan(200000);
      await writeFile(`${directory}/${route.base}.png`, Buffer.from(audit.png, 'base64'));
    }

    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(garment.id);
    await expect(page.locator('#boards-count')).toContainText('188 of');
    await expect(page.locator('#board-grid canvas')).toHaveCount(0);
    const key = `black-henley--${garment.id}`;
    await click(page, await boardCard(page, `${key}--tucked`));
    await expect(page.locator('#board-detail [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
    await page.locator('#board-variant').selectOption(`${key}--untucked`);
    const pending = page.waitForEvent('download');
    await click(page, page.locator('#board-export'));
    const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
    expect(request.selection).toMatchObject({ garmentIds: ['black-henley', garment.id], requestedHem: 'untucked', layerOrder: ['black-henley'], status: 'catalogued' });
    expect(request.assessment.edition).toBe('valet-fashion-v34-pleated-joggers');
    expect(request.template).toMatchObject({ style: 'pleated-henley-untucked', approximate: true, generatedImageFiles: 0 });
    expect(request.imageGeneration).toMatchObject({ personalRating: null, eligible: false, automaticGeneration: false, status: 'rate-first' });
    for (const piece of request.selection.pieces) expect(piece.reference.url).toMatch(/outlined\/[\w-]+\.webp\?v=[a-f0-9]{12}$/);
    await click(page, page.locator('#board-use'));
    await page.locator('.panel-tabs [data-panel=preview]').click();
    const rating = page.locator('#look-rating button.personal-rating');
    await click(page, rating);
    await page.locator('#personal-rating-dialog input[value="4"]').check();
    await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
    await click(page, page.locator('#save-look'));
    await page.reload(); await enter(page);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(rating).toContainText('4/5');
    await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-family', 'pleated-henley-untucked');
    await page.getByRole('button', { name: 'Compare', exact: true }).click();
    await page.locator('#compare-left').selectOption(`${key}--tucked`);
    await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
    await page.locator('#compare-left-hem').selectOption(`${key}--untucked`);
    await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-family', 'pleated-henley-untucked');
    await openOptions(page); await page.locator('#export-data').click();
    const handoffPending = page.waitForEvent('download');
    await page.locator('#download-preferences').click();
    const handoff = JSON.parse(await readFile((await (await handoffPending).path())!, 'utf8'));
    const choices = handoff.outfitChoices.filter((look: { outfit: { bottomId: string } }) => look.outfit.bottomId === garment.id);
    expect(choices).toHaveLength(179);
    expect(choices.every((look: { fashionAssessment: { edition: string }; template: { approximate: boolean } }) =>
      look.fashionAssessment.edition === 'valet-fashion-v34-pleated-joggers' && look.template.approximate)).toBe(true);
    expect(handoff.privateTools.combinationRatings[`black-henley--${garment.id}`] ?? handoff.privateTools.ratings[`${key}--untucked`]).toBe(4);
    expect(handoff.preferences.saved.some((look: { id: string }) => look.id === `${key}--untucked`)).toBe(true);
    expect(handoff.imageCoverage.combinations.filter((row: { garmentIds: string[] }) => row.garmentIds.includes(garment.id))).toHaveLength(212);
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 390, height: 844 });
    await bounds(page);
  });
}

test('grey-pleated-joggers onboarding reports a missing product and blocked persistence visibly', async ({ page }) => {
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key: string, value: string) {
      if (key.startsWith('valet-')) throw new DOMException('Synthetic disposable-context storage failure', 'QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await page.route(/garments\/outlined\/grey-pleated-joggers\.webp/, route => route.abort());
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await click(page, page.locator('[data-category="bottom"]'));
  await click(page, page.locator('[data-collection-type="pleated-joggers"]'));
  const product = page.locator('[data-garment="grey-pleated-joggers"]');
  await screen(page, product);
  await expect(product.locator('.image-failure')).toBeVisible();
  await click(page, product);
  await openOptions(page);
  await page.locator('#theme').click();
  await expect(page.locator('#storage-notice')).toContainText('Changes work for this visit only');
});
