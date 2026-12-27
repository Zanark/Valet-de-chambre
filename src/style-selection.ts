import { fashionDirections, fashionOutfit, type FashionVariant } from './fashion';
import { isGraphicTeeSelection } from './graphic-tees-data';
import { outfitCatalogue } from './outfit-catalogue';
import { standaloneCosplayFor } from './standalone-cosplay';
import { poloStyleId } from './polo-data';
import { traditionalAccessory, traditionalStyleId } from './traditional-wear-data';
import { getGarment, isCosplayOutfit, outfitHasSweatpants, outfitKey, outfitMode, validOutfit, type Outfit } from './wardrobe';

export const styleFamilies = fashionDirections.filter(style => !style.familyId);
export type StyleField = 'top' | 'outer' | 'bottom' | 'hem' | 'accessory';
type StylePieces = Record<Exclude<StyleField, 'accessory'>, string> & { accessory?: string };
export type StyleLook = { outfit: Outfit; pieces: StylePieces };
type Choice = StyleLook & { keys: readonly string[] };

function styleIds(outfit: Outfit): string[] {
  if (outfitHasSweatpants(outfit)) return [];
  const top = getGarment(outfit.topId);
  const bottom = getGarment(outfit.bottomId);
  const standalone = standaloneCosplayFor(outfit.topId);
  if (standalone && 'styleId' in standalone && typeof standalone.styleId === 'string') return [standalone.styleId];
  if (isCosplayOutfit(outfit)) return ['cosplay'];
  if (isGraphicTeeSelection(outfit)) return outfit.layered && bottom.model !== 'cargo-jogger' ? ['graphic-tees', 'grunge'] : ['graphic-tees'];
  if (outfit.outerId) return ['autumn-shacket'];
  switch (outfitMode(outfit)) {
    case 'layered': return (outfit.shortSleeveColor === 'cloud-white' && outfit.topId !== 'lilac-tee')
      || (outfit.shortSleeveColor === 'light-olive' && outfit.topId !== 'white-tee') ? [] : ['grunge'];
    case 'long': return bottom.model === 'pleated-jogger' ? ['psuedo-pleats']
      : top.neckline === 'henley' ? ['texture'] : ['minimal'];
    case 'short': return bottom.model === 'pleated-jogger' ? ['psuedo-pleats']
      : bottom.model === 'carpenter-jeans' ? ['oversized-half-sleeve', 'carpenter-jeans'] : ['oversized-half-sleeve'];
    case 'hoodie': return ['hoodie-fever'];
    case 'sweatshirt': return bottom.model === 'pleated-jogger' ? ['sweatshirts', 'psuedo-pleats'] : ['sweatshirts'];
    case 'mandarin': return ['mandarin-collar'];
    case 'colored-shirts': return ['colored-shirts'];
    case 'polo': return [poloStyleId];
    case 'traditional': return [traditionalStyleId];
    default: return [];
  }
}

// Graphic Tees and Cosplay choose the named piece before any optional inner.
const signatureStyle = (styleId: string): boolean => styleId === 'graphic-tees' || styleId === 'cosplay';
const choicesByStyle = new Map(styleFamilies.map(style => [style.id, [] as Choice[]]));
for (const group of outfitCatalogue()) for (const recipe of group.variants) {
  const { outfit, garmentIds, hem, privateOutfitKeys } = recipe;
  if (!outfit || !validOutfit(outfit)) continue;
  for (const styleId of styleIds(outfit)) {
    const [top, outer] = garmentIds.length === 3 && recipe.mode !== 'traditional' ? garmentIds
      : signatureStyle(styleId) ? ['', outfit.topId] : [outfit.topId, ''];
    choicesByStyle.get(styleId)?.push({ outfit, keys: privateOutfitKeys, pieces: {
      top, outer, bottom: outfit.bottomId, hem: hem ?? '',
      ...(styleId === traditionalStyleId ? { accessory: traditionalAccessory(outfit) ?? '' } : {}),
    } });
  }
}

function choiceFor(styleId: string, outfit: Outfit): Choice | undefined {
  const key = outfitKey(outfit);
  return choicesByStyle.get(styleId)?.find(choice => choice.keys.includes(key));
}

export function matchStyleLook(styleId: string, outfit: Outfit): StyleLook | undefined {
  const choice = choiceFor(styleId, outfit);
  return choice && (validOutfit(outfit) ? { outfit, pieces: choice.pieces } : choice);
}

function defaultOutfit(variant: FashionVariant, styleId: string): Outfit {
  return styleId === 'graphic-tees' || styleId === 'cosplay' ? variant.outfit : fashionOutfit(variant, false);
}

const defaultsByStyle = new Map(styleFamilies.map(style => {
  const defaults: Outfit[] = style.id === 'grunge'
    ? [{ topId: 'lilac-tee', bottomId: 'blue-jeans', layered: true, shortSleeveColor: 'cloud-white' }]
    : [];
  if (style.overviewOutfit) defaults.push(style.overviewOutfit);
  defaults.push(...style.variants.map(variant => defaultOutfit(variant, style.id)),
    ...fashionDirections.filter(child => child.familyId === style.id).flatMap(child => child.variants.map(variant => variant.outfit)));
  return [style.id, defaults.flatMap(outfit => {
    const look = matchStyleLook(style.id, outfit);
    return look ? [look] : [];
  })];
}));

export function initialStyleLook(styleId: string, outfit: Outfit): StyleLook {
  const look = matchStyleLook(styleId, outfit) ?? defaultsByStyle.get(styleId)?.[0] ?? choicesByStyle.get(styleId)?.[0];
  if (!look) throw new Error(`No active looks for style: ${styleId}`);
  return look;
}

function browseChoices(styleId: string, look: StyleLook, field: StyleField): Choice[] {
  const { top, outer, bottom } = look.pieces;
  if (field === 'accessory' && (styleId !== traditionalStyleId || getGarment(top).model !== 'kurta')) return [];
  return (choicesByStyle.get(styleId) ?? []).filter(({ pieces }) => {
    if (field === 'accessory') return top === pieces.top && bottom === pieces.bottom;
    if (field === 'hem') return top === pieces.top && outer === pieces.outer && bottom === pieces.bottom;
    if (field === 'bottom') return top === pieces.top && outer === pieces.outer;
    if (field === 'top') return !outer || outer === pieces.outer
      || styleId === 'grunge' && !pieces.outer && Boolean(standaloneCosplayFor(pieces.top));
    return Boolean(pieces.outer);
  });
}

export function styleOptions(styleId: string, look: StyleLook, field: StyleField): string[] {
  return [...new Set(browseChoices(styleId, look, field).map(choice => choice.pieces[field] ?? ''))];
}

export function changeStyleLook(styleId: string, look: StyleLook, field: StyleField, value: string): StyleLook {
  const current = look.pieces;
  if (current[field] === value) return look;
  const candidates = browseChoices(styleId, look, field).filter(choice => choice.pieces[field] === value);
  // Keep the current layers, bottom and hem in that order before consulting the style defaults.
  const preferred = defaultsByStyle.get(styleId)?.find(preset => preset.pieces[field] === value)?.pieces
    ?? defaultsByStyle.get(styleId)?.[0]?.pieces;
  const fields: readonly StyleField[] = ['accessory', 'outer', 'top', 'bottom', 'hem'];
  const rank = (next: StylePieces): number =>
    fields.reduce((score, part) => score * 2 + Number(next[part] === current[part]), 0) * (2 ** fields.length)
      + fields.reduce((score, part) => score * 2 + Number(next[part] === preferred?.[part]), 0);
  let best: Choice | undefined;
  for (const candidate of candidates) if (!best || rank(candidate.pieces) > rank(best.pieces)) best = candidate;
  if (!best) throw new Error('Choose an available garment or styling option.');
  if (best.pieces.outer === 'charcoal-half-sleeve' && (look.outfit.shortSleeveColor === 'charcoal'
    || best.pieces.bottom !== current.bottom && getGarment(best.pieces.bottom).model === 'carpenter-jeans')
    && best.keys.includes(outfitKey({ ...best.outfit, shortSleeveColor: 'charcoal' }))) {
    return { outfit: { ...best.outfit, shortSleeveColor: 'charcoal' }, pieces: best.pieces };
  }
  return best;
}
