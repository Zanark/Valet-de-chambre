import { readFile } from 'node:fs/promises';
import { expect, test, type Locator } from '@playwright/test';
import contract from '../../src/graphic-tees-contract.json' with { type: 'json' };
import { eepyGraphicTeeId, garudaGraphicTeeId, graphicTeeGarmentIds, graphicTeeProducts, graphicTeesEdition } from '../../src/graphic-tees-data';
import { fashionAutomationRubric } from '../../src/fashion-evidence';
import photoTemplates from '../../src/outfit-photo-templates.json' with { type: 'json' };
import artwork from '../../src/graphic-tees-templates.json' with { type: 'json' };
import { outfitCatalogue } from '../../src/outfit-catalogue';
import { boardCard, click, enter, expectedOutlinedProduct, openOptions, openStyle } from './viewport-helpers';

const teeIds = graphicTeeProducts.map(garment => garment.id);
const usesAction = (id: string) => !contract.garmentIds.includes(id);

async function expectGraphicPreview(host: Locator, frontOnly: boolean) {
  if (frontOnly) {
    await expect(host.locator('.style-preview-pending')).toContainText('No worn preview was requested');
    await expect(host.locator('canvas')).toHaveCount(0);
  } else {
    await expect(host.locator('[data-template-key]')).toHaveAttribute('data-template-ready', 'true');
    await expect(host.locator('canvas')).toHaveCount(1);
  }
}

async function expectUnchangedGraphicPixels(template: Locator, id: string, layered: boolean) {
  const base = photoTemplates[layered ? 'graphic-tees-skater' : 'graphic-tees-standalone'];
  await expect(template).toHaveAttribute('data-template-photo', base.photo);
  await expect(template).toHaveAttribute('data-template-ready', 'true');
  const fragments = artwork.garments[id as keyof typeof artwork.garments];
  const result = await template.locator('canvas').evaluate(async (canvas: HTMLCanvasElement, input) => {
    const read = async (path: string, box?: number[]) => {
      const image = new Image(); image.crossOrigin = 'anonymous';
      image.src = new URL(path, document.baseURI).href; await image.decode();
      const scratch = document.createElement('canvas'); scratch.width = canvas.width; scratch.height = canvas.height;
      const context = scratch.getContext('2d')!;
      if (box) {
        const scale = Math.min(box[2] / image.naturalWidth, box[3] / image.naturalHeight);
        const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
        context.drawImage(image, box[0] + (box[2] - width) / 2, box[1] + (box[3] - height) / 2, width, height);
      } else context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, canvas.width, canvas.height).data;
    };
    const original = await read(input.base.photo);
    const masks = await Promise.all(Object.values(input.base.masks).map(path => read(path!)));
    const tee = await read(input.layered && 'outer' in input.base.masks ? input.base.masks.outer : input.base.masks.top);
    const prints = await Promise.all(input.fragments.map(fragment => read(fragment.path, fragment.box)));
    const actual = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    const exactInk = prints.map(() => 0);
    let outsideChanges = 0, incorrectInk = 0;
    for (let offset = 0; offset < actual.length; offset += 4) {
      const differs = [0, 1, 2, 3].some(channel => actual[offset + channel] !== original[offset + channel]);
      if (differs && masks.every(mask => mask[offset] === 0)) outsideChanges++;
      const ink = prints.findIndex(print => print[offset + 3] === 255);
      if (ink >= 0 && tee[offset] === 255) {
        exactInk[ink]++;
        if ([0, 1, 2].some(channel => actual[offset + channel] !== prints[ink][offset + channel])) incorrectInk++;
      }
    }
    return { outsideChanges, exactInk, incorrectInk, width: canvas.width, height: canvas.height };
  }, { base, layered, fragments });
  expect(result).toMatchObject({ outsideChanges: 0, incorrectInk: 0, width: 1024, height: 1536 });
  expect(result.exactInk.reduce((sum, ink) => sum + ink, 0)).toBeGreaterThan(10);
  if (id === garudaGraphicTeeId) expect(result.exactInk.every(ink => ink > 10)).toBe(true);
}

for (const topId of teeIds) for (const width of [1440, 390]) {
  test(`${topId} onboarding Graphic Tees untucked print-safe boards and exact exports at ${width}`, async ({ page }) => {
    const frontOnly = topId === eepyGraphicTeeId;
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    if (frontOnly) {
      await page.locator('.panel-tabs [data-panel=wardrobe]').click();
      await page.locator('#search').fill('Eepy');
      const card = page.locator(`#garments [data-garment="${topId}"]`);
      await expect(card).toHaveCount(1);
      await expect(card.locator('img')).toHaveCount(1);
      const { url, image } = expectedOutlinedProduct(topId, page.url());
      const decoded = await card.locator('img').evaluate(async (img: HTMLImageElement) => {
        await img.decode();
        return [img.currentSrc, img.naturalWidth, img.naturalHeight];
      });
      expect(decoded).toEqual([url, image.width, image.height]);
      await expect(card.locator('img')).toHaveAttribute('alt', /front-only.*sleeping-cat.*No back print/);
    }
    const style = await openStyle(page, 'graphic-tees');
    const inner = style.locator('select[data-gallery-top="graphic-tees"]');
    const outer = style.locator('select[data-gallery-outer="graphic-tees"]');
    const bottom = style.locator('select[data-gallery-bottom="graphic-tees"]');
    const preview = style.locator('button.style-card[data-use-style="graphic-tees"]');
    await expect(style.locator('button.style-card')).toHaveCount(1);
    const controls = style.locator('.style-controls');
    const options = controls.locator('details[data-style-options]');
    await expect(outer).toHaveAccessibleName('Top');
    await expect(controls.getByRole('combobox')).toHaveCount(2);
    await expect(inner).toBeHidden();
    await click(page, options.locator('summary'));
    await expect(style.locator('[data-gallery-hem="graphic-tees"]')).toBeHidden();
    await outer.selectOption(topId);
    if (topId === garudaGraphicTeeId) await expect(outer.locator('option:checked')).toHaveText('Garuda');
    await bottom.selectOption('deep-black-straight-jeans');
    await click(page, options.getByRole('button', { name: 'Add inner layer', exact: true }));
    await expect(inner).toHaveAccessibleName('Inner');
    await expect(inner).toBeFocused();
    await expect(outer).toHaveAccessibleName('Outer');
    await expect(controls.getByRole('combobox')).toHaveCount(3);
    await inner.selectOption('white-tee');
    await expect(inner.locator('option[value=""]')).toHaveText('No inner');
    await expect(preview).toHaveAttribute('data-outfit-key', `white-tee--deep-black-straight-jeans--owned-${topId}`);
    if (topId === garudaGraphicTeeId && width === 1440) {
      const template = preview.locator('[data-template-key]');
      await expectUnchangedGraphicPixels(template, topId, true);
      await template.locator('canvas').screenshot({ path: '.local\\garment-onboarding\\garuda-graphic-tee\\preview-layered.png' });
    }
    await inner.selectOption('');
    await expect(preview).toHaveAttribute('data-outfit-key', `${topId}--deep-black-straight-jeans`);
    await expect(outer).toBeFocused();
    await expect(outer).toHaveAccessibleName('Top');
    await expect(controls.getByRole('combobox')).toHaveCount(2);
    await click(page, preview);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#selected-look')).toHaveAttribute('data-top', topId);
    await expect(page.locator('#selected-look')).toHaveAttribute('data-bottom', 'deep-black-straight-jeans');
    const product = page.locator(`#selected-look [data-selected-piece="${topId}"] img`);
    await expect(product).toHaveAttribute('src', new RegExp(`${topId}.*\\.(?:webp|png)\\?v=[a-f0-9]{12}$`));
    await expect(product).toHaveAttribute('alt', frontOnly ? /front-only garment reference/ : /front left and back right/);
    await expectGraphicPreview(page.locator('#look-photo'), frontOnly);
    if (topId === garudaGraphicTeeId && width === 1440) {
      const template = page.locator('#look-photo [data-template-key]');
      await expectUnchangedGraphicPixels(template, topId, false);
      await template.locator('canvas').screenshot({ path: '.local\\garment-onboarding\\garuda-graphic-tee\\preview-standalone.png' });
    }
    await click(page, page.locator('#look-rating button.personal-rating'));
    await page.locator('#personal-rating-dialog input[value="4"]').check();
    await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
    await click(page, page.locator('#save-look'));
    await page.reload(); await enter(page);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
    await page.getByRole('button', { name: 'Compare', exact: true }).click();
    const expected = outfitCatalogue().filter(group => group.variants[0].garmentIds.includes(topId))
      .map(group => group.variants[0].key);
    const keys = await page.locator('#compare-left option').evaluateAll((options, id) =>
      options.map(option => (option as HTMLOptionElement).value)
        .filter(key => key.split('--').includes(id)), topId);
    expect(keys.sort()).toEqual(expected.sort());
    for (const bottom of ['deep-black-straight-jeans', 'deep-black-carpenter-jeans', 'sand-cargo-joggers']) {
      await page.locator('#compare-left').selectOption(`${topId}--${bottom}--untucked`);
      await expectGraphicPreview(page.locator('#compare-left-result'), frontOnly);
    }
    if (usesAction(topId)) {
      await page.locator('#compare-left').selectOption(`white-tee--${topId}--sand-cargo-joggers--tucked`);
      await expect(page.locator('#compare-left-copy')).toContainText('Crew inner tucked / graphic tee outer untucked');
    }
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(topId);
    await expect(page.locator('#boards-count')).toContainText(`${expected.length} of`);
    await expect(page.locator('#board-grid canvas')).toHaveCount(0);
    for (const key of [`${topId}--deep-black-carpenter-jeans--untucked`, `white-tee--${topId}--sand-cargo-joggers--tucked`]) {
      await click(page, await boardCard(page, key));
      const pending = page.waitForEvent('download');
      await click(page, page.locator('#board-export'));
      const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
      const look = outfitCatalogue().flatMap(group => group.variants).find(recipe => recipe.key === key)!.outfit!;
      expect(request.selection.garmentIds).toEqual(graphicTeeGarmentIds(look));
      if (usesAction(topId)) {
        expect(request.assessment === null || request.assessment.edition === fashionAutomationRubric).toBe(true);
      } else expect(request.assessment.edition).toBe(graphicTeesEdition);
      if (frontOnly) {
        expect(request.template).toBeNull();
        expect(request.preview).toMatchObject({ kind: 'photographic-preview-unavailable' });
        expect(request.modelPreview).toMatchObject({ status: 'graphic-product-only', artwork: [], sourcePhoto: null });
        const { url } = expectedOutlinedProduct(topId, page.url());
        expect(request.selection.pieces).toContainEqual(expect.objectContaining({ id: topId,
          reference: expect.objectContaining({ url }) }));
      } else {
        expect(request.template.generatedImageFiles).toBe(0);
        expect(request.modelPreview.status).toBe('ready-masked-photographic-template');
      }
      expect(request.modelPreview.graphicTeeHem).toBe('untucked');
      await click(page, page.locator('#board-close'));
    }
    await openOptions(page); await page.locator('#export-data').click();
    const pending = page.waitForEvent('download');
    await page.locator('#download-preferences').click();
    const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
    expect(handoff.inventory.find((garment: { id: string }) => garment.id === topId).model).toBe('graphic-tee');
    const choices = handoff.outfitChoices.filter((choice: { outfit: { topId: string; shortSleeveColor?: string } }) =>
      choice.outfit.topId === topId || choice.outfit.shortSleeveColor === `owned-${topId}`);
    expect(choices).toHaveLength(expected.length);
    expect(choices.every((choice: { fashionAssessment: { edition: string } | null }) => usesAction(topId)
      ? choice.fashionAssessment === null || choice.fashionAssessment.edition === fashionAutomationRubric
      : choice.fashionAssessment?.edition === graphicTeesEdition)).toBe(true);
    if (frontOnly) expect(choices.every((choice: { template: unknown; modelPreview: { status: string } }) =>
      choice.template === null && choice.modelPreview.status === 'graphic-product-only')).toBe(true);
    expect(handoff.imageCoverage.combinations.filter((entry: { garmentIds: string[] }) => entry.garmentIds.includes(topId)))
      .toHaveLength(expected.length);
  });
}
    test('Graphic Tees transfer supplied front ink only inside native photographic masks', async ({ page }) => {
      test.setTimeout(120000);
      await page.goto('./'); await enter(page);
      await page.getByRole('button', { name: 'Compare', exact: true }).click();
      for (const id of teeIds.filter(id => id !== eepyGraphicTeeId)) for (const layered of [false, true]) {
        await page.locator('#compare-left').selectOption(layered ? `white-tee--${id}--black-cargos--tucked` : `${id}--black-cargos--untucked`);
        const template = page.locator('#compare-left-result [data-template-key]');
        await expectUnchangedGraphicPixels(template, id, layered);
        if (!layered || id === contract.garmentIds[0]) {
          await template.locator('canvas').screenshot({ path: `.local\\graphic-model-previews\\${id}-${layered ? 'skater' : 'standalone'}-review.png` });
        }
      }
    });

    test('missing exact Graphic Tee artwork visibly fails rather than showing a blank model or board fallback', async ({ page }) => {
      await page.route('**/graphic-templates/artwork/berserk-red-graphic-tee-front.png', route => route.abort());
      await page.goto('./'); await enter(page);
      await page.getByRole('button', { name: 'Compare', exact: true }).click();
      await page.locator('#compare-left').selectOption('berserk-red-graphic-tee--black-cargos--untucked');
      const template = page.locator('#compare-left-result [data-template-key]');
      await expect(template).toHaveAttribute('data-template-ready', 'failed');
      await expect(template.locator('canvas')).toBeHidden();
      await expect(template.locator('.template-error')).toBeVisible();
      await expect(template.locator('img, svg')).toHaveCount(0);
    });
for (const topId of teeIds) test(`${topId} onboarding missing ${topId === eepyGraphicTeeId ? 'front-only' : 'both-side'} product remains visible`, async ({ page }) => {
  await page.route(new RegExp(`${topId}.*\\.(?:webp|png)`), route => route.abort());
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await page.locator('#search').fill(graphicTeeProducts.find(product => product.id === topId)!.name);
  const card = page.locator(`[data-garment="${topId}"]`);
  await expect(card.locator('.image-failure')).toContainText('Image unavailable');
  await expect(card.locator('svg')).toHaveCount(0);
});
