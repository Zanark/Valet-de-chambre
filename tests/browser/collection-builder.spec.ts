import { wardrobeCounts } from '../wardrobe-counts';
import { hasOutfitArtwork, isOutfitGarment, outfitKey, wardrobe } from '../../src/wardrobe';
import { garmentLooks } from '../../src/collection-builder';
import { boardForOutfit } from '../../src/outfit-boards';
import { photographicPreviewPending } from '../../src/outfit-template';
import { oliveRibbedShacketId } from '../../src/olive-ribbed-shacket-data';
import { brownStraightJeansId } from '../../src/brown-straight-fit-jeans';
import { poloProductFor } from '../../src/polo-data';
import { isSuppliedTraditionalReference, silverGreyLinenTrousersId } from '../../src/traditional-wear-data';
import { businessCasualBracesRole } from '../../src/business-casual-braces-data';
import { eepyGraphicTeeId } from '../../src/graphic-tees-data';
import { blackSwordsmanGraphicTeeId } from '../../src/black-swordsman-graphic-tee-assessments';
import { heatherGreyWaffleId } from '../../src/heather-grey-waffle';
import { blackAcidWashTeeId } from '../../src/solid-oversized-tees';
import collaredProducts from '../../src/collared-shirts-products.json' with { type: 'json' };
import stickerProducts from '../../src/graphic-tees-sticker-products.json' with { type: 'json' };
import { fashionDirections } from '../../src/fashion';
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { bounds, choosePieces, click, enter, expectedCollectionProduct, explorePiece, openStyle, screen, select, setTheme } from './viewport-helpers';

test('selection preserves existing garment images and wallpaper windows while filters still replace the inventory', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
    outfit: { topId: 'white-tee', bottomId: 'black-cargos' }, saved: [], theme: 'dark', garmentTransparency: 65,
  })));
  await page.goto('./'); await enter(page);
  const card = page.locator('#garments [data-garment=white-tee]');
  const image = (await card.locator('img').elementHandle())!;
  await expect(card.locator('.garment-wallpaper')).toHaveCount(1);
  const wallpaper = (await card.locator('.garment-wallpaper').elementHandle())!;
  const red = page.locator('#garments [data-garment=red-tee]');
  for (const selected of [true, false]) {
    await click(page, red);
    await expect(red).toHaveAttribute('aria-pressed', String(selected));
    await expect(red).toHaveClass(selected ? /is-wearing/ : /^(?!.*is-wearing)/);
    await expect(red.locator('.selected-check')).toHaveCount(0);
    expect(await image.evaluate(node => node.isConnected &&
      node === document.querySelector('#garments [data-garment=white-tee] img'))).toBe(true);
    expect(await wallpaper.evaluate(node => node.isConnected &&
      node === document.querySelector('#garments [data-garment=white-tee] .garment-wallpaper'))).toBe(true);
  }
  await page.locator('#search').fill('ribbed');
  await expect(page.locator('#garments .garment-card')).toHaveCount(wardrobe
    .filter(item => isOutfitGarment(item) && `${item.name} ${item.detail}`.toLowerCase().includes('ribbed')).length);
  expect(await image.evaluate(node => node.isConnected)).toBe(false);
  await page.locator('#search').fill('');
  await expect(card).toBeVisible();
  await expect(card).toHaveAttribute('aria-pressed', 'true');
});

for (const viewport of [{ width: 1440, height: 1100 }, { width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
  test(`expanded variants have a visible family boundary at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    const original = await page.locator('#look-photo img').getAttribute('src');
    const family = await openStyle(page, 'grunge');
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      const grouping = await family.evaluate(element => {
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        const panel = element.querySelector<HTMLElement>('.style-variant-panel')!;
        const divider = getComputedStyle(panel);
        const siblings = [...element.parentElement!.querySelectorAll(':scope>details.style-family:not([open])')];
        const cards = [...panel.querySelectorAll<HTMLElement>('[data-use-style]')].filter(card => card.checkVisibility());
        return {
          fill: style.backgroundColor,
          edge: style.borderInlineStartColor,
          edgeWidth: parseFloat(style.borderInlineStartWidth),
          edgeStyle: style.borderInlineStartStyle,
          dividerWidth: parseFloat(divider.borderTopWidth),
          dividerStyle: divider.borderTopStyle,
          cardsContained: cards.length === 1 && cards.every(card => {
            const rect = card.getBoundingClientRect();
            return rect.left > box.left && rect.right < box.right && rect.top > box.top && rect.bottom < box.bottom;
          }),
          separateFromSiblings: siblings.every(sibling => {
            const rect = sibling.getBoundingClientRect();
            return rect.bottom <= box.top || rect.top >= box.bottom;
          }),
          closedFills: siblings.map(sibling => getComputedStyle(sibling).backgroundColor),
        };
      });
      expect(grouping.edgeStyle).toBe('solid');
      expect(grouping.edgeWidth).toBeGreaterThanOrEqual(3);
      expect(grouping.edge).not.toBe('rgba(0, 0, 0, 0)');
      expect(grouping.dividerStyle).toBe('solid');
      expect(grouping.dividerWidth).toBeGreaterThanOrEqual(1);
      expect(grouping.closedFills).not.toContain(grouping.fill);
      expect(grouping.cardsContained).toBe(true);
      expect(grouping.separateFromSiblings).toBe(true);
      await bounds(page);
      await expect(page.locator('#look-photo img')).toHaveAttribute('src', original!);
    }
    const summary = await screen(page, family.locator(':scope>summary'));
    await summary.focus(); await page.keyboard.press('Space');
    await expect(family).not.toHaveAttribute('open');
    await expect(family.locator('.style-variant-panel')).toBeHidden();
    await expect(summary).toBeFocused();
  });
}

test('Skater overview keeps its skateboard action separate from exact outfit previews and white-over-lilac denim', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const skaterHero = page.locator('[data-style-family=grunge] .style-overview img');
  const fullSleeveHero = page.locator('[data-style-family=minimal] .style-overview img');
  const originalPreview = await page.locator('#look-photo img').getAttribute('src');
  await expect(skaterHero).toHaveAttribute('src', /styles\/skater-flip-cargo-v2\.webp\?v=[a-f0-9]{12}$/);
  await expect(skaterHero).toHaveAttribute('alt', /full body and skateboard visible/);
  await expect.poll(() => skaterHero.evaluate((image: HTMLImageElement) => [image.naturalWidth, image.naturalHeight])).toEqual([1086, 1448]);
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', originalPreview!);
  await expect(fullSleeveHero).toHaveAttribute('src', /styles\/full-sleeve-flowers-denim\.webp\?v=[a-f0-9]{12}$/);
  await expect(fullSleeveHero).toHaveAttribute('alt', /lilac full sleeves tucked into blue denim/);
  await expect.poll(() => fullSleeveHero.evaluate((image: HTMLImageElement) => [image.naturalWidth, image.naturalHeight])).toEqual([1086, 1448]);
  const skater = await openStyle(page, 'grunge');
  const outer = skater.locator('[data-gallery-outer=grunge]');
  const bottom = skater.locator('[data-gallery-bottom=grunge]');
  const preview = skater.locator('[data-use-style=grunge]');
  await outer.selectOption('white-half-sleeve');
  await bottom.selectOption('blue-jeans');
  await expect(skater.locator('[data-gallery-top=grunge]')).toHaveValue('lilac-tee');
  await expect(preview).toHaveAttribute('data-outfit-key', 'lilac-tee--blue-jeans--cloud-white');
  await expect(preview.locator('img')).toHaveAttribute('src', /combinations\/editorial\/lilac-tee--blue-jeans--cloud-white\.webp\?v=[a-f0-9]{12}$/);
  await outer.selectOption('charcoal-half-sleeve');
  await skater.locator('[data-gallery-top=grunge]').selectOption('white-tee');
  await choosePieces(page, 'white-tee', 'black-cargos');
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  await expect(skaterHero).toHaveAttribute('src', /styles\/skater-flip-cargo-v2\.webp\?v=/);
  await expect(fullSleeveHero).toHaveAttribute('src', /styles\/full-sleeve-flowers-denim\.webp\?v=/);
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  await expect(skaterHero).toHaveAttribute('src', /styles\/skater-flip-cargo-v2\.webp\?v=/);
  await expect(fullSleeveHero).toHaveAttribute('src', /styles\/full-sleeve-flowers-denim\.webp\?v=/);
  await openStyle(page, 'grunge');
  await outer.selectOption('white-half-sleeve');
  await bottom.selectOption('blue-jeans');
  await expect(preview.locator('img')).toHaveAttribute('src', /lilac-tee--blue-jeans--cloud-white\.webp\?v=/);
});

for (const viewport of [{ width: 1440, height: 1100 }, { width: 1920, height: 1080 }, { width: 2560, height: 1350 }]) {
  test(`main Collection gives The pieces and its garment images room at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('./'); await enter(page);
    await expect(page.locator('.workspace')).toHaveAttribute('data-panel', 'wardrobe');
    await expect(page.locator('.wardrobe')).toBeVisible();
    const pieces = page.locator('.selection-rail');
    await expect(pieces).toBeVisible();
    const rail = (await pieces.boundingBox())!;
    expect(rail.width).toBeGreaterThanOrEqual(Math.min(400, viewport.width * .2) - 1);
    const frame = page.locator('#selected-look .image-frame').first();
    await expect(frame).toBeVisible();
    expect((await frame.boundingBox())!.width).toBeGreaterThanOrEqual(rail.width - 44);
    await expect(page.locator('#selection-title')).toBeVisible();
    await expect(page.locator('#look-photo img')).toBeVisible();
    const clear = page.locator('#selection-clear');
    await clear.focus();
    await expect(clear).toBeInViewport();
    const scene = (await page.locator('#look-scene').boundingBox())!;
    expect(scene.width).toBeGreaterThan(240);
    expect(scene.x).toBeGreaterThanOrEqual(rail.x + rail.width);
    await bounds(page);
    await page.keyboard.press('Enter');
    await expect(page.locator('#selected-look figure')).toHaveCount(0);
  });

  test(`preview gives its side sections the spare width and hides scrollbar chrome at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('./'); await enter(page);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await explorePiece(page, 'sand-tee');
    const layout = await page.locator('.outfit-desk').evaluate(node => {
      const box = (selector: string) => {
        const rect = node.querySelector(selector)!.getBoundingClientRect();
        return { width: rect.width, left: rect.left, right: rect.right };
      };
      return { pieces: box('.selection-rail'), photo: box('#look-scene'), looks: box('.garment-looks') };
    });
    expect(layout.pieces.width).toBeGreaterThanOrEqual(Math.min(440, viewport.width * .22));
    expect(layout.looks.width).toBeGreaterThan(viewport.width * .26);
    expect(layout.looks.left - layout.photo.right).toBeLessThan(viewport.width * .08);
    expect(layout.photo.left - layout.pieces.right).toBeLessThan(viewport.width * .08);
    for (const selector of ['#selected-look', '#garment-looks-list', '.cover-sheet']) {
      const scrollable = page.locator(selector);
      await expect(scrollable).toHaveCSS('scrollbar-width', 'none');
      expect(await scrollable.evaluate(node => getComputedStyle(node, '::-webkit-scrollbar').display)).toBe('none');
    }
    const list = page.locator('#garment-looks-list');
    await expect(list).toHaveCSS('display', viewport.width >= 1920 ? 'grid' : 'flex');
    if (viewport.width >= 1920) {
      const positions = await list.locator('.garment-look').evaluateAll(nodes => nodes.slice(0, 3).map(node => {
        const box = node.getBoundingClientRect();
        return { top: box.top, left: box.left };
      }));
      expect(positions[1].top).toBeCloseTo(positions[0].top, 0);
      expect(positions[1].left).toBeGreaterThan(positions[0].left);
      expect(positions[2].top).toBeGreaterThan(positions[0].top);
    }
    await list.focus(); await page.keyboard.press('End');
    await expect.poll(() => list.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
    await page.keyboard.press('Home');
    await expect.poll(() => list.evaluate(node => node.scrollTop)).toBe(0);
    await list.hover(); await page.mouse.wheel(0, 400);
    await expect.poll(() => list.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
    expect(await page.evaluate(() => [scrollX, scrollY])).toEqual([0, 0]);
    await bounds(page);
  });
}

test('garment look rail browses independently and opens an exact layered outfit without losing scroll or keyboard focus', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await choosePieces(page, 'sand-tee', 'black-cargos');
  await page.locator('.panel-tabs [data-panel=preview]').click();
  const image = await page.locator('#look-photo img').getAttribute('src');
  const browse = page.getByRole('button', { name: 'See all looks with Sand long sleeve', exact: true });
  await browse.focus(); await page.keyboard.press('Enter');
  await expect(browse).toHaveAttribute('aria-pressed', 'true');
  await expect(browse).toBeFocused();
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', image!);
  await explorePiece(page, 'charcoal-half-sleeve');
  const list = page.locator('#garment-looks-list');
  await expect(list.locator('[data-garment-look]')).toHaveCount(
    wardrobeCounts.unrestrictedOuterLooks + wardrobeCounts.sweatpantLooksWith('charcoal-half-sleeve'),
  );
  await expect(list.locator('[data-garment-look="charcoal-half-sleeve--olive-cargos--tucked"]')).toHaveCount(1);
  const layered = list.locator('[data-garment-look="sand-tee--black-cargos--charcoal"]');
  await layered.scrollIntoViewIfNeeded();
  const scroll = await list.evaluate(node => node.scrollTop);
  await layered.focus(); await page.keyboard.press('Enter');
  await expect(layered).toBeFocused();
  await expect(layered).toHaveAttribute('aria-pressed', 'true');
  expect(await list.evaluate(node => node.scrollTop)).toBeCloseTo(scroll, 0);
  await expect(page.locator('[data-browse-garment="charcoal-half-sleeve"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#selected-look figure')).toHaveCount(3);
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /brand\/v1\/sand-tee--black-cargos--charcoal\.webp/);
  const layout = await page.locator('.garment-looks').evaluate(node => ({
    left: node.getBoundingClientRect().left,
    sceneRight: document.querySelector('#look-scene')!.getBoundingClientRect().right,
  }));
  expect(layout.left).toBeGreaterThanOrEqual(layout.sceneRight);
  await bounds(page);
});

test('the garment rail includes unpictured combinations and keeps the selected exact hem in the agent request', { tag: '@onboarding-inventory' }, async ({ page }) => {
  const bottomId = 'deep-charcoal-cargos';
  const expected = garmentLooks(bottomId).map(outfit => {
    const key = outfitKey(outfit);
    const recipe = boardForOutfit(outfit);
    if (!recipe?.supportedByApp || recipe.images) throw new Error(`Expected an unpictured supported recipe for ${key}`);
    return { key, recipe, unavailable: photographicPreviewPending(recipe) };
  });
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await explorePiece(page, bottomId);
  const list = page.locator('#garment-looks-list');
  const rows = list.locator('[data-garment-look]');
  await expect(rows).toHaveCount(wardrobeCounts.trouserLooks);
  expect(await rows.evaluateAll(buttons => buttons.map(button => ({
    key: button.getAttribute('data-garment-look'),
    templateKeys: [...button.querySelectorAll('[data-template-key]')].map(template => template.getAttribute('data-template-key')),
    pendingCount: button.querySelectorAll('.style-preview-pending[role=status]').length,
  })))).toEqual(expected.map(({ key, recipe, unavailable }) => ({
    key, templateKeys: unavailable ? [] : [recipe.key], pendingCount: unavailable ? 1 : 0,
  })));
  for (const top of wardrobe.filter(garment => garment.model === 'sweatshirt')) {
    await expect(list.locator(`[data-garment-look="${top.id}--deep-charcoal-cargos"]`)).toHaveCount(1);
  }
  await expect(list.locator('[data-garment-look="spider-man-stitched-top--deep-charcoal-cargos--tucked"]')).toHaveCount(0);
  await expect(list.locator('[data-template-key]').first()).toHaveAttribute('data-template-ready', 'true');
  await expect(list.locator('.outfit-board')).toHaveCount(0);
  await expect(list.locator('img:not([src*="/garments/"])')).toHaveCount(0);
  await expect(page.locator('#garment-looks-count')).toContainText(`${wardrobeCounts.trouserLooks} looks / 0 with editorials`);

  const unavailable = expected.filter(look => look.unavailable);
  for (const { key } of unavailable) {
    const row = list.locator(`[data-garment-look="${key}"]`);
    const notice = row.locator('.style-preview-pending[role=status]');
    await expect(notice).toBeVisible();
    await expect(notice).toContainText('Model preview unavailable.');
    await expect(row.locator('canvas,img')).toHaveCount(0);
  }
  const eepyLook = expected.find(({ key }) => key === 'eepy-graphic-tee--deep-charcoal-cargos');
  if (!eepyLook) throw new Error('Expected the exact standalone Eepy recipe.');
  const eepyRow = list.locator(`[data-garment-look="${eepyLook.key}"]`);
  await eepyRow.scrollIntoViewIfNeeded();
  await eepyRow.focus(); await page.keyboard.press('Enter');
  await expect(eepyRow).toBeFocused();
  await expect(list.locator('[data-garment-look][aria-pressed=true]')).toHaveAttribute('data-garment-look', eepyLook.key);
  expect(await page.locator('#selected-look [data-selected-piece]').evaluateAll(pieces =>
    pieces.map(piece => piece.getAttribute('data-selected-piece')))).toEqual(eepyLook.recipe.garmentIds);
  await expect(page.locator('#look-rating .personal-rating')).toHaveAttribute('data-personal-rating', eepyLook.key);
  await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await expect(page.locator('#look-photo canvas')).toHaveAccessibleName(/Print-preserving photographic template/);

  const look = list.locator('[data-garment-look="brown-waffle--deep-charcoal-cargos--untucked"]');
  await look.scrollIntoViewIfNeeded(); await look.click();
  await expect(look).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#selected-look [data-selected-piece=deep-charcoal-cargos]')).toHaveCount(1);
  await expect(page.locator('#look-photo img')).toHaveCount(0);
  await expect(page.locator('#look-rating .fashion-score')).toHaveAttribute('data-score-basis', 'owned');
  await expect(page.locator('#combination-empty')).toBeVisible();
  const pending = page.waitForEvent('download');
  await page.locator('#export-combination').click();
  const path = await (await pending).path();
  if (!path) throw new Error('Combination request has no completed local download.');
  const request = JSON.parse(await readFile(path, 'utf8'));
  expect(request.selection.requestedHem).toBe('untucked');
  expect(request.selection.garmentIds).toEqual(['brown-waffle', 'deep-charcoal-cargos']);
  expect(request.assessment.reference).toBe(false);
  expect(request.assessment.note).toContain('lighter very dark grey, not black');
});

for (const width of [390, 700]) {
  test(`garment looks move below the preview and remain vertically scrollable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('./'); await enter(page);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    const rail = page.locator('.garment-looks');
    await rail.scrollIntoViewIfNeeded();
    await explorePiece(page, 'black-cargos');
    await rail.scrollIntoViewIfNeeded();
    const list = page.locator('#garment-looks-list');
    const templates = list.locator('[data-template-key]');
    expect(await list.locator('[data-template-ready]').count()).toBeLessThan(await templates.count());
    await list.focus(); await page.keyboard.press('End');
    await expect.poll(() => list.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
    await expect(templates.last()).toHaveAttribute('data-template-ready', 'true');
    const layout = await rail.evaluate(node => ({
      top: node.getBoundingClientRect().top,
      captionBottom: document.querySelector('.cover-caption')!.getBoundingClientRect().bottom,
      right: node.getBoundingClientRect().right,
      screenWidth: innerWidth,
    }));
    expect(layout.top).toBeGreaterThanOrEqual(layout.captionBottom);
    expect(layout.right).toBeLessThanOrEqual(layout.screenWidth);
    await bounds(page);
    await expect(page.getByRole('combobox', { name: 'Explore a garment' })).toHaveCount(0);
    await page.setViewportSize({ width: 1440, height: 1100 });
    await expect(page.locator('.workspace')).toHaveAttribute('data-panel', 'preview');
    await expect(rail).toBeVisible();
  });
}

test('Collection shows garments without models while outfit editorials keep their model photographs', async ({ page }) => {
  await page.goto('./', { waitUntil: 'domcontentloaded' }); await enter(page);
  const garments = page.locator('#garments .garment-card img');
  await expect(garments).toHaveCount(wardrobeCounts.outfitPieces);
  await garments.evaluateAll(images => images.forEach(image => { (image as HTMLImageElement).loading = 'eager'; }));
  for (const { id, name, model } of wardrobe.filter(isOutfitGarment)) {
    const image = page.locator(`#garments [data-garment="${id}"] img`);
    const collared = collaredProducts.garments.find(product => product.id === id);
    const graphic = stickerProducts.garments.find(product => product.id === id);
    const { image: edition, url } = expectedCollectionProduct(id, page.url());
    const reference = new URL(url);
    await expect(image).toHaveAttribute('src', `${reference.pathname}${reference.search}`);
    await expect(image).toHaveAttribute('alt', id === blackSwordsmanGraphicTeeId
      ? /front at left and back at right, retaining the original sleeve overlap/
      : graphic
      ? graphic.layout === 'front-only'
        ? graphic.editions.back ? /front-only garment reference.*separate back reference/
          : id === eepyGraphicTeeId ? /front-only garment reference.*No back print/ : /front-only garment reference/
        : /realistic garment-only (?:front left and back right|front above back), showing both distinct prints on one tee/
      : id === 'mint-dress-shirt' ? /^Pressed garment approximation based on the supplied product: /
        : id === 'gold-accents-kurta' ? /^Pressed Gold Accents garment approximation; floral detail may differ: /
        : id === silverGreyLinenTrousersId ? /^Pressed relaxed-fit linen trouser approximation: /
        : businessCasualBracesRole(id) || poloProductFor(id) || id === oliveRibbedShacketId
          || id === heatherGreyWaffleId || id === blackAcidWashTeeId || model === 'sweatpants' ? `Garment cutout from the supplied product image: ${name}`
          : collared && 'ownerSupplied' in collared && collared.ownerSupplied ? `Garment cutout from the supplied product image: ${name}`
            : isSuppliedTraditionalReference(id) ? /^Supplied traditional garment reference: /
              : id === brownStraightJeansId ? `Recoloured plain straight-leg denim product approximation: ${name}`
                : /^Generated (?:realistic garment-only product image|product approximation): /);
    await expect.poll(() => image.evaluate(node => {
      const photo = node as HTMLImageElement;
      return [photo.naturalWidth, photo.naturalHeight];
    })).toEqual([edition.width, edition.height]);
  }
  await choosePieces(page, 'grey-ribbed', 'black-cargos');
  await expect(page.locator('#selected-look img')).toHaveCount(2);
  for (const image of await page.locator('#selected-look img').all()) {
    await expect(image).toHaveAttribute('src', /\/editorial\/garments\/outlined\/(?:grey-ribbed|black-cargos)\.webp\?v=[a-f0-9]{12}$/);
  }
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /brand\/v1\/grey-ribbed--black-cargos--(?:tucked|untucked)\.webp/);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const overviewStyles = fashionDirections.filter(style => !style.familyId);
  const photographed = overviewStyles.filter(style => style.overviewArt
    || hasOutfitArtwork(style.overviewOutfit ?? style.variants[0].outfit));
  await expect(page.locator('[data-style-family]')).toHaveCount(overviewStyles.length);
  await expect(page.locator('.style-overview img')).toHaveCount(photographed.length);
  for (const style of overviewStyles.filter(style => !photographed.includes(style))) {
    await expect(page.locator(`[data-style-family="${style.id}"] .style-overview [data-template-key]`))
      .toHaveAttribute('data-template-ready', 'true');
  }
  await expect(page.locator('[data-style-family=grunge] .style-overview img')).toHaveAttribute('src', /styles\/skater-flip-cargo-v2\.webp\?v=[a-f0-9]{12}$/);
  for (const [family, name, action] of [
    ['minimal', 'full-sleeve-flowers-denim', /holding a modest bouquet.*sparse flowers.*lilac full sleeves tucked into blue denim/],
    ['texture', 'henley-metro-cargo-v2', /spectacles.*book.*metro/],
    ['oversized-half-sleeve', 'half-sleeve-gaming-cargo-v2', /couch gaming.*Xbox controller/],
  ] as const) {
    const image = page.locator(`[data-style-family="${family}"] .style-overview img`);
    await expect(image).toHaveAttribute('src', new RegExp(`styles/${name}\\.webp\\?v=[a-f0-9]{12}$`));
    await expect(image).toHaveAttribute('alt', action);
    await image.evaluate((node: HTMLImageElement) => { node.loading = 'eager'; });
    await expect.poll(() => image.evaluate((node: HTMLImageElement) => [node.naturalWidth, node.naturalHeight])).toEqual([1086, 1448]);
  }
});

test('a failed garment photograph stays visibly unavailable instead of reverting to a drawing', async ({ page }) => {
  await page.route('**/editorial/garments/outlined/charcoal-tee.webp*', route => route.abort());
  await page.goto('./'); await enter(page);
  const card = page.locator('[data-garment=charcoal-tee]');
  await screen(page, card);
  await expect(card.locator('.image-failure')).toBeVisible();
  await expect(card.locator('.image-failure')).toContainText('Image unavailable');
  await expect(card.locator('img')).toHaveAttribute('src', /\/editorial\/garments\/outlined\/charcoal-tee\.webp/);
  await expect(card.locator('svg,img[src^="data:"]')).toHaveCount(0);
});

test('Collection retains every chosen piece, matches exact sets and exports an unscored missing combination', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await choosePieces(page, 'white-tee', 'black-cargos');
  const image = await page.locator('#look-photo img').getAttribute('src');
  await expect(page.locator('#look-rating .fashion-score')).toHaveAttribute('data-score-basis', 'owned');
  await click(page, page.locator('[data-garment=charcoal-half-sleeve]'));
  await expect(page.locator('.garment-card[aria-pressed=true]')).toHaveCount(3);
  await expect(page.locator('#selected-look figure')).toHaveCount(3);
  await expect(page.locator('#selected-look')).not.toContainText('Styling reference');
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /brand\/v1\/white-tee--black-cargos--charcoal\.webp\?v=[a-f0-9]{12}$/);
  const layeredImage = await page.locator('#look-photo img').getAttribute('src');
  const layeredKey = await page.locator('#look-rating .personal-rating').getAttribute('data-personal-rating');
  await expect(page.locator('#look-rating .fashion-score')).toHaveAttribute('data-score-basis', 'owned');
  await expect(page.locator('#save-look')).toBeEnabled();
  await expect(page.locator('#combination-empty')).toBeHidden();
  const skater = await openStyle(page, 'grunge');
  await click(page, skater.locator('[data-use-style=grunge]'));
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', layeredImage!);
  await expect(page.locator('#look-rating .personal-rating')).toHaveAttribute('data-personal-rating', layeredKey!);
  await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(3);
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await click(page, page.locator('[data-garment=red-tee]'));
  await expect(page.locator('.garment-card[aria-pressed=true]')).toHaveCount(4);
  await expect(page.locator('#selected-look figure')).toHaveCount(4);
  await expect(page.locator('#look-photo img,#look-rating .fashion-score')).toHaveCount(0);
  await expect(page.locator('#save-look')).toBeDisabled();
  await expect(page.locator('#combination-empty-message')).toContainText('No compatible colour template exists');
  await page.locator('[data-category=bottom]').click();
  await page.locator('#search').fill('cargo');
  await expect(page.locator('#selected-look figure')).toHaveCount(4);
  const pending = page.waitForEvent('download');
  await click(page, page.locator('#export-combination'));
  const download = await pending, path = await download.path();
  if (!path) throw new Error('Combination request has no completed local download.');
  const request = JSON.parse(await readFile(path, 'utf8'));
  expect(download.suggestedFilename()).toMatch(/^valet-combination-.*\.json$/);
  expect(request.selection.status).toBe('missing');
  expect(request.selection.garmentIds).toEqual(['white-tee', 'charcoal-half-sleeve', 'red-tee', 'black-cargos']);
  expect(request.assessment).toBeNull();
  expect(request).not.toHaveProperty('privateTools');
  await click(page, page.locator('[data-remove-piece=red-tee]'));
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', layeredImage!);
  await expect(page.locator('#selected-look figure')).toHaveCount(3);
  await click(page, page.locator('[data-remove-piece=charcoal-half-sleeve]'));
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', image!);
  await expect(page.locator('#selected-look figure')).toHaveCount(2);
  await expect(page.locator('#save-look')).toBeEnabled();
  await expect(page.locator('#combination-empty')).toBeHidden();
});

test('one bottom selector preserves each family’s trouser scope and honest pending previews', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const family = await openStyle(page, 'oversized-half-sleeve');
  const bottom = family.locator('[data-gallery-bottom=oversized-half-sleeve]');
  const preview = family.locator('[data-use-style=oversized-half-sleeve]');
  await expect(bottom).toHaveCount(1);
  await expect(preview).toHaveCount(1);
  const image = await page.locator('#look-photo img').getAttribute('src');
  await bottom.selectOption('olive-cargos');
  await expect(page.locator('.style-overview')).toHaveCount(fashionDirections.filter(style => !style.familyId).length);
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', image!);
  await expect(preview).toContainText('Olive-green cargo jeans');
  await expect(family.locator('[data-style-scores] .fashion-score')).toHaveAttribute('data-score-basis', 'owned');
  const full = page.locator('[data-gallery-bottom=minimal]');
  const fullBottom = await full.inputValue();
  const hem = family.locator('details[data-style-options] [data-gallery-hem]');
  await select(page, hem, 'untucked');
  await expect(preview).toHaveAttribute('data-outfit-key', 'charcoal-half-sleeve--olive-cargos');
  await click(page, preview);
  await expect(preview).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
  await expect(page.locator('#selected-look')).toContainText('Olive-green cargo jeans');
  await expect(page.locator('#look-photo img')).toHaveCount(0);
  await expect(page.locator('#look-rating .fashion-score')).toHaveAttribute('data-score-basis', 'owned');
  await expect(page.locator('#save-look')).toBeDisabled();
  const pending = page.waitForEvent('download');
  await click(page, page.locator('#export-combination'));
  const download = await pending, path = await download.path();
  if (!path) throw new Error('Combination request has no completed local download.');
  const request = JSON.parse(await readFile(path, 'utf8'));
  expect(request.selection.requestedHem).toBe('untucked');
  expect(request.selection.garmentIds).toEqual(['charcoal-half-sleeve', 'olive-cargos']);
  await select(page, bottom, 'light-grey-jeans');
  await expect(preview).toHaveAttribute('data-outfit-key', 'charcoal-half-sleeve--light-grey-jeans');
  await expect(full).toHaveValue(fullBottom);
  await expect(page.locator('#selected-look')).toContainText('Olive-green cargo jeans');
  await click(page, preview);
  await expect(page.locator('#selected-look')).toContainText('Light-grey plain denim');
  await expect(page.locator('#look-photo img')).toHaveCount(0);
  await select(page, bottom, 'deep-charcoal-cargos');
  await expect(page.locator('.style-overview')).toHaveCount(fashionDirections.filter(style => !style.familyId).length);
  await expect(preview).toContainText('Deep charcoal cargo jeans');
  await expect(preview.locator('[data-template-key]')).toHaveAttribute('data-template-key', 'charcoal-half-sleeve--deep-charcoal-cargos--untucked');
  await expect(preview.locator('[data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await expect(family.locator('[data-style-scores] .fashion-score')).toHaveAttribute('data-score-basis', 'owned');
  await click(page, preview);
  await expect(page.locator('#selected-look [data-selected-piece=deep-charcoal-cargos]')).toHaveCount(1);
  await expect(page.locator('#selected-look [data-selected-piece=deep-charcoal-cargos] img')).toHaveAttribute('src', /\/editorial\/garments\/outlined\/deep-charcoal-cargos\.webp\?v=[a-f0-9]{12}$/);
  await expect(page.locator('#look-photo img')).toHaveCount(0);
  await expect(page.locator('#look-rating .fashion-score')).toHaveAttribute('data-score-basis', 'owned');
  await select(page, bottom, 'black-cargos');
  await click(page, preview);
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /brand\/v1\/charcoal-half-sleeve--black-cargos--untucked\.webp\?v=[a-f0-9]{12}$/);
  await expect(page.locator('#look-rating .fashion-score')).toHaveAttribute('data-score-basis', 'owned');
  await (await screen(page, bottom)).focus();
  await expect(bottom).toBeFocused();
});

test('one half-sleeve preview follows the shirt, bottom and hem without adding jogger support', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const family = await openStyle(page, 'oversized-half-sleeve');
  const shirt = family.locator('[data-gallery-top=oversized-half-sleeve]');
  const bottom = family.locator('[data-gallery-bottom=oversized-half-sleeve]');
  const preview = family.locator('[data-use-style=oversized-half-sleeve]');
  const hem = family.locator('details[data-style-options] [data-gallery-hem]');
  await expect(preview).toHaveCount(1);
  const bottomIds = await bottom.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value));
  expect(bottomIds.filter(id => wardrobe.find(garment => garment.id === id)?.model === 'cargo-jogger')).toEqual([]);
  await expect(family.locator('details[data-style-options] [data-style-notes]'))
    .toContainText('This half-sleeve style has no supported jogger template or assessment.');
  const original = await page.locator('#look-photo img').getAttribute('src');
  await (await screen(page, shirt)).selectOption('white-half-sleeve');
  await select(page, hem, 'tucked');
  await bottom.selectOption('black-cargos');
  await expect(preview.locator('img')).toHaveAttribute('src', /editorial\/white-half-sleeve--black-cargos--tucked/);
  await bottom.selectOption('blue-jeans');
  await expect(preview.locator('img')).toHaveAttribute('src', /editorial\/white-half-sleeve--blue-jeans--tucked/);
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', original!);
  await select(page, hem, 'untucked');
  await bottom.selectOption('black-cargos');
  await click(page, preview);
  await expect(page.locator('#look-rating .personal-rating')).toHaveAttribute('data-personal-rating', 'white-half-sleeve--black-cargos');
  await click(page, page.locator('#save-look'));
  const whiteImage = await page.locator('#look-photo img').getAttribute('src');
  await (await screen(page, shirt)).selectOption('olive-half-sleeve');
  await bottom.selectOption('blue-jeans');
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', whiteImage!);
  await click(page, preview);
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /brand\/v1\/olive-half-sleeve--blue-jeans--untucked/);
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  await openStyle(page, 'oversized-half-sleeve');
  await expect(shirt).toHaveValue('olive-half-sleeve');
  await expect(bottom).toHaveValue('blue-jeans');
  await expect(hem).toHaveValue('untucked');
  await expect(preview).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-nav=saved]').click();
  await expect(page.locator('.saved-card img')).toHaveAttribute('alt', /White oversized half sleeve/);
});

test('one overview per style discloses variants by keyboard without selecting and keeps ribbed full sleeves together', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  await expect(page.locator('.style-overview')).toHaveCount(fashionDirections.filter(style => !style.familyId).length);
  await expect(page.locator('.style-family[open]')).toHaveCount(0);
  await expect(page.locator('[data-use-style]:visible')).toHaveCount(0);
  const original = await page.locator('#look-photo img').getAttribute('src');
  const summary = page.locator('[data-style-family=minimal]>summary');
  await expect(summary).toHaveAttribute('aria-label', 'Full-sleeve casual: View variants');
  await (await screen(page, summary)).focus(); await page.keyboard.press('Enter');
  const full = page.locator('[data-style-family=minimal]');
  await expect(full).toHaveAttribute('open', '');
  const shirt = full.locator('[data-gallery-top=minimal]');
  await expect(shirt.locator('option')).toHaveCount(wardrobe.filter(garment =>
    garment.model === 'long-sleeve' && (garment.neckline ?? 'crew') === 'crew').length);
  await shirt.selectOption('grey-ribbed');
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', original!);
  await expect(page.locator('.style-overview')).toHaveCount(fashionDirections.filter(style => !style.familyId).length);
  await select(page, full.locator('details[data-style-options] [data-gallery-hem]'), 'untucked');
  await full.locator('[data-gallery-bottom=minimal]').selectOption('black-cargos');
  const cargo = full.locator('[data-use-style=minimal]');
  await expect(cargo).toContainText('Grey-white ribbed long sleeve');
  await click(page, cargo);
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /brand\/v1\/grey-ribbed--black-cargos--untucked/);
  await expect(page.locator('#look-rating .personal-rating')).toHaveAttribute('data-personal-rating', 'grey-ribbed--black-cargos--untucked');
  await click(page, page.locator('#save-look'));
  await (await screen(page, summary)).focus(); await page.keyboard.press('Space');
  await expect(full).not.toHaveAttribute('open');
  await expect(summary).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(shirt).toHaveValue('grey-ribbed');
  await shirt.selectOption('red-tee');
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /grey-ribbed--black-cargos--untucked/);
  await expect(shirt.locator('option[value=brown-waffle]')).toHaveCount(0);
  await expect(page.locator('[data-style-family=texture] .style-overview')).toHaveCount(1);
  await expect(page.locator('.style-overview')).toHaveCount(fashionDirections.filter(style => !style.familyId).length);
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  await openStyle(page, 'minimal');
  await expect(shirt).toHaveValue('grey-ribbed');
  await expect(cargo).toHaveAttribute('aria-pressed', 'true');
  const skater = await openStyle(page, 'grunge');
  const outer = skater.locator('[data-gallery-outer=grunge]');
  const inner = skater.locator('[data-gallery-top=grunge]');
  const bottom = skater.locator('[data-gallery-bottom=grunge]');
  const preview = skater.locator('[data-use-style=grunge]');
  await outer.selectOption('white-half-sleeve');
  await expect(bottom.locator('option[value=black-cargos]')).toHaveCount(0);
  await outer.selectOption('charcoal-half-sleeve');
  await inner.selectOption('grey-ribbed');
  await bottom.selectOption('blue-jeans');
  await expect(preview.locator('img')).toHaveAttribute('src', /grey-ribbed--blue-jeans--charcoal/);
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /grey-ribbed--black-cargos--untucked/);
  await outer.selectOption('olive-half-sleeve');
  await expect(inner).toHaveValue('white-tee');
  await expect(inner).toBeEnabled();
  expect((await inner.locator('option').evaluateAll(options =>
    options.map(option => (option as HTMLOptionElement).value))).sort()).toEqual(['spider-man-stitched-top', 'white-tee']);
  await inner.selectOption('spider-man-stitched-top');
  await expect(outer).toBeHidden();
  await expect(inner).toHaveAccessibleName('Top');
  await bottom.selectOption('black-cargos');
  await expect(preview).toHaveAttribute('data-outfit-key', 'spider-man-stitched-top--black-cargos');
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /grey-ribbed--black-cargos--untucked/);
  await inner.selectOption('grey-ribbed');
  await expect(outer).toBeVisible();
  await outer.selectOption('charcoal-half-sleeve');
  await expect(inner.locator('option[value=grey-ribbed]')).toHaveCount(1);
  await inner.selectOption('grey-ribbed');
  await bottom.selectOption('blue-jeans');
  await expect(preview.locator('img')).toHaveAttribute('src', /grey-ribbed--blue-jeans--charcoal/);
  await expect(page.locator('.style-overview')).toHaveCount(fashionDirections.filter(style => !style.familyId).length);
  await outer.selectOption('white-half-sleeve');
  await choosePieces(page, 'grey-ribbed', 'blue-jeans');
  await click(page, page.locator('[data-garment=charcoal-half-sleeve]'));
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  await openStyle(page, 'grunge');
  await expect(inner).toHaveValue('grey-ribbed');
  await expect(inner).toBeEnabled();
  await expect(outer).toHaveValue('charcoal-half-sleeve');
});

test('empty, incomplete and missing drafts never overwrite the last catalogue look or its saves', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await choosePieces(page, 'white-tee', 'black-cargos');
  await click(page, page.locator('#save-look'));
  const image = await page.locator('#look-photo img').getAttribute('src');
  await click(page, page.locator('#selection-clear'));
  await expect(page.locator('#selection-count')).toHaveText('0 pieces');
  await expect(page.locator('#export-combination')).toBeHidden();
  await click(page, page.locator('[data-garment=red-tee]'));
  await expect(page.locator('#selection-count')).toHaveText('1 piece');
  await expect(page.locator('#look-photo img')).toHaveCount(0);
  await expect(page.locator('#export-combination')).toBeHidden();
  await click(page, page.locator('[data-garment=sand-tee]'));
  await expect(page.locator('#look-photo img')).toHaveCount(0);
  await page.locator('[data-nav=saved]').click();
  await expect(page.locator('.saved-card')).toHaveCount(1);
  await page.locator('[data-nav=studio]').click();
  await expect(page.locator('#selected-look figure')).toHaveCount(2);
  await click(page, page.locator('#selection-restore'));
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', image!);
  await expect(page.locator('#save-look')).toBeEnabled();
  await expect(page.locator('#save-look')).toHaveAttribute('aria-pressed', 'true');
  await page.reload(); await enter(page);
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', image!);
});

test('the responsive piece rail, keyboard removal and export remain reachable in narrow and short previews', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [390, 844], [320, 568], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await page.goto('./'); await enter(page);
    await choosePieces(page, 'white-tee', 'black-cargos');
    await click(page, page.locator('[data-garment=red-tee]'));
    await screen(page, page.locator('#selected-look'));
    await bounds(page);
    const rail = page.locator('#selected-look');
    expect(await rail.evaluate(node => node.clientHeight)).toBeGreaterThan(30);
    const order = await rail.locator('figure').evaluateAll(nodes => nodes.map(node => {
      const box = node.getBoundingClientRect(); return { x: box.x, y: box.y, right: box.right, bottom: box.bottom };
    }));
    if (width <= 700) {
      expect(order[1].x).toBeGreaterThan(order[0].right);
      expect(order[1].y).toBeCloseTo(order[0].y, 0);
    } else {
      expect(order[1].y).toBeGreaterThan(order[0].bottom);
      expect(order[1].x).toBeCloseTo(order[0].x, 0);
    }
    const remove = page.locator('[data-remove-piece=red-tee]');
    await remove.scrollIntoViewIfNeeded(); await remove.focus(); await page.keyboard.press('Space');
    await expect(page.locator('#look-photo img')).toHaveCount(1);
    await expect(rail.locator('figure')).toHaveCount(2);
    await bounds(page);
    expect(await page.evaluate(() => [scrollX, scrollY])).toEqual([0, 0]);
  }
});
