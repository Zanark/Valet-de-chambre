import { getGarment, isSmoothHenley, outfitGarmentIds, outfitImage, validOutfit } from './wardrobe';
import { garmentOnlyPreview, outfitCatalogue, suppliedWornPreview, type OutfitVariant } from './outfit-catalogue';
import { editorialAsset } from './editorial-assets';
import registeredTemplates from './outfit-photo-templates.json' with { type: 'json' };
import { checkedColour, checkedPattern } from './checked-pattern';
import shacketStyle from './shacket-style.json' with { type: 'json' };
import sweatshirtStyle from './sweatshirt-style.json' with { type: 'json' };
import { cosplayLookFor } from './cosplay-data';
import { standaloneCosplayFor } from './standalone-cosplay';
import { cosplayHems } from './cosplay-hems';
import { konohaLeafId } from './konoha-leaf-data';
import carpenterContract from './carpenter-jeans-contract.json' with { type: 'json' };
import mandarinStyle from './mandarin-style.json' with { type: 'json' };
import coloredShirtsStyle from './colored-shirts-style.json' with { type: 'json' };
import blueIvoryStyle from './blue-ivory-check-style.json' with { type: 'json' };
import { blueIvoryCheckId } from './blue-ivory-check';
import oliveCheckStyle from './olive-check-style.json' with { type: 'json' };
import { deepBlackJeansId } from './deep-black-straight-jeans-data';
import { brownStraightJeansId, brownStraightJeansPreviewLimits } from './brown-straight-fit-jeans';
import { collaredPreviewLimit, fullButtonCollaredPreviewPending } from './collared-shirts-preview';
import { graphicTeeArtwork, graphicTeePreviewIssue, graphicTeePreviewPending, graphicTeePreviewLimits, graphicTeeTemplateRoute } from './graphic-tees-preview';
import { compositeGraphicPrint } from './graphic-print-composite';
import { blackAcidWashTeeId, plainBrownOrBlackTee, solidOversizedTee } from './solid-oversized-tees';
import ringerMasks from './solid-ringer-masks.json' with { type: 'json' };
import { oliveRibbedPreviewLimits, oliveRibbedShacketId } from './olive-ribbed-shacket-data';
import ribbedShacketMasks from './olive-ribbed-shacket-masks.json' with { type: 'json' };
import { suppliedWornReferenceFor } from './supplied-worn-photos';
import { traditionalPhotoTemplateFor } from './traditional-wear-templates';
import { registeredShirtPhotoTemplateFor } from './registered-shirt-construction';
import { isSweatpant, sweatpantPreviewLimits } from './sweatpants-data';
import { heatherGreyWaffleId } from './heather-grey-waffle';

type ContrastTrim = { role: 'top' | 'outer'; path: string; sha256: string; color: string };
export type PhotoBase = { family: string; photo: string; sha256: string; masks: { top?: string; outer?: string; bottom?: string }; colourScale?: number; preserveTopPattern?: boolean; retainTopPhotograph?: boolean; fixedPhotograph?: boolean; smoothHenleyTopMask?: string; limits: string;
  width?: number; height?: number; maskSHA256?: { top?: string; outer?: string; bottom?: string };
  contrastTrim?: ContrastTrim;
  accessoryOverlay?: { path: string; sha256: string };
  sleeves?: 'straight' | 'rolled'; availableSleeves?: readonly ('straight' | 'rolled')[];
  constructionRepair?: { historicalPhoto: string; mask: string; maskSHA256: string; hiddenDrawcordMask: string; hiddenDrawcordMaskSHA256: string; generatedMasterPNG_SHA256: string };
  crop?: { x: number; y: number; width: number; height: number; sourceWidth: number; sourceHeight: number } };
type PreparedBase = { pixels: ImageData; masks: { role: 'top' | 'outer' | 'bottom'; pixels: Uint8ClampedArray; reference: number }[]; trim?: Uint8ClampedArray; accessory?: ImageData };
const templates: Record<string, PhotoBase> = registeredTemplates;
const variants = new Map(outfitCatalogue().flatMap(group => group.variants.map(variant => [variant.key, variant] as const)));
const bases = new Map<string, Promise<PreparedBase>>();
const linear = (value: number): number => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
const srgb = (value: number): number => Math.round(255 * (value <= .0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - .055));
const sleeveSelections = new Map<string, 'straight' | 'rolled'>();

export function nativePhotoTemplateMetadata({ width, height, maskSHA256, colourScale, accessoryOverlay }: PhotoBase) {
  return {
    ...(width && height ? { width, height, ...(colourScale !== undefined ? { colourScale } : {}) } : {}),
    ...(maskSHA256 ? { maskSHA256 } : {}),
    ...(accessoryOverlay ? { accessoryOverlay } : {}),
  };
}

export function checkedShacketSleeves(garmentId: string): 'straight' | 'rolled' {
  return sleeveSelections.get(garmentId) ?? 'straight';
}

export function setCheckedShacketSleeves(garmentId: string, sleeves: 'straight' | 'rolled'): void {
  if (![blueIvoryCheckId, oliveCheckStyle.garment.id].includes(garmentId)
    || !['straight', 'rolled'].includes(sleeves)) throw new Error('Choose a checked shacket and a supported sleeve preview.');
  // Sleeve presentation does not create another saved outfit or personal-rating key.
  sleeveSelections.set(garmentId, sleeves);
}

export function photographicPreviewPending(recipe: OutfitVariant): boolean {
  if (recipe.images) return false;
  return Boolean(garmentOnlyPreview(recipe)) || graphicTeePreviewPending(recipe) || fullButtonCollaredPreviewPending(recipe)
    || getGarment(recipe.garmentIds[0]).model === 'stitched-top' && recipe.hem === 'tucked';
}

export function photoTemplateFor(recipe: OutfitVariant, sleeves?: 'straight' | 'rolled'): PhotoBase {
  if (suppliedWornPreview(recipe)) throw new Error('The supplied worn reference does not use a recoloured template.');
  if (isSweatpant(getGarment(recipe.garmentIds[recipe.garmentIds.length - 1]))) throw new Error(sweatpantPreviewLimits);
  const resolved = resolvedPhotoTemplateFor(recipe, sleeves);
  const base = recipe.garmentIds.includes(brownStraightJeansId)
    ? { ...resolved, limits: `${resolved.limits} ${brownStraightJeansPreviewLimits}` }
    : resolved;
  if (recipe.garmentIds.includes(heatherGreyWaffleId)) {
    const retained = base.photo.includes('short-tucked--charcoal-half-sleeve--')
      ? 'This tucked preview keeps the photographed charcoal tee’s waffle and seams.'
      : base.photo.endsWith('/layered--brown-waffle--blue-jeans.webp')
      ? 'This Henley-layer photograph retains a visible outer button placket that the owned crew tee does not have.'
      : base.photo.includes('short--smooth--')
      ? 'This untucked preview keeps the photographed smooth tee surface.'
      : 'This preview keeps the photographed base’s fabric, collar, seams and volume.';
    return { ...base, limits: `${base.limits} ${retained} Recolouring does not reconstruct this tee’s exact heather grain, waffle or stitched V below the crew neck. See the garment board for the cutout.` };
  }
  if (recipe.outfit?.outerId !== oliveRibbedShacketId) return base;
  if (!base.masks.outer) throw new Error('The olive ribbed shacket needs an outer recolouring mask.');
  const bottom = getGarment(recipe.outfit.bottomId);
  const limits = base.limits.includes(oliveRibbedPreviewLimits) ? base.limits : `${base.limits} ${oliveRibbedPreviewLimits}`;
  if (bottom.model === 'pleated-jogger') {
    const { path, outer, photoHashes, sourceMasks } = ribbedShacketMasks.pleated;
    if (!photoHashes.includes(base.sha256) || base.masks.outer !== sourceMasks.outer || base.masks.bottom !== sourceMasks.bottom
      || (base.masks.top && base.masks.top !== sourceMasks.top)) throw new Error('The olive shacket pleated mask does not match its photo.');
    return { ...base, masks: { ...base.masks, outer: outer.path, bottom: path }, limits };
  }
  const suffix = bottom.model === 'jeans' ? 'jeans' : 'cargo';
  const straight = templates[`oversized-check-${recipe.outfit.topId === konohaLeafId ? 'konoha-' : ''}straight-${suffix}`];
  if (!straight?.masks.outer || base.photo !== straight.photo || base.sha256 !== straight.sha256
    || JSON.stringify(base.crop) !== JSON.stringify(straight.crop)) throw new Error('The olive shacket outer mask does not match its photo.');
  return { ...base, masks: { ...base.masks, outer: straight.masks.outer }, limits };
}

function resolvedPhotoTemplateFor(recipe: OutfitVariant, sleeves?: 'straight' | 'rolled'): PhotoBase {
  const tee = solidOversizedTee(recipe.garmentIds[0]) ?? solidOversizedTee(recipe.garmentIds[1]);
  if (!tee?.trim) {
    const base = stylePhotoTemplateFor(recipe, sleeves);
    const retained = base.photo.includes('short-tucked--charcoal-half-sleeve--')
      ? 'This tucked preview retains the charcoal base’s waffle texture and seam details.'
      : 'The model preview changes colour only and retains the base’s fabric and seams.';
    if (tee?.finish === 'acid-wash') {
      return { ...base, limits: `The colour preview does not reproduce the mottled acid-wash finish. ${retained} See the garment reference for the actual pictured wash. ${base.limits}` };
    }
    if (!tee || !plainBrownOrBlackTee(tee.garment.id)) return base;
    return { ...base, limits: `The product reference shows a plain smooth tee without contrast trim. ${retained} ${base.limits}` };
  }
  if (!recipe.outfit || !recipe.supportedByApp) throw new Error('Ringer previews require a supported owned outfit.');
  const underShacket = Boolean(recipe.outfit.outerId);
  const skater = !underShacket && recipe.garmentIds.length === 3;
  const role = skater ? 'outer' : 'top';
  const bottom = getGarment(recipe.garmentIds[recipe.garmentIds.length - 1]);
  const trimKey = underShacket
    ? bottom.model === 'jeans' ? 'shacket-jeans' : bottom.model === 'pleated-jogger' ? 'shacket-pleated' : 'shacket-cargo'
    : skater ? 'skater' : recipe.hem === 'tucked' ? 'tucked' : 'untucked';
  const base = underShacket ? stylePhotoTemplateFor(recipe, sleeves)
    : templates[skater ? 'graphic-tees-skater' : recipe.hem === 'tucked' ? 'half-tucked-jeans' : 'graphic-tees-standalone'];
  const { path, sha256, sourceMask } = ringerMasks[trimKey];
  if (base.masks[role] !== sourceMask) throw new Error(`Ringer trim mask does not match the photographed garment: ${trimKey}.`);
  const limits = underShacket
    ? `${base.limits} The short-sleeve ringer is tucked beneath the open shacket. Only the visible ivory neckline is tinted; the shacket covers the tee's sleeve bands.`
    : 'Reused fictional model photograph. Ivory collar and sleeve bands are tinted inside the tee mask. The selected bottom retains the base photograph’s pants cut, seams and pockets; use the garment board for its actual construction. Colours, fabric and fit are approximate; not a dedicated outfit editorial.';
  return { ...base, family: underShacket ? base.family : `ringer-${trimKey}`,
    contrastTrim: { role, path, sha256, color: tee.trim }, limits };
}

function stylePhotoTemplateFor(recipe: OutfitVariant, sleeves?: 'straight' | 'rolled'): PhotoBase {
  const shirt = registeredShirtPhotoTemplateFor(recipe);
  if (shirt) return shirt;
  if (recipe.mode === 'polo') throw new Error('No qualified worn polo preview. Use the approved standalone garment references.');
  if (recipe.mode === 'traditional') {
    const base = recipe.supportedByApp && recipe.outfit && validOutfit(recipe.outfit)
      && outfitGarmentIds(recipe.outfit).join('--') === recipe.garmentIds.join('--') && traditionalPhotoTemplateFor(recipe);
    if (!base) throw new Error('No qualified worn traditional preview. Use the garment references.');
    return base;
  }
  if (graphicTeePreviewPending(recipe)) throw new Error(graphicTeePreviewIssue(recipe)!);
  const top = getGarment(recipe.garmentIds[0]);
  const graphicRoute = graphicTeeTemplateRoute(recipe);
  if (graphicRoute) {
    if (!recipe.outfit || !validOutfit(recipe.outfit)
      || outfitGarmentIds(recipe.outfit).join('--') !== recipe.garmentIds.join('--')
      || (recipe.garmentIds.length === 3 && recipe.hem !== 'tucked')) {
      throw new Error('Graphic Tees require an exact legal standalone untucked or crew-inner skater recipe.');
    }
    const base = templates[graphicRoute];
    if (!base || base.fixedPhotograph || !base.masks.bottom
      || (recipe.garmentIds.length === 3 ? !base.masks.outer || !base.masks.top : !base.masks.top || base.masks.outer)
      || !graphicTeeArtwork(recipe)?.length) {
      throw new Error('Graphic Tees require a native photographic base, actual garment masks and exact supplied print artwork.');
    }
    return { ...base, limits: `${base.limits} ${graphicTeePreviewLimits}` };
  }
  if (top.model === 'collared-shirt') throw new Error('No qualified full-button spread-collar photograph/template exists for this shirt. Short popover and withdrawn checked studio are not substitutes.');
  const bottom = getGarment(recipe.garmentIds[recipe.garmentIds.length - 1]);
  if (top.model === 'collared-popover-shirt') {
    if (!recipe.outfit || !validOutfit(recipe.outfit) || recipe.garmentIds.length !== 2
      || !coloredShirtsStyle.hems.includes(recipe.hem ?? '')
      || outfitGarmentIds(recipe.outfit).join('--') !== recipe.garmentIds.join('--')) {
      throw new Error('Colored Shirts previews require the installed standalone popover, legal hem and owned denim trousers; no joggers or layers.');
    }
    const key = `colored-shirts-popover-${recipe.hem}-jeans`;
    const base = templates[key];
    if (!base || base.fixedPhotograph || base.masks.top || base.masks.outer || !base.masks.bottom) {
      throw new Error(`No qualified unchanged collared-popover photograph and bottom-only mask: ${key}.`);
    }
    return { ...base, limits: `${base.limits} ${coloredShirtsStyle.limits} ${coloredShirtsStyle.templateLimits}` };
  }
  if (recipe.garmentIds.some(id => id === blueIvoryCheckId || id === oliveCheckStyle.garment.id)) {
    if (!recipe.outfit?.outerId || !validOutfit(recipe.outfit) || recipe.hem !== null
      || outfitGarmentIds(recipe.outfit).join('--') !== recipe.garmentIds.join('--')) {
      throw new Error('Checked shacket previews are oversized open-only layers over qualified full sleeves. Historical closed previews are withdrawn.');
    }
    const retainedInner = top.id === konohaLeafId;
    const sleeveStyle = sleeves ?? checkedShacketSleeves(recipe.outfit.outerId);
    const key = `oversized-check-${retainedInner ? 'konoha-' : ''}${sleeveStyle}-${bottom.model === 'jeans' ? 'jeans' : 'cargo'}`;
    const base = templates[key];
    if (!base || base.fixedPhotograph || !base.masks.bottom || !base.masks.outer
      || Boolean(base.masks.top) === retainedInner) {
      throw new Error(`Required open checked sleeve construction unavailable: ${key}. No rejected studio photograph substituted.`);
    }
    return { ...base, sleeves: sleeveStyle, availableSleeves: ['straight', 'rolled'],
      limits: `${base.limits} ${recipe.outfit.outerId === blueIvoryCheckId ? blueIvoryStyle.limits : oliveCheckStyle.limits}` };
  }
  if (top.model === 'mandarin-shirt') {
    const descriptor = mandarinStyle.garments.find(garment => garment.id === top.id);
    if (!descriptor || !recipe.outfit || !validOutfit(recipe.outfit) || recipe.hem !== 'untucked'
      || recipe.garmentIds.length !== 2 || outfitGarmentIds(recipe.outfit).join('--') !== recipe.garmentIds.join('--')) {
      throw new Error('Mandarin previews require an installed standalone untucked shirt and supported owned trousers.');
    }
    const key = `${descriptor.templatePrefix ?? `mandarin-${descriptor.construction}`}-${bottom.model === 'pleated-jogger' ? 'pleated' : 'jeans'}`;
    const base = templates[key];
    if (!base || base.fixedPhotograph || (descriptor.fixedTop ? base.masks.top !== undefined : !base.masks.top)
      || !base.masks.bottom || base.masks.outer) {
      throw new Error(`No qualified band-collar photographic base and actual garment masks: ${key}.`);
    }
    if (top.texture === 'grouped-stripes' && !base.preserveTopPattern) {
      throw new Error('Grouped-stripe shirts require the registered pattern-preserving photographic base.');
    }
    return { ...base, limits: `${base.limits} ${descriptor.previewLimits ?? ''} ${mandarinStyle.limits}${bottom.model !== 'pleated-jogger' ? ` ${mandarinStyle.denimTemplateLimits}` : ''}` };
  }
  if (top.id === konohaLeafId) {
    if (!recipe.outfit || !validOutfit(recipe.outfit)
      || outfitGarmentIds(recipe.outfit).join('--') !== recipe.garmentIds.join('--')
      || recipe.garmentIds.length !== (recipe.outfit.outerId ? 3 : 2)
      || (recipe.outfit.outerId ? recipe.hem !== null : !['tucked', 'untucked'].includes(recipe.hem ?? ''))) {
      throw new Error('Konoha Leaf previews require a legal standalone hem or compatible open shacket.');
    }
    const family = recipe.outfit.outerId ? 'shacket' : recipe.hem;
    const construction = bottom.model === 'jeans' ? 'jeans' : bottom.model === 'pleated-jogger' ? 'pleated' : 'cargo';
    const key = `konoha-leaf-${family}-${construction}`;
    const base = templates[key];
    if (!base) throw new Error(`No registered Konoha Leaf photographic base: ${key}.`);
    if (base.fixedPhotograph || base.masks.top || !base.masks.bottom
      || (recipe.outfit.outerId ? !base.masks.outer : !!base.masks.outer)) {
      throw new Error('Konoha Leaf templates must retain the multicolour tee unchanged, with a bottom mask and shacket-only outer mask.');
    }
    return { ...base, limits: `${base.limits} Konoha Leaf cream/off-white front, beige/taupe panels, forest-green sleeves and embroidered emblem are retained without top recolouring. Reused photographic cut, texture, curved seams, pockets, volume and personal fit remain approximate; not a worn-fit photograph.` };
  }
  if (bottom.model === 'carpenter-jeans') {
    if (!recipe.outfit || !validOutfit(recipe.outfit)) throw new Error('Carpenter previews require a legal installed composition.');
    if (top.model === 'sweatshirt') {
      const routes: Record<string, string> = carpenterContract.sweatshirtTemplateRoutes;
      const base = recipe.hem === 'untucked' && recipe.garmentIds.length === 2 ? templates[routes[top.id]] : undefined;
      if (!base) throw new Error('No registered photographic sweatshirt/carpenter route.');
      return { ...base, limits: `${base.limits} ${carpenterContract.sweatshirtTemplateLimits}` };
    }
    const layered = recipe.garmentIds.length === 3;
    if (top.neckline === 'henley' || (layered ? top.model !== 'long-sleeve'
      || getGarment(recipe.garmentIds[1]).model !== 'short-sleeve' : top.model !== 'short-sleeve')) {
      throw new Error('Carpenter previews require oversized half sleeves or crew-inner skater layering.');
    }
    const constructions: Record<string, keyof typeof carpenterContract.constructionLimits> = carpenterContract.bottomConstructions as Record<string, keyof typeof carpenterContract.constructionLimits>;
    const construction = constructions[bottom.id];
    const base = templates[`carpenter-${construction}-${layered ? 'skater' : `half-${recipe.hem}`}`];
    if (!base) throw new Error('No registered photographic carpenter construction base.');
    return { ...base, limits: `${base.limits} ${carpenterContract.constructionLimits[construction]}` };
  }
  if (bottom.model === 'pleated-jogger') {
    const outer = recipe.garmentIds.length === 3 ? getGarment(recipe.garmentIds[1]) : undefined;
    const family = outer ? outer.model === 'shacket' ? 'shacket' : 'layered'
      : top.model === 'sweatshirt' ? 'sweatshirt-untucked'
      : `${top.model === 'short-sleeve' ? 'half' : top.neckline === 'henley' ? 'henley' : 'full'}-${recipe.hem}`;
    const base = templates[`pleated-${family}`];
    if (!base) throw new Error('No registered photographic Pleated Joggers construction base.');
    return { ...base, limits: `${base.limits} ${bottom.family === 'grey' ? 'No grey garment photograph was supplied; grey colour and cloth are approximations.' : ''}
      ${top.texture || outer?.texture ? 'The retained smooth shirt or corduroy outer base does not reproduce every selected rib, waffle, denim or checked weave; texture and pocket geometry remain approximate.' : ''}
      ${top.neckline === 'henley' && outer ? 'The outer conceals the Henley placket; the reused crew-inner base does not reproduce that neckline exactly.' : ''}`.trim() };
  }
  const standalone = standaloneCosplayFor(top.id);
  if (standalone) {
    if (recipe.garmentIds.length !== 2 || recipe.hem !== 'untucked' || !standalone.bottomIds.includes(bottom.id)) {
      throw new Error(`${standalone.name} previews require the standalone untucked piece and an allowed owned bottom.`);
    }
    const base = templates[`cosplay-${standalone.id}`];
    if (!base) throw new Error(`No registered photographic base for ${standalone.name}.`);
    if (standalone.id === 'ben-10-alien-force' && (!base.fixedPhotograph || Object.keys(base.masks).length)) {
      throw new Error('Ben 10: Alien Force requires its unchanged shared photograph without recolouring masks.');
    }
    return base;
  }
  const cosplay = recipe.garmentIds.length === 3 ? cosplayLookFor(recipe.garmentIds[1]) : undefined;
  if (cosplay) {
    if (!cosplayHems(cosplay).some(hem => hem === recipe.hem) || !cosplay.innerIds.includes(top.id) || !cosplay.bottomIds.includes(bottom.id)) {
      throw new Error('Named cosplay previews require their allowed full sleeves, cargo bottoms and hem.');
    }
    const base = templates[`cosplay-${cosplay.id}${cosplayHems(cosplay).length > 1 ? `-${recipe.hem}` : ''}`];
    if (!base) throw new Error('No registered photographic base for this named cosplay.');
    return base;
  }
  if (top.model === 'sweatshirt') {
    if (!sweatshirtStyle.garmentIds.includes(top.id) || !sweatshirtStyle.bottomIds.includes(bottom.id)
      || recipe.hem !== 'untucked' || recipe.garmentIds.length !== 2) {
      throw new Error('Sweatshirts support one untucked crew with scoped cargo joggers or cargo jeans, without layers.');
    }
    const construction = sweatshirtStyle.oversizedIds.includes(top.id) ? 'oversized' : 'relaxed';
    const base = templates[`sweatshirt-${construction}-${bottom.model === 'cargo-jogger' ? 'cargo-jogger' : 'cargo-denim'}`];
    if (!base) throw new Error('No registered sweatshirt photographic construction base.');
    return base;
  }
  if ((top.model === 'hoodie' || bottom.model === 'cargo-jogger')
    && (top.model !== 'hoodie' || bottom.model !== 'cargo-jogger' || recipe.hem !== 'untucked'
      || recipe.garmentIds.length !== 2)) {
    throw new Error('Hoodie Fever supports an untucked hoodie with cargo joggers only.');
  }
  const hem = recipe.hem === 'untucked' ? 'untucked' : 'tucked';
  const shacket = recipe.garmentIds.length === 3 && getGarment(recipe.garmentIds[1]).model === 'shacket';
  const ribbedShacket = shacket && recipe.outfit?.outerId === oliveRibbedShacketId;
  const family = top.model === 'hoodie' ? 'hoodie-untucked' : shacket
    ? ribbedShacket || recipe.garmentIds[1] === shacketStyle.blackOuter.id ? 'shacket-corduroy'
      : recipe.garmentIds[1] === shacketStyle.denimOuter.id ? 'shacket-denim'
      : checkedPattern(recipe.garmentIds[1]) ? 'shacket-checks' : 'shacket' : recipe.mode === 'layered' ? (top.neckline === 'henley' ? 'skater-henley' : 'skater')
    : `${top.model === 'short-sleeve' ? 'half' : top.neckline === 'henley' ? 'henley' : 'full'}-${hem}`;
  const base = templates[`${family}-${bottom.model === 'cargo-jogger' ? 'cargo-jogger' : bottom.model === 'jeans' ? 'jeans' : 'cargo'}`];
  if (!base) throw new Error('No registered photographic base for this style.');
  if (ribbedShacket) return { ...base, limits: oliveRibbedPreviewLimits };
  if (isSmoothHenley(top.id)) {
    if (!base.smoothHenleyTopMask) throw new Error('No registered smooth Henley shirt mask.');
    return { ...base, masks: { ...base.masks, top: base.smoothHenleyTopMask } };
  }
  return base;
}

export function outfitQuickLook(recipe: OutfitVariant, sleeves?: 'straight' | 'rolled'): string {
  if (suppliedWornPreview(recipe)) {
    const photo = suppliedWornReferenceFor(recipe.key)?.photo;
    if (!photo) throw new Error('Missing registration for the supplied worn photo.');
    const { name, alt, width, height } = photo;
    return `<span class="outfit-quick-look supplied-worn-preview" data-supplied-worn-key="${recipe.key}">
      <span class="outfit-editorial-frame image-frame"><img crossorigin="anonymous" src="${editorialAsset(name)}" alt="${alt}" loading="lazy" decoding="async" width="${width}" height="${height}"><span class="image-failure" hidden>Supplied styling photo unavailable. No substitute used; the garment references remain available.</span></span>
    </span>`;
  }
  if (!recipe.images || missingOliveCheckTemplate(recipe)) return outfitTemplate(recipe, sleeves);
  if (!recipe.outfit) throw new Error('An existing model editorial needs its exact outfit identity.');
  return `<span class="outfit-quick-look" data-editorial-key="${recipe.key}">
    <span class="outfit-editorial-frame combination-editorial image-frame"><img src="${editorialAsset(outfitImage(recipe.outfit))}" alt="Fictional adult model editorial: ${recipe.garments.map(garment => garment.name).join(' + ')}. Generated garment approximation, not exact fit." loading="lazy" decoding="async" width="600" height="800"><span class="image-failure" hidden>Model editorial unavailable. No template substituted; the garment references remain available.</span></span>
  </span>`;
}

export function missingOliveCheckTemplate(recipe: OutfitVariant): string | undefined {
  return !recipe.outfit?.outerId && recipe.garmentIds.some(id => id === blueIvoryCheckId || id === oliveCheckStyle.garment.id)
    ? 'Historical closed styling is retired. Its rejected model preview has been withdrawn; saved pieces, garment boards and personal ratings remain available. This oversized shacket is now worn open over full sleeves.'
    : undefined;
}

export function outfitTemplate(recipe: OutfitVariant, sleeves?: 'straight' | 'rolled'): string {
  const product = garmentOnlyPreview(recipe);
  if (product?.status === 'sweatpants-board-only') {
    return `<span class="style-preview-pending" role="status"><strong>Model preview unavailable.</strong><small>${product.limits}</small></span>`;
  }
  if (product) return '<span class="style-preview-pending" role="status"><strong>Model preview unavailable.</strong><small>Garment references only.</small></span>';
  if (graphicTeePreviewPending(recipe)) {
    return `<span class="style-preview-pending" role="status"><strong>Model preview unavailable.</strong><small>${graphicTeePreviewIssue(recipe)}</small></span>`;
  }
  if (fullButtonCollaredPreviewPending(recipe)) {
    return `<span class="style-preview-pending" role="status"><strong>Model preview unavailable.</strong><small>${collaredPreviewLimit(recipe.garmentIds[0])}</small></span>`;
  }
  if (photographicPreviewPending(recipe)) {
    return '<span class="style-preview-pending" role="status"><strong>Tucked model preview not available.</strong><small>The selected garment board, tucked styling, assessment and private rating remain available. The untucked photograph is not substituted.</small></span>';
  }
  const missing = missingOliveCheckTemplate(recipe);
  if (missing) return `<span class="outfit-template"><span class="template-error" role="status">${missing}</span></span>`;
  const base = photoTemplateFor(recipe, sleeves);
  const { width = 600, height = 800 } = base.crop ?? base;
  return `<span class="outfit-template" data-template-key="${recipe.key}" data-template-family="${base.family}" data-template-photo="${base.photo}"${base.sleeves ? ` data-template-sleeves="${base.sleeves}"` : ''}>
    <canvas width="${width}" height="${height}" role="img" aria-label="${base.fixedPhotograph ? 'Unchanged shared photograph' : graphicTeeTemplateRoute(recipe) ? 'Print-preserving photographic template' : 'Recoloured photographic template'}: ${recipe.garments.map(garment => garment.name).join(' + ')}. Reused fictional model, approximate colours and base fabric, not exact fit." aria-description="${base.limits.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">Photographic outfit preview.</canvas>
    ${recipe.garmentIds.includes(blackAcidWashTeeId) ? '<span class="template-texture-note" aria-hidden="true">Acid wash not shown</span>' : ''}
    <span class="template-error" role="status" hidden>Photographic preview unavailable. The garment photographs and names remain available.</span>
  </span>`;
}

export function outfitPreviewNotes(recipe: OutfitVariant, sleeves?: 'straight' | 'rolled'): string[] {
  const supplied = suppliedWornPreview(recipe);
  if (supplied) return [supplied.limits];
  const missing = missingOliveCheckTemplate(recipe);
  if (missing) return [missing];
  if (recipe.images) return ['The published model editorial depicts this exact selection. It is an illustration of the garments, not an actual worn-fit photograph or your likeness.'];
  const product = garmentOnlyPreview(recipe);
  const metadata = recipe.modelPreview;
  const direction = metadata && 'stylingDirection' in metadata ? metadata.stylingDirection : undefined;
  if (product) return [product.limits, direction].filter((note): note is string => typeof note === 'string');
  if (graphicTeePreviewPending(recipe)) return [graphicTeePreviewIssue(recipe)!];
  if (fullButtonCollaredPreviewPending(recipe)) return [collaredPreviewLimit(recipe.garmentIds[0])];
  if (photographicPreviewPending(recipe)) return ['Tucked styling is supported; a separate tucked model photograph has not been created. The garment board is an arrangement, not a worn-fit photograph.'];
  const notes = [photoTemplateFor(recipe, sleeves).limits];
  if (direction) notes.push(direction);
  if (recipe.garmentIds.includes(deepBlackJeansId)) notes.push('Deep-black plain relaxed straight jeans, not cargo or carpenter jeans. The photograph does not reproduce their exact dye or fit.');
  return notes;
}

async function pixels(path: string, width: number, height: number, sha256?: string): Promise<ImageData> {
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.src = `${import.meta.env.BASE_URL}${path}${sha256 ? `?v=${sha256.slice(0, 12)}` : ''}`;
  await image.decode();
  if (image.naturalWidth !== width || image.naturalHeight !== height) throw new Error('Photographic template dimensions do not match its masks.');
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D is unavailable.');
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, width, height);
}

const luminance = (data: Uint8ClampedArray, offset: number): number =>
  linear(data[offset] / 255) * .2126 + linear(data[offset + 1] / 255) * .7152 + linear(data[offset + 2] / 255) * .0722;

async function prepare(base: PhotoBase): Promise<PreparedBase> {
  if (base.fixedPhotograph ? Object.keys(base.masks).length !== 0 : !base.masks.bottom) {
    throw new Error('Fixed photographs require no recolouring masks; colour templates require a bottom mask.');
  }
  const { width = 600, height = 800 } = base.crop ?? base;
  const photo = await pixels(base.photo, width, height, base.maskSHA256 ? base.sha256 : undefined);
  const roles = ['top', 'outer', 'bottom'] as const;
  const masks = await Promise.all(roles.filter(role => base.masks[role]).map(async role => {
    const mask = await pixels(base.masks[role]!, width, height, base.maskSHA256?.[role]);
    const exposure: number[] = [];
    for (let offset = 0; offset < mask.data.length; offset += 4) if (mask.data[offset] > 128) exposure.push(luminance(photo.data, offset));
    exposure.sort((a, b) => a - b);
    const reference = exposure[Math.floor(exposure.length / 2)];
    if (!(reference > 0)) throw new Error(`Invalid ${role} photographic mask.`);
    return { role, pixels: mask.data, reference };
  }));
  const trim = base.contrastTrim ? (await pixels(base.contrastTrim.path, width, height)).data : undefined;
  const accessory = base.accessoryOverlay
    ? await pixels(base.accessoryOverlay.path, width, height, base.accessoryOverlay.sha256) : undefined;
  return { pixels: photo, masks, trim, accessory };
}

async function graphicPrintPixels(path: string, box: number[], width: number, height: number): Promise<ImageData> {
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.src = `${import.meta.env.BASE_URL}${path}`;
  await image.decode();
  const scale = Math.min(box[2] / image.naturalWidth, box[3] / image.naturalHeight);
  if (!(scale > 0)) throw new Error('Exact supplied print artwork is empty.');
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Graphic print canvas is unavailable.');
  const printWidth = image.naturalWidth * scale, printHeight = image.naturalHeight * scale;
  context.drawImage(image, box[0] + (box[2] - printWidth) / 2, box[1] + (box[3] - printHeight) / 2, printWidth, printHeight);
  return context.getImageData(0, 0, width, height);
}

async function draw(canvas: HTMLCanvasElement, recipe: OutfitVariant, sleeves?: 'straight' | 'rolled'): Promise<void> {
  const base = photoTemplateFor(recipe, sleeves);
  const cacheKey = `${base.photo}|${base.sha256}|${base.masks.top ?? ''}|${base.masks.outer ?? ''}|${base.masks.bottom ?? ''}|${JSON.stringify(base.maskSHA256)}|${base.contrastTrim?.path ?? ''}|${base.accessoryOverlay?.sha256 ?? ''}`;
  let prepared = bases.get(cacheKey);
  if (!prepared) {
    prepared = prepare(base);
    if (bases.size >= 6) bases.delete(bases.keys().next().value!);
    bases.set(cacheKey, prepared);
  }
  const source = await prepared;
  if (!canvas.isConnected) return;
  const { width, height } = source.pixels;
  const output = new ImageData(new Uint8ClampedArray(source.pixels.data), width, height);
  for (const mask of source.masks) {
    if (mask.role === 'top' && (base.preserveTopPattern || base.retainTopPhotograph)) continue;
    const id = recipe.garmentIds[mask.role === 'bottom' ? recipe.garmentIds.length - 1 : mask.role === 'outer' ? 1 : 0];
    const colour = getGarment(id).color;
    const colourScale = base.colourScale ?? .68;
    const target = [1, 3, 5].map(index => linear(parseInt(colour.slice(index, index + 2), 16) / 255) * colourScale);
    const trimColor = base.contrastTrim?.role === mask.role ? base.contrastTrim.color : undefined;
    const trimTarget = trimColor && [1, 3, 5].map(index => linear(parseInt(trimColor.slice(index, index + 2), 16) / 255) * colourScale);
    for (let offset = 0; offset < output.data.length; offset += 4) {
      const weight = mask.pixels[offset] / 255;
      if (!weight) continue;
      // Keep checks anchored to their original source coordinates after a crop.
      const pattern = mask.role === 'outer' ? checkedColour(id, (offset / 4) % width + (base.crop?.x ?? 0),
        Math.floor(offset / (width * 4)) + (base.crop?.y ?? 0)) : undefined;
      const pixelTarget = pattern
        ? [1, 3, 5].map(index => linear(parseInt(pattern.slice(index, index + 2), 16) / 255) * colourScale) : target;
      const shading = (luminance(source.pixels.data, offset) / mask.reference) ** .7;
      const trimAmount = trimTarget && source.trim ? source.trim[offset] / 255 : 0;
      for (let channel = 0; channel < 3; channel++) {
        const pigment = trimTarget ? pixelTarget[channel] * (1 - trimAmount) + trimTarget[channel] * trimAmount : pixelTarget[channel];
        const replacement = pigment * shading / (1 + pigment * (shading - 1));
        output.data[offset + channel] = Math.round(source.pixels.data[offset + channel] * (1 - weight) + srgb(Math.max(0, Math.min(1, replacement))) * weight);
      }
    }
  }
  if (graphicTeeTemplateRoute(recipe)) {
    const teeMask = source.masks.find(mask => mask.role === (recipe.garmentIds.length === 3 ? 'outer' : 'top'));
    if (!teeMask) throw new Error('Exact print transfer requires the actual photographed tee mask.');
    for (const fragment of graphicTeeArtwork(recipe)) {
      const print = await graphicPrintPixels(fragment.path, fragment.box, width, height);
      compositeGraphicPrint(output, print, teeMask.pixels);
    }
  }
  if (source.accessory) {
    const accessory = source.accessory.data;
    let applied = false;
    for (let offset = 0; offset < accessory.length; offset += 4) {
      const alpha = accessory[offset + 3] / 255;
      if (!alpha) continue;
      applied = true;
      for (let channel = 0; channel < 3; channel++) {
        output.data[offset + channel] = Math.round(output.data[offset + channel] * (1 - alpha) + accessory[offset + channel] * alpha);
      }
    }
    if (!applied) throw new Error('The selected accessory overlay is empty.');
  }
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D is unavailable.');
  context.putImageData(output, 0, 0);
}

export function renderOutfitTemplates(root: ParentNode): void {
  for (const element of root.querySelectorAll<HTMLElement>('[data-template-key]')) {
    if (element.dataset.templateReady || !element.getClientRects().length) continue;
    const rail = element.closest('#garment-looks-list');
    if (rail) {
      const bounds = rail.getBoundingClientRect();
      const preview = element.getBoundingClientRect();
      if (preview.bottom <= bounds.top || preview.top >= bounds.bottom) continue;
    }
    element.dataset.templateReady = 'loading';
    const recipe = variants.get(element.dataset.templateKey!);
    const canvas = element.querySelector<HTMLCanvasElement>('canvas')!;
    const sleeves = element.dataset.templateSleeves === 'rolled' ? 'rolled' : element.dataset.templateSleeves === 'straight' ? 'straight' : undefined;
    void (recipe ? draw(canvas, recipe, sleeves) : Promise.reject(new Error('Unknown owned outfit template.'))).then(() => {
      if (element.isConnected) element.dataset.templateReady = 'true';
    }).catch(error => {
      console.warn('Photographic outfit preview could not be recoloured.', error);
      canvas.hidden = true;
      element.querySelector<HTMLElement>('.template-error')!.hidden = false;
      element.dataset.templateReady = 'failed';
    });
  }
}
