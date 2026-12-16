import './style.css';
import { wardrobe, getGarment, recommendations, describeOutfit, outfitImage, outfitKey, outfitLabel, outfitMode, shortSleeveColors, shortSleeveReference, type Category, type Mood, type Outfit, type OutfitMode } from './wardrobe';
import { initialPreferences, loadPreferences, savePreferences, type Preferences } from './storage';
import { WardrobeTools } from './tools';
import { ScreenPager } from './screen-pager';
import './viewport.css';

const app = document.querySelector<HTMLDivElement>('#app')!;
let tools: WardrobeTools | undefined;
const asset = (name: string): string => `${import.meta.env.BASE_URL}editorial/${name}.webp`;
const topCount = wardrobe.filter(item => item.category === 'top').length;
const bottomCount = wardrobe.filter(item => item.category === 'bottom').length;
const pairingCount = recommendations().length;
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
let inventoryPager: ScreenPager | undefined;
let savedPager: ScreenPager | undefined;
let inventoryPage = 0;
let savedPage = 0;
let stylistPager: ScreenPager | undefined;
let stylistPage = 0;
let combinationPager: ScreenPager | undefined;
let lastLongTop = preferences.outfit.topId === shortSleeveReference.id ? 'sand-tee' : preferences.outfit.topId;
let lastShortColor = preferences.outfit.shortSleeveColor ?? 'charcoal';

app.innerHTML = `
  <a class="skip-link" href="#wardrobe">Skip to wardrobe</a>
  <section class="cover" id="cover" aria-labelledby="cover-title">
    <div class="cover-issue">
    <div class="cover-photo">${photograph('butler-cover-1024', 'Original AI-generated editorial: a fictional full-body fashion stylist-butler in black tailoring and ivory gloves, presenting a garment in a sage dressing room.', 'srcset="' + asset('butler-cover-640') + ' 640w, ' + asset('butler-cover-1024') + ' 1024w" sizes="(max-aspect-ratio: 2/3) 94vw, 63vh" width="1024" height="1536" fetchpriority="high"')}</div>
    <img class="cover-foreground" src="${import.meta.env.BASE_URL}editorial/butler-foreground.png" alt="" aria-hidden="true" width="1024" height="1536">
    <div class="cover-shade"></div>
    <h1 id="cover-title"><span class="masthead-word">VALET</span> <small>de</small> <span class="masthead-word">CHAMBRE</span></h1>
    <div class="cover-lines"><h2>At your <em>service.</em></h2><p class="eyebrow">MEET YOUR PERSONAL STYLIST</p><p class="cover-deck">The art of getting dressed.<br>Nothing new to buy.</p><a class="cover-enter" href="#issue">OPEN THE ISSUE <span aria-hidden="true">&rarr;</span></a></div>
    </div>
  </section>
  <div class="issue-shell" id="issue" tabindex="-1" hidden>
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
      <div id="studio-view">
        <div class="workspace">
          <nav class="panel-tabs" aria-label="Wardrobe panels"><button data-panel="wardrobe">Collection</button><button data-panel="preview">The look</button><button data-panel="combinations">Combine</button><button data-panel="stylist">Styling</button></nav>
          <section class="wardrobe" id="wardrobe" tabindex="-1" aria-labelledby="wardrobe-title">
            <div class="section-heading"><div><p class="eyebrow">THE ${wardrobe.length}-PIECE COLLECTION</p><h2 id="wardrobe-title">Your <em>wardrobe.</em></h2></div><span class="section-number">${String(wardrobe.length).padStart(2, '0')}</span></div>
            <label class="search"><span aria-hidden="true">&rarr;</span><input id="search" type="search" placeholder="Find a piece..." aria-label="Search wardrobe"></label>
            <div class="filters" role="group" aria-label="Filter garments"><button data-category="all" aria-pressed="true">All pieces <span>${wardrobe.length}</span></button><button data-category="top" aria-pressed="false">Tops <span>${topCount}</span></button><button data-category="bottom" aria-pressed="false">Bottoms <span>${bottomCount}</span></button></div>
            <div class="garment-grid" id="garments"></div>
            <nav id="inventory-pages" class="screen-pager" aria-label="Collection pages"></nav>
            <p class="inventory-footer">ONLY WHAT YOU OWN. NO SHOPPING REQUIRED.</p>
          </section>
          <div class="outfit-column">
            <section class="outfit-desk" aria-labelledby="current-title"><div class="look-photo" id="look-photo"></div><div class="look-shade"></div><div class="desk-heading"><p class="eyebrow" id="look-mode"></p><span>${wardrobe.length} OWNED PIECES / ${pairingCount} OWNED PAIRS</span></div><div class="outfit-caption"><p class="eyebrow">THE LOOK</p><h2 id="current-title"></h2><p id="current-description"></p></div><div class="look-bottom"><p id="look-disclosure"></p><button id="save-look" class="primary-button">Save this outfit</button></div><div class="selected-look" id="selected-look" aria-label="Selected garment references"></div></section>
            <aside class="combinations" aria-labelledby="combination-title"><div id="combination-pages"><p class="eyebrow">THE COMBINATION SELECTOR</p><h2 id="combination-title">One top.<br>Or <em>two.</em></h2><label>Wear it as<select id="combination-mode"><option value="long">One long-sleeve top</option><option value="short">One short-sleeve top</option><option value="layered">Two tops, layered</option></select></label><label id="combination-inner-field">Long-sleeve top<select id="combination-inner">${wardrobe.filter(g => g.category === 'top').map(g => `<option value="${g.id}">${g.name}</option>`).join('')}</select></label><label id="combination-outer-field">Short-sleeve colour<select id="combination-outer">${shortSleeveColors.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</select></label><label>Trousers<select id="combination-bottom">${wardrobe.filter(g => g.category === 'bottom').map(g => `<option value="${g.id}">${g.name}</option>`).join('')}</select></label><p class="combination-note" id="combination-summary" aria-live="polite"></p><p class="combination-note">Short-sleeve tee colours are styling trials, not additional confirmed inventory. Selecting a colour does not add a garment.</p><button class="primary-button" id="combination-preview">See this combination &rarr;</button></div><nav id="combination-navigation" class="screen-pager" aria-label="Combination pages"></nav></aside>
            <aside class="stylist" aria-labelledby="stylist-title"><div class="stylist-heading"><p class="eyebrow">THE STYLING NOTES</p><h2 id="stylist-title">A good pairing<br>changes <em>everything.</em></h2></div><div class="stylist-controls"><label class="mood-label" for="mood">DRESSING FOR</label><select id="mood"><option value="all">Any kind of day</option><option value="everyday">Everyday easy</option><option value="minimal">Keep it minimal</option><option value="statement">A little statement</option></select><label class="lock-option"><input id="lock-piece" type="checkbox"> Keep my selected top</label></div><article id="recommendation" aria-live="polite"></article><div class="recommendation-actions"><button id="try-look" class="primary-button">Use this pairing <span aria-hidden="true">&rarr;</span></button><button id="next-look" class="secondary-button">Another idea <span aria-hidden="true">&circlearrowright;</span></button></div><p class="stylist-footnote">Authored colour &amp; silhouette suggestions. No live AI, fit prediction or occasion guarantee.</p></aside>
          </div>
        </div>
      </div>
      <section id="saved-view" class="saved-view" hidden aria-labelledby="saved-title"><div class="section-heading"><div><p class="eyebrow">THE PERSONAL ARCHIVE</p><h2 id="saved-title">Good looks, <em>kept.</em></h2></div><button id="export-looks" class="secondary-button">Export outfits <span aria-hidden="true">&darr;</span></button></div><p class="small-muted">Saved on this browser only. Export a copy to keep a backup.</p><div id="saved-grid"></div><nav id="saved-pages" class="screen-pager" aria-label="Saved outfit pages"></nav></section>
      <section id="tools-view" hidden aria-label="Private wardrobe tools"></section>
      <footer><a class="footer-wordmark" href="#cover">VALET <em>de chambre</em></a><p>A LITTLE PERSPECTIVE. NOTHING NEW TO BUY.</p><button class="text-button" id="how-button">About this edition <span aria-hidden="true">&nearr;</span></button></footer>
    </main>
  </div>
  <div class="toast" id="toast" role="status" hidden></div>
  <dialog id="about-dialog" aria-labelledby="about-title"><button class="close-dialog" aria-label="Close information">&times;</button><div id="about-pages"><p class="eyebrow">A NOTE FROM THE EDITOR</p><h2 id="about-title">Your wardrobe.<br><em>A new perspective.</em></h2><p>${wardrobe.length} owned pieces: eight long sleeves, washed blue jeans and black cargos. The original five tops are L; the three new textured tops and both lower sizes are unknown.</p><p>One selected top now means one visible top. Combine lets you choose a long sleeve alone, a short sleeve alone, or two tops together, with an independent short-sleeve colour. Short-sleeve colours and footwear remain styling references, not extra confirmed inventory. The sixteen ranked owned pairings contain only one owned top and one bottom.</p><p>The realistic adults are fictional AI-generated models. New single-top sources follow the requested dusky/brown-skinned Indian adult casting. Earlier layered sources predate that direction and are not relabelled. Native textured studies retain generated waffle/rib pixels; masked palette derivatives change only selected cloth. These are approximate illustrations, not photographs of your actual garments, personal likenesses, try-ons or evidence of fit. Changing an outfit makes no generation calls. Source production used an image-generation tool, not local inference or verified free credits.</p><p>3D remains parked. Colours, texture, cut and proportions are approximate; sizing remains deferred. Add actual garment photographs in Your tools for faithful references.</p><p>Six private tools provide a photo board, actual-wear diary, daily planning and calendar, editable palette/cut matching, bounded travel capsules and purchase comparisons. These use local rules, not semantic image understanding or a weather forecast.</p><p>No account, analytics, remote photo uploads or runtime AI service. Photos stay in this browser's IndexedDB; they do not sync across devices. Clearing browser data can remove them. Export private tools and saved outfits separately. New inventory still requires a reviewed change; purchases are never added automatically.</p></div><nav id="about-navigation" class="screen-pager" aria-label="Information pages"></nav><button class="primary-button close-dialog-button">Back to the wardrobe</button></dialog>`;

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
  inventoryPager?.dispose();
  const items = wardrobe.filter((item) => (category === 'all' || item.category === category)
    && `${item.name} ${item.detail}`.toLowerCase().includes(search.toLowerCase()));
  document.querySelector('#garments')!.innerHTML = items.length ? items.map((item, index) => {
    const selected = (item.category === 'top' ? preferences.outfit.topId : preferences.outfit.bottomId) === item.id;
    return `<button class="garment-card ${selected ? 'is-wearing' : ''}" data-garment="${item.id}" aria-pressed="${selected}" aria-label="Select ${item.name}"><span class="garment-art">${garmentPhoto(item.id)}<span class="garment-number">${String(index + 1).padStart(2, '0')}</span>${selected ? '<span class="selected-check">SELECTED</span>' : ''}</span><span class="garment-info"><strong>${item.name}</strong><span>${item.category === 'top' ? `${item.texture === 'waffle' ? 'Waffle' : item.texture === 'vertical-rib' ? 'Vertical rib' : 'Long sleeve'} / ${item.size ?? 'Size unknown'}` : item.model === 'jeans' ? 'Wide-leg denim / Size unknown' : 'Utility trouser / Size unknown'}</span></span></button>`;
  }).join('') : '<p class="empty-state">No pieces match. Try another search or filter.</p>';
  inventoryPager = new ScreenPager(document.querySelector('#garments')!, document.querySelector('#inventory-pages')!,
    { page: inventoryPage, changed: page => { inventoryPage = page; } });
}

function renderRecommendation(): void {
  stylistPager?.dispose();
  const choices = recommendations(mood, locked);
  recommendationIndex = choices.length ? recommendationIndex % choices.length : 0;
  const look = choices[recommendationIndex];
  document.querySelector<HTMLButtonElement>('#try-look')!.disabled = !look;
  document.querySelector<HTMLButtonElement>('#next-look')!.disabled = !look;
  document.querySelector('#recommendation')!.innerHTML = look ? `<p class="pairing-kicker">PAIRING ${String(recommendationIndex + 1).padStart(2, '0')} / ${String(choices.length).padStart(2, '0')} &mdash; CURATED</p><h3>${look.title}</h3><p class="pairing-names">${getGarment(look.topId).name} + ${getGarment(look.bottomId).name}</p><p>${look.reason}</p>` : '<div class="no-pairing"><h3>No matching pairings.</h3><p>Try a different mood or unlock your top to explore more of your wardrobe.</p></div>';
  stylistPager = new ScreenPager(document.querySelector('#stylist-pages')!, document.querySelector('#stylist-navigation')!,
    { flatten: true, page: stylistPage, changed: page => { stylistPage = page; } });
}

function renderOutfit(): void {
  const look = describeOutfit(preferences.outfit);
  const mode = outfitMode(look);
  document.querySelector<HTMLInputElement>('#lock-piece')!.disabled = mode === 'short';
  document.querySelector('#current-title')!.textContent = look.title;
  document.querySelector('#current-description')!.textContent = outfitLabel(look);
  document.querySelector<HTMLElement>('.outfit-desk')!.dataset.bottom = look.bottomId;
  document.querySelector<HTMLElement>('.outfit-desk')!.dataset.mode = mode;
  document.querySelector('#look-mode')!.textContent = mode === 'layered' ? 'TWO TOPS / YOUR LAYERED EDIT' : mode === 'short' ? 'ONE TOP / SHORT SLEEVES' : 'ONE TOP / LONG SLEEVES';
  document.querySelector('#look-disclosure')!.textContent = mode === 'long'
    ? 'FICTIONAL PALETTE STUDY / NOT YOUR EXACT GARMENTS OR FIT. FOOTWEAR: REFERENCE.'
    : 'FICTIONAL PALETTE STUDY / SHORT-SLEEVE TEE & COLOURS: STYLING REFERENCES, NOT INVENTORY.';
  const desk = document.querySelector<HTMLElement>('#selected-look')!;
  desk.dataset.top = look.topId;
  desk.dataset.bottom = look.bottomId;
  desk.innerHTML = [look.topId, ...(mode === 'layered' ? [shortSleeveReference.id] : []), look.bottomId].map((id) => `<figure>${garmentPhoto(id)}<figcaption>${getGarment(id).name}</figcaption></figure>`).join('');
  document.querySelector('#look-photo')!.innerHTML = photograph(outfitImage(look),
    `Fictional ${mode === 'layered' ? 'two-top layered' : 'single-top'} palette study: ${outfitLabel(look)}. Not your exact garments or fit.`, 'width="600" height="800"');
  const saved = preferences.saved.some((item) => outfitKey(item) === outfitKey(look));
  const saveButton = document.querySelector<HTMLButtonElement>('#save-look')!;
  saveButton.innerHTML = `${saved ? 'Outfit saved' : 'Save this outfit'} <span aria-hidden="true">${saved ? '&check;' : '&hearts;'}</span>`;
  saveButton.disabled = saved;
  renderCombinations();
  renderGarments();
}

function renderCombinations(): void {
  const look = preferences.outfit, mode = outfitMode(look);
  if (mode !== 'short') lastLongTop = look.topId;
  if (look.shortSleeveColor) lastShortColor = look.shortSleeveColor;
  document.querySelector<HTMLSelectElement>('#combination-mode')!.value = mode;
  document.querySelector<HTMLSelectElement>('#combination-inner')!.value = lastLongTop;
  document.querySelector<HTMLSelectElement>('#combination-outer')!.value = lastShortColor;
  document.querySelector<HTMLSelectElement>('#combination-bottom')!.value = look.bottomId;
  document.querySelector<HTMLSelectElement>('#combination-inner')!.disabled = mode === 'short';
  document.querySelector<HTMLSelectElement>('#combination-outer')!.disabled = mode === 'long';
  document.querySelector('#combination-summary')!.textContent = mode === 'layered'
    ? 'Two tops selected. The long sleeve is the tucked inner; the short sleeve stays untucked.'
    : mode === 'short' ? 'One top selected. Bare forearms; no hidden long sleeve.'
      : 'One top selected. No short-sleeve tee is added over it.';
  combinationPager?.refresh();
}

function wear(outfit: Outfit): void {
  preferences.outfit = { topId: outfit.topId, bottomId: outfit.bottomId,
    ...(outfit.shortSleeveColor ? { shortSleeveColor: outfit.shortSleeveColor } : {}) };
  if (outfit.topId === shortSleeveReference.id) {
    locked = undefined; document.querySelector<HTMLInputElement>('#lock-piece')!.checked = false;
  } else if (locked) locked.id = outfit.topId;
  renderOutfit();
  renderRecommendation();
  persist();
  tools?.refresh();
}

function renderSaved(): void {
  savedPager?.dispose();
  document.querySelector('#saved-count')!.textContent = String(preferences.saved.length);
  document.querySelector<HTMLButtonElement>('#export-looks')!.disabled = preferences.saved.length === 0;
  document.querySelector('#saved-grid')!.innerHTML = preferences.saved.length ? preferences.saved.map((look) => `<article class="saved-card"><div class="saved-art">${photograph(outfitImage(look), outfitLabel(look), 'loading="lazy"')}</div><p class="eyebrow">${outfitMode(look) === 'long' ? 'FROM YOUR COLLECTION' : 'INCLUDES A SHORT-SLEEVE COLOUR TRIAL'}</p><h3>${describeOutfit(look).title}</h3><p>${outfitLabel(look)}</p><div class="saved-actions"><button class="secondary-button" data-wear-saved="${look.id}">Use this outfit <span aria-hidden="true">&rarr;</span></button><button class="remove-button" data-remove="${look.id}" aria-label="Remove ${describeOutfit(look).title} from saved outfits">&times;</button></div></article>`).join('')
    : '<div class="saved-empty"><p class="eyebrow">AN ARCHIVE OF YOUR OWN</p><h3>A good outfit is<br><em>worth remembering.</em></h3><p>Build a pairing, then save it for another day.</p><button class="primary-button" data-nav="studio">Explore your wardrobe &rarr;</button></div>';
  savedPager = new ScreenPager(document.querySelector('#saved-grid')!, document.querySelector('#saved-pages')!,
    { page: savedPage, changed: page => { savedPage = page; } });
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
  if (view === 'studio') { inventoryPager?.refresh(); stylistPager?.refresh(); combinationPager?.refresh(); }
}

function showPanel(panel: string): void {
  document.querySelector<HTMLElement>('.workspace')!.dataset.panel = panel;
  document.querySelectorAll<HTMLButtonElement>('button[data-panel]').forEach(item =>
    item.setAttribute('aria-pressed', String(item.dataset.panel === panel)));
  inventoryPager?.refresh(); stylistPager?.refresh(); combinationPager?.refresh();
}

app.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
  if (!button) return;
  if (button.dataset.nav) navigate(button.dataset.nav as typeof view);
  if (button.dataset.panel) {
    showPanel(button.dataset.panel);
  }
  if (button.dataset.category) {
    category = button.dataset.category as typeof category;
    inventoryPage = 0;
    document.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((filter) => filter.setAttribute('aria-pressed', String(filter.dataset.category === category)));
    renderGarments();
  }
  if (button.dataset.garment) {
    const item = getGarment(button.dataset.garment);
    wear(item.category === 'top' ? { topId: item.id, bottomId: preferences.outfit.bottomId }
      : { ...preferences.outfit, bottomId: item.id });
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
  inventoryPage = 0;
  renderGarments();
});
document.querySelector('#mood')!.addEventListener('change', (event) => {
  mood = (event.target as HTMLSelectElement).value as Mood;
  recommendationIndex = 0;
  renderRecommendation();
});
document.querySelector('#lock-piece')!.addEventListener('change', (event) => {
  locked = (event.target as HTMLInputElement).checked && preferences.outfit.topId !== shortSleeveReference.id ? { category: 'top', id: preferences.outfit.topId } : undefined;
  recommendationIndex = 0;
  renderRecommendation();
});
document.querySelector('#next-look')!.addEventListener('click', () => { recommendationIndex++; renderRecommendation(); });
document.querySelector('#try-look')!.addEventListener('click', () => {
  const look = recommendations(mood, locked)[recommendationIndex];
  if (look) { wear(look); notify(`Selected: ${look.title}.`); }
});
document.querySelector('#save-look')!.addEventListener('click', () => {
  if (preferences.saved.some((look) => outfitKey(look) === outfitKey(preferences.outfit))) return;
  preferences.saved.push({ ...preferences.outfit, id: outfitKey(preferences.outfit) });
  persist();
  renderSaved();
  renderOutfit();
  notify('Outfit added to your saved looks.');
});
document.querySelector('#export-looks')!.addEventListener('click', () => {
  const data = { version: 1, exportedAt: new Date().toISOString(), outfits: preferences.saved.map((look) => ({ ...look, top: getGarment(look.topId).name, bottom: getGarment(look.bottomId).name, description: outfitLabel(look) })) };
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
for (const anchor of app.querySelectorAll<HTMLAnchorElement>('a[href="#issue"], .skip-link')) {
  anchor.addEventListener('click', (event) => {
    event.preventDefault();
    navigate('studio');
    document.querySelector<HTMLElement>('#cover')!.hidden = true;
    document.querySelector<HTMLElement>('#issue')!.hidden = false;
    inventoryPager?.refresh(); stylistPager?.refresh(); combinationPager?.refresh();
    document.querySelector<HTMLElement>('#issue')!.focus({ preventScroll: true });
  });
}
const dialog = document.querySelector<HTMLDialogElement>('#about-dialog')!;
let aboutPager: ScreenPager | undefined;
for (const selector of ['#about-button', '#how-button']) document.querySelector(selector)!.addEventListener('click', () => {
  dialog.showModal(); aboutPager?.dispose();
  aboutPager = new ScreenPager(document.querySelector('#about-pages')!, document.querySelector('#about-navigation')!, { flatten: true });
});
document.querySelector('.wordmark')!.addEventListener('click', event => {
  event.preventDefault();
  document.querySelector<HTMLElement>('#issue')!.hidden = true;
  document.querySelector<HTMLElement>('#cover')!.hidden = false;
  document.querySelector<HTMLElement>('.cover-enter')!.focus({ preventScroll: true });
});
for (const selector of ['.close-dialog', '.close-dialog-button']) document.querySelector(selector)!.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
applyTheme();
const compactWorkspace = matchMedia('(max-width: 1050px)');
showPanel(compactWorkspace.matches ? 'preview' : 'wardrobe');
compactWorkspace.addEventListener('change', () => {
  if (!compactWorkspace.matches && document.querySelector<HTMLElement>('.workspace')!.dataset.panel === 'preview') showPanel('wardrobe');
});
const stylist = document.querySelector<HTMLElement>('.stylist')!;
const stylistBody = document.createElement('div'); stylistBody.id = 'stylist-pages';
stylistBody.append(...stylist.childNodes);
const stylistNavigation = document.createElement('nav'); stylistNavigation.id = 'stylist-navigation';
stylistNavigation.className = 'screen-pager'; stylistNavigation.setAttribute('aria-label', 'Styling pages');
stylist.append(stylistBody, stylistNavigation);
combinationPager = new ScreenPager(document.querySelector('#combination-pages')!, document.querySelector('#combination-navigation')!);
document.querySelector('#combination-preview')!.addEventListener('click', () => {
  showPanel('preview');
  const heading = document.querySelector<HTMLElement>('#current-title')!;
  heading.tabIndex = -1; heading.focus({ preventScroll: true });
});
document.querySelector('.combinations')!.addEventListener('change', event => {
  if (!(event.target instanceof HTMLSelectElement) || !event.target.id.startsWith('combination-')) return;
  const mode = document.querySelector<HTMLSelectElement>('#combination-mode')!.value as OutfitMode;
  const color = shortSleeveColors.find(c => c.id === document.querySelector<HTMLSelectElement>('#combination-outer')!.value)!;
  wear({ topId: mode === 'short' ? shortSleeveReference.id : document.querySelector<HTMLSelectElement>('#combination-inner')!.value,
    bottomId: document.querySelector<HTMLSelectElement>('#combination-bottom')!.value,
    ...(mode !== 'long' ? { shortSleeveColor: color.id } : {}) });
});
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
