import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import templates from '../../src/outfit-photo-templates.json' with { type: 'json' };
import { boardCard, click, enter, openOptions, openStyle, select } from './viewport-helpers';

const base = templates['cosplay-spider-man-untucked'];

test('webshooter revision preserves props outside masks and routes both exports to the shared untucked base', async ({ page }) => {
  test.setTimeout(90000);
  expect(createHash('sha256').update(await readFile(`public/${base.photo}`)).digest('hex')).toBe(base.sha256);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  for (const [inner, bottom] of [['black-henley', 'black-cargo-joggers'], ['red-tee', 'brown-cargo-joggers']]) {
    await page.locator('.panel-tabs [data-panel=combinations]').click();
    const family = await openStyle(page, 'cosplay');
    await family.locator('[data-gallery-outer=cosplay]').selectOption('spider-man-half-sleeve');
    await family.locator('[data-gallery-top=cosplay]').selectOption(inner);
    await family.locator('[data-gallery-bottom=cosplay]').selectOption(bottom);
    await select(page, family.locator('details[data-style-options] [data-gallery-hem]'), 'untucked');
    await click(page, family.locator('[data-use-style=cosplay]'));
    await page.locator('.panel-tabs [data-panel=preview]').click();
    const preview = page.locator('#look-photo [data-template-key]');
    await expect(preview).toHaveAttribute('data-template-photo', base.photo);
    await expect(preview).toHaveAttribute('data-template-ready', 'true');
    await expect(preview.locator('canvas')).toHaveAttribute('aria-description', /presentation props, not inventory/);
    const audit = await preview.evaluate(async (element, paths) => {
      const output = element.querySelector('canvas')!;
      const result = output.getContext('2d')!.getImageData(0, 0, 600, 800).data;
      const decode = async (path: string) => {
        const image = new Image(); image.src = new URL(path, location.href).href; await image.decode();
        const canvas = document.createElement('canvas'); canvas.width = 600; canvas.height = 800;
        canvas.getContext('2d')!.drawImage(image, 0, 0);
        return canvas.getContext('2d')!.getImageData(0, 0, 600, 800).data;
      };
      const source = await decode(element.getAttribute('data-template-photo')!);
      const masks = await Promise.all(paths.map(decode));
      let changed = 0, outsideChanged = 0, protectedMaskPixels = 0;
      for (let offset = 0; offset < result.length; offset += 4) {
        const x = (offset / 4) % 600, y = Math.floor(offset / 2400);
        const protectedArea = (y >= 575 && x <= 205)
          || (x >= 431 && x <= 490 && y >= 485 && y <= 543)
          || (x >= 65 && x <= 211 && y >= 353 && y <= 480);
        if (protectedArea && masks.some(mask => mask[offset])) protectedMaskPixels++;
        if ([0, 1, 2, 3].some(channel => result[offset + channel] !== source[offset + channel])) {
          changed++; if (!masks.some(mask => mask[offset])) outsideChanged++;
        }
      }
      return { changed, outsideChanged, protectedMaskPixels, png: output.toDataURL('image/png').split(',')[1] };
    }, Object.values(base.masks));
    expect(audit.changed).toBeGreaterThan(3000);
    expect(audit.outsideChanged).toBe(0);
    expect(audit.protectedMaskPixels).toBe(0);
    await test.info().attach(`${inner}-${bottom}-pixel-audit`, {
      body: JSON.stringify({ changed: audit.changed, outsideChanged: audit.outsideChanged, protectedMaskPixels: audit.protectedMaskPixels }),
      contentType: 'application/json',
    });
    await writeFile(test.info().outputPath(`browser-${inner}-${bottom}.png`), Buffer.from(audit.png, 'base64'));
  }
  await page.locator('#combine-cosplay-hem').selectOption('tucked');
  await expect(page.locator('#look-photo [data-template-key]')).toHaveAttribute('data-template-photo', templates['cosplay-spider-man-tucked'].photo);
  await page.locator('#combine-cosplay-hem').selectOption('untucked');
  await page.getByRole('button', { name: 'All outfits', exact: true }).click();
  await page.locator('#board-garment').selectOption('spider-man-half-sleeve');
  await click(page, await boardCard(page, 'black-henley--spider-man-half-sleeve--black-cargo-joggers--untucked'));
  const pendingRequest = page.waitForEvent('download');
  await click(page, page.locator('#board-export'));
  const request = JSON.parse(await readFile((await (await pendingRequest).path())!, 'utf8'));
  expect(request.template).toMatchObject({
    sourcePhoto: base.photo, sourceSHA256: base.sha256, masks: base.masks,
    hem: 'untucked', approximate: true, generatedImageFiles: 0,
  });
  expect(request.template.limits).toContain('presentation props, not inventory');
  await writeFile(test.info().outputPath('board-export-template.json'), JSON.stringify(request.template, null, 2));
  await click(page, page.locator('#board-close'));
  await openOptions(page); await page.locator('#export-data').click();
  const pendingPreferences = page.waitForEvent('download');
  await page.locator('#download-preferences').click();
  const preferences = JSON.parse(await readFile((await (await pendingPreferences).path())!, 'utf8'));
  const aliases = preferences.outfitChoices.filter((look: { template?: { style?: string } }) =>
    look.template?.style === 'cosplay-spider-man-untucked');
  expect(aliases).toHaveLength(12);
  for (const alias of aliases) {
    expect(alias.template).toMatchObject({ sourcePhoto: base.photo, sourceSHA256: base.sha256, masks: base.masks, hem: 'untucked' });
    expect(alias.personalRating).toBeNull();
  }
  await writeFile(test.info().outputPath('preferences-export-aliases.json'), JSON.stringify(aliases.map((look: { key: string; template: unknown }) =>
    ({ key: look.key, template: look.template })), null, 2));
});
