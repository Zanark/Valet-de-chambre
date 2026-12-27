import { expect, test, type Page } from '@playwright/test';
import { fashionDirections } from '../../src/fashion';
import { outfitWardrobe } from '../../src/wardrobe';
import jpeg from 'jpeg-js';
import { bounds, choosePieces, click, enter, openOptions, openPanel, screen, setTheme, tool } from './viewport-helpers';

async function material(page: Page) {
  return page.locator('.wardrobe').evaluate(element => {
    const style = getComputedStyle(element);
    const swatch = document.createElement('span');
    element.append(swatch);
    const resolve = (value: string) => {
      swatch.style.color = value;
      return getComputedStyle(swatch).color.match(/[\d.]+/g)!.map(Number);
    };
    const result = {
      fill: style.backgroundColor.match(/[\d.]+/g)!.map(Number),
      ink: resolve('var(--ink)'), muted: resolve('var(--muted)'),
      sheen: resolve('var(--glass-sheen)'), filter: style.backdropFilter,
      foregroundFilter: style.filter, opacity: style.opacity,
      ambientHits: getComputedStyle(document.querySelector('.ambient-wallpaper')!).pointerEvents,
    };
    swatch.remove();
    return result;
  });
}

function contrast(a: number[], b: number[]): number {
  const luminance = (rgb: number[]) => rgb.slice(0, 3).map(value => value / 255)
    .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
    .reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index]!, 0);
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}

async function probe(page: Page): Promise<number[][]> {
  await page.evaluate(() => {
    const host = document.createElement('div');
    host.id = 'glass-probe';
    host.style.cssText = 'position:fixed;z-index:10000;left:20px;top:100px;width:160px;height:120px;background:linear-gradient(to right,#000 50%,#fff 50%)';
    const surface = document.createElement('div');
    surface.className = 'wardrobe';
    surface.style.cssText = 'display:block;width:100%;height:100%;padding:0;border:0;border-radius:0';
    host.append(surface); document.querySelector('#app')!.append(host);
  });
  const image = await page.locator('#glass-probe').screenshot({ animations: 'disabled' });
  const samples = await page.evaluate(async base64 => {
    const image = new Image(); image.src = `data:image/png;base64,${base64}`; await image.decode();
    const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
    const context = canvas.getContext('2d')!; context.drawImage(image, 0, 0);
    return [30, 79, 80, 130].map(x => [...context.getImageData(x, 90, 1, 1).data].slice(0, 3));
  }, image.toString('base64'));
  await page.locator('#glass-probe').evaluate(element => element.remove());
  return samples;
}

test('frost actually softens backdrop pixels while sharp ink retains contrast in both themes', async ({ page }) => {
  await page.goto('./'); await enter(page);
  for (const theme of ['light', 'dark'] as const) {
    await setTheme(page, theme);
    const style = await material(page);
    expect(style.filter).toContain('blur(24px)');
    expect(style.foregroundFilter).toBe('none'); expect(style.opacity).toBe('1');
    expect(style.ambientHits).toBe('none');
    expect(style.fill[3]).toBeGreaterThan(0); expect(style.fill[3]).toBeLessThan(1);
    for (const background of [0, 255]) {
      for (const glint of [0, style.sheen[3]!]) {
        const base = style.fill.slice(0, 3).map(value => value * style.fill[3]! + background * (1 - style.fill[3]!));
        const composite = base.map((value, index) => value * (1 - glint) + style.sheen[index]! * glint);
        expect(contrast(style.ink, composite)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(style.muted, composite)).toBeGreaterThanOrEqual(4.5);
      }
    }
    const [left, before, after, right] = await probe(page);
    expect(Math.abs(right![0]! - left![0]!)).toBeGreaterThan(50);
    expect(Math.abs(after![0]! - before![0]!)).toBeLessThan(4);
    await page.locator('#search').fill('ribbed');
    await expect(page.locator('#garments .garment-card')).toHaveCount(outfitWardrobe.filter(item =>
      `${item.name} ${item.detail}`.toLowerCase().includes('ribbed')).length);
    await page.locator('#search').fill('');
  }
});

test('preview wallpaper moves slowly within its clipped frame without filtering clothes', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await expect.poll(() => page.locator('.ambient-wallpaper').evaluate(element =>
    getComputedStyle(element, '::after').backgroundImage)).toContain('blob:');
  const photo = await page.locator('#look-photo img').getAttribute('src');
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    const wallpapers: string[] = [];
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      const wallpaper = await page.locator('.ambient-wallpaper').evaluate(element => {
        const host = getComputedStyle(element), style = getComputedStyle(element, '::before');
        return {
          image: style.backgroundImage, position: host.position,
          pointerEvents: host.pointerEvents, animation: style.animationName,
          duration: style.animationDuration, transition: style.transitionDuration,
          filter: style.filter, overflow: host.overflow,
          grain: getComputedStyle(element, '::after').backgroundImage,
          grainOpacity: getComputedStyle(element, '::after').opacity,
          grainAnimation: getComputedStyle(element, '::after').animationName,
        };
      });
      expect(wallpaper.image).toContain('linear-gradient(');
      expect(wallpaper.image).toContain('radial-gradient(');
      expect(wallpaper.image).not.toMatch(/url\(|repeating-/);
      expect(wallpaper.position).toBe('fixed');
      expect(wallpaper.pointerEvents).toBe('none');
      expect(wallpaper.animation).toBe('ambient-drift');
      expect(wallpaper.duration).toBe('54s');
      for (const duration of wallpaper.transition.split(',')) expect(Number.parseFloat(duration)).toBeCloseTo(7 / 1.5, 4);
      expect(wallpaper.overflow).toBe('hidden');
      expect(wallpaper.grain).toContain('blob:');
      expect(wallpaper.grainOpacity).toBe('0.09');
      expect(wallpaper.grainAnimation).toBe('none');
      expect(wallpaper.filter).toBe('none');
      wallpapers.push(wallpaper.image);
      await expect(page.locator('#look-photo img')).toHaveAttribute('src', photo!);
      expect(await page.locator('#look-photo img').evaluate(element => getComputedStyle(element).filter)).toBe('none');
      await bounds(page);
    }
    expect(wallpapers[0]).not.toBe(wallpapers[1]);
  }
});

test('wallpaper textures decode from short document URLs and report asynchronous encoding failure', async ({ page }) => {
  await page.goto('./'); await enter(page);
  for (const selector of ['.ambient-wallpaper::after', '.ambient-perlin']) {
    const [target, pseudo] = selector.split('::');
    await expect.poll(() => page.locator(target!).evaluate((node, pseudo) =>
      getComputedStyle(node, pseudo ? `::${pseudo}` : null).backgroundImage, pseudo)).toContain('blob:');
    const texture = await page.locator(target!).evaluate(async (node, pseudo) => {
      const value = getComputedStyle(node, pseudo ? `::${pseudo}` : null).backgroundImage;
      const url = value.slice(5, -2);
      const blob = await (await fetch(url)).blob();
      const image = await createImageBitmap(blob);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 256;
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, 256, 256).data;
      let minimum = 255, maximum = 0;
      for (let index = 0; index < pixels.length; index += 4) {
        minimum = Math.min(minimum, pixels[index]!); maximum = Math.max(maximum, pixels[index]!);
      }
      const result = { declarationLength: value.length, type: blob.type,
        width: image.width, height: image.height, spread: maximum - minimum };
      image.close();
      return result;
    }, pseudo);
    expect(texture.declarationLength).toBeLessThan(200);
    expect(texture.type).toBe('image/png');
    expect([texture.width, texture.height]).toEqual([256, 256]);
    expect(texture.spread).toBeGreaterThan(20);
  }
  const warnings: string[] = [];
  page.on('console', message => { if (message.type() === 'warning') warnings.push(message.text()); });
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.toBlob = callback => queueMicrotask(() => callback(null));
  });
  await page.reload(); await enter(page);
  await expect(page.locator('.toast')).toContainText('Perlin noise unavailable');
  expect(warnings.some(text => text.includes('Wallpaper grain could not be prepared.'))).toBe(true);
  expect(warnings.some(text => text.includes('Wallpaper Perlin noise could not be prepared.'))).toBe(true);
  expect(await page.locator('.ambient-wallpaper').evaluate(node =>
    getComputedStyle(node, '::before').backgroundImage)).toContain('radial-gradient');
});

test('wallpaper samples actual preview pixels, interpolates colours and reuses cached palettes', async ({ page }) => {
  await page.goto('./'); await enter(page);
  const source = await page.locator('#look-photo img').evaluate(image => (image as HTMLImageElement).src);
  const png = await page.evaluate(() => {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 32;
    const context = canvas.getContext('2d')!; context.fillStyle = '#ff0000'; context.fillRect(0, 0, 32, 32);
    return canvas.toDataURL().split(',')[1]!;
  });
  await page.route(source, route => route.fulfill({ contentType: 'image/png', body: Buffer.from(png, 'base64') }));
  await page.addInitScript(() => {
    const original = CanvasRenderingContext2D.prototype.getImageData;
    CanvasRenderingContext2D.prototype.getImageData = function (...args: Parameters<typeof original>) {
      document.documentElement.dataset.paletteReads = String(Number(document.documentElement.dataset.paletteReads ?? 0) + 1);
      return original.apply(this, args);
    };
  });
  await page.reload(); await enter(page);
  const wallpaper = page.locator('.ambient-wallpaper');
  await expect(wallpaper).toHaveAttribute('data-source', source);
  expect(await wallpaper.evaluate(element => element.parentElement!.style.getPropertyValue('--preview-target-a'))).toBe('#ff0000');
  const reads = await page.locator('html').getAttribute('data-palette-reads');
  await page.locator('[data-nav=saved]').first().click();
  await expect(wallpaper).toHaveAttribute('data-source', 'default');
  const fade = await wallpaper.evaluate(element => {
    const animation = element.getAnimations({ subtree: true }).find(animation => animation instanceof CSSTransition && animation.transitionProperty === '--preview-a')!;
    animation.pause();
    const color = () => getComputedStyle(element, '::before').getPropertyValue('--preview-a');
    animation.currentTime = 0; const start = color();
    const duration = Number(animation.effect!.getTiming().duration);
    animation.currentTime = duration / 2; const middle = color();
    animation.currentTime = duration; const end = color();
    return { start, middle, end, duration };
  });
  expect(fade.duration).toBeCloseTo(7000 / 1.5, 2);
  expect(fade.middle).not.toBe(fade.start); expect(fade.middle).not.toBe(fade.end);
  await page.locator('[data-nav=studio]').first().click();
  await expect(wallpaper).toHaveAttribute('data-source', source);
  await expect(page.locator('html')).toHaveAttribute('data-palette-reads', reads!);
  const movement = await wallpaper.evaluate(element => {
    const animation = element.getAnimations({ subtree: true }).find(animation => animation instanceof CSSAnimation && animation.animationName === 'ambient-drift')!;
    animation.pause(); animation.currentTime = 0;
    const start = getComputedStyle(element, '::before').transform;
    animation.currentTime = 27000;
    return { start, middle: getComputedStyle(element, '::before').transform };
  });
  expect(movement.middle).not.toBe(movement.start);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await wallpaper.evaluate(element => getComputedStyle(element, '::before').animationName)).toBe('none');
  expect(await wallpaper.evaluate(element => getComputedStyle(element, '::before').transitionDuration)).toBe('0s');
  expect((await material(page)).filter).toContain('blur(24px)');
});

for (const theme of ['dark', 'light'] as const) test(`outfit transitions never flash final palette colours through clear garment backgrounds in ${theme}`, async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
    outfit: { topId: 'sand-tee', bottomId: 'black-cargos', layered: true },
    saved: [], theme: 'dark', garmentTransparency: 100,
  })));
  await page.goto('./'); await enter(page);
  const png = await page.evaluate(() => {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 32;
    const context = canvas.getContext('2d')!;
    return ['#ff0000', '#0000ff'].map(color => {
      context.fillStyle = color; context.fillRect(0, 0, 32, 32);
      return canvas.toDataURL().split(',')[1]!;
    });
  });
  await page.route('**/editorial/brand/v1/*', route => route.fulfill({
    contentType: 'image/png',
    body: Buffer.from(png[route.request().url().includes('white-tee--') ? 1 : 0]!, 'base64'),
  }));
  await setTheme(page, theme);
  const observation = page.evaluate(async () => {
    const wallpaper = document.querySelector<HTMLElement>('.ambient-wallpaper')!;
    const properties = ['--preview-a', '--preview-b', '--preview-c'];
    const mismatches: { frame: number; property: string; source: string; copy: string }[] = [];
    let comparisons = 0, transitions = 0;
    for (let frame = 0; frame < 180; frame++) {
      await new Promise(requestAnimationFrame);
      const source = getComputedStyle(wallpaper, '::before');
      if (wallpaper.getAnimations({ subtree: true }).some(animation => animation instanceof CSSTransition)) transitions++;
      for (const field of document.querySelectorAll<HTMLElement>('.garment-wallpaper')) {
        if (!field.checkVisibility()) continue;
        const copy = getComputedStyle(field, '::before');
        for (const property of properties) {
          const a = source.getPropertyValue(property), b = copy.getPropertyValue(property);
          const channels = (color: string) => color.match(/[\d.]+/g)!.slice(0, 3).map(Number);
          comparisons++;
          if (channels(a).some((value, i) => Math.abs(value - channels(b)[i]!) > 1) && mismatches.length < 12) {
            mismatches.push({ frame, property, source: a, copy: b });
          }
        }
      }
    }
    return { mismatches, comparisons, transitions };
  });
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => {
    const shell = document.querySelector<HTMLElement>('#issue')!;
    for (const name of ['a', 'b', 'c']) shell.style.setProperty(`--preview-target-${name}`, '#00ff00');
    resolve();
  })));
  await choosePieces(page, 'red-tee', 'black-cargos');
  await expect(page.locator('.ambient-wallpaper')).toHaveAttribute('data-source', /red-tee--black-cargos/);
  await choosePieces(page, 'white-tee', 'black-cargos');
  await expect(page.locator('.ambient-wallpaper')).toHaveAttribute('data-source', /white-tee--black-cargos/);
  const result = await observation;
  expect(result.comparisons).toBeGreaterThan(100);
  expect(result.transitions).toBeGreaterThan(30);
  expect(result.mismatches).toEqual([]);
});

for (const theme of ['dark', 'light'] as const) test(`painted wallpaper stays continuous during outfit changes at desktop recording size in ${theme}`, { tag: ['@onboarding-environment', '@local-visual-audit'] }, async ({ page, context }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 2552, height: 1250 });
  await page.addInitScript(theme => localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
    outfit: { topId: 'sand-tee', bottomId: 'black-cargos' },
    saved: [], theme, garmentTransparency: 100,
  })), theme);
  await page.goto('./'); await enter(page);
  await expect(page.locator('.ambient-wallpaper')).toHaveAttribute('data-source', /editorial/);
  const boundary = await page.locator('.ambient-wallpaper').evaluate(node => ({
    isolation: getComputedStyle(node).isolation,
    transform: getComputedStyle(node).transform,
    zIndex: getComputedStyle(node).zIndex,
  }));
  expect(boundary.isolation).toBe('isolate');
  expect(boundary.transform).not.toBe('none');
  expect(boundary.zIndex).toBe('0');
  const session = await context.newCDPSession(page);
  if (process.env.CI) {
    const layout = () => page.evaluate(() => ({
      width: innerWidth, height: innerHeight,
      ambient: document.querySelector('.ambient-wallpaper')!.getBoundingClientRect().toJSON(),
    }));
    const before = await layout();
    // Render at the capture's pixel density without changing the desktop CSS layout.
    await session.send('Emulation.setDeviceMetricsOverride', {
      width: 2552, height: 1250, deviceScaleFactor: 1280 / 2552, mobile: false,
    });
    expect(await layout()).toEqual(before);
  }
  await test.info().attach('painted-wallpaper-capture-profile', {
    body: JSON.stringify(await page.evaluate(() => ({
      width: innerWidth, height: innerHeight, pixelRatio: devicePixelRatio,
    }))),
    contentType: 'application/json',
  });
  const frames: { data: string; timestamp: number | undefined }[] = [];
  const acknowledgements: Promise<unknown>[] = [];
  session.on('Page.screencastFrame', frame => {
    frames.push({ data: frame.data, timestamp: frame.metadata.timestamp });
    acknowledgements.push(session.send('Page.screencastFrameAck', { sessionId: frame.sessionId }));
  });
  await session.send('Page.startScreencast', {
    format: 'jpeg', quality: 95, maxWidth: 1280, maxHeight: 700, everyNthFrame: 1,
  });
  try {
    for (const top of ['white-tee', 'red-tee', 'lilac-tee', 'charcoal-tee', 'sand-tee']) {
      await choosePieces(page, top, 'black-cargos');
      await page.waitForTimeout(700);
    }
    await page.waitForTimeout(3000);
  } finally {
    await session.send('Page.stopScreencast');
    await Promise.all(acknowledgements);
  }
  // Fast capture preserves adjacent frames; decode outside the browser's renderer.
  const samples = frames.map(frame => {
    if (frame.timestamp === undefined) throw new Error('Painted frame has no capture timestamp');
    const image = jpeg.decode(Buffer.from(frame.data, 'base64'), { useTArray: true, tolerantDecoding: false });
    if (image.width !== 1280 || image.height !== 627) throw new Error(`Painted frame dimensions ${image.width}x${image.height} differ from the desktop capture`);
    const colours = [100, 250, 400, 550].flatMap(y => [0, 1, 2].map(channel => {
      let sum = 0;
      for (let row = y; row < y + 12; row++) for (let x = 2; x < 6; x++) {
        sum += image.data[(row * image.width + x) * 4 + channel]!;
      }
      return sum / 48;
    }));
    return { timestamp: frame.timestamp, colours, width: image.width, height: image.height };
  });
  await test.info().attach('painted-wallpaper-samples', { body: JSON.stringify(samples), contentType: 'application/json' });
  const adjacent = samples.slice(1).flatMap((sample, index) => {
    const previous = samples[index]!;
    return Math.abs(sample.timestamp - previous.timestamp) <= .1
      ? [Math.max(...sample.colours.map((value, channel) => Math.abs(value - previous.colours[channel]!)))] : [];
  });
  const gaps = samples.slice(1).map((sample, index) => sample.timestamp - samples[index]!.timestamp);
  expect(adjacent.length, JSON.stringify({
    capturedFrames: samples.length,
    firstGaps: gaps.slice(0, 8),
    minimumGap: Math.min(...gaps.map(Math.abs)),
    maximumGap: Math.max(...gaps.map(Math.abs)),
  })).toBeGreaterThan(80);
  expect(Math.max(...adjacent)).toBeLessThan(12);
});

test('a pending palette copy rejoins its current source clock after becoming ready', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('valet-wardrobe-v1', JSON.stringify({
    outfit: { topId: 'white-tee', bottomId: 'black-cargos' },
    saved: [], theme: 'dark', garmentTransparency: 100,
  })));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./'); await enter(page);
  await page.locator('#search').fill('white oversized');
  await expect(page.locator('#garments .garment-product')).toHaveCount(1);
  await page.evaluate(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (keyframes, options) {
      const local = animate.call(this, keyframes, options);
      if (this.matches('#garments .garment-wallpaper') &&
        Array.isArray(keyframes) && keyframes.some(frame => '--preview-a' in frame)) {
        const source = document.querySelector('.ambient-wallpaper')!.getAnimations({ subtree: true })
          .find(animation => animation instanceof CSSTransition && animation.transitionProperty === '--preview-a')!;
        Object.defineProperty(local, 'ready', { value: Promise.all([source.ready, local.ready]).then(() =>
          new Promise<Animation>(resolve => setTimeout(() => {
            if (source.playState === 'running' && local.playState === 'running') {
              local.startTime = Number(source.startTime) + 50;
              document.documentElement.dataset.delayedPaletteStart = 'injected';
            }
            resolve(local);
          }, 100))) });
      }
      return local;
    };
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('#issue').evaluate(node => node.style.setProperty('--preview-target-a', '#ff0022'));
  await expect(page.locator('html')).toHaveAttribute('data-delayed-palette-start', 'injected');
  await expect.poll(() => page.locator('#garments .garment-wallpaper').evaluate(field => {
    const source = document.querySelector('.ambient-wallpaper')!.getAnimations({ subtree: true })
      .find(animation => animation instanceof CSSTransition && animation.transitionProperty === '--preview-a');
    const local = field.getAnimations({ subtree: true }).find(animation => animation.effect instanceof KeyframeEffect &&
      animation.effect.getKeyframes().some(frame => '--preview-a' in frame));
    return source?.playState === 'running' && local?.playState === 'running'
      ? Math.abs(Number(source.currentTime) - Number(local.currentTime)) : Infinity;
  })).toBeLessThan(2);
});

test('a late decode cannot recolour a newer preview and empty selections restore the default', async ({ page }) => {
  await page.goto('./'); await enter(page);
  const original = await page.locator('#look-photo img').evaluate(image => (image as HTMLImageElement).src);
  await page.addInitScript(source => {
    const decode = HTMLImageElement.prototype.decode;
    HTMLImageElement.prototype.decode = async function () {
      await decode.call(this);
      if (this.src === source) await new Promise<void>(resolve => addEventListener('release-old-decode', () => resolve(), { once: true }));
    };
  }, original);
  await page.reload(); await enter(page);
  await choosePieces(page, 'white-tee', 'black-cargos');
  if (await page.locator('#look-photo img').evaluate(image => (image as HTMLImageElement).src) === original) await choosePieces(page, 'sand-tee', 'black-cargos');
  const source = await page.locator('#look-photo img').evaluate(image => (image as HTMLImageElement).src);
  const wallpaper = page.locator('.ambient-wallpaper');
  await expect(wallpaper).toHaveAttribute('data-source', source);
  await page.evaluate(async () => { dispatchEvent(new Event('release-old-decode')); await new Promise(requestAnimationFrame); });
  await expect(wallpaper).toHaveAttribute('data-source', source);
  await click(page, page.locator('#selection-clear'));
  await expect(wallpaper).toHaveAttribute('data-source', 'default');
});

test('failed preview and blocked local sampling visibly retain the default wallpaper', async ({ page }) => {
  await page.goto('./'); await enter(page);
  const source = await page.locator('#look-photo img').evaluate(image => (image as HTMLImageElement).src);
  await page.route(source, route => route.abort());
  await page.reload(); await enter(page);
  await expect(page.locator('#look-photo .image-failure')).toBeVisible();
  await expect(page.locator('.ambient-wallpaper')).toHaveAttribute('data-source', 'default');
  await page.unroute(source);
  await page.addInitScript(() => {
    CanvasRenderingContext2D.prototype.getImageData = () => { throw new DOMException('Sampling blocked for this test.', 'SecurityError'); };
  });
  await page.reload(); await enter(page);
  await expect(page.locator('#toast')).toHaveText('Preview colours unavailable. Using the default wallpaper.');
  await expect(page.locator('.ambient-wallpaper')).toHaveAttribute('data-source', 'default');
  expect(await page.locator('#look-photo img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
});

test('solid fallback, reduced transparency, forced colors and reduced motion remain independent', async ({ page }) => {
  await page.goto('./'); await enter(page);
  await page.evaluate(() => {
    for (const sheet of document.styleSheets) {
      for (let index = sheet.cssRules.length - 1; index >= 0; index--) {
        const rule = sheet.cssRules[index];
        if (rule instanceof CSSSupportsRule && rule.conditionText.includes('backdrop-filter') && rule.cssText.includes('--glass-fill')) sheet.deleteRule(index);
      }
    }
  });
  expect((await material(page)).filter).toBe('none');
  expect((await material(page)).fill).toHaveLength(3);
  const [left, , , right] = await probe(page);
  expect(left).toEqual(right);
  await openOptions(page);
  const menu = page.getByRole('region', { name: 'Magazine options' });
  expect(await menu.evaluate(element => getComputedStyle(element).backdropFilter)).toBe('none');
  expect(await menu.evaluate(element => getComputedStyle(element).backgroundColor)).not.toContain('rgba');
  await page.keyboard.press('Escape');
  await click(page, page.locator('#look-rating button.personal-rating'));
  expect(await page.locator('#personal-rating-dialog').evaluate(element => getComputedStyle(element).backdropFilter)).toBe('none');
  await page.keyboard.press('Escape');
  await page.reload(); await enter(page);
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-transparency:reduce)').matches)).toBe(true);
  expect((await material(page)).filter).toBe('none');
  expect((await material(page)).fill).toHaveLength(3);
  expect(await page.locator('.ambient-wallpaper').evaluate(element => getComputedStyle(element).display)).toBe('none');
  await click(page, page.locator('#look-rating button.personal-rating'));
  await page.locator('#personal-rating-dialog input[value="4"]').check();
  const reducedDialog = await page.locator('#personal-rating-dialog').evaluate(element => ({
    filter: getComputedStyle(element).backdropFilter,
    fill: getComputedStyle(element).backgroundColor,
    choice: getComputedStyle(element.querySelector('label:has(input:checked)')!).backgroundColor,
  }));
  expect(reducedDialog.filter).toBe('none');
  expect(reducedDialog.fill).not.toContain('rgba');
  expect(reducedDialog.choice).not.toContain('rgba');
  await page.keyboard.press('Escape');
  await page.locator('#search').fill('jeans');
  await expect(page.locator('#garments .garment-card')).toHaveCount(outfitWardrobe.filter(item =>
    `${item.name} ${item.detail}`.toLowerCase().includes('jeans')).length);
  await session.send('Emulation.setEmulatedMedia', { features: [] }); await session.detach();
  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'none' });
  expect((await material(page)).filter).toContain('blur(24px)');
  await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'active' });
  expect((await material(page)).filter).toBe('none');
  expect(await page.locator('.ambient-wallpaper').evaluate(element => getComputedStyle(element).display)).toBe('none');
  await page.locator('#search').focus(); await expect(page.locator('#search')).toBeFocused();
  await page.locator('.panel-tabs [data-panel=combinations]').click();
  await expect(page.locator('#combination-pages .style-overview')).toHaveCount(fashionDirections.filter(style => !style.familyId).length);
  await bounds(page);
});

test('glass preserves responsive galleries, photo clarity and frosted keyboard-accessible dialogs', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('./'); await enter(page);
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(viewport);
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      await page.locator('.tabs [data-nav=studio]').click();
      for (const panel of ['wardrobe', 'combinations', 'stylist']) {
        await openPanel(page, panel); await bounds(page);
      }
      await click(page, page.locator('#look-rating button.personal-rating'));
      const dialog = page.locator('#personal-rating-dialog');
      await expect(dialog).toBeVisible();
      expect(await dialog.evaluate(element => getComputedStyle(element).backdropFilter)).toContain('blur(24px)');
      await dialog.locator('input[value="1"]').focus(); await page.keyboard.press('ArrowRight');
      await expect(dialog.locator('input[value="2"]')).toBeChecked();
      expect(await page.locator('#look-scene').evaluate(element => getComputedStyle(element).backdropFilter)).toBe('none');
      await page.keyboard.press('Escape');
      await page.locator('[data-nav=random]').click(); await page.locator('#random-pick').click();
      await expect(page.locator('#random-pick')).toBeEnabled(); await bounds(page);
    }
  }
});

test('rating and export dialogs fit their content instead of filling a tall viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1200 });
  await page.goto('./'); await enter(page);
  for (const theme of ['light', 'dark'] as const) {
    await setTheme(page, theme);
    for (const [action, id] of [
      ['#look-rating button.personal-rating', '#personal-rating-dialog'],
      ['#look-rating button.fashion-score', '#fashion-dialog'],
      ['#export-data', '#export-dialog'],
    ]) {
      if (action === '#export-data') await openOptions(page);
      await click(page, page.locator(action!));
      const dialog = page.locator(id!);
      await expect(dialog).toBeVisible();
      const geometry = await dialog.evaluate(element => {
        const box = element.getBoundingClientRect();
        const children = [...element.children].filter(child => child.checkVisibility());
        return {
          height: box.height,
          unused: box.bottom - children.at(-1)!.getBoundingClientRect().bottom,
          filter: getComputedStyle(element).backdropFilter,
        };
      });
      expect(geometry.height).toBeLessThanOrEqual(1200 - 2 * 24);
      expect(geometry.unused).toBeLessThan(48);
      expect(geometry.filter).toContain('blur(24px)');
      await page.keyboard.press('Escape');
    }
  }
});

test('Collection is three columns where comfortable and panel labels share the navbar font', async ({ page }) => {
  await page.goto('./'); await enter(page);
  for (const viewport of [
    { width: 1920, height: 1080, columns: 3 },
    { width: 1440, height: 900, columns: 3 },
    { width: 768, height: 1024, columns: 3 },
    { width: 390, height: 844, columns: 2 },
  ]) {
    await page.setViewportSize(viewport);
    await page.locator('button[data-panel=wardrobe]').click();
    await expect.poll(() => page.locator('#garments').evaluate(element =>
      getComputedStyle(element).gridTemplateColumns.split(' ').length)).toBe(viewport.columns);
    const type = await page.evaluate(() => ({
      nav: getComputedStyle(document.querySelector('.tabs button')!).fontFamily,
      panels: [...document.querySelectorAll('.panel-tabs button')].map(element => getComputedStyle(element).fontFamily),
      logo: [...document.querySelectorAll('.wordmark .brand-word')].map(element => element.textContent),
      connector: document.querySelector('.wordmark small')?.textContent,
    }));
    expect(type.panels.every(font => font === type.nav)).toBe(true);
    expect(type.logo).toEqual(['VALET', 'CHAMBRE']);
    expect(type.connector).toBe('de');
    await bounds(page);
  }
});

test('light display headings and logos share readable shadows without changing ordinary text, geometry or dark mode', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.goto('./');
  await page.evaluate(() => document.fonts.ready);
  for (const selector of ['#cover-title', '#cover-title small', '.cover-lines h2 em', '.cover-deck']) {
    expect(await page.locator(selector).evaluate(element => getComputedStyle(element).textShadow), selector).not.toBe('none');
  }
  await bounds(page);
  await enter(page);
  const targets = [
    '.wardrobe h2', '.wardrobe h2 em', '.garment-info strong', '.section-number',
    '.topbar .wordmark', '.topbar .brand-valet', '.topbar .brand-chambre', '.topbar .wordmark small',
    '#current-title', '#selection-title', '.footer-wordmark',
    '#cover-title', '#cover-title small', '.cover-lines h2 em', '.cover-deck',
    '#about-title', '#about-title em', '#fashion-title',
  ];
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await setTheme(page, 'light');
    const result = await page.evaluate(selectors => {
      const root = document.querySelector<HTMLElement>('#app')!;
      const letters = selectors.map(selector => document.querySelector<HTMLElement>(selector)!);
      const measure = () => letters.map(element => {
        const box = element.getBoundingClientRect();
        return { x: box.x, y: box.y, width: box.width, height: box.height };
      });
      const styles = letters.map(element => {
        const style = getComputedStyle(element);
        return { shadow: style.textShadow, family: style.fontFamily, filter: style.filter, opacity: style.opacity };
      });
      const reference = getComputedStyle(document.querySelector('.wardrobe h2')!).textShadow;
      const withShadow = measure();
      root.style.setProperty('--editorial-text-shadow', 'none');
      const withoutShadow = measure();
      const disabled = letters.map(element => getComputedStyle(element).textShadow);
      root.style.removeProperty('--editorial-text-shadow');
      return {
        styles, reference, disabled, withShadow, withoutShadow,
        ordinary: ['.tabs button', '#search', '#collection-status', '.cover-lines .eyebrow', '.cover-enter', '#about-pages>p:not(.eyebrow)', '.style-info>strong']
          .map(selector => getComputedStyle(document.querySelector(selector)!).textShadow),
      };
    }, targets);
    expect(result.reference).not.toBe('none');
    expect(Number(result.reference.match(/rgba\([^)]*,\s*([\d.]+)\)/)?.[1])).toBeGreaterThan(.5);
    for (const style of result.styles) {
      expect(style.shadow).toBe(result.reference);
      expect(style.family).toContain('Bodoni Moda');
      expect(style.filter).toBe('none'); expect(style.opacity).toBe('1');
    }
    expect(result.disabled).toEqual(targets.map(() => 'none'));
    expect(result.withShadow).toEqual(result.withoutShadow);
    expect(result.ordinary).toEqual(Array(7).fill('none'));
    await bounds(page);
    await setTheme(page, 'dark');
    for (const selector of targets) expect(await page.locator(selector).first().evaluate(element => getComputedStyle(element).textShadow)).toBe('none');
  }
  await setTheme(page, 'light');
  await page.locator('[data-nav=tools]').click();
  await expect(page.locator('#tools-view')).toHaveAttribute('aria-busy', 'false');
  if (await page.locator('#tool-picker').isVisible()) await page.locator('#tool-picker').selectOption('purchase');
  else await page.locator('[data-tool=purchase]').click();
  const statistics = page.locator('.automatic-stats strong');
  await expect(statistics.first()).toBeVisible();
  for (const element of await statistics.all()) {
    const style = await element.evaluate(node => ({ shadow: getComputedStyle(node).textShadow, font: getComputedStyle(node).fontFamily }));
    expect(style.shadow).not.toBe('none'); expect(style.font).toContain('Bodoni Moda');
  }
  await setTheme(page, 'dark');
  for (const element of await statistics.all()) expect(await element.evaluate(node => getComputedStyle(node).textShadow)).toBe('none');
  await setTheme(page, 'light');
  await page.emulateMedia({ forcedColors: 'active' });
  for (const selector of targets) expect(await page.locator(selector).first().evaluate(element => getComputedStyle(element).textShadow)).toBe('none');
  for (const element of await statistics.all()) expect(await element.evaluate(node => getComputedStyle(node).textShadow)).toBe('none');
});

test('Collection disclaimer retains smaller left-aligned text with doubled padding on desktop and phone', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await enter(page);
  for (const width of [1440, 754, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      const footer = page.locator('.inventory-footer');
      const publishedSpacing = await page.addStyleTag({ content: `
        #app.editorial-ui .workspace > .wardrobe { gap: var(--editorial-gap); padding-bottom: var(--editorial-gutter); }
        #app.editorial-ui .inventory-footer { padding: 0; font-size: 11px; line-height: 1.65; letter-spacing: .12em; }
      ` });
      const previousHeight = await footer.evaluate(element => {
        const panel = element.closest('.wardrobe')!;
        return panel.getBoundingClientRect().bottom - panel.querySelector('#garments')!.getBoundingClientRect().bottom;
      });
      await publishedSpacing.evaluate(element => element.parentNode!.removeChild(element));
      await footer.scrollIntoViewIfNeeded();
      await expect(footer).toHaveText('ONLY WHAT YOU OWN. GENERATED PRODUCT IMAGES ARE APPROXIMATE.');
      const measures = await footer.evaluate(element => {
        const panel = element.closest('.wardrobe')!;
        const footerBox = element.getBoundingClientRect();
        const panelBox = panel.getBoundingClientRect();
        const garments = panel.querySelector('#garments')!.getBoundingClientRect();
        const style = getComputedStyle(element);
        return { height: footerBox.height, bottom: panelBox.bottom - footerBox.bottom,
          total: panelBox.bottom - garments.bottom, font: parseFloat(style.fontSize),
          align: style.textAlign, padding: [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft] };
      });
      expect(measures.font).toBeGreaterThanOrEqual(9);
      expect(measures.font).toBeLessThanOrEqual(10);
      expect(measures.align).toBe('left');
      expect(measures.padding).toEqual(['4px', '16px', '4px', '16px']);
      expect(measures.bottom).toBeLessThanOrEqual(5);
      expect(measures.height).toBeLessThanOrEqual(47);
      // The owner subsequently doubled text padding (+4px) and restored the panel gap (+9px).
      expect(measures.total).toBeLessThanOrEqual(previousHeight / 2 + 13);
      console.info(JSON.stringify({ width, theme, previousFooter: previousHeight, compactFooter: measures.total }));
    }
  }
});

test('cards, controls and preview use the same material without extra opaque frames', { tag: '@local-visual-audit' }, async ({ page }) => {
  await page.goto('./'); await enter(page);
  for (const theme of ['light', 'dark'] as const) {
    await setTheme(page, theme);
    await page.locator('button[data-panel=wardrobe]').click();
    const presentation = await page.evaluate(() => {
      const style = (selector: string) => getComputedStyle(document.querySelector(selector)!);
      return {
        cardEdge: style('.garment-card').borderTopColor,
        cardFill: style('.garment-card').backgroundColor,
        searchFill: style('.search').backgroundColor,
        deskFill: style('.outfit-desk').backgroundColor,
        panelFill: style('.wardrobe').backgroundColor,
        titleInk: style('.outfit-caption h2').color,
        ink: style('.wardrobe').color,
        wall: style('.studio-scene').getPropertyValue('--scene-wall').trim(),
      };
    });
    expect(presentation.cardEdge).toBe('rgba(0, 0, 0, 0)');
    expect(presentation.cardFill).toContain('rgba');
    expect(presentation.searchFill).toContain('rgba');
    expect(presentation.deskFill).toBe(presentation.panelFill);
    expect(presentation.titleInk).toBe(presentation.ink);
    expect(presentation.wall).not.toBe('#e9e8e3');
    if (theme === 'dark') expect(Number.parseInt(presentation.wall.slice(1, 3), 16)).toBeLessThan(140);
    await page.locator('[data-nav=tools]').click();
    await tool(page, 'photos');
    const field = page.locator('#garment-photo-form select');
    await expect(field).toBeAttached();
    await screen(page, field);
    expect(await field.evaluate(element => getComputedStyle(element).backgroundColor)).toContain('rgba');
    await page.locator('.tabs [data-nav=studio]').click();
  }
});
