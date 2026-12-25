import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import cosplay from '../../src/cosplay-style.json' with { type: 'json' };
import templates from '../../src/outfit-photo-templates.json' with { type: 'json' };
import { bounds, click, enter, openOptions, openStyle, select } from './viewport-helpers';

const config = cosplay.looks.find(look => look.id === 'spider-man')!;
const bases: Record<string, { masks: { top?: string; bottom?: string } }> = templates;

test('spider-man-half-sleeve onboarding preserves all 24 masked hem previews, exact cargo identities, ratings and both exports', async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  const family = await openStyle(page, 'cosplay');
  const inner = family.locator('[data-gallery-top=cosplay]');
  const bottom = family.locator('[data-gallery-bottom=cosplay]');
  const galleryHem = family.locator('details[data-style-options] [data-gallery-hem]');
  const card = family.locator('[data-use-style=cosplay]');
  await family.locator('[data-gallery-outer=cosplay]').selectOption(config.outerId);
  await expect(galleryHem).toHaveValue('untucked');
  expect((await inner.locator('option').evaluateAll(options =>
    options.map(option => (option as HTMLOptionElement).value))).sort()).toEqual([...config.innerIds].sort());
  expect((await bottom.locator('option').evaluateAll(options =>
    options.map(option => (option as HTMLOptionElement).value))).sort()).toEqual([...config.bottomIds].sort());
  await mkdir('.local/garment-onboarding/spider-man-half-sleeve/rendered', { recursive: true });
  for (const hem of ['untucked', 'tucked']) {
    for (const topId of config.innerIds) for (const bottomId of config.bottomIds) {
      await page.locator('.panel-tabs [data-panel=combinations]').click();
      await openStyle(page, 'cosplay');
      await inner.selectOption(topId);
      await bottom.selectOption(bottomId);
      await select(page, galleryHem, hem);
      const key = `${topId}--${bottomId}--outer-${config.outerId}${hem === 'tucked' ? '--tucked' : ''}`;
      await expect(card).toHaveAttribute('data-outfit-key', key);
      await click(page, card);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#combine-cosplay-hem')).toHaveValue(hem);
      await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(3);
      await expect(page.locator(`#selected-look [data-selected-piece="${bottomId}"]`)).toHaveCount(1);
      await expect(page.locator(`#selected-look [data-selected-piece="${config.outerId}"] img`)).toHaveAttribute('src', /outlined\/spider-man-half-sleeve\.webp\?v=/);
      const preview = page.locator('#look-photo [data-template-key]');
      await expect(preview).toHaveAttribute('data-template-family', `cosplay-spider-man-${hem}`);
      await expect(preview).toHaveAttribute('data-template-ready', 'true');
      if (topId === config.defaultInnerId && bottomId === config.defaultBottomId) {
        const audit = await preview.evaluate(async (element, maskPaths) => {
          const output = element.querySelector('canvas')!;
          const result = output.getContext('2d')!.getImageData(0, 0, 600, 800).data;
          const decode = async (path: string) => {
            const image = new Image(); image.src = new URL(path, location.href).href; await image.decode();
            const canvas = document.createElement('canvas'); canvas.width = 600; canvas.height = 800;
            canvas.getContext('2d')!.drawImage(image, 0, 0);
            return canvas.getContext('2d')!.getImageData(0, 0, 600, 800).data;
          };
          const source = await decode(element.getAttribute('data-template-photo')!);
          const masks = await Promise.all(maskPaths.map(decode));
          let changed = 0, outsideChanged = 0;
          for (let offset = 0; offset < result.length; offset += 4) {
            if ([0, 1, 2, 3].some(channel => result[offset + channel] !== source[offset + channel])) {
              changed++; if (!masks.some(mask => mask[offset])) outsideChanged++;
            }
          }
          return { changed, outsideChanged, png: output.toDataURL('image/png').split(',')[1] };
        }, Object.values(bases[`cosplay-spider-man-${hem}`].masks));
        expect(audit.changed).toBeGreaterThan(3000);
        expect(audit.outsideChanged).toBe(0);
        await writeFile(`.local/garment-onboarding/spider-man-half-sleeve/rendered/${hem}.png`, Buffer.from(audit.png, 'base64'));
      }
    }
  }
  await page.locator('#combine-cosplay-hem').selectOption('untucked');
  await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-family', 'cosplay-spider-man-untucked');
  await page.locator('#combine-cosplay-hem').selectOption('tucked');
  await click(page, page.locator('#look-rating button.personal-rating'));
  await page.locator('#personal-rating-dialog input[value="4"]').check();
  await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
  await click(page, page.locator('#save-look'));
  await page.reload(); await enter(page);
  await page.locator('.panel-tabs [data-panel=preview]').click();
  await expect(page.locator('#combine-cosplay-hem')).toHaveValue('tucked');
  await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  const boardKey = `charcoal-ribbed--${config.outerId}--brown-cargo-joggers--tucked`;
  await page.locator('#compare-left').selectOption(`charcoal-ribbed--${config.outerId}--brown-cargo-joggers--untucked`);
  await page.locator('#compare-left-hem').selectOption(boardKey);
  await expect(page.locator('#compare-left-result [data-template-key]')).toHaveAttribute('data-template-ready', 'true');
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption(config.outerId);
  await expect(page.locator('#boards-count')).toContainText('12 of ');
  await expect(page.locator('#board-grid canvas')).toHaveCount(0);
  const board = page.locator(`[data-open-board="charcoal-ribbed--${config.outerId}--brown-cargo-joggers--untucked"]`);
  const pages = await page.locator('#boards-page option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value));
  for (const value of pages) {
    await page.locator('#boards-page').selectOption(value);
    if (await board.count()) break;
  }
  await click(page, board);
  await page.locator('#board-variant').selectOption(boardKey);
  const pendingRequest = page.waitForEvent('download');
  await click(page, page.locator('#board-export'));
  const request = JSON.parse(await readFile((await (await pendingRequest).path())!, 'utf8'));
  expect(request.selection).toMatchObject({ garmentIds: ['charcoal-ribbed', config.outerId, 'brown-cargo-joggers'], requestedHem: 'tucked', layerOrder: ['charcoal-ribbed', config.outerId] });
  expect(request.template).toMatchObject({ kind: 'masked-photographic-colour-preview', fixedPhotograph: false, style: 'cosplay-spider-man-tucked' });
  expect(request.assessment.edition).toBe('valet-fashion-v34-spider-man');
  await click(page, page.locator('#board-close'));
  await openOptions(page); await page.locator('#export-data').click();
  const pending = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
  expect(handoff.outfitChoices.filter((look: { outfit: { outerId?: string } }) => look.outfit.outerId === config.outerId)).toHaveLength(24);
  expect(handoff.preferences.saved).toContainEqual(expect.objectContaining({ outerId: config.outerId, tuck: 'tucked' }));
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });
  await bounds(page);
});
