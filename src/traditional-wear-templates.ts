import type { PhotoBase } from './outfit-template';
import { traditionalRecipeFor } from './traditional-wear-data';
import registered from './registered-traditional-construction.json' with { type: 'json' };

type TraditionalRecipe = NonNullable<ReturnType<typeof traditionalRecipeFor>>;
type PreviewSelection = { garmentIds: readonly string[]; hem?: string | null; images?: unknown };
type TraditionalPhotoBase = PhotoBase & {
  width: number; height: number; colourScale: number;
  masks: { top: string; bottom: string }; maskSHA256: { top: string; bottom: string };
};
type RegisteredBase = Omit<TraditionalPhotoBase, 'family'>;
const registrations: Readonly<Partial<Record<TraditionalRecipe['id'], RegisteredBase>>> = registered;

function selection({ garmentIds, hem, images }: PreviewSelection): TraditionalRecipe | undefined {
  if (!images && hem === 'untucked' && garmentIds.length === 2) return traditionalRecipeFor(garmentIds[0], garmentIds[1]);
}

function resolveBase(styling: TraditionalRecipe): TraditionalPhotoBase | undefined {
  const asset = registrations[styling.id];
  if (!asset) return;
  const construction = styling.id === 'cyan-silver-dupatta-set'
    ? 'Photographed rolled sleeves remain rolled; there is no separate sleeve or dupatta variant.'
    : styling.id === 'vest-jacket-sherwani-set' ? 'The full-sleeved kurta and sleeveless vest remain one upper selection.' : '';
  return { ...asset, family: `traditional-${styling.id}`, limits: [asset.limits, construction].filter(Boolean).join(' ') };
}

export function traditionalPhotoTemplateFor(recipe: PreviewSelection): TraditionalPhotoBase | undefined {
  const styling = selection(recipe);
  return styling && resolveBase(styling);
}

export function traditionalPreviewMetadata(recipe: PreviewSelection) {
  const styling = selection(recipe);
  if (!styling) return null;
  const base = resolveBase(styling);
  return {
    garmentIds: [...recipe.garmentIds], hem: 'untucked' as const, generatedImageFiles: 0,
    stylingDirection: `${styling.direction} Footwear is styling direction, not owned inventory.`,
    ...(base ? {
      status: 'ready-masked-photographic-template' as const,
      sourcePhoto: base.photo, sourceSHA256: base.sha256, family: base.family, masks: base.masks, maskSHA256: base.maskSHA256,
      width: base.width, height: base.height, colourScale: base.colourScale, approximate: true,
      ...(base.retainTopPhotograph ? { retainTopPhotograph: true } : {}),
      limits: base.limits,
    } : {
      status: 'traditional-product-only' as const, sourcePhoto: null, family: null,
      limits: 'No registered model preview for this exact pair. Garment references only. The Yellow Kurta Diwali scene is the style thumbnail, not a worn outfit preview.',
    }),
  };
}
