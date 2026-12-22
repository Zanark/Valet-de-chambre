import { photoColors } from './private-store';
import { createPerlinNoise } from './perlin-noise';

async function installTexture(shell: HTMLElement, canvas: HTMLCanvasElement, property: string): Promise<void> {
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value =>
    value ? resolve(value) : reject(new Error('Local wallpaper texture encoding failed.')), 'image/png'));
  // Short document-owned URLs avoid reparsing inherited PNG data on every colour-animation frame.
  shell.style.setProperty(property, `url("${URL.createObjectURL(blob)}")`);
}

function garmentWallpaperWindows(shell: HTMLElement, wallpaper: HTMLElement): void {
  const windows = new Map<HTMLElement, { field: HTMLElement; palette: Map<CSSTransition, Animation> }>();
  const visible = new Set<Element>();
  let pending = 0;
  const schedule = () => { if (!pending) pending = requestAnimationFrame(update); };
  const resized = new ResizeObserver(schedule);
  const intersected = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    schedule();
  });
  const drift = (element: HTMLElement) => element.getAnimations({ subtree: true })
    .find(animation => animation instanceof CSSAnimation && animation.animationName === 'ambient-drift');
  const driftClocks = new WeakMap<Animation, { source: Animation; sourceReady: Promise<Animation>; localReady: Promise<Animation> }>();
  const alignClock = (source: Animation, local: Animation) => {
    if (source.startTime !== null) {
      if (local.startTime !== source.startTime) local.startTime = source.startTime;
    } else local.currentTime = source.currentTime ?? 0;
  };
  const paletteClocks = new WeakMap<Animation, { sourceReady: Promise<Animation>; localReady: Promise<Animation> }>();
  function synchronizePalette(): void {
    const palette = wallpaper.getAnimations({ subtree: true }).filter((item): item is CSSTransition =>
      item instanceof CSSTransition && /^--preview-[abc]$/.test(item.transitionProperty));
    const fields = [...windows].map(([frame, entry]) => ({
      ...entry, active: visible.has(frame) && getComputedStyle(entry.field).display !== 'none',
    }));
    for (const { field, palette: copies, active } of fields) {
      for (const [source, copy] of copies) if (!active || !palette.includes(source)) {
        copy.cancel(); copies.delete(source);
      }
      if (active) for (const source of palette) {
        if (!(source.effect instanceof KeyframeEffect)) continue;
        let copy = copies.get(source);
        if (!copy) {
          copy = field.animate(source.effect.getKeyframes(), {
            ...source.effect.getTiming(), fill: 'both', pseudoElement: source.effect.pseudoElement,
          });
          copies.set(source, copy);
        }
        // Hold the source colour even while a new transition is waiting for its first timeline tick.
        alignClock(source, copy);
        if (source.playState === 'paused') copy.pause();
        const local = copy, sourceReady = source.ready, localReady = local.ready;
        const previous = paletteClocks.get(local);
        if (previous?.sourceReady !== sourceReady || previous.localReady !== localReady) {
          const clocks = { sourceReady, localReady };
          paletteClocks.set(local, clocks);
          void Promise.all([sourceReady, localReady]).then(() => {
            if (paletteClocks.get(local) === clocks && copies.get(source) === local &&
              field.isConnected && wallpaper.getAnimations({ subtree: true }).includes(source)) {
              alignClock(source, local);
              if (source.playState === 'paused') local.pause();
            }
          }, error => {
            if (!(error instanceof DOMException && error.name === 'AbortError')) console.warn('Wallpaper palette synchronization failed.', error);
          });
        }
      }
    }
  }
  function update(): void {
    pending = 0;
    for (const [frame, entry] of windows) if (!shell.contains(frame) || !frame.matches('.garment-product, .outfit-board')) {
      resized.unobserve(frame); intersected.unobserve(frame); visible.delete(frame);
      for (const copy of entry.palette.values()) copy.cancel();
      entry.field.remove(); windows.delete(frame);
    }
    for (const frame of shell.querySelectorAll<HTMLElement>('.garment-product, .outfit-board')) {
      if (!windows.has(frame)) {
        const field = document.createElement('span');
        field.className = 'garment-wallpaper';
        field.setAttribute('aria-hidden', 'true');
        const perlin = document.createElement('span');
        perlin.className = 'garment-wallpaper-perlin';
        field.append(perlin);
        frame.prepend(field); windows.set(frame, { field, palette: new Map() });
        resized.observe(frame); intersected.observe(frame);
      }
    }
    const viewport = wallpaper.getBoundingClientRect();
    const animation = drift(wallpaper);
    const geometry = [...windows].map(([frame, entry]) => ({
      ...entry, box: visible.has(frame) ? frame.getBoundingClientRect() : undefined,
      borderLeft: visible.has(frame) ? frame.clientLeft : 0,
      borderTop: visible.has(frame) ? frame.clientTop : 0,
    }));
    for (const { field, box, borderLeft, borderTop } of geometry) {
      // Use viewport coordinates, not a separate gradient fitted to each card.
      if (box) {
        field.style.left = `${viewport.left - box.left - borderLeft}px`;
        field.style.top = `${viewport.top - box.top - borderTop}px`;
        field.style.width = `${viewport.width}px`;
        field.style.height = `${viewport.height}px`;
      }
      field.style.display = box ? '' : 'none';
      field.dataset.paused = wallpaper.dataset.paused;
    }
    const painted = geometry.filter(entry => entry.box).map(entry => ({
      ...entry, local: drift(entry.field),
    }));
    for (const { field, local } of painted) {
      if (animation && local) {
        alignClock(animation, local);
        const sourceReady = animation.ready, localReady = local.ready;
        const previous = driftClocks.get(local);
        if (previous?.source !== animation || previous.sourceReady !== sourceReady || previous.localReady !== localReady) {
          const clocks = { source: animation, sourceReady, localReady };
          driftClocks.set(local, clocks);
          // Pending CSS play tasks can replace the provisional clock on their first tick.
          void Promise.all([sourceReady, localReady]).then(() => {
            if (driftClocks.get(local) === clocks && field.isConnected && drift(wallpaper) === animation && drift(field) === local) alignClock(animation, local);
          }, error => {
            if (!(error instanceof DOMException && error.name === 'AbortError')) console.warn('Wallpaper drift synchronization failed.', error);
          });
        }
      }
    }
    synchronizePalette();
  }
  new MutationObserver(schedule).observe(shell, { childList: true, subtree: true });
  const settings = new MutationObserver(() => {
    // A next-frame geometry update is too late: inherited targets can paint before their transition copy.
    synchronizePalette();
    schedule();
  });
  settings.observe(shell, { attributes: true, attributeFilter: ['style'] });
  if (shell.parentElement) settings.observe(shell.parentElement, { attributes: true, attributeFilter: ['style'] });
  settings.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'data-theme'] });
  resized.observe(shell);
  window.addEventListener('resize', schedule);
  window.addEventListener('scroll', schedule, true);
  document.addEventListener('visibilitychange', schedule);
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', schedule);
  schedule();
}

export function createPreviewWallpaper(shell: HTMLElement, notify: (message: string) => void) {
  const wallpaper = document.createElement('div');
  wallpaper.className = 'ambient-wallpaper';
  wallpaper.setAttribute('aria-hidden', 'true');
  const perlin = document.createElement('div');
  perlin.className = 'ambient-perlin';
  wallpaper.append(perlin);
  shell.prepend(wallpaper);
  const cache = new Map<string, string[]>();
  let generation = 0;
  let release = () => {};
  const reset = () => {
    wallpaper.dataset.source = 'default';
    for (const name of ['a', 'b', 'c']) shell.style.removeProperty(`--preview-target-${name}`);
  };
  reset();

  const grainFailed = (error: unknown) => {
    console.warn('Wallpaper grain could not be prepared.', error);
    notify('Wallpaper grain unavailable. The gradient remains available.');
  };
  try {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 256;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Local grain processing is unavailable.');
    const texture = context.createImageData(256, 256);
    for (let i = 0; i < texture.data.length; i += 4) {
      const gaussian = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
      const value = Math.max(0, Math.min(255, Math.round(128 + gaussian * 32)));
      texture.data[i] = texture.data[i + 1] = texture.data[i + 2] = value;
      texture.data[i + 3] = 255;
    }
    context.putImageData(texture, 0, 0);
    void installTexture(shell, canvas, '--ambient-grain').catch(grainFailed);
  } catch (error) {
    grainFailed(error);
  }
  const perlinFailed = (error: unknown) => {
    console.warn('Wallpaper Perlin noise could not be prepared.', error);
    notify('Perlin noise unavailable. The gradient and grain remain available.');
  };
  try {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 256;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Local Perlin processing is unavailable.');
    const texture = context.createImageData(256, 256);
    const noise = createPerlinNoise();
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const nx = x / 32, ny = y / 32;
      const value = Math.round(128 + 110 * (noise(nx, ny) + .5 * noise(nx * 2, ny * 2) + .25 * noise(nx * 4, ny * 4)) / 1.75);
      const index = (y * 256 + x) * 4;
      texture.data[index] = texture.data[index + 1] = texture.data[index + 2] = value;
      texture.data[index + 3] = 255;
    }
    context.putImageData(texture, 0, 0);
    void installTexture(shell, canvas, '--ambient-perlin').catch(perlinFailed);
  } catch (error) {
    perlinFailed(error);
  }
  const visibility = () => { wallpaper.dataset.paused = String(document.hidden); };
  document.addEventListener('visibilitychange', visibility);
  visibility();
  garmentWallpaperWindows(shell, wallpaper);

  return {
    show(image: HTMLImageElement | null): void {
      const token = ++generation;
      release();
      if (!image) { reset(); return; }
      const current = () => token === generation && image.isConnected;
      const failed = () => { if (current()) reset(); };
      const loaded = async () => {
        try {
          await image.decode();
          if (!current()) return;
          const source = image.currentSrc || image.src;
          let colors = cache.get(source);
          if (!colors) {
            colors = photoColors(image);
            if (cache.size >= 64) cache.delete(cache.keys().next().value!);
            cache.set(source, colors);
          }
          for (const [index, name] of ['a', 'b', 'c'].entries()) {
            shell.style.setProperty(`--preview-target-${name}`, colors[Math.round(index * (colors.length - 1) / 2)]!);
          }
          wallpaper.dataset.source = source;
        } catch (error) {
          if (!current()) return;
          reset();
          // Failed photographs already have their own visible image-unavailable message.
          if (image.naturalWidth) {
            console.warn('Preview wallpaper palette could not be sampled.', error);
            notify('Preview colours unavailable. Using the default wallpaper.');
          }
        }
      };
      image.addEventListener('load', loaded, { once: true });
      image.addEventListener('error', failed, { once: true });
      release = () => {
        image.removeEventListener('load', loaded);
        image.removeEventListener('error', failed);
      };
      if (image.complete) {
        if (image.naturalWidth) void loaded();
        else failed();
      }
    },
  };
}
