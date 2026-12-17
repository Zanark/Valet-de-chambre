import publishedRevisions from './editorial-image-revisions.json';

const revisions: Record<string, string> = publishedRevisions;

export function editorialAsset(name: string): string {
  const revision = revisions[name];
  return `${import.meta.env.BASE_URL}editorial/${name}.webp${revision ? `?v=${revision}` : ''}`;
}
