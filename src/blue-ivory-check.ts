import style from './blue-ivory-check-style.json' with { type: 'json' };
import type { Garment } from './wardrobe';
import { deepBlackJeansId } from './deep-black-straight-jeans-data';

export const blueIvoryCheckId = style.id;
export const blueIvoryInner = (garment: Garment): boolean => style.innerIds.includes(garment.id)
  && garment.model === 'long-sleeve' && !garment.texture && (garment.neckline ?? 'crew') === 'crew';
export const blueIvoryBottom = (garment: Garment): boolean => (style.bottomIds.includes(garment.id) || garment.id === deepBlackJeansId)
  && (garment.model === 'jeans' || garment.model === 'cargo' && garment.texture === 'denim'
    || garment.model === 'carpenter-jeans')
  && !['red', 'maroon', 'green', 'olive', 'brown'].includes(garment.family);
export const blueIvoryConstruction = (bottom: Garment): string =>
  bottom.model === 'jeans' ? 'jeans' : bottom.model === 'carpenter-jeans' ? 'carpenter' : 'cargo';
