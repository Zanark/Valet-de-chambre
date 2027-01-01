import './style.css';
import { wardrobe, garmentQuantity, isOutfitGarment, getGarment, recommendations, describeOutfit, hasOutfitArtwork, outfitImage, outfitEditorialTitle, outfitKey, outfitLabel, outfitMode, outfitTuck, outfitUsesReference, outfitGarmentIds, outfitHasSweatpants, retiredCheckedOutfit, validOutfit, shortSleeveReference, type Category, type Mood, type Outfit } from './wardrobe';
import { isSweatpant, sweatpantTopHems } from './sweatpants-data';
import { blueIvoryCheckId } from './blue-ivory-check';
import { poloStyleId } from './polo-data';
import { isTraditionalTop, silverGrayDupattaId, traditionalStyleId } from './traditional-wear-data';
import oliveCheckStyle from './olive-check-style.json' with { type: 'json' };
import cargoDenim from './cargo-denim-style.json' with { type: 'json' };
import { fashionDirections, fashionOutfit, fashionShirts, trouserKind, type FashionDirection, type TrouserKind } from './fashion';
import { changeStyleLook, initialStyleLook, matchStyleLook, styleFamilies, styleOptions, type StyleField } from './style-selection';
import { graphicTeeIds, graphicTeeImageAlt, isGraphicTeeSelection } from './graphic-tees-data';
import { scoreBadge, scoreDetailsButton } from './fashion-score';
import { setupFashionScoreDialog } from './fashion-score-dialog';
import { personalRatingBadge, setupPersonalRatings } from './personal-ratings';
import { initialPreferences, loadPreferences, savePreferences, type Preferences } from './storage';
import './outfit-template.css';
import { WardrobeTools } from './tools';
import { ScreenPager } from './screen-pager';
import { setupPreferenceExport } from './preferences-export';
import { combinationRequest, garmentLooks, matchCollection, ownedPieces, selectedGarments } from './collection-builder';
import { collectionCategories, collectionTypes, collectionTypeInCategory, matchesCollection, type CollectionCategory, type CollectionType } from './collection-filters';
import { isInventoryOnlyCategory } from './inventory-category';
import { bodyAccessoryFor } from './body-accessories';
import { setupAccessoryPreview } from './accessory-preview';
import { collectionSortMethods, collectionDateState, sortCollection, type CollectionSort, type CollectionSortDirection } from './collection-sort';
import { downloadJson } from './private-store';
import './viewport.css';
import { setupEditorialUI } from './editorial-ui';
import navigation from './navigation.json' with { type: 'json' };
import { setupTutorial } from './tutorial';
import { setupThemeToggle } from './theme-toggle';
import { editorialAsset as asset } from './editorial-assets';
import { garmentCollectionPhoto, garmentImageName, garmentPhotoDescription } from './garment-art';
import { createPreviewWallpaper } from './preview-wallpaper';
import { outfitImageCoverage } from './outfit-image-coverage';
import { OutfitBoards, boardForOutfit, outfitBoard, outfitBoardRecipes, type OutfitBoardRecipe } from './outfit-boards';
import { checkedShacketSleeves, setCheckedShacketSleeves, missingOliveCheckTemplate, nativePhotoTemplateMetadata, outfitQuickLook, photographicPreviewPending, photoTemplateFor, renderOutfitTemplates } from './outfit-template';
import { outfitPreviewFor } from './outfit-preview';
import './outfit-boards.css';
import { OutfitComparison } from './outfit-compare';
import { garmentCombinationKey, garmentOnlyPreview, suppliedWornPreview } from './outfit-catalogue';
import { businessCasualBracesRole, isBusinessCasualBracesOutfit } from './business-casual-braces-data';
import './outfit-compare.css';
import './todays-pick.css';
import './saved-outfits.css';
import './tools-layout.css';
import cosplayStyle from './cosplay-style.json' with { type: 'json' };
import { cosplayLookFor } from './cosplay-data';
import { isCosplayOutfit } from './wardrobe';
import { standaloneCosplayFor } from './standalone-cosplay';
import { cosplayHems } from './cosplay-hems';

const app = document.querySelector<HTMLDivElement>('#app')!;
const sessionStartedAt = new Date().toISOString();
let tools: WardrobeTools | undefined;
let boards: OutfitBoards | undefined;
let comparison: OutfitComparison | undefined;
const savedVariants = new Map<string, string>();
const savedCombinationKey = (look: Outfit): string => outfitUsesReference(look) ? outfitKey(look) : garmentCombinationKey(look);
const personalBadge = (look: Outfit, interactive = true): string => personalRatingBadge(look, tools?.ratingFor(look), interactive);
const scores = (look: Outfit, rationale = false): string =>
  `<div class="score-pair">${scoreBadge(look, true, { rationale })}${personalBadge(look)}</div>`;
const topCount = wardrobe.filter(item => item.category === 'top').length;
const bottomCount = wardrobe.filter(item => item.category === 'bottom').length;
const outerwear = wardrobe.filter(item => item.model === 'shacket' || cosplayStyle.looks.some(recipe => recipe.outerId === item.id));
const pairingCount = recommendations().length;
const photograph = (name: string, alt: string, options = '', sources = '', className = ''): string =>
  `<span class="image-frame${className ? ` ${className}` : ''}"><picture>${sources}<img crossorigin="anonymous" src="${asset(name)}" alt="${alt}" decoding="async" ${options}></picture><span class="image-failure" hidden>Image unavailable. ${alt || 'The garment name and outfit controls remain available.'}</span></span>`;
const studioLayers = '<div class="studio-backdrop" aria-hidden="true"></div><div class="studio-shadow" aria-hidden="true"><span class="studio-cast"></span><span class="studio-contact"></span></div>';
const garmentPhoto = (id: string, context: 'card' | 'reference' = 'reference'): string => {
  const local = tools?.photoFor(id);
  if (local) return `<span class="image-frame"><img src="${local}" alt="Your local garment photograph" loading="lazy"><span class="image-failure" hidden>Your local garment photo is unavailable.</span></span>`;
  const owned = wardrobe.some(garment => garment.id === id);
  const card = context === 'card' ? garmentCollectionPhoto(id) : undefined;
  const alt = card?.alt ?? (owned
    ? graphicTeeIds.has(id) ? graphicTeeImageAlt(id) : `${garmentPhotoDescription(id)}: ${getGarment(id).name}`
    : `Historical styling reference: ${getGarment(id).name}`);
  return photograph(card?.name ?? garmentImageName(id), alt, 'loading="lazy" width="600" height="800"', '',
    owned ? 'garment-product' : '');
};
let preferences: Preferences;
let storageNotice = '';
try {
  preferences = loadPreferences(window.localStorage);
} catch (error) {
  console.warn('Wardrobe preferences could not be loaded.', error);
  preferences = initialPreferences();
  storageNotice = 'Your saved wardrobe could not be read. Showing the starter outfit; saving will replace unreadable data.';
}
let category: CollectionCategory = 'all';
let collectionType: CollectionType | 'all' = 'all';
let collectionSort: CollectionSort = 'added';
let collectionSortDirection: CollectionSortDirection = 'desc';
document.addEventListener('click', event => {
  const picker = document.querySelector<HTMLDetailsElement>('#collection-sort-picker');
  if (picker?.open && !(event.target as Element).closest('.collection-sort-control')) picker.open = false;
});
app.addEventListener('keydown', event => {
  const picker = document.querySelector<HTMLDetailsElement>('#collection-sort-picker');
  if (event.key !== 'Escape' || !picker?.open) return;
  picker.open = false;
  document.querySelector<HTMLElement>('#collection-sort-label')!.focus();
  event.preventDefault();
});
let mood: Mood = 'all';
let search = '';
let collectionSelection: string[] | undefined;
let requestedLook: Outfit | undefined;
let exploredGarment = '';
let locked: { category: Category; id: string } | undefined;
let view: 'studio' | 'random' | 'saved' | 'tools' = 'studio';
let recommendationIndex = 0;
let toastTimer: ReturnType<typeof setTimeout>;
let randomLook: Outfit | undefined;
let picking = false;
let randomNotice = '';
let stylistPager: ScreenPager | undefined;
let stylistPage = 0;
const styleLooks = new Map(styleFamilies.map(style => [style.id, initialStyleLook(style.id, preferences.outfit)]));
const styleSleeves = new Map<string, 'straight' | 'rolled'>();
const hasSleeveOptions = (outfit: Outfit): outfit is Outfit & { outerId: string } =>
  outfit.outerId === blueIvoryCheckId || outfit.outerId === oliveCheckStyle.garment.id;

function styleMatchesOutfit(style: FashionDirection, outfit: Outfit): boolean {
  if (outfitHasSweatpants(outfit)) return false;
  if (style.id === 'graphic-tees') return isGraphicTeeSelection(outfit);
  if (graphicTeeIds.has(outfit.topId)) return false;
  const standalone = standaloneCosplayFor(outfit.topId);
  if (standalone && 'styleId' in standalone) return style.id === standalone.styleId;
  if (style.id === 'olive-check-open') return outfit.outerId === oliveCheckStyle.garment.id;
  if (outfit.topId === oliveCheckStyle.garment.id || outfit.outerId === oliveCheckStyle.garment.id) return false;
  if (style.id === 'blue-ivory-checked-shirt') return outfit.outerId === blueIvoryCheckId;
  if (outfit.topId === blueIvoryCheckId || outfit.outerId === blueIvoryCheckId) return false;
  if (style.id === 'psuedo-pleats') return getGarment(outfit.bottomId).model === 'pleated-jogger'
    && !outfit.outerId && !outfit.layered && !outfit.shortSleeveColor
    && fashionShirts(style).some(garment => garment.id === outfit.topId);
  if (isCosplayOutfit(outfit) || style.id === 'cosplay') return style.id === 'cosplay' && isCosplayOutfit(outfit);
  return outfitMode(style.variants[0].outfit) === outfitMode(outfit)
    && Boolean(style.variants[0].outfit.outerId) === Boolean(outfit.outerId)
    && fashionShirts(style).some(garment => garment.id === outfit.topId);
}

function fashionFamily(style: FashionDirection): string {
  const hero = style.overviewOutfit ?? fashionOutfit(style.variants[0], false);
  const description = style.id === 'cosplay' ? 'Named costumes.'
    : style.id === 'graphic-tees' ? 'Printed half sleeves, alone or layered.'
    : style.id === poloStyleId ? 'Tucked or untucked with straight-fit jeans or pleated joggers.'
    : style.id === traditionalStyleId ? 'Kurtas and sherwanis with their specified bottoms.'
    : style.id === 'carpenter-jeans' ? 'Utility denim with oversized half sleeves.'
    : hero.outerId ? 'Open outer. Smooth crew-neck inner.'
    : style.id === 'psuedo-pleats' ? 'Drawstring waist. Open hems. Tucked Henleys lead.'
    : outfitMode(hero) === 'hoodie' ? 'Oversized pullover hoodie. Untucked over baggy cargo joggers.'
    : outfitMode(hero) === 'sweatshirt' ? 'Crew-neck sweatshirts. Cargo jeans, cargo or Pleated Joggers, and carpenter jeans.'
    : outfitMode(hero) === 'mandarin' ? 'Band-collar shirts, worn untucked.'
    : style.id === 'olive-check-shirt' ? 'Olive checks. Closed and tucked over black cargo jeans.'
    : outfitMode(hero) === 'colored-shirts' ? 'Relaxed shirts for a casual office party.'
    : outfitMode(hero) === 'layered' ? 'Half sleeves over full sleeves.'
    : outfitMode(hero) === 'long' ? style.id === 'texture' ? 'The buttoned Henley neckline.' : 'Full sleeves. Smooth or ribbed.'
    : 'Relaxed waffle half sleeves.';
  const select = (field: string, label: string) =>
    `<label><span>${label}</span><select data-gallery-${field}="${style.id}"></select></label>`;
  return `<details class="style-family" data-style-family="${style.id}" aria-labelledby="style-${style.id}-title">
    <summary class="style-overview" aria-label="${style.name}: View variants"><span class="style-art">${!style.overviewArt && !hasOutfitArtwork(hero) ? outfitQuickLook(boardForOutfit(hero)!) : photograph(style.overviewArt?.name ?? outfitImage(hero), style.overviewArt?.alt ?? `Fictional ${style.name} style example. Clothing options are inside View variants.`, 'loading="lazy" width="600" height="800"')}</span><span class="style-info"><strong id="style-${style.id}-title">${style.name}</strong><small>${description}</small><span class="style-variants-link"><span class="when-closed">View variants &rarr;</span><span class="when-open">View variants &uarr;</span></span></span></summary>
    <div class="style-variant-panel">
      <div class="style-controls">
        <fieldset class="style-tops"><legend>Top</legend>${select('top', 'Top')}${select('outer', 'Outer')}</fieldset>
        ${select('bottom', 'Bottom')}
        ${style.id === traditionalStyleId ? select('accessory', 'Accessory') : ''}
        <details class="style-options" data-style-options>
          <summary>Styling details</summary>
          ${style.id === 'graphic-tees' ? `<button type="button" class="secondary-button" data-add-style-inner="${style.id}">Add inner layer</button>` : ''}
          ${select('hem', 'Hem')}${select('sleeves', 'Outer sleeves')}
          <div data-style-notes></div>
        </details>
      </div>
      <div class="style-preview-card"><button type="button" class="style-card" data-use-style="${style.id}" aria-pressed="false"></button><div class="score-pair" data-style-scores></div></div>
      ${style.id === 'colored-shirts' ? '<div class="style-fixed-pieces" data-style-fixed-pieces role="group" aria-label="Business Casual outfit pieces" hidden></div>' : ''}
    </div>
  </details>`;
}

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
      <a class="wordmark" href="#cover" aria-label="Valet de chambre magazine cover"><span class="brand-word brand-valet">VALET</span><small>de</small><span class="brand-word brand-chambre">CHAMBRE</span></a>
      <nav class="tabs" aria-label="Main navigation">
        ${Object.entries(navigation.main).map(([id, item]) => `<button data-nav="${id}"${id === 'studio' ? ' class="selected" aria-current="page"' : ''}>${item.label}${id === 'saved' ? ' <span id="saved-count">0</span>' : ''}</button>`).join('')}
      </nav>
      <div class="header-tools"><button id="about-button" class="text-button">Editor's note</button><button id="tutorial-start" class="text-button" aria-haspopup="dialog">Guided tutorial</button><button id="export-data" class="text-button" aria-label="Export my data" aria-haspopup="dialog" title="Export my data"><span>Export data </span><b aria-hidden="true">&darr;</b></button><button id="theme" class="sunrise-toggle" aria-label="Switch to dark theme"></button></div>
    </header>
    <main tabindex="0" aria-label="Wardrobe workspace">
      <div id="storage-notice" class="notice" role="status" hidden></div>
      <div id="studio-view">
        <div class="workspace">
          <nav class="panel-tabs" aria-label="Wardrobe panels">${Object.entries(navigation.panels).map(([id, item]) => `<button data-panel="${id}"${id === 'boards' ? ' title="Every owned combination as a reusable photographic board"' : ''}>${item.label}</button>`).join('')}</nav>
          <section class="compare-view" id="outfit-compare" aria-labelledby="compare-title" hidden></section>
          <section class="outfit-boards" id="outfit-boards" aria-labelledby="boards-title" hidden></section>
          <section class="wardrobe" id="wardrobe" tabindex="-1" aria-labelledby="wardrobe-title">
            <div class="section-heading"><div><h2 id="wardrobe-title">Your <em>wardrobe.</em></h2></div><span class="section-number">${String(wardrobe.length).padStart(2, '0')}</span></div>
            <label class="search"><svg class="search-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5"/></svg><input id="search" type="search" placeholder="Find a piece..." aria-label="Search wardrobe"></label>
            <div class="filters" role="group" aria-label="Filter garments">${collectionCategories.map(({ id, label }) =>
              `<button data-category="${id}" aria-pressed="${id === category}">${label} <span>${wardrobe.filter(item => matchesCollection(item, id, 'all')).length}</span></button>`).join('')}</div>
            <div class="collection-browse-controls">
              <details id="collection-type-picker" class="collection-type-picker">
                <summary>Garment types <span id="collection-type-label" hidden>All types</span></summary>
                <div id="collection-types" class="collection-types" role="group" aria-label="Filter by garment type">${collectionTypeButtons()}</div>
              </details>
              <div class="collection-sort-control" role="group" aria-label="Collection sorting">
                <details id="collection-sort-picker">
                  <summary id="collection-sort-label" aria-label="Sort collection: Date added online">Sort: Date added online</summary>
                  <div class="collection-sort-options" role="group" aria-label="Sort collection by">
                    ${collectionSortMethods.map(method => `<button type="button" data-collection-sort="${method.id}" aria-pressed="${method.id === collectionSort}">${method.label}</button>`).join('')}
                    ${wardrobe.some(item => collectionDateState(item.id) === 'pending') ? '<p>New pieces may still be awaiting a verified online date.</p>' : ''}
                    ${wardrobe.some(item => collectionDateState(item.id) === 'unknown') ? '<p>Pieces with unknown online dates stay last.</p>' : ''}
                  </div>
                </details>
                <button type="button" id="collection-sort-direction" aria-label="Sort ascending" title="Descending. Switch to ascending." data-direction="desc"><svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5m-5 5 5-5 5 5"/></svg></button>
              </div>
            </div>
            <p class="collection-status" id="collection-status" role="status">Choose pieces together. Select again to remove.</p>
            <div class="garment-grid" id="garments" role="region" aria-label="Scrollable clothing gallery" tabindex="0"></div>
            <p class="inventory-footer">ONLY WHAT YOU OWN. GENERATED PRODUCT IMAGES ARE APPROXIMATE.</p>
          </section>
          <div class="outfit-column">
            <section class="outfit-desk" aria-labelledby="current-title">
              <aside class="selection-rail" aria-labelledby="selection-title"><header><p class="eyebrow" id="selection-label">ON THE MODEL</p><h3 id="selection-title" tabindex="-1">The pieces.</h3><p id="selection-count"></p></header><div class="selected-look" id="selected-look" role="region" aria-label="Selected garment gallery" tabindex="0"></div><div class="selection-actions"><button id="selection-clear" class="secondary-button">Clear all</button><button id="selection-restore" class="secondary-button" hidden>Back to look</button></div></aside>
              <div class="cover-sheet">
                <div class="studio-scene" id="look-scene">${studioLayers}<div class="look-photo" id="look-photo"></div><div class="combination-empty" id="combination-empty" hidden><div><p class="eyebrow">YOUR NEXT COMBINATION</p><div id="selection-board" class="selection-board"></div><h3 id="combination-empty-title"></h3><p id="combination-empty-message"></p><p id="combination-rating-status" hidden></p><div class="combination-review-actions"><button id="review-combination" class="secondary-button" hidden>Rate this combination</button><button id="export-combination" class="primary-button" hidden>Export combination request &darr;</button></div><p class="combination-export-note" id="combination-export-note" hidden>Piece details and this combination's rating for an agent, not automatic image generation. Nothing is uploaded.</p><p id="combination-export-status" role="status" hidden></p></div></div></div>
                <div class="outfit-caption" role="group" aria-label="Outfit scores and caption"><div id="look-rating"></div><div class="cover-caption"><h2 id="current-title"></h2></div><button id="save-look" class="save-heart" type="button" aria-label="Save outfit" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 20.5 3.7 12.4C-1 7.6 5.7 1.1 10.1 5.5L12 7.4l1.9-1.9c4.4-4.4 11.1 2.1 6.4 6.9Z"/></svg><span>Save</span></button><div id="combine-cosplay-hem-control" class="preview-hem-control" hidden><select id="combine-cosplay-hem" aria-label="Outfit hem"><option value="untucked">Untucked</option><option value="tucked">Tucked (optional)</option></select></div>
                <div id="combine-sweatpants-hem-control" class="preview-hem-control" hidden><select id="combine-sweatpants-hem" aria-label="Outfit hem"><option value="untucked">Untucked</option><option value="tucked">Tucked</option></select></div></div>
              </div>
              <aside class="garment-looks" aria-labelledby="garment-looks-title">
                <header><p class="eyebrow">YOUR PIECES, EVERY POSSIBILITY</p><h3 id="garment-looks-title">Looks with this piece.</h3>
                  <p id="garment-looks-count" role="status"></p></header>
                <div id="garment-looks-list" role="region" aria-label="All looks containing every selected owned piece" tabindex="0"></div>
                <p class="garment-looks-note">Every listed owned piece constrains these looks. Click a piece to focus on it; click it again to return to all pieces. Select a look to replace the outfit. Missing editorials stay marked.</p>
              </aside>
            </section>
            <aside class="combinations" aria-labelledby="combination-title">
              <div id="combination-pages" role="region" aria-label="Scrollable style gallery" tabindex="0">
                <p class="eyebrow">CHOOSE A FASHION DIRECTION</p><h2 id="combination-title">Find your <em>style.</em></h2>
                <p class="combination-note">One card per style. Open View variants for shirts, texture, trousers and hem.</p>
                <p class="combination-note" id="combination-summary" aria-live="polite"></p>
                ${styleFamilies.map(fashionFamily).join('')}
                <p class="combination-note" id="combination-pending">Open a style, then choose a variant to wear it. Footwear is styling, not inventory.</p>
              </div>
              <button class="primary-button" id="combination-preview">See this look &rarr;</button>
            </aside>
            <aside class="stylist" aria-labelledby="stylist-title"><div class="stylist-heading"><p class="eyebrow">THE STYLING NOTES</p><h2 id="stylist-title">A good pairing<br>changes <em>everything.</em></h2></div><div class="stylist-controls"><label class="mood-label" for="mood">DRESSING FOR</label><select id="mood"><option value="all">Any kind of day</option><option value="everyday">Everyday easy</option><option value="minimal">Keep it minimal</option><option value="statement">A little statement</option></select><label class="lock-option"><input id="lock-piece" type="checkbox"> Keep my selected top</label></div><article id="recommendation" aria-live="polite"></article><div class="recommendation-actions"><button id="try-look" class="primary-button">Use this pairing <span aria-hidden="true">&rarr;</span></button><button id="next-look" class="secondary-button">Another idea <span aria-hidden="true">&circlearrowright;</span></button></div><p class="stylist-footnote">Authored colour &amp; silhouette suggestions. No live AI, fit prediction or occasion guarantee.</p></aside>
          </div>
        </div>
      </div>
      <section id="random-view" hidden aria-labelledby="random-title">
        <div class="random-copy" role="region" aria-label="Random recommendation details" tabindex="0">
          <header class="random-heading"><p class="eyebrow">A FRESH DIRECTION</p><h2 id="random-title">Today's random <em>recommendation.</em></h2><p>Your taste, a little variety. No 1–2-star looks; fresh choices before three-day repeats.</p><button id="random-pick" class="primary-button" disabled>Recommend an outfit &rarr;</button></header>
          <p id="random-status" role="status">Loading your private ratings...</p>
          <div id="random-result" aria-live="polite"><h3>Your wardrobe, a fresh perspective.</h3><p>Unrated and 3–5-star owned catalogue looks are eligible, including both shirt hems and your owned layers. Laundry and blocked pairings stay excluded.</p></div>
          <button id="random-open" class="secondary-button" hidden>Open this look &rarr;</button>
        </div>
        <div class="random-art studio-scene" id="random-image">${studioLayers}<div class="look-photo" id="random-photo"><p>Your next look starts here.</p></div></div>
      </section>
      <section id="saved-view" class="saved-view" hidden aria-labelledby="saved-title"><div class="section-heading"><div><p class="eyebrow">THE PERSONAL ARCHIVE</p><h2 id="saved-title">Good looks, <em>kept.</em></h2></div><button id="export-looks" class="secondary-button">Export outfits <span aria-hidden="true">&darr;</span></button></div><p class="small-muted">Saved on this browser only. Export a copy to keep a backup.</p><div id="saved-grid" role="region" aria-label="Saved outfits" tabindex="0"></div></section>
      <section id="tools-view" hidden aria-label="Private wardrobe tools"></section>
      <footer><a class="footer-wordmark" href="#cover">VALET <em>de chambre</em></a><p>A LITTLE PERSPECTIVE. NOTHING NEW TO BUY.</p><button class="text-button" id="how-button">About this edition <span aria-hidden="true">&nearr;</span></button></footer>
    </main>
  </div>
  <div class="toast" id="toast" role="status" hidden></div>
  <dialog id="about-dialog" aria-labelledby="about-title"><button class="close-dialog" aria-label="Close information">&times;</button><div id="about-pages" role="region" aria-label="Editor's note pages" tabindex="0"><p class="eyebrow">A NOTE FROM THE EDITOR</p><h2 id="about-title">Your wardrobe.<br><em>A new perspective.</em></h2>
    <p>${wardrobe.length} owned pieces: ${wardrobe.filter(item => item.model === 'long-sleeve').length} long sleeves, white, charcoal and khaki-olive oversized waffle half sleeves, washed-blue and light-grey plain denim, black and olive-green cargos. The original five tops are L; subsequent tops and all lower sizes are unknown. Individual pieces have generated realistic garment-only product images, not actual garment photographs. The new trouser colours' complete outfit photographs and fashion assessments are not created yet. The previously inferred olive-green full sleeve remains withdrawn; that is not the owned olive half sleeve or trousers. Older private records remain readable.</p>
    <p>${fashionDirections.filter(style => !style.familyId).length} directions: ${fashionDirections.filter(style => !style.familyId).map(style => style.name).join(', ')}. Tucked and untucked are variants of one garment combination. ${pairingCount} of ${topCount * bottomCount} owned base pairs are current colour-reviewed picks; the others remain manual choices, not universally wrong outfits. Variant previews and assessments remain separate; old variant ratings are preserved. Your tools / Unrated outfits lists all combinations and lets you rate each once. Ranking, AI assessment and personal taste are independent; none is a scientific attractiveness measurement.</p>
    <p>Today's Pick uses owned catalogue looks and your outfit ratings, including manual studies, both hems and owned layers. Personal 1–2-star ratings exclude a look; unrated and 3–5-star looks stay eligible. Fresh looks take priority over those shown today or in the previous three calendar days, then higher personal ratings lead. If every eligible choice was shown recently, the least-recent day is preferred and a repeat is labelled. Issued suggestions are not wear records. No laundry, calendar or wear logging is required; legacy records remain in private backups but no longer guide suggestions. Other historical colours and withdrawn ownership remain references. AI scores and saved looks are not rewritten.</p>
    <p>Fashion scores are AI-authored editorial assessments made in Copilot using a five-part 100-point rubric, not live inference or attractiveness percentages. Open Fashion score to read the breakdown and preview notes. A pending assessment or a board-only combination can have notes without a score. Reference-only scores assess historical pictured studies, not proof that their outer was supplied. Scores do not automatically change recommendation eligibility or historical records.</p>
    <p>Style families use fictional adult Indian male models, not personal likenesses. The 57 existing owned compositions have paired 3:4 room photographs: a lettered magazine cover in the main preview and a clean photograph in galleries, Saved and Today's Pick. Supplied shirt references guide construction: charcoal, olive, white and warm sand half sleeves are waffle; the navy half sleeve has smooth uniform fabric. Recoloured previews reuse a style photograph and retain its base fabric and geometry, not exact garment construction. ${outerwear.length ? 'Autumn styling uses an open untucked owned outer over a tucked qualified crew. Navy corduroy, oversized red checks and regular-fit grey checks keep separate identities; their retained base-cut limits remain visible. Light-blue/pale-ivory checks have a separate closed-untucked shirt or open-shacket construction, including the already-owned Konoha Leaf inner, with scoped plain/cargo/carpenter denim only. This does not add joggers, trousers, accessories or extra hems to that checked garment. ' : ''}Generated edits can change small details; colours, fabric, proportions and fit remain approximations, not photographs of your actual garments or try-ons. Shoes and furnishings are styling, not inventory. Historical unowned studies retain earlier art. Changing an outfit makes no generation calls. Source production used an image-generation tool, not local inference or verified free credits.</p>
    <p>3D remains parked. Colours, texture, cut and proportions are approximate; sizing remains deferred. Add actual garment photographs in Your tools for faithful references.</p>
    <p>Styles shows one example card per direction. Open View variants, pick a Top (Inner and Outer for layered looks) and a Bottom, then use the preview to select that outfit. All compatible bottoms share one picker. Styling details holds any optional hem or sleeve choices.</p>
    <p>Collection builds an exact selection: choose several pieces, select again or use Remove to take one out, and Clear all to start fresh. The vertical gallery lists every piece. Browsing a picker in Styles does not replace your current outfit. An exact published combination shows its model image; otherwise the preview labels approximations and unavailable artwork. It never substitutes another garment. Drafts stay during this visit; the combination request omits private photos, ratings and history, and creates nothing automatically.</p>
    <p>Six private tools provide a photo board, actual-wear diary, daily planning and calendar, editable palette/cut matching, bounded travel capsules and purchase comparisons. Daily, inspiration and new packing suggestions share the curated eligibility policy. Manual records remain personal history. These use local rules, not semantic image understanding or a weather forecast.</p>
    <p>No account, analytics, remote photo uploads or runtime AI service. Photos stay in this browser's IndexedDB; they do not sync across devices. Clearing browser data can remove them. Export data combines this tab's preferences, private tools and current choices for a reviewed handoff; personal photos are optional. Keep the file private. The separate private tools backup remains the in-app restore format. New inventory still requires a reviewed change; purchases are never added automatically.</p>
    </div><nav id="about-navigation" class="screen-pager" aria-label="Information pages"></nav><button class="primary-button close-dialog-button">Back to the wardrobe</button></dialog>`;

setupFashionScoreDialog(app);

const previewWallpaper = createPreviewWallpaper(document.querySelector<HTMLElement>('#issue')!, notify);
function updateWallpaper(): void {
  previewWallpaper.show(view === 'studio' ? document.querySelector('#look-photo img')
    : view === 'random' ? document.querySelector('#random-photo img') : null);
}

function updateCollectionPhotoRatio(desk: HTMLElement, preview: HTMLElement): void {
  const photo = preview.querySelector<HTMLImageElement | HTMLCanvasElement>(
    ':scope > .image-frame img, .supplied-worn-preview img, .outfit-template > canvas');
  desk.style.removeProperty('--collection-photo-ratio');
  const setRatio = (width: number, height: number) => {
    if (width > 0 && height > 0) desk.style.setProperty('--collection-photo-ratio', String(width / height));
  };
  if (photo instanceof HTMLCanvasElement) setRatio(photo.width, photo.height);
  if (photo instanceof HTMLImageElement) {
    setRatio(photo.naturalWidth || Number(photo.getAttribute('width')),
      photo.naturalHeight || Number(photo.getAttribute('height')));
    photo.addEventListener('load', () => {
      if (photo.isConnected) setRatio(photo.naturalWidth, photo.naturalHeight);
    }, { once: true });
  }
}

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
  const stage = frame.closest<HTMLElement>('.studio-scene');
  if (stage) stage.dataset.imageFailed = 'true';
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

function updateStudio(stage: HTMLElement, look: Outfit): void {
  const family = getGarment(look.topId).family;
  stage.dataset.scene = ['sand', 'brown', 'red'].includes(family) ? 'cool'
    : ['white', 'grey', 'lilac'].includes(family) ? 'stone' : 'daylight';
  stage.dataset.subject = 'true';
  stage.dataset.photograph = String(!outfitUsesReference(look));
  delete stage.dataset.imageFailed;
  if (hasOutfitArtwork(look)) stage.style.setProperty('--studio-subject', `url("${asset(outfitImage(look))}")`);
  else stage.style.removeProperty('--studio-subject');
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
for (const stage of app.querySelectorAll<HTMLElement>('.studio-scene')) {
  let frame = 0, x = .4, y = .25;
  const reset = (): void => {
    cancelAnimationFrame(frame); frame = 0;
    for (const property of ['--key-x', '--key-y', '--shadow-x', '--shadow-skew', '--exposure']) stage.style.removeProperty(property);
  };
  stage.addEventListener('pointermove', (event) => {
    if (stage.dataset.photograph === 'true' || reducedMotion.matches || event.pointerType !== 'mouse') return;
    const box = stage.getBoundingClientRect();
    if (!box.width || !box.height) return;
    x = Math.max(0, Math.min(1, (event.clientX - box.left) / box.width));
    y = Math.max(0, Math.min(1, (event.clientY - box.top) / box.height));
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      stage.style.setProperty('--key-x', `${25 + x * 50}%`);
      stage.style.setProperty('--key-y', `${10 + y * 40}%`);
      stage.style.setProperty('--shadow-x', `${(0.5 - x) * 32}px`);
      stage.style.setProperty('--shadow-skew', `${(0.5 - x) * 8}deg`);
      stage.style.setProperty('--exposure', `${1.04 + (1 - y) * .06}`);
    });
  });
  stage.addEventListener('pointerleave', reset);
  stage.addEventListener('pointercancel', reset);
  reducedMotion.addEventListener('change', reset);
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', reset);
}

function persist(): boolean {
  try {
    savePreferences(window.localStorage, preferences);
    return true;
  } catch (error) {
    console.warn('Wardrobe preferences could not be saved.', error);
    const notice = document.querySelector<HTMLElement>('#storage-notice')!;
    notice.textContent = 'Browser storage is unavailable or full. Changes work for this visit only; use Export data before leaving.';
    notice.hidden = false;
    return false;
  }
}

let renderedGarments: { id: string; photo: string | undefined }[] = [];
function collectionTypeButtons(): string {
  const items = wardrobe.filter(item => matchesCollection(item, category, 'all'));
  const types = collectionTypes.filter(type => collectionTypeInCategory(type, category))
    .map(type => ({ ...type, count: items.filter(item => matchesCollection(item, category, type.id)).length }))
    .filter(type => category !== 'accessories' || type.count > 0);
  return `<button data-collection-type="all" aria-pressed="true">All types <span>${items.length}</span></button>`
    + types.map(type => `<button data-collection-type="${type.id}" aria-pressed="false">${type.label} <span>${type.count}</span></button>`).join('');
}

function renderGarments(resetScroll = false): void {
  const gallery = document.querySelector<HTMLElement>('#garments')!;
  const inventoryOnly = isInventoryOnlyCategory(category) || category === 'accessory' && collectionType === 'belts';
  gallery.closest<HTMLElement>('.workspace')!.toggleAttribute('data-inventory-only', inventoryOnly);
  document.querySelector<HTMLElement>('#collection-status')!.hidden = inventoryOnly;
  const items = sortCollection(wardrobe.filter((item) => matchesCollection(item, category, collectionType)
    && `${item.name} ${item.detail}`.toLowerCase().includes(search.toLowerCase())), collectionSort, collectionSortDirection);
  const next = items.map(item => ({ id: item.id, photo: tools?.photoFor(item.id) }));
  if (next.length && next.length === renderedGarments.length && next.every((item, index) =>
    item.id === renderedGarments[index].id && item.photo === renderedGarments[index].photo)) {
    for (const card of gallery.querySelectorAll<HTMLButtonElement>('[data-garment]')) {
      const selected = (collectionSelection ?? ownedPieces(preferences.outfit)).includes(card.dataset.garment!);
      if (card.getAttribute('aria-pressed') === String(selected)) continue;
      card.setAttribute('aria-pressed', String(selected));
      card.classList.toggle('is-wearing', selected);
    }
    if (resetScroll) gallery.scrollTop = 0;
    return;
  }
  const scrollTop = resetScroll ? 0 : gallery.scrollTop;
  const focused = gallery.contains(document.activeElement) && document.activeElement instanceof HTMLButtonElement
    ? document.activeElement.dataset.garment ?? document.activeElement.dataset.accessoryPreview : undefined;
  document.querySelector('#garments')!.innerHTML = items.length ? items.map(item => {
    const quantity = garmentQuantity(item.id);
    const unit = item.category === 'footwear'
      || ['arm-sleeves', 'ankle-socks', 'crew-socks', 'knee-sleeves', 'fitness-gloves'].includes(item.model)
      ? 'pairs' : 'copies';
    const badge = quantity > 1 ? `<span class="garment-quantity" role="img" aria-label="${quantity} owned ${unit}">${quantity}</span>` : '';
    const body = `<span class="garment-art">${garmentPhoto(item.id, 'card')}${badge}</span><span class="garment-info"><strong>${item.name}</strong></span>`;
    if (bodyAccessoryFor(item.id)) return `<button type="button" class="garment-card" data-garment-record="${item.id}" data-accessory-preview="${item.id}" aria-haspopup="dialog" aria-controls="accessory-preview" aria-label="Preview ${item.name}">${body}</button>`;
    if (!isOutfitGarment(item)) return `<article class="garment-card" data-garment-record="${item.id}">${body}</article>`;
    const selected = (collectionSelection ?? ownedPieces(preferences.outfit)).includes(item.id);
    return `<button class="garment-card ${selected ? 'is-wearing' : ''}" data-garment="${item.id}" aria-pressed="${selected}" aria-label="Select ${item.name}"${quantity > 1 ? ` aria-description="${quantity} owned ${unit}"` : ''}>${body}</button>`;
  }).join('') : '<p class="empty-state">No pieces match. Try another search or filter.</p>';
  renderedGarments = next;
  gallery.scrollTop = scrollTop;
  if (focused) gallery.querySelector<HTMLButtonElement>(`[data-garment="${focused}"], [data-accessory-preview="${focused}"]`)?.focus({ preventScroll: true });
}

function matchingSelection(ids: string[], look: Outfit, exact = false): Outfit | undefined {
  const match = matchCollection(ids, look);
  return exact && match && (!validOutfit(look) || outfitKey(match) !== outfitKey(look)) ? undefined : match;
}

function currentCollectionMatch(): Outfit | undefined {
  return collectionSelection && matchingSelection(collectionSelection, requestedLook ?? preferences.outfit, !!requestedLook);
}

function renderSelectedPieces(): void {
  const look = preferences.outfit;
  const gallery = document.querySelector<HTMLElement>('#selected-look')!;
  const scrollTop = gallery.scrollTop;
  const ids = collectionSelection === undefined
    ? outfitGarmentIds(look)
    : selectedGarments(collectionSelection).map(item => item.id);
  const match = collectionSelection === undefined ? look : currentCollectionMatch();
  if (!ids.includes(exploredGarment)) exploredGarment = '';
  gallery.dataset.top = match?.topId ?? '';
  gallery.dataset.bottom = match?.bottomId ?? '';
  gallery.dataset.outer = match?.topId === blueIvoryCheckId ? ''
    : ids.find(id => outerwear.some(garment => garment.id === id)) ?? '';
  gallery.innerHTML = ids.length ? ids.map(id => {
    const owned = wardrobe.some(item => item.id === id);
    const olive = id === shortSleeveReference.id && look.shortSleeveColor === 'light-olive';
    const name = olive ? 'Olive half sleeve' : getGarment(id).name;
    const image = olive ? photograph('light-olive-half-sleeve-reference', '') : garmentPhoto(id, 'card');
    return `<figure data-selected-piece="${id}">${owned ? `<button class="piece-browse" data-browse-garment="${id}" aria-label="See all looks with ${name}" aria-pressed="${exploredGarment === id}" aria-controls="garment-looks-list" aria-describedby="garment-looks-count">${image}</button>` : image}<figcaption><strong>${name}</strong><span>${owned ? 'Owned piece' : 'Styling reference / not inventory'}</span></figcaption>${owned ? `<button class="remove-button" data-remove-piece="${id}" aria-label="Remove ${name} from selection">Remove<span class="remove-piece-name"> ${name}</span></button>` : ''}</figure>`;
  }).join('') : '<p class="selection-empty">Your chosen pieces will appear here.</p>';
  gallery.scrollTop = scrollTop;
  document.querySelector('#selection-label')!.textContent = collectionSelection === undefined
    ? (outfitHasSweatpants(look) || ['polo', 'traditional'].includes(outfitMode(look))) && !hasOutfitArtwork(look) ? 'GARMENT REFERENCES' : 'ON THE MODEL'
    : 'YOUR SELECTION';
  document.querySelector('#selection-count')!.textContent = `${ids.length} ${ids.length === 1 ? 'piece' : 'pieces'}`;
  document.querySelector<HTMLButtonElement>('#selection-clear')!.disabled = ids.length === 0;
  document.querySelector<HTMLElement>('#selection-restore')!.hidden = collectionSelection === undefined || match !== undefined;
  renderGarmentLooks();
}

function garmentLookConstraints(): string[] {
  const ids = collectionSelection ?? ownedPieces(preferences.outfit);
  if (!ids.includes(exploredGarment)) exploredGarment = '';
  return exploredGarment ? [exploredGarment] : ids;
}

let garmentLookBoardPhotos = new Map<string, string | undefined>();
function renderGarmentLooks(): void {
  const gallery = document.querySelector<HTMLElement>('#garment-looks-list')!;
  const ids = garmentLookConstraints();
  const constraintKey = `${exploredGarment}:${[...ids].sort().join('|')}`;
  const count = document.querySelector<HTMLElement>('#garment-looks-count')!;
  document.querySelectorAll<HTMLButtonElement>('[data-browse-garment]').forEach(button =>
    button.setAttribute('aria-pressed', String(button.dataset.browseGarment === exploredGarment)));
  gallery.setAttribute('aria-label', exploredGarment
    ? `All looks containing ${getGarment(exploredGarment).name}`
    : 'All looks containing every selected owned piece');
  gallery.dataset.exploredGarment = exploredGarment;
  const photoChanged = [...garmentLookBoardPhotos].some(([id, photo]) => tools?.photoFor(id) !== photo);
  if (gallery.dataset.constraintKey !== constraintKey || photoChanged) {
    const looks = garmentLooks(ids);
    garmentLookBoardPhotos = new Map();
    count.textContent = ids.length
      ? `${looks.length} looks / ${looks.filter(hasOutfitArtwork).length} with editorials · ${exploredGarment ? `Focused on ${getGarment(exploredGarment).name}` : `All ${ids.length} owned ${ids.length === 1 ? 'piece' : 'pieces'}`}`
      : 'No owned pieces selected. Add a garment from Collection to see its looks.';
    gallery.innerHTML = looks.length ? looks.map(look => {
      const sweatpants = outfitHasSweatpants(look);
      const style = sweatpants ? undefined : fashionDirections.find(style => styleMatchesOutfit(style, look));
      const editorial = hasOutfitArtwork(look);
      const recipe = editorial ? undefined : boardForOutfit(look)!;
      const picture = editorial
        ? photograph(outfitImage(look), `Fictional outfit: ${outfitLabel(look)}`, 'loading="lazy" width="600" height="800"')
        : sweatpants ? outfitBoard(recipe!, id => {
          const photo = tools?.photoFor(id);
          garmentLookBoardPhotos.set(id, photo);
          return photo;
        }, true) : outfitQuickLook(recipe!);
      return `<div class="garment-look-entry"><button class="garment-look" data-garment-look="${outfitKey(look)}" data-look-image="${outfitImage(look)}" aria-pressed="false">
        <span class="garment-look-art">${picture}</span>
        <span class="garment-look-copy"><small>${sweatpants ? 'Manual combination' : style?.name ?? 'Owned combination'}</small><strong>${outfitEditorialTitle(look)}</strong><span>${outfitLabel(look)}</span><em>View look &rarr;</em></span>
      </button>${scoreDetailsButton(look)}</div>`;
    }).join('') : `<p class="selection-empty">${ids.length
      ? 'No supported looks contain all these pieces together. Click one listed piece to explore it, or remove a piece to broaden the results.'
      : 'Choose owned garments in Collection. Their supported looks will appear here automatically.'}</p>`;
    if (gallery.dataset.constraintKey !== constraintKey) gallery.scrollTop = 0;
    gallery.dataset.constraintKey = constraintKey;
  }
  const active = requestedLook ?? (collectionSelection === undefined || currentCollectionMatch()
    ? preferences.outfit : undefined);
  gallery.querySelectorAll<HTMLButtonElement>('[data-garment-look]').forEach(button =>
    button.setAttribute('aria-pressed', String(active !== undefined && button.dataset.lookImage === outfitImage(active))));
  renderOutfitTemplates(gallery);
}

function selectCollection(ids: string[], styling?: Outfit): void {
  const pieces = selectedGarments(ids);
  collectionSelection = ids;
  requestedLook = styling;
  if (styling) {
    const match = matchingSelection(ids, styling, true);
    if (match) wear(match, true);
    else renderOutfit();
    return;
  }
  const closedCheck = pieces.length === 2 && pieces.some(garment => garment.id === blueIvoryCheckId);
  const outer = pieces.find(garment => garment.category === 'outerwear' && !standaloneCosplayFor(garment.id) && !(closedCheck && garment.id === blueIvoryCheckId));
  const top = pieces.find(garment => garment.category === 'top' || standaloneCosplayFor(garment.id) || closedCheck && garment.id === blueIvoryCheckId);
  const bottom = pieces.find(garment => garment.category === 'bottom');
  if (top && bottom && ((outer && pieces.length === 3) || (!outer && pieces.length === 2 && preferences.outfit.outerId))) {
    const look: Outfit = outer ? { topId: top.id, bottomId: bottom.id, outerId: outer.id }
      : { topId: top.id, bottomId: bottom.id };
    if (validOutfit(look) && !isBusinessCasualBracesOutfit(look)) {
      requestedLook = look;
      wear(look, true);
      return;
    }
  }
  const match = matchCollection(ids, preferences.outfit);
  if (match) wear(match, true);
  else renderOutfit();
}

function renderUncataloguedSelection(): void {
  const count = collectionSelection!.length;
  const complete = count >= 2;
  const recipe = requestedLook ? boardForOutfit(requestedLook) : outfitBoardRecipes().find(recipe =>
    recipe.garmentIds.length === count && recipe.garmentIds.every(id => collectionSelection!.includes(id)));
  const unsupportedSweatpants = !recipe && collectionSelection!.some(id => isSweatpant(getGarment(id)));
  const unsupportedJoggers = !recipe && collectionSelection!.some(id => getGarment(id).model === 'cargo-jogger');
  const unsupportedPolo = !recipe && collectionSelection!.some(id => getGarment(id).model === 'polo-shirt');
  const unsupportedTraditional = !recipe && collectionSelection!.some(id => isTraditionalTop(id) || getGarment(id).model === 'traditional-bottom' || id === silverGrayDupattaId);
  const incompleteBracesSet = !recipe && collectionSelection!.some(id => businessCasualBracesRole(id));
  document.querySelector('#selection-board')!.innerHTML = recipe
    ? `<div class="combination-visuals">${outfitQuickLook(recipe)}<div>${outfitBoard(recipe, id => tools?.photoFor(id))}</div></div>${requestedLook ? '' : scoreDetailsButton(recipe.outfit, { recipeKey: recipe.key })}` : '';
  const review = document.querySelector<HTMLButtonElement>('#review-combination')!;
  review.hidden = !recipe;
  if (recipe) review.dataset.reviewCombination = recipe.garmentIds.join('--');
  const ratingStatus = document.querySelector<HTMLElement>('#combination-rating-status')!;
  ratingStatus.hidden = !recipe;
  ratingStatus.textContent = imageGenerationMessage(imageGenerationPolicy(recipe), productOnlyMessage(recipe),
    Boolean(recipe && !recipe.images && !photographicPreviewPending(recipe) && !missingOliveCheckTemplate(recipe)));
  const desk = document.querySelector<HTMLElement>('.outfit-desk')!;
  desk.dataset.mode = 'selection';
  desk.dataset.stylingStatus = 'uncatalogued';
  delete desk.dataset.bottom;
  const scene = document.querySelector<HTMLElement>('#look-scene')!;
  delete scene.dataset.subject;
  delete scene.dataset.photograph;
  delete scene.dataset.imageFailed;
  scene.style.removeProperty('--studio-subject');
  document.querySelector<HTMLInputElement>('#lock-piece')!.disabled = true;
  document.querySelector('#look-photo')!.replaceChildren();
  updateWallpaper();
  document.querySelector('#look-rating')!.innerHTML = requestedLook ? scoreBadge(requestedLook, true) : '';
  document.querySelector('#current-title')!.textContent = count === 0 ? 'A fresh start.' : complete ? 'A look to create.' : 'Keep building.';
  document.querySelector<HTMLButtonElement>('#save-look')!.disabled = true;
  document.querySelector<HTMLElement>('#save-look')!.hidden = true;
  document.querySelector<HTMLElement>('#combination-empty')!.hidden = false;
  document.querySelector('#combination-empty-title')!.textContent = complete
    ? unsupportedSweatpants ? 'Not a supported combination.' : 'Not in the catalogue. Yet.'
    : count ? 'Add another piece.' : 'Start with a piece.';
  document.querySelector('#combination-empty-message')!.textContent = unsupportedSweatpants
    ? 'Choose one standalone graphic tee or an eligible oversized half-sleeve tee with these sweatpants. Remove any extra pieces; layers and accessories are not supported.'
    : complete
    ? unsupportedPolo ? 'Choose one oversized polo with straight-fit jeans or pleated joggers, tucked or untucked. Cargo, carpenter jeans and layers are outside this style.'
    : unsupportedTraditional ? 'Choose a traditional top and its specified bottom. The Silver-Gray Dupatta is optional with kurtas only.'
    : incompleteBracesSet ? 'For this Business Casual look, choose all four pieces: the mint shirt, checked tie, black suspenders and charcoal tailored trousers.'
    : unsupportedJoggers ? 'These cargo joggers support Hoodie Fever or Sweatshirts, untucked and without layers. Other tops are outside the supported styles: no template or assessment is invented. Your selected pieces and older private outfits are preserved; export a request to propose another style.'
    : recipe ? 'No dedicated editorial preview for this exact selection.' : 'No compatible colour template exists for these pieces.'
    : 'Open Collection and choose the pieces you want together. Existing combinations will show their model image here.';
  document.querySelector<HTMLElement>('#export-combination')!.hidden = !complete || unsupportedSweatpants;
  document.querySelector<HTMLElement>('#combination-export-note')!.hidden = !complete || unsupportedSweatpants;
  renderOutfitTemplates(document.querySelector('#selection-board')!);
  document.querySelector('#collection-status')!.textContent = complete
    ? `${count} pieces selected. ${unsupportedSweatpants ? 'No supported sweatpants combination.' : 'No exact catalogue combination yet. Export the request from The look.'}`
    : `${count} ${count === 1 ? 'piece' : 'pieces'} selected. Choose more pieces; select again to remove.`;
}

function recommendationChoices() {
  const choices = recommendations(mood, locked);
  return tools?.rankRecommendations(choices) ?? choices;
}

function renderRecommendation(): void {
  stylistPager?.dispose();
  const choices = recommendationChoices();
  recommendationIndex = choices.length ? recommendationIndex % choices.length : 0;
  const look = choices[recommendationIndex];
  document.querySelector<HTMLButtonElement>('#try-look')!.disabled = !look;
  document.querySelector<HTMLButtonElement>('#next-look')!.disabled = !look;
  document.querySelector('#recommendation')!.innerHTML = look ? `<p class="pairing-kicker">PAIRING ${String(recommendationIndex + 1).padStart(2, '0')} / ${String(choices.length).padStart(2, '0')} &mdash; COLOUR-REVIEWED</p><h3>${look.title}</h3>${scores(look, true)}<p class="pairing-names">${getGarment(look.topId).name} + ${getGarment(look.bottomId).name}</p>` : '<div class="no-pairing"><h3>No matching curated pairings.</h3><p>No reviewed outfit meets this selection. Try another mood or unlock the top; a held pairing will not be substituted.</p></div>';
  stylistPager = new ScreenPager(document.querySelector('#stylist-pages')!, document.querySelector('#stylist-navigation')!,
    { flatten: true, page: stylistPage, changed: page => { stylistPage = page; } });
}

function renderOutfit(): void {
  if (collectionSelection === undefined && !hasOutfitArtwork(preferences.outfit) && !preferences.outfit.outerId
    && !['hoodie', 'sweatshirt', 'mandarin', 'colored-shirts', 'polo', 'traditional'].includes(outfitMode(preferences.outfit)) && preferences.outfit.bottomId !== cargoDenim.id
    && !outfitHasSweatpants(preferences.outfit) && !['pleated-jogger', 'carpenter-jeans'].includes(getGarment(preferences.outfit.bottomId).model)) {
    collectionSelection = ownedPieces(preferences.outfit);
    requestedLook = preferences.outfit;
  }
  document.querySelector<HTMLElement>('#combination-empty')!.hidden = true;
  document.querySelector<HTMLElement>('#combination-export-status')!.hidden = true;
  document.querySelector<HTMLElement>('#save-look')!.hidden = false;
  document.querySelector<HTMLElement>('#combine-cosplay-hem-control')!.hidden = true;
  document.querySelector<HTMLElement>('#combine-sweatpants-hem-control')!.hidden = true;
  renderSelectedPieces();
  if (collectionSelection !== undefined && !currentCollectionMatch()) {
    renderUncataloguedSelection();
    renderCombinations();
    renderGarments();
    return;
  }
  document.querySelector('#collection-status')!.textContent = collectionSelection === undefined
    ? 'Choose pieces together. Select again to remove; Clear all starts a fresh selection.'
    : `${collectionSelection.length} pieces selected. Exact catalogue combination shown. Select again to remove.`;
  const look = describeOutfit(preferences.outfit);
  const hemRecipe = cosplayLookFor(look.outerId);
  document.querySelector<HTMLElement>('#combine-cosplay-hem-control')!.hidden = !hemRecipe || cosplayHems(hemRecipe).length < 2;
  document.querySelector<HTMLSelectElement>('#combine-cosplay-hem')!.value = outfitTuck(look) ?? 'untucked';
  if (outfitHasSweatpants(look) && sweatpantTopHems(getGarment(look.topId)).length > 1) {
    document.querySelector<HTMLElement>('#combine-sweatpants-hem-control')!.hidden = false;
    document.querySelector<HTMLSelectElement>('#combine-sweatpants-hem')!.value = outfitTuck(look)!;
  }
  const mode = outfitMode(look);
  document.querySelector<HTMLInputElement>('#lock-piece')!.disabled = look.topId === shortSleeveReference.id;
  document.querySelector('#current-title')!.textContent = outfitEditorialTitle(look);
  document.querySelector('#look-rating')!.innerHTML = scores(look);
  const desk = document.querySelector<HTMLElement>('.outfit-desk')!;
  desk.dataset.bottom = look.bottomId;
  desk.dataset.mode = mode;
  desk.dataset.stylingStatus = look.status;
  const preview = outfitPreviewFor(look);
  const recipe = 'recipe' in preview ? preview.recipe : undefined;
  const product = garmentOnlyPreview(recipe);
  const photo = document.querySelector<HTMLElement>('#look-photo')!;
  photo.innerHTML = product && recipe ? `${outfitBoard(recipe, id => tools?.photoFor(id), true)}<span class="preview-status" role="status">Model preview unavailable</span>`
    : recipe ? outfitQuickLook(recipe)
    : preview.kind === 'editorial' ? photograph(preview.image,
      `Fictional ${mode === 'layered' ? 'layered' : 'single-top'} palette study: ${outfitLabel(look)}. Not your exact garments or fit.`, 'width="600" height="800"')
    : '<span class="image-failure" role="status">No registered photographic preview for this selection. The selected garment references remain available.</span>';
  updateCollectionPhotoRatio(desk, photo);
  updateWallpaper();
  updateStudio(document.querySelector<HTMLElement>('#look-scene')!, look);
  if (recipe) {
    document.querySelector<HTMLElement>('#look-scene')!.style.removeProperty('--studio-subject');
    renderOutfitTemplates(photo);
  }
  const saved = preferences.saved.some((item) => outfitKey(item) === outfitKey(look));
  const saveButton = document.querySelector<HTMLButtonElement>('#save-look')!;
  saveButton.querySelector('span')!.textContent = saved ? 'Saved' : 'Save';
  saveButton.setAttribute('aria-pressed', String(saved));
  saveButton.setAttribute('aria-label', saved ? 'Remove outfit from Saved' : 'Save outfit');
  saveButton.disabled = false;
  renderCombinations();
  renderGarments();
}

const bottomGroupNames: Record<TrouserKind, string> = {
  cargo: 'Cargo jeans', jeans: 'Plain denim', 'cargo-jogger': 'Cargo joggers',
  'pleated-jogger': 'Pleated joggers', 'carpenter-jeans': 'Carpenter jeans', 'traditional-bottom': 'Traditional bottoms',
  'tailored-trousers': 'Tailored trousers', sweatpants: 'Sweatpants',
};

function renderStyle(style: FashionDirection, active: Outfit | undefined): void {
  const look = styleLooks.get(style.id)!;
  const { outfit, pieces } = look;
  const family = document.querySelector<HTMLElement>(`[data-style-family="${style.id}"]`)!;
  const select = (field: StyleField | 'sleeves', label: string, values: string[], current: string, show: boolean,
    name: (id: string) => string) => {
    const control = family.querySelector<HTMLSelectElement>(`[data-gallery-${field}]`)!;
    const wrapper = control.closest('label')!;
    wrapper.hidden = !show;
    wrapper.querySelector('span')!.textContent = label;
    control.setAttribute('aria-label', label);
    const optionsKey = values.join('|');
    if (control.dataset.optionsKey !== optionsKey || control.options.length !== values.length) {
      const options = values.map(value => new Option(name(value), value));
      if (field === 'bottom') {
        const groups = new Map<TrouserKind, HTMLOptGroupElement>();
        for (const option of options) {
          const kind = trouserKind(option.value);
          const group = groups.get(kind) ?? document.createElement('optgroup');
          group.label = bottomGroupNames[kind];
          group.append(option);
          groups.set(kind, group);
        }
        control.replaceChildren(...(groups.size > 1 ? groups.values() : options));
      } else {
        control.replaceChildren(...options);
      }
      control.dataset.optionsKey = optionsKey;
    }
    control.value = current;
    control.disabled = !show || values.length < 2;
  };
  const garmentName = (id: string) => id ? getGarment(id).name : 'No inner';
  const stylingName = (id: string) => `${id[0]?.toUpperCase()}${id.slice(1)}`;
  const namedPiece = style.id === 'graphic-tees' || style.id === 'cosplay';
  const layered = Boolean(pieces.top && pieces.outer);
  const tops = styleOptions(style.id, look, 'top');
  const addInner = family.querySelector<HTMLButtonElement>('[data-add-style-inner]');
  const canAddInner = !!addInner && !layered && tops.some(Boolean);
  if (addInner) addInner.hidden = !canAddInner;
  family.querySelector('legend')!.hidden = !layered;
  select('top', layered ? 'Inner' : 'Top', tops, pieces.top, !namedPiece || layered, garmentName);
  select('outer', namedPiece && !layered ? 'Top' : 'Outer', styleOptions(style.id, look, 'outer'), pieces.outer,
    layered || namedPiece, id => style.id === 'cosplay' ? cosplayLookFor(id)?.name ?? standaloneCosplayFor(id)?.name ?? garmentName(id) : garmentName(id));
  select('bottom', 'Bottom', styleOptions(style.id, look, 'bottom'), pieces.bottom, true, garmentName);
  if (style.id === traditionalStyleId) {
    const accessories = styleOptions(style.id, look, 'accessory');
    select('accessory', 'Accessory', accessories, pieces.accessory ?? '', accessories.length > 0, id => id ? garmentName(id) : 'No dupatta');
  }
  const hems = styleOptions(style.id, look, 'hem');
  select('hem', 'Hem', hems, pieces.hem, hems.length > 1, stylingName);
  const sleeves = hasSleeveOptions(outfit) ? styleSleeves.get(outfit.outerId) ?? checkedShacketSleeves(outfit.outerId) : undefined;
  select('sleeves', 'Outer sleeves', sleeves ? ['straight', 'rolled'] : [], sleeves ?? '', !!sleeves, stylingName);

  const card = family.querySelector<HTMLButtonElement>('[data-use-style]')!;
  const badges = family.querySelector<HTMLElement>('[data-style-scores]')!;
  const key = outfitKey(outfit);
  if (card.dataset.outfitKey !== key || card.dataset.sleeves !== (sleeves ?? '')) {
    const title = outfitEditorialTitle(outfit);
    const label = outfitLabel(outfit);
    const recipe = boardForOutfit(outfit);
    const editorial = hasOutfitArtwork(outfit);
    const product = garmentOnlyPreview(recipe);
    const picture = editorial
      ? photograph(outfitImage(outfit), `Fictional model editorial: ${label}.`, 'loading="lazy" width="600" height="800"')
      : product ? garmentPhoto(outfit.topId) : recipe ? outfitQuickLook(recipe, sleeves)
      : '<span class="style-preview-pending" role="status">Model preview unavailable.</span>';
    const sleeveNote = sleeves ? '<p>Straight and rolled sleeves use the same outfit and rating.</p>' : '';
    const planned = (style.plannedVariants ?? []).map(variant => `<p>${variant.note}</p>`).join('');
    const overviewNote = style.id === 'carpenter-jeans' ? `<p>${style.note}</p>` : '';
    const notes = `${sleeveNote}${planned}${overviewNote}`;
    const details = family.querySelector<HTMLDetailsElement>('[data-style-options]')!;
    details.hidden = !notes && !sleeves && !canAddInner && hems.length < 2;
    details.querySelector('[data-style-notes]')!.innerHTML = notes;
    card.innerHTML = `<span class="style-art">${picture}</span><span class="style-info"><strong>${title}</strong><small>${label}</small>${product ? '<small role="status">Model preview unavailable</small>' : ''}<span class="style-use-label">Use this outfit &rarr;</span></span>`;
    badges.innerHTML = `${scoreBadge(outfit, true, { sleeves })}${personalBadge(outfit, false)}`;
    card.dataset.outfitKey = key;
    card.dataset.sleeves = sleeves ?? '';
    card.setAttribute('aria-label', `Use this outfit: ${label}`);
  } else {
    badges.querySelector('.personal-rating')!.outerHTML = personalBadge(outfit, false);
  }
  const fixedPieces = family.querySelector<HTMLElement>('[data-style-fixed-pieces]');
  if (fixedPieces) {
    const recipe = isBusinessCasualBracesOutfit(outfit) ? boardForOutfit(outfit) : undefined;
    fixedPieces.hidden = !recipe;
    fixedPieces.innerHTML = recipe ? outfitBoard(recipe, id => tools?.photoFor(id)) : '';
  }
  card.setAttribute('aria-pressed', String(!!active && outfitKey(active) === key
    && (!sleeves || sleeves === checkedShacketSleeves(outfit.outerId!))));
}

function renderCombinations(styleId?: string): void {
  const look = preferences.outfit;
  const pending = collectionSelection !== undefined && !currentCollectionMatch();
  for (const style of styleFamilies) if (!styleId || style.id === styleId) {
    renderStyle(style, pending ? requestedLook : look);
  }
  document.querySelector('#combination-summary')!.textContent = pending
    ? 'Browsing only changes the preview. Choose Use this outfit to apply your selection.'
    : outfitUsesReference(look) ? 'Historical reference; select a current owned look below.'
    : `${outfitEditorialTitle(look)} ${['', '', 'Two', 'Three', 'Four'][outfitGarmentIds(look).length]} owned pieces.`;
  renderOutfitTemplates(document.querySelector('#studio-view')!);
}

function wear(outfit: Outfit, keepCollectionSelection = false): void {
  if (!validOutfit(outfit)) throw new Error('Choose a supported outfit before replacing the current look.');
  if (!keepCollectionSelection) {
    collectionSelection = undefined;
    requestedLook = undefined;
  }
  preferences.outfit = { topId: outfit.topId, bottomId: outfit.bottomId,
    ...(outfit.outerId ? { outerId: outfit.outerId } : {}),
    ...(outfit.accessoryId !== undefined ? { accessoryId: outfit.accessoryId } : {}),
    ...(outfit.layered !== undefined ? { layered: outfit.layered } : {}),
    ...(outfit.shortSleeveColor ? { shortSleeveColor: outfit.shortSleeveColor } : {}),
    ...(outfit.tuck ? { tuck: outfit.tuck } : {}) };
  for (const style of styleFamilies) {
    const match = matchStyleLook(style.id, preferences.outfit);
    if (match) styleLooks.set(style.id, match);
  }
  if (outfit.topId === shortSleeveReference.id) {
    locked = undefined; document.querySelector<HTMLInputElement>('#lock-piece')!.checked = false;
  } else if (locked) locked.id = outfit.topId;
  renderOutfit();
  renderRecommendation();
  persist();
  tools?.refresh();
}

function renderSaved(): void {
  const groups = new Map<string, Preferences['saved']>();
  for (const look of preferences.saved) {
    const key = savedCombinationKey(look), variants = groups.get(key) ?? [];
    variants.push(look); groups.set(key, variants);
  }
  document.querySelector('#saved-count')!.textContent = String(groups.size);
  document.querySelector<HTMLButtonElement>('#export-looks')!.disabled = preferences.saved.length === 0;
  document.querySelector('#saved-grid')!.innerHTML = preferences.saved.length ? [...groups.entries()].map(([key, variants]) => {
    const look = variants.find(variant => variant.id === savedVariants.get(key)) ?? variants[0];
    const recipe = boardForOutfit(look);
    const picture = hasOutfitArtwork(look) ? photograph(outfitImage(look), outfitLabel(look), 'loading="lazy"')
      : recipe ? outfitHasSweatpants(look) ? outfitBoard(recipe, id => tools?.photoFor(id), true) : outfitQuickLook(recipe)
      : '<span class="style-preview-pending">Editorial preview not created</span>';
    const title = describeOutfit(look).title.replace(/[&<>"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]!);
    const variant = variants.length > 1 ? `<select class="saved-variant" data-saved-variant="${key}" aria-label="Saved styling variant">${variants.map(option => {
      const hem = outfitTuck(option);
      return `<option value="${option.id}"${option.id === look.id ? ' selected' : ''}>${hem === 'tucked' ? 'Tucked' : hem === 'untucked' ? 'Untucked' : 'Layered'}</option>`;
    }).join('')}</select>` : '';
    return `<article class="saved-card" data-outfit-key="${look.id}" data-saved-combination="${key}">
      <div class="saved-art">${picture}</div>
      <div class="saved-actions">
        <h3 title="${title}">${title}</h3>
        <button class="secondary-button" data-wear-saved="${look.id}" aria-label="Use this outfit" title="Use this outfit"><span class="saved-use-label">Use this outfit</span><span aria-hidden="true">&rarr;</span></button>
        <button class="remove-button" data-remove="${look.id}" aria-label="Remove ${title} and its saved variants from saved outfits">&times;</button>
      </div>
      <div class="saved-footer">${scoreDetailsButton(look)}${variant}</div>
    </article>`;
  }).join('')
    : '<div class="saved-empty"><p class="eyebrow">AN ARCHIVE OF YOUR OWN</p><h3>A good outfit is<br><em>worth remembering.</em></h3><p>Build a pairing, then save it for another day.</p><button class="primary-button" data-nav="studio">Explore your wardrobe &rarr;</button></div>';
  renderOutfitTemplates(document.querySelector('#saved-grid')!);
}

function navigate(next: typeof view): void {
  view = next;
  document.querySelector<HTMLElement>('#studio-view')!.hidden = view !== 'studio';
  document.querySelector<HTMLElement>('#random-view')!.hidden = view !== 'random';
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
  if (view === 'studio') { stylistPager?.refresh(); renderOutfitTemplates(document.querySelector('#studio-view')!); }
  updateWallpaper();
}

function showPanel(panel: string): void {
  if (panel === 'stylist') {
    navigate('tools');
    tools?.openPairings();
    return;
  }
  document.querySelector<HTMLElement>('#outfit-boards')!.hidden = panel !== 'boards';
  const compareRoot = document.querySelector<HTMLElement>('#outfit-compare')!;
  compareRoot.hidden = panel !== 'compare';
  if (panel === 'compare') {
    comparison ??= new OutfitComparison(compareRoot, id => tools?.photoFor(id), boardForOutfit(requestedLook ?? preferences.outfit));
    comparison.refresh();
  }
  document.querySelector<HTMLElement>('.workspace')!.dataset.panel = panel;
  renderOutfitTemplates(document.querySelector('#studio-view')!);
  document.querySelectorAll<HTMLButtonElement>('button[data-panel]').forEach(item =>
    item.setAttribute('aria-pressed', String(item.dataset.panel === panel)));
  stylistPager?.refresh();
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
    collectionType = 'all';
    document.querySelectorAll<HTMLButtonElement>('[data-category]').forEach((filter) => filter.setAttribute('aria-pressed', String(filter.dataset.category === category)));
    document.querySelector('#collection-types')!.innerHTML = collectionTypeButtons();
    const typeLabel = document.querySelector<HTMLElement>('#collection-type-label')!;
    typeLabel.textContent = 'All types';
    typeLabel.hidden = true;
    renderGarments(true);
  }
  if (button.dataset.collectionType) {
    const type = collectionTypes.find(type => type.id === button.dataset.collectionType);
    if (button.dataset.collectionType !== 'all' && !type) throw new Error('Choose an existing garment type.');
    collectionType = type?.id ?? 'all';
    const typeLabel = document.querySelector<HTMLElement>('#collection-type-label')!;
    typeLabel.textContent = type?.label ?? 'All types';
    typeLabel.hidden = !type;
    document.querySelectorAll<HTMLButtonElement>('[data-collection-type]').forEach(filter =>
      filter.setAttribute('aria-pressed', String(filter.dataset.collectionType === collectionType)));
    renderGarments(true);
  }
  if (button.dataset.collectionSort) {
    const method = collectionSortMethods.find(method => method.id === button.dataset.collectionSort);
    if (!method) throw new Error('Choose an existing Collection sort method.');
    collectionSort = method.id;
    const label = document.querySelector<HTMLElement>('#collection-sort-label')!;
    label.textContent = `Sort: ${method.label}`;
    label.setAttribute('aria-label', `Sort collection: ${method.label}`);
    document.querySelectorAll<HTMLButtonElement>('[data-collection-sort]').forEach(option =>
      option.setAttribute('aria-pressed', String(option.dataset.collectionSort === collectionSort)));
    document.querySelector<HTMLDetailsElement>('#collection-sort-picker')!.open = false;
    label.focus();
    renderGarments(true);
  }
  if (button.id === 'collection-sort-direction') {
    collectionSortDirection = collectionSortDirection === 'asc' ? 'desc' : 'asc';
    button.dataset.direction = collectionSortDirection;
    const next = collectionSortDirection === 'asc' ? 'descending' : 'ascending';
    button.setAttribute('aria-label', `Sort ${next}`);
    button.title = `${collectionSortDirection === 'asc' ? 'Ascending' : 'Descending'}. Switch to ${next}.`;
    renderGarments(true);
  }
  if (button.dataset.garment) {
    const id = button.dataset.garment;
    const selected = collectionSelection ?? ownedPieces(preferences.outfit);
    selectCollection(selected.includes(id) ? selected.filter(piece => piece !== id) : [...selected, id]);
    document.querySelector<HTMLElement>(`[data-selected-piece="${id}"]`)?.scrollIntoView({ block: 'nearest' });
  }
  if (button.dataset.browseGarment) {
    exploredGarment = exploredGarment === button.dataset.browseGarment ? '' : button.dataset.browseGarment;
    renderGarmentLooks();
    showPanel('preview');
  }
  if (button.dataset.reviewCombination) {
    button.closest<HTMLDialogElement>('dialog')?.close();
    navigate('tools'); tools!.openCombination(button.dataset.reviewCombination);
  }
  if (button.dataset.exportRecipe) {
    const recipe = outfitBoardRecipes().find(recipe => recipe.key === button.dataset.exportRecipe);
    if (!recipe) throw new Error('Choose an existing owned combination.');
    exportCombinationRequest(recipe, document.querySelector<HTMLElement>('#board-export-status')!);
  }
  if (button.dataset.garmentLook) {
    const look = garmentLooks(garmentLookConstraints()).find(outfit => outfitKey(outfit) === button.dataset.garmentLook);
    if (look) {
      if (hasOutfitArtwork(look) || look.outerId) wear(look);
      else selectCollection(ownedPieces(look), look);
    }
  }
  if (button.dataset.removePiece) {
    selectCollection((collectionSelection ?? ownedPieces(preferences.outfit)).filter(id => id !== button.dataset.removePiece));
    (document.querySelector<HTMLElement>('#selected-look [data-remove-piece]') ?? document.querySelector<HTMLElement>('#selection-title')!).focus({ preventScroll: true });
  }
  if (button.dataset.addStyleInner) {
    const styleId = button.dataset.addStyleInner;
    const look = styleLooks.get(styleId)!;
    const inners = styleOptions(styleId, look, 'top').filter(Boolean);
    const inner = inners.includes('white-tee') ? 'white-tee' : inners[0];
    if (!inner || look.pieces.top) return;
    styleLooks.set(styleId, changeStyleLook(styleId, look, 'top', inner));
    renderCombinations(styleId);
    button.closest('.style-family')!.querySelector<HTMLSelectElement>('[data-gallery-top]')!.focus();
  }
  if (button.dataset.useStyle) {
    const outfit = styleLooks.get(button.dataset.useStyle)!.outfit;
    const gallery = document.querySelector<HTMLElement>('#combination-pages')!;
    const top = button.getBoundingClientRect().top;
    if (hasSleeveOptions(outfit)) {
      setCheckedShacketSleeves(outfit.outerId, styleSleeves.get(outfit.outerId) ?? checkedShacketSleeves(outfit.outerId));
    }
    if (hasOutfitArtwork(outfit) || outfit.outerId) wear(outfit);
    else selectCollection(ownedPieces(outfit), outfit);
    gallery.scrollTop += button.getBoundingClientRect().top - top;
  }
  if (button.dataset.wearSaved) {
    const look = preferences.saved.find((saved) => saved.id === button.dataset.wearSaved);
    if (look) { wear(look); navigate('studio'); notify('Your saved pairing is on the outfit desk.'); }
  }
  if (button.dataset.remove) {
    const index = [...document.querySelectorAll<HTMLButtonElement>('#saved-grid [data-remove]')].indexOf(button);
    const selected = preferences.saved.find(look => look.id === button.dataset.remove);
    if (!selected) throw new Error('Saved combination is no longer available.');
    preferences.saved = preferences.saved.filter(look => savedCombinationKey(look) !== savedCombinationKey(selected));
    persist();
    renderSaved();
    renderOutfit();
    const remaining = document.querySelectorAll<HTMLButtonElement>('#saved-grid [data-remove]');
    (remaining[Math.min(index, remaining.length - 1)] ?? document.querySelector<HTMLButtonElement>('.saved-empty button'))?.focus();
    notify('Outfit removed from this browser.');
  }
});
app.addEventListener('toggle', event => {
  const family = event.target;
  if (family instanceof HTMLDetailsElement && family.open && family.matches('[data-style-family]')) renderOutfitTemplates(family);
}, true);
const garmentLookScrollport = document.querySelector<HTMLElement>('#garment-looks-list')!;
garmentLookScrollport.addEventListener('scroll', () => renderOutfitTemplates(garmentLookScrollport), { passive: true });
new ResizeObserver(() => renderOutfitTemplates(garmentLookScrollport)).observe(garmentLookScrollport);

app.addEventListener('change', event => {
  const select = event.target;
  if (!(select instanceof HTMLSelectElement)) return;
  if (select.id === 'combine-cosplay-hem') {
    const outfit = { ...(requestedLook ?? preferences.outfit), tuck: select.value };
    if (!validOutfit(outfit)) throw new Error('Choose an allowed hem for the selected named cosplay.');
    wear(outfit);
    return;
  }
  if (select.id === 'combine-sweatpants-hem') {
    const outfit = { ...(requestedLook ?? preferences.outfit), tuck: select.value };
    if (!outfitHasSweatpants(outfit) || !validOutfit(outfit)) throw new Error('Choose an allowed hem for this sweatpants combination.');
    if (collectionSelection) selectCollection(collectionSelection, outfit);
    else wear(outfit);
    return;
  }
  if (select.dataset.savedVariant) {
    const look = preferences.saved.find(variant => variant.id === select.value);
    if (!look || savedCombinationKey(look) !== select.dataset.savedVariant) throw new Error('Choose an existing saved variant.');
    savedVariants.set(select.dataset.savedVariant, look.id);
    renderSaved();
    document.querySelector<HTMLSelectElement>(`[data-saved-variant="${CSS.escape(select.dataset.savedVariant)}"]`)!.focus({ preventScroll: true });
    return;
  }
  const { galleryTop, galleryOuter, galleryBottom, galleryHem, gallerySleeves, galleryAccessory } = select.dataset;
  const styleId = galleryTop ?? galleryOuter ?? galleryBottom ?? galleryHem ?? gallerySleeves ?? galleryAccessory;
  if (!styleId) return;
  const look = styleLooks.get(styleId)!;
  if (gallerySleeves) {
    if (hasSleeveOptions(look.outfit) && (select.value === 'straight' || select.value === 'rolled')) {
      styleSleeves.set(look.outfit.outerId, select.value);
      renderCombinations(styleId);
    }
    return;
  }
  const field = galleryTop ? 'top' : galleryOuter ? 'outer' : galleryBottom ? 'bottom' : galleryAccessory ? 'accessory' : 'hem';
  styleLooks.set(styleId, changeStyleLook(styleId, look, field, select.value));
  renderCombinations(styleId);
  if (styleId === 'graphic-tees' && field === 'top' && !select.value) {
    select.closest('.style-family')!.querySelector<HTMLSelectElement>('[data-gallery-outer]')!.focus();
  }
});

document.querySelector('#search')!.addEventListener('input', (event) => {
  search = (event.target as HTMLInputElement).value;
  renderGarments(true);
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
document.querySelector('#random-pick')!.addEventListener('click', async () => {
  if (picking) return;
  const button = document.querySelector<HTMLButtonElement>('#random-pick')!;
  const status = document.querySelector<HTMLElement>('#random-status')!;
  picking = true; button.disabled = true;
  try {
    if (!tools) throw new Error('Private ratings are still loading. Try again shortly.');
    const result = await tools.pickToday(randomLook), look = result.look;
    randomNotice = [result.warning, result.repeated ? 'All eligible looks were shown recently. This is a repeat; your 1–2-star looks remain excluded.' : ''].filter(Boolean).join(' ');
    status.textContent = randomNotice;
    if (!look) {
      randomLook = undefined;
      document.querySelector('#random-result')!.innerHTML = '<p>No eligible outfit right now. You can revise a rating in Your taste. No 1–2-star outfit was substituted, and no laundry or wear logging is required.</p>';
      document.querySelector('#random-photo')!.textContent = 'No eligible outfit to show.';
      updateWallpaper();
      document.querySelector<HTMLElement>('#random-open')!.hidden = true;
      const stage = document.querySelector<HTMLElement>('#random-image')!;
      stage.style.removeProperty('--studio-subject');
      delete stage.dataset.subject; delete stage.dataset.photograph;
      const view = document.querySelector<HTMLElement>('#random-view')!;
      delete view.dataset.outfit; delete view.dataset.mode;
      return;
    }
    randomLook = look;
    wear(look);
    const layered = outfitMode(look) === 'layered';
    const hem = outfitTuck(look);
    document.querySelector('#random-result')!.innerHTML = `<header class="random-outfit-heading"><p class="eyebrow">${isCosplayOutfit(look) ? 'COSPLAY · OWNED PIECES' : look.outerId ? 'AUTUMN SHACKET · OWNED PIECES' : layered ? 'SKATER LAYERING · OWNED PIECES' : `${look.mood.toUpperCase()} / ${look.status === 'recommended' ? 'COLOUR-REVIEWED' : 'OWNED CATALOGUE'}`}</p><h3>${look.outerId ? look.title : layered ? 'Half over full' : look.title}</h3></header>
      ${scores(look, true)}
      <section class="random-section" aria-labelledby="random-pieces-title"><h4 id="random-pieces-title">The pieces</h4><dl class="random-pieces">${outfitGarmentIds(look).map((id, index) => {
        const garment = getGarment(id);
        return `<div><dt>${businessCasualBracesRole(id) ?? (garment.category === 'accessory' ? 'Accessory' : garment.category === 'bottom' ? 'Trousers' : layered ? index === 0 ? 'Inner layer' : 'Outer layer' : 'Top')}</dt><dd>${garment.name}</dd></div>`;
      }).join('')}${hem ? `<div><dt>Shirt hem</dt><dd>${hem === 'tucked' ? 'Tucked in' : 'Untucked'}</dd></div>` : ''}</dl></section>`;
    const recipe = !hasOutfitArtwork(look) ? boardForOutfit(look) : undefined;
    document.querySelector('#random-photo')!.innerHTML = recipe ? outfitQuickLook(recipe)
      : photograph(outfitImage(look),
        `Fictional owned catalogue composition: ${outfitLabel(look)}. Not exact garments or fit.`, 'width="600" height="800"');
    updateWallpaper();
    updateStudio(document.querySelector<HTMLElement>('#random-image')!, look);
    if (recipe) {
      document.querySelector<HTMLElement>('#random-image')!.style.removeProperty('--studio-subject');
      renderOutfitTemplates(document.querySelector('#random-photo')!);
    }
    document.querySelector<HTMLElement>('#random-view')!.dataset.outfit = outfitKey(look);
    document.querySelector<HTMLElement>('#random-view')!.dataset.mode = outfitMode(look);
    document.querySelector<HTMLElement>('#random-open')!.hidden = false;
  } catch (error) {
    console.warn('Today\'s Pick could not be prepared.', error);
    randomNotice = error instanceof Error ? error.message : 'The recommendation failed. No new outfit was selected.';
    status.textContent = randomNotice;
  } finally { picking = false; button.disabled = !tools?.ratingFor(preferences.outfit).ready; }
});
document.querySelector('#random-open')!.addEventListener('click', () => {
  if (randomLook) wear(randomLook);
  navigate('studio');
  showPanel('preview');
  const heading = document.querySelector<HTMLElement>('#current-title')!;
  heading.tabIndex = -1; heading.focus({ preventScroll: true });
});
document.querySelector('#try-look')!.addEventListener('click', () => {
  const look = recommendationChoices()[recommendationIndex];
  if (look) { wear(look); notify(`Selected: ${look.title}.`); }
});
document.querySelector('#save-look')!.addEventListener('click', () => {
  if (collectionSelection !== undefined && !currentCollectionMatch()) {
    notify('This selection has no catalogue combination yet. Export a combination request instead.');
    return;
  }
  const key = outfitKey(preferences.outfit);
  const saved = preferences.saved.some(look => outfitKey(look) === key);
  if (saved) {
    preferences.saved = preferences.saved.filter(look => outfitKey(look) !== key);
    savedVariants.delete(savedCombinationKey(preferences.outfit));
  } else {
    preferences.saved.push({ ...preferences.outfit, id: key });
    savedVariants.set(savedCombinationKey(preferences.outfit), key);
  }
  const durable = persist();
  renderSaved();
  renderOutfit();
  notify(durable ? saved ? 'Outfit removed from Saved.' : 'Outfit added to Saved.'
    : `Outfit ${saved ? 'removed from' : 'added to'} Saved for this visit only. Browser storage could not save this change.`);
});
document.querySelector('#selection-clear')!.addEventListener('click', () => {
  selectCollection([]);
  document.querySelector<HTMLElement>('#selection-title')!.focus({ preventScroll: true });
});
document.querySelector('#selection-restore')!.addEventListener('click', () => {
  collectionSelection = undefined;
  requestedLook = undefined;
  renderOutfit();
  document.querySelector<HTMLElement>('#selection-title')!.focus({ preventScroll: true });
});
function imageGenerationPolicy(recipe?: OutfitBoardRecipe) {
  const rating = recipe ? tools?.ratingForCombination(recipe.garmentIds.join('--')) : undefined;
  const status = !recipe ? 'choose-compatible-pieces' : suppliedWornPreview(recipe) ? 'use-supplied-reference'
    : recipe.outfit && retiredCheckedOutfit(recipe.outfit) ? 'retired-styling' : !rating?.ready ? 'rating-unavailable'
    : rating.temporary ? 'visit-only-rating' : rating.value === undefined ? 'rate-first'
      : rating.value < 3 ? 'below-threshold' : 'eligible';
  return { minimumPersonalRating: 3, personalRating: rating?.ready ? rating.value ?? null : null,
    status, eligible: status === 'eligible', automaticGeneration: false };
}

function productOnlyMessage(recipe?: OutfitBoardRecipe): string | undefined {
  return garmentOnlyPreview(recipe)?.limits ?? undefined;
}

function imageGenerationMessage(policy: ReturnType<typeof imageGenerationPolicy>, productOnly: string | undefined, hasTemplate: boolean): string {
  if (productOnly) return `${productOnly} You can still rate and export the outfit.`;
  if (policy.status === 'use-supplied-reference') return 'Use the supplied styling photo unchanged. You can still rate and export the outfit.';
  if (policy.status === 'retired-styling') return 'Historical closed styling is retained for private recovery only, not eligible for new images. Current checked shackets are worn open over full sleeves.';
  if (policy.eligible) return `Your rating ${policy.personalRating}/5 meets the new AI-image threshold. Export remains a manual request; nothing is generated automatically.`;
  if (policy.status === 'below-threshold') return `Your rating ${policy.personalRating}/5 is below 3/5. ${hasTemplate ? 'Keep this colour template; new' : 'New'} AI-image production is not eligible.`;
  if (policy.status === 'rate-first') return `Not rated yet. Rate this combination 3/5 or higher before requesting new AI artwork.${hasTemplate ? ' The colour template remains available.' : ''}`;
  return 'A compatible combination and a readable, saved rating of 3/5 or higher are required before new AI-image production. Export can still carry the garment details.';
}

function exportCombinationRequest(recipe: OutfitBoardRecipe | undefined, status: HTMLElement): void {
  try {
    const base = combinationRequest(recipe?.garmentIds ?? collectionSelection ?? [],
      new URL(import.meta.env.BASE_URL, location.href).href, undefined, recipe?.outfit ?? requestedLook);
    const policy = imageGenerationPolicy(recipe);
    const productOnly = productOnlyMessage(recipe);
    const unavailable = recipe ? missingOliveCheckTemplate(recipe) : undefined;
    const supplied = suppliedWornPreview(recipe);
    const photo = recipe && !recipe.images && !supplied && !unavailable && !photographicPreviewPending(recipe) ? photoTemplateFor(recipe) : undefined;
    const request = { ...base, imageGeneration: policy,
      template: photo && recipe ? { kind: photo.fixedPhotograph ? 'shared-photographic-preview' : 'masked-photographic-colour-preview',
        fixedPhotograph: photo.fixedPhotograph ?? false, sourcePhoto: photo.photo,
        sourceSHA256: photo.sha256, masks: photo.masks, limits: photo.limits, ...(photo.crop ? { crop: photo.crop } : {}),
        ...nativePhotoTemplateMetadata(photo),
        ...(photo.sleeves ? { sleeves: photo.sleeves, availableSleeves: photo.availableSleeves } : {}),
        ...(photo.preserveTopPattern ? { preserveTopPattern: true } : {}),
        ...(photo.retainTopPhotograph ? { retainTopPhotograph: true } : {}),
        ...(photo.contrastTrim ? { contrastTrim: photo.contrastTrim } : {}),
        style: photo.family, garmentIds: recipe.garmentIds,
        hem: recipe.hem, approximate: true, generatedImageFiles: 0 } : unavailable ? { status: 'unavailable', reason: unavailable } : null,
      preview: recipe ? { kind: supplied ? supplied.status : unavailable ? 'unavailable' : recipe.images ? 'existing-ai-editorial' : !photo ? 'photographic-preview-unavailable' : photo.fixedPhotograph ? 'shared-photographic-preview' : 'masked-photographic-colour-preview',
        ...(supplied ? { image: supplied.image, sourceSHA256: supplied.sourceSHA256 } : {}),
        garmentIds: recipe.garmentIds, hem: recipe.hem } : null,
      privacy: 'Only selected inventory details, illustrative reference paths and this combination’s personal rating when readable. No private photos, other ratings, saved looks, diary or account data.',
      agentBrief: [
        'New AI-image production requires this exact combination’s current durable personal rating of 3/5 or higher and explicit production authority. Recheck stale ratings; ineligible requests are metadata/catalogue work only. Never erase existing editorials because of this prospective policy.',
        ...base.agentBrief.map((brief, index) => index === 1 && recipe
          ? `Preserve the preview’s ordered garment IDs and hem: ${recipe.garmentIds.join(' / ')}; ${recipe.hem ?? 'inner tucked / outer untucked'}. ${supplied ? supplied.limits : recipe.images ? 'Use the existing AI editorial instead of a template.' : recipe.cosplayId === 'ben-10-alien-force' ? 'Reuse the one owner-authorized unchanged Ben 10: Alien Force photograph for dark indigo cargo jeans and black cargo jeans, with no recolouring or additional image variants. Pictured black-denim geometry and colour are retained for dark-indigo selection; keep distinct ratings, boards and export keys. This item-specific reuse authority does not change the generic new-editorial production gate.' : photo?.fixedPhotograph ? 'Reuse the unchanged shared photograph for both permitted black cargos; it retains jogger geometry, not evidence of the selected denim cut or worn fit.' : recipe.accessoryId ? 'Keep the Silver-Gray Dupatta as a separate draped accessory over the untucked kurta. The model composite is approximate, not evidence of worn fit.' : productOnly ?? 'The recoloured style photograph is an approximation, not evidence of worn fit.'}` : brief),
      ] };
    downloadJson(`valet-combination-${request.exportedAt.replace(/[:.]/g, '-')}.json`, request);
    status.setAttribute('role', 'status');
    status.textContent = `Download requested. Give the JSON to an agent with any actual product photos you want it to use. Nothing was added to the catalogue. ${unavailable ?? ''} ${imageGenerationMessage(policy, productOnly, Boolean(photo))}`;
  } catch (error) {
    console.warn('Combination request export failed.', error);
    status.setAttribute('role', 'alert');
    status.textContent = `Export failed. ${error instanceof Error ? error.message : 'The download could not be prepared.'} No complete download was confirmed.`;
  }
  status.hidden = false;
}
document.querySelector('#export-combination')!.addEventListener('click', () => {
  const recipe = outfitBoardRecipes().find(recipe => recipe.garmentIds.length === collectionSelection?.length
    && recipe.garmentIds.every(id => collectionSelection!.includes(id))
    && (!requestedLook || recipe.hem === outfitTuck(requestedLook)));
  exportCombinationRequest(recipe, document.querySelector<HTMLElement>('#combination-export-status')!);
});
document.querySelector('#export-looks')!.addEventListener('click', () => {
  const data = { version: 1, exportedAt: new Date().toISOString(), imageCoverage: outfitImageCoverage(), outfits: preferences.saved.map((look) => ({ ...look, top: getGarment(look.topId).name, bottom: getGarment(look.bottomId).name, description: outfitLabel(look) })) };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'valet-saved-outfits.json';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notify('Your outfit backup was requested from the browser.');
});
for (const anchor of app.querySelectorAll<HTMLAnchorElement>('a[href="#issue"], .skip-link')) {
  anchor.addEventListener('click', (event) => {
    event.preventDefault();
    navigate('studio');
    document.querySelector<HTMLElement>('#cover')!.hidden = true;
    document.querySelector<HTMLElement>('#issue')!.hidden = false;
    renderOutfitTemplates(document.querySelector('#studio-view')!);
    stylistPager?.refresh();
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
setupAccessoryPreview(app, photograph);
setupThemeToggle(document.querySelector<HTMLButtonElement>('#theme')!, preferences.theme, theme => {
  preferences.theme = theme;
  persist();
}, notify);
const compactWorkspace = matchMedia('(max-width: 1050px)');
showPanel(compactWorkspace.matches ? 'preview' : 'wardrobe');
const stylist = document.querySelector<HTMLElement>('.stylist')!;
const stylistBody = document.createElement('div'); stylistBody.id = 'stylist-pages';
stylistBody.append(...stylist.childNodes);
const stylistNavigation = document.createElement('nav'); stylistNavigation.id = 'stylist-navigation';
stylistNavigation.className = 'screen-pager'; stylistNavigation.setAttribute('aria-label', 'Styling pages');
stylist.append(stylistBody, stylistNavigation);
document.querySelector('#combination-preview')!.addEventListener('click', () => {
  showPanel('preview');
  const heading = document.querySelector<HTMLElement>('#current-title')!;
  heading.tabIndex = -1; heading.focus({ preventScroll: true });
});
renderOutfit();
renderRecommendation();
renderSaved();
tools = new WardrobeTools(document.querySelector<HTMLElement>('#tools-view')!,
  () => preferences.outfit, wear, () => {
    renderOutfit(); renderSaved(); renderRecommendation();
    boards?.refresh();
    if (!document.querySelector<HTMLElement>('#outfit-compare')!.hidden) comparison?.refresh();
    const ready = !!tools?.ratingFor(preferences.outfit).ready;
    document.querySelector<HTMLButtonElement>('#random-pick')!.disabled = picking || !ready;
    if (ready) document.querySelector('#random-status')!.textContent = randomNotice;
    if (randomLook) {
      document.querySelector('#random-result .personal-rating')!.outerHTML = personalBadge(randomLook);
      if (!tools?.eligibleForToday(randomLook)) document.querySelector('#random-status')!.textContent = [randomNotice, 'This previously shown look is excluded from future picks by your current outfit ratings.'].filter(Boolean).join(' ');
    }
  }, { element: stylist, refresh: () => stylistPager?.refresh() });
setupPersonalRatings(app, () => tools, notify);
boards = new OutfitBoards(document.querySelector<HTMLElement>('#outfit-boards')!,
  id => tools?.photoFor(id), (recipe, editorial) => {
    if (editorial && (!recipe.outfit || !(recipe.images || suppliedWornPreview(recipe)))) throw new Error('No model photograph exists for this board.');
    if (recipe.outfit && recipe.images) wear(recipe.outfit);
    else selectCollection([...recipe.garmentIds], recipe.outfit ?? undefined);
    navigate('studio');
    showPanel('preview');
    const heading = document.querySelector<HTMLElement>('#current-title')!;
    heading.tabIndex = -1; heading.focus({ preventScroll: true });
  });
setupEditorialUI(app, {
  opacity: preferences.surfaceStrength ?? 100,
  perlinStrength: preferences.perlinStrength ?? 35,
  garmentTransparency: preferences.garmentTransparency ?? 0,
  onGarmentTransparencyChange(value) {
    preferences.garmentTransparency = value;
    preferences.garmentTransparencyScale = 200;
    persist();
  },
  onPerlinChange(value) {
    preferences.perlinStrength = value;
    persist();
  },
  onOpacityChange(value) {
    preferences.surfaceStrength = value;
    persist();
  },
});
setupTutorial(app, {
  begin() {
    const originalView = view, panel = document.querySelector<HTMLElement>('.workspace')!.dataset.panel ?? 'wardrobe';
    const restoreTools = tools!.beginTutorial();
    return () => { navigate(originalView); showPanel(panel); restoreTools(); };
  },
  show(step) {
    if (view !== step.view) navigate(step.view);
    if (step.panel) showPanel(step.panel);
    if (step.tool) tools!.showTutorialTool(step.tool);
  },
  notify,
});
setupPreferenceExport(app, () => {
  if (!tools) throw new Error('Private wardrobe has not opened yet. Try again shortly.');
  const snapshot = tools.exportSnapshot();
  const notice = document.querySelector<HTMLElement>('#storage-notice')!;
  return {
    preferences,
    privateData: snapshot.data,
    storageWarnings: [notice.hidden ? '' : notice.textContent ?? '', snapshot.storageWarning].filter(Boolean),
    session: {
      startedAt: sessionStartedAt,
      wardrobe: {
        view, panel: document.querySelector<HTMLElement>('.workspace')!.dataset.panel,
        category, mood, search, collectionSelection: collectionSelection ? [...collectionSelection] : null, requestedLook: requestedLook ? { ...requestedLook } : null,
        styleLooks: Object.fromEntries([...styleLooks].map(([id, { outfit }]) => [id, {
          outfit: { ...outfit },
          ...(hasSleeveOptions(outfit) ? { sleeves: styleSleeves.get(outfit.outerId) ?? checkedShacketSleeves(outfit.outerId) } : {}),
        }])),
        expandedStyles: [...document.querySelectorAll<HTMLDetailsElement>('.style-family[open]')].map(family => family.dataset.styleFamily), locked: locked ?? null, recommendationIndex, randomLook: randomLook ?? null,
      },
      tools: snapshot.session,
    },
  };
});
if (storageNotice) {
  const notice = document.querySelector<HTMLElement>('#storage-notice')!;
  notice.textContent = storageNotice;
  notice.hidden = false;
}
