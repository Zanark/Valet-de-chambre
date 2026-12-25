import './editorial-ui.css';
import { readReleaseDate } from './release-date';

type EditorialOptions = {
  opacity: number;
  onOpacityChange: (value: number) => void;
  perlinStrength: number;
  onPerlinChange: (value: number) => void;
  garmentTransparency: number;
  onGarmentTransparencyChange: (value: number) => void;
};

const installations = new WeakMap<HTMLElement, (options: EditorialOptions) => void>();

export function setupEditorialUI(root: HTMLElement, options: EditorialOptions): void {
  const installed = installations.get(root);
  if (installed) {
    installed(options);
    return;
  }

  const header = root.querySelector<HTMLElement>('.header-tools');
  const about = root.querySelector<HTMLButtonElement>('#about-button');
  const exportData = root.querySelector<HTMLButtonElement>('#export-data');
  const theme = root.querySelector<HTMLButtonElement>('#theme');
  if (!header || !about || !exportData || !theme) {
    throw new Error('Editorial UI requires the existing header tools and action buttons.');
  }

  const document = root.ownerDocument;
  const menu = document.createElement('div');
  menu.className = 'editorial-menu';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'editorial-menu-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open options menu');
  toggle.innerHTML = '<span aria-hidden="true"><i></i><i></i><i></i></span>';
  const panel = document.createElement('section');
  panel.className = 'editorial-menu-panel';
  let suffix = 1;
  while (document.getElementById(`editorial-options-${suffix}`)) suffix += 1;
  panel.id = `editorial-options-${suffix}`;
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Magazine options');
  toggle.setAttribute('aria-controls', panel.id);

  const actions = document.createElement('div');
  actions.className = 'editorial-menu-actions';
  const releaseDate = document.createElement('p');
  releaseDate.className = 'editorial-menu-release-date';
  releaseDate.setAttribute('role', 'status');
  releaseDate.textContent = 'Last deployed: checking…';
  const repository = document.createElement('a');
  repository.id = 'repository-link';
  repository.href = 'https://github.com/Zanark/Valet-de-chambre';
  repository.target = '_blank';
  repository.rel = 'noopener noreferrer';
  repository.textContent = 'GitHub repository';
  repository.setAttribute('aria-label', 'GitHub repository (opens in a new tab)');
  // Move the original controls rather than replacing their attached handlers.
  actions.append(releaseDate, about);
  const tutorial = root.querySelector<HTMLButtonElement>('#tutorial-start');
  if (tutorial) actions.append(tutorial);
  actions.append(exportData, repository);
  const strength = document.createElement('div');
  strength.className = 'editorial-surface-setting editorial-glass-setting';
  const rangeId = `${panel.id}-strength`;
  strength.innerHTML = `
    <div class="editorial-surface-heading">
      <label for="${rangeId}">Glass opacity strength</label>
      <output for="${rangeId}"></output>
    </div>
    <input id="${rangeId}" name="surfaceStrength" type="range" min="0" max="200" step="1" aria-describedby="${rangeId}-help">
    <p id="${rangeId}-help">100% is the default. 200% doubles each default glass tint and opacity, capped at fully opaque. Text and photographs stay unchanged. Reduced transparency and high contrast take priority.</p>`;
  const range = strength.querySelector<HTMLInputElement>('input')!;
  const output = strength.querySelector<HTMLOutputElement>('output')!;
  const noise = document.createElement('div');
  noise.className = 'editorial-surface-setting editorial-perlin-setting';
  const noiseId = `${panel.id}-perlin`;
  noise.innerHTML = `
    <div class="editorial-surface-heading">
      <label for="${noiseId}">Perlin noise strength</label>
      <output for="${noiseId}"></output>
    </div>
    <input id="${noiseId}" name="perlinStrength" type="range" min="0" max="100" step="1" aria-describedby="${noiseId}-help">
    <p id="${noiseId}-help">Soft, cloud-like wallpaper texture. 35% is the default; 0% switches it off. High contrast and reduced transparency take priority.</p>`;
  const noiseRange = noise.querySelector<HTMLInputElement>('input')!;
  const noiseOutput = noise.querySelector<HTMLOutputElement>('output')!;
  const backing = document.createElement('div');
  backing.className = 'editorial-surface-setting editorial-garment-setting';
  const backingId = `${panel.id}-garment`;
  backing.innerHTML = `
    <div class="editorial-surface-heading">
      <label for="${backingId}">Garment background transparency</label>
      <output for="${backingId}"></output>
    </div>
    <input id="${backingId}" name="garmentTransparency" type="range" min="0" max="200" step="1" aria-describedby="${backingId}-help">
    <p id="${backingId}-help">Reveal the wallpaper behind generated garments and garment boards, not the card underneath. 0% is opaque grainy white; 100% is halfway; 200% is fully transparent. Clothes, white contours, card labels, model photographs and your local photo overrides stay unchanged. High contrast and reduced transparency take priority.</p>`;
  const backingRange = backing.querySelector<HTMLInputElement>('input')!;
  const backingOutput = backing.querySelector<HTMLOutputElement>('output')!;
  panel.append(actions, strength, noise, backing);
  menu.append(toggle, panel);
  header.insertBefore(menu, theme);
  root.classList.add('editorial-ui');

  let onOpacityChange = options.onOpacityChange;
  let onPerlinChange = options.onPerlinChange;
  let onGarmentTransparencyChange = options.onGarmentTransparencyChange;
  const applyBacking = (value: number): void => {
    const normalized = Number.isFinite(value) ? Math.min(200, Math.max(0, Math.round(value))) : 0;
    root.style.setProperty('--garment-backing-opacity', String(1 - normalized / 200));
    root.style.setProperty('--garment-wallpaper-display', normalized === 0 ? 'none' : 'block');
    backingRange.value = String(normalized);
    backingRange.setAttribute('aria-valuetext', `${normalized}% on a 0 to 200% scale${normalized === 0 ? ', opaque' : normalized === 200 ? ', fully transparent' : normalized === 100 ? ', halfway transparent' : ''}`);
    backingOutput.value = `${normalized}%`;
  };
  const applyPerlin = (value: number): void => {
    const normalized = Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value))) : 35;
    root.style.setProperty('--perlin-strength', String(normalized / 100));
    noiseRange.value = String(normalized);
    noiseRange.setAttribute('aria-valuetext', `${normalized}%${normalized === 0 ? ', off' : normalized === 35 ? ', default' : ''}`);
    noiseOutput.value = `${normalized}%`;
  };
  const applyStrength = (value: number): void => {
    const normalized = Number.isFinite(value) ? Math.min(200, Math.max(0, Math.round(value))) : 100;
    root.style.setProperty('--editorial-surface-strength', String(normalized / 100));
    root.dataset.editorialSurfaceClear = String(normalized === 0);
    range.value = String(normalized);
    range.setAttribute('aria-valuetext', `${normalized}%${normalized === 100 ? ', default' : ''}`);
    output.value = `${normalized}%`;
  };
  let requestedReleaseDate = false;
  const setOpen = (open: boolean, returnFocus = false): void => {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', `${open ? 'Close' : 'Open'} options menu`);
    if (returnFocus) toggle.focus({ preventScroll: true });
    if (open && !requestedReleaseDate) {
      requestedReleaseDate = true;
      void readReleaseDate().then(release => {
        if (!release) {
          releaseDate.textContent = 'Last deployed: unavailable';
          return;
        }
        const time = document.createElement('time');
        time.dateTime = release.date.toISOString();
        const inIndia = new Intl.DateTimeFormat('en-GB', {
          day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
          timeZone: 'Asia/Kolkata',
        }).format(release.date);
        time.textContent = `${inIndia} IST`;
        releaseDate.replaceChildren(release.kind === 'deployed' ? 'Last deployed: ' : 'Release built: ', time);
      });
    }
  };
  toggle.addEventListener('click', () => setOpen(panel.hidden));
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false, true);
    } else if (event.target === toggle && event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      about.focus();
    }
  });
  menu.addEventListener('focusout', event => {
    if (!(event.relatedTarget instanceof Node) || !menu.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener('pointerdown', event => {
    if (!panel.hidden && event.target instanceof Node && !menu.contains(event.target)) setOpen(false);
  });
  panel.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('#about-button, #export-data, #tutorial-start')) {
      // Native dialogs then remember the visible toggle as their return-focus target.
      setOpen(false, true);
    }
  }, { capture: true });
  range.addEventListener('input', () => {
    applyStrength(range.valueAsNumber);
    onOpacityChange(range.valueAsNumber);
  });
  noiseRange.addEventListener('input', () => {
    applyPerlin(noiseRange.valueAsNumber);
    onPerlinChange(noiseRange.valueAsNumber);
  });
  backingRange.addEventListener('input', () => {
    applyBacking(backingRange.valueAsNumber);
    onGarmentTransparencyChange(backingRange.valueAsNumber);
  });
  const update = (next: EditorialOptions): void => {
    onOpacityChange = next.onOpacityChange;
    applyStrength(next.opacity);
    onPerlinChange = next.onPerlinChange;
    applyPerlin(next.perlinStrength);
    onGarmentTransparencyChange = next.onGarmentTransparencyChange;
    applyBacking(next.garmentTransparency);
  };
  installations.set(root, update);
  update(options);
}
