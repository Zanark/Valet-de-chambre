import { readFile } from 'node:fs/promises';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { initialLife } from '../../src/life';
import { outfitCatalogue, suppliedWornPreview, type OutfitVariant } from '../../src/outfit-catalogue';
import { photoTemplateFor, photographicPreviewPending } from '../../src/outfit-template';
import { aquaDupattaCombinationKey, aquaMintKurtaId, legacyAquaDupattaKey, silverGrayDupattaId, silverGreyLinenTrousersId, traditionalStyleId } from '../../src/traditional-wear-data';
import { boardCard, click, enter, expectedOutlinedProduct, expectPreviewNotes, explorePiece, openOptions, openStyle, screen, seedPrivateWardrobe, setTheme, tool } from './viewport-helpers';

const choices = [
  ['black-kurta', 'Black Kurta', ['black-kurta-pajama', silverGreyLinenTrousersId]],
  ['yellow-kurta', 'Yellow Kurta', ['beige-pleated-joggers']],
  ['mehendi-kurta', 'Mehendi Kurta', ['black-pleated-joggers', 'beige-pleated-joggers', silverGreyLinenTrousersId]],
  ['full-size-sherwani', 'Full Size Sherwani', ['burgundy-sherwani-trousers']],
  ['vest-jacket-sherwani', 'Vest Jacket Sherwani', ['pink-sherwani-trousers']],
  ['gold-accents-kurta', 'Gold Accents', ['gold-accents-trousers', silverGreyLinenTrousersId]],
  [aquaMintKurtaId, 'Aqua-Mint Kurta', [silverGreyLinenTrousersId]],
] as const;

const compareStyling: Record<string, string> = {
  'mehendi-kurta': 'Black jutti',
  'full-size-sherwani': 'Dark burgundy mojari',
  'gold-accents-kurta': 'Warm tan mojari',
  'cyan-silver-dupatta-kurta': 'Pewter-grey jutti',
};
const recipes = outfitCatalogue().flatMap(group => group.variants).filter(recipe => recipe.mode === 'traditional');
const recipeFor = (key: string) => recipes.find(recipe => recipe.key === `${key}--untucked`)!;
const plainPrivateKey = (key: string) => key === legacyAquaDupattaKey ? `${key}--without-dupatta` : key;
const baseFor = (recipe: OutfitVariant) => suppliedWornPreview(recipe) || photographicPreviewPending(recipe) ? undefined : photoTemplateFor(recipe);

test('Yellow and Black Kurta Collection cards decode their separate revisioned stickers', async ({ page, baseURL }, testInfo) => {
  const origin = new URL(baseURL!).origin;
  await page.route(url => /^https?:$/.test(url.protocol) && url.origin !== origin, route => route.abort());
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./', { waitUntil: 'domcontentloaded' }); await enter(page);
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await page.locator('#search').fill('kurta');
  for (const theme of ['light', 'dark'] as const) {
    await setTheme(page, theme);
    for (const [id, name] of [['yellow-kurta', 'Yellow Kurta'], ['black-kurta', 'Black Kurta']]) {
      const card = page.locator(`#garments [data-garment="${id}"]`);
      await expect(card.locator('.garment-info')).toHaveText(name);
      const product = card.locator('.garment-art img');
      await product.scrollIntoViewIfNeeded();
      const { url, image } = expectedOutlinedProduct(id, page.url());
      expect(url).toContain(`/traditional-sticker-v4/${id}-outlined.webp?v=`);
      expect(await product.evaluate(async (img: HTMLImageElement) => {
        await img.decode();
        return { url: img.currentSrc, width: img.naturalWidth, height: img.naturalHeight };
      })).toEqual({ url, width: image.width, height: image.height });
      await card.screenshot({ path: testInfo.outputPath(`${id}-${theme}.png`), animations: 'disabled' });
    }
  }
});

async function openTraditionalBoard(page: Page, recipe: OutfitVariant) {
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-mode').selectOption('traditional');
  await page.locator('#board-garment').selectOption(recipe.garmentIds[0]);
  await click(page, await boardCard(page, recipe.key));
}

async function expectPreview(host: Locator, recipe: OutfitVariant) {
  const supplied = suppliedWornPreview(recipe);
  if (supplied) {
    const photo = host.locator(`[data-supplied-worn-key="${recipe.key}"] img`);
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toBeVisible();
    await expect(photo).toHaveAttribute('src', new RegExp(`${supplied.image.revision}$`));
    await expect(host.locator('canvas')).toHaveCount(0);
    return;
  }
  const base = baseFor(recipe);
  const template = host.locator(`[data-template-key="${recipe.key}"]`);
  if (!base) {
    await expect(host.locator('canvas,[data-editorial-key]')).toHaveCount(0);
    return;
  }
  await template.scrollIntoViewIfNeeded();
  await expect(template).toHaveAttribute('data-template-ready', 'true');
  await expect(template).toHaveAttribute('data-template-photo', base.photo);
  await expect(template.locator('canvas')).toBeVisible();
  await expect(template.locator('canvas')).toHaveAttribute('width', String(base.width));
  await expect(template.locator('canvas')).toHaveAttribute('height', String(base.height));
}

async function expectRenderedMasks(template: Locator, base: ReturnType<typeof photoTemplateFor>) {
  const sherwani = base.family === 'traditional-full-size-sherwani-set';
  const protectedPoints = sherwani ? [
    [494, 146], [523, 246], [393, 782], [429, 806], [770, 750], [762, 776], [508, 1311], [547, 1243],
    [495, 1373], [566, 1306], [387, 553], [638, 556], [529, 978], [244, 788],
  ] : base.family === 'traditional-cyan-silver-dupatta-set'
    ? [[630, 740], [350, 615], [704, 661], [589, 1151], [516, 197]] : [];
  const garmentSamples = sherwani ? [
    { role: 'top', x: 485, y: 348 }, { role: 'top', x: 358, y: 516 }, { role: 'top', x: 601, y: 844 },
    { role: 'bottom', x: 485, y: 1060 }, { role: 'bottom', x: 561, y: 1120 },
  ] : [];
  const audit = await template.locator('canvas').evaluate(async (canvas: HTMLCanvasElement, { photo, masks, protectedPoints, garmentSamples }) => {
    const pixels = async (path: string) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.src = new URL(path, document.baseURI).href;
      await image.decode();
      const copy = document.createElement('canvas');
      copy.width = image.naturalWidth;
      copy.height = image.naturalHeight;
      const context = copy.getContext('2d')!;
      context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, copy.width, copy.height);
    };
    const [original, top, bottom] = await Promise.all([pixels(photo), pixels(masks.top!), pixels(masks.bottom!)]);
    const { width, height } = canvas;
    const visible = canvas.getContext('2d')!.getImageData(0, 0, width, height).data;
    let protectedPixels = 0, protectedChanged = 0, topChanged = 0, bottomChanged = 0, overlap = 0;
    for (let offset = 0; offset < visible.length; offset += 4) {
      const different = visible[offset] !== original.data[offset] || visible[offset + 1] !== original.data[offset + 1]
        || visible[offset + 2] !== original.data[offset + 2] || visible[offset + 3] !== original.data[offset + 3];
      const topWeight = top.data[offset], bottomWeight = bottom.data[offset];
      if (!topWeight && !bottomWeight) {
        protectedPixels++;
        if (different) protectedChanged++;
      }
      if (different && topWeight && !bottomWeight) topChanged++;
      if (different && bottomWeight && !topWeight) bottomChanged++;
      if (topWeight && bottomWeight) overlap++;
    }
    return {
      sizes: [original, top, bottom].map(image => [image.width, image.height]),
      protectedPixels, protectedChanged, topChanged, bottomChanged, overlap,
      protectedPointWeights: protectedPoints.map(([x, y]) => Math.max(top.data[(y * width + x) * 4], bottom.data[(y * width + x) * 4])),
      garments: garmentSamples.map(({ role, x, y }) => {
        const offset = (y * width + x) * 4;
        return { role, weight: (role === 'top' ? top : bottom).data[offset],
          rgb: Array.from(visible.slice(offset, offset + 3)) };
      }),
    };
  }, { photo: base.photo, masks: base.masks, protectedPoints, garmentSamples });
  expect(audit.sizes).toEqual(Array.from({ length: 3 }, () => [base.width, base.height]));
  expect(audit.protectedPixels).toBeGreaterThan(base.width! * base.height! / 2);
  expect(audit.protectedChanged).toBe(0);
  expect(audit.protectedPointWeights).toEqual(protectedPoints.map(() => 0));
  expect(audit.overlap).toBe(0);
  if (base.retainTopPhotograph) expect(audit.topChanged).toBe(0);
  else expect(audit.topChanged).toBeGreaterThan(1000);
  expect(audit.bottomChanged).toBeGreaterThan(1000);
  for (const { weight, rgb: [red, green, blue], role } of audit.garments) {
    expect(weight, `${role} cloth sample`).toBe(255);
    expect(red, `${role} burgundy red`).toBeGreaterThan(55);
    expect(red).toBeLessThan(135);
    expect(red - green).toBeGreaterThan(30);
    expect(blue - green).toBeGreaterThan(10);
    expect(red - blue).toBeGreaterThan(15);
  }
}

for (const [index, [id, name, bottoms]] of choices.entries()) {
  test(`${id} onboarding retains the authorized set, garment references and exact rating identity`, async ({ page }) => {
    await page.setViewportSize(index % 2 ? { width: 390, height: 844 } : { width: 1440, height: 1100 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./', { waitUntil: 'domcontentloaded' }); await enter(page);
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    const family = await openStyle(page, traditionalStyleId);
    const thumbnail = family.locator(':scope > summary img');
    await expect(thumbnail).toHaveAttribute('src', /styles\/indian-traditional-diwali-v1\.webp\?v=ccee95140276$/);
    await expect(thumbnail).toHaveAttribute('alt', /kaju katli.*Yellow Kurta.*beige pleated joggers.*diyas/);
    await expect(thumbnail).toHaveCSS('object-fit', 'contain');
    if (id === 'yellow-kurta') {
      await screen(page, thumbnail);
      expect(await thumbnail.evaluate(async (img: HTMLImageElement) => {
        await img.decode();
        return [img.naturalWidth, img.naturalHeight];
      })).toEqual([1024, 1536]);
    }
    const top = family.getByRole('combobox', { name: 'Top', exact: true });
    const bottom = family.getByRole('combobox', { name: 'Bottom', exact: true });
    const optionIds = (selector: typeof top) => selector.locator('option').evaluateAll(nodes =>
      nodes.map(node => (node as HTMLOptionElement).value));
    expect(await optionIds(top)).toEqual(choices.map(([id]) => id));
    await top.selectOption(id);
    expect(await optionIds(bottom)).toEqual([...bottoms]);
    if (bottoms.length > 1) await bottom.selectOption(bottoms[0]);
    else await expect(bottom).toBeDisabled();
    await expect(family.getByRole('combobox', { name: 'Outer', exact: true })).toHaveCount(0);
    await expect(family.getByRole('combobox', { name: 'Hem', exact: true })).toHaveCount(0);
    const accessory = family.getByRole('combobox', { name: 'Accessory', exact: true });
    const kurta = id !== 'full-size-sherwani' && id !== 'vest-jacket-sherwani';
    if (kurta) expect(await optionIds(accessory)).toEqual(['', silverGrayDupattaId]);
    else await expect(accessory).toBeHidden();
    const tile = family.locator(`[data-use-style="${traditionalStyleId}"]`);
    const key = `${id}--${bottoms[0]}`;
    const recipe = recipeFor(key);
    const base = baseFor(recipe);
    const supplied = suppliedWornPreview(recipe);
    await expect(tile).toHaveAttribute('data-outfit-key', plainPrivateKey(key));
    const title = tile.locator('.style-info > strong');
    await expect(title).toContainText(name);
    await expect(title).toBeVisible();
    await expectPreview(tile, recipe);
    if (bottoms.length > 1) {
      await bottom.selectOption(bottoms[1]!);
      const otherKey = `${id}--${bottoms[1]}`;
      const otherRecipe = recipeFor(otherKey);
      await expect(tile).toHaveAttribute('data-outfit-key', otherKey);
      await expectPreview(tile, otherRecipe);
      const otherBase = baseFor(otherRecipe);
      if (otherBase) await expectRenderedMasks(tile.locator('[data-template-key]'), otherBase);
      await bottom.selectOption(bottoms[0]);
    }
    await click(page, tile);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#selected-look')).toHaveAttribute('data-top', id);
    await expect(page.locator('#selected-look')).toHaveAttribute('data-bottom', bottoms[0]);
    await expect(page.locator('#look-rating [data-personal-rating]')).toHaveAttribute('data-personal-rating', plainPrivateKey(key));
    const look = page.locator('#look-photo');
    await expectPreview(look, recipe);
    if (supplied) {
      await expect(look.locator('[data-board-piece]')).toHaveCount(0);
      await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), supplied.limits);
    } else if (base) {
      await expect(look.locator('.outfit-editorial-frame')).toHaveCount(0);
      await expect(look.locator('[data-board-piece]')).toHaveCount(0);
      await expectRenderedMasks(look.locator('[data-template-key]'), base);
    } else {
      await expect(look.locator('[data-board-piece]')).toHaveCount(2);
      await expect(look.getByRole('status')).toContainText('Model preview unavailable');
      await expectPreviewNotes(page, page.locator('#look-rating button.fashion-score'), 'No registered model preview for this exact pair');
    }
    for (const pieceId of [id, bottoms[0]]) {
      const image = page.locator(`#selected-look [data-selected-piece="${pieceId}"] img`);
      await screen(page, image);
      const actual = await image.evaluate(async (img: HTMLImageElement) => {
        await img.decode();
        return [img.currentSrc, img.naturalWidth, img.naturalHeight];
      });
      const expected = expectedOutlinedProduct(pieceId, page.url());
      expect(actual).toEqual([expected.url, expected.image.width, expected.image.height]);
    }

    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-mode').selectOption('traditional');
    await page.locator('#board-garment').selectOption(id);
    await expect(page.locator('#boards-count')).toHaveText(new RegExp(`^${bottoms.length * (kurta ? 2 : 1)} of `));
    await expect(page.locator('#board-grid').locator('canvas,[data-template-key],[data-editorial-key],[data-supplied-worn-key]')).toHaveCount(0);
    await click(page, await boardCard(page, recipe.key));
    await expect(page.locator('#board-preview-label')).toContainText(supplied ? 'SUPPLIED STYLING PHOTO' : base ? 'NOT A TRY-ON' : 'NOT A WORN PHOTO');
    const detail = page.locator('#board-detail');
    await expect(detail.locator('[data-board-piece]')).toHaveCount(2);
    await expectPreview(detail, recipe);
  });
  if (compareStyling[id]) {
    test(`${id} Compare preserves the model and garment board distinction`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('./', { waitUntil: 'domcontentloaded' }); await enter(page);
      const recipe = recipeFor(id === aquaMintKurtaId ? aquaDupattaCombinationKey : `${id}--${bottoms[0]}`);
      await page.getByRole('button', { name: 'Compare', exact: true }).click();
      await page.locator('#compare-left').selectOption(recipe.key);
      await expectPreview(page.locator('#compare-left-result'), recipe);
      await expectPreviewNotes(page, page.locator('#compare-left-copy button'), suppliedWornPreview(recipe)?.limits ?? compareStyling[id]);
      await page.locator('#compare-display').selectOption('board');
      await expect(page.locator('#compare-left-result [data-board-piece]')).toHaveCount(recipe.garmentIds.length);
    });
    test(`${id} exports exact metadata without an automatic editorial`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('./', { waitUntil: 'domcontentloaded' }); await enter(page);
      const key = `${id}--${bottoms[0]}`;
      const recipe = recipeFor(id === aquaMintKurtaId ? aquaDupattaCombinationKey : key);
      const base = baseFor(recipe);
      const supplied = suppliedWornPreview(recipe);
      await openTraditionalBoard(page, recipe);
      const pending = page.waitForEvent('download');
      await click(page, page.locator('#board-export'));
      const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
      expect(request).toMatchObject({
        selection: { garmentIds: recipe.garmentIds, requestedHem: 'untucked', matchedOutfitKey: key },
        template: base ? { sourcePhoto: base.photo, sourceSHA256: base.sha256, masks: base.masks,
          maskSHA256: base.maskSHA256, width: base.width, height: base.height, generatedImageFiles: 0 } : null,
        modelPreview: supplied ?? { status: base ? 'ready-masked-photographic-template' : 'traditional-product-only', sourcePhoto: base?.photo ?? null },
        imageGeneration: { eligible: false, automaticGeneration: false, personalRating: null },
      });
    });
  }
}

test(`${silverGreyLinenTrousersId} onboarding finds the standalone piece and its Gold Accents pairing`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./', { waitUntil: 'domcontentloaded' }); await enter(page);
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await page.locator('#search').fill('relaxed fit');
  const garment = page.locator(`#garments [data-garment="${silverGreyLinenTrousersId}"]`);
  await expect(garment).toContainText('Silver-Grey Linen Trousers');
  const { url } = expectedOutlinedProduct(silverGreyLinenTrousersId, page.url());
  const image = garment.locator('img');
  await expect(image).toHaveAttribute('src', `${new URL(url).pathname}${new URL(url).search}`);
  await expect(image).toHaveAttribute('alt', /^Pressed relaxed-fit linen trouser approximation/);
  await explorePiece(page, silverGreyLinenTrousersId);
  const key = `gold-accents-kurta--${silverGreyLinenTrousersId}`;
  const recipe = recipeFor(key);
  await expect(page.locator(`#garment-looks-list [data-garment-look="${key}"]`)).toHaveCount(1);
  await openTraditionalBoard(page, recipe);
  const detail = page.locator('#board-detail');
  await expect(detail.locator(`[data-board-piece="${silverGreyLinenTrousersId}"] img`))
    .toHaveAttribute('src', `${new URL(url).pathname}${new URL(url).search}`);
  await expectPreview(detail, recipe);
  await expectPreviewNotes(page, page.locator('#board-score button'), 'does not reproduce linen weave or the relaxed drape');
});

test('Traditional preference handoff includes the exact choices without counting templates as editorials', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./', { waitUntil: 'domcontentloaded' }); await enter(page);
  await openOptions(page); await page.locator('#export-data').click();
  const handoff = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const data = JSON.parse(await readFile((await (await handoff).path())!, 'utf8'));
  const exported = data.outfitChoices.filter((choice: { mode: string }) => choice.mode === 'traditional');
  expect(exported.map((choice: { key: string }) => choice.key).sort())
    .toEqual(recipes.flatMap(recipe => recipe.privateOutfitKeys).sort());
  for (const recipe of recipes) {
    const base = baseFor(recipe);
    expect(exported.find((choice: { key: string }) => recipe.privateOutfitKeys.includes(choice.key))).toMatchObject({
      artworkAvailable: false, modelPreview: recipe.modelPreview,
      template: base ? { sourcePhoto: base.photo, sourceSHA256: base.sha256, masks: base.masks,
        maskSHA256: base.maskSHA256, width: base.width, height: base.height, generatedImageFiles: 0,
        ...(base.accessoryOverlay ? { accessoryOverlay: base.accessoryOverlay } : {}),
      } : null,
    });
  }
});

test('silver-gray-dupatta onboarding separates the product, model and saved rating from bare Aqua-Mint', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const state = initialLife();
  state.combinationRatings[legacyAquaDupattaKey] = 4;
  await seedPrivateWardrobe(page, state);
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await page.locator('[data-category=accessory]').click();
  await click(page, page.locator('[data-collection-type=dupatta]'));
  const product = await screen(page, page.locator(`#garments [data-garment="${silverGrayDupattaId}"] img`));
  const edition = expectedOutlinedProduct(silverGrayDupattaId, page.url());
  expect(await product.evaluate(async (img: HTMLImageElement) => { await img.decode(); return img.currentSrc; })).toBe(edition.url);

  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const family = await openStyle(page, traditionalStyleId);
  await family.getByRole('combobox', { name: 'Top', exact: true }).selectOption(aquaMintKurtaId);
  const accessory = family.getByRole('combobox', { name: 'Accessory', exact: true });
  const tile = family.locator('[data-use-style]');
  await accessory.selectOption('');
  await expectPreview(tile, recipeFor(legacyAquaDupattaKey));
  await click(page, tile);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
  await expect(page.locator('#look-rating [data-personal-rating]')).toHaveAttribute('data-rating', 'unrated');

  await page.locator('.panel-tabs [data-panel=combinations]').click();
  await accessory.selectOption(silverGrayDupattaId);
  await expectPreview(tile, recipeFor(aquaDupattaCombinationKey));
  await click(page, tile);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(3);
  await expect(page.locator('#look-rating [data-personal-rating]')).toHaveAttribute('data-rating', '4');
  await click(page, page.locator('#save-look'));
  await page.reload(); await enter(page);
  await expect(page.locator('#look-rating [data-personal-rating]')).toHaveAttribute('data-personal-rating', legacyAquaDupattaKey);
  await expect(page.locator('#look-rating [data-personal-rating]')).toHaveAttribute('data-rating', '4');
});

test('silver-gray-dupatta onboarding overlays only the selected scarf on the Gold Accents linen preview', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  const plain = recipeFor(`gold-accents-kurta--${silverGreyLinenTrousersId}`);
  const adorned = recipeFor(`gold-accents-kurta--${silverGrayDupattaId}--${silverGreyLinenTrousersId}`);
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  await page.locator('#compare-left').selectOption(plain.key);
  await page.locator('#compare-right').selectOption(adorned.key);
  const left = page.locator('#compare-left-result'), right = page.locator('#compare-right-result');
  await expectPreview(left, plain);
  await expectPreview(right, adorned);
  const overlay = photoTemplateFor(adorned).accessoryOverlay!;
  const result = await page.evaluate(async path => {
    const read = (selector: string) => {
      const canvas = document.querySelector<HTMLCanvasElement>(`${selector} canvas`)!;
      return canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    };
    const without = read('#compare-left-result'), withIt = read('#compare-right-result');
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = new URL(path, document.baseURI).href;
    await image.decode();
    const matte = document.createElement('canvas');
    matte.width = image.width; matte.height = image.height;
    const context = matte.getContext('2d')!;
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, matte.width, matte.height).data;
    let changed = 0, changedOutside = 0;
    for (let offset = 0; offset < pixels.length; offset += 4) {
      if (withIt[offset] === without[offset] && withIt[offset + 1] === without[offset + 1] && withIt[offset + 2] === without[offset + 2]) continue;
      if (pixels[offset + 3]) changed++;
      else changedOutside++;
    }
    return { changed, changedOutside };
  }, overlay.path);
  expect(result.changed).toBeGreaterThan(10000);
  expect(result.changedOutside).toBe(0);
  await page.locator('#compare-display').selectOption('board');
  await expect(left.locator('[data-board-piece]')).toHaveCount(2);
  await expect(right.locator('.board-piece-role')).toHaveText(['Top', 'Accessory', 'Trousers']);

  await openTraditionalBoard(page, adorned);
  const download = page.waitForEvent('download');
  await click(page, page.locator('#board-export'));
  const request = JSON.parse(await readFile((await (await download).path())!, 'utf8'));
  expect(request).toMatchObject({ selection: { garmentIds: adorned.garmentIds, accessoryId: silverGrayDupattaId },
    assessment: null, template: { accessoryOverlay: overlay } });
  expect(request.agentBrief).toEqual(expect.arrayContaining([
    expect.stringContaining('separate draped accessory over the untucked kurta'),
  ]));
});

test('silver-gray-dupatta onboarding reports a missing scarf overlay without a bare-kurta fallback', async ({ page }) => {
  const recipe = recipeFor(`black-kurta--${silverGrayDupattaId}--${silverGreyLinenTrousersId}`);
  const { path } = photoTemplateFor(recipe).accessoryOverlay!;
  await page.route(url => url.pathname.endsWith(`/${path}`), route => route.abort());
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await openTraditionalBoard(page, recipe);
  const frame = page.locator(`#board-detail [data-template-key="${recipe.key}"]`);
  await expect(frame).toHaveAttribute('data-template-ready', 'failed');
  await expect(frame.getByRole('status')).toContainText('Photographic preview unavailable.');
  await expect(frame.locator('canvas')).toBeHidden();
  await expect(page.locator(`#board-detail [data-board-piece="${silverGrayDupattaId}"]`)).toBeVisible();
});

test('Traditional Saved and Tools retain real previews, exact boards and rating controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./', { waitUntil: 'domcontentloaded' }); await enter(page);
  const recipe = recipeFor('black-kurta--black-kurta-pajama');
  const key = recipe.garmentIds.join('--');
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const family = await openStyle(page, traditionalStyleId);
  await family.getByRole('combobox', { name: 'Top', exact: true }).selectOption(recipe.garmentIds[0]);
  const bottom = family.getByRole('combobox', { name: 'Bottom', exact: true });
  if (await bottom.isEnabled()) await bottom.selectOption(recipe.garmentIds[1]);
  await click(page, family.locator('[data-use-style]'));
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await click(page, page.locator('#save-look'));
  await page.locator('[data-nav=saved]').click();
  const saved = page.locator(`[data-outfit-key="${key}"].saved-card`);
  await expect(saved).toBeVisible();
  await expectPreview(saved, recipe);
  const download = page.waitForEvent('download');
  await page.locator('#export-looks').click();
  const backup = JSON.parse(await readFile((await (await download).path())!, 'utf8'));
  expect(backup.outfits.map((outfit: { id: string }) => outfit.id)).toContain(key);
  expect(backup.imageCoverage.combinations.find((row: { key: string }) => row.key === recipe.key))
    .toMatchObject({ images: null, modelPreview: recipe.modelPreview });

  await page.locator('[data-nav=tools]').click();
  await tool(page, 'combinations');
  await page.locator('#combination-garment').selectOption(recipe.garmentIds[0]);
  const card = page.locator(`[data-combination="${key}"]`);
  await expectPreview(card, recipe);
  await expect(card.locator('.outfit-board [data-board-piece]')).toHaveCount(2);
  await expect(card.getByRole('button', { name: 'Save rating' })).toBeEnabled();
  await page.locator('#combination-garment').selectOption('full-size-sherwani');
  const sherwaniKey = 'full-size-sherwani--burgundy-sherwani-trousers';
  const sherwani = page.locator(`[data-combination="${sherwaniKey}"]`);
  await expectPreview(sherwani, recipeFor(sherwaniKey));
  await expect(sherwani.locator('.outfit-board [data-board-piece]')).toHaveCount(2);
});

test('A blocked Traditional mask shows a visible error without substituting a different outfit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const recipe = recipeFor(`black-kurta--${silverGreyLinenTrousersId}`);
  const key = recipe.garmentIds.join('--');
  const base = photoTemplateFor(recipe);
  await page.route(url => url.pathname.endsWith(`/${base.masks.bottom}`), route => route.abort());
  await page.goto('./', { waitUntil: 'domcontentloaded' }); await enter(page);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const family = await openStyle(page, traditionalStyleId);
  await family.getByRole('combobox', { name: 'Top', exact: true }).selectOption(recipe.garmentIds[0]);
  await family.getByRole('combobox', { name: 'Bottom', exact: true }).selectOption(silverGreyLinenTrousersId);
  await click(page, family.locator('[data-use-style]'));
  await page.locator('.panel-tabs [data-panel=preview]').click();
  const preview = page.locator(`#look-photo [data-template-key="${recipe.key}"]`);
  await expect(preview).toHaveAttribute('data-template-ready', 'failed');
  await expect(preview.getByRole('status')).toContainText('Photographic preview unavailable.');
  await expect(preview.locator('canvas')).toBeHidden();
  await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
  await expect(page.locator('#look-rating [data-personal-rating]')).toHaveAttribute('data-personal-rating', key);
});
