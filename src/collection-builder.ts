import { outfitCombinations, outfitGarmentIds, outfitKey, outfitTuck, outfitUsesReference, wardrobe, type Garment, type Outfit } from './wardrobe';

export function selectedGarments(ids: readonly string[]): Garment[] {
  const unique = new Set(ids);
  if (unique.size !== ids.length) throw new Error('A garment can only be selected once.');
  return ids.map(id => {
    const garment = wardrobe.find(item => item.id === id);
    if (!garment) throw new Error(`Not an owned collection piece: ${id}`);
    return garment;
  }).sort((a, b) => Number(a.category === 'bottom') - Number(b.category === 'bottom'));
}

export function ownedPieces(outfit: Outfit): string[] {
  return outfitGarmentIds(outfit).filter(id => wardrobe.some(item => item.id === id));
}

export function matchCollection(ids: readonly string[], current?: Outfit): Outfit | undefined {
  const pieces = selectedGarments(ids);
  if (pieces.length < 2 || pieces.filter(item => item.category === 'bottom').length !== 1) return undefined;
  const matches = outfitCombinations().filter(outfit => !outfitUsesReference(outfit)
    && outfitGarmentIds(outfit).length === pieces.length
    && outfitGarmentIds(outfit).every(id => ids.includes(id)));
  if (current) {
    return matches.find(outfit => outfitKey(outfit) === outfitKey(current))
      ?? matches.find(outfit => outfitTuck(outfit) === outfitTuck(current))
      ?? matches[0];
  }
  return matches[0];
}

export function combinationRequest(ids: readonly string[], sourceSite: string, exportedAt = new Date().toISOString()) {
  const pieces = selectedGarments(ids);
  if (pieces.length < 2) throw new Error('Select at least two pieces before exporting a combination request.');
  const match = matchCollection(ids);
  return {
    format: 'valet-combination-request',
    version: 1,
    exportedAt,
    repository: 'https://github.com/Zanark/Valet-de-chambre',
    sourceSite,
    selection: {
      garmentIds: pieces.map(item => item.id),
      status: match ? 'catalogued' : 'missing',
      matchedOutfitKey: match ? outfitKey(match) : null,
      requestedHem: 'unspecified',
      layerOrder: 'unspecified',
      pieces: pieces.map(garment => ({
        ...garment,
        ownership: 'confirmed',
        reference: {
          repositoryPath: `public/editorial/${garment.id}.webp`,
          url: new URL(`editorial/${garment.id}.webp`, sourceSite).href,
          kind: 'Approximate garment illustration, not a photograph of the actual garment.',
        },
      })),
    },
    assessment: null,
    privacy: 'Only these selected inventory details and illustrative reference paths are included. No personal photos, ratings, saved looks, diary or account data.',
    agentBrief: [
      'Use every selected garment ID; do not silently drop, replace or add owned pieces. If the selection cannot be worn together, explain that before proposing alternatives.',
      'Propose layering and tucked/untucked styling explicitly; neither layer order nor hem has been chosen in this request.',
      'Assess the exact combination using the existing fashion rubric. Keep an authored assessment separate from personal ratings and recommendation eligibility.',
      'Create fictional adult model illustrations only when image generation is explicitly authorized. Preserve garment colour, texture and neckline details; do not claim exact fabric, fit or personal likeness.',
      'Treat garment-card references as approximations. Source-site URLs may be local/offline; repository paths remain available in the checkout. State missing product-reference evidence rather than inventing garment details.',
      'Add a reviewed catalogue identity, preview mapping, assessment and exact Collection matcher support together. Preserve historical reference keys and private data; do not relabel an unowned reference outer as owned.',
      'Follow the repository contributor contract and the owner\'s current validation/publication instructions. Downloading this file neither generates images nor imports, publishes or deploys a new look.',
    ],
  };
}
