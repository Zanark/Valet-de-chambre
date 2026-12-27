import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import hoodie from '../../src/hoodie-style.json' with { type: 'json' };
import sweatshirt from '../../src/sweatshirt-style.json' with { type: 'json' };
import { graphicTeeEntries } from '../../src/graphic-tees-data';
import { blackSwordsmanGraphicTeeId } from '../../src/black-swordsman-graphic-tee-assessments';
import { mauveJoggerEdition, mauveJoggerId } from '../../src/mauve-jogger-data';
import { boardForOutfit } from '../../src/outfit-boards';
import { photoTemplateFor } from '../../src/outfit-template';
import type { preferenceExport } from '../../src/preferences-export';
import { boardCard, bounds, choosePieces, click, enter, openOptions, openStyle } from './viewport-helpers';

const topIds = [...hoodie.garmentIds, ...sweatshirt.garmentIds, 'raimon-jersey'];
const keys = topIds.map(id => `${id}--${mauveJoggerId}`);
const graphicChoices = graphicTeeEntries.flatMap(({ garment, compositions, pendingRecommendations }) =>
  [...Object.keys(compositions), ...Object.keys(pendingRecommendations ?? {})].filter(key => key.split('--')[1] === mauveJoggerId)
    .map(key => {
      const [top, bottom, outer] = key.split('--');
      return { key, id: garment.id, boardKey: outer ? `${top}--${garment.id}--${bottom}--tucked` : `${key}--untucked`,
        family: outer ? 'graphic-tees-skater' : 'graphic-tees-standalone' };
    }));
const boardKeys = [...keys.map(key => `${key}--untucked`), ...graphicChoices.map(choice => choice.boardKey)].sort();

test('mauve-cargo-joggers onboarding preserves original previews, current exact boards, saved ratings and both exports', async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./'); await enter(page);
  const hoodies = await openStyle(page, hoodie.styleId);
  await expect(hoodies.locator(`[data-gallery-bottom="${hoodie.styleId}"] option[value="${mauveJoggerId}"]`)).toHaveCount(1);
  await choosePieces(page, 'pink-clay-sweatshirt', mauveJoggerId);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
  await expect(page.locator(`#selected-look [data-selected-piece="${mauveJoggerId}"] img`))
    .toHaveAttribute('src', /outlined\/mauve-cargo-joggers\.webp\?v=c3fef28ecca4$/);
  await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await click(page, page.locator('#look-rating button.personal-rating'));
  await page.locator('#personal-rating-dialog input[value="4"]').check();
  await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
  await click(page, page.locator('#save-look'));
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');

  await mkdir('.local/garment-onboarding/mauve-cargo-joggers/rendered', { recursive: true });
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  const options = await page.locator('#compare-left option').evaluateAll(options =>
    options.map(option => (option as HTMLOptionElement).value).filter(value => value.includes('--mauve-cargo-joggers')));
  expect(options.sort()).toEqual(boardKeys);
  for (const topId of topIds) {
    const key = `${topId}--${mauveJoggerId}`;
    await page.locator('#compare-left').selectOption(`${key}--untucked`);
    const preview = page.locator('#compare-left-result [data-template-key]');
    await expect(preview).toHaveAttribute('data-template-ready', 'true');
    const base = photoTemplateFor(boardForOutfit({ topId, bottomId: mauveJoggerId })!);
    const audit = await preview.evaluate(async (element, masks) => {
      const output = element.querySelector('canvas')!;
      const { width, height } = output;
      const result = output.getContext('2d')!.getImageData(0, 0, width, height).data;
      const decode = async (path: string) => {
        const image = new Image(); image.crossOrigin = 'anonymous';
        image.src = new URL(path, location.href).href; await image.decode();
        const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
        canvas.getContext('2d')!.drawImage(image, 0, 0);
        return canvas.getContext('2d')!.getImageData(0, 0, width, height).data;
      };
      const source = await decode(element.getAttribute('data-template-photo')!);
      const regions = await Promise.all(Object.values(masks).map(path => decode(path!)));
      const bottom = await decode(masks.bottom!);
      let changed = 0, outsideChanged = 0, bottomChanged = 0;
      for (let offset = 0; offset < result.length; offset += 4) {
        if ([0, 1, 2, 3].some(channel => result[offset + channel] !== source[offset + channel])) {
          changed++;
          if (bottom[offset] > 0) bottomChanged++;
          if (regions.every(mask => mask[offset] === 0)) outsideChanged++;
        }
      }
      return { changed, outsideChanged, bottomChanged, png: output.toDataURL('image/png').split(',')[1] };
    }, base.masks);
    expect(audit.changed).toBeGreaterThan(3000);
    expect(audit.bottomChanged).toBeGreaterThan(3000);
    expect(audit.outsideChanged).toBe(0);
    await writeFile(`.local/garment-onboarding/mauve-cargo-joggers/rendered/${topId}.png`, Buffer.from(audit.png, 'base64'));
  }

  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption(mauveJoggerId);
  const found: string[] = [];
  const pages = await page.locator('#boards-page option').evaluateAll(options =>
    options.map(option => (option as HTMLOptionElement).value));
  for (const value of pages) {
    await page.locator('#boards-page').selectOption(value);
    found.push(...await page.locator('#board-grid [data-open-board]').evaluateAll(cards =>
      cards.map(card => card.getAttribute('data-open-board')!)));
    await expect(page.locator('#board-grid canvas,#board-grid [data-template-key],#board-grid .outfit-editorial-frame')).toHaveCount(0);
  }
  expect(found.sort()).toEqual(boardKeys);
  await click(page, await boardCard(page, `${keys[0]}--untucked`));
  await expect(page.locator('#board-detail [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  const pendingRequest = page.waitForEvent('download');
  await click(page, page.locator('#board-export'));
  const request = JSON.parse(await readFile((await (await pendingRequest).path())!, 'utf8'));
  expect(request.selection).toMatchObject({ garmentIds: [topIds[0], mauveJoggerId],
    requestedHem: 'untucked', layerOrder: [topIds[0]] });
  expect(request.assessment.edition).toBe(mauveJoggerEdition);
  expect(request.selection.pieces[1].reference.url).toMatch(/outlined\/mauve-cargo-joggers\.webp\?v=c3fef28ecca4$/);
  await click(page, page.locator('#board-close'));
  await openOptions(page); await page.locator('#export-data').click();
  const pendingPreferences = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const handoff = JSON.parse(await readFile((await (await pendingPreferences).path())!, 'utf8')) as ReturnType<typeof preferenceExport>;
  const choices = handoff.outfitChoices.filter(choice => choice.outfit.bottomId === mauveJoggerId);
  const byKey = new Map(choices.map(choice => [choice.key, choice]));
  expect(choices.map(choice => choice.key).sort())
    .toEqual([...keys, ...graphicChoices.map(choice => choice.key)].sort());
  for (const key of keys) {
    expect(byKey.get(key)).toMatchObject({ artworkAvailable: false,
      fashionAssessment: { edition: mauveJoggerEdition }, template: { hem: 'untucked' } });
  }
  for (const { key, id, family } of graphicChoices) {
    if (id === blackSwordsmanGraphicTeeId) {
      expect(byKey.get(key)).toMatchObject({ artworkAvailable: false, template: null,
        modelPreview: { templateRoute: family, artwork: [] } });
      continue;
    }
    expect(byKey.get(key)).toMatchObject({
      artworkAvailable: false, template: { style: family }, modelPreview: { status: 'ready-masked-photographic-template', family },
    });
  }
  expect(byKey.get(`pink-clay-sweatshirt--${mauveJoggerId}`)?.personalRating).toBe(4);
  expect(handoff.preferences.saved).toContainEqual({ topId: 'pink-clay-sweatshirt', bottomId: mauveJoggerId,
    id: `pink-clay-sweatshirt--${mauveJoggerId}` });
  await page.keyboard.press('Escape');
  await bounds(page);
});

test('mauve-cargo-joggers onboarding phone keeps failed product images visible and rejects unsupported shirt styling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/editorial/garments/outlined/mauve-cargo-joggers.webp*', route => route.abort());
  await page.goto('./'); await enter(page);
  await page.locator('.panel-tabs [data-panel=wardrobe]').click();
  await page.locator('#search').fill('mauve');
  const card = page.locator(`#garments [data-garment="${mauveJoggerId}"]`);
  await expect(card).toContainText('Dusty mauve cargo joggers');
  await expect(card.locator('.image-failure')).toBeVisible();
  await expect(card.locator('svg,.garment-info > :not(strong)')).toHaveCount(0);
  await choosePieces(page, 'white-tee', mauveJoggerId);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#combination-empty-message')).toContainText('Other tops are outside the supported styles: no template or assessment is invented.');
  await expect(page.locator('#selection-board canvas,#look-rating [data-fashion-score]')).toHaveCount(0);
  await expect(page.locator('#save-look')).toBeHidden();
  await bounds(page);
});
