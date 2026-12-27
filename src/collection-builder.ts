import { hasOutfitArtwork, isCosplayOutfit, isOutfitGarment, outfitCombinations, outfitGarmentIds, outfitHasSweatpants, outfitImage, outfitKey, outfitTuck, outfitUsesReference, outfitWardrobe, retiredCheckedOutfit, validOutfit, wardrobe, type Garment, type Outfit, type OutfitGarment } from './wardrobe';
import { editorialPath, editorialRevision } from './editorial-assets';
import { garmentBackReferenceName, garmentImageName, goldAccentsProductLimits, silverGreyLinenProductLimits } from './garment-art';
import { fashionReviewIfAvailable } from './fashion-score';
import cargoDenim from './cargo-denim-style.json' with { type: 'json' };
import { konohaLeafId } from './konoha-leaf-data';
import { outfitCatalogue, suppliedWornPreview } from './outfit-catalogue';
import { nativePhotoTemplateMetadata, photoTemplateFor, photographicPreviewPending } from './outfit-template';
import { blueIvoryCheckId } from './blue-ivory-check';
import oliveCheckStyle from './olive-check-style.json' with { type: 'json' };
import { deepBlackJeansId } from './deep-black-straight-jeans-data';
import { brownStraightJeansId, brownStraightJeansProductLimits } from './brown-straight-fit-jeans';
import { collaredShirtIds } from './collared-shirts-data';
import { collaredShirtProductReferenceKind } from './collared-shirts-preview';
import { isGraphicTeeSelection, graphicTeeIds } from './graphic-tees-data';
import stickerProducts from './graphic-tees-sticker-products.json' with { type: 'json' };
import { blackAcidWashProductLimits, blackAcidWashTeeId, solidOversizedTee, solidOversizedTeeIn } from './solid-oversized-tees';
import { oliveRibbedProductLimits, oliveRibbedShacketId } from './olive-ribbed-shacket-data';
import { poloProductFor } from './polo-data';
import { isLegacyAquaPair, isSuppliedTraditionalReference, isTraditionalTop, silverGreyLinenTrousersId, traditionalAccessory } from './traditional-wear-data';
import { businessCasualBracesRole } from './business-casual-braces-data';
import { isSweatpant } from './sweatpants-data';
import { heatherGreyProductLimits, heatherGreyWaffleId, heatherGreyWaffleIn } from './heather-grey-waffle';

const ownedLooks = outfitCombinations().filter(outfit => !outfitUsesReference(outfit));
const recipesByPrivateKey = new Map(outfitCatalogue().flatMap(group => group.variants.flatMap(variant =>
  variant.privateOutfitKeys.map(key => [key, variant] as const))));
const matchableSets = new Map<string, Outfit[]>();
const singleGarmentLooks = new Map<string, Outfit[]>();
for (const outfit of ownedLooks) {
  if (!(outfitHasSweatpants(outfit) || hasOutfitArtwork(outfit) || isGraphicTeeSelection(outfit) || isCosplayOutfit(outfit) || outfit.outerId || outfit.topId === blueIvoryCheckId
    || outfit.topId === oliveCheckStyle.garment.id || outfit.topId === konohaLeafId || outfit.bottomId === cargoDenim.id
    || outfit.bottomId === deepBlackJeansId || outfit.bottomId === brownStraightJeansId
    || wardrobe.some(g => g.id === outfit.bottomId && (g.model === 'pleated-jogger' || g.model === 'carpenter-jeans'))
    || solidOversizedTeeIn(outfit) || heatherGreyWaffleIn(outfit) || poloProductFor(outfit.topId) || isTraditionalTop(outfit.topId) || wardrobe.some(g => g.id === outfit.topId && (g.model === 'hoodie' || g.model === 'sweatshirt' || g.model === 'mandarin-shirt' || g.model === 'collared-popover-shirt' || g.model === 'collared-shirt')))) continue;
  const key = outfitGarmentIds(outfit).sort().join('|');
  const group = matchableSets.get(key) ?? [];
  group.push(outfit);
  matchableSets.set(key, group);
}

function ownedCollectionPieces(ids: readonly string[]): Garment[] {
  const unique = new Set(ids);
  if (unique.size !== ids.length) throw new Error('A garment can only be selected once.');
  return ids.map(id => {
    const garment = wardrobe.find(item => item.id === id);
    if (!garment) throw new Error(`Not an owned collection piece: ${id}`);
    return garment;
  });
}

export function selectedGarments(ids: readonly string[]): OutfitGarment[] {
  const pieces = ownedCollectionPieces(ids);
  if (!pieces.every(isOutfitGarment)) throw new Error('Inventory-only garments cannot be selected for an outfit.');
  return pieces.sort((a, b) => {
    const order = { top: 0, outerwear: 1, accessory: 2, bottom: 3 };
    return order[a.category] - order[b.category] || Number(a.model === 'suspenders') - Number(b.model === 'suspenders');
  });
}

export function ownedPieces(outfit: Outfit): string[] {
  return outfitGarmentIds(outfit).filter(id => outfitWardrobe.some(item => item.id === id));
}

export function garmentLooks(selection: string | readonly string[]): Outfit[] {
  const ids = typeof selection === 'string' ? [selection] : selection;
  if (!ownedCollectionPieces(ids).every(isOutfitGarment) || !ids.length) return [];
  const cached = ids.length === 1 ? singleGarmentLooks.get(ids[0]) : undefined;
  if (cached) return cached.map(outfit => ({ ...outfit }));
  const looks = ownedLooks.filter(outfit => {
    const pieces = outfitGarmentIds(outfit);
    return ids.every(id => pieces.includes(id));
  });
  const result = [...new Map(looks.map(outfit => [outfitImage(outfit), outfit])).values()]
    .sort((a, b) => Number(hasOutfitArtwork(b)) - Number(hasOutfitArtwork(a)));
  if (ids.length === 1) singleGarmentLooks.set(ids[0], result);
  return result.map(outfit => ({ ...outfit }));
}

export function matchCollection(ids: readonly string[], current?: Outfit): Outfit | undefined {
  const pieces = ownedCollectionPieces(ids);
  if (!pieces.every(isOutfitGarment) || pieces.length < 2 || pieces.filter(item => item.category === 'bottom').length !== 1) return undefined;
  if (current && retiredCheckedOutfit(current) && validOutfit(current)
    && outfitGarmentIds(current).sort().join('|') === [...ids].sort().join('|')) return { ...current };
  const matches = matchableSets.get([...ids].sort().join('|')) ?? [];
  if (pieces.some(isSweatpant)) {
    return current && validOutfit(current) && matches.some(outfit => outfitKey(outfit) === outfitKey(current))
      ? { ...current } : matches[0];
  }
  if (current) {
    if (matches.some(outfit => outfitKey(outfit) === outfitKey(current)) && validOutfit(current)) return { ...current };
    return matches.find(outfit => outfitKey(outfit) === outfitKey(current))
      ?? matches.find(outfit => outfitTuck(outfit) === outfitTuck(current))
      ?? matches[0];
  }
  return matches[0];
}

export function combinationRequest(ids: readonly string[], sourceSite: string, exportedAt = new Date().toISOString(), styling?: Outfit) {
  const orderedIds = styling && isLegacyAquaPair(styling) && styling.accessoryId === undefined
    && ids.length === 2 && ids.includes(styling.topId) && ids.includes(styling.bottomId)
    ? outfitGarmentIds(styling) : ids;
  const pieces = selectedGarments(orderedIds);
  if (pieces.length < 2) throw new Error('Select at least two pieces before exporting a combination request.');
  if (styling && (!validOutfit(styling) || outfitUsesReference(styling)
    || outfitGarmentIds(styling).length !== pieces.length || !outfitGarmentIds(styling).every(id => orderedIds.includes(id)))) {
    throw new Error('Requested styling must use exactly the selected owned pieces.');
  }
  const match = matchCollection(orderedIds, styling);
  const exact = styling ?? match;
  const recipe = exact ? recipesByPrivateKey.get(outfitKey(exact)) : undefined;
  const sweatpants = pieces.some(isSweatpant);
  const accessoryId = exact && traditionalAccessory(exact);
  const supplied = suppliedWornPreview(recipe);
  const template = recipe && !recipe.images && !supplied && !photographicPreviewPending(recipe) ? photoTemplateFor(recipe) : undefined;
  return {
    format: 'valet-combination-request',
    version: 1,
    exportedAt,
    repository: 'https://github.com/Zanark/Valet-de-chambre',
    sourceSite,
    selection: {
      garmentIds: styling ? outfitGarmentIds(styling) : pieces.map(item => item.id),
      status: exact && retiredCheckedOutfit(exact) ? 'retired' : match ? 'catalogued' : 'missing',
      matchedOutfitKey: match ? outfitKey(match) : null,
      ...(accessoryId ? { accessoryId, requestedOutfitKey: outfitKey(exact!) } : {}),
      ...(styling?.outerId ? { outerId: styling.outerId, requestedOutfitKey: outfitKey(styling),
        outerStyling: isCosplayOutfit(styling)
          ? `Full-sleeve inner beneath the named half-sleeve cosplay outer; ${outfitTuck(styling)}.`
          : 'Open and untucked; selected crew-neck inner tucked.' } : {}),
      requestedHem: styling ? outfitTuck(styling) : 'unspecified',
      layerOrder: styling ? outfitGarmentIds(styling).filter(id => id !== styling.bottomId) : 'unspecified',
      pieces: pieces.map(garment => {
        const name = garmentImageName(garment.id), revision = editorialRevision(name);
        const url = new URL(editorialPath(name), sourceSite);
        if (revision) url.searchParams.set('v', revision);
        const back = garmentBackReferenceName(garment.id);
        const backReference = back ? new URL(editorialPath(back), sourceSite) : null;
        if (back && backReference) backReference.searchParams.set('v', editorialRevision(back)!);
        return {
          ...garment,
          ownership: 'confirmed',
          reference: {
            repositoryPath: `public/${editorialPath(name)}`,
            url: url.href,
            revision: revision ?? null,
            ...(back && backReference ? {
              additionalViews: [{ side: 'back', repositoryPath: `public/${editorialPath(back)}`,
                revision: editorialRevision(back), url: backReference.href }],
            } : {}),
            kind: graphicTeeIds.has(garment.id)
              ? stickerProducts.garments.find(product => product.id === garment.id)!.limits
              : garment.id === oliveRibbedShacketId ? oliveRibbedProductLimits
              : garment.id === 'gold-accents-kurta' ? goldAccentsProductLimits
              : garment.id === silverGreyLinenTrousersId ? silverGreyLinenProductLimits
              : garment.id === brownStraightJeansId ? brownStraightJeansProductLimits
              : garment.id === heatherGreyWaffleId ? heatherGreyProductLimits
              : businessCasualBracesRole(garment.id) ? 'Garment-only reference based on the supplied Business Casual product sheet. Not a worn image or proof of fit.'
              : poloProductFor(garment.id) ? 'Standalone product reference derived from the supplied polo photograph. Size and fit are unknown.'
              : isSuppliedTraditionalReference(garment.id) ? 'Standalone traditional garment reference based on the supplied product, not proof of fabric, sizing or worn fit.'
              : garment.id === blackAcidWashTeeId ? blackAcidWashProductLimits
              : solidOversizedTee(garment.id) ? 'Recoloured, realistic garment-only product approximation from the prepared photo, not an actual garment photograph.'
              : collaredShirtIds.includes(garment.id) ? collaredShirtProductReferenceKind(garment.id) : 'AI-generated realistic garment-only product image; approximate, not an actual garment photograph.',
          },
        };
      }),
    },
    assessment: styling ? fashionReviewIfAvailable(styling) : null,
    modelPreview: recipe?.modelPreview ?? null,
    template: template ? {
      style: template.family, sourcePhoto: template.photo, sourceSHA256: template.sha256,
      masks: template.masks, garmentIds: recipe!.garmentIds, hem: recipe!.hem,
      ...nativePhotoTemplateMetadata(template),
      ...(template.sleeves ? { sleeves: template.sleeves, availableSleeves: template.availableSleeves } : {}),
      ...(template.preserveTopPattern ? { preserveTopPattern: true } : {}),
      ...(template.retainTopPhotograph ? { retainTopPhotograph: true } : {}),
      ...(template.contrastTrim ? { contrastTrim: template.contrastTrim } : {}),
      approximate: true, limits: template.limits, generatedImageFiles: 0,
    } : null,
    privacy: 'Only these selected inventory details and illustrative reference paths are included. No personal photos, ratings, saved looks, diary or account data.',
    agentBrief: [
      'Use every selected garment ID; do not silently drop, replace or add owned pieces. If the selection cannot be worn together, explain that before proposing alternatives.',
      supplied ? `Preserve the ordered pieces and ${supplied.hem ?? 'layered'} styling. ${supplied.limits} Do not generate a substitute.`
        : styling ? `Preserve the explicitly requested hem and inner-to-outer layer order.${recipe?.images ? ' Use the existing exact editorial.' : ' No exact editorial is registered for this choice.'}`
        : sweatpants ? 'Sweatpants require one standalone owned graphic tee or an eligible oversized half sleeve, with no other pieces. Do not propose layers or tuck a graphic tee.'
        : 'Propose layering and tucked/untucked styling explicitly; neither layer order nor hem has been chosen in this request.',
      'Assess the exact combination using the existing fashion rubric. Keep an authored assessment separate from personal ratings and recommendation eligibility.',
      'Create fictional adult model illustrations only when image generation is explicitly authorized. Preserve garment colour, texture and neckline details; do not claim exact fabric, fit or personal likeness.',
      'Treat garment-card references as approximations. Source-site URLs may be local/offline; repository paths remain available in the checkout. State missing product-reference evidence rather than inventing garment details.',
      'Add a reviewed catalogue identity, preview mapping, assessment and exact Collection matcher support together. Preserve historical reference keys and private data; do not relabel an unowned reference outer as owned.',
      'Follow the repository contributor contract and the owner\'s current validation/publication instructions. Downloading this file neither generates images nor imports, publishes or deploys a new look.',
    ],
  };
}
