import './editorial-ui.css';

type EditorialOptions = {
  opacity: number;
  onOpacityChange: (value: number) => void;
};

const installations = new WeakMap<HTMLElement, (options: EditorialOptions) => void>();

export function setupEditorialUI(root: HTMLElement, options: { opacity: number; onOpacityChange: (value: number) => void }): void {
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
  // Move the original controls rather than replacing their attached handlers.
  actions.append(about, exportData);
  const strength = document.createElement('div');
  strength.className = 'editorial-surface-setting';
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
  panel.append(actions, strength);
  menu.append(toggle, panel);
  header.insertBefore(menu, theme);
  root.classList.add('editorial-ui');

  let onOpacityChange = options.onOpacityChange;
  const applyStrength = (value: number): void => {
    const normalized = Number.isFinite(value) ? Math.min(200, Math.max(0, Math.round(value))) : 100;
    root.style.setProperty('--editorial-surface-strength', String(normalized / 100));
    root.dataset.editorialSurfaceClear = String(normalized === 0);
    range.value = String(normalized);
    range.setAttribute('aria-valuetext', `${normalized}%${normalized === 100 ? ', default' : ''}`);
    output.value = `${normalized}%`;
  };
  const setOpen = (open: boolean, returnFocus = false): void => {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', `${open ? 'Close' : 'Open'} options menu`);
    if (returnFocus) toggle.focus({ preventScroll: true });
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
    if (event.target instanceof Element && event.target.closest('#about-button, #export-data')) {
      // Native dialogs then remember the visible toggle as their return-focus target.
      setOpen(false, true);
    }
  }, { capture: true });
  range.addEventListener('input', () => {
    applyStrength(range.valueAsNumber);
    onOpacityChange(range.valueAsNumber);
  });
  const update = (next: EditorialOptions): void => {
    onOpacityChange = next.onOpacityChange;
    applyStrength(next.opacity);
  };
  installations.set(root, update);
  update(options);
}
