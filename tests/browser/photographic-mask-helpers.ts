import { expect, type Locator } from '@playwright/test';

export async function expectPhotographicMasks(template: Locator, base: { photo: string; sleeves?: 'straight' | 'rolled'; masks: { top?: string; outer?: string; bottom?: string } }) {
  await expect(template).toHaveAttribute('data-template-photo', base.photo);
  await expect(template).toHaveAttribute('data-template-ready', 'true');
  const result = await template.locator('canvas').evaluate(async (canvas: HTMLCanvasElement, source) => {
    async function pixels(path: string) {
      const image = new Image(); image.crossOrigin = 'anonymous';
      image.src = new URL(path, document.baseURI).href; await image.decode();
      const copy = document.createElement('canvas');
      copy.width = image.naturalWidth; copy.height = image.naturalHeight;
      const context = copy.getContext('2d')!; context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, copy.width, copy.height);
    }
    const original = await pixels(source.photo);
    const masks = await Promise.all(Object.entries(source.masks).map(async ([role, path]) => ({ role, image: await pixels(path!) })));
    const actual = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
    let protectedPixels = 0, changedProtected = 0, outerPixels = 0, changedOuter = 0;
    for (let offset = 0; offset < actual.data.length; offset += 4) {
      const difference = [0, 1, 2, 3].some(channel => actual.data[offset + channel] !== original.data[offset + channel]);
      if (masks.every(mask => mask.image.data[offset] === 0)) {
        protectedPixels++;
        if (difference) changedProtected++;
      }
      if (masks.some(mask => mask.role === 'outer' && mask.image.data[offset] > 128)) {
        outerPixels++;
        if ([0, 1, 2].some(channel => Math.abs(actual.data[offset + channel] - original.data[offset + channel]) > 3)) changedOuter++;
      }
    }
    const outer = masks.find(mask => mask.role === 'outer')!.image;
    const foldWeights = source.sleeves === 'straight' ? [[180, 238], [365, 340]]
      .map(([x, y]) => outer.data[(y * outer.width + x) * 4]) : [];
    return { width: canvas.width, height: canvas.height, protectedPixels, changedProtected, outerPixels, changedOuter, foldWeights,
      sourceWidth: original.width, sourceHeight: original.height };
  }, base);
  expect([result.width, result.height]).toEqual([result.sourceWidth, result.sourceHeight]);
  expect(result.protectedPixels).toBeGreaterThan(result.width * result.height / 2);
  expect(result.changedProtected).toBe(0);
  expect(result.outerPixels).toBeGreaterThan(10000);
  expect(result.changedOuter / result.outerPixels).toBeGreaterThan(.8);
  expect(result.foldWeights.every(weight => weight > 250), 'Dark fabric folds must not retain old navy holes or brush opacity').toBe(true);
}
