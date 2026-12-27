import { expect, test, type Locator } from '@playwright/test';
import { enter } from './viewport-helpers';

async function checkPortrait(portrait: Locator, minimumPhotoWidth: number, maximumGutter: number) {
  const layout = await portrait.evaluate((photo: HTMLImageElement | HTMLCanvasElement) => {
    const desk = photo.closest('.outfit-desk')!;
    const box = (selector: string) => desk.querySelector(selector)!.getBoundingClientRect();
    const frame = photo.getBoundingClientRect();
    const nativeRatio = photo instanceof HTMLCanvasElement
      ? photo.width / photo.height : photo.naturalWidth / photo.naturalHeight;
    const width = Math.min(frame.width, frame.height * nativeRatio);
    const cover = box('.cover-sheet');
    const rail = box('.selection-rail');
    const title = box('#current-title');
    const caption = box('.outfit-caption');
    const product = box('#selected-look .image-frame');
    const controls = ['.fashion-score', '.personal-rating', '#save-look'].map(selector => {
      const element = desk.querySelector(`.outfit-caption ${selector}`)!;
      const { width, height, left, right, top, bottom } = element.getBoundingClientRect();
      return { width, height, left, right, top, bottom, overflow: element.scrollWidth - element.clientWidth };
    });
    const sheet = desk.querySelector('.cover-sheet')!;
    return {
      fit: getComputedStyle(photo).objectFit,
      width, gutter: cover.width - width, railWidth: rail.width,
      photoContained: frame.left >= rail.right - 1 && frame.right <= cover.right + 1
        && frame.top >= cover.top - 1 && frame.bottom <= caption.top + 1,
      productRatio: product.width / product.height,
      sheetOverflow: sheet.scrollHeight - sheet.clientHeight,
      titleBottom: title.bottom, captionLeft: caption.left, captionRight: caption.right,
      controls,
    };
  });
  expect(layout.fit).toBe('contain');
  expect(layout.width).toBeGreaterThanOrEqual(minimumPhotoWidth);
  expect(layout.gutter).toBeLessThan(maximumGutter);
  expect(layout.photoContained).toBe(true);
  expect(layout.productRatio).toBeCloseTo(3 / 4, 2);
  expect(layout.sheetOverflow).toBeLessThanOrEqual(1);
  for (const [index, control] of layout.controls.entries()) {
    expect(control.width).toBeGreaterThanOrEqual(44);
    expect(control.height).toBeGreaterThanOrEqual(44);
    expect(control.overflow).toBeLessThanOrEqual(1);
    expect(control.left).toBeGreaterThanOrEqual((layout.controls[index - 1]?.right ?? layout.captionLeft) - 1);
    expect(Math.abs(control.top - layout.controls[0].top)).toBeLessThan(1);
    expect(Math.abs(control.bottom - layout.controls[0].bottom)).toBeLessThan(1);
  }
  expect(layout.controls[0].top).toBeGreaterThanOrEqual(layout.titleBottom);
  expect(layout.controls.at(-1)!.right).toBeCloseTo(layout.captionRight, 0);
  return layout.railWidth;
}

for (const [width, height, minimumPhotoWidth] of [[2560, 1440, 850], [1920, 1080, 580], [1440, 900, 450]]) {
  test(`desktop Collection uses the editorial gutters at ${width}×${height} without reducing the photograph`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./'); await enter(page);
    const editorial = page.locator('#look-photo img');
    await editorial.evaluate(image => (image as HTMLImageElement).decode());
    const rail = await checkPortrait(editorial, minimumPhotoWidth, 84);
    if (width === 1440) expect(rail).toBeLessThan(320);
  });
}

test('desktop Collection recovers more room for a narrower template and keeps its controls usable', async ({ page }) => {
  await page.setViewportSize({ width: 2560, height: 1440 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  const editorial = page.locator('#look-photo img');
  await editorial.evaluate(image => (image as HTMLImageElement).decode());
  const editorialRail = await checkPortrait(editorial, 850, 84);

  await page.locator('#selection-clear').click();
  for (const [id, name] of [
    ['black-solid-oversized-tee', 'Black oversized half sleeve'],
    ['olive-ribbed-shacket', 'Olive ribbed shacket'],
    ['brown-straight-fit-jeans', 'Brown straight-fit jeans'],
  ]) {
    await page.locator('#search').fill(name);
    await page.locator(`#garments [data-garment="${id}"]`).click();
  }
  await page.locator('#search').fill('');
  const canvas = page.locator('#look-photo [data-template-ready=true] canvas');
  await expect(canvas).toBeVisible();
  await expect(page.locator('#current-title')).toContainText('Brown straight-fit jeans');
  expect(await checkPortrait(canvas, 735, 90)).toBeGreaterThan(editorialRail + 56);

  await page.setViewportSize({ width: 1280, height: 720 });
  await checkPortrait(canvas, 255, 100);
  const pieces = page.getByRole('region', { name: 'Selected garment gallery' });
  await pieces.focus();
  await page.keyboard.press('End');
  await expect.poll(() => pieces.evaluate(region => region.scrollTop)).toBeGreaterThan(0);
  await expect(pieces.locator('[data-selected-piece=brown-straight-fit-jeans] .remove-button')).toBeInViewport();
  await expect(page.locator('#selection-clear')).toBeInViewport();

  const fashionScore = page.locator('.outfit-caption .fashion-score');
  await fashionScore.click();
  await expect(page.locator('#fashion-dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Close score' }).click();
  const rating = page.locator('.outfit-caption .personal-rating');
  await rating.click();
  await page.locator('#personal-rating-dialog input[value="4"]').check();
  await page.getByRole('button', { name: 'Save my rating' }).click();
  await expect(rating).toContainText('4/5');
  const save = page.getByRole('button', { name: 'Save outfit', exact: true });
  await save.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#save-look')).toHaveAttribute('aria-pressed', 'true');
  await page.reload(); await enter(page);
  await expect(canvas).toBeVisible();
  await expect(rating).toContainText('4/5');
  await expect(page.locator('#save-look')).toHaveAttribute('aria-pressed', 'true');
});
