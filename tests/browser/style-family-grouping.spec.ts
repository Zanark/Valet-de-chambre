import { expect, test } from '@playwright/test';
import { styleFamilies } from '../../src/style-selection';
import { getGarment, shacketOuters } from '../../src/wardrobe';
import { outfitCatalogue } from '../../src/outfit-catalogue';
import blueIvoryStyle from '../../src/blue-ivory-check-style.json' with { type: 'json' };
import { deepBlackJeansEntries, deepBlackJeansId } from '../../src/deep-black-straight-jeans-data';
import { bounds, click, enter, expectPreviewNotes, openStyle, select } from './viewport-helpers';

for (const width of [1440, 390]) {
  test(`every expanded style shows only its clothing roles at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1100 });
    await page.goto('./'); await enter(page);
    const current = await page.locator('#current-title').textContent();
    for (const { id } of styleFamilies) {
      const family = await openStyle(page, id);
      const panel = family.locator('.style-variant-panel');
      const layered = await panel.locator('legend').isVisible();
      const traditional = id === 'indian-traditional-wear';
      const top = panel.getByRole('combobox', { name: 'Top', exact: true });
      if (traditional) await top.selectOption('yellow-kurta');
      const roles = traditional ? ['Top', 'Bottom', 'Accessory']
        : layered ? ['Inner', 'Outer', 'Bottom'] : ['Top', 'Bottom'];
      for (const name of roles) {
        await expect(panel.getByRole('combobox', { name, exact: true })).toBeVisible();
      }
      await expect(panel.getByRole('combobox')).toHaveCount(roles.length);
      if (traditional) {
        await top.selectOption('full-size-sherwani');
        await expect(panel.getByRole('combobox', { name: 'Accessory', exact: true })).toBeHidden();
        await expect(panel.getByRole('combobox')).toHaveCount(2);
      }
      await expect(panel.locator('[data-use-style]')).toHaveCount(1);
      await expect(page.locator('#current-title')).toHaveText(current!);
      await click(page, family.locator(':scope > summary'));
    }
    expect(errors).toEqual([]);
    await bounds(page);
  });

  test(`Skater uses one compatible Bottom picker and applies the preview only on request at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1100 });
    await page.goto('./'); await enter(page);
    const style = await openStyle(page, 'grunge');
    const controls = style.locator('.style-variant-panel');
    const outer = controls.getByRole('combobox', { name: 'Outer', exact: true });
    const bottom = controls.getByRole('combobox', { name: 'Bottom', exact: true });
    const preview = controls.locator('[data-use-style="grunge"]');
    const selection = page.locator('#selected-look');
    const currentBottom = await selection.getAttribute('data-bottom');
    await expect(controls.getByRole('combobox')).toHaveCount(3);
    await outer.selectOption('charcoal-half-sleeve');
    expect(await bottom.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value)))
      .toEqual(expect.arrayContaining(['black-cargos', 'blue-jeans', 'grey-pleated-joggers', 'olive-green-carpenter-jeans']));
    await bottom.selectOption('grey-pleated-joggers');
    await expect(selection).toHaveAttribute('data-bottom', currentBottom!);
    await expect(preview).toHaveAttribute('data-outfit-key', /--grey-pleated-joggers--charcoal$/);
    await click(page, preview);
    await expect(selection).toHaveAttribute('data-bottom', 'grey-pleated-joggers');
    await expect(preview).toHaveAttribute('aria-pressed', 'true');
  });

  test(`checked shackets share Autumn with open-only straight and rolled sleeves at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1100 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await page.getByRole('button', { name: 'Styles', exact: true }).click();
    const autumn = await openStyle(page, 'autumn-shacket');
    await expect(page.locator('.style-family[data-style-family^="olive-check-"],.style-family[data-style-family="blue-ivory-checked-shirt"]')).toHaveCount(0);
    const outer = autumn.locator('select[data-gallery-outer="autumn-shacket"]');
    const inner = autumn.locator('select[data-gallery-top="autumn-shacket"]');
    const bottom = autumn.locator('select[data-gallery-bottom="autumn-shacket"]');
    const preview = autumn.locator('button.style-card[data-use-style="autumn-shacket"]');
    const sleeves = autumn.locator('details[data-style-options] [data-gallery-sleeves="autumn-shacket"]');
    await expect(autumn.locator('[data-shacket-panel],[data-blue-ivory-mode],[data-olive-check-mode]')).toHaveCount(0);
    await expect(autumn.locator('button.style-card')).toHaveCount(1);
    await expect(inner).toHaveAccessibleName('Inner');
    await expect(outer).toHaveAccessibleName('Outer');
    await expect(bottom).toHaveAccessibleName('Bottom');
    expect(await outer.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value)))
      .toEqual(shacketOuters().map(garment => garment.id));
    for (const id of shacketOuters().map(garment => garment.id)) {
      await outer.selectOption(id);
      await expect(preview).toHaveAttribute('data-outfit-key', new RegExp(`--outer-${id}$`));
    }
    await outer.selectOption('blue-ivory-checked-shacket');
    const blueBottoms = await bottom.locator('option').evaluateAll(options =>
      options.map(option => (option as HTMLOptionElement).value));
    expect(blueBottoms.filter(bottomId => bottomId !== deepBlackJeansId).sort())
      .toEqual(['black-cargos', 'blue-grey-carpenter-jeans', 'blue-jeans', 'deep-charcoal-cargos', 'indigo-cargo-jeans', 'light-grey-jeans']);
    expect(blueBottoms.sort()).toEqual([...blueIvoryStyle.bottomIds, deepBlackJeansId].sort());
    await inner.selectOption('white-tee');
    await bottom.selectOption(deepBlackJeansId);
    await autumn.locator('details[data-style-options] summary').click();
    for (const sleeve of ['straight', 'rolled']) {
      await select(page, sleeves, sleeve);
      await expect(preview).toHaveAttribute('data-outfit-key', `white-tee--${deepBlackJeansId}--outer-${blueIvoryStyle.id}`);
      await expect(preview.locator('[data-template-sleeves]')).toHaveAttribute('data-template-sleeves', sleeve);
    }
    await inner.selectOption('konoha-leaf-long-sleeve');
    await bottom.selectOption('black-cargos');
    await select(page, sleeves, 'rolled');
    await expect(preview).toHaveAttribute('data-outfit-key', 'konoha-leaf-long-sleeve--black-cargos--outer-blue-ivory-checked-shacket');
    await expect(preview.locator('[data-template-sleeves]')).toHaveAttribute('data-template-sleeves', 'rolled');
    await outer.selectOption('olive-black-checked-shacket');
    await expect(bottom.locator('option')).toHaveCount(1);
    await expect(bottom).toHaveValue('black-cargos');
    await inner.selectOption('konoha-leaf-long-sleeve');
    for (const sleeve of ['straight', 'rolled']) {
      await select(page, sleeves, sleeve);
      await expect(preview).toHaveAttribute('data-outfit-key', 'konoha-leaf-long-sleeve--black-cargos--outer-olive-black-checked-shacket');
      await expect(preview.locator('[data-template-sleeves]')).toHaveAttribute('data-template-sleeves', sleeve);
    }
    await expect(autumn.locator('[data-gallery-hem="autumn-shacket"]')).toBeHidden();
    const recipes = outfitCatalogue().flatMap(group => group.variants);
    const blueRecipes = recipes.filter(recipe => recipe.supportedByApp && recipe.garmentIds.includes(blueIvoryStyle.id));
    expect(blueRecipes.filter(recipe => blueIvoryStyle.bottomIds.includes(recipe.garmentIds.at(-1)!))).toHaveLength(54);
    expect(blueRecipes.map(recipe => recipe.key).sort()).toEqual(blueIvoryStyle.innerIds.flatMap(topId =>
      [...blueIvoryStyle.bottomIds, deepBlackJeansId].map(bottomId => `${topId}--${blueIvoryStyle.id}--${bottomId}--layered`)).sort());
    expect(blueRecipes.filter(recipe => recipe.garmentIds.at(-1) === deepBlackJeansId)
      .flatMap(recipe => recipe.privateOutfitKeys).sort()).toEqual(Object.keys(deepBlackJeansEntries[0].compositions)
        .filter(key => key.endsWith(`--outer-${blueIvoryStyle.id}`)).sort());
    expect(recipes.filter(recipe => recipe.supportedByApp && recipe.garmentIds.includes('olive-black-checked-shacket'))).toHaveLength(9);
    expect(errors).toEqual([]);
  });

  test(`Business Casual has its own office-party thumbnail and checked products show open shackets at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1100 });
    await page.goto('./'); await enter(page);
    await page.locator('.panel-tabs [data-panel=wardrobe]').click();
    for (const id of ['blue-ivory-checked-shacket', 'olive-black-checked-shacket']) {
      const image = page.locator(`#garments [data-garment="${id}"] img`);
      await expect(image).toHaveAttribute('src', new RegExp(`${id}-oversized-open-v3-outlined\\.webp\\?v=[a-f0-9]{12}$`));
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(600);
    }
    await page.getByRole('button', { name: 'Styles', exact: true }).click();
    const family = page.locator('.style-family[data-style-family="colored-shirts"]');
    await family.scrollIntoViewIfNeeded();
    const summary = family.locator(':scope>summary');
    await expect(summary.locator('strong')).toHaveText('Business Casual');
    await expect(summary.locator('small')).toHaveText('Relaxed shirts for a casual office party.');
    await expect(summary.locator('.style-info')).not.toContainText('placket');
    const image = summary.locator('img');
    await expect(image).toHaveAttribute('src', /styles\/business-casual-office-party-v1\.webp\?v=[a-f0-9]{12}$/);
    await expect.poll(() => image.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(1152);
    await expect(image).toHaveJSProperty('naturalHeight', 1536);
    await summary.click();
    const top = family.locator('select[data-gallery-top="colored-shirts"]');
    const bottom = family.locator('select[data-gallery-bottom="colored-shirts"]');
    const preview = family.locator('button.style-card[data-use-style="colored-shirts"]');
    await expect(family.locator('button.style-card')).toHaveCount(1);
    await expect(family.locator('[data-gallery-outer="colored-shirts"]')).toBeHidden();
    await expect(top).toHaveAccessibleName('Top');
    const bottomIds = await bottom.locator('option').evaluateAll(options =>
      options.map(option => (option as HTMLOptionElement).value));
    expect(bottomIds.filter(id => getGarment(id).model.endsWith('jogger'))).toEqual([]);
    await bottom.selectOption('black-cargos');
    await expect(preview).toHaveAttribute('data-outfit-key', 'black-white-checked-collared-shirt--black-cargos');
    await top.selectOption('deep-black-collared-popover-shirt');
    const key = 'deep-black-collared-popover-shirt--black-cargos';
    await expect(preview).toHaveAttribute('data-outfit-key', key);
    await family.locator('details[data-style-options] summary').click();
    await select(page, family.locator('details[data-style-options] [data-gallery-hem="colored-shirts"]'), 'untucked');
    await expectPreviewNotes(page, family.locator('[data-style-scores] button.fashion-score'), /short[- ]placket/);
    const untucked = `${key}--untucked`;
    const rating = page.locator('#look-rating button.personal-rating');
    await expect(preview).toHaveAttribute('data-outfit-key', untucked);
    await expect(rating).not.toHaveAttribute('data-personal-rating', untucked);
    await click(page, preview);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(rating).toHaveAttribute('data-personal-rating', untucked);
  });
}
