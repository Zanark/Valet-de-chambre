import registeredBases from './registered-shirt-construction.json' with { type: 'json' };
import { collaredShirtIds } from './collared-shirts-data';
import type { PhotoBase } from './outfit-template';
import { poloProductFor } from './polo-data';
import { outfitTuck, validOutfit, type Outfit } from './wardrobe';

export type ShirtPreviewRecipe = {
  garmentIds: readonly string[];
  hem?: string | null;
  outfit?: Outfit | null;
  images?: unknown;
};
export type RegisteredShirtBase = Pick<PhotoBase, 'photo' | 'sha256' | 'limits' | 'colourScale'> & {
  width: number;
  height: number;
  masks: { bottom: string };
  maskSHA256?: { bottom: string };
};
type ResolvedShirtBase = RegisteredShirtBase & Pick<PhotoBase, 'family' | 'retainTopPhotograph'>;

export const registeredShirtBases: Readonly<Partial<Record<string, RegisteredShirtBase>>> = registeredBases;
const isTemplatePath = (path: unknown, directory: string, family: string, extension: string) => typeof path === 'string'
  && path.startsWith(directory) && path.endsWith(extension) && /^([a-z0-9_-]+\/)+[a-z0-9_-]+\.[a-z]+$/.test(path)
  && path.slice(path.lastIndexOf('/') + 1).startsWith(`${family}-`);
const isSHA256 = (value: string | undefined) => /^[0-9a-f]{64}$/.test(value ?? '');

export function registeredShirtPhotoTemplateFor({ garmentIds, hem, outfit, images }: ShirtPreviewRecipe): ResolvedShirtBase | undefined {
  const [top, bottom] = garmentIds;
  if (images || garmentIds.length !== 2 || (hem !== 'tucked' && hem !== 'untucked')
    || (!poloProductFor(top) && !collaredShirtIds.includes(top))
    || !outfit || outfit.topId !== top || outfit.bottomId !== bottom
    || !validOutfit(outfit) || outfitTuck(outfit) !== hem) return;

  const family = `${top}-${hem}`;
  const base = registeredShirtBases[family];
  if (!base || !isTemplatePath(base.photo, 'editorial/templates/', family, '.webp') || !isSHA256(base.sha256)
    || !base.masks?.bottom || Object.keys(base.masks).length !== 1
    || !(isTemplatePath(base.masks.bottom, 'editorial/templates/', family, '.png')
      || isTemplatePath(base.masks.bottom, 'editorial/template-masks/', family, '.png'))
    || (base.maskSHA256 !== undefined && !isSHA256(base.maskSHA256?.bottom))
    || !Number.isSafeInteger(base.width) || base.width <= 0 || !Number.isSafeInteger(base.height) || base.height <= 0
    || (base.colourScale !== undefined && (!(base.colourScale > 0) || !Number.isFinite(base.colourScale)))
    || !base.limits?.trim()) return;

  return {
    family, photo: base.photo, sha256: base.sha256, width: base.width, height: base.height,
    masks: { bottom: base.masks.bottom }, retainTopPhotograph: true,
    ...(base.colourScale !== undefined ? { colourScale: base.colourScale } : {}),
    ...(base.maskSHA256 ? { maskSHA256: { bottom: base.maskSHA256.bottom } } : {}),
    limits: base.limits,
  };
}

export function registeredShirtPreviewMetadata(recipe: ShirtPreviewRecipe) {
  const base = registeredShirtPhotoTemplateFor(recipe);
  return base ? {
    status: 'ready-masked-photographic-template' as const, garmentIds: [...recipe.garmentIds], hem: recipe.hem,
    family: base.family, sourcePhoto: base.photo, sourceSHA256: base.sha256, masks: base.masks,
    width: base.width, height: base.height, retainTopPhotograph: true,
    ...(base.colourScale !== undefined ? { colourScale: base.colourScale } : {}),
    ...(base.maskSHA256 !== undefined ? { maskSHA256: base.maskSHA256 } : {}),
    generatedImageFiles: 0, limits: base.limits,
  } : null;
}
