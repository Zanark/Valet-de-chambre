import { expect, test } from '@playwright/test';
import { shacketOuters } from '../../src/wardrobe';
import { outfitCatalogue } from '../../src/outfit-catalogue';
import blueIvoryStyle from '../../src/blue-ivory-check-style.json' with { type: 'json' };
import { deepBlackJeansEntries, deepBlackJeansId } from '../../src/deep-black-straight-jeans-data';
import { enter, openStyle } from './viewport-helpers';

for (const width of [1440, 390]) {
  test(`checked shackets share Autumn with open-only straight and rolled sleeves at ${width}px`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1100 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await page.getByRole('button', { name: 'Styles', exact: true }).click();
    const autumn = await openStyle(page, 'autumn-shacket');
    await expect(page.locator('.style-family[data-style-family^="olive-check-"],.style-family[data-style-family="blue-ivory-checked-shirt"]')).toHaveCount(0);
    const outer = autumn.locator('[data-gallery-outerwear="autumn-shacket"]');
    expect(await outer.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value)))
      .toEqual(shacketOuters().map(garment => garment.id));
    for (const id of shacketOuters().map(garment => garment.id)) {
      await outer.selectOption(id);
      const active = autumn.locator('[data-shacket-panel]:visible');
      await expect(active).toHaveCount(1);
      if (!['blue-ivory-checked-shacket', 'olive-black-checked-shacket'].includes(id)) {
        await expect(active.locator('[data-style="shacket-cargo"]')).toHaveAttribute('data-outfit-key', new RegExp(`--outer-${id}$`));
      }
    }
    await outer.selectOption('blue-ivory-checked-shacket');
    const blue = autumn.locator('[data-shacket-panel="blue-ivory-checked-shirt"]');
    const blueBottoms = await blue.locator('[data-gallery-bottom] option').evaluateAll(options =>
      options.map(option => (option as HTMLOptionElement).value));
    expect(blueBottoms.filter(bottomId => bottomId !== deepBlackJeansId).sort())
      .toEqual(['black-cargos', 'blue-grey-carpenter-jeans', 'blue-jeans', 'deep-charcoal-cargos', 'indigo-cargo-jeans', 'light-grey-jeans']);
    expect(blueBottoms.sort()).toEqual([...blueIvoryStyle.bottomIds, deepBlackJeansId].sort());
    await expect(autumn.locator('[data-blue-ivory-mode],[data-olive-check-mode]')).toHaveCount(0);
    await blue.locator('[data-gallery-shirt]').selectOption('white-tee');
    await blue.locator('[data-gallery-bottom][data-trouser-kind="jeans"]').selectOption(deepBlackJeansId);
    for (const sleeve of ['', '-rolled']) {
      await expect(blue.locator(`[data-style="blue-ivory-jeans${sleeve}"]`))
        .toHaveAttribute('data-outfit-key', `white-tee--${deepBlackJeansId}--outer-${blueIvoryStyle.id}`);
    }
    await blue.locator('[data-gallery-shirt]').selectOption('konoha-leaf-long-sleeve');
    await blue.locator('[data-gallery-bottom][data-trouser-kind="cargo"]').selectOption('black-cargos');
    await expect(blue.locator('[data-style="blue-ivory-cargo"]')).toHaveAttribute('data-outfit-key', 'konoha-leaf-long-sleeve--black-cargos--outer-blue-ivory-checked-shacket');
    await expect(blue.locator('[data-style="blue-ivory-cargo-rolled"]')).toHaveAttribute('data-outfit-key', 'konoha-leaf-long-sleeve--black-cargos--outer-blue-ivory-checked-shacket');
    await expect(blue.locator('[data-style="blue-ivory-cargo-rolled"] [data-template-sleeves]')).toHaveAttribute('data-template-sleeves', 'rolled');
    await outer.selectOption('olive-black-checked-shacket');
    const olive = autumn.locator('[data-shacket-panel="olive-check-open"]');
    await expect(olive.locator('[data-gallery-bottom] option')).toHaveCount(1);
    await olive.locator('[data-gallery-shirt]').selectOption('konoha-leaf-long-sleeve');
    await expect(olive.locator('[data-style="olive-check-open"]')).toHaveAttribute('data-outfit-key', 'konoha-leaf-long-sleeve--black-cargos--outer-olive-black-checked-shacket');
    await expect(autumn.locator('[data-shacket-panel="olive-check-shirt"]')).toHaveCount(0);
    await expect(olive.locator('[data-gallery-tuck]')).toHaveCount(0);
    await expect(olive.locator('[data-style="olive-check-open-rolled"]')).toHaveAttribute('data-outfit-key', 'konoha-leaf-long-sleeve--black-cargos--outer-olive-black-checked-shacket');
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
    await expect(family.locator('.combination-note').first()).toContainText('short placket');
    await expect(family.locator('[data-gallery-bottom][data-trouser-kind$="jogger"]')).toHaveCount(0);
    await expect(family.locator('[data-style="colored-shirts-cargo"]')).toHaveAttribute('data-outfit-key', 'deep-black-collared-popover-shirt--black-cargos');
  });
}
