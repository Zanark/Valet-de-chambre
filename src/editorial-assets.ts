import publishedRevisions from './editorial-image-revisions.json' with { type: 'json' };

const revisions: Record<string, string> = publishedRevisions;

export function editorialPath(name: string): string {
  return `editorial/${name}.${name === 'olive-cargos' || name === 'light-grey-jeans' || name === 'deep-charcoal-cargos' ? 'svg' : 'webp'}`;
}

export function editorialAsset(name: string): string {
  const revision = revisions[name];
  return `${import.meta.env.BASE_URL}${editorialPath(name)}${revision ? `?v=${revision}` : ''}`;
}
