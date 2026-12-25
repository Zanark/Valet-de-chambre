import './style.css';
import { wardrobe, getGarment, recommendations, describeOutfit, hasOutfitArtwork, outfitImage, outfitEditorialTitle, outfitKey, outfitLabel, outfitMode, outfitOuter, outfitTuck, outfitUsesReference, outfitGarmentIds, retiredCheckedOutfit, validOutfit, shortSleeveReference, type Category, type Mood, type Outfit } from './wardrobe';
import { blueIvoryCheckId, blueIvoryInner } from './blue-ivory-check';
import oliveCheckStyle from './olive-check-style.json' with { type: 'json' };
import cargoDenim from './cargo-denim-style.json' with { type: 'json' };
import { fashionDirections, fashionOutfit, fashionOuterwear, fashionShirts, fashionTrouserColours, isGalleryOuter, trouserKind, type TrouserKind, type FashionDirection, type FashionVariant, type GalleryOuter } from './fashion';
import { onboardedEntries } from './onboarded-garments.generated';
import { graphicTeeIds, graphicTeeInnerAllowed, graphicTeeImageAlt, isGraphicTeeSelection } from './graphic-tees-data';
import { scoreBadge, scoreBreakdown } from './fashion-score';
import { personalRatingBadge, setupPersonalRatings } from './personal-ratings';
import { initialPreferences, loadPreferences, savePreferences, type Preferences } from './storage';
import './outfit-template.css';
import { WardrobeTools } from './tools';
import { ScreenPager } from './screen-pager';
import { setupPreferenceExport } from './preferences-export';
import { combinationRequest, garmentLooks, matchCollection, ownedPieces, selectedGarments } from './collection-builder';
import { collectionTypes, matchesCollection, type CollectionCategory, type CollectionType } from './collection-filters';
import { collectionSortMethods, collectionAddedDates, sortCollection, type CollectionSort, type CollectionSortDirection } from './collection-sort';
import { downloadJson } from './private-store';
import './viewport.css';
import { setupEditorialUI } from './editorial-ui';
import navigation from './navigation.json' with { type: 'json' };
import { setupTutorial } from './tutorial';
import { setupThemeToggle } from './theme-toggle';
import { editorialAsset as asset } from './editorial-assets';
import { garmentImageName } from './garment-art';
import { createPreviewWallpaper } from './preview-wallpaper';
import { outfitImageCoverage } from './outfit-image-coverage';
import { OutfitBoards, boardForOutfit, outfitBoard, outfitBoardRecipes, type OutfitBoardRecipe } from './outfit-boards';
import { checkedShacketSleeves, setCheckedShacketSleeves, missingOliveCheckTemplate, outfitQuickLook, outfitTemplateNote, photographicPreviewPending, photoTemplateFor, renderOutfitTemplates } from './outfit-template';
import { outfitPreviewFor } from './outfit-preview';
import './outfit-boards.css';
import { OutfitComparison } from './outfit-compare';
import { garmentCombinationKey } from './outfit-catalogue';
import './outfit-compare.css';
import './todays-pick.css';
import './saved-outfits.css';
import './tools-layout.css';
import cosplayStyle from './cosplay-style.json' with { type: 'json' };
import { cosplayGarmentIds, cosplayLookFor } from './cosplay-data';
import { isCosplayOutfit } from './wardrobe';
import { standaloneCosplayFor, standaloneCosplayLooks, standaloneCostumeLooks, standaloneHems } from './standalone-cosplay';
import spiderManStitched from './spider-man-stitched-style.json' with { type: 'json' };
import { cosplayHems } from './cosplay-hems';

const app = document.querySelector<HTMLDivElement>('#app')!;
const sessionStartedAt = new Date().toISOString();
let tools: WardrobeTools | undefined;
let boards: OutfitBoards | undefined;
let comparison: OutfitComparison | undefined;
const savedVariants = new Map<string, string>();
const savedCombinationKey = (look: Outfit): string => outfitUsesReference(look) ? outfitKey(look) : garmentCombinationKey(look);
const personalBadge = (look: Outfit, interactive = true): string => personalRatingBadge(look, tools?.ratingFor(look), interactive);
const scores = (look: Outfit, interactive = false): string =>
  `<div class="score-pair">${scoreBadge(look, interactive)}${personalBadge(look)}</div>`;
const topCount = wardrobe.filter(item => item.category === 'top').length;
const bottomCount = wardrobe.filter(item => item.category === 'bottom').length;
const outerwear = wardrobe.filter(item => item.model === 'shacket' || cosplayStyle.looks.some(recipe => recipe.outerId === item.id));
const pairingCount = recommendations().length;
const fashionVariants = fashionDirections.flatMap(direction => direction.variants.map(variant => ({ ...variant, directionId: direction.id })));
const photograph = (name: string, alt: string, options = '', sources = '', className = ''): string =>
  `<span class="image-frame${className ? ` ${className}` : ''}"><picture>${sources}<img crossorigin="anonymous" src="${asset(name)}" alt="${alt}" decoding="async" ${options}></picture><span class="image-failure" hidden>Image unavailable. ${alt || 'The garment name and outfit controls remain available.'}</span></span>`;
const studioLayers = '<div class="studio-backdrop" aria-hidden="true"></div><div class="studio-shadow" aria-hidden="true"><span class="studio-cast"></span><span class="studio-contact"></span></div>';
const garmentPhoto = (id: string): string => tools?.photoFor(id)
  ? `<span class="image-frame"><img src="${tools.photoFor(id)}" alt="Your local garment photograph" loading="lazy"><span class="image-failure" hidden>Your local garment photo is unavailable.</span></span>`
  : photograph(garmentImageName(id), wardrobe.some(garment => garment.id === id)
    ? graphicTeeIds.has(id) ? graphicTeeImageAlt(id) : `Generated realistic garment-only product image: ${getGarment(id).name}`
    : `Historical styling reference: ${getGarment(id).name}`, 'loading="lazy" width="600" height="800"', '',
    wardrobe.some(item => item.id === id) ? 'garment-product' : '');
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
const galleryUntucked: Record<string, boolean> = {};
const galleryBottoms: Record<string, Partial<Record<TrouserKind, string>>> = {};
const galleryShirts: Record<string, string> = {};
let galleryGraphicInner = isGraphicTeeSelection(preferences.outfit) && preferences.outfit.layered
  ? preferences.outfit.topId : 'white-tee';
const galleryOuterwear: Record<string, string> = {};
let shacketSelection = preferences.outfit.outerId
  ?? ([blueIvoryCheckId, oliveCheckStyle.garment.id].includes(preferences.outfit.topId) ? preferences.outfit.topId : undefined);
const cosplaySelections: Record<string, Outfit> = Object.fromEntries(cosplayStyle.looks.map(look =>
  [look.id, preferences.outfit.outerId === look.outerId ? { ...preferences.outfit }
    : { topId: look.defaultInnerId, outerId: look.outerId, bottomId: look.defaultBottomId }]));
for (const look of standaloneCosplayLooks) {
  const { tuck, ...stored } = preferences.outfit;
  cosplaySelections[look.id] = preferences.outfit.topId === look.garmentId
    ? { ...stored, ...(tuck && standaloneHems(look).includes(tuck) ? { tuck } : {}) }
    : { topId: look.garmentId, bottomId: look.defaultBottomId };
}
let galleryOuter: GalleryOuter = isGalleryOuter(preferences.outfit.shortSleeveColor) ? preferences.outfit.shortSleeveColor
  : outfitMode(preferences.outfit) === 'layered' ? 'charcoal' : 'cloud-white';
for (const style of fashionDirections) {
  if (style.id === 'cosplay') continue;
  if (style.variants[0].outfit.outerId) galleryOuterwear[style.id] =
    fashionOuterwear(style).some(outer => outer.id === preferences.outfit.outerId)
      && (style.id !== 'autumn-shacket' || ![blueIvoryCheckId, oliveCheckStyle.garment.id].includes(preferences.outfit.outerId!))
      ? preferences.outfit.outerId! : style.variants[0].outfit.outerId;
  galleryShirts[style.id] = style.id === 'graphic-tees'
    ? [...graphicTeeIds].find(id => preferences.outfit.topId === id || preferences.outfit.shortSleeveColor === `owned-${id}`) ?? style.variants[0].outfit.topId
    : styleMatchesOutfit(style, preferences.outfit)
    && fashionShirts(style).some(garment => garment.id === preferences.outfit.topId)
    ? preferences.outfit.topId : style.variants[0].outfit.topId;
  galleryBottoms[style.id] = {};
  for (const variant of style.variants) {
    const kind = trouserKind(variant.outfit.bottomId);
    galleryBottoms[style.id][kind] ??= variant.outfit.bottomId;
    if (galleryLook(style.id, variant).topId === preferences.outfit.topId
      && kind === trouserKind(preferences.outfit.bottomId)) {
      galleryBottoms[style.id][kind] = preferences.outfit.bottomId;
    }
  }
  if (!['graphic-tees', 'hoodie-fever', 'sweatshirts', 'mandarin-collar', 'blue-ivory-checked-shirt'].includes(style.id) && style.variants.some(variant => outfitTuck(fashionOutfit(variant, true)) !== null)) {
    galleryUntucked[style.id] = outfitTuck(preferences.outfit) === 'untucked'
      && style.variants.some(variant => galleryLook(style.id, variant).topId === preferences.outfit.topId
        && trouserKind(variant.outfit.bottomId) === trouserKind(preferences.outfit.bottomId));
  }
}

shacketSelection ??= galleryOuterwear['autumn-shacket'];
if (!fashionOuterwear(fashionDirections.find(style => style.id === 'autumn-shacket')!).some(outer => outer.id === shacketSelection)) {
  shacketSelection = galleryOuterwear['autumn-shacket'];
}

function activeShacketPanel(): string {
  return shacketSelection === blueIvoryCheckId ? 'blue-ivory-checked-shirt'
    : shacketSelection === oliveCheckStyle.garment.id ? 'olive-check-open'
    : 'autumn-shacket';
}

function galleryLook(styleId: string, variant: FashionVariant): Outfit {
  if (styleId === 'graphic-tees') return fashionOutfit(variant, true, `owned-${galleryShirts[styleId]}`,
    galleryBottoms[styleId]?.[trouserKind(variant.outfit.bottomId)] ?? variant.outfit.bottomId,
    variant.outfit.layered ? galleryGraphicInner : galleryShirts[styleId]);
  if (styleId === spiderManStitched.styleId && galleryShirts[styleId] === spiderManStitched.garmentId) {
    return cosplaySelections[spiderManStitched.id];
  }
  if (styleId === 'cosplay' || standaloneCosplayFor(variant.outfit.topId)) return cosplaySelections[variant.id];
  if (styleId === 'blue-ivory-checked-shirt') {
    const bottomId = galleryBottoms[styleId]?.[trouserKind(variant.outfit.bottomId)] ?? variant.outfit.bottomId;
    const outfit: Outfit = { topId: galleryShirts[styleId], bottomId, outerId: blueIvoryCheckId };
    if (!validOutfit(outfit)) throw new Error('Choose a qualified crew and eligible denim for the blue/ivory checked construction.');
    return outfit;
  }
  const selected = variant.outfit.outerId ? { ...variant, outfit: { ...variant.outfit, outerId: galleryOuterwear[styleId] } } : variant;
  return fashionOutfit(selected, galleryUntucked[styleId] === true, galleryOuter,
    galleryBottoms[styleId][trouserKind(variant.outfit.bottomId)],
    variant.id === 'skater-carpenter' && getGarment(galleryShirts[styleId]).neckline === 'henley'
      ? variant.outfit.topId : galleryShirts[styleId]);
}

function galleryShirtChoices(style: FashionDirection) {
  if (style.id === 'grunge' && [...graphicTeeIds].some(id => galleryOuter === `owned-${id}`)) {
    return fashionShirts(style).filter(graphicTeeInnerAllowed);
  }
  if (style.id === 'blue-ivory-checked-shirt') return wardrobe.filter(blueIvoryInner);
  const fixed = style.id === 'grunge' && (galleryOuter === 'cloud-white' || galleryOuter === 'light-olive')
    ? galleryOuter === 'cloud-white' ? 'lilac-tee' : 'white-tee' : undefined;
  return fashionShirts(style).filter(garment => fixed === undefined || garment.id === fixed || garment.id === spiderManStitched.garmentId);
}

function styleMatchesOutfit(style: FashionDirection, outfit: Outfit): boolean {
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

function fashionVariantControls(style: FashionDirection): string {
  if (style.id === 'cosplay') return '';
  const kinds = [...new Set(style.variants.map(variant => trouserKind(variant.outfit.bottomId)))];
  const shirt = `<label><span>${style.id === 'autumn-shacket' ? 'Smooth crew-neck inner' : style.id === 'grunge' ? 'Full-sleeve inner / integrated top' : 'Shirt colour / texture'}</span><select data-gallery-shirt="${style.id}" aria-label="${style.name} ${style.id === 'autumn-shacket' ? 'inner' : 'shirt'}"${style.id === 'oversized-half-sleeve' ? ' data-gallery-half-sleeve' : ''}>${galleryShirtChoices(style).map(garment =>
    `<option value="${garment.id}"${galleryShirts[style.id] === garment.id ? ' selected' : ''}>${garment.name}${garment.texture === 'vertical-rib' ? ' (rib texture)' : ''}</option>`).join('')}</select></label>`;
  const outer = style.variants[0].outfit.outerId && style.id !== 'autumn-shacket' && !style.familyId ? `<label><span>Open outer / fit</span><select data-gallery-outerwear="${style.id}" aria-label="${style.name} outer">${fashionOuterwear(style).map(garment => `<option value="${garment.id}"${galleryOuterwear[style.id] === garment.id ? ' selected' : ''}>${garment.name}</option>`).join('')}</select></label>` : '';
  const graphicInner = style.id === 'graphic-tees' ? `<label><span>Crew full-sleeve inner / layered card</span><select data-gallery-graphic-inner aria-label="Graphic Tees full-sleeve inner">${wardrobe.filter(graphicTeeInnerAllowed).map(g => `<option value="${g.id}"${g.id === galleryGraphicInner ? ' selected' : ''}>${g.name}</option>`).join('')}</select></label>` : '';
  return `<div class="gallery-trouser-options">${shirt}${outer}${graphicInner}${kinds.map(kind =>
    `<label><span>${kind === 'carpenter-jeans' ? 'Carpenter jeans / construction' : kind === 'pleated-jogger' ? 'Pleated Joggers' : kind === 'cargo-jogger' ? 'Baggy cargo joggers' : kind === 'cargo' ? 'Cargo jeans' : 'Plain denim'}</span><select data-gallery-bottom="${style.id}" data-trouser-kind="${kind}" aria-label="${style.name} ${kind === 'carpenter-jeans' ? 'carpenter construction' : kind === 'pleated-jogger' ? 'pleated jogger' : kind === 'cargo-jogger' ? 'cargo jogger' : kind === 'cargo' ? 'cargo' : 'denim'} colour">${fashionTrouserColours(style, kind).map(garment =>
      `<option value="${garment.id}"${galleryBottoms[style.id][kind] === garment.id ? ' selected' : ''}>${garment.name}</option>`).join('')}</select></label>`).join('')}${style.id === spiderManStitched.styleId ? `<label data-skater-stitched-controls hidden><span>Spider-Man cargo bottoms</span><select data-skater-stitched-bottom aria-label="Spider-Man stitched sleeves bottoms">${spiderManStitched.bottomIds.map(id => `<option value="${id}">${getGarment(id).name}</option>`).join('')}</select></label>` : ''}</div>`;
}

function fashionTuckControls(style: FashionDirection): string {
  if (style.id === 'graphic-tees') return '<p class="shacket-layer-note">Graphic tees are always untucked; the layered card keeps its crew full-sleeve inner tucked. Separate reused fictional-model photographs transfer supplied front print inside garment masks, without redrawing it. Source resolution, print edges, fabric and fit remain approximate. Both-side product references show the back artwork; the activity thumbnail is not an outfit preview.</p>';
  if (style.id === 'blue-ivory-checked-shirt' || style.id === 'olive-check-open') return '<p class="shacket-layer-note">Oversized, open and untucked. Full-sleeve inner tucked, sleeves down. Straight and rolled outer sleeves share the same outfit and personal rating.</p>';
  if (style.id === 'cosplay') return '';
  if (style.id === 'autumn-shacket' || style.id === 'olive-check-open') return '<p class="shacket-layer-note">Inner tucked. Shacket open and untucked.</p>';
  if (style.id === 'hoodie-fever') return '<p class="shacket-layer-note">Hoodie untucked. Baggy cargo joggers only. No layers.</p>';
  if (style.id === 'mandarin-collar') return '<p class="shacket-layer-note">Mandarin collar shirt, always untucked. Plain denim, cargo denim, carpenter jeans or Pleated Joggers. No cargo joggers or layers; each garment retains its own button-through or short-placket photographic construction.</p>';
  if (style.id === 'sweatshirts') return '<p class="shacket-layer-note">Sweatshirt untucked. Cargo joggers, cargo jeans, open-hem Pleated Joggers or any owned carpenter jeans. No added layers or plain straight-fit jeans.</p>';
  if (style.id === 'grunge') {
    return `<div class="gallery-tuck-options" role="group" aria-label="Skater fashion outer colour"><button data-gallery-outer="cloud-white" aria-pressed="${galleryOuter === 'cloud-white'}">White over lilac / denim</button><button data-gallery-outer="charcoal" aria-pressed="${galleryOuter === 'charcoal'}">Charcoal</button><button data-gallery-outer="light-olive" aria-pressed="${galleryOuter === 'light-olive'}">Olive green</button><button data-gallery-outer="warm-sand" aria-pressed="${galleryOuter === 'warm-sand'}">Warm sand</button><button data-gallery-outer="navy-blue" aria-pressed="${galleryOuter === 'navy-blue'}">Dusky blue</button>${onboardedEntries.filter(entry => ['short-sleeve', 'graphic-tee'].includes(entry.garment.model) && !cosplayGarmentIds.has(entry.garment.id)).map(({ garment }) => `<button data-gallery-outer="owned-${garment.id}" aria-pressed="${galleryOuter === `owned-${garment.id}`}">${garment.name}</button>`).join('')}</div>`;
  }
  if (!(style.id in galleryUntucked)) return '';
  return `<div class="gallery-tuck-options" role="group" aria-label="${style.name} shirt styling"><button data-style-group="${style.id}" data-gallery-tuck="tucked" aria-pressed="${!galleryUntucked[style.id]}">Tucked</button><button data-style-group="${style.id}" data-gallery-tuck="untucked" aria-pressed="${galleryUntucked[style.id]}">Untucked</button></div>`;
}

function fashionCardLabel(style: FashionDirection, variant: FashionVariant, outfit: Outfit): string {
  const composition = outfitMode(outfit) === 'layered' ? `${outfitLabel(outfit)}. Three owned pieces.`
    : `${getGarment(outfit.topId).name}, ${outfitTuck(outfit)}.`;
  return `${style.name}. ${variant.name}. ${getGarment(outfit.bottomId).name}. ${composition} ${hasOutfitArtwork(outfit) ? style.note : 'Shared fictional model preview, approximate fabric and fit. Authored fashion assessment available.'}`;
}

function fashionCardContent(style: FashionDirection, variant: FashionVariant, outfit: Outfit): string {
  const mode = outfitMode(outfit);
  const composition = mode === 'layered' ? `${outfit.shortSleeveColor === 'cloud-white' ? 'White waffle' : outfitOuter(outfit)?.name.replace(' oversized half sleeve', '') ?? 'Historical reference outer'} over ${getGarment(outfit.topId).name}`
    : `${getGarment(outfit.topId).name} ${outfitTuck(outfit)}`;
  const picture = hasOutfitArtwork(outfit)
    ? photograph(outfitImage(outfit), `Fictional ${style.name}, ${variant.name.toLowerCase()} illustration. ${composition}.`, 'loading="lazy" width="600" height="800"')
    : outfitQuickLook(boardForOutfit(outfit)!, variant.sleeves);
  const standalone = standaloneCosplayFor(outfit.topId);
  return `<span class="style-art">${picture}</span><span class="style-info"><strong>${variant.name}</strong><span>${getGarment(outfit.bottomId).name}</span><small>${composition}</small>${!hasOutfitArtwork(outfit) ? outfitTemplateNote(boardForOutfit(outfit)!) : ''}${standalone ? `<small>${standalone.previewNote}</small>` : ''}${scoreBadge(outfit)}${personalBadge(outfit, false)}</span>`;
}

function plannedFashionCards(style: FashionDirection): string {
  return (style.plannedVariants ?? []).map(variant =>
    `<article class="style-planned-card" data-planned-variant="${variant.id}" aria-label="${variant.name}, ${variant.owned ? 'style not supported' : 'not in inventory'}"><div class="style-art"><span class="style-preview-pending"><strong>${variant.owned ? 'Style not supported' : 'Garment details needed'}</strong><small>${variant.owned ? 'Owned pieces / unsupported pairing' : 'Not in inventory'}</small></span></div><div class="style-info"><strong>${variant.name}</strong><span>${variant.note}</span><small>Not selectable. No outfit image or score.</small></div></article>`).join('');
}

function fashionFamily(style: FashionDirection, nested = false): string {
  const hero = style.overviewOutfit ?? fashionOutfit(style.variants[0], false);
  const description = style.id === 'cosplay' ? 'Named costumes.'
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
  const panel = `<div class="style-variant-panel"${style.id === 'autumn-shacket' ? ' data-shacket-panel="autumn-shacket"' : ''}><header><div class="style-family-heading"><h3>Clothing options</h3>${fashionTuckControls(style)}</div>${style.id === 'cosplay' ? '' : `<p class="combination-note">${style.note}</p>`}${fashionVariantControls(style)}</header>
    <p class="combination-note" data-layer-limit${style.id === 'grunge' && galleryOuter === 'cloud-white' ? '' : ' hidden'}>White waffle over lilac is supported with plain denim only. Other owned inners are available with the charcoal outer.</p>
    <div class="style-variants">${style.variants.map(variant => {
      const outfit = galleryLook(style.id, variant);
      const card = `<button class="style-card" data-style="${variant.id}" data-outfit-key="${outfitKey(outfit)}" aria-pressed="false" aria-label="${fashionCardLabel(style, variant, outfit)}">${fashionCardContent(style, variant, outfit)}</button>`;
      const recipe = cosplayLookFor(outfit.outerId);
      const standalone = standaloneCosplayFor(outfit.topId);
      if (standalone && style.id === 'cosplay') return `<article class="cosplay-choice">${card}<div class="gallery-trouser-options">
        <label><span>Owned bottoms / no inner layer</span><select data-cosplay-bottom="${standalone.id}" aria-label="${standalone.name} bottoms">${standalone.bottomIds.map(id => `<option value="${id}"${outfit.bottomId === id ? ' selected' : ''}>${getGarment(id).name}</option>`).join('')}</select></label>
        ${standaloneHems(standalone).length > 1 ? `<label><span>Shirt hem</span><select data-cosplay-hem="${standalone.id}" aria-label="${standalone.name} hem">${standaloneHems(standalone).map(hem => `<option value="${hem}"${outfitTuck(outfit) === hem ? ' selected' : ''}>${hem === 'tucked' ? 'Tucked' : 'Untucked'}</option>`).join('')}</select></label>` : ''}
        </div></article>`;
      return style.id === 'cosplay' && recipe ? `<article class="cosplay-choice">${card}<div class="gallery-trouser-options">
        <label><span>Allowed full-sleeve inner</span><select data-cosplay-inner="${recipe.id}" aria-label="${recipe.name} inner">${recipe.innerIds.map(id => `<option value="${id}"${outfit.topId === id ? ' selected' : ''}>${getGarment(id).name}</option>`).join('')}</select></label>
        <label><span>Allowed cargo bottoms</span><select data-cosplay-bottom="${recipe.id}" aria-label="${recipe.name} bottoms">${recipe.bottomIds.map(id => `<option value="${id}"${outfit.bottomId === id ? ' selected' : ''}>${getGarment(id).name}</option>`).join('')}</select></label>
        ${cosplayHems(recipe).length > 1 ? `<label><span>Outer hem</span><select data-cosplay-hem="${recipe.id}" aria-label="${recipe.name} hem">${cosplayHems(recipe).map(hem => `<option value="${hem}"${outfitTuck(outfit) === hem ? ' selected' : ''}>${hem === 'tucked' ? 'Tucked (optional)' : 'Untucked'}</option>`).join('')}</select></label>` : ''}
        </div></article>` : card;
    }).join('')}${plannedFashionCards(style)}</div></div>`;
  if (nested) return `<section data-style-family="${style.id}" data-shacket-panel="${style.id}" aria-label="${style.name} options" hidden>${panel}</section>`;
  const shackets = style.id === 'autumn-shacket' ? `<div class="gallery-trouser-options"><label><span>Shacket colour / construction</span><select data-gallery-outerwear="autumn-shacket" aria-label="Autumn shacket outer">${fashionOuterwear(style).map(garment => `<option value="${garment.id}"${shacketSelection === garment.id ? ' selected' : ''}>${garment.name}</option>`).join('')}</select></label></div>
    <p class="shacket-layer-note" data-checked-shacket-controls hidden>Oversized checked shackets are worn open over full sleeves. Choose either sleeve preview below.</p>` : '';
  return `<details class="style-family has-variants" data-style-family="${style.id}" role="region" aria-labelledby="style-${style.id}-title">
    <summary class="style-overview" aria-label="${style.name}: View variants"><span class="style-art">${!style.overviewArt && !hasOutfitArtwork(hero) ? outfitQuickLook(boardForOutfit(hero)!) : photograph(style.overviewArt?.name ?? outfitImage(hero), style.overviewArt?.alt ?? `Fictional ${style.name} style example. Clothing options are inside View variants.`, 'loading="lazy" width="600" height="800"')}</span><span class="style-info"><strong id="style-${style.id}-title">${style.name}</strong><small>${description}</small><span class="style-variants-link"><span class="when-closed">View variants &rarr;</span><span class="when-open">View variants &uarr;</span></span></span></summary>
    ${shackets}${panel}${fashionDirections.filter(child => child.familyId === style.id).map(child => fashionFamily(child, true)).join('')}</details>`;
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
            <div class="filters" role="group" aria-label="Filter garments"><button data-category="all" aria-pressed="true">All pieces <span>${wardrobe.length}</span></button><button data-category="top" aria-pressed="false">Tops <span>${wardrobe.length - bottomCount}</span></button><button data-category="bottom" aria-pressed="false">Bottoms <span>${bottomCount}</span></button></div>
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
                    ${wardrobe.some(item => !collectionAddedDates[item.id]) ? '<p>Pieces awaiting a recorded publication date stay last in either direction.</p>' : ''}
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
                <div class="outfit-caption" role="group" aria-label="Outfit scores and caption"><div id="look-rating"></div><div class="cover-caption"><h2 id="current-title"></h2><p id="current-description"></p><div id="look-preview-context"></div></div><button id="save-look" class="save-heart" type="button" aria-label="Save outfit" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 20.5 3.7 12.4C-1 7.6 5.7 1.1 10.1 5.5L12 7.4l1.9-1.9c4.4-4.4 11.1 2.1 6.4 6.9Z"/></svg><span>Save</span></button><div id="combine-cosplay-hem-control" class="preview-hem-control" hidden><select id="combine-cosplay-hem" aria-label="Outfit hem"><option value="untucked">Untucked</option><option value="tucked">Tucked (optional)</option></select></div></div>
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
                ${fashionDirections.filter(style => !style.familyId).map(style => fashionFamily(style)).join('')}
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
    <p>Fashion scores are current AI-authored editorial assessments made in Copilot using a five-part 100-point rubric, not live inference or attractiveness percentages. Open the score on the outfit desk or random pick for the breakdown. Reference-only scores assess historical pictured studies, not proof that their outer was supplied. Scores do not automatically change recommendation eligibility or historical records.</p>
    <p>Style families use fictional adult Indian male models, not personal likenesses. The 57 existing owned compositions have paired 3:4 room photographs: a lettered magazine cover in the main preview and a clean photograph in galleries, Saved and Today's Pick. Supplied shirt references guide construction: charcoal, olive, white and warm sand half sleeves are waffle; the navy half sleeve has smooth uniform fabric. Recoloured previews reuse a style photograph and retain its base fabric and geometry, not exact garment construction. ${outerwear.length ? 'Autumn styling uses an open untucked owned outer over a tucked qualified crew. Navy corduroy, oversized red checks and regular-fit grey checks keep separate identities; their retained base-cut limits remain visible. Light-blue/pale-ivory checks have a separate closed-untucked shirt or open-shacket construction, including the already-owned Konoha Leaf inner, with scoped plain/cargo/carpenter denim only. This does not add joggers, trousers, accessories or extra hems to that checked garment. ' : ''}Generated edits can change small details; colours, fabric, proportions and fit remain approximations, not photographs of your actual garments or try-ons. Shoes and furnishings are styling, not inventory. Historical unowned studies retain earlier art. Changing an outfit makes no generation calls. Source production used an image-generation tool, not local inference or verified free credits.</p>
    <p>3D remains parked. Colours, texture, cut and proportions are approximate; sizing remains deferred. Add actual garment photographs in Your tools for faithful references.</p>
    <p>Styles shows one example card per direction. Open View variants for clothing choices; ribbed and smooth crew-neck full sleeves share Full-sleeve casual. Henley keeps the distinct neckline style previously requested. Shirt colours, rib texture and trouser types do not create more overview cards. Inside Oversized Half Sleeve, cargo joggers remain a planned thick-fabric direction, not military styling or an invented owned pair.</p>
    <p>Collection builds an exact selection: choose several pieces, select again or use Remove to take one out, and Clear all to start fresh. The vertical gallery lists every piece. Styles groups trouser colours inside cargo and plain-denim types, without duplicating style families. Colour browsing changes only gallery cards; choose a card to select its pieces. An exact published combination shows its model image; otherwise the preview explains that artwork and an assessment are not created yet and offers an agent-request JSON. It never substitutes another trouser colour. Drafts stay during this visit; export to keep the selection and explicitly chosen styling. The narrow request omits private photos, ratings and history, and creates nothing automatically.</p>
    <p>Six private tools provide a photo board, actual-wear diary, daily planning and calendar, editable palette/cut matching, bounded travel capsules and purchase comparisons. Daily, inspiration and new packing suggestions share the curated eligibility policy. Manual records remain personal history. These use local rules, not semantic image understanding or a weather forecast.</p>
    <p>No account, analytics, remote photo uploads or runtime AI service. Photos stay in this browser's IndexedDB; they do not sync across devices. Clearing browser data can remove them. Export data combines this tab's preferences, private tools and current choices for a reviewed handoff; personal photos are optional. Keep the file private. The separate private tools backup remains the in-app restore format. New inventory still requires a reviewed change; purchases are never added automatically.</p>
    </div><nav id="about-navigation" class="screen-pager" aria-label="Information pages"></nav><button class="primary-button close-dialog-button">Back to the wardrobe</button></dialog>`;

app.insertAdjacentHTML('beforeend', '<dialog id="fashion-dialog" aria-labelledby="fashion-title"><form method="dialog"><button class="secondary-button" autofocus>Close score</button></form><p class="eyebrow">THE COPILOT EDIT</p><h2 id="fashion-title">Why this score?</h2><div id="fashion-breakdown"></div></dialog>');
app.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLButtonElement>('button[data-fashion-score]');
  if (!button) return;
  document.querySelector('#fashion-breakdown')!.innerHTML = scoreBreakdown(button.dataset.fashionScore!);
  document.querySelector<HTMLDialogElement>('#fashion-dialog')!.showModal();
});

const previewWallpaper = createPreviewWallpaper(document.querySelector<HTMLElement>('#issue')!, notify);
function updateWallpaper(): void {
  previewWallpaper.show(view === 'studio' ? document.querySelector('#look-photo img')
    : view === 'random' ? document.querySelector('#random-photo img') : null);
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
  const types = collectionTypes.filter(type => category === 'all' || type.category === category);
  return `<button data-collection-type="all" aria-pressed="true">All types <span>${wardrobe.filter(item => matchesCollection(item, category, 'all')).length}</span></button>`
    + types.map(type => `<button data-collection-type="${type.id}" aria-pressed="false">${type.label} <span>${wardrobe.filter(item => matchesCollection(item, category, type.id)).length}</span></button>`).join('');
}

function renderGarments(resetScroll = false): void {
  const gallery = document.querySelector<HTMLElement>('#garments')!;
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
  const focused = gallery.contains(document.activeElement)
    ? (document.activeElement as HTMLElement).closest<HTMLButtonElement>('[data-garment]')?.dataset.garment : undefined;
  document.querySelector('#garments')!.innerHTML = items.length ? items.map(item => {
    const selected = (collectionSelection ?? ownedPieces(preferences.outfit)).includes(item.id);
    return `<button class="garment-card ${selected ? 'is-wearing' : ''}" data-garment="${item.id}" aria-pressed="${selected}" aria-label="Select ${item.name}"><span class="garment-art">${garmentPhoto(item.id)}</span><span class="garment-info"><strong>${item.name}</strong></span></button>`;
  }).join('') : '<p class="empty-state">No pieces match. Try another search or filter.</p>';
  renderedGarments = next;
  gallery.scrollTop = scrollTop;
  if (focused) gallery.querySelector<HTMLButtonElement>(`[data-garment="${focused}"]`)?.focus({ preventScroll: true });
}

function renderSelectedPieces(): void {
  const look = preferences.outfit;
  const gallery = document.querySelector<HTMLElement>('#selected-look')!;
  const scrollTop = gallery.scrollTop;
  const ids = collectionSelection === undefined
    ? outfitGarmentIds(look)
    : selectedGarments(collectionSelection).map(item => item.id);
  const match = collectionSelection === undefined ? look : matchCollection(collectionSelection, look);
  if (!ids.includes(exploredGarment)) exploredGarment = '';
  gallery.dataset.top = match?.topId ?? '';
  gallery.dataset.bottom = match?.bottomId ?? '';
  gallery.dataset.outer = match?.topId === blueIvoryCheckId ? ''
    : ids.find(id => outerwear.some(garment => garment.id === id)) ?? '';
  gallery.innerHTML = ids.length ? ids.map(id => {
    const owned = wardrobe.some(item => item.id === id);
    const olive = id === shortSleeveReference.id && look.shortSleeveColor === 'light-olive';
    const name = olive ? 'Olive half sleeve' : getGarment(id).name;
    const image = olive ? photograph('light-olive-half-sleeve-reference', '') : garmentPhoto(id);
    return `<figure data-selected-piece="${id}">${owned ? `<button class="piece-browse" data-browse-garment="${id}" aria-label="See all looks with ${name}" aria-pressed="${exploredGarment === id}" aria-controls="garment-looks-list" aria-describedby="garment-looks-count">${image}</button>` : image}<figcaption><strong>${name}</strong><span>${owned ? 'Owned piece' : 'Styling reference / not inventory'}</span></figcaption>${owned ? `<button class="remove-button" data-remove-piece="${id}" aria-label="Remove ${name} from selection">Remove<span class="remove-piece-name"> ${name}</span></button>` : ''}</figure>`;
  }).join('') : '<p class="selection-empty">Your chosen pieces will appear here.</p>';
  gallery.scrollTop = scrollTop;
  document.querySelector('#selection-label')!.textContent = collectionSelection === undefined ? 'ON THE MODEL' : 'YOUR SELECTION';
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
  if (gallery.dataset.constraintKey !== constraintKey) {
    const looks = garmentLooks(ids);
    count.textContent = ids.length
      ? `${looks.length} looks / ${looks.filter(hasOutfitArtwork).length} with editorials · ${exploredGarment ? `Focused on ${getGarment(exploredGarment).name}` : `All ${ids.length} owned ${ids.length === 1 ? 'piece' : 'pieces'}`}`
      : 'No owned pieces selected. Add a garment from Collection to see its looks.';
    gallery.innerHTML = looks.length ? looks.map(look => {
      const style = fashionDirections.find(style => styleMatchesOutfit(style, look))!;
      return `<button class="garment-look" data-garment-look="${outfitKey(look)}" data-look-image="${outfitImage(look)}" aria-pressed="false">
        <span class="garment-look-art">${hasOutfitArtwork(look)
          ? photograph(outfitImage(look), `Fictional outfit: ${outfitLabel(look)}`, 'loading="lazy" width="600" height="800"')
          : outfitQuickLook(boardForOutfit(look)!)}</span>
        <span class="garment-look-copy"><small>${style.name}</small><strong>${outfitEditorialTitle(look)}</strong><span>${outfitLabel(look)}</span>${!hasOutfitArtwork(look) ? outfitTemplateNote(boardForOutfit(look)!) : ''}<em>View look &rarr;</em></span>
      </button>`;
    }).join('') : `<p class="selection-empty">${ids.length
      ? 'No supported looks contain all these pieces together. Click one listed piece to explore it, or remove a piece to broaden the results.'
      : 'Choose owned garments in Collection. Their supported looks will appear here automatically.'}</p>`;
    gallery.dataset.constraintKey = constraintKey;
    gallery.scrollTop = 0;
  }
  const active = requestedLook ?? (collectionSelection === undefined || matchCollection(collectionSelection, preferences.outfit)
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
    const match = matchCollection(ids, styling);
    if (match && outfitKey(match) === outfitKey(styling)) {
      wear(match, true);
      return;
    }
  }
  const closedCheck = pieces.length === 2 && pieces.some(garment => garment.id === blueIvoryCheckId);
  const outer = pieces.find(garment => garment.category === 'outerwear' && !standaloneCosplayFor(garment.id) && !(closedCheck && garment.id === blueIvoryCheckId));
  const top = pieces.find(garment => garment.category === 'top' || standaloneCosplayFor(garment.id) || closedCheck && garment.id === blueIvoryCheckId);
  const bottom = pieces.find(garment => garment.category === 'bottom');
  if (top && bottom && ((outer && pieces.length === 3) || (!outer && pieces.length === 2 && preferences.outfit.outerId))) {
    const look: Outfit = outer ? { topId: top.id, bottomId: bottom.id, outerId: outer.id }
      : { topId: top.id, bottomId: bottom.id };
    if (validOutfit(look)) {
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
  const recipe = outfitBoardRecipes().find(recipe => recipe.garmentIds.length === count
    && recipe.garmentIds.every(id => collectionSelection!.includes(id))
    && (!requestedLook || recipe.hem === outfitTuck(requestedLook)));
  const unsupportedJoggers = !recipe && collectionSelection!.some(id => getGarment(id).model === 'cargo-jogger');
  document.querySelector('#selection-board')!.innerHTML = recipe
    ? `<div class="combination-visuals">${outfitQuickLook(recipe)}<div>${outfitBoard(recipe, id => tools?.photoFor(id))}</div></div>${outfitTemplateNote(recipe)}<p class="selection-board-note">Not a worn-fit image. ${recipe.images ? 'The existing AI model editorial takes priority over a template; it is a generated garment approximation, not exact fit or your likeness.' : 'A reused fictional model photograph, recoloured inside garment masks. Base fabric, geometry and pose remain approximate, not your likeness or exact fit.'} Garment references stay beside it.</p>` : '';
  const review = document.querySelector<HTMLButtonElement>('#review-combination')!;
  review.hidden = !recipe;
  if (recipe) review.dataset.reviewCombination = recipe.garmentIds.join('--');
  const ratingStatus = document.querySelector<HTMLElement>('#combination-rating-status')!;
  ratingStatus.hidden = !recipe;
  ratingStatus.textContent = imageGenerationMessage(imageGenerationPolicy(recipe));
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
  document.querySelector('#look-preview-context')!.replaceChildren();
  updateWallpaper();
  document.querySelector('#look-rating')!.innerHTML = requestedLook ? scoreBadge(requestedLook, true) : '';
  document.querySelector('#current-title')!.textContent = count === 0 ? 'A fresh start.' : complete ? 'A look to create.' : 'Keep building.';
  document.querySelector('#current-description')!.textContent = requestedLook ? outfitLabel(requestedLook)
    : count ? `${count} selected ${count === 1 ? 'piece' : 'pieces'}, shown in the gallery beside the preview.` : 'Choose pieces from Collection to build your look.';
  document.querySelector<HTMLButtonElement>('#save-look')!.disabled = true;
  document.querySelector<HTMLElement>('#save-look')!.hidden = true;
  document.querySelector<HTMLElement>('#combination-empty')!.hidden = false;
  document.querySelector('#combination-empty-title')!.textContent = complete ? 'Not in the catalogue. Yet.' : count ? 'Add another piece.' : 'Start with a piece.';
  document.querySelector('#combination-empty-message')!.textContent = complete
    ? unsupportedJoggers ? 'These cargo joggers support Hoodie Fever or Sweatshirts, untucked and without layers. Other tops are outside the supported styles: no template or assessment is invented. Your selected pieces and older private outfits are preserved; export a request to propose another style.'
    : `This exact selection has no editorial preview. ${recipe ? 'Review the colour template and garment references, then rate the combination.' : 'No compatible colour template exists for these pieces.'} A compatible outfit can have an authored metadata-led score without a photograph. Export the selected pieces to request catalogue work. New AI images require a saved rating of 3/5 or higher; nothing is generated or uploaded here.`
    : 'Open Collection and choose the pieces you want together. Existing combinations will show their model image here.';
  document.querySelector<HTMLElement>('#export-combination')!.hidden = !complete;
  document.querySelector<HTMLElement>('#combination-export-note')!.hidden = !complete;
  renderOutfitTemplates(document.querySelector('#selection-board')!);
  document.querySelector('#collection-status')!.textContent = complete
    ? `${count} pieces selected. No exact catalogue combination yet. Export the request from The look.`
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
  document.querySelector('#recommendation')!.innerHTML = look ? `<p class="pairing-kicker">PAIRING ${String(recommendationIndex + 1).padStart(2, '0')} / ${String(choices.length).padStart(2, '0')} &mdash; COLOUR-REVIEWED</p><h3>${look.title}</h3>${scores(look)}<p class="pairing-names">${getGarment(look.topId).name} + ${getGarment(look.bottomId).name}</p><p><strong>${look.principle}.</strong> ${look.reason}</p><p><strong>Focal point:</strong> ${look.focalPoint}.</p>` : '<div class="no-pairing"><h3>No matching curated pairings.</h3><p>No reviewed outfit meets this selection. Try another mood or unlock the top; a held pairing will not be substituted.</p></div>';
  stylistPager = new ScreenPager(document.querySelector('#stylist-pages')!, document.querySelector('#stylist-navigation')!,
    { flatten: true, page: stylistPage, changed: page => { stylistPage = page; } });
}

function renderOutfit(): void {
  if (collectionSelection === undefined && !hasOutfitArtwork(preferences.outfit) && !preferences.outfit.outerId
    && !['hoodie', 'sweatshirt', 'mandarin', 'colored-shirts'].includes(outfitMode(preferences.outfit)) && preferences.outfit.bottomId !== cargoDenim.id
    && !['pleated-jogger', 'carpenter-jeans'].includes(getGarment(preferences.outfit.bottomId).model)) {
    collectionSelection = ownedPieces(preferences.outfit);
    requestedLook = preferences.outfit;
  }
  document.querySelector<HTMLElement>('#combination-empty')!.hidden = true;
  document.querySelector<HTMLElement>('#combination-export-status')!.hidden = true;
  document.querySelector<HTMLElement>('#save-look')!.hidden = false;
  document.querySelector<HTMLElement>('#combine-cosplay-hem-control')!.hidden = true;
  renderSelectedPieces();
  if (collectionSelection !== undefined && !matchCollection(collectionSelection, preferences.outfit)) {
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
  const mode = outfitMode(look);
  document.querySelector<HTMLInputElement>('#lock-piece')!.disabled = look.topId === shortSleeveReference.id;
  document.querySelector('#current-title')!.textContent = outfitEditorialTitle(look);
  document.querySelector('#look-rating')!.innerHTML = scores(look, true);
  document.querySelector('#current-description')!.textContent = retiredCheckedOutfit(look)
    ? 'Historical closed styling, retained only for private-record recovery. This oversized shacket is now worn open over full sleeves.'
    : standaloneCosplayFor(look.topId) ? standaloneCosplayFor(look.topId)!.description
    : isCosplayOutfit(look) ? `Named Cosplay. Full-sleeve inner beneath the half sleeve. ${outfitTuck(look) === 'tucked' ? 'Tucked' : 'Untucked'}.`
    : look.outerId ? 'Smooth crew tucked. Outer open and untucked.'
    : mode === 'hoodie' ? 'Oversized pullover hoodie, untucked. Baggy cargo joggers. No layers.'
    : mode === 'mandarin' ? 'Mandarin collar full sleeve shirt, standalone untucked only. Selected denim or Pleated Joggers; no cargo joggers or layers. Reused photographic construction and fit remain approximate.'
    : mode === 'colored-shirts' ? getGarment(look.topId).model === 'collared-shirt'
      ? 'Business Casual: standalone full-button spread-collar shirt, both hems. Checked shirt uses ordinary buttons; washed-blue cotton uses press-stud snaps, two flap pockets and orange stitching. Owned plain jeans, cargo denim or carpenter jeans only; no joggers or layers. Model preview unavailable: no qualified full-button spread-collar base; garment boards remain arrangements.'
      : 'Business Casual: standalone spread-collar three-button short-placket popover, both hems. Jeans/trousers only; no joggers or layers. Unchanged deep-black shirt; selected cargo/carpenter geometry remains approximate in the straight-denim preview.'
    : mode === 'sweatshirt' ? `Crew sweatshirt, untucked. ${getGarment(look.bottomId).model === 'carpenter-jeans' ? 'Carpenter jeans; preview retains cargo-denim pockets and geometry' : getGarment(look.bottomId).model === 'pleated-jogger' ? 'Open-hem Pleated Joggers' : 'Cargo joggers or cargo jeans'}. No layers.`
    : mode === 'layered' ? 'Half sleeve over full sleeve.'
    : outfitUsesReference(look) ? outfitLabel(look) : `${outfitTuck(look) === 'untucked' ? 'Untucked' : 'Tucked'}. Effortlessly yours.`;
  document.querySelector<HTMLElement>('.outfit-desk')!.dataset.bottom = look.bottomId;
  document.querySelector<HTMLElement>('.outfit-desk')!.dataset.mode = mode;
  document.querySelector<HTMLElement>('.outfit-desk')!.dataset.stylingStatus = look.status;
  const preview = outfitPreviewFor(look);
  const recipe = preview.kind === 'template' ? preview.recipe : undefined;
  document.querySelector('#look-photo')!.innerHTML = recipe ? outfitQuickLook(recipe)
    : preview.kind === 'editorial' ? photograph(preview.image,
      `Fictional ${mode === 'layered' ? 'layered' : 'single-top'} palette study: ${outfitLabel(look)}. Not your exact garments or fit.`, 'width="600" height="800"')
    : '<span class="image-failure" role="status">No registered photographic preview for this selection. The selected garment references remain available.</span>';
  document.querySelector('#look-preview-context')!.innerHTML = recipe ? outfitTemplateNote(recipe) : '';
  updateWallpaper();
  updateStudio(document.querySelector<HTMLElement>('#look-scene')!, look);
  if (recipe) {
    document.querySelector<HTMLElement>('#look-scene')!.style.removeProperty('--studio-subject');
    renderOutfitTemplates(document.querySelector('#look-photo')!);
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

function renderCombinations(): void {
  document.querySelectorAll<HTMLElement>('[data-shacket-panel]').forEach(panel =>
    panel.hidden = panel.dataset.shacketPanel !== activeShacketPanel());
  document.querySelector<HTMLSelectElement>('[data-gallery-outerwear="autumn-shacket"]')!.value = shacketSelection!;
  document.querySelector<HTMLElement>('[data-checked-shacket-controls]')!.hidden = ![blueIvoryCheckId, oliveCheckStyle.garment.id].includes(shacketSelection!);
  const look = preferences.outfit;
  const stitchedSkater = galleryShirts[spiderManStitched.styleId] === spiderManStitched.garmentId;
  const pending = collectionSelection !== undefined && !matchCollection(collectionSelection, look);
  for (const style of fashionDirections) for (const variant of style.variants) {
    const outfit = galleryLook(style.id, variant);
    const card = document.querySelector<HTMLButtonElement>(`[data-style="${variant.id}"]`)!;
    card.hidden = style.id === 'grunge' && (stitchedSkater ? variant.id !== 'grunge'
      : galleryOuter === 'cloud-white' && !['jeans', 'carpenter-jeans'].includes(trouserKind(variant.outfit.bottomId)))
      || variant.id === 'skater-carpenter' && getGarment(galleryShirts[style.id]).neckline === 'henley';
    if (card.dataset.outfitKey !== outfitKey(outfit)) {
      card.innerHTML = fashionCardContent(style, variant, outfit);
      card.dataset.outfitKey = outfitKey(outfit);
      card.setAttribute('aria-label', fashionCardLabel(style, variant, outfit));
    }
    card.setAttribute('aria-pressed', String(pending
      ? requestedLook !== undefined && outfitKey(outfit) === outfitKey(requestedLook)
      : outfitKey(outfit) === outfitKey(look) && (!variant.sleeves || variant.sleeves === checkedShacketSleeves(outfit.outerId!))));
    card.querySelector('.personal-rating')!.outerHTML = personalBadge(outfit, false);
  }
  document.querySelectorAll<HTMLButtonElement>('[data-gallery-tuck]').forEach(button => {
    const styleId = button.dataset.styleGroup!;
    button.hidden = styleId === 'psuedo-pleats' && getGarment(galleryShirts[styleId]).model === 'sweatshirt';
    button.setAttribute('aria-pressed', String((button.dataset.galleryTuck === 'untucked') === galleryUntucked[styleId]));
  });
  document.querySelectorAll<HTMLButtonElement>('[data-gallery-outer]').forEach(button =>
    button.setAttribute('aria-pressed', String(button.dataset.galleryOuter === galleryOuter)));
  document.querySelector<HTMLElement>('[aria-label="Skater fashion outer colour"]')!.hidden = stitchedSkater;
  document.querySelector<HTMLElement>('[data-skater-stitched-controls]')!.hidden = !stitchedSkater;
  document.querySelector<HTMLSelectElement>('[data-skater-stitched-bottom]')!.value = cosplaySelections[spiderManStitched.id].bottomId;
  for (const style of fashionDirections) {
    if (style.id === 'cosplay') {
      for (const recipe of cosplayStyle.looks) {
        document.querySelector<HTMLSelectElement>(`[data-cosplay-inner="${recipe.id}"]`)!.value = cosplaySelections[recipe.id].topId;
        document.querySelector<HTMLSelectElement>(`[data-cosplay-bottom="${recipe.id}"]`)!.value = cosplaySelections[recipe.id].bottomId;
        const hem = document.querySelector<HTMLSelectElement>(`[data-cosplay-hem="${recipe.id}"]`);
        if (hem) hem.value = outfitTuck(cosplaySelections[recipe.id])!;
      }
      for (const recipe of standaloneCostumeLooks) {
        document.querySelector<HTMLSelectElement>(`[data-cosplay-bottom="${recipe.id}"]`)!.value = cosplaySelections[recipe.id].bottomId;
        const hem = document.querySelector<HTMLSelectElement>(`[data-cosplay-hem="${recipe.id}"]`);
        if (hem) hem.value = outfitTuck(cosplaySelections[recipe.id])!;
      }
      continue;
    }
    const select = document.querySelector<HTMLSelectElement>(`[data-gallery-shirt="${style.id}"]`)!;
    const choices = galleryShirtChoices(style);
    const selected = choices.some(garment => garment.id === galleryShirts[style.id]) ? galleryShirts[style.id] : choices[0].id;
    if (select.options.length !== choices.length || choices.some((garment, index) => select.options[index].value !== garment.id)) {
      select.innerHTML = choices.map(garment => `<option value="${garment.id}">${garment.name}${garment.texture === 'vertical-rib' ? ' (rib texture)' : ''}</option>`).join('');
    }
    select.value = selected;
    select.disabled = choices.length === 1;
    const limit = document.querySelector<HTMLElement>(`[data-style-family="${style.id}"] [data-layer-limit]`)!;
    limit.hidden = style.id !== 'grunge' || stitchedSkater || galleryOuter !== 'cloud-white';
  }
  document.querySelectorAll<HTMLSelectElement>('[data-gallery-bottom]').forEach(select => {
    const kind = select.dataset.trouserKind;
    if (kind === 'cargo' || kind === 'jeans' || kind === 'cargo-jogger' || kind === 'pleated-jogger' || kind === 'carpenter-jeans') {
      select.value = galleryBottoms[select.dataset.galleryBottom!][kind]!;
      select.closest('label')!.hidden = select.dataset.galleryBottom === spiderManStitched.styleId && stitchedSkater;
      select.disabled = select.dataset.galleryBottom === 'grunge' && galleryOuter === 'cloud-white' && kind === 'cargo';
    }
  });
  document.querySelector('#combination-summary')!.textContent = pending
    ? 'The selected pieces need an exact editorial preview and assessment. Colour controls only browse; choose a card to select its pieces.'
    : outfitUsesReference(look) ? 'Historical reference; select a current owned look below.'
    : `${outfitEditorialTitle(look)} ${outfitMode(look) === 'layered' ? 'Three owned pieces.' : 'Two owned pieces.'}`;
  renderOutfitTemplates(document.querySelector('#studio-view')!);
}

function wear(outfit: Outfit, keepCollectionSelection = false): void {
  if (!validOutfit(outfit)) throw new Error('Choose a supported outfit before replacing the current look.');
  const standalone = standaloneCosplayFor(outfit.topId);
  if (standalone) {
    const { tuck, ...stored } = outfit;
    cosplaySelections[standalone.id] = { ...stored, ...(tuck && standaloneHems(standalone).includes(tuck) ? { tuck } : {}) };
  }
  if (outfit.topId === blueIvoryCheckId || outfit.outerId === blueIvoryCheckId) {
    shacketSelection = blueIvoryCheckId;
  } else if (outfit.topId === oliveCheckStyle.garment.id || outfit.outerId === oliveCheckStyle.garment.id) {
    shacketSelection = oliveCheckStyle.garment.id;
  } else if (outfit.outerId && fashionOuterwear(fashionDirections.find(style => style.id === 'autumn-shacket')!).some(outer => outer.id === outfit.outerId)) {
    shacketSelection = outfit.outerId;
  }
  if (!keepCollectionSelection) {
    collectionSelection = undefined;
    requestedLook = undefined;
  }
  if (outfitMode(outfit) === 'layered' && !outfit.outerId && !outfitUsesReference(outfit)) {
    galleryOuter = isGalleryOuter(outfit.shortSleeveColor) ? outfit.shortSleeveColor : 'charcoal';
  }
  for (const style of fashionDirections) {
    if (style.id === 'cosplay') {
      const recipe = cosplayLookFor(outfit.outerId);
      if (recipe) cosplaySelections[recipe.id] = { ...outfit };
      continue;
    }
    if (isCosplayOutfit(outfit) && !styleMatchesOutfit(style, outfit)) continue;
    if (style.id === 'blue-ivory-checked-shirt' && styleMatchesOutfit(style, outfit)) {
      galleryShirts[style.id] = outfit.topId;
      galleryBottoms[style.id][trouserKind(outfit.bottomId)] = outfit.bottomId;
      continue;
    }
    if (styleMatchesOutfit(style, outfit)) {
      galleryShirts[style.id] = style.id === 'graphic-tees'
        ? graphicTeeIds.has(outfit.topId) ? outfit.topId : outfit.shortSleeveColor!.replace(/^owned-/, '')
        : outfit.topId;
      if (style.id === 'graphic-tees' && outfit.layered) galleryGraphicInner = outfit.topId;
      if (outfit.outerId) galleryOuterwear[style.id] = outfit.outerId;
    }
    if (style.variants.some(variant => galleryLook(style.id, variant).topId === outfit.topId
      && outfitMode(variant.outfit) === outfitMode(outfit)
      && Boolean(variant.outfit.outerId) === Boolean(outfit.outerId)
      && trouserKind(variant.outfit.bottomId) === trouserKind(outfit.bottomId))) {
      galleryBottoms[style.id][trouserKind(outfit.bottomId)] = outfit.bottomId;
    }
  }
  if (outfitTuck(outfit) !== null) {
    for (const style of fashionDirections) {
      if (style.id in galleryUntucked && style.variants.some(variant =>
        galleryLook(style.id, variant).topId === outfit.topId && trouserKind(variant.outfit.bottomId) === trouserKind(outfit.bottomId))) {
        galleryUntucked[style.id] = outfitTuck(outfit) === 'untucked';
      }
    }
  }
  preferences.outfit = { topId: outfit.topId, bottomId: outfit.bottomId,
    ...(outfit.outerId ? { outerId: outfit.outerId } : {}),
    ...(outfit.layered !== undefined ? { layered: outfit.layered } : {}),
    ...(outfit.shortSleeveColor ? { shortSleeveColor: outfit.shortSleeveColor } : {}),
    ...(outfit.tuck ? { tuck: outfit.tuck } : {}) };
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
      : recipe ? outfitQuickLook(recipe) : '<span class="style-preview-pending">Editorial preview not created</span>';
    return `<article class="saved-card" data-outfit-key="${look.id}" data-saved-combination="${key}"><div class="saved-art">${picture}</div>${recipe ? outfitTemplateNote(recipe) : ''}${variants.length > 1 ? `<label class="saved-variant">Saved styling variant<select data-saved-variant="${key}" aria-label="Saved styling variant">${variants.map(variant => `<option value="${variant.id}"${variant.id === look.id ? ' selected' : ''}>${outfitTuck(variant) ?? 'Layered'} styling</option>`).join('')}</select></label>` : ''}<div class="saved-actions"><h3>${describeOutfit(look).title}</h3><button class="secondary-button" data-wear-saved="${look.id}" aria-label="Use this outfit" title="Use this outfit"><span class="saved-use-label">Use this outfit</span><span aria-hidden="true">&rarr;</span></button><button class="remove-button" data-remove="${look.id}" aria-label="Remove ${describeOutfit(look).title} and its saved variants from saved outfits">&times;</button></div></article>`;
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
  if (button.dataset.style) {
    const variant = fashionVariants.find(item => item.id === button.dataset.style);
    if (variant) {
      const gallery = document.querySelector<HTMLElement>('#combination-pages')!;
      const top = button.getBoundingClientRect().top;
      const outfit = galleryLook(variant.directionId, variant);
      if (variant.sleeves && outfit.outerId) setCheckedShacketSleeves(outfit.outerId, variant.sleeves);
      if (hasOutfitArtwork(outfit) || outfit.outerId) wear(outfit);
      else selectCollection(ownedPieces(outfit), outfit);
      gallery.scrollTop += button.getBoundingClientRect().top - top;
    }
  }
  if (button.dataset.galleryTuck && button.dataset.styleGroup) {
    galleryUntucked[button.dataset.styleGroup] = button.dataset.galleryTuck === 'untucked';
    for (const look of standaloneCosplayLooks) if ('styleId' in look && look.styleId === button.dataset.styleGroup) {
      cosplaySelections[look.id] = { ...cosplaySelections[look.id], tuck: button.dataset.galleryTuck as 'tucked' | 'untucked' };
    }
    renderCombinations();
  }
  if (isGalleryOuter(button.dataset.galleryOuter)) {
    galleryOuter = button.dataset.galleryOuter;
    if ([...graphicTeeIds].some(id => galleryOuter === `owned-${id}`)
      && !graphicTeeInnerAllowed(getGarment(galleryShirts['grunge']))) {
      galleryShirts['grunge'] = wardrobe.find(graphicTeeInnerAllowed)!.id;
    }
    renderCombinations();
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
  if (select.dataset.galleryOuterwear) {
    const style = fashionDirections.find(item => item.id === select.dataset.galleryOuterwear);
    if (!style?.variants[0].outfit.outerId || !fashionOuterwear(style).some(outer => outer.id === select.value)) {
      throw new Error('Choose a supported owned open outer.');
    }
    if (style.id === 'autumn-shacket') {
      shacketSelection = select.value;
      if (![blueIvoryCheckId, oliveCheckStyle.garment.id].includes(select.value)) galleryOuterwear[style.id] = select.value;
    } else galleryOuterwear[style.id] = select.value;
    renderCombinations();
    return;
  }
  if (select.id === 'combine-cosplay-hem') {
    const outfit = { ...(requestedLook ?? preferences.outfit), tuck: select.value };
    if (!validOutfit(outfit)) throw new Error('Choose an allowed hem for the selected named cosplay.');
    wear(outfit);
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
  if (select.hasAttribute('data-gallery-graphic-inner')) {
    if (!wardrobe.some(g => g.id === select.value && graphicTeeInnerAllowed(g))) throw new Error('Choose an eligible crew full-sleeve inner.');
    galleryGraphicInner = select.value;
    renderCombinations();
    return;
  }
  if (select.dataset.galleryShirt) {
    const style = fashionDirections.find(item => item.id === select.dataset.galleryShirt);
    if (!style || !galleryShirtChoices(style).some(garment => garment.id === select.value)) {
      throw new Error('Choose a registered owned shirt for this style.');
    }
    galleryShirts[style.id] = select.value;
    renderCombinations();
    return;
  }
  if (select.hasAttribute('data-skater-stitched-bottom')) {
    if (!spiderManStitched.bottomIds.includes(select.value)) throw new Error('Choose an allowed Spider-Man cargo bottom.');
    cosplaySelections[spiderManStitched.id] = { topId: spiderManStitched.garmentId, bottomId: select.value };
    renderCombinations();
    return;
  }
  if (select.dataset.cosplayInner || select.dataset.cosplayBottom || select.dataset.cosplayHem) {
    const id = select.dataset.cosplayInner ?? select.dataset.cosplayBottom ?? select.dataset.cosplayHem;
    const standalone = standaloneCosplayLooks.find(look => look.id === id);
    if (standalone) {
      if (select.dataset.cosplayInner || !(select.dataset.cosplayHem
        ? standaloneHems(standalone) : standalone.bottomIds).includes(select.value as 'tucked' | 'untucked')) {
        throw new Error(`Choose an allowed owned bottom or hem for ${standalone.name}.`);
      }
      cosplaySelections[standalone.id] = { ...cosplaySelections[standalone.id],
        ...(select.dataset.cosplayHem ? { tuck: select.value as 'tucked' | 'untucked' } : { bottomId: select.value }) };
      renderCombinations();
      return;
    }
    const recipe = cosplayStyle.looks.find(look => look.id === id);
    if (!recipe || !(select.dataset.cosplayHem ? cosplayHems(recipe) : select.dataset.cosplayInner ? recipe.innerIds : recipe.bottomIds).includes(select.value)) {
      throw new Error('Choose an allowed owned piece for this named cosplay.');
    }
    const outfit = { ...cosplaySelections[recipe.id],
      ...(select.dataset.cosplayHem ? { tuck: select.value as 'tucked' | 'untucked' }
        : select.dataset.cosplayInner ? { topId: select.value } : { bottomId: select.value }) };
    if (!validOutfit(outfit)) throw new Error('The named cosplay must keep its allowed layers and hem.');
    cosplaySelections[recipe.id] = outfit;
    renderCombinations();
    return;
  }
  if (!select.dataset.galleryBottom) return;
  const style = fashionDirections.find(item => item.id === select.dataset.galleryBottom);
  const kind = select.dataset.trouserKind;
  if (!style || (kind !== 'cargo' && kind !== 'jeans' && kind !== 'cargo-jogger' && kind !== 'pleated-jogger' && kind !== 'carpenter-jeans') || !fashionTrouserColours(style, kind).some(item => item.id === select.value)) {
    throw new Error('Choose a registered trouser colour for this style and type.');
  }
  galleryBottoms[style.id][kind] = select.value;
  renderCombinations();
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
        return `<div><dt>${garment.category === 'bottom' ? 'Trousers' : layered ? index === 0 ? 'Inner layer' : 'Outer layer' : 'Top'}</dt><dd>${garment.name}</dd></div>`;
      }).join('')}${hem ? `<div><dt>Shirt hem</dt><dd>${hem === 'tucked' ? 'Tucked in' : 'Untucked'}</dd></div>` : ''}</dl></section>
      <section class="random-section" aria-labelledby="random-why-title"><h4 id="random-why-title">Why this works</h4><p class="random-principle">${look.principle}.</p><p>${look.reason}</p></section>
      ${layered ? '<p class="random-condition">Three owned pieces. The complete layered styling remains an editorial suggestion, not verified fabric or fit.</p>' : ''}`;
    const recipe = !hasOutfitArtwork(look) ? boardForOutfit(look) : undefined;
    document.querySelector('#random-photo')!.innerHTML = recipe ? outfitQuickLook(recipe)
      : photograph(outfitImage(look),
        `Fictional owned catalogue composition: ${outfitLabel(look)}. Not exact garments or fit.`, 'width="600" height="800"');
    updateWallpaper();
    updateStudio(document.querySelector<HTMLElement>('#random-image')!, look);
    if (recipe) {
      document.querySelector<HTMLElement>('#random-image')!.style.removeProperty('--studio-subject');
      document.querySelector('#random-result')!.insertAdjacentHTML('beforeend', outfitTemplateNote(recipe));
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
  if (collectionSelection !== undefined && !matchCollection(collectionSelection, preferences.outfit)) {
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
  const status = !recipe ? 'choose-compatible-pieces' : recipe.outfit && retiredCheckedOutfit(recipe.outfit) ? 'retired-styling' : !rating?.ready ? 'rating-unavailable'
    : rating.temporary ? 'visit-only-rating' : rating.value === undefined ? 'rate-first'
      : rating.value < 3 ? 'below-threshold' : 'eligible';
  return { minimumPersonalRating: 3, personalRating: rating?.ready ? rating.value ?? null : null,
    status, eligible: status === 'eligible', automaticGeneration: false };
}

function imageGenerationMessage(policy: ReturnType<typeof imageGenerationPolicy>): string {
  if (policy.status === 'retired-styling') return 'Historical closed styling is retained for private recovery only, not eligible for new images. Current checked shackets are worn open over full sleeves.';
  if (policy.eligible) return `Your rating ${policy.personalRating}/5 meets the new AI-image threshold. Export remains a manual request; nothing is generated automatically.`;
  if (policy.status === 'below-threshold') return `Your rating ${policy.personalRating}/5 is below 3/5. Keep this colour template; new AI-image production is not eligible.`;
  if (policy.status === 'rate-first') return 'Not rated yet. Rate this combination 3/5 or higher before requesting new AI artwork. The colour template remains available.';
  return 'A compatible combination and a readable, saved rating of 3/5 or higher are required before new AI-image production. Export can still carry the garment details.';
}

function exportCombinationRequest(recipe: OutfitBoardRecipe | undefined, status: HTMLElement): void {
  try {
    const base = combinationRequest(recipe?.garmentIds ?? collectionSelection ?? [],
      new URL(import.meta.env.BASE_URL, location.href).href, undefined, recipe?.outfit ?? requestedLook);
    const policy = imageGenerationPolicy(recipe);
    const unavailable = recipe ? missingOliveCheckTemplate(recipe) : undefined;
    const photo = recipe && !recipe.images && !unavailable && !photographicPreviewPending(recipe) ? photoTemplateFor(recipe) : undefined;
    const request = { ...base, imageGeneration: policy,
      template: photo && recipe ? { kind: photo.fixedPhotograph ? 'shared-photographic-preview' : 'masked-photographic-colour-preview',
        fixedPhotograph: photo.fixedPhotograph ?? false, sourcePhoto: photo.photo,
        sourceSHA256: photo.sha256, masks: photo.masks, limits: photo.limits, ...(photo.crop ? { crop: photo.crop } : {}),
        ...(photo.sleeves ? { sleeves: photo.sleeves, availableSleeves: photo.availableSleeves } : {}),
        ...(photo.preserveTopPattern ? { preserveTopPattern: true } : {}),
        ...(photo.retainTopPhotograph ? { retainTopPhotograph: true } : {}),
        style: photo.family, garmentIds: recipe.garmentIds,
        hem: recipe.hem, approximate: true, generatedImageFiles: 0 } : unavailable ? { status: 'unavailable', reason: unavailable } : null,
      preview: recipe ? { kind: unavailable ? 'unavailable' : recipe.images ? 'existing-ai-editorial' : !photo ? 'photographic-preview-unavailable' : photo.fixedPhotograph ? 'shared-photographic-preview' : 'masked-photographic-colour-preview',
        garmentIds: recipe.garmentIds, hem: recipe.hem } : null,
      privacy: 'Only selected inventory details, illustrative reference paths and this combination’s personal rating when readable. No private photos, other ratings, saved looks, diary or account data.',
      agentBrief: [
        'New AI-image production requires this exact combination’s current durable personal rating of 3/5 or higher and explicit production authority. Recheck stale ratings; ineligible requests are metadata/catalogue work only. Never erase existing editorials because of this prospective policy.',
        ...base.agentBrief.map((brief, index) => index === 1 && recipe
          ? `Preserve the preview’s ordered garment IDs and hem: ${recipe.garmentIds.join(' / ')}; ${recipe.hem ?? 'inner tucked / outer untucked'}. ${recipe.images ? 'Use the existing AI editorial instead of a template.' : recipe.cosplayId === 'ben-10-alien-force' ? 'Reuse the one owner-authorized unchanged Ben 10: Alien Force photograph for dark indigo cargo jeans and black cargo jeans, with no recolouring or additional image variants. Pictured black-denim geometry and colour are retained for dark-indigo selection; keep distinct ratings, boards and export keys. This item-specific reuse authority does not change the generic new-editorial production gate.' : photo?.fixedPhotograph ? 'Reuse the unchanged shared photograph for both permitted black cargos; it retains jogger geometry, not evidence of the selected denim cut or worn fit.' : 'The recoloured style photograph is an approximation, not evidence of worn fit.'}` : brief),
      ] };
    downloadJson(`valet-combination-${request.exportedAt.replace(/[:.]/g, '-')}.json`, request);
    status.setAttribute('role', 'status');
    status.textContent = `Download requested. Give the JSON to an agent with any actual product photos you want it to use. Nothing was added to the catalogue. ${unavailable ?? ''} ${imageGenerationMessage(policy)}`;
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
  }, { element: stylist, refresh: () => stylistPager?.refresh() }, saved => {
    savePreferences(window.localStorage, { ...loadPreferences(window.localStorage), saved });
    preferences = { ...preferences, saved };
  });
setupPersonalRatings(app, () => tools, notify);
boards = new OutfitBoards(document.querySelector<HTMLElement>('#outfit-boards')!,
  id => tools?.photoFor(id), (recipe, editorial) => {
    if (editorial && (!recipe.outfit || !recipe.images)) throw new Error('No model editorial exists for this board.');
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
        category, mood, search, collectionSelection: collectionSelection ? [...collectionSelection] : null, requestedLook: requestedLook ? { ...requestedLook } : null, untuckedByStyle: { ...galleryUntucked }, outerByStyle: { grunge: galleryOuter }, trousersByStyle: structuredClone(galleryBottoms), shirtByStyle: { ...galleryShirts }, expandedStyles: [...document.querySelectorAll<HTMLDetailsElement>('.style-family[open]')].map(family => family.dataset.styleFamily), locked: locked ?? null, recommendationIndex, randomLook: randomLook ?? null,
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
