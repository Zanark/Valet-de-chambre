import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { onboardedEntries } from '../../src/onboarded-garments.generated';
import { outfitCatalogue } from '../../src/outfit-catalogue';
import { mandarinBottoms, outfitKey } from '../../src/wardrobe';
import { click, enter, openOptions, openStyle } from './viewport-helpers';
import cosplay from '../../src/cosplay-style.json' with { type: 'json' };
import { standaloneCosplayLooks } from '../../src/standalone-cosplay';
import shacketCrop from '../../src/shacket-photo-crop.json' with { type: 'json' };
import { konohaLeafId } from '../../src/konoha-leaf-data';

const requested = new Set((process.env.VALET_ONBOARDING_IDS ?? '').split(',').filter(Boolean));
const namedCosplayIds = new Set([...cosplay.looks.map(look => look.outerId), cosplay.greenJoggersId, ...standaloneCosplayLooks.map(look => look.garmentId)]);
// Named cosplay, Konoha Leaf and pleated-only requests remain outside the qualified Actions fixtures.
for (const entry of onboardedEntries.filter(entry => requested.has(entry.garment.id)
  && entry.garment.id !== konohaLeafId && !namedCosplayIds.has(entry.garment.id)
  && entry.garment.model !== 'pleated-jogger')) {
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
  const carpenter = entry.garment.model === 'carpenter-jeans';
  const mandarin = entry.garment.model === 'mandarin-shirt';
  const cargoDenim = entry.garment.category === 'bottom' && entry.garment.texture === 'denim' && !carpenter;
  const hoodieFever = entry.garment.model === 'hoodie' || entry.garment.model === 'cargo-jogger';
  test(`${id} onboarding reproduces every reviewed template and exports its exact owned pieces at ${width}px part ${part + 1}`, async ({ page }, testInfo) => {
    test.setTimeout(180000);
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1100 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    await expect(page.locator(`#garments [data-garment="${id}"] img`)).toHaveAttribute('src', new RegExp(`/garments/outlined/${id}\\.webp\\?v=`));
    if (shacket) {
      await click(page, page.locator('[data-category="top"]'));
      await click(page, page.locator('[data-collection-type="shackets"]'));
      await expect(page.locator(`#garments [data-garment="${id}"]`)).toBeVisible();
    } else if (mandarin) {
      await click(page, page.locator('[data-category="top"]'));
      await click(page, page.locator('[data-collection-type="mandarin-collar"]'));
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
    expect([...actualKeys].sort()).toEqual(Object.keys(entry.compositions).sort());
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
      }
      if (shacket) {
        expect(request.selection.outerId).toBe(id);
        expect(request.selection.requestedOutfitKey).toBe(outfitKey(variant.outfit!));
        expect(request.selection.layerOrder).toEqual([variant.outfit!.topId, id]);
      }
      expect(request.imageGeneration).toMatchObject({ eligible: false, personalRating: null, automaticGeneration: false });
      expect(request.selection.pieces.find((piece: { id: string }) => piece.id === id).reference.repositoryPath)
        .toBe(`public/editorial/garments/outlined/${id}.webp`);
      expect(entry.compositions[outfitKey(variant.outfit!)]).toBeDefined();
      await click(page, page.locator('#board-close'));
    }
    await page.getByRole('button', { name: 'Styles', exact: true }).click();
    if (shacket) {
      const family = await openStyle(page, 'autumn-shacket');
      await expect(family.locator('summary img')).toHaveAttribute('src', new RegExp(`${shacketCrop.assets['styles/shacket-autumn-coffee'].path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\?v=`));
      await expect(family.locator('[data-gallery-outer],[data-gallery-tuck]')).toHaveCount(0);
      const inners = family.locator('[data-gallery-shirt="autumn-shacket"]');
      await inners.selectOption('white-tee');
      await family.locator('[data-gallery-outerwear="autumn-shacket"]').selectOption(id);
      await expect(inners.locator(`option[value="${id}"]`)).toHaveCount(0);
      await expect(family.locator('[data-style="shacket-cargo"]')).toHaveAttribute('data-outfit-key', `white-tee--black-cargos--outer-${id}`);
      await click(page, family.locator('[data-style="shacket-cargo"]'));
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', id);
      await expect(page.locator('#selected-look [data-selected-piece]')).toHaveCount(3);
      await page.reload(); await enter(page);
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', id);
    } else if (mandarin) {
      const family = await openStyle(page, 'mandarin-collar');
      const shirts = family.locator('[data-gallery-shirt="mandarin-collar"]');
      if (await shirts.isEnabled()) await shirts.selectOption(id);
      else await expect(shirts.locator('option')).toHaveCount(1);
      await expect(shirts).toHaveValue(id);
      await family.locator('[data-gallery-bottom="mandarin-collar"][data-trouser-kind="cargo"]').selectOption('black-cargos');
      await expect(family.locator('[data-gallery-tuck],[data-gallery-outer],[data-gallery-outerwear]')).toHaveCount(0);
      await expect(family.locator('[data-gallery-bottom][data-trouser-kind="cargo-jogger"]')).toHaveCount(0);
      const button = family.locator('[data-style="mandarin-cargo"]');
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
    } else if (carpenter) {
      const family = await openStyle(page, 'carpenter-jeans');
      await family.locator('[data-gallery-shirt="carpenter-jeans"]').selectOption('deep-black-oversized-tee');
      await family.locator('[data-gallery-bottom="carpenter-jeans"]').selectOption(id);
      await click(page, family.locator('[data-gallery-tuck="untucked"]'));
      const button = family.locator('[data-style="carpenter-half"]');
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
      await family.locator('[data-gallery-shirt="minimal"]').selectOption('white-tee');
      await family.locator('[data-gallery-bottom="minimal"][data-trouser-kind="cargo"]').selectOption(id);
      const button = family.locator('[data-style="minimal"]');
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
      await family.locator('[data-gallery-shirt="hoodie-fever"]').selectOption(hoodieId);
      await family.locator('[data-gallery-bottom="hoodie-fever"]').selectOption(joggerId);
      await expect(family.locator('[data-gallery-tuck],[data-gallery-outer]')).toHaveCount(0);
      await click(page, family.locator('[data-style="hoodie-cargo"]'));
      await page.locator('.panel-tabs [data-panel=preview]').click();
      await expect(page.locator('#selected-look')).toHaveAttribute('data-outer', '');
      await expect(page.locator('#look-rating [data-personal-rating]'))
        .toHaveAttribute('data-personal-rating', `${hoodieId}--${joggerId}`);
    } else if (entry.garment.model === 'short-sleeve') {
      await click(page, page.locator('[data-style-family="oversized-half-sleeve"] summary'));
      await page.getByRole('combobox', { name: 'Oversized Half Sleeve shirt', exact: true }).selectOption(id);
      await click(page, page.locator('[data-style-family="grunge"] summary'));
      await click(page, page.locator(`[data-gallery-outer="owned-${id}"]`));
      await expect(page.locator(`[data-gallery-outer="owned-${id}"]`)).toHaveAttribute('aria-pressed', 'true');
    } else {
      const family = entry.garment.neckline === 'henley' ? 'texture' : 'minimal';
      await click(page, page.locator(`[data-style-family="${family}"] summary`));
      const shirts = page.locator(`[data-gallery-shirt="${family}"]`);
      await shirts.selectOption(id);
      await expect(shirts).toHaveValue(id);
    }
  });
  }
}
