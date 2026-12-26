import type { PhotoBase } from './outfit-template';
import { isTraditionalKurta, silverGrayDupattaId, silverGreyLinenTrousersId, traditionalRecipeFor, type SilverGreyLinenRecipeId } from './traditional-wear-data';
import registered from './registered-traditional-construction.json' with { type: 'json' };
import accessoryAssets from './registered-kurta-accessory-construction.json' with { type: 'json' };

type TraditionalRecipe = NonNullable<ReturnType<typeof traditionalRecipeFor>>;
type PreviewSelection = { garmentIds: readonly string[]; hem?: string | null; images?: unknown };
type TraditionalPhotoBase = PhotoBase & {
  width: number; height: number; colourScale: number;
  masks: { top: string; bottom: string }; maskSHA256: { top: string; bottom: string };
};
type RegisteredBase = Omit<TraditionalPhotoBase, 'family'>;
const registrations: Readonly<Partial<Record<TraditionalRecipe['id'], RegisteredBase>>> = registered;
const overlays: Readonly<Partial<Record<string, NonNullable<PhotoBase['accessoryOverlay']>>>> = accessoryAssets.overlays;
type LinenBase = { source: keyof typeof registered; drape: string };
const silverGreyLinenBases: Readonly<Partial<Record<TraditionalRecipe['id'], LinenBase>>> = {
  'black-kurta-silver-grey-linen': { source: 'black-kurta-set', drape: 'narrowing pajama legs and gathered ankles' },
  'mehendi-kurta-silver-grey-linen': { source: 'mehendi-kurta-beige', drape: 'pleated, wide open-hem jogger drape' },
  'gold-accents-silver-grey-linen': { source: 'gold-accents-set', drape: 'narrower ivory-set trouser cut' },
} satisfies Record<SilverGreyLinenRecipeId, LinenBase>;

function selection({ garmentIds, hem, images }: PreviewSelection) {
  if (images || hem !== 'untucked' || (garmentIds.length !== 2 && garmentIds.length !== 3)) return;
  const [top, middle, bottom] = garmentIds;
  const accessory = garmentIds.length === 3;
  if (accessory && (middle !== silverGrayDupattaId || !isTraditionalKurta(top))) return;
  const styling = traditionalRecipeFor(top, accessory ? bottom : middle);
  if (styling) return { styling, accessory };
}

function resolveBase(styling: TraditionalRecipe, accessory: boolean): TraditionalPhotoBase | undefined {
  const linen = silverGreyLinenBases[styling.id];
  const aqua = styling.id === 'cyan-silver-dupatta-set';
  const asset = aqua && !accessory ? accessoryAssets.aquaPlain : registrations[linen?.source ?? styling.id];
  if (!asset) return;
  const needsOverlay = accessory && !aqua;
  const overlay = needsOverlay ? overlays[asset.photo] : undefined;
  if (needsOverlay && !overlay) return;
  const construction = aqua && accessory
    ? 'Rolled sleeves and the unchanged photographed dupatta are retained.'
    : styling.id === 'vest-jacket-sherwani-set' ? 'The full-sleeved kurta and sleeveless vest remain one upper selection.' : '';
  const accessoryLimit = overlay ? 'The Silver-Gray Dupatta is a local photographic composite from the original aqua-and-dupatta preview; the exact drape and fringe are approximate.' : '';
  const linenLimits = styling.bottomId === silverGreyLinenTrousersId
    ? `Silver-Grey Linen Trousers are owner-confirmed relaxed-fit linen. This preview retains the photographed ${linen?.drape ?? 'narrower trouser cut'}; it does not reproduce linen weave or the relaxed drape and cannot establish size or fit.`
    : '';
  return {
    ...asset, family: aqua && !accessory ? 'traditional-aqua-mint-plain' : `traditional-${styling.id}${overlay ? '-dupatta' : ''}`,
    ...(overlay ? { accessoryOverlay: overlay } : {}),
    limits: [asset.limits, construction, accessoryLimit, linenLimits].filter(Boolean).join(' '),
  };
}

export function traditionalPhotoTemplateFor(recipe: PreviewSelection): TraditionalPhotoBase | undefined {
  const match = selection(recipe);
  return match && resolveBase(match.styling, match.accessory);
}

export function traditionalPreviewMetadata(recipe: PreviewSelection) {
  const match = selection(recipe);
  if (!match) return null;
  const { styling, accessory } = match;
  const base = resolveBase(styling, accessory);
  return {
    garmentIds: [...recipe.garmentIds], hem: 'untucked' as const, generatedImageFiles: 0,
    stylingDirection: `${styling.direction} Footwear is styling direction, not owned inventory.`,
    ...(base ? {
      status: 'ready-masked-photographic-template' as const,
      sourcePhoto: base.photo, sourceSHA256: base.sha256, family: base.family, masks: base.masks, maskSHA256: base.maskSHA256,
      width: base.width, height: base.height, colourScale: base.colourScale, approximate: true,
      ...(base.retainTopPhotograph ? { retainTopPhotograph: true } : {}),
      ...(base.accessoryOverlay ? { accessoryOverlay: base.accessoryOverlay } : {}),
      limits: base.limits,
    } : {
      status: 'traditional-product-only' as const, sourcePhoto: null, family: null,
      limits: 'No registered model preview for this exact pair. Garment references only. The Yellow Kurta Diwali scene is the style thumbnail, not a worn outfit preview.',
    }),
  };
}
