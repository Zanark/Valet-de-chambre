import { readFile } from 'node:fs/promises';
import { expect, test, type Locator } from '@playwright/test';
import contract from '../../src/graphic-tees-contract.json' with { type: 'json' };
import { eepyGraphicTeeId, garudaGraphicTeeId, graphicTeeGarmentIds, graphicTeeProducts, graphicTeeReferenceOnlyIds, graphicTeesEdition } from '../../src/graphic-tees-data';
import { fashionAutomationRubric } from '../../src/fashion-evidence';
import photoTemplates from '../../src/outfit-photo-templates.json' with { type: 'json' };
import artwork from '../../src/graphic-tees-templates.json' with { type: 'json' };
import type { preferenceExport } from '../../src/preferences-export';
import { outfitCatalogue } from '../../src/outfit-catalogue';
import { brownStraightJeansId } from '../../src/brown-straight-fit-jeans';
import { blackSwordsmanGraphicTeeId, blackSwordsmanReviewEdition } from '../../src/black-swordsman-graphic-tee-assessments';
import { sweatpantEntries } from '../../src/sweatpants-data';
import { boardCard, click, enter, expectedCollectionProduct, expectedOutlinedProduct, openOptions, openStyle } from './viewport-helpers';

const teeIds = graphicTeeProducts.map(garment => garment.id).filter(id => !graphicTeeReferenceOnlyIds.has(id));
const sweatpants = new Map(sweatpantEntries.map(entry => [entry.garment.id, entry.compositions]));
const usesAction = (id: string) => !contract.garmentIds.includes(id);
const teeRecipes = (id: string) => outfitCatalogue().filter(group => group.variants[0].garmentIds.includes(id))
  .map(group => group.variants[0].key);

async function expectGraphicPreview(host: Locator) {
  await expect(host.locator('[data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await expect(host.locator('canvas')).toHaveCount(1);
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
  if (id === eepyGraphicTeeId) {
    const { sourceCrop: [left, top, right, bottom] } = artwork.garments[eepyGraphicTeeId][0];
    expect(result.exactInk).toEqual([(right - left) * (bottom - top)]);
  }
}

async function expectExactEepyCrop(host: Locator) {
  const [fragment] = artwork.garments[eepyGraphicTeeId];
  const audit = await host.evaluate(async (_, { sourcePath, sourceCrop: [x, y, right, bottom], path }) => {
    const width = right - x, height = bottom - y;
    const pixels = async (url: string, left: number, top: number) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.src = new URL(url, document.baseURI).href;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d')!;
      context.drawImage(image, left, top, width, height, 0, 0, width, height);
      return context.getImageData(0, 0, width, height).data;
    };
    const [source, print] = await Promise.all([pixels(sourcePath, x, y), pixels(path, 0, 0)]);
    return { samePixels: source.every((value, index) => value === print[index]),
      opaque: print.every((alpha, index) => index % 4 !== 3 || alpha === 255) };
  }, fragment);
  expect(audit).toEqual({ samePixels: true, opaque: true });
}

for (const { id, name, width } of [
  ...[1440, 390].map(width => ({ id: blackSwordsmanGraphicTeeId, name: 'Black Swordsman', width })),
  { id: 'microsoft-hackathon-graphic-tee', name: 'Hackathon', width: 1440 },
  { id: 'faaaaaah-graphic-tee', name: 'FAAAAAAH', width: 390 },
  { id: 'lavender-chill-out-graphic-tee', name: 'Lavender Chill Out', width: 1440 },
  { id: 'unreal-engine-graphic-tee', name: 'Unreal Engine', width: 390 },
]) {
  test(`${id} onboarding keeps the print on garment references at ${width}px`, async ({ page }, testInfo) => {
    await page.route(url => url.protocol.startsWith('http') && url.hostname !== '127.0.0.1', route => route.abort());
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await page.locator('.panel-tabs [data-panel=wardrobe]').click();
    await page.locator('#search').fill(name);
    const card = page.locator(`#garments [data-garment="${id}"]`);
    await expect(card).toHaveCount(1);
    await expect(card.locator('img')).toHaveAttribute('alt', id === blackSwordsmanGraphicTeeId
      ? /front at left and back at right.*original sleeve overlap/ : /front-only garment reference/);
    const { url, image } = expectedCollectionProduct(id, page.url());
    const decoded = await card.locator('img').evaluate(async (img: HTMLImageElement) => {
      await img.decode();
      return [img.currentSrc, img.naturalWidth, img.naturalHeight];
    });
    expect(decoded).toEqual([url, image.width, image.height]);
    if (id === blackSwordsmanGraphicTeeId) {
      expect(url).not.toBe(expectedOutlinedProduct(id, page.url()).url);
      await expect(card).toHaveText('Berserk Black Swordsman graphic tee', { useInnerText: true });
      await expect(card.locator('.image-failure')).toBeHidden();
      await testInfo.attach('two-sided-collection-card', {
        body: await card.screenshot({ animations: 'disabled' }), contentType: 'image/png',
      });
      await card.press('Enter');
      const piece = page.locator(`#selected-look [data-selected-piece="${id}"]`);
      await expect(piece).toHaveCount(1);
      const paired = new URL(url);
      await expect(piece.locator('img')).toHaveAttribute('src', paired.pathname + paired.search);
      await expect(piece.locator('img')).toHaveAttribute('alt', /front at left and back at right/);
      await card.press('Enter');
    }

    const style = await openStyle(page, 'graphic-tees');
    const top = style.locator('select[data-gallery-outer="graphic-tees"]');
    const bottom = style.locator('select[data-gallery-bottom="graphic-tees"]');
    const preview = style.locator('button.style-card[data-use-style="graphic-tees"]');
    const options = style.locator('details[data-style-options]');
    await top.selectOption(id);
    await bottom.selectOption('brown-straight-fit-jeans');
    await expect(preview).toHaveAttribute('data-outfit-key', `${id}--brown-straight-fit-jeans`);
    await expect(preview).toContainText('for garment references only');
    await expect(preview.locator('canvas')).toHaveCount(0);
    await click(page, options.locator('summary'));
    await expect(style.locator('[data-gallery-hem="graphic-tees"]')).toBeHidden();
    await click(page, options.getByRole('button', { name: 'Add inner layer', exact: true }));
    const inner = style.locator('select[data-gallery-top="graphic-tees"]');
    await expect(inner).toBeFocused();
    await expect(top).toHaveAccessibleName('Outer');
    await inner.selectOption('white-tee');
    const layeredKey = `white-tee--brown-straight-fit-jeans--owned-${id}`;
    await expect(preview).toHaveAttribute('data-outfit-key', layeredKey);
    await click(page, preview);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#look-photo')).toContainText('for garment references only');
    await expect(page.locator('#look-photo canvas')).toHaveCount(0);
    await click(page, page.locator('#look-rating button.personal-rating'));
    await page.locator('#personal-rating-dialog input[value="4"]').check();
    await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();

    await page.getByRole('button', { name: 'Compare', exact: true }).click();
    await page.locator('#compare-left').selectOption(`${id}--brown-straight-fit-jeans--untucked`);
    await expect(page.locator('#compare-left-result')).toContainText('for garment references only');
    await expect(page.locator('#compare-left-result canvas')).toHaveCount(0);
  });
}

test(`${blackSwordsmanGraphicTeeId} keeps one selectable card and reports pair failures in Pieces`, async ({ page }) => {
  await page.route('**/berserk-black-swordsman-graphic-tee-pair-outlined-v2.webp*', route => route.abort());
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await page.locator('#search').fill('Black Swordsman');
  const card = page.locator(`#garments [data-garment="${blackSwordsmanGraphicTeeId}"]`);
  await expect(card).toHaveCount(1);
  await expect(card.locator('.image-failure')).toBeVisible();
  await expect(card.locator('.image-failure')).toContainText('Image unavailable.');
  await card.press('Enter');
  await expect(card).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.panel-tabs [data-panel=preview]').click();
  const paired = new URL(expectedCollectionProduct(blackSwordsmanGraphicTeeId, page.url()).url);
  const piece = page.locator(`#selected-look [data-selected-piece="${blackSwordsmanGraphicTeeId}"]`);
  await expect(piece).toHaveCount(1);
  await expect(piece.locator('img')).toHaveAttribute('src', paired.pathname + paired.search);
  await piece.scrollIntoViewIfNeeded();
  await expect(piece.locator('.image-failure')).toBeVisible();
});

test(`${blackSwordsmanGraphicTeeId} onboarding exports the exact layered board and both garment views`, async ({ page }) => {
    const id = blackSwordsmanGraphicTeeId;
    const layeredKey = `white-tee--brown-straight-fit-jeans--owned-${id}`;
    await page.route(url => url.protocol.startsWith('http') && url.hostname !== '127.0.0.1', route => route.abort());
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(id);
    await expect(page.locator('#boards-count')).toContainText(`${175 + sweatpants.size} of`);
    await expect(page.locator('#board-grid canvas')).toHaveCount(0);
    const boardKey = `white-tee--${id}--brown-straight-fit-jeans--tucked`;
    await click(page, await boardCard(page, boardKey));
    await expect(page.locator('#board-detail')).toContainText('for garment references only');
    const pending = page.waitForEvent('download');
    await click(page, page.locator('#board-export'));
    const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
    expect(request.selection).toMatchObject({ matchedOutfitKey: layeredKey, layerOrder: ['white-tee', id], requestedHem: 'tucked' });
    const reference = request.selection.pieces.find((piece: { id: string }) => piece.id === id).reference;
    const { url, image } = expectedOutlinedProduct(id, page.url());
    expect(reference).toMatchObject({ url, additionalViews: [{ side: 'back' }] });
    expect((await page.request.get(reference.additionalViews[0].url)).ok()).toBe(true);
    expect(request).toMatchObject({ assessment: { edition: blackSwordsmanReviewEdition }, template: null,
      modelPreview: { templateRoute: 'graphic-tees-skater', generatedImageFiles: 0, artwork: [] } });
    await click(page, page.locator('#board-close'));
    await openOptions(page); await page.locator('#export-data').click();
    const privateDownload = page.waitForEvent('download');
    await page.locator('#download-preferences').click();
    const handoff = JSON.parse(await readFile((await (await privateDownload).path())!, 'utf8')) as ReturnType<typeof preferenceExport>;
    expect(handoff.outfitChoices.find(choice => choice.key === layeredKey)).toMatchObject({
      personalRating: null, artworkAvailable: false, fashionAssessment: { edition: blackSwordsmanReviewEdition },
    });
    expect(handoff.inventory.find(garment => garment.id === id)).toMatchObject({
      productReferences: [{ side: 'front', revision: image.sha256.slice(0, 12) }, { side: 'back', revision: reference.additionalViews[0].revision }],
    });
});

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
      if (width === 1440) await expectExactEepyCrop(card);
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
    if ((topId === garudaGraphicTeeId || frontOnly) && width === 1440) {
      const template = preview.locator('[data-template-key]');
      await expectUnchangedGraphicPixels(template, topId, true);
      if (topId === garudaGraphicTeeId) {
        await template.locator('canvas').screenshot({ path: '.local\\garment-onboarding\\garuda-graphic-tee\\preview-layered.png' });
      }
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
    await expectGraphicPreview(page.locator('#look-photo'));
    if (topId === garudaGraphicTeeId && width === 1440) {
      const template = page.locator('#look-photo [data-template-key]');
      await expectUnchangedGraphicPixels(template, topId, false);
      await template.locator('canvas').screenshot({ path: '.local\\garment-onboarding\\garuda-graphic-tee\\preview-standalone.png' });
    }
    if (frontOnly && width === 1440) {
      await expectUnchangedGraphicPixels(page.locator('#look-photo [data-template-key]'), topId, false);
    }
    await click(page, page.locator('#look-rating button.personal-rating'));
    await page.locator('#personal-rating-dialog input[value="4"]').check();
    await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
    await click(page, page.locator('#save-look'));
    await page.reload(); await enter(page);
    await page.locator('.panel-tabs [data-panel=preview]').click();
    await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
    await page.getByRole('button', { name: 'Compare', exact: true }).click();
    const expected = teeRecipes(topId);
    const keys = await page.locator('#compare-left option').evaluateAll((options, id) =>
      options.map(option => (option as HTMLOptionElement).value)
        .filter(key => key.split('--').includes(id)), topId);
    expect(keys.sort()).toEqual(expected.sort());
    for (const bottom of ['deep-black-straight-jeans', 'deep-black-carpenter-jeans', 'sand-cargo-joggers']) {
      await page.locator('#compare-left').selectOption(`${topId}--${bottom}--untucked`);
      await expectGraphicPreview(page.locator('#compare-left-result'));
    }
    if (usesAction(topId)) {
      await page.locator('#compare-left').selectOption(`white-tee--${topId}--sand-cargo-joggers--tucked`);
      await expect(page.locator('#compare-left-copy')).toContainText('Inner tucked / outer untucked');
    }
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(topId);
    await expect(page.locator('#boards-count')).toContainText(`${expected.length} of`);
    await expect(page.locator('#board-grid canvas')).toHaveCount(0);
    for (const key of [`${topId}--deep-black-carpenter-jeans--untucked`, `white-tee--${topId}--sand-cargo-joggers--tucked`]) {
      await click(page, await boardCard(page, key));
      const layered = key.endsWith('--tucked');
      if (frontOnly) {
        const template = page.locator('#board-detail [data-template-key]');
        if (width === 1440) await expectUnchangedGraphicPixels(template, topId, layered);
        else await expect(template).toHaveAttribute('data-template-ready', 'true');
      }
      const pending = page.waitForEvent('download');
      await click(page, page.locator('#board-export'));
      const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
      const look = outfitCatalogue().flatMap(group => group.variants).find(recipe => recipe.key === key)!.outfit!;
      expect(request.selection.garmentIds).toEqual(graphicTeeGarmentIds(look));
      if (usesAction(topId)) {
        expect(request.assessment === null || request.assessment.edition === fashionAutomationRubric).toBe(true);
      } else expect(request.assessment.edition).toBe(graphicTeesEdition);
      expect(request.template.generatedImageFiles).toBe(0);
      expect(request.modelPreview.status).toBe('ready-masked-photographic-template');
      if (frontOnly) {
        const family = layered ? 'graphic-tees-skater' : 'graphic-tees-standalone';
        const base = photoTemplates[family];
        expect(request.preview).toMatchObject({ kind: 'masked-photographic-colour-preview' });
        expect(request.template).toMatchObject({ style: family, sourcePhoto: base.photo, masks: base.masks });
        expect(request.modelPreview).toMatchObject({ family, artworkSide: 'front', printPreserving: true,
          sourcePhoto: base.photo, artwork: artwork.garments[eepyGraphicTeeId] });
        const { url } = expectedOutlinedProduct(topId, page.url());
        expect(request.selection.pieces).toContainEqual(expect.objectContaining({ id: topId,
          reference: expect.objectContaining({ url }) }));
      }
      expect(request.modelPreview.graphicTeeHem).toBe('untucked');
      await click(page, page.locator('#board-close'));
    }
  });

  test(`${topId} onboarding Graphic Tees private handoff preserves exact preview and assessment metadata at ${width}`, async ({ page }) => {
    const frontOnly = topId === eepyGraphicTeeId;
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await openOptions(page); await page.locator('#export-data').click();
    const pending = page.waitForEvent('download');
    await page.locator('#download-preferences').click();
    const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8')) as ReturnType<typeof preferenceExport>;
    expect(handoff.inventory.find(garment => garment.id === topId)?.model).toBe('graphic-tee');
    const choices = handoff.outfitChoices.filter(choice =>
      choice.outfit.topId === topId || choice.outfit.shortSleeveColor === `owned-${topId}`);
    const expectedCount = teeRecipes(topId).length;
    expect(choices).toHaveLength(expectedCount);
    expect(choices.filter(choice => sweatpants.has(choice.outfit.bottomId)).map(choice => choice.key).sort())
      .toEqual([...sweatpants.keys()].map(bottomId => `${topId}--${bottomId}`).sort());
    for (const choice of choices) {
      const manual = sweatpants.get(choice.outfit.bottomId);
      if (manual) {
        const assessment = manual[choice.key].assessment;
        expect(choice, choice.key).toMatchObject({
          artworkAvailable: false, template: null, garmentIds: [topId, choice.outfit.bottomId],
          modelPreview: { status: 'sweatpants-board-only', hem: 'untucked', generatedImageFiles: 0 },
          fashionAssessment: { edition: assessment.version, points: assessment.points },
        });
        continue;
      }
      if (choice.outfit.bottomId === brownStraightJeansId) expect(choice.fashionAssessment, choice.key).toBeNull();
      else if (usesAction(topId)) {
        expect(choice.fashionAssessment === null || choice.fashionAssessment.edition === fashionAutomationRubric, choice.key).toBe(true);
      } else expect(choice.fashionAssessment?.edition, choice.key).toBe(graphicTeesEdition);
      if (frontOnly) {
        const family = choice.outfit.layered ? 'graphic-tees-skater' : 'graphic-tees-standalone';
        expect(choice, choice.key).toMatchObject({
          artworkAvailable: false,
          template: { style: family, generatedImageFiles: 0 },
          modelPreview: { status: 'ready-masked-photographic-template', family,
            artworkSide: 'front', artwork: artwork.garments[eepyGraphicTeeId] },
        });
      }
    }
    expect(handoff.imageCoverage.combinations.filter(entry => entry.garmentIds.includes(topId)))
      .toHaveLength(expectedCount);
  });
}
    test('Graphic Tees transfer supplied front ink only inside native photographic masks', async ({ page }) => {
      test.setTimeout(120000);
      await page.goto('./'); await enter(page);
      await page.getByRole('button', { name: 'Compare', exact: true }).click();
      for (const id of teeIds) for (const layered of [false, true]) {
        await page.locator('#compare-left').selectOption(layered ? `white-tee--${id}--black-cargos--tucked` : `${id}--black-cargos--untucked`);
        const template = page.locator('#compare-left-result [data-template-key]');
        await expectUnchangedGraphicPixels(template, id, layered);
        if (!layered || id === eepyGraphicTeeId || id === contract.garmentIds[0]) {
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

test('missing Eepy front print never falls back on either model base', async ({ page }) => {
  await page.route(`**/${artwork.garments[eepyGraphicTeeId][0].path}`, route => route.abort());
  await page.goto('./'); await enter(page);
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  for (const key of [`${eepyGraphicTeeId}--black-cargos--untucked`, `white-tee--${eepyGraphicTeeId}--black-cargos--tucked`]) {
    await page.locator('#compare-left').selectOption(key);
    const template = page.locator(`#compare-left-result [data-template-key="${key}"]`);
    await expect(template).toHaveAttribute('data-template-ready', 'failed');
    await expect(template.locator('canvas')).toBeHidden();
    await expect(template.getByRole('status')).toContainText('Photographic preview unavailable.');
    await expect(template.locator('img, svg')).toHaveCount(0);
  }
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
