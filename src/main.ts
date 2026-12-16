import './style.css';
import { wardrobe, getGarment, recommendations, describeOutfit, type Category, type Mood, type Outfit } from './wardrobe';
import { initialPreferences, loadPreferences, savePreferences, type Preferences } from './storage';
import { WardrobeTools } from './tools';

const app = document.querySelector<HTMLDivElement>('#app')!;
let tools: WardrobeTools | undefined;
const asset = (name: string): string => `${import.meta.env.BASE_URL}editorial/${name}.webp`;
const photograph = (name: string, alt: string, options = '', sources = ''): string =>
  `<span class="image-frame"><picture>${sources}<img src="${asset(name)}" alt="${alt}" decoding="async" ${options}></picture><span class="image-failure" hidden>Image unavailable. ${alt || 'The garment name and outfit controls remain available.'}</span></span>`;
const garmentPhoto = (id: string): string => tools?.photoFor(id)
  ? `<span class="image-frame"><img src="${tools.photoFor(id)}" alt="Your local garment photograph" loading="lazy"><span class="image-failure" hidden>Your local garment photo is unavailable.</span></span>`
  : photograph(id, '', 'loading="lazy" width="341" height="512"');
let preferences: Preferences;
let storageNotice = '';
try {
  preferences = loadPreferences(window.localStorage);
} catch (error) {
  console.warn('Wardrobe preferences could not be loaded.', error);
  preferences = initialPreferences();
  storageNotice = 'Your saved wardrobe could not be read. Showing the starter outfit; saving will replace unreadable data.';
}
let category: 'all' | Category = 'all';
let mood: Mood = 'all';
let search = '';
let locked: { category: Category; id: string } | undefined;
let view: 'studio' | 'saved' | 'tools' = 'studio';
let recommendationIndex = 0;
let toastTimer: ReturnType<typeof setTimeout>;

app.innerHTML = `
  <a class="skip-link" href="#wardrobe">Skip to wardrobe</a>
  <section class="cover" id="cover" aria-labelledby="cover-title">
    <div class="cover-photo">${photograph('cover-wide-1536', 'AI-generated editorial: an adult model in an ivory long sleeve and black cargos, posed sculpturally on a stone plinth.', 'srcset="' + asset('cover-wide-768') + ' 768w, ' + asset('cover-wide-1536') + ' 1536w" sizes="100vw" width="1536" height="1024" fetchpriority="high"', '<source media="(max-width: 700px)" srcset="' + asset('cover-mobile-640') + ' 640w, ' + asset('cover-mobile-960') + ' 960w" sizes="100vw" width="960" height="1440">')}</div>
    <div class="cover-shade"></div>
    <div class="cover-topline"><span>THE PERSONAL WARDROBE JOURNAL</span><span>ISSUE 02 &nbsp; / &nbsp; DECEMBER 2026</span></div>
    <h1 id="cover-title">VALET<span>de chambre</span></h1>
    <div class="cover-lines"><p class="eyebrow">THE EVERYDAY ISSUE</p><h2>The art of<br><em>getting<br>dressed.</em></h2><p class="cover-deck">Not more clothes.<br>More imagination.</p><div class="cover-count"><strong>07</strong><span>PIECES.<br>A DIFFERENT POINT OF VIEW.</span></div><a class="cover-enter" href="#issue">OPEN THE ISSUE <span aria-hidden="true">&rarr;</span></a></div>
    <div class="cover-bottom"><span>A NEW POINT OF VIEW ON WHAT YOU OWN.</span><span>AI-GENERATED EDITORIAL &middot; NOT A PERSONAL TRY-ON</span></div>
    <a class="cover-scroll" href="#issue" aria-label="Scroll to the magazine contents">&darr;</a>
  </section>
  <div class="issue-shell" id="issue" tabindex="-1">
    <header class="topbar">
      <a class="wordmark" href="#cover" aria-label="Valet de chambre magazine cover">VALET<span>de chambre</span></a>
      <nav class="tabs" aria-label="Main navigation">
        <button data-nav="studio" class="selected" aria-current="page">The wardrobe</button>
        <button data-nav="saved">Saved outfits <span id="saved-count">0</span></button>
        <button data-nav="tools">Your tools</button>
      </nav>
      <div class="header-tools"><button id="about-button" class="text-button">Editor's note</button><button id="theme" class="theme-button" aria-label="Switch to dark theme"><span aria-hidden="true">&#9728;</span><span aria-hidden="true">&#9790;</span></button></div>
    </header>
    <main>
      <div id="storage-notice" class="notice" role="status" hidden></div>
      <div class="issue-heading"><p class="eyebrow">STYLE IS PERSONAL. START THERE.</p><h2>The everyday <em>edit.</em></h2><p>Seven pieces. Ten pairings. A fresh way to see<br class="desktop-break"> the wardrobe that's already yours.</p><span class="folio" aria-hidden="true">01 / THE EDIT</span></div>
      <div id="studio-view">
        <section class="editorial-spread" aria-labelledby="editorial-title">
          <figure class="editorial-photo">${photograph('story-1200', 'AI-generated fashion editorial: an adult model in lilac and washed blue denim, making an angular pose against architectural shadows.', 'srcset="' + asset('story-640') + ' 640w, ' + asset('story-1200') + ' 1200w" sizes="(max-width: 700px) 100vw, 85vw" width="1200" height="800" loading="lazy"')}<figcaption>THE COLOUR STUDY / 01 <span>AI-GENERATED EDITORIAL</span></figcaption></figure>
          <div class="editorial-copy"><p class="eyebrow">A FRESH PERSPECTIVE</p><h2 id="editorial-title">Wear more.<br><em>Want less.</em></h2><p>Not a new wardrobe. A new way of putting it together. Find the quiet classics, the unexpected contrasts, and the combinations worth repeating.</p><a class="underlined-link" href="#wardrobe">DISCOVER YOUR COLLECTION <span aria-hidden="true">&searr;</span></a><p class="editorial-disclosure">The people and clothing images are AI-generated illustrations of a style direction, not photographs of you or your exact garments. Editorial photographs do not change with your selection.</p></div>
        </section>
        <section class="fashion-story" aria-labelledby="fashion-story-title">
          <div class="fashion-story-photo">${photograph('movement-1600', 'AI-generated editorial: an adult model in brick red and black cargos, holding a dramatic angular dance pose against a charcoal studio.', 'srcset="' + asset('movement-768') + ' 768w, ' + asset('movement-1600') + ' 1600w" sizes="100vw" width="1600" height="900" loading="lazy"')}</div>
          <div class="fashion-story-copy"><p class="eyebrow">THE EXPRESSION ISSUE / 02</p><h2 id="fashion-story-title">Same pieces.<br><em>Different<br>attitude.</em></h2><p>A familiar colour. An unfamiliar pairing.<br>Make a little room for the unexpected.</p><a class="underlined-link" href="#wardrobe">FIND YOUR NEXT COMBINATION <span aria-hidden="true">&rarr;</span></a></div>
          <p class="fashion-story-credit">AN ORIGINAL AI-GENERATED FASHION STORY &mdash; NOT A PERSONAL TRY-ON</p>
        </section>
        <div class="section-rule"><span>THE WARDROBE</span><span>YOUR COLLECTION, CONSIDERED.</span><span>02</span></div>
        <div class="workspace">
          <section class="wardrobe" id="wardrobe" tabindex="-1" aria-labelledby="wardrobe-title">
            <div class="section-heading"><div><p class="eyebrow">THE SEVEN-PIECE COLLECTION</p><h2 id="wardrobe-title">Good things,<br><em>already yours.</em></h2></div><span class="section-number">07</span></div>
            <label class="search"><span aria-hidden="true">&rarr;</span><input id="search" type="search" placeholder="Find a piece..." aria-label="Search wardrobe"></label>
            <div class="filters" role="group" aria-label="Filter garments"><button data-category="all" aria-pressed="true">All pieces <span>7</span></button><button data-category="top" aria-pressed="false">Tops <span>5</span></button><button data-category="bottom" aria-pressed="false">Bottoms <span>2</span></button></div>
            <p class="small-muted inventory-hint">Select a piece to build your pairing. Starter images are generated approximations; your added garment photographs stay local.</p>
            <div class="garment-grid" id="garments"></div>
            <p class="inventory-footer">ONLY WHAT YOU OWN. NO SHOPPING REQUIRED.</p>
          </section>
          <div class="outfit-column">
            <section class="outfit-desk" aria-labelledby="current-title"><div class="desk-heading"><p class="eyebrow">ON YOUR OUTFIT DESK</p><span>THE PAIRING / NOT A FIT PREVIEW</span></div><div class="selected-look" id="selected-look"></div><div class="outfit-caption"><div><h2 id="current-title"></h2><p id="current-description"></p></div><button id="save-look" class="primary-button">Save this outfit <span aria-hidden="true">&hearts;</span></button></div></section>
            <aside class="stylist" aria-labelledby="stylist-title"><div class="stylist-heading"><p class="eyebrow">THE STYLING NOTES</p><h2 id="stylist-title">A good pairing<br>changes <em>everything.</em></h2></div><div class="stylist-controls"><label class="mood-label" for="mood">DRESSING FOR</label><select id="mood"><option value="all">Any kind of day</option><option value="everyday">Everyday easy</option><option value="minimal">Keep it minimal</option><option value="statement">A little statement</option></select><label class="lock-option"><input id="lock-piece" type="checkbox"> Keep my selected top</label></div><article id="recommendation" aria-live="polite"></article><div class="recommendation-actions"><button id="try-look" class="primary-button">Use this pairing <span aria-hidden="true">&rarr;</span></button><button id="next-look" class="secondary-button">Another idea <span aria-hidden="true">&circlearrowright;</span></button></div><p class="stylist-footnote">Authored colour &amp; silhouette suggestions. No live AI, fit prediction or occasion guarantee.</p></aside>
          </div>
        </div>
      </div>
      <section id="saved-view" class="saved-view" hidden aria-labelledby="saved-title"><div class="section-heading"><div><p class="eyebrow">THE PERSONAL ARCHIVE</p><h2 id="saved-title">Good looks,<br><em>kept.</em></h2></div><button id="export-looks" class="secondary-button">Export outfits <span aria-hidden="true">&darr;</span></button></div><p class="small-muted">Saved on this browser only. Export a copy to keep a backup.</p><div id="saved-grid"></div></section>
      <section id="tools-view" hidden aria-label="Private wardrobe tools"></section>
      <footer><a class="footer-wordmark" href="#cover">VALET <em>de chambre</em></a><p>A LITTLE PERSPECTIVE. NOTHING NEW TO BUY.</p><button class="text-button" id="how-button">About this edition <span aria-hidden="true">&nearr;</span></button></footer>
    </main>
  </div>
  <div class="toast" id="toast" role="status" hidden></div>
  <dialog id="about-dialog" aria-labelledby="about-title"><button class="close-dialog" aria-label="Close information">&times;</button><p class="eyebrow">A NOTE FROM THE EDITOR</p><h2 id="about-title">Your wardrobe.<br><em>A new perspective.</em></h2><p>This edition starts with the seven pieces you supplied: five long-sleeve crew-neck tops (L), washed blue jeans and black cargo trousers. Other clothes, shoes and accessories visible in editorial photographs are not inventory.</p><p><strong>AI-generated editorial, not personal try-on.</strong> The realistic people are fictional models. Garment studies approximate the collection; fabric, colour, cut and proportions are not verified reproductions. The editorial images remain fixed when you select clothes. Your selected pairing is shown separately on the outfit desk.</p><p>The 3D clothing direction is parked. This edition does not claim a personal likeness, body scan, size recommendation or accurate fit prediction. Sizing remains deferred.</p><p>Six private tools add a garment-photo board, actual-wear diary, manual daily assistant and calendar, editable palette-and-cut inspiration matching, bounded packing plans and a buy-or-skip comparison. These are transparent local rules, not semantic image understanding, a weather forecast or generated personal try-on.</p><p>Everything runs in your browser: no account, analytics, remote photo uploads or runtime AI service. Your selected photographs are processed locally and kept in this browser's IndexedDB. They do not sync across devices; export the private tools backup and keep it safe. Existing Saved outfits retain their separate export. Clearing browser data can remove both. New owned garments still require a reviewed inventory change; considered purchases are never added automatically.</p><p class="small-muted">Marketplace references remain private. Public images were generated for the earlier magazine edition; no new paid image generation is used by these tools.</p><button class="primary-button close-dialog-button">Back to the issue <span aria-hidden="true">&rarr;</span></button></dialog>`;

app.addEventListener('error', (event) => {
  if (!(event.target instanceof HTMLImageElement)) return;
  const frame = event.target.closest('.image-frame');
  if (!frame) {
    const message = document.createElement('p');
    message.className = 'image-failure';
    message.setAttribute('role', 'alert');
    message.textContent = `Photo unavailable. ${event.target.alt}`;
    event.target.style.display = 'none';
    event.target.after(message);
    return;
  }
  frame?.classList.add('image-failed');
  const message = frame?.querySelector<HTMLElement>('.image-failure');
  if (message) message.hidden = false;
}, true);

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
  document.querySelector('#garments')!.innerHTML = items.length ? items.map((item, index) => {
    const selected = (item.category === 'top' ? preferences.outfit.topId : preferences.outfit.bottomId) === item.id;
    return `<button class="garment-card ${selected ? 'is-wearing' : ''}" data-garment="${item.id}" aria-pressed="${selected}" aria-label="Select ${item.name}"><span class="garment-art">${garmentPhoto(item.id)}<span class="garment-number">${String(index + 1).padStart(2, '0')}</span>${selected ? '<span class="selected-check">SELECTED</span>' : ''}</span><span class="garment-info"><strong>${item.name}</strong><span>${item.category === 'top' ? 'Long sleeve / L' : item.model === 'jeans' ? 'Wide-leg denim / Size unknown' : 'Utility trouser / Size unknown'}</span></span></button>`;
  }).join('') : '<p class="empty-state">No pieces match. Try another search or filter.</p>';
}

function renderRecommendation(): void {
  const choices = recommendations(mood, locked);
  recommendationIndex = choices.length ? recommendationIndex % choices.length : 0;
  const look = choices[recommendationIndex];
  document.querySelector<HTMLButtonElement>('#try-look')!.disabled = !look;
  document.querySelector<HTMLButtonElement>('#next-look')!.disabled = !look;
  document.querySelector('#recommendation')!.innerHTML = look ? `<p class="pairing-kicker">PAIRING ${String(recommendationIndex + 1).padStart(2, '0')} / ${String(choices.length).padStart(2, '0')} &mdash; CURATED</p><h3>${look.title}</h3><p class="pairing-names">${getGarment(look.topId).name} + ${getGarment(look.bottomId).name}</p><p>${look.reason}</p>` : '<div class="no-pairing"><h3>No matching pairings.</h3><p>Try a different mood or unlock your top to explore more of your wardrobe.</p></div>';
}

function renderOutfit(): void {
  const look = describeOutfit(preferences.outfit);
  document.querySelector('#current-title')!.textContent = look.title;
  document.querySelector('#current-description')!.textContent = `${getGarment(look.topId).name} + ${getGarment(look.bottomId).name}`;
  const desk = document.querySelector<HTMLElement>('#selected-look')!;
  desk.dataset.top = look.topId;
  desk.dataset.bottom = look.bottomId;
  desk.innerHTML = [look.topId, look.bottomId].map((id) => `<figure>${garmentPhoto(id)}<figcaption>${getGarment(id).name}</figcaption></figure>`).join('');
  const saved = preferences.saved.some((item) => item.topId === look.topId && item.bottomId === look.bottomId);
  const saveButton = document.querySelector<HTMLButtonElement>('#save-look')!;
  saveButton.innerHTML = `${saved ? 'Outfit saved' : 'Save this outfit'} <span aria-hidden="true">${saved ? '&check;' : '&hearts;'}</span>`;
  saveButton.disabled = saved;
  renderGarments();
}

function wear(outfit: Outfit): void {
  preferences.outfit = { topId: outfit.topId, bottomId: outfit.bottomId };
  if (locked) locked.id = outfit.topId;
  renderOutfit();
  renderRecommendation();
  persist();
  tools?.refresh();
}

function renderSaved(): void {
  document.querySelector('#saved-count')!.textContent = String(preferences.saved.length);
  document.querySelector<HTMLButtonElement>('#export-looks')!.disabled = preferences.saved.length === 0;
  document.querySelector('#saved-grid')!.innerHTML = preferences.saved.length ? preferences.saved.map((look) => `<article class="saved-card"><div class="saved-art">${garmentPhoto(look.topId)}${garmentPhoto(look.bottomId)}</div><p class="eyebrow">FROM YOUR COLLECTION</p><h3>${describeOutfit(look).title}</h3><p>${getGarment(look.topId).name}<br>${getGarment(look.bottomId).name}</p><div class="saved-actions"><button class="secondary-button" data-wear-saved="${look.id}">Use this outfit <span aria-hidden="true">&rarr;</span></button><button class="remove-button" data-remove="${look.id}" aria-label="Remove ${describeOutfit(look).title} from saved outfits">&times;</button></div></article>`).join('')
    : '<div class="saved-empty"><p class="eyebrow">AN ARCHIVE OF YOUR OWN</p><h3>A good outfit is<br><em>worth remembering.</em></h3><p>Build a pairing, then save it for another day.</p><button class="primary-button" data-nav="studio">Explore your wardrobe &rarr;</button></div>';
}

function navigate(next: typeof view): void {
  view = next;
  document.querySelector<HTMLElement>('#studio-view')!.hidden = view !== 'studio';
  document.querySelector<HTMLElement>('#saved-view')!.hidden = view !== 'saved';
  document.querySelector<HTMLElement>('#tools-view')!.hidden = view !== 'tools';
  document.querySelectorAll<HTMLButtonElement>('[data-nav]').forEach((button) => {
    const active = button.dataset.nav === view;
    button.classList.toggle('selected', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  if (view === 'saved') renderSaved();
  if (view === 'tools') tools?.refresh();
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
    if (look) { wear(look); navigate('studio'); notify('Your saved pairing is on the outfit desk.'); }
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
  if (look) { wear(look); notify(`Selected: ${look.title}.`); }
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
for (const anchor of app.querySelectorAll<HTMLAnchorElement>('a[href="#issue"], .skip-link, a[href="#wardrobe"]')) {
  anchor.addEventListener('click', (event) => {
    event.preventDefault();
    navigate('studio');
    document.querySelector<HTMLElement>(anchor.hash)!.focus({ preventScroll: true });
    document.querySelector(anchor.hash)!.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
}
const dialog = document.querySelector<HTMLDialogElement>('#about-dialog')!;
for (const selector of ['#about-button', '#how-button']) document.querySelector(selector)!.addEventListener('click', () => dialog.showModal());
for (const selector of ['.close-dialog', '.close-dialog-button']) document.querySelector(selector)!.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
applyTheme();
renderOutfit();
renderRecommendation();
renderSaved();
tools = new WardrobeTools(document.querySelector<HTMLElement>('#tools-view')!,
  () => preferences.outfit, wear, () => { renderOutfit(); renderSaved(); });
if (storageNotice) {
  const notice = document.querySelector<HTMLElement>('#storage-notice')!;
  notice.textContent = storageNotice;
  notice.hidden = false;
}
