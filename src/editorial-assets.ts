import publishedRevisions from './editorial-image-revisions.json' with { type: 'json' };
import qualityEdition from './editorial-quality.json' with { type: 'json' };
import brandEdition from './editorial-brand.json' with { type: 'json' };
import productEdition from './garment-product-revisions.json' with { type: 'json' };
import shacketCrop from './shacket-photo-crop.json' with { type: 'json' };
import { businessCasualBraces } from './business-casual-braces-data';

const revisions: Record<string, string> = publishedRevisions;
const replacements: Record<string, { path: string; sha256: string }> = {
  ...brandEdition.assets, ...qualityEdition.assets, ...productEdition.assets, ...shacketCrop.assets,
  [businessCasualBraces.photo.name]: businessCasualBraces.photo,
};

export function editorialPath(name: string): string {
  return replacements[name]?.path ?? `editorial/${name}.${name === 'olive-cargos' || name === 'light-grey-jeans' || name === 'deep-charcoal-cargos' ? 'svg' : 'webp'}`;
}

export function editorialRevision(name: string): string | undefined {
  return replacements[name]?.sha256.slice(0, 12) ?? revisions[name];
}

export function editorialAsset(name: string): string {
  const revision = editorialRevision(name);
  return `${import.meta.env.BASE_URL}${editorialPath(name)}${revision ? `?v=${revision}` : ''}`;
}
