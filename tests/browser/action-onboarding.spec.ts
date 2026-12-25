import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { onboardedEntries } from '../../src/onboarded-garments.generated';
import { outfitCatalogue } from '../../src/outfit-catalogue';
import { getGarment, mandarinBottoms, outfitKey } from '../../src/wardrobe';
import { click, enter, openOptions, openStyle } from './viewport-helpers';
import cosplay from '../../src/cosplay-style.json' with { type: 'json' };
import { standaloneCosplayLooks } from '../../src/standalone-cosplay';
import shacketCrop from '../../src/shacket-photo-crop.json' with { type: 'json' };
import { konohaLeafId } from '../../src/konoha-leaf-data';
import { editorialPath } from '../../src/editorial-assets';
import { garmentImageName } from '../../src/garment-art';
import { darkBrownHoodieId } from '../../src/dark-brown-hoodie-data';
import { mauveJoggerId } from '../../src/mauve-jogger-data';
import { photoTemplateFor } from '../../src/outfit-template';
import { expectPhotographicMasks } from './photographic-mask-helpers';
import onboardingRegistry from '../../onboarding/registry.json' with { type: 'json' };

const requested = new Set((process.env.VALET_ONBOARDING_IDS ?? '').split(',').filter(Boolean));
const actionFixtureIds = new Set(onboardingRegistry.entries.map(entry => entry.garment.id));
const namedCosplayIds = new Set([...cosplay.looks.map(look => look.outerId), cosplay.greenJoggersId, ...standaloneCosplayLooks.map(look => look.garmentId)]);
// Manual colour derivatives, sweatshirts, named cosplay, Konoha Leaf and pleated-only requests have no Actions fixtures.
for (const entry of onboardedEntries.filter(entry => requested.has(entry.garment.id) && actionFixtureIds.has(entry.garment.id)
  && entry.garment.id !== darkBrownHoodieId && entry.garment.id !== mauveJoggerId && entry.garment.id !== konohaLeafId
  && entry.garment.id !== 'blue-ivory-checked-shacket' && !namedCosplayIds.has(entry.garment.id)
  && entry.garment.model !== 'pleated-jogger' && entry.garment.model !== 'sweatshirt')) {
  const groups = outfitCatalogue().filter(group => group.variants.some(variant => variant.garmentIds.includes(entry.garment.id)));
  const variants = groups.flatMap(group => group.variants.filter(variant => variant.supportedByApp));
  const cases = [
    ...Array.from({ length: entry.garment.category === 'bottom' && entry.garment.texture === 'denim' ? Math.ceil(variants.length / 36) : 1 },
      (_, part) => ({ width: 1440, part })),
    { width: 390, part: 0 },
  ];
  for (const { width, part } of cases) {
  const id = entry.garment.id;
  const shacket = entry.garment.category === 'outerwear' && entry.garment.model === 'shacket';
  const oliveCheck = id === 'olive-black-checked-shacket';
  const carpenter = entry.garment.model === 'carpenter-jeans';
  const mandarin = entry.garment.model === 'mandarin-shirt';
  const coloredShirt = entry.garment.model === 'collared-popover-shirt';
  const cargoDenim = entry.garment.category === 'bottom' && entry.garment.texture === 'denim' && !carpenter;
  const hoodieFever = entry.garment.model === 'hoodie' || entry.garment.model === 'cargo-jogger';
  test(`${id} onboarding reproduces every reviewed template and exports its exact owned pieces at ${width}px part ${part + 1}`, async ({ page }, testInfo) => {
    test.setTimeout(180000);
    const runtimeErrors: string[] = [];
    page.on('pageerror', error => runtimeErrors.push(error.stack ?? error.message));
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1100 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await expect(page.locator(`#garments [data-garment="${id}"] img`)).toHaveAttribute('src', new RegExp(`${editorialPath(garmentImageName(id)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\?v=`));
    if (shacket) {
      await click(page, page.locator('[data-category="top"]'));
      await click(page, page.locator('[data-collection-type="shackets"]'));
      await expect(page.locator(`#garments [data-garment="${id}"]`)).toBeVisible();
    } else if (mandarin || coloredShirt) {
      await click(page, page.locator('[data-category="top"]'));
      await click(page, page.locator(`[data-collection-type="${coloredShirt ? 'colored-shirts' : 'mandarin-collar'}"]`));
      await expect(page.locator(`#garments [data-garment="${id}"]`)).toBeVisible();
    } else if (carpenter || cargoDenim) {
      await click(page, page.locator('[data-category="bottom"]'));
      await click(page, page.locator(`[data-collection-type="${carpenter ? 'carpenter-jeans' : 'cargo-jeans'}"]`));
      await expect(page.locator(`#garments [data-garment="${id}"]`)).toBeVisible();
    } else if (hoodieFever) {
      await click(page, page.locator(`[data-category="${entry.garment.model === 'hoodie' ? 'top' : 'bottom'}"]`));
      await click(page, page.locator(`[data-collection-type="${entry.garment.model === 'hoodie' ? 'hoodies' : 'cargo-joggers'}"]`));
      await expect(page.locator(`#garments [data-garment="${id}"]`)).toBeVisible();
    }
    await page.getByRole('button', { name: 'All outfits', exact: true }).click();
    await page.locator('#board-garment').selectOption(id);
    const actualKeys = new Set(variants.flatMap(variant => variant.privateOutfitKeys));
    expect([...actualKeys].sort()).toEqual(Object.keys(entry.compositions)
      .filter(key => !oliveCheck || key !== `${id}--black-cargos`).sort());
    if (oliveCheck) expect(variants).toHaveLength(9);
    if (coloredShirt) {
      expect(groups).toHaveLength(9);
      expect(variants).toHaveLength(18);
      expect(new Set(variants.map(variant => variant.hem))).toEqual(new Set(['tucked', 'untucked']));
      expect(variants.every(variant => !variant.garmentIds.some(piece => piece.includes('jogger')))).toBe(true);
      await page.locator('#board-mode').selectOption('colored-shirts');
    }
    if (mandarin) {
      expect(variants.map(variant => variant.outfit!.bottomId).sort()).toEqual(mandarinBottoms().map(bottom => bottom.id).sort());
      for (const variant of variants) {
        expect(variant.hem).toBe('untucked');
        expect(variant.outfit?.topId).toBe(id);
        expect(variant.outfit?.outerId).toBeUndefined();
        expect(variant.outfit?.layered).toBeUndefined();
        expect(variant.outfit?.shortSleeveColor).toBeUndefined();
        expect(variant.outfit?.tuck).not.toBe('tucked');
        expect(variant.garmentIds).toEqual([id, variant.outfit!.bottomId]);
        expect(variant.privateOutfitKeys).toEqual([`${id}--${variant.outfit!.bottomId}`]);
      }
    }
    if (shacket) for (const variant of variants) {
      expect(variant.outfit?.outerId).toBe(id);
      expect(variant.outfit?.topId).not.toBe(id);
      expect(variant.garmentIds).toEqual([variant.outfit!.topId, id, variant.outfit!.bottomId]);
      expect(variant.hem).toBeNull();
      expect(variant.privateOutfitKeys).toEqual([`${variant.outfit!.topId}--${variant.outfit!.bottomId}--outer-${id}`]);
    }
    if (hoodieFever) for (const variant of variants) {
      expect(variant.hem).toBe('untucked');
      expect(variant.outfit?.outerId).toBeUndefined();
      expect(variant.privateOutfitKeys).toEqual([`${variant.garmentIds[0]}--${variant.garmentIds[1]}`]);
      expect(variant.garmentIds[0]).toMatch(/-oversized-hoodie$/);
      expect(variant.garmentIds[1]).toMatch(/-cargo-joggers$/);
    }
    const selected = width === 1440 ? (cargoDenim || carpenter ? variants.slice(part * 36, (part + 1) * 36) : variants) : carpenter ? variants.filter(variant =>
      variant.garmentIds[0] === 'white-half-sleeve' || variant.garmentIds[0] === 'grey-oversized-sweatshirt'
      || variant.garmentIds[0] === 'white-tee' && variant.garmentIds[1] === 'deep-black-oversized-tee') : cargoDenim ? variants.filter(variant =>
      variant.garmentIds[0] === 'white-tee' || variant.garmentIds[0] === 'white-henley') : hoodieFever ? variants.slice(0, 1) : variants.filter(variant => variant.garmentIds.at(-1) === 'black-cargos'
      && (variant.hem !== null || variant.garmentIds[0] === id || variant.garmentIds[0] === 'white-tee' || variant.garmentIds[0] === 'black-henley'));
    expect(selected.length).toBeGreaterThan(0);
    for (const variant of selected) {
      const groupIndex = groups.findIndex(group => group.variants.some(candidate => candidate.key === variant.key));
      const group = groups[groupIndex];
      await page.locator('#boards-page').selectOption(String(Math.floor(groupIndex / 12)));
      await click(page, page.locator(`[data-open-board="${group.variants[0].key}"]`));
      if (group.variants.length > 1) await page.locator('#board-variant').selectOption(variant.key);
      const template = page.locator('#board-detail [data-template-key]');
      await expect(template).toHaveAttribute('data-template-key', variant.key);
      await expect(template).toHaveAttribute('data-template-ready', 'true');
      if (oliveCheck) {
        await expectPhotographicMasks(template, photoTemplateFor(variant));
      } else {
      const expected = await readFile(join('.local', 'prepared', id, 'previews', `${variant.key}.png`));
      const difference = await template.locator('canvas').evaluate(async (canvas: HTMLCanvasElement, encoded) => {
        const reference = new Image(); reference.src = `data:image/png;base64,${encoded}`; await reference.decode();
        const comparison = document.createElement('canvas'); comparison.width = 600; comparison.height = 800;
        const context = comparison.getContext('2d')!; context.drawImage(reference, 0, 0);
        const wanted = context.getImageData(0, 0, 600, 800).data;
        const actual = canvas.getContext('2d')!.getImageData(0, 0, 600, 800).data;
        let error = 0, changedAlpha = 0, largeErrors = 0;
        for (let offset = 0; offset < actual.length; offset++) {
          if (offset % 4 === 3) { if (actual[offset] !== wanted[offset]) changedAlpha++; }
          else {
            const delta = Math.abs(actual[offset] - wanted[offset]); error += delta;
            if (delta > 4) largeErrors++;
          }
        }
        return { mean: error / (600 * 800 * 3), changedAlpha, largeErrors };
      }, expected.toString('base64'));
      expect(difference.changedAlpha).toBe(0);
      expect(difference.mean, variant.key).toBeLessThan(.25);
      expect(difference.largeErrors, variant.key).toBe(0);
      }
      if (entry.garment.texture === 'grouped-stripes') {
        const preserved = await template.locator('canvas').evaluate(async (canvas: HTMLCanvasElement, photo) => {
          const image = new Image(); image.crossOrigin = 'anonymous'; image.src = new URL(photo, location.href).href;
          await image.decode();
          const base = document.createElement('canvas'); base.width = 600; base.height = 800;
          const context = base.getContext('2d')!; context.drawImage(image, 0, 0);
          const expected = context.getImageData(0, 0, 600, 800).data;
          const actual = canvas.getContext('2d')!.getImageData(0, 0, 600, 800).data;
          let changed = 0;
          // A native upper-torso rectangle contains both navy ground and stripe
          // groups; plain recolouring must not flatten or recolour either.
          for (let y = 175; y < 320; y++) for (let x = 250; x < 355; x++) {
            const offset = (y * 600 + x) * 4;
            if ([0, 1, 2, 3].some(channel => actual[offset + channel] !== expected[offset + channel])) changed++;
          }
          return changed;
        }, (await template.getAttribute('data-template-photo'))!);
        expect(preserved, `${variant.key}: native grouped stripe fabric must survive unchanged`).toBe(0);
      }
      await expect(template.locator('canvas')).toHaveAccessibleName(/Reused fictional model, approximate colours and base fabric/);
      await expect(template.locator('.template-label')).toHaveCount(0);
      if (shacket || variant.hem !== null || variant.garmentIds[0] === 'black-henley') {
        await template.screenshot({ path: testInfo.outputPath(`${variant.key}.png`) });
      }
      const pending = page.waitForEvent('download');
      await click(page, page.locator('#board-export'));
      const request = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
      expect(request.selection.garmentIds).toEqual(variant.garmentIds);
      if (mandarin) {
        expect(request.selection.matchedOutfitKey).toBe(`${id}--${variant.outfit!.bottomId}`);
        expect(request.selection.requestedHem).toBe('untucked');
        expect(request.selection.layerOrder).toEqual([id]);
        expect(request.selection.outerId).toBeUndefined();
        if (entry.garment.texture === 'grouped-stripes') expect(request.template).toMatchObject({
          preserveTopPattern: true, style: 'mandarin-grouped-stripe-button-through',
          garmentIds: variant.garmentIds, hem: 'untucked', generatedImageFiles: 0,
        });
        if (entry.garment.texture === 'basketweave') expect(request.template).toMatchObject({
          retainTopPhotograph: true, style: 'mandarin-basketweave-button-through',
          garmentIds: variant.garmentIds, hem: 'untucked', generatedImageFiles: 0,
        });
      }
      if (shacket) {
          expect(request.selection.outerId).toBe(id);
          expect(request.selection.requestedOutfitKey).toBe(outfitKey(variant.outfit!));
          expect(request.selection.layerOrder).toEqual([variant.outfit!.topId, id]);
      }
      expect(request.imageGeneration).toMatchObject({ eligible: false, personalRating: null, automaticGeneration: false });
      expect(request.selection.pieces.find((piece: { id: string }) => piece.id === id).reference.repositoryPath)
        .toBe(`public/${editorialPath(garmentImageName(id))}`);
      expect(entry.compositions[outfitKey(variant.outfit!)]).toBeDefined();
      await click(page, page.locator('#board-close'));
    }
    await page.getByRole('button', { name: 'Styles', exact: true }).click();
    if (oliveCheck) {
      const family = await openStyle(page, 'autumn-shacket');
      const top = family.locator('select[data-gallery-top="autumn-shacket"]');
      const bottom = family.locator('select[data-gallery-bottom="autumn-shacket"]');
      const outer = family.locator('select[data-gallery-outer="autumn-shacket"]');
      const card = family.locator('button.style-card[data-use-style="autumn-shacket"]');
      await outer.selectOption(id);
      await expect(outer).toHaveValue(id);
      await expect(family.locator('[data-style-family], label:not([hidden]) > [data-gallery-hem]')).toHaveCount(0);
      await expect(top.locator(`option[value="${id}"]`)).toHaveCount(0);
      await expect(bottom.locator('option')).toHaveCount(1);
      await expect(bottom).toHaveValue('black-cargos');
      await top.selectOption('white-tee');
      await expect(card).toHaveAttribute('data-outfit-key', `white-tee--black-cargos--outer-${id}`);
      await click(page, card);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', id);
      await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(3);
      expect(runtimeErrors).toEqual([]);
      expect(await page.evaluate(() => JSON.parse(localStorage.getItem('valet-wardrobe-v1')!).outfit))
        .toEqual({ topId: 'white-tee', bottomId: 'black-cargos', outerId: id });
      await page.reload(); await enter(page);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', id);
    } else if (shacket) {
      const family = await openStyle(page, 'autumn-shacket');
      await expect(family.locator('summary img')).toHaveAttribute('src', new RegExp(`${shacketCrop.assets['styles/shacket-autumn-coffee'].path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\?v=`));
      const inners = family.locator('select[data-gallery-top="autumn-shacket"]');
      const bottom = family.locator('select[data-gallery-bottom="autumn-shacket"]');
      const outer = family.locator('select[data-gallery-outer="autumn-shacket"]');
      const card = family.locator('button.style-card[data-use-style="autumn-shacket"]');
      await inners.selectOption('white-tee');
      await bottom.selectOption('black-cargos');
      await outer.selectOption(id);
      await expect(family.locator('[data-style-family], label:not([hidden]) > :is([data-gallery-hem],[data-gallery-sleeves])')).toHaveCount(0);
      await expect(inners).toHaveValue('white-tee');
      await expect(bottom).toHaveValue('black-cargos');
      await expect(inners.locator(`option[value="${id}"]`)).toHaveCount(0);
      await expect(card).toHaveAttribute('data-outfit-key', `white-tee--black-cargos--outer-${id}`);
      await click(page, card);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', id);
      await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(3);
      await page.reload(); await enter(page);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', id);
    } else if (mandarin || coloredShirt) {
      const style = coloredShirt ? 'colored-shirts' : 'mandarin-collar';
      const family = await openStyle(page, style);
      const shirts = family.locator(`select[data-gallery-top="${style}"]`);
      const bottom = family.locator(`select[data-gallery-bottom="${style}"]`);
      if (await shirts.locator('option').count() === 1) {
        await expect(shirts).toBeDisabled();
        await expect(shirts).toHaveValue(id);
      } else {
        await shirts.selectOption(id);
      }
      await bottom.selectOption('black-cargos');
      await expect(family.locator('label:not([hidden]) > :is([data-gallery-outer],[data-gallery-sleeves])')).toHaveCount(0);
      if (coloredShirt) {
        const options = family.locator('details[data-style-options]');
        const hem = options.locator(`select[data-gallery-hem="${style}"]`);
        await expect(hem.locator('option')).toHaveCount(2);
        if (!await options.evaluate((details: HTMLDetailsElement) => details.open)) await options.locator('summary').click();
        await hem.selectOption('tucked');
      } else await expect(family.locator('label:not([hidden]) > [data-gallery-hem]')).toHaveCount(0);
      const bottomIds = await bottom.locator('option').evaluateAll(options => options.map(option => (option as HTMLOptionElement).value));
      if (coloredShirt) expect(bottomIds.some(bottomId => getGarment(bottomId).model === 'pleated-jogger')).toBe(false);
      expect(bottomIds.some(bottomId => getGarment(bottomId).model === 'cargo-jogger')).toBe(false);
      const button = family.locator(`button.style-card[data-use-style="${style}"]`);
      const key = `${id}--black-cargos`;
      await expect(button).toHaveAttribute('data-outfit-key', key);
      await click(page, button);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', '');
      await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
      await expect(page.locator(`#selected-look [data-selected-piece="${id}"]`)).toHaveCount(1);
      await expect(page.locator('#selected-look [data-selected-piece="black-cargos"]')).toHaveCount(1);
      const rating = page.locator('#look-rating button.personal-rating');
      await expect(rating).toHaveAttribute('data-personal-rating', key);
      await click(page, rating);
      await page.locator('#personal-rating-dialog input[value="4"]').check();
      await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
      await expect(rating).toContainText('4/5');
      await click(page, page.locator('#save-look'));
      await page.reload(); await enter(page);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#look-rating button.personal-rating')).toHaveAttribute('data-personal-rating', key);
      await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
      await expect(page.locator(`#selected-look [data-selected-piece="${id}"]`)).toHaveCount(1);
      await expect(page.locator('#selected-look [data-selected-piece="black-cargos"]')).toHaveCount(1);
      await openOptions(page); await page.locator('#export-data').click();
      const pending = page.waitForEvent('download');
      await page.locator('#download-preferences').click();
      const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
      expect(handoff.preferences.outfit).toEqual({ topId: id, bottomId: 'black-cargos' });
      expect(handoff.preferences.saved.some((look: { id: string }) => look.id === key)).toBe(true);
      expect(handoff.privateTools.ratings[key]).toBe(4);
      expect(handoff.outfitChoices.find((look: { key: string }) => look.key === key).fashionAssessment.edition)
        .toBe(entry.compositions[key].assessment.version);
      if (entry.garment.texture === 'grouped-stripes') {
        expect(handoff.outfitChoices.find((look: { key: string }) => look.key === key).template)
          .toMatchObject({ preserveTopPattern: true, style: 'mandarin-grouped-stripe-button-through' });
      }
    } else if (carpenter) {
      const family = await openStyle(page, 'carpenter-jeans');
      await family.locator('select[data-gallery-top="carpenter-jeans"]').selectOption('deep-black-oversized-tee');
      await family.locator('select[data-gallery-bottom="carpenter-jeans"]').selectOption(id);
      const options = family.locator('details[data-style-options]');
      if (!await options.evaluate((details: HTMLDetailsElement) => details.open)) await options.locator('summary').click();
      await options.locator('select[data-gallery-hem="carpenter-jeans"]').selectOption('untucked');
      const button = family.locator('button.style-card[data-use-style="carpenter-jeans"]');
      const key = `deep-black-oversized-tee--${id}`;
      await expect(button).toHaveAttribute('data-outfit-key', key);
      await click(page, button);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator(`#selected-look [data-selected-piece="${id}"]`)).toHaveCount(1);
      if (part === 0) {
        await click(page, page.locator('#look-rating button.personal-rating'));
        await page.locator('#personal-rating-dialog input[value="4"]').check();
        await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
        await click(page, page.locator('#save-look'));
        await page.reload(); await enter(page);
        await page.locator('.panel-tabs [data-panel=preview]').click();
        await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
        await openOptions(page); await page.locator('#export-data').click();
        const pending = page.waitForEvent('download');
        await page.locator('#download-preferences').click();
        const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
        expect(handoff.preferences.outfit).toEqual({ topId: 'deep-black-oversized-tee', bottomId: id });
        expect(handoff.preferences.saved.some((look: { id: string }) => look.id === key)).toBe(true);
        expect(handoff.privateTools.ratings[key]).toBe(4);
        expect(handoff.outfitChoices.find((look: { key: string }) => look.key === key).fashionAssessment.edition)
          .toBe('valet-fashion-v39-blue-grey-carpenter-sweatshirts');
      }
    } else if (cargoDenim) {
      const family = await openStyle(page, 'minimal');
      await family.locator('select[data-gallery-top="minimal"]').selectOption('white-tee');
      await family.locator('select[data-gallery-bottom="minimal"]').selectOption(id);
      const options = family.locator('details[data-style-options]');
      if (!await options.evaluate((details: HTMLDetailsElement) => details.open)) await options.locator('summary').click();
      await options.locator('select[data-gallery-hem="minimal"]').selectOption('tucked');
      const button = family.locator('button.style-card[data-use-style="minimal"]');
      await expect(button).toHaveAttribute('data-outfit-key', `white-tee--${id}`);
      await click(page, button);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator(`#selected-look [data-selected-piece="${id}"]`)).toHaveCount(1);
      await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(2);
      if (part === 0) {
        const rating = page.locator('#look-rating button.personal-rating');
        await expect(rating).toHaveAttribute('data-personal-rating', `white-tee--${id}`);
        await click(page, rating);
        await page.locator('#personal-rating-dialog input[value="4"]').check();
        await page.locator('#personal-rating-dialog').getByRole('button', { name: 'Save my rating', exact: true }).click();
        await expect(rating).toContainText('4/5');
        await click(page, page.locator('#save-look'));
      }
      await page.reload(); await enter(page);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator(`#selected-look [data-selected-piece="${id}"]`)).toHaveCount(1);
      if (part === 0) {
        await expect(page.locator('#look-rating button.personal-rating')).toContainText('4/5');
        await openOptions(page); await page.locator('#export-data').click();
        const pending = page.waitForEvent('download');
        await page.locator('#download-preferences').click();
        const handoff = JSON.parse(await readFile((await (await pending).path())!, 'utf8'));
        const key = `white-tee--${id}`;
        expect(handoff.preferences.outfit).toEqual({ topId: 'white-tee', bottomId: id });
        expect(handoff.preferences.saved.some((look: { id: string }) => look.id === key)).toBe(true);
        expect(handoff.privateTools.ratings[key]).toBe(4);
        expect(handoff.outfitChoices.find((look: { key: string }) => look.key === key).fashionAssessment.edition)
          .toBe('valet-fashion-v24-indigo-cargo-denim');
      }
    } else if (hoodieFever) {
      const hoodieId = entry.garment.model === 'hoodie' ? id : 'light-blue-oversized-hoodie';
      const joggerId = entry.garment.model === 'cargo-jogger' ? id : 'black-cargo-joggers';
      const family = await openStyle(page, 'hoodie-fever');
      await expect(family.locator('summary img')).toHaveAttribute('src', /styles\/hoodie-fever-freeze\.webp\?v=/);
      await family.locator('select[data-gallery-top="hoodie-fever"]').selectOption(hoodieId);
      await family.locator('select[data-gallery-bottom="hoodie-fever"]').selectOption(joggerId);
      await expect(family.locator('label:not([hidden]) > :is([data-gallery-hem],[data-gallery-sleeves],[data-gallery-outer])')).toHaveCount(0);
      const card = family.locator('button.style-card[data-use-style="hoodie-fever"]');
      await expect(card).toHaveAttribute('data-outfit-key', `${hoodieId}--${joggerId}`);
      await click(page, card);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', '');
      await expect(page.locator('#look-rating [data-personal-rating]'))
        .toHaveAttribute('data-personal-rating', `${hoodieId}--${joggerId}`);
    } else if (entry.garment.model === 'short-sleeve') {
      const standalone = await openStyle(page, 'oversized-half-sleeve');
      const top = standalone.locator('select[data-gallery-top="oversized-half-sleeve"]');
      await top.selectOption(id);
      await expect(top).toHaveValue(id);
      const grunge = await openStyle(page, 'grunge');
      const outer = grunge.locator('select[data-gallery-outer="grunge"]');
      await outer.selectOption(id);
      await expect(outer).toHaveValue(id);
      await grunge.locator('select[data-gallery-top="grunge"]').selectOption('white-tee');
      await grunge.locator('select[data-gallery-bottom="grunge"]').selectOption('black-cargos');
      await expect(grunge.locator('button.style-card[data-use-style="grunge"]'))
        .toHaveAttribute('data-outfit-key', `white-tee--black-cargos--owned-${id}`);
    } else {
      const style = entry.garment.neckline === 'henley' ? 'texture' : 'minimal';
      const family = await openStyle(page, style);
      const shirts = family.locator(`select[data-gallery-top="${style}"]`);
      await shirts.selectOption(id);
      await expect(shirts).toHaveValue(id);
    }
  });
  }
}
