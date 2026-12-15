import './style.css';
import { wardrobe, getGarment, garmentSvg, recommendations, describeOutfit, type Category, type Mood, type Outfit } from './wardrobe';
import { initialPreferences, loadPreferences, savePreferences, type Preferences } from './storage';
import type { WardrobeStudio } from './studio';

const paths: Record<string, string> = {
  hanger: '<path d="M9 6a3 3 0 1 1 5 2l-2 2v2l9 5a1 1 0 0 1-.5 2h-17a1 1 0 0 1-.5-2l9-5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  sparkle: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z"/><path d="m20 2 .7 1.8L23 5l-2.3.8L20 8l-.8-2.2L17 5l2.2-1.2Z"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
  moon: '<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>',
  rotate: '<path d="M3 11a9 9 0 1 1 2.5 7M3 4v7h7"/>',
  left: '<path d="m14 6-6 6 6 6"/>',
  right: '<path d="m10 6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
};
const icon = (name: string, extra = ''): string => `<svg ${extra} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
const app = document.querySelector<HTMLDivElement>('#app')!;
let preferences: Preferences;
let storageNotice = '';
try {
  preferences = loadPreferences(window.localStorage);
} catch (error) {
  console.warn('Wardrobe preferences could not be loaded.', error);
  preferences = initialPreferences();
  storageNotice = 'Your saved wardrobe could not be read. Showing the starter outfit; saving will replace unreadable data.';
}
let studio: WardrobeStudio | undefined;
let category: 'all' | Category = 'all';
let mood: Mood = 'all';
let search = '';
let locked: { category: Category; id: string } | undefined;
let view: 'studio' | 'saved' = 'studio';
let recommendationIndex = 0;
let spinning = false;
let toastTimer: ReturnType<typeof setTimeout>;

app.innerHTML = `
  <a class="skip-link" href="#wardrobe">Skip to wardrobe</a>
  <aside class="rail" aria-label="Quick navigation">
    <a class="monogram" href="./" aria-label="Valet de chambre home">v<span>.</span></a>
    <button class="rail-button active" data-nav="studio" aria-label="Wardrobe studio" title="Wardrobe studio">${icon('hanger')}</button>
    <button class="rail-button" data-nav="saved" aria-label="Saved outfits" title="Saved outfits">${icon('heart')}</button>
    <span class="rail-spacer"></span>
    <button class="rail-button" id="about-button" aria-label="About this wardrobe" title="About this wardrobe">${icon('info')}</button>
    <div class="rail-bottom">V1</div>
  </aside>
  <div class="shell">
    <header class="topbar">
      <a class="wordmark" href="./">valet de chambre<span>THE PERSONAL WARDROBE</span></a>
      <nav class="tabs" aria-label="Main navigation">
        <button data-nav="studio" class="selected" aria-current="page">Wardrobe studio</button>
        <button data-nav="saved">Saved outfits <span id="saved-count">0</span></button>
      </nav>
      <button id="theme" class="icon-button theme-button" aria-label="Switch to dark theme">${icon('sun')}${icon('moon')}</button>
    </header>
    <main>
      <div id="storage-notice" class="notice" role="status" hidden></div>
      <section class="page-heading">
        <div><p class="eyebrow"><span class="live-dot"></span> A LITTLE LESS “WHAT TO WEAR?”</p>
        <h1>Your everyday,<br class="mobile-break"> <em>well dressed.</em></h1>
        <p class="intro">Good outfits start with what you already own.</p></div>
        <div class="collection-note"><span class="collection-number">07</span><span>pieces in your wardrobe<br><strong>10 possibilities. All you.</strong></span></div>
      </section>
      <div id="studio-view">
        <div class="workspace">
          <section class="wardrobe panel" id="wardrobe" tabindex="-1" aria-labelledby="wardrobe-title">
            <div class="section-heading"><div><p class="eyebrow">THE COLLECTION</p><h2 id="wardrobe-title">Your wardrobe <span>07</span></h2></div>${icon('grid')}</div>
            <label class="search">${icon('search')}<input id="search" type="search" placeholder="Find a piece..." aria-label="Search wardrobe"></label>
            <div class="filters" role="group" aria-label="Filter garments">
              <button data-category="all" aria-pressed="true">All pieces <span>7</span></button>
              <button data-category="top" aria-pressed="false">Tops <span>5</span></button>
              <button data-category="bottom" aria-pressed="false">Bottoms <span>2</span></button>
            </div>
            <p class="small-muted inventory-hint">Select a piece to try it on.</p>
            <div class="garment-grid" id="garments"></div>
            <div class="inventory-footer">${icon('lock')} Your clothes. No shopping required.</div>
          </section>
          <section class="fitting-room panel" aria-labelledby="fitting-title">
            <div class="fitting-heading"><div><p class="eyebrow">THE FITTING ROOM</p><h2 id="fitting-title">Make it yours.</h2></div><span class="three-badge"><span></span> LIVE 3D</span></div>
            <div class="stage" id="stage">
              <div class="stage-word" aria-hidden="true">VALET</div>
              <div class="stage-corner">YOUR VIRTUAL<br>STYLE COMPANION</div>
              <div id="canvas-host"></div>
              <div id="webgl-fallback" class="webgl-fallback" hidden><div id="fallback-garments"></div><strong>3D preview unavailable</strong><p id="fallback-reason"></p></div>
              <div class="stage-caption"><span class="small-dot"></span> STYLIZED GARMENT MODELS · NOT A FIT SIMULATION</div>
            </div>
            <div class="viewer-toolbar" role="group" aria-label="3D preview controls">
              <div class="view-presets"><button id="front">Front</button><button id="back">Back</button></div>
              <div class="rotation-controls">
                <button class="icon-button" id="rotate-left" aria-label="Rotate mannequin left">${icon('left')}</button>
                <button class="icon-button" id="spin" aria-label="Auto-rotate mannequin" aria-pressed="false">${icon('rotate')}</button>
                <button class="icon-button" id="rotate-right" aria-label="Rotate mannequin right">${icon('right')}</button>
              </div>
              <div class="zoom-controls"><button class="icon-button" id="zoom-in" aria-label="Zoom in">${icon('plus')}</button><button class="icon-button" id="zoom-out" aria-label="Zoom out">${icon('minus')}</button><button class="text-button" id="reset-view">Reset</button></div>
            </div>
            <p class="viewer-hint">Drag to look around <span>·</span> Scroll to zoom <span>·</span> Or use the buttons above</p>
            <div class="wearing"><span class="eyebrow">ON THE MANNEQUIN</span><div id="wearing-items"></div></div>
          </section>
          <aside class="stylist panel" aria-labelledby="stylist-title">
            <div class="stylist-mark">${icon('sparkle')}</div><p class="eyebrow">A FRESH PERSPECTIVE</p><h2 id="stylist-title">Your wardrobe.<br> <em>New possibilities.</em></h2>
            <p class="stylist-intro">A few thoughtful pairings, made from your own collection.</p>
            <label class="mood-label" for="mood">DRESSING FOR</label>
            <select id="mood"><option value="all">Any kind of day</option><option value="everyday">Everyday easy</option><option value="minimal">Keep it minimal</option><option value="statement">A little statement</option></select>
            <label class="lock-option"><input id="lock-piece" type="checkbox"> Keep my selected top</label>
            <article id="recommendation"></article>
            <div class="recommendation-actions"><button id="try-look" class="primary-button">${icon('sparkle')} Try this pairing ${icon('arrow')}</button><button id="next-look" class="secondary-button">Another idea ${icon('rotate')}</button></div>
            <div class="stylist-footnote">${icon('info')} Color & silhouette suggestions, not AI-generated or occasion guarantees.</div>
          </aside>
        </div>
        <section class="outfit-strip panel" aria-labelledby="current-title"><div><p class="eyebrow">THE LOOK YOU'RE BUILDING</p><h2 id="current-title"></h2><p id="current-description"></p></div><button id="save-look" class="primary-button">${icon('heart')} Save this outfit</button></section>
      </div>
      <section id="saved-view" class="panel saved-view" hidden aria-labelledby="saved-title"><div class="section-heading"><div><p class="eyebrow">YOUR SHORTLIST</p><h2 id="saved-title">Good looks, kept.</h2></div><button id="export-looks" class="secondary-button">${icon('download')} Export outfits</button></div><p class="small-muted">Saved on this browser only. Export a copy to keep a backup.</p><div id="saved-grid"></div></section>
      <footer><span>valet de chambre<span class="footer-divider">/</span>A wardrobe with a little perspective.</span><button class="text-button" id="how-button">How this works ${icon('arrow')}</button></footer>
    </main>
  </div>
  <div class="toast" id="toast" role="status" hidden></div>
  <dialog id="about-dialog" aria-labelledby="about-title"><button class="icon-button close-dialog" aria-label="Close information">${icon('close')}</button><p class="eyebrow">CONSIDER THIS YOUR FIRST FITTING</p><h2 id="about-title">A little wardrobe,<br>a lot of possibility.</h2><p>V1 starts with the seven pieces you supplied: five long-sleeve crew-neck tops (L), washed blue jeans, and black cargo trousers. Other clothes, shoes, and accessories shown on the reference models are not in your inventory.</p><p>The mannequin wears original, procedural 3D meshes inspired by those garments: sleeves, collars, wide denim legs, and cargo pockets are actual geometry. You can turn the outfit around, not just view a flat image.</p><p><strong>This is a stylized approximation.</strong> Back views, fabric, exact colors, body proportions, and drape are inferred. This is not a personal likeness, body scan, size recommendation, or accurate fit prediction. Garment sizing is deliberately deferred.</p><p>Pairings use a small, explainable color-and-silhouette rule set. Everything runs in your browser: no account, analytics, photo uploads, or AI service. Saved outfits stay in this browser; clearing its data removes them. New garments are added to the site's reviewed inventory by updating the repository.</p><p class="small-muted">Product references remain local; the public site uses original illustrations and 3D approximations, not the supplied marketplace photos.</p><button class="primary-button close-dialog-button">Back to the fitting room ${icon('arrow')}</button></dialog>`;

function notify(message: string): void {
  const toast = document.querySelector<HTMLElement>('#toast')!;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 4500);
}

function persist(): void {
  try {
    savePreferences(window.localStorage, preferences);
  } catch (error) {
    console.warn('Wardrobe preferences could not be saved.', error);
    const notice = document.querySelector<HTMLElement>('#storage-notice')!;
    notice.textContent = 'Browser storage is unavailable or full. Changes work for this visit only; export saved outfits before leaving.';
    notice.hidden = false;
  }
}

function renderGarments(): void {
  const items = wardrobe.filter((item) => (category === 'all' || item.category === category)
    && `${item.name} ${item.detail}`.toLowerCase().includes(search.toLowerCase()));
  document.querySelector('#garments')!.innerHTML = items.length ? items.map((item) => {
    const selected = (item.category === 'top' ? preferences.outfit.topId : preferences.outfit.bottomId) === item.id;
    return `<button class="garment-card ${selected ? 'is-wearing' : ''}" data-garment="${item.id}" aria-pressed="${selected}" aria-label="Wear ${item.name}">
      <div class="garment-art ${item.category}">${garmentSvg(item)}<span class="garment-type">${item.category === 'top' ? 'TOP' : 'BOTTOM'}</span>${selected ? `<span class="selected-check">${icon('check')}</span>` : ''}</div>
      <div class="garment-info"><span class="swatch" style="--swatch:${item.color}"></span><strong>${item.name}</strong><span>${item.category === 'top' ? 'Long sleeve · L' : item.model === 'jeans' ? 'Wide-leg denim' : 'Straight-leg utility'}</span></div></button>`;
  }).join('') : '<p class="empty-state">No pieces match. Try another search or filter.</p>';
}

function renderRecommendation(): void {
  const choices = recommendations(mood, locked);
  recommendationIndex = choices.length ? recommendationIndex % choices.length : 0;
  const look = choices[recommendationIndex];
  const tryButton = document.querySelector<HTMLButtonElement>('#try-look')!;
  const nextButton = document.querySelector<HTMLButtonElement>('#next-look')!;
  tryButton.disabled = nextButton.disabled = !look;
  document.querySelector('#recommendation')!.innerHTML = look ? `<div class="pairing-preview">${garmentSvg(getGarment(look.topId))}${icon('plus')}${garmentSvg(getGarment(look.bottomId))}</div><div class="pairing-kicker"><span>PAIRING ${String(recommendationIndex + 1).padStart(2, '0')} / ${String(choices.length).padStart(2, '0')}</span><span>CURATED</span></div><h3>${look.title}</h3><p>${look.reason}</p>` : '<div class="no-pairing"><h3>No matching pairings.</h3><p>Try a different mood or unlock your top to explore more of your wardrobe.</p></div>';
}

function renderOutfit(): void {
  const look = describeOutfit(preferences.outfit);
  document.querySelector('#current-title')!.textContent = look.title;
  document.querySelector('#current-description')!.textContent = `${getGarment(look.topId).name} + ${getGarment(look.bottomId).name}`;
  document.querySelector('#wearing-items')!.innerHTML = [getGarment(look.topId), getGarment(look.bottomId)].map((item) => `<span><i class="swatch" style="--swatch:${item.color}"></i>${item.name}</span>`).join('');
  document.querySelector('#fallback-garments')!.innerHTML = garmentSvg(getGarment(look.topId)) + garmentSvg(getGarment(look.bottomId));
  const saved = preferences.saved.some((item) => item.topId === look.topId && item.bottomId === look.bottomId);
  const saveButton = document.querySelector<HTMLButtonElement>('#save-look')!;
  saveButton.innerHTML = `${icon(saved ? 'check' : 'heart')} ${saved ? 'Outfit saved' : 'Save this outfit'}`;
  saveButton.disabled = saved;
  studio?.setOutfit(preferences.outfit);
  renderGarments();
}

function wear(outfit: Outfit): void {
  preferences.outfit = { topId: outfit.topId, bottomId: outfit.bottomId };
  if (locked) locked.id = outfit.topId;
  renderOutfit();
  renderRecommendation();
  persist();
}

function renderSaved(): void {
  document.querySelector('#saved-count')!.textContent = String(preferences.saved.length);
  document.querySelector<HTMLButtonElement>('#export-looks')!.disabled = preferences.saved.length === 0;
  document.querySelector('#saved-grid')!.innerHTML = preferences.saved.length ? preferences.saved.map((look) => `<article class="saved-card"><div class="saved-art">${garmentSvg(getGarment(look.topId))}${garmentSvg(getGarment(look.bottomId))}</div><h3>${describeOutfit(look).title}</h3><p>${getGarment(look.topId).name}<br>${getGarment(look.bottomId).name}</p><div><button class="secondary-button" data-wear-saved="${look.id}">Wear this ${icon('arrow')}</button><button class="icon-button" data-remove="${look.id}" aria-label="Remove ${describeOutfit(look).title} from saved outfits">${icon('close')}</button></div></article>`).join('')
    : `<div class="saved-empty">${icon('heart')}<h3>A good outfit is worth remembering.</h3><p>Try a pairing in the studio, then save it here for another day.</p><button class="primary-button" data-nav="studio">Explore your wardrobe ${icon('arrow')}</button></div>`;
}

function navigate(next: typeof view): void {
  view = next;
  document.querySelector<HTMLElement>('#studio-view')!.hidden = view !== 'studio';
  document.querySelector<HTMLElement>('#saved-view')!.hidden = view !== 'saved';
  document.querySelectorAll<HTMLButtonElement>('[data-nav]').forEach((button) => {
    const active = button.dataset.nav === view;
    button.classList.toggle('selected', active);
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  if (view === 'saved') {
    studio?.setSpinning(false);
    renderSaved();
  }
}

app.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
  if (!button) return;
  if (button.dataset.nav) navigate(button.dataset.nav as typeof view);
  if (button.dataset.category) {
    category = button.dataset.category as typeof category;
    document.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((filter) => filter.setAttribute('aria-pressed', String(filter.dataset.category === category)));
    renderGarments();
  }
  if (button.dataset.garment) {
    const item = getGarment(button.dataset.garment);
    wear({ ...preferences.outfit, [item.category === 'top' ? 'topId' : 'bottomId']: item.id });
  }
  if (button.dataset.wearSaved) {
    const look = preferences.saved.find((saved) => saved.id === button.dataset.wearSaved);
    if (look) { wear(look); navigate('studio'); notify('Your saved outfit is on the mannequin.'); }
  }
  if (button.dataset.remove) {
    preferences.saved = preferences.saved.filter((look) => look.id !== button.dataset.remove);
    persist();
    renderSaved();
    renderOutfit();
    notify('Outfit removed from this browser.');
  }
});

document.querySelector('#search')!.addEventListener('input', (event) => {
  search = (event.target as HTMLInputElement).value;
  renderGarments();
});
document.querySelector('#mood')!.addEventListener('change', (event) => {
  mood = (event.target as HTMLSelectElement).value as Mood;
  recommendationIndex = 0;
  renderRecommendation();
});
document.querySelector('#lock-piece')!.addEventListener('change', (event) => {
  locked = (event.target as HTMLInputElement).checked ? { category: 'top', id: preferences.outfit.topId } : undefined;
  recommendationIndex = 0;
  renderRecommendation();
});
document.querySelector('#next-look')!.addEventListener('click', () => { recommendationIndex++; renderRecommendation(); });
document.querySelector('#try-look')!.addEventListener('click', () => {
  const look = recommendations(mood, locked)[recommendationIndex];
  if (look) { wear(look); notify(`Now wearing: ${look.title}.`); }
});
document.querySelector('#save-look')!.addEventListener('click', () => {
  if (preferences.saved.some((look) => look.topId === preferences.outfit.topId && look.bottomId === preferences.outfit.bottomId)) return;
  preferences.saved.push({ ...preferences.outfit, id: `${preferences.outfit.topId}--${preferences.outfit.bottomId}` });
  persist();
  renderSaved();
  renderOutfit();
  notify('Outfit added to your saved looks.');
});
document.querySelector('#export-looks')!.addEventListener('click', () => {
  const data = { version: 1, exportedAt: new Date().toISOString(), outfits: preferences.saved.map((look) => ({ ...look, top: getGarment(look.topId).name, bottom: getGarment(look.bottomId).name })) };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'valet-saved-outfits.json';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notify('Your outfit backup was requested from the browser.');
});
function applyTheme(): void {
  document.documentElement.dataset.theme = preferences.theme;
  document.querySelector('#theme')!.setAttribute('aria-label', `Switch to ${preferences.theme === 'light' ? 'dark' : 'light'} theme`);
}
document.querySelector('#theme')!.addEventListener('click', () => {
  preferences.theme = preferences.theme === 'light' ? 'dark' : 'light';
  applyTheme();
  persist();
});
const dialog = document.querySelector<HTMLDialogElement>('#about-dialog')!;
for (const selector of ['#about-button', '#how-button']) document.querySelector(selector)!.addEventListener('click', () => dialog.showModal());
for (const selector of ['.close-dialog', '.close-dialog-button']) document.querySelector(selector)!.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });

const viewerButtons = ['front', 'back', 'rotate-left', 'rotate-right', 'spin', 'zoom-in', 'zoom-out', 'reset-view'];
viewerButtons.forEach((id) => { document.querySelector<HTMLButtonElement>(`#${id}`)!.disabled = true; });
document.querySelector('#front')!.addEventListener('click', () => studio?.setView(false));
document.querySelector('#back')!.addEventListener('click', () => studio?.setView(true));
document.querySelector('#rotate-left')!.addEventListener('click', () => studio?.rotate(-Math.PI / 6));
document.querySelector('#rotate-right')!.addEventListener('click', () => studio?.rotate(Math.PI / 6));
document.querySelector('#zoom-in')!.addEventListener('click', () => studio?.zoom(-0.4));
document.querySelector('#zoom-out')!.addEventListener('click', () => studio?.zoom(0.4));
document.querySelector('#reset-view')!.addEventListener('click', () => studio?.reset());
document.querySelector('#spin')!.addEventListener('click', () => {
  const started = studio?.setSpinning(!spinning);
  if (!started && window.matchMedia('(prefers-reduced-motion: reduce)').matches) notify('Auto-rotate is off because reduced motion is enabled. Use the rotation buttons instead.');
});
const host = document.querySelector<HTMLElement>('#canvas-host')!;
host.addEventListener('spinchange', (event) => {
  spinning = (event as CustomEvent<boolean>).detail;
  document.querySelector('#spin')!.setAttribute('aria-pressed', String(spinning));
});
function showFallback(message: string): void {
  document.querySelector<HTMLElement>('#webgl-fallback')!.hidden = false;
  document.querySelector('#fallback-reason')!.textContent = message;
  document.querySelector<HTMLElement>('.three-badge')!.textContent = '2D PREVIEW';
  viewerButtons.forEach((id) => { document.querySelector<HTMLButtonElement>(`#${id}`)!.disabled = true; });
}
applyTheme();
renderOutfit();
renderRecommendation();
renderSaved();
if (storageNotice) {
  const notice = document.querySelector<HTMLElement>('#storage-notice')!;
  notice.textContent = storageNotice;
  notice.hidden = false;
}
void import('./studio').then(({ WardrobeStudio }) => {
  studio = new WardrobeStudio(host, showFallback);
  studio.setOutfit(preferences.outfit);
  viewerButtons.forEach((id) => { document.querySelector<HTMLButtonElement>(`#${id}`)!.disabled = false; });
}).catch((error: unknown) => {
  console.warn('The 3D wardrobe could not start.', error);
  showFallback('WebGL is not available in this browser. You can still build, explore, and save outfits using the illustrated preview.');
});
window.addEventListener('pagehide', (event) => {
  if (!event.persisted) studio?.dispose();
  else studio?.setSpinning(false);
});
