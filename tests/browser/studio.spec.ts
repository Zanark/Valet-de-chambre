import { wardrobeCounts } from '../wardrobe-counts';
import { readFile } from 'node:fs/promises';
import { hasOutfitArtwork, outfitCombinations, outfitKey, outfitWardrobe, wardrobe } from '../../src/wardrobe';
import { boardForOutfit } from '../../src/outfit-boards';
import { photoTemplateFor } from '../../src/outfit-template';
import { fashionDirections } from '../../src/fashion';
import { initialLife } from '../../src/life';
import { expect, test } from '@playwright/test';
import { bounds, choosePieces, click, enter, excludedWardrobe, openOptions, openPanel, openStyle, screen, seedPrivateWardrobe, select, setTheme } from './viewport-helpers';

test('fashion scores explain the current owned or reference look without changing selection or saved history', async ({ page }) => {
  await page.goto('./'); await enter(page);
  const skater = await openStyle(page, 'grunge');
  const layered = skater.locator('[data-use-style=grunge]');
  await expect(layered).toHaveAttribute('data-outfit-key', 'sand-tee--black-cargos--reference');
  await click(page, layered);
  const badge = page.locator('#look-rating button.fashion-score');
  await expect(badge).toHaveAttribute('data-score', '90');
  await expect(badge).toHaveAttribute('data-score-basis', 'owned');
  await expect(badge).toContainText('Owned pairing / cut reassessment pending');
  const image = await page.locator('#look-photo img').getAttribute('src');
  await badge.click();
  const dialog = page.locator('#fashion-dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.score-components>div')).toHaveCount(5);
  await expect(dialog).toContainText('owned inner, half-sleeve outer and trousers');
  await expect(dialog).toContainText('pre-correction snapshot, not recalibrated scores');
  await expect(dialog).not.toContainText('does not convert this historical reference selection into inventory');
  const provenance = dialog.locator('.score-provenance');
  await expect(provenance).not.toHaveAttribute('open', '');
  await provenance.locator('summary').focus();
  await page.keyboard.press('Space');
  await expect(provenance).toHaveAttribute('open', '');
  await expect(provenance).toContainText('valet-fashion-v9-context-and-colour');
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(badge).toBeFocused();
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', image!);
  const full = await openStyle(page, 'minimal');
  await full.locator('[data-gallery-top=minimal]').selectOption('white-tee');
  await full.locator('[data-gallery-bottom=minimal]').selectOption('black-cargos');
  await click(page, full.locator('[data-use-style=minimal]'));
  await expect(badge).toHaveAttribute('data-score', '86');
  await expect(badge).toHaveAttribute('data-score-basis', 'owned');
  await click(page, page.locator('#save-look'));
  await page.reload(); await enter(page);
  await expect(badge).toHaveAttribute('data-score', '86');
  await page.locator('[data-nav=saved]').click();
  await expect(page.locator('.saved-card .fashion-score')).toHaveCount(0);
  await expect(page.locator('.saved-card')).toContainText('Graphic, not complicated');
  await page.locator('[data-wear-saved]').click();
  await expect(badge).toHaveAttribute('data-score', '86');
});

for (const [width, height] of [[1440, 900], [390, 844], [320, 568], [844, 390]]) {
  test(`scores, their keyboard-readable explanation and random counterparts fit the responsive studio at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('./'); await enter(page);
    await bounds(page);
    const badge = page.locator('#look-rating button.fashion-score'), save = page.locator('#save-look');
    await screen(page, save);
    await save.scrollIntoViewIfNeeded();
    const photo = await page.locator('#look-photo').boundingBox(), score = await badge.boundingBox(), control = await save.boundingBox();
    expect(photo!.height).toBeGreaterThan(100);
    expect(score!.x).toBeGreaterThanOrEqual(0);
    expect(score!.x + score!.width).toBeLessThanOrEqual(width);
    expect(control!.y + control!.height).toBeLessThanOrEqual(height);
    await badge.click();
    const dialog = page.locator('#fashion-dialog');
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    await dialog.getByRole('button', { name: 'Close score' }).click();
    await expect(badge).toBeFocused();
    await page.locator('[data-nav=random]').click();
    await page.evaluate(() => { Math.random = () => 0; });
    await page.locator('#random-pick').click();
    await expect(page.locator('#random-pick')).toBeEnabled();
    const random = page.locator('#random-result button.fashion-score');
    await expect(random).toHaveAttribute('data-score', await badge.getAttribute('data-score') || '');
    await random.click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(random).toBeFocused();
    await bounds(page);
  });
}

test('historical garment masks retain the reported sleeve and protected-skin regressions', async ({ page }) => {
  await page.goto('./');
  const checks = await page.evaluate(async () => {
    const cases = [
      { name: 'blue-jeans', cloth: [[185, 95], [201, 133], [204, 139], [208, 146], [330, 200], [330, 280]],
        skin: [[225, 170], [300, 100]], background: [[230, 220], [330, 380]] },
      { name: 'black-cargos', cloth: [[1050, 310], [1100, 370], [1190, 440], [1130, 478], [1250, 190], [1080, 274], [1110, 268],
        [1134, 244], [1134, 250], [1132, 256], [1128, 260]],
        skin: [[1080, 250], [1100, 260], [1120, 250], [1200, 310], [1250, 310],
          [1130, 246], [1128, 254], [1126, 258], [1124, 260]],
        background: [[1300, 400], [1005, 400]] },
    ];
    const failures: string[] = [];
    for (const item of cases) {
      const response = await fetch(new URL(`editorial/masks/${item.name}.png`, document.baseURI));
      if (!response.ok) throw new Error(`Mask unavailable: ${item.name}`);
      const image = await createImageBitmap(await response.blob());
      const canvas = new OffscreenCanvas(image.width, image.height);
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0); image.close();
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      for (const [kind, points] of Object.entries({ cloth: item.cloth, skin: item.skin, background: item.background })) {
        for (const [x, y] of points) {
          if (pixels[(y * canvas.width + x) * 4] !== (kind === 'cloth' ? 255 : 0)) failures.push(`${item.name}: ${kind} at ${x},${y}`);
        }
      }
      if (item.name === 'black-cargos') {
        for (let y = 135; y < 235; y++) for (let x = 1020; x < 1130; x++) {
          if (pixels[(y * canvas.width + x) * 4] !== 0) failures.push(`Face contamination at ${x},${y}`);
        }
      }
    }
    return failures;
  });
  expect(checks).toEqual([]);
});

test('layered inner masks cover both sleeves without changing skin, outer tee or trousers', async ({ page }) => {
  await page.goto('./');
  const failures = await page.evaluate(async () => {
    const failures: string[] = [];
    for (const [bottom, cloth, protectedPixels] of [
      ['blue-jeans', [[263, 390], [525, 385], [370, 179]], [[370, 100], [380, 150], [250, 535], [532, 495], [390, 300], [400, 650], [100, 200]]],
      ['black-cargos', [[222, 400], [490, 420], [375, 189]], [[365, 100], [360, 165], [225, 520], [500, 530], [360, 300], [380, 650], [100, 200]]],
    ] as const) {
      const read = async (role: string) => {
        const response = await fetch(new URL(`editorial/layered/smooth--${bottom}-${role}.png`, document.baseURI));
        if (!response.ok) throw new Error(`Missing ${bottom}/${role} mask`);
        const image = await createImageBitmap(await response.blob());
        const canvas = new OffscreenCanvas(image.width, image.height);
        const context = canvas.getContext('2d')!;
        context.drawImage(image, 0, 0); image.close();
        return { width: canvas.width, data: context.getImageData(0, 0, canvas.width, canvas.height).data };
      };
      const inner = await read('inner'), outer = await read('outer'), person = await read('person');
      for (const [x, y] of cloth) {
        if (inner.data[(y * inner.width + x) * 4] !== 255) failures.push(`${bottom}: missed inner at ${x},${y}`);
      }
      for (const [x, y] of protectedPixels) {
        if (inner.data[(y * inner.width + x) * 4] !== 0) failures.push(`${bottom}: painted protected point ${x},${y}`);
      }
      for (let i = 0; i < inner.data.length; i += 4) {
        if (inner.data[i] && outer.data[i]) { failures.push(`${bottom}: overlapping garment masks`); break; }
      }
      for (const [x, y] of [[350, 600], [380, 800], [360, 300]]) {
        if (person.data[(y * person.width + x) * 4] !== 255) failures.push(`${bottom}: chroma key erased cloth ${x},${y}`);
      }
    }
    return failures;
  });
  expect(failures).toEqual([]);
});

test('owned textured tops have unknown sizes, withdrawn green is absent, and legacy previews remain readable', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await click(page, (await openStyle(page, 'minimal')).locator('[data-use-style=minimal]'));
  await page.locator('button[data-panel=wardrobe]').click();
  await expect(page.locator('[data-garment="olive-ribbed"]')).toHaveCount(0);
  for (const id of ['brown-waffle', 'grey-ribbed']) {
    await page.locator('#search').fill(id === 'brown-waffle' ? 'waffle' : 'grey-white');
    const card = page.locator(`[data-garment="${id}"]`);
    await expect(card.locator('.garment-info')).toHaveText(wardrobe.find(item => item.id === id)!.name);
    await choosePieces(page, id, 'black-cargos');
    await expect(page.locator('#look-photo img')).toHaveAttribute('src', new RegExp(id));
    await expect(page.locator('#look-photo img')).toHaveAttribute('alt', /single-top/);
    await expect(page.locator('.outfit-desk')).toHaveAttribute('data-mode', 'long');
    await expect(page.locator('#look-photo img')).toHaveAttribute('alt', /Fictional single-top palette study.*Not your exact garments or fit/);
  }
  const decoded = await page.evaluate(async () => {
    const results: string[] = [];
    for (const top of ['charcoal-tee', 'white-tee', 'sand-tee', 'lilac-tee', 'red-tee', 'brown-waffle', 'olive-ribbed', 'grey-ribbed']) {
      for (const bottom of ['blue-jeans', 'black-cargos']) {
        const path = `editorial/combinations/long/${top}--${bottom}.webp`;
        const response = await fetch(new URL(path, document.baseURI));
        if (!response.ok) throw new Error(`Missing ${path}`);
        const image = await createImageBitmap(await response.blob());
        if (image.width !== 600 || image.height !== 800) throw new Error(`Wrong dimensions: ${path}`);
        image.close(); results.push(path);
      }
    }
    return results;
  });
  expect(decoded).toHaveLength(16);
  await page.locator('#save-look').click(); await page.reload(); await enter(page);
  await expect(page.locator('#selected-look')).toHaveAttribute('data-top', 'grey-ribbed');
  await expect(page.locator('#save-look')).toHaveAttribute('aria-pressed', 'true');
  await bounds(page);
});

test('Combine is one wheel and keyboard-scrollable gallery with aligned portrait cards, not pages', async ({ page }) => {
  await page.goto('./'); await enter(page);
  for (const [width, height] of [[1440, 1100], [738, 1056], [390, 844], [320, 568], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    const gallery = page.getByRole('region', { name: 'Scrollable style gallery' });
    await expect(gallery.locator('.style-overview')).toHaveCount(fashionDirections.filter(style => !style.familyId).length);
    await expect(gallery.locator('[data-screen]')).toHaveCount(0);
    const full = await openStyle(page, 'minimal');
    await full.locator('[data-gallery-top=minimal]').selectOption('white-tee');
    await full.locator('[data-gallery-bottom=minimal]').selectOption('blue-jeans');
    await expect(page.locator('.combinations .screen-pager')).toHaveCount(0);
    expect(await gallery.evaluate(node => node.scrollHeight > node.clientHeight + 1)).toBe(true);
    await gallery.focus(); await page.keyboard.press('Home');
    await expect.poll(() => gallery.evaluate(node => node.scrollTop)).toBe(0);
    await page.keyboard.press('PageDown');
    await expect.poll(() => gallery.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
    await page.keyboard.press('End');
    await expect.poll(() => gallery.evaluate(node => Math.abs(node.scrollHeight - node.clientHeight - node.scrollTop))).toBeLessThan(2);
    const last = full.locator('[data-use-style=minimal]');
    await expect(last).toHaveAttribute('data-outfit-key', 'white-tee--blue-jeans');
    await last.scrollIntoViewIfNeeded(); await last.focus();
    const position = (await last.boundingBox())!.y;
    await last.locator('img').dispatchEvent('load');
    await expect(last).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(last).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(async () => (await last.boundingBox())!.y, { message: `${width}x${height}: selecting must keep the card in place` }).toBeCloseTo(position, 0);
    const edges = await last.evaluate(node => {
      const art = node.querySelector('.style-art')!.getBoundingClientRect();
      const label = node.querySelector('.style-info')!.getBoundingClientRect();
      return { ratio: art.width / art.height, left: art.left - label.left, right: art.right - label.right };
    });
    expect(edges.ratio).toBeCloseTo(.75, 2);
    expect(Math.abs(edges.left)).toBeLessThan(1); expect(Math.abs(edges.right)).toBeLessThan(1);
    await gallery.focus(); await page.keyboard.press('Home');
    await expect.poll(() => gallery.evaluate(node => node.scrollTop)).toBe(0);
    await gallery.hover(); await page.mouse.wheel(0, 600);
    await expect.poll(() => gallery.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.scrollingElement!.scrollTop)).toBe(0);
    await bounds(page);
  }
});

for (const viewport of [{ width: 1440, height: 1100 }, { width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
test(`Styles offers reviewed colour directions and preserves unendorsed historical layers at ${viewport.width}x${viewport.height}`, async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('valet-wardrobe-v1')) {
      const old = { topId: 'charcoal-tee', bottomId: 'blue-jeans', layered: true, shortSleeveColor: 'white' };
      localStorage.setItem('valet-wardrobe-v1', JSON.stringify({ outfit: old, theme: 'light',
        saved: [{ ...old, id: 'charcoal-tee--blue-jeans--white' }] }));
    }
  });
  await page.goto('./'); await enter(page);
  await expect(page.locator('.outfit-desk')).toHaveAttribute('data-styling-status', 'unconfirmed');
  await expect(page.locator('#current-title')).toHaveText('Full sleeves, half sleeves');
    await page.setViewportSize(viewport);
    await page.getByRole('navigation', { name: 'Wardrobe panels' }).getByRole('button', { name: 'Styles', exact: true }).click();
    await expect(page.locator('.combinations .screen-pager')).toHaveCount(0);
    const layeredFamily = await openStyle(page, 'grunge');
    await expect(layeredFamily).toHaveCount(1);
    const layeredPreview = layeredFamily.locator('[data-use-style=grunge]');
    await expect(layeredPreview).toHaveCount(1);
    const inner = layeredFamily.locator('[data-gallery-top=grunge]');
    const outer = layeredFamily.locator('[data-gallery-outer=grunge]');
    const layeredBottom = layeredFamily.locator('[data-gallery-bottom=grunge]');
    await expect(inner).toHaveAccessibleName('Inner');
    await expect(outer).toHaveAccessibleName('Outer');
    await expect(layeredBottom).toHaveAccessibleName('Bottom');
    await outer.selectOption('charcoal-half-sleeve');
    await inner.selectOption('white-tee');
    await expect(page.getByRole('heading', { name: 'Relaxed layered denim', exact: true })).toHaveCount(0);
    await expect(page.locator('#combination-pending')).toContainText('Footwear is styling, not inventory');
    for (const bottomId of ['black-cargos', 'blue-jeans']) {
      await select(page, layeredBottom, bottomId);
      await expect(layeredPreview).toHaveAttribute('data-outfit-key', `white-tee--${bottomId}--reference`);
      await click(page, layeredPreview);
      await expect(layeredPreview).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.outfit-desk')).toHaveAttribute('data-mode', 'layered');
      await expect(page.locator('#selected-look figure')).toHaveCount(3);
      await expect(page.locator('.outfit-desk')).toHaveAttribute('data-bottom', bottomId);
      await expect(page.locator('#look-photo img')).toHaveAttribute('alt', /Fictional layered palette study.*Not your exact garments or fit/);
      await expect(page.locator('#look-rating .fashion-score')).toHaveAttribute('data-score-basis', 'owned');
      await expect(page.locator('#selected-look [data-selected-piece=charcoal-half-sleeve]')).toContainText('Owned piece');
    }
    await expect(page.locator('[data-style-family=utility]')).toHaveCount(0);
    for (const [shirtId, bottomId] of [['white-tee', 'black-cargos'], ['white-tee', 'blue-jeans'], ['grey-ribbed', 'black-cargos'], ['brown-waffle', 'black-cargos'], ['brown-waffle', 'blue-jeans'], ['red-tee', 'black-cargos']]) {
      const style = shirtId === 'brown-waffle' ? 'texture' : 'minimal';
      const family = await openStyle(page, style);
      const card = family.locator(`[data-use-style="${style}"]`);
      await expect(card).toHaveCount(1);
      await family.locator(`[data-gallery-top="${style}"]`).selectOption(shirtId);
      await family.locator(`[data-gallery-bottom="${style}"]`).selectOption(bottomId);
      await expect(card).toHaveAttribute('data-outfit-key', `${shirtId}--${bottomId}`);
      await (await screen(page, card)).focus();
      if (shirtId === 'brown-waffle') await card.locator('img').dispatchEvent('load');
      await expect(card).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(card).toHaveAttribute('aria-pressed', 'true');
      await expect(card).toContainText('long sleeve');
      await expect(page.locator('#combination-preview')).toBeVisible();
      const art = await card.locator('.style-art').boundingBox();
      expect(art!.width / art!.height).toBeCloseTo(.75, 2);
      await expect(page.locator('.outfit-desk')).toHaveAttribute('data-mode', 'long');
      await expect(page.locator('.outfit-desk')).toHaveAttribute('data-styling-status', 'recommended');
      await bounds(page);
    }
    await click(page, page.locator('#combination-preview'));
    await expect(page.locator('.outfit-desk')).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.locator('#save-look').click();
  await page.reload(); await enter(page);
  await expect(page.locator('.outfit-desk')).toHaveAttribute('data-styling-status', 'recommended');
  await page.locator('[data-nav=saved]').click();
  await expect(page.locator('[data-wear-saved]')).toHaveCount(2);
  await expect(page.locator('#saved-grid .eyebrow')).toHaveCount(0);
  await click(page, page.locator('[data-wear-saved]').first());
  await expect(page.locator('.outfit-desk')).toHaveAttribute('data-styling-status', 'unconfirmed');
  await expect(page.locator('#selected-look figure')).toHaveCount(3);
  await page.locator('button[data-panel=wardrobe]').click();
  await click(page, page.locator('[data-garment=red-tee]'));
  await expect(page.locator('#look-photo img')).toHaveCount(0);
  await expect(page.locator('#selected-look figure')).toHaveCount(3);
  await expect(page.locator('#combination-empty-message')).toContainText('No compatible colour template exists');
  await expect(page.locator('#selection-board [data-fashion-recipe],#selection-board canvas')).toHaveCount(0);
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const restoredFull = await openStyle(page, 'minimal');
  await restoredFull.locator('[data-gallery-top=minimal]').selectOption('red-tee');
  await restoredFull.locator('[data-gallery-bottom=minimal]').selectOption('black-cargos');
  await click(page, restoredFull.locator('[data-use-style=minimal]'));
  await expect(page.locator('#selected-look figure')).toHaveCount(2);
});
}

test('optional hem selectors change only their own previews and preserve exact selection', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  const single = await openStyle(page, 'minimal');
  const halfSleeve = await openStyle(page, 'oversized-half-sleeve');
  const skater = page.locator('[data-style-family=grunge]');
  const original = await page.locator('#look-photo img').getAttribute('src');
  for (const family of [single, halfSleeve]) {
    const options = family.locator('details[data-style-options]');
    const hem = options.locator('[data-gallery-hem]');
    await expect(hem).toHaveCount(1);
    await expect(hem).toBeHidden();
    const summary = await screen(page, options.locator(':scope>summary'));
    await summary.focus(); await page.keyboard.press('Space');
    await expect(hem).toBeVisible();
    await expect(summary).toBeFocused();
    expect(await hem.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value).sort()))
      .toEqual(['tucked', 'untucked']);
  }
  await expect(skater.locator('[data-gallery-hem]')).toBeHidden();
  const skaterImages = await skater.locator('img').evaluateAll(images => images.map(image => image.getAttribute('src')));
  const white = single.locator('[data-use-style=minimal]'), half = halfSleeve.locator('[data-use-style=oversized-half-sleeve]');
  const whiteHem = single.locator('details[data-style-options] [data-gallery-hem]');
  const halfHem = halfSleeve.locator('details[data-style-options] [data-gallery-hem]');
  await single.locator('[data-gallery-top=minimal]').selectOption('white-tee');
  await single.locator('[data-gallery-bottom=minimal]').selectOption('black-cargos');
  await halfSleeve.locator('[data-gallery-bottom=oversized-half-sleeve]').selectOption('blue-jeans');
  await select(page, halfHem, 'tucked');
  await select(page, whiteHem, 'untucked');
  await expect(white.locator('img')).toHaveAttribute('src', /editorial\/white-tee--black-cargos--untucked/);
  await expect(single.locator('[data-style-scores] .personal-rating')).toHaveAttribute('data-personal-rating', 'white-tee--black-cargos--untucked');
  await expect(half.locator('img')).toHaveAttribute('src', /editorial\/charcoal-half-sleeve--blue-jeans--tucked/);
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', original!);
  await click(page, white);
  await expect(white).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /brand\/v1\/white-tee--black-cargos--untucked/);
  await select(page, halfHem, 'untucked');
  await expect(half.locator('img')).toHaveAttribute('src', /editorial\/charcoal-half-sleeve--blue-jeans--untucked/);
  await expect(white).toHaveAttribute('aria-pressed', 'true');
  await select(page, whiteHem, 'tucked');
  await expect(white.locator('img')).toHaveAttribute('src', /editorial\/white-tee--black-cargos--tucked/);
  await expect(half.locator('img')).toHaveAttribute('src', /editorial\/charcoal-half-sleeve--blue-jeans--untucked/);
  await expect(page.locator('#look-photo img')).toHaveAttribute('src', /brand\/v1\/white-tee--black-cargos--untucked/);
  expect(await skater.locator('img').evaluateAll(images => images.map(image => image.getAttribute('src')))).toEqual(skaterImages);
  await expect(page.locator('.style-overview')).toHaveCount(fashionDirections.filter(style => !style.familyId).length);
  await expect(page.locator('[data-use-style] button')).toHaveCount(0);
  for (const viewport of [{ width: 320, height: 640 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    for (const hem of [whiteHem, halfHem]) {
      await select(page, hem, 'tucked');
      await expect(hem).toHaveValue('tucked');
    }
    await bounds(page);
  }
});

for (const viewport of [{ width: 1440, height: 1100 }, { width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
  test(`Combine keeps both scores on one padded row at ${viewport.width}x${viewport.height}`, async ({ page }, info) => {
    await page.setViewportSize(viewport);
    await seedPrivateWardrobe(page, { ...initialLife(), ratings: { 'white-tee--black-cargos': 5 } });
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      await page.locator('.panel-tabs [data-panel=combinations]').click();
      const skater = await openStyle(page, 'grunge');
      await skater.locator('[data-gallery-outer=grunge]').selectOption('charcoal-half-sleeve');
      const minimal = await openStyle(page, 'minimal');
      await minimal.locator('[data-gallery-top=minimal]').selectOption('white-tee');
      await minimal.locator('[data-gallery-bottom=minimal]').selectOption('black-cargos');
      await expect(minimal.locator('.personal-rating > strong')).toHaveText('5/5');
      await openStyle(page, 'texture'); await openStyle(page, 'oversized-half-sleeve');
      const previews = page.locator('[data-use-style]:visible');
      await expect(previews).toHaveCount(4);
      const failures = await previews.evaluateAll(cards => cards.flatMap(card => {
        const art = card.querySelector('.style-art')!.getBoundingClientRect();
        const info = card.querySelector('.style-info')!;
        const selectors = [':scope>strong', '.style-use-label', ':scope>small'];
        const errors: string[] = [];
        for (const [index, selector] of selectors.entries()) {
          const node = info.querySelector<HTMLElement>(selector)!, box = node.getBoundingClientRect();
          const style = getComputedStyle(node);
          if (Math.abs(box.left - art.left) > 1) errors.push(`${selector}: left edge`);
          if (box.right > art.right + 1 || node.scrollWidth > node.clientWidth + 1) errors.push(`${selector}: clipping`);
          if (parseFloat(style.fontSize) < [16, 14, 12][index]) errors.push(`${selector}: tiny text`);
        }
        const badges = ['.fashion-score', '.personal-rating'].map(selector => card.parentElement!.querySelector<HTMLElement>(selector)!);
        const [score, rating] = badges.map(badge => badge.getBoundingClientRect());
        if (Math.abs(score.top - rating.top) > 1 || Math.abs(score.bottom - rating.bottom) > 1 || rating.left - score.right < 7) {
          errors.push('scores are not side by side');
        }
        if (Math.abs(score.left - art.left) > 1 || Math.abs(rating.right - art.right) > 1) errors.push('score row exceeds image edges');
        for (const badge of badges) {
          const box = badge.getBoundingClientRect();
          for (const node of badge.querySelectorAll<HTMLElement>(':scope > span, :scope > strong')) {
            const text = document.createRange();
            text.selectNodeContents(node);
            if ([...text.getClientRects()].some(rect =>
              rect.left < box.left + 9 || rect.right > box.right - 9 || rect.top < box.top + 6 || rect.bottom > box.bottom - 6)) {
              errors.push(`${badge.className}: text too close to edge`);
            }
            if (parseFloat(getComputedStyle(node).fontSize) < (node.matches('strong') ? 20 : 12)) {
              errors.push(`${badge.className}: tiny text`);
            }
          }
        }
        if (info.getBoundingClientRect().right > art.right + 1) errors.push('caption wider than image');
        return errors.map(error => `${card.getAttribute('data-use-style')}: ${error}`);
      }));
      expect(failures, `${viewport.width}x${viewport.height}/${theme}`).toEqual([]);
      for (const basis of await page.locator('[data-style-scores] .fashion-score:visible>em').all()) await expect(basis).toBeHidden();
      await bounds(page);
      if (viewport.width === 390 && theme === 'dark') {
        await minimal.locator('[data-style-scores]').screenshot({ path: info.outputPath('combine-score-row.png') });
      }
    }
  });
}

test('Pairings never fills an empty curated lock with held pairs', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await choosePieces(page, 'charcoal-tee', 'black-cargos');
  await openPanel(page, 'stylist');
  await page.locator('#lock-piece').check();
  await expect(page.locator('#try-look')).toBeDisabled();
  await expect(page.locator('#recommendation')).toContainText('No matching curated pairings');
  await page.locator('#lock-piece').uncheck();
  await expect(page.locator('#try-look')).toBeEnabled();
});

test('Pairings cycles only explained approved looks', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await openPanel(page, 'stylist');
  const tryLook = page.locator('#try-look');
  const nextLook = page.locator('#next-look');
  const recommendation = page.locator('#recommendation');
  const seen = new Set<string>();
  for (let i = 0; i < 10; i++) {
    await click(page, tryLook);
    await expect(page.locator('.outfit-desk')).toHaveAttribute('data-styling-status', 'recommended');
    await expect(recommendation).not.toContainText('Focal point:');
    await click(page, recommendation.locator('button.fashion-score'));
    await expect(page.locator('#fashion-styling-reason')).toContainText('Focal point:');
    await page.keyboard.press('Escape');
    seen.add(await page.locator('#selected-look').evaluate(e => `${(e as HTMLElement).dataset.top}--${(e as HTMLElement).dataset.bottom}`));
    if (i < 9) await click(page, nextLook);
  }
  expect(seen.size).toBe(10);
  expect([...seen].some(key => key.startsWith('olive-ribbed'))).toBe(false);
  expect([...seen].some(key => key.startsWith('charcoal-tee'))).toBe(false);
});

test('historical cutout masks still protect skin and layers and all retained legacy previews decode', async ({ page }) => {
  await page.goto('./');
  const result = await page.evaluate(async () => {
    const failures: string[] = [];
    const read = async (path: string) => {
      const response = await fetch(new URL(`editorial/${path}`, document.baseURI));
      if (!response.ok) throw new Error(`Missing ${path}`);
      const image = await createImageBitmap(await response.blob());
      const canvas = new OffscreenCanvas(image.width, image.height), ctx = canvas.getContext('2d')!;
      ctx.drawImage(image, 0, 0); image.close();
      return { width: canvas.width, data: ctx.getImageData(0, 0, canvas.width, canvas.height).data };
    };
    for (const bottom of ['blue-jeans', 'black-cargos']) {
      const short = await read(`combinations/sources/short--${bottom}-cloth.png`);
      for (const [x, y] of [[380, 100], [240, 490], [530, 490], [380, 700], [100, 300]]) {
        if (short.data[(y * short.width + x) * 4]) failures.push(`Short sleeve paints protected point: ${bottom}/${x},${y}`);
      }
      const inner = await read(`layered/smooth--${bottom}-inner.png`);
      const outer = await read(`combinations/sources/smooth--${bottom}-outer.png`);
      if (inner.data.some((value, i) => i % 4 === 0 && value > 0 && outer.data[i] > 0)) failures.push(`Overlapping masks: ${bottom}`);
    }
    const crossed = await read('combinations/sources/olive-ribbed--black-cargos-outer.png');
    for (const [x, y] of [[280, 395], [350, 350], [90, 430], [250, 100], [250, 700]]) {
      if (crossed.data[(y * crossed.width + x) * 4]) failures.push(`Crossed-hand protection: ${x},${y}`);
    }
    const manifest: {
      outputs: { path: string; source: string }[];
      maskChecks: {
        source: string; personMask: string; clothMasks: string[];
        protectedSamples: [number, number][]; positiveSamples: [number, number][];
      }[];
    } = await (await fetch(new URL('editorial/combinations/manifest.json', document.baseURI))).json();
    const people = new Map<string, Awaited<ReturnType<typeof read>>>();
    for (const source of manifest.maskChecks) {
      const person = await read(`combinations/${source.personMask}`);
      people.set(source.source, person);
      const masks = await Promise.all(source.clothMasks.map((path: string) => read(`combinations/${path}`)));
      for (const [x, y] of source.protectedSamples) {
        const index = (y * person.width + x) * 4;
        if (!person.data[index] || masks.some(mask => mask.data[index])) {
          failures.push(`Dynamic protected skin/inner: ${source.source}/${x},${y}`);
        }
      }
      for (const [i, [x, y]] of source.positiveSamples.entries()) {
        const mask = masks.length === 1 ? masks[0] : masks[i];
        if (!mask || !mask.data[(y * mask.width + x) * 4]) failures.push(`Missing dynamic cloth: ${source.source}/${i}`);
      }
      if (masks.length === 2 && masks[0].data.some((value, i) => i % 4 === 0 && value > 0 && masks[1].data[i] > 0)) {
        failures.push(`Dynamic inner/outer overlap: ${source.source}`);
      }
      for (const mask of masks) {
        if (mask.data.some((value, i) => i % 4 === 0 && value > 0 && !person.data[i])) {
          failures.push(`Dynamic cloth outside person: ${source.source}`);
        }
      }
    }
    const canvas = new OffscreenCanvas(600, 800), context = canvas.getContext('2d')!;
    for (const output of manifest.outputs) {
      const response = await fetch(new URL(`editorial/combinations/${output.path}`, document.baseURI));
      if (!response.ok) throw new Error(`Missing ${output.path}`);
      const image = await createImageBitmap(await response.blob());
      if (image.width !== 600 || image.height !== 800) failures.push(`Wrong size: ${output.path}`);
      context.clearRect(0, 0, 600, 800);
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, 600, 800).data;
      const person = people.get(output.source)!;
      let opaque = 0, escaped = false;
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i]) {
          opaque++;
          if (!person.data[i - 3]) escaped = true;
        }
      }
      if (escaped) failures.push(`Subject alpha outside person: ${output.path}`);
      if (opaque < 50000 || opaque > 350000) failures.push(`Missing subject or flattened backdrop: ${output.path}`);
      for (const [x, y] of manifest.maskChecks.find(source => source.source === output.source)!.protectedSamples) {
        if (pixels[(y * 600 + x) * 4 + 3] !== 255) failures.push(`Transparent protected person: ${output.path}/${x},${y}`);
      }
      image.close();
    }
    return { failures, count: manifest.outputs.length, sources: manifest.maskChecks.length };
  });
  expect(result.failures).toEqual([]); expect(result.count).toBe(178); expect(result.sources).toBe(26);
});

test('all 57 paired clean photographs and covers decode as opaque 3:4 scenes', async ({ page }) => {
  await page.goto('./');
  const result = await page.evaluate(async () => {
    const response = await fetch(new URL('editorial/combinations/sources/editorial-covers.json', document.baseURI));
    if (!response.ok) throw new Error('Paired-editorial manifest unavailable');
    const manifest: { batches: Record<string, { outputs: { path: string; edition: string; size: [number, number] }[] }> } = await response.json();
    const outputs = Object.values(manifest.batches).flatMap(batch => batch.outputs);
    const failures: string[] = [];
    for (const output of outputs) {
      const response = await fetch(new URL(`editorial/combinations/${output.path}`, document.baseURI));
      if (!response.ok) throw new Error(`Missing owned room: ${output.path}`);
      const image = await createImageBitmap(await response.blob());
      if (image.width !== output.size[0] || image.height !== output.size[1]) failures.push(`Wrong size: ${output.path}`);
      const canvas = new OffscreenCanvas(image.width, image.height), context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0); image.close();
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      if (pixels.some((value, i) => i % 4 === 3 && value !== 255)) failures.push(`Transparent room: ${output.path}`);
    }
    return { failures, clean: outputs.filter(output => output.edition === 'clean').length,
      covers: outputs.filter(output => output.edition === 'cover').length, batches: Object.keys(manifest.batches).length };
  });
  expect(result).toEqual({ failures: [], clean: 57, covers: 57, batches: 15 });
});

test('historical cutout lighting stays interactive while owned room photographs never receive synthetic relighting', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
    outfit: { topId: 'sand-tee', bottomId: 'blue-jeans', layered: true, shortSleeveColor: 'white' },
    theme: 'light', saved: [],
  })));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const state = excludedWardrobe();
  const randomKey = 'white-tee--black-cargos--light-olive';
  state.ratings[randomKey] = 4;
  await seedPrivateWardrobe(page, state);
  const scene = page.locator('#look-scene'), photo = page.locator('#look-photo img');
  await screen(page, photo);
  await expect(scene.locator('.studio-backdrop')).toBeVisible();
  await expect(scene.locator('.studio-shadow')).toBeVisible();
  await expect(page.locator('.look-shade')).toHaveCount(0);
  const backdrop = scene.locator('.studio-backdrop');
  expect(await backdrop.evaluate(node => getComputedStyle(node, '::after').content)).toBe('none');
  expect(await backdrop.evaluate(node => getComputedStyle(node, '::before').backgroundImage)).not.toContain('linear-gradient');
  expect(await scene.locator('.studio-cast').evaluate(node => new DOMMatrix(getComputedStyle(node).transform).m22)).toBeCloseTo(.08, 2);
  const source = await photo.getAttribute('src'), box = (await scene.boundingBox())!;
  const light = () => scene.locator('.studio-backdrop').evaluate(node => getComputedStyle(node, '::before').backgroundImage);
  const shadow = () => scene.locator('.studio-cast').evaluate(node => getComputedStyle(node).transform);
  await page.mouse.move(box.x + box.width * .2, box.y + box.height * .3);
  await expect.poll(() => scene.evaluate(node => node.style.getPropertyValue('--key-x'))).not.toBe('');
  const firstLight = await light(), firstShadow = await shadow();
  await page.mouse.move(box.x + box.width * .8, box.y + box.height * .6);
  await expect.poll(light).not.toBe(firstLight);
  await expect.poll(shadow).not.toBe(firstShadow);
  await expect(photo).toHaveAttribute('src', source!);
  await page.mouse.move(0, 0);
  await expect.poll(() => scene.evaluate(node => node.style.getPropertyValue('--key-x'))).toBe('');
  await scene.dispatchEvent('pointermove', { pointerType: 'touch', clientX: box.x + 30, clientY: box.y + 30 });
  expect(await scene.evaluate(node => node.style.getPropertyValue('--key-x'))).toBe('');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.move(box.x + box.width * .6, box.y + box.height * .4);
  expect(await scene.evaluate(node => node.style.getPropertyValue('--key-x'))).toBe('');
  expect(await scene.locator('.studio-cast').evaluate(node => getComputedStyle(node).transitionDuration)).toBe('0s');
  const firstScene = await scene.getAttribute('data-scene');
  await choosePieces(page, 'white-tee', 'black-cargos');
  await expect(scene).not.toHaveAttribute('data-scene', firstScene!);
  await expect(scene).toHaveAttribute('data-photograph', 'true');
  await expect(scene.locator('.studio-shadow')).toBeHidden();
  await expect(scene.locator('.studio-backdrop')).toBeHidden();
  await expect(photo).toHaveAttribute('src', /brand\/v1\/white-tee--black-cargos--tucked\.webp\?v=[a-f0-9]{12}$/);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const photoBox = (await scene.boundingBox())!;
  await page.mouse.move(photoBox.x + photoBox.width * .2, photoBox.y + photoBox.height * .3);
  await page.mouse.move(photoBox.x + photoBox.width * .8, photoBox.y + photoBox.height * .6);
  expect(await scene.evaluate(node => ['--key-x', '--key-y', '--shadow-x', '--shadow-skew', '--exposure']
    .map(property => node.style.getPropertyValue(property)))).toEqual(['', '', '', '', '']);
  expect(await photo.evaluate(node => getComputedStyle(node).filter)).toBe('none');
  await page.locator('[data-nav=random]').click();
  await page.locator('#random-pick').click();
  await expect(page.locator('#random-pick')).toBeEnabled();
  await expect(page.locator('#random-view')).toHaveAttribute('data-outfit', randomKey);
  await expect(page.locator('#random-image .studio-shadow')).toBeHidden();
  await expect(page.locator('#random-image')).toHaveAttribute('data-photograph', 'true');
  await expect(page.locator('#random-photo img')).toHaveAttribute('src', /(?:combinations\/editorial|editorial\/(?:quality|brand)\/v1)\//);
});

test('the full subject stays above readable caption and save controls at every preview size', async ({ page }) => {
  await page.goto('./'); await enter(page);
  for (const viewport of [
    { width: 1440, height: 900 }, { width: 390, height: 844 },
    { width: 320, height: 568 }, { width: 844, height: 390 },
  ]) {
    await page.setViewportSize(viewport);
    await screen(page, page.locator('#look-photo img'));
    await page.locator('#save-look').scrollIntoViewIfNeeded();
    await page.locator('#save-look').focus();
    await expect(page.locator('#save-look')).toBeFocused();
    const boxes = await page.locator('.outfit-desk').evaluate(node => {
      const rect = (selector: string) => {
        const box = node.querySelector(selector)!.getBoundingClientRect();
        return { top: box.top, bottom: box.bottom, left: box.left, right: box.right, height: box.height };
      };
      return { photo: rect('#look-photo'), caption: rect('.outfit-caption'), button: rect('#save-look'),
        panel: { bottom: node.getBoundingClientRect().bottom, right: node.getBoundingClientRect().right } };
    });
    expect(boxes.photo.height, `${viewport.width}x${viewport.height}`).toBeGreaterThan(100);
    expect(boxes.photo.bottom).toBeLessThan(boxes.caption.top);
    expect(boxes.button.bottom).toBeLessThanOrEqual(boxes.panel.bottom);
    expect(boxes.button.right).toBeLessThanOrEqual(boxes.panel.right);
    expect(await page.locator('#look-photo img').evaluate(node => getComputedStyle(node).objectFit)).toBe('contain');
    await bounds(page);
  }
});

test('magazine entrance keeps the cover and selected photographic outfits centered', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('VALET de CHAMBRE');
  await expect(page.locator('.cover-lines h2')).toHaveText('At your service.');
  const masthead = await page.locator('.masthead-word').evaluateAll(words => words.map(word => getComputedStyle(word).fontSize));
  expect(Number.parseFloat(masthead[0]) / Number.parseFloat(masthead[1])).toBeCloseTo(1.2, 2);
  expect(await page.locator('.cover-foreground').evaluate(node => Number(getComputedStyle(node).zIndex))).toBeGreaterThan(
    await page.locator('#cover-title').evaluate(node => Number(getComputedStyle(node).zIndex)));
  await expect(page.locator('.cover-photo img')).toBeVisible();
  const magazine = await page.locator('.cover-issue').boundingBox();
  expect(magazine!.width / magazine!.height).toBeCloseTo(2 / 3, 2);
  expect(magazine!.x + magazine!.width / 2).toBeCloseTo(page.viewportSize()!.width / 2, 0);
  await expect(page.locator('.cover-photo img')).toHaveAttribute('src', /butler-cover/);
  expect(await page.locator('.cover').evaluate(node => getComputedStyle(node, '::before').filter)).toBe(
    page.viewportSize()!.width > 700 ? 'blur(35px)' : 'none');
  const iconPath = await page.locator('link[rel=icon]').getAttribute('href');
  const icon = await page.request.get(new URL(iconPath!, page.url()).href);
  expect(icon.ok()).toBe(true);
  expect((await icon.body()).subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  await bounds(page); await enter(page);
  expect(await page.locator('#current-title').evaluate(node => getComputedStyle(node).fontFamily)).toContain('Bodoni Moda');
  await expect(page.locator('#look-photo canvas,#look-photo svg')).toHaveCount(0);
  await expect(page.locator('canvas:not(.outfit-template canvas)')).toHaveCount(0);
  const preview = page.locator('#look-photo img');
  for (const id of ['charcoal-tee', 'white-tee', 'sand-tee', 'lilac-tee', 'red-tee', 'blue-jeans', 'black-cargos']) {
    await choosePieces(page, id.endsWith('tee') ? id : 'red-tee', id.endsWith('tee') ? 'black-cargos' : id);
    await expect(preview).toHaveAttribute('src', new RegExp(id));
    await expect(page.locator(`[data-garment="${id}"]`)).toHaveAttribute('aria-pressed', 'true');
  }
  await expect.poll(() => preview.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(600);
  const center = await page.locator('.outfit-desk').boundingBox();
  const collection = await page.locator('.wardrobe').boundingBox();
  expect(collection!.x + collection!.width).toBeLessThan(center!.x);
  await openPanel(page, 'stylist');
  await expect(page.locator('.wardrobe')).toBeHidden();
  await expect(page.locator('#tool-pairings .stylist')).toBeVisible();
  await openPanel(page, 'preview');
  const title = await page.locator('#current-title').boundingBox();
  expect(title!.y).toBeGreaterThan(center!.y); expect(title!.y + title!.height).toBeLessThan(center!.y + center!.height);
  for (const action of ['#try-look', '#next-look']) {
    const box = await (await screen(page, page.locator(action))).boundingBox();
    expect(box!.height).toBeLessThanOrEqual(60);
  }
  expect(errors).toEqual([]); await bounds(page);
});

test('a tried photographic outfit keeps its matching title and save after reloading', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('./'); await enter(page);
  await choosePieces(page, 'red-tee', 'black-cargos');
  await openPanel(page, 'preview');
  await click(page, page.locator('#try-look'));
  await click(page, page.locator('#save-look'));
  await page.reload(); await enter(page);
  await expect(page.locator('#save-look')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-nav=saved]').click();
  await click(page, page.locator('[data-wear-saved]').first());
  await expect(page.locator('#current-title')).toHaveText('One confident colour');
  expect(errors).toEqual([]); await bounds(page);
});

test('entrance keeps its desktop surround blurred and its centered magazine sharp', async ({ page }) => {
  await page.goto('./');
  for (const viewport of [
    { width: 1599, height: 900 },
    { width: 1600, height: 900 },
    { width: 2560, height: 1350 },
    { width: 3440, height: 1440 },
  ]) {
    await page.setViewportSize(viewport);
    const cover = await page.locator('.cover').boundingBox();
    const magazine = await page.locator('.cover-issue').boundingBox();
    expect(cover!.x).toBe(0);
    expect(cover!.width).toBe(viewport.width);
    expect(cover!.height).toBe(viewport.height);
    expect(magazine!.x + magazine!.width / 2).toBeCloseTo(viewport.width / 2, 0);
    expect(magazine!.y + magazine!.height / 2).toBeCloseTo(viewport.height / 2, 0);
    expect(magazine!.width / magazine!.height).toBeCloseTo(2 / 3, 2);
    const layers = await page.locator('.cover').evaluate(node => ({
      background: getComputedStyle(node, '::before').backgroundImage,
      blur: getComputedStyle(node, '::before').filter,
      pointerEvents: getComputedStyle(node, '::before').pointerEvents,
      coverFilter: getComputedStyle(node).filter,
      magazineFilter: getComputedStyle(node.querySelector('.cover-issue')!).filter,
    }));
    expect(layers.background).toContain('butler-cover-640.webp');
    expect(layers.blur).toMatch(/^blur\([1-9]/);
    expect(layers.pointerEvents).toBe('none');
    expect(layers.coverFilter).toBe('none');
    expect(layers.magazineFilter).toBe('none');
    await bounds(page);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.locator('.cover').evaluate(node => getComputedStyle(node, '::before').filter)).toBe('none');
  await expect(page.locator('.cover-photo img')).toBeVisible();
  await bounds(page);
  await page.locator('.cover-enter').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.cover')).toBeHidden();
});

test('cover foreground protects the head and bow tie while revealing the L beside the face', async ({ page }) => {
  await page.goto('./');
  const opacity = await page.locator('.cover-foreground').evaluate(async (node: HTMLImageElement) => {
    await node.decode();
    const canvas = new OffscreenCanvas(node.naturalWidth, node.naturalHeight);
    const context = canvas.getContext('2d')!;
    context.drawImage(node, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    return [[500, 180], [520, 90], [550, 200], [450, 300], [482, 297], [510, 300],
      [300, 160], [100, 300], [500, 350], [435, 305], [525, 305]]
      .map(([x, y]) => pixels[(y * canvas.width + x) * 4 + 3]);
  });
  expect(opacity).toEqual([255, 255, 255, 255, 255, 255, 0, 0, 0, 0, 0]);
  await page.evaluate(() => document.fonts.ready);
  for (const viewport of [{ width: 1440, height: 1100 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    const lettering = await page.locator('.masthead-word').first().evaluate(node => {
      const cover = node.closest('.cover-issue')!.getBoundingClientRect();
      const range = document.createRange();
      range.setStart(node.firstChild!, 1); range.setEnd(node.firstChild!, 2);
      const a = range.getBoundingClientRect();
      range.setStart(node.firstChild!, 2); range.setEnd(node.firstChild!, 3);
      const title = node.closest('h1')!;
      return { letterRight: (range.getBoundingClientRect().right - cover.left) / cover.width,
        raised: node.getBoundingClientRect().top < title.getBoundingClientRect().top,
        connectorRatio: Number.parseFloat(getComputedStyle(title.querySelector('small')!).fontSize)
          / Number.parseFloat(getComputedStyle(title).fontSize),
        aLeft: (a.left - cover.left) / cover.width, aRight: (a.right - cover.left) / cover.width };
    });
    expect(lettering.letterRight).toBeGreaterThan(601 / 1024);
    expect(lettering.aLeft).toBeLessThan(350 / 1024);
    expect(lettering.aRight).toBeGreaterThan(440 / 1024);
    expect(lettering.aRight).toBeLessThan(520 / 1024);
    expect(lettering.raised).toBe(true);
    expect(lettering.connectorRatio).toBeGreaterThan(0.15);
    expect(await page.locator('.masthead-word').evaluateAll(words =>
      words.map(word => getComputedStyle(word).textAlign))).toEqual(['right', 'right']);
    const inkEdges = await page.locator('.masthead-word').evaluateAll(words => words.map(word => {
      const text = word.firstChild!;
      const length = text.textContent!.length;
      const range = document.createRange();
      range.setStart(text, length - 1); range.setEnd(text, length);
      const style = getComputedStyle(word);
      const context = new OffscreenCanvas(1, 1).getContext('2d')!;
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      return range.getBoundingClientRect().left
        + context.measureText(text.textContent!.at(-1)!).actualBoundingBoxRight;
    }));
    expect(Math.abs(inkEdges[0] - inkEdges[1])).toBeLessThan(1.5);
    await expect(page.locator('.cover-topline, .cover-bottom, .cover-side')).toHaveCount(0);
    const copy = await page.locator('.cover-lines').evaluate(lines => {
      const heading = lines.querySelector('h2')!.getBoundingClientRect();
      const label = lines.querySelector('.eyebrow')!.getBoundingClientRect();
      const service = lines.querySelector('em')!.getBoundingClientRect();
      const deck = lines.querySelector('.cover-deck')!.getBoundingClientRect();
      return { below: label.top >= heading.bottom, aboveDeck: label.bottom <= deck.top,
        underService: label.left >= service.left && label.right <= service.right + 1 };
    });
    expect(copy).toEqual({ below: true, aboveDeck: true, underService: true });
    await bounds(page);
  }
});

const collectionBatches = Array.from({ length: Math.ceil(outfitWardrobe.length / 24) }, (_, index) =>
  outfitWardrobe.slice(index * 24, (index + 1) * 24).map(garment => garment.id));

for (const [index, viewport] of [
    { width: 1440, height: 1100 }, { width: 2560, height: 1350 },
    { width: 1024, height: 768 }, { width: 390, height: 844 },
    { width: 320, height: 640 }, { width: 844, height: 390 },
  ].entries()) {
  for (const [batch, garmentIds] of collectionBatches.entries()) {
  test(`Collection All pieces scrolls through each outfit garment with aligned 3:4 showcases at ${viewport.width}x${viewport.height} batch ${batch + 1}/${collectionBatches.length}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('./'); await enter(page);
    await page.locator('button[data-panel=wardrobe]').click();
    const dark = index >= 1 && index <= 3;
    if (await page.locator('#theme').getAttribute('aria-pressed') !== String(dark)) await page.locator('#theme').click();
    await expect(page.locator('.palette-veil')).toHaveCount(0);
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    const seen = new Set<string>();
    await expect(page.locator('#inventory-pages')).toHaveCount(0);
    await expect(page.locator('.garment-card')).toHaveCount(wardrobeCounts.outfitPieces);
    const dimensions = await page.locator('.garment-card .garment-art').first().evaluate(art => {
      const { width, height } = art.getBoundingClientRect();
      return { width, height };
    });
    for (const id of garmentIds) {
      const garment = page.locator(`.garment-card[data-garment="${id}"]`);
      await garment.scrollIntoViewIfNeeded();
      const cards = await garment.evaluate(card => {
        const art = card.querySelector('.garment-art')!, label = card.querySelector('strong')!;
        const box = art.getBoundingClientRect(), text = label.getBoundingClientRect();
        return { id: card.getAttribute('data-garment')!, width: box.width, height: box.height,
          aligned: innerHeight <= 500
            ? text.left >= box.right + 8 && text.top >= box.top - 1 && text.bottom <= box.bottom + 1
            : Math.abs(box.left - text.left) < 1 && Math.abs(box.right - text.right) < 1,
          fontSize: Number.parseFloat(getComputedStyle(label).fontSize),
          labelFits: label.scrollHeight <= label.clientHeight + 1
            && text.bottom <= card.getBoundingClientRect().bottom + 1 };
      });
      for (const card of [cards]) {
        seen.add(card.id);
        expect(card.width).toBeGreaterThan(45);
        expect(card.width / card.height).toBeCloseTo(3 / 4, 2);
        expect(card.fontSize).toBeGreaterThanOrEqual(16);
        expect(card.labelFits).toBe(true);
        expect(card.aligned).toBe(true);
        expect(card.width).toBeCloseTo(dimensions.width, 0);
        expect(card.height).toBeCloseTo(dimensions.height, 0);
      }
      await bounds(page);
    }
    expect([...seen]).toEqual(garmentIds);
    await page.locator('#garments .garment-card').last().scrollIntoViewIfNeeded();
    expect(await page.locator('#garments').evaluate(node => node.scrollTop)).toBeGreaterThan(0);
    const filters = page.getByRole('group', { name: 'Filter garments' }).getByRole('button');
    expect(await filters.evaluateAll(buttons => buttons.map(button => button.getAttribute('data-category'))))
      .toEqual(['all', 'top', 'bottom', 'accessory', 'accessories', 'athletic', 'footwear', 'other']);
    for (const filter of await filters.all()) {
      await expect(filter).toHaveCSS('font-size', '12px');
      expect((await filter.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.locator('#search').evaluate(node =>
      Number.parseFloat(getComputedStyle(node).fontSize))).toBe(14);
    expect((await page.locator('.wardrobe .search').boundingBox())!.height).toBeGreaterThanOrEqual(48);
  });
  }

  test(`collection preserves native wheel, keyboard selection and focus without moving the page at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('./'); await enter(page);
    await page.locator('button[data-panel=wardrobe]').click();
    await setTheme(page, index >= 1 && index <= 3 ? 'dark' : 'light');
    await expect(page.locator('.garment-card')).toHaveCount(wardrobeCounts.outfitPieces);
    const last = page.locator('.garment-card').last();
    await last.scrollIntoViewIfNeeded();
    const gallery = page.locator('#garments');
    expect(await gallery.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
    await gallery.focus(); await page.keyboard.press('Home');
    await expect.poll(() => gallery.evaluate(node => node.scrollTop)).toBe(0);
    await gallery.hover(); await page.mouse.wheel(0, 250);
    await expect.poll(() => gallery.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
    await page.keyboard.press('Home');
    await expect.poll(() => gallery.evaluate(node => node.scrollTop)).toBe(0);
    await page.keyboard.press('PageDown');
    await expect.poll(() => gallery.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
    await last.scrollIntoViewIfNeeded(); await last.focus();
    const scrollBefore = await gallery.evaluate(node => node.scrollTop);
    const id = await last.getAttribute('data-garment');
    await page.keyboard.press('Enter');
    await expect(page.locator(`[data-garment="${id}"]`)).toBeFocused();
    expect(await gallery.evaluate(node => node.scrollTop)).toBeCloseTo(scrollBefore, 0);
    expect(await page.evaluate(() => [scrollX, scrollY])).toEqual([0, 0]);
  });
}

for (const size of [{ width: 1440, height: 1100 }, { width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
test(`today's pick draws owned catalogue looks without immediate repeats and opens a saveable look at ${size.width}x${size.height}`, async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./'); await enter(page);
  await expect(page.locator('.outfit-desk')).toHaveAttribute('data-mode', 'layered');
  await page.evaluate(() => { Math.random = () => 0; });
    await page.setViewportSize(size);
    await page.locator('[data-nav=random]').click();
    await expect(page.locator('#random-title')).toContainText("Today's random");
    const previous = await page.locator('#random-view').getAttribute('data-outfit');
    await page.locator('#random-pick').click();
    await expect(page.locator('#random-pick')).toBeEnabled();
    const first = await page.locator('#random-view').getAttribute('data-outfit');
    expect(first).not.toBe(previous);
    await expect(page.locator('#random-result')).toContainText(/COLOUR-REVIEWED|OWNED CATALOGUE|OWNED PIECES/);
    await page.locator('#random-pick').click();
    await expect(page.locator('#random-pick')).toBeEnabled();
    const mode = await page.locator('#random-view').getAttribute('data-mode');
    const selectedKey = await page.locator('#random-view').getAttribute('data-outfit');
    expect(selectedKey).not.toBe(first);
    await expect(page.locator('#random-result')).not.toContainText('Your outer colour is unconfirmed');
    await expect(page.locator('#random-result')).not.toContainText('only a silhouette reference');
    const selected = outfitCombinations().find(look => outfitKey(look) === selectedKey)!;
    expect(selected).toBeDefined();
    if (hasOutfitArtwork(selected)) {
      await expect(page.locator('#random-image img')).toHaveAttribute('src', /combinations\/editorial\//);
      await expect.poll(() => page.locator('#random-image img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(600);
    } else {
      const recipe = boardForOutfit(selected)!;
      const preview = page.locator('#random-image [data-template-key]');
      await expect(preview).toHaveAttribute('data-template-key', recipe.key);
      await expect(preview).toHaveAttribute('data-template-photo', photoTemplateFor(recipe).photo);
      await expect(preview).toHaveAttribute('data-template-ready', 'true');
      expect(await preview.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.width)).toBe(600);
    }
    await expect(page.locator('#random-result .fashion-score')).toHaveAttribute('data-score-basis', 'owned');
    await bounds(page);
    await page.locator('#random-open').click();
    await expect(page.locator('#random-view')).toBeHidden();
    await expect(page.locator('.outfit-desk')).toHaveAttribute('data-mode', mode!);
    await expect(page.locator('#selected-look figure')).toHaveCount(mode === 'layered' ? 3 : 2);
    await expect(page.locator('#current-title')).toBeFocused();
    if (await page.locator('#save-look').getAttribute('aria-pressed') !== 'true') await page.locator('#save-look').click();
    await page.locator('#theme').click();
    await page.reload(); await enter(page);
    await page.evaluate(() => { Math.random = () => 0; });
    await expect(page.locator('.outfit-desk')).toHaveAttribute('data-mode', mode!);
    await expect(page.locator('#save-look')).toHaveAttribute('aria-pressed', 'true');
    await bounds(page);
  expect(errors).toEqual([]);
});
}

for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 640 }, { width: 844, height: 390 }]) {
  test(`galleries scroll without document or tool-panel scrolling at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size); await page.goto('./'); await bounds(page); await enter(page);
    {
      for (const panel of size.width <= 1050 ? ['wardrobe', 'stylist', 'preview'] : ['wardrobe', 'stylist']) {
        await openPanel(page, panel); await bounds(page);
      }
    }
    await page.locator('#issue').focus(); await page.mouse.wheel(250, 900); await page.keyboard.press('PageDown');
    await page.keyboard.press('End');
    expect(await page.evaluate(() => [scrollX, scrollY])).toEqual([0, 0]);
    await bounds(page);
    await openOptions(page);
    await page.getByRole('button', { name: "Editor's note" }).click();
    const pages = await page.locator('#about-navigation option').count();
    for (let index = 0; index < pages; index++) { await page.locator('#about-navigation select').selectOption(String(index)); await bounds(page); }
    await page.keyboard.press('Escape');
    await page.locator('#theme').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await bounds(page);
  });
}

test('filters, keyboard selection, locked recommendations and export remain available through screens', { tag: '@onboarding-inventory' }, async ({ page }) => {
  await page.goto('./'); await enter(page);
  const full = await openStyle(page, 'minimal');
  await full.locator('[data-gallery-top=minimal]').selectOption('white-tee');
  await full.locator('[data-gallery-bottom=minimal]').selectOption('black-cargos');
  await click(page, full.locator('[data-use-style=minimal]'));
  await click(page, page.locator('[data-garment=white-tee]'));
  await page.locator('button[data-panel=wardrobe]').click();
  await page.locator('[data-category=top]').click();
  await expect(page.locator('.garment-card')).toHaveCount(wardrobe.filter(item => item.category === 'top' || item.category === 'outerwear').length);
  await page.locator('#search').fill('lilac'); await expect(page.locator('.garment-card')).toHaveCount(1);
  await (await screen(page, page.locator('[data-garment=lilac-tee]'))).focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#current-title')).toHaveText('Lilac, sharply framed');
  await (await screen(page, page.locator('#lock-piece'))).check();
  await click(page, page.locator('#next-look')); await click(page, page.locator('#try-look'));
  await expect(page.locator('#selected-look')).toHaveAttribute('data-top', 'lilac-tee');
  await click(page, page.locator('#save-look')); await page.locator('[data-nav=saved]').click();
  const pending = page.waitForEvent('download'); await page.locator('#export-looks').click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('valet-saved-outfits.json');
  const exported = JSON.parse(await readFile((await download.path())!, 'utf8'));
  expect(exported.outfits).toEqual(expect.arrayContaining([expect.objectContaining({ topId: 'lilac-tee' })]));
});

test('missing raster assets and blocked legacy storage remain explicit and usable', { tag: '@onboarding-environment' }, async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('Blocked', 'SecurityError'); }; });
  await page.route('**/editorial/combinations/**', route => route.abort());
  await page.route('**/editorial/brand/**', route => route.abort());
  await page.goto('./'); await enter(page);
  await expect(page.locator('#look-photo .image-failure')).toBeVisible();
  await page.locator('#save-look').click();
  await expect(page.locator('#storage-notice')).toContainText('Changes work for this visit only');
  await page.locator('[data-nav=saved]').click();
  await expect(page.locator('.saved-card')).toHaveCount(1);
  await bounds(page);
});
