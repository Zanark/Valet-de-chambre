import qualityEdition from './editorial-quality.json' with { type: 'json' };
import brandEdition from './editorial-brand.json' with { type: 'json' };
import { editorialPath, editorialRevision } from './editorial-assets';
import { fashionDirections, fashionOutfit } from './fashion';
import { garmentImageName } from './garment-art';
import { carpenterCombinations, coloredShirtCombinations, coloredShirtTops, cosplayCombinations, isCosplayOutfit, mandarinCombinations, mandarinTops, oliveCheckClosedCombinations, outfitEditorialTitle, poloCombinations, poloTops, sweatpantCombinations, traditionalCombinations } from './wardrobe';
import oliveCheckStyle from './olive-check-style.json' with { type: 'json' };
import { cosplayGarmentIds, cosplayLookFor } from './cosplay-data';
import { standaloneCosplayFor, standaloneHems } from './standalone-cosplay';
import { konohaLeafId } from './konoha-leaf-data';
import { blueIvoryCheckId, blueIvoryBottom } from './blue-ivory-check';
import { deepBlackJeansId } from './deep-black-straight-jeans-data';
import { fullButtonCollaredPreviewMetadata } from './collared-shirts-preview';
import { graphicTeeCombinations, isGraphicTeeSelection } from './graphic-tees-data';
import { graphicTeePreviewMetadata } from './graphic-tees-preview';
import { solidOversizedTee } from './solid-oversized-tees';
import { poloPreviewMetadata, poloProductFor } from './polo-data';
import { isTraditionalTop, traditionalAccessory } from './traditional-wear-data';
import { traditionalPreviewMetadata } from './traditional-wear-templates';
import { businessCasualBraces, isBusinessCasualBracesOutfit } from './business-casual-braces-data';
import { suppliedWornReferenceFor } from './supplied-worn-photos';
import { registeredShirtPreviewMetadata } from './registered-shirt-construction';
import { isSweatpant, sweatpantPreviewLimits } from './sweatpants-data';
import { getGarment, hasOutfitArtwork, hoodieCombinations, hoodieTops, outfitCombinations, outfitCoverImage, outfitGarmentIds, outfitImage, outfitKey, outfitTuck, outfitUsesReference, outfitWardrobe, shacketCombinations, sweatshirtCombinations, sweatshirtTops, wardrobe, type Outfit } from './wardrobe';

type Hem = 'tucked' | 'untucked' | null;
const compositionKey = (ids: string[]) => ids.join('--');
const coverageKey = (ids: string[], hem: Hem) => `${compositionKey(ids)}--${hem ?? 'layered'}`;

function imageReference(name: string) {
  const path = editorialPath(name);
  return {
    repositoryPath: `public/${path}`,
    webPath: path,
    revision: editorialRevision(name) ?? null,
  };
}

export function outfitImageCoverage(includeRetired = false) {
  const supported = new Map<string, { outfit: Outfit; privateKeys: Set<string> }>();
  for (const outfit of outfitCombinations(includeRetired).filter(outfit => !outfitUsesReference(outfit))) {
    const key = coverageKey(outfitGarmentIds(outfit), outfitTuck(outfit));
    const existing = supported.get(key);
    if (existing && outfitImage(existing.outfit) !== outfitImage(outfit)) throw new Error(`Ambiguous image coverage: ${key}`);
    if (existing) existing.privateKeys.add(outfitKey(outfit));
    else supported.set(key, { outfit, privateKeys: new Set([outfitKey(outfit)]) });
  }
  const entry = (garmentIds: string[], hem: Hem) => {
    const key = coverageKey(garmentIds, hem), match = supported.get(key);
    const standalone = standaloneCosplayFor(garmentIds[0]);
    const traditional = isTraditionalTop(garmentIds[0]);
    const cosplay = garmentIds.length === 3 && !traditional ? cosplayLookFor(garmentIds[1]) : standalone;
    const available = !!match && hasOutfitArtwork(match.outfit);
    const braces = !!match && isBusinessCasualBracesOutfit(match.outfit);
    const supplied = !available && match ? suppliedWornReferenceFor(key) : undefined;
    const polo = garmentIds.length === 2 && poloProductFor(garmentIds[0]);
    const sweatpants = isSweatpant(getGarment(garmentIds[garmentIds.length - 1]));
    const accessory = traditional && match && traditionalAccessory(match.outfit);
    const model = getGarment(garmentIds[0]).model;
    const construction: { outerId?: string; styling?: string } = standalone
      ? { styling: hem && !standaloneHems(standalone).includes(hem)
        ? `Historical ${hem} styling, retired from current choices. Preserved for private-record recovery only.`
        : standalone.styling }
      : match && isGraphicTeeSelection(match.outfit)
      ? { styling: match.outfit.layered ? 'Crew inner tucked / graphic tee outer untucked' : 'Graphic tee untucked' }
      : match && isCosplayOutfit(match.outfit)
      ? { outerId: garmentIds[1]!, styling: `Full-sleeve inner beneath the named half-sleeve cosplay outer; ${hem}` }
      : garmentIds.length === 2 && garmentIds[0] === oliveCheckStyle.garment.id
      ? { styling: `Historical closed checked shirt / ${hem}; retired from current choices. Rejected model preview withdrawn; private records preserved.` }
      : braces ? { styling: businessCasualBraces.styling }
      : polo ? { styling: `Standalone oversized polo / ${hem}` }
      : sweatpants ? { styling: `Standalone tee / ${hem}; sweatpants, no other pieces` }
      : traditional ? { styling: `Untucked traditional top with its specified bottom${accessory ? ' and Silver-Gray Dupatta' : ''}` }
      : garmentIds.length === 3 && getGarment(garmentIds[1]!).model === 'shacket'
      ? { outerId: garmentIds[1]!, styling: solidOversizedTee(garmentIds[0])
        ? 'Short-sleeve crew tucked / shacket open, untucked'
        : 'Inner tucked / outer open, untucked' } : {};
    return {
      key,
      cosplayId: cosplay?.id ?? null,
      name: braces ? businessCasualBraces.name : cosplay?.id === 'spider-man' && match ? outfitEditorialTitle(match.outfit) : cosplay?.name ?? null,
      garmentIds,
      garments: garmentIds.map(id => ({ id, name: getGarment(id).name })),
      mode: traditional ? 'traditional' : garmentIds.length === 3 ? 'layered' : polo ? 'polo'
        : garmentIds[0] === blueIvoryCheckId ? 'shacket-shirt'
        : ['collared-popover-shirt', 'collared-shirt'].includes(model) ? 'colored-shirts'
        : model === 'mandarin-shirt' ? 'mandarin'
        : model === 'graphic-tee' ? 'graphic-tees'
        : model === 'short-sleeve' ? 'short'
        : model === 'stitched-top' || model === 'jacket' || model === 'sweatshirt' || model === 'hoodie' ? model : 'long',
      hem,
      layerOrder: garmentIds.slice(0, -1),
      ...(accessory ? { accessoryId: accessory } : {}),
      ...construction,
      supportedByApp: !!match,
      outfit: match?.outfit ?? null,
      privateOutfitKeys: match ? [...match.privateKeys] : [],
      imageStatus: available ? 'available' : 'missing',
      modelPreview: supplied ? {
        status: 'owner-supplied-worn-reference' as const, family: supplied.id,
        sourcePhoto: supplied.photo.path, sourceSHA256: supplied.photo.sha256,
        width: supplied.photo.width, height: supplied.photo.height,
        image: imageReference(supplied.photo.name), garmentIds, hem,
        generatedImageFiles: 0, limits: supplied.limits,
      } : sweatpants && !available ? {
        status: 'sweatpants-board-only' as const, garmentIds, hem,
        sourcePhoto: null, sourceSHA256: null, family: null,
        generatedImageFiles: 0, limits: sweatpantPreviewLimits,
      } : graphicTeePreviewMetadata({ garmentIds, hem, images: available ? true : null })
        ?? registeredShirtPreviewMetadata({ garmentIds, hem, outfit: match?.outfit, images: available })
        ?? fullButtonCollaredPreviewMetadata({ garmentIds, hem, outfit: match?.outfit, images: available })
        ?? poloPreviewMetadata({ garmentIds, hem, images: available ? true : null })
        ?? traditionalPreviewMetadata({ garmentIds, hem, images: available ? true : null }),
      missingReason: available ? null : match ? 'artwork-not-created' : 'composition-not-supported',
      images: available ? {
        clean: imageReference(outfitImage(match!.outfit)),
        cover: imageReference(outfitCoverImage(match!.outfit)),
      } : null,
      board: {
        kind: 'reusable-photographic-garment-board',
        pieces: garmentIds.map(id => ({ garmentId: id, image: imageReference(garmentImageName(id)) })),
        limit: 'Garment-only arrangement, not a worn image or simulated drape. Hem and layer order are styling instructions. No new generation per board.',
      },
    };
  };
  const tops = wardrobe.filter(g => g.category === 'top');
  const allBottoms = wardrobe.filter(g => g.category === 'bottom');
  const bottoms = allBottoms.filter(g => !isSweatpant(g) && !['cargo-jogger', 'carpenter-jeans', 'traditional-bottom', 'tailored-trousers'].includes(g.model));
  const longSleeves = tops.filter(g => g.model === 'long-sleeve');
  const halfSleeves = tops.filter(g => g.model === 'short-sleeve' && !cosplayGarmentIds.has(g.id));
  const combinations = [
    ...wardrobe.filter(top => includeRetired && top.id === blueIvoryCheckId).flatMap(top =>
      wardrobe.filter(bottom => blueIvoryBottom(bottom) && bottom.id !== deepBlackJeansId).map(bottom => entry([top.id, bottom.id], 'untucked'))),
    ...tops.filter(top => top.model !== 'graphic-tee' && top.model !== 'hoodie' && top.model !== 'sweatshirt' && top.model !== 'mandarin-shirt' && top.model !== 'collared-popover-shirt' && top.model !== 'collared-shirt' && top.model !== 'polo-shirt' && !isTraditionalTop(top.id) && !cosplayGarmentIds.has(top.id)).flatMap(top => bottoms.flatMap(bottom =>
      (['tucked', 'untucked'] as const).map(hem => entry([top.id, bottom.id], hem)))),
    ...longSleeves.filter(inner => inner.id !== konohaLeafId).flatMap(inner => halfSleeves.flatMap(outer => bottoms.map(bottom =>
      entry([inner.id, outer.id, bottom.id], null)))),
    ...shacketCombinations().map(outfit => entry(outfitGarmentIds(outfit), null)),
    ...oliveCheckClosedCombinations(includeRetired).map(outfit => entry(outfitGarmentIds(outfit), outfitTuck(outfit))),
    ...hoodieCombinations().map(outfit => entry(outfitGarmentIds(outfit), 'untucked')),
    ...sweatshirtCombinations().map(outfit => entry(outfitGarmentIds(outfit), 'untucked')),
    ...mandarinCombinations().map(outfit => entry(outfitGarmentIds(outfit), 'untucked')),
    ...coloredShirtCombinations().map(outfit => entry(outfitGarmentIds(outfit), outfitTuck(outfit))),
    entry([...businessCasualBraces.garmentIds], 'tucked'),
    ...graphicTeeCombinations().map(outfit => entry(outfitGarmentIds(outfit), outfitTuck(outfit))),
    ...cosplayCombinations(includeRetired).map(outfit => entry(outfitGarmentIds(outfit), outfitTuck(outfit))),
    ...[...new Map(carpenterCombinations().map(outfit =>
      [coverageKey(outfitGarmentIds(outfit), outfitTuck(outfit)), outfit] as const)).values()]
      .map(outfit => entry(outfitGarmentIds(outfit), outfitTuck(outfit))),
    ...poloCombinations().map(outfit => entry(outfitGarmentIds(outfit), outfitTuck(outfit))),
    ...traditionalCombinations().map(outfit => entry(outfitGarmentIds(outfit), outfitTuck(outfit))),
    ...sweatpantCombinations().map(outfit => entry(outfitGarmentIds(outfit), outfitTuck(outfit))),
  ];
  const covered = combinations.filter(item => item.images !== null);
  const groupedVariants = new Map<string, string[]>();
  for (const item of combinations) {
    const key = compositionKey(item.garmentIds);
    const group = groupedVariants.get(key) ?? [];
    group.push(item.key);
    groupedVariants.set(key, group);
  }
  const availablePhotos = new Set(covered.map(item => item.images!.clean.repositoryPath)).size;
  const availableFiles = new Set(covered.flatMap(item => [item.images!.clean.repositoryPath, item.images!.cover.repositoryPath])).size;
  return {
    format: 'valet-outfit-image-coverage',
    version: 1,
    scope: [
      'Both checked shackets are owner-confirmed oversized open-only outers over qualified tucked full-sleeve inners. Straight and rolled outer sleeves are photographic presentation variants, not new combinations or personal-rating keys. Blue/ivory retains its six-denim scope; olive/black retains Black cargo jeans only. Historical closed identities appear only in explicit retired-record recovery, without rejected model previews.',
      'A combination is one ordered garment set. Tucked and untucked are variants of that combination, not additional outfits. Styled photo/file targets below count variant artwork, not combinations.',
      'Owned garments only: one crew, Henley or half-sleeve top with legacy trousers, tucked and untucked; one long-sleeve inner plus one owned half-sleeve outer with legacy trousers; the scoped smooth-crew-led open shacket style; one oversized hoodie untucked with scoped baggy cargo joggers; or one crew sweatshirt untucked with scoped cargo joggers or cargo jeans, without layers, plain straight-fit jeans or straight cargo trousers. Other tops with the cargo joggers remain unsupported.',
      'Layered styling uses the existing tucked-inner/untucked-outer convention. The fixed four-piece Business Casual reference is the only composition with a tie and suspenders; no arbitrary accessory pairings are counted.',
      'The ten smooth oversized tees may also be the tucked inner of an ordinary open shacket. The blue/ivory and olive/black checked shackets keep their separate full-sleeve inner rules, and no existing bottom scope changes.',
      'Installed mandarin-collar shirts have one standalone untucked variant per owned plain-denim, true cargo-denim, carpenter-jeans or pleated-jogger bottom; no cargo joggers, tucked versions or layers. Brown, black and dark-maroon button-through shirts and the olive popover use distinct honest construction bases. Registry descriptors alone do not install garments.',
      'Oversized Polo Shirts have tucked and untucked standalone variants with straight-fit jeans or pleated joggers only. Registered per-shirt and hem quick looks, supplied products and the golf style thumbnail are distinct references.',
      'Sweatpants are a selectable Bottoms subtype, outside named Styles. Owned graphic tees stay untucked; eligible explicitly oversized half sleeves have both hems. Only the exact two-piece set is supported. Garment boards do not establish worn fit or replace a missing construction-matched model preview.',
      'Full-button Colored Shirts use their exact ordered denim and carpenter options and both hems. A registered shirt/hem template changes bottom colour only, and does not count as exact editorial coverage.',
      'Indian Traditional Wear uses specified untucked kurta and sherwani pairings. The Silver-Gray Dupatta is optional with kurtas only. Owner-supplied worn photos are registered only for named exact ordered outfits; separate Mehendi choices may share an unchanged photo or source panel without sharing an outfit identity. Other photographic bases, masks and accessory composites are approximate. The pink upper ensemble is one fixed selection. The Diwali thumbnail and garment boards are separate.',
      'Prospective owned layerings are included even when the current app cannot select them; this ledger does not add runtime support or recommend those combinations.',
      'The Konoha Leaf graphic full sleeve has both standalone hems and compatible owned open shackets only. No ordinary half-over-full or historical outer studies, cargo joggers, carpenter jeans or closed costume jackets are in its scope.',
      'Private-key aliases and retained or held older image versions are not additional covered outfit photographs.',
      'Available means mapped current catalogue art, not exact garment reproduction, physical fit, human acceptance, corrected masthead spelling or globally unique poses.',
      'Paths and revision identifiers are included, not image bytes. Counts are photographs and deliverable files, not billable AI generation calls or credit prices.',
      'Supplementary style-overview images are recorded separately and do not increase combination coverage or canonical clean/cover pair totals.',
      'Accessories, Others, Athletic, Footwear and Haberdashery belts are inventory only. Their product thumbnails and accessory close-ups do not add outfit pieces, combinations or outfit model previews.',
      'The supplied Business Casual styling photograph belongs only to its exact four-piece tucked outfit; it is not an AI editorial, recolourable template or an extra clean/cover pair.',
      'Cosplay includes four owner-defined layered recipes, the standalone Raimon jersey with its declared ordinary bottoms, and the closed Naruto jacket with two black cargo choices, all untucked. Naruto uses one unchanged photograph for both choices, not separate image variants. Restricted garments never enter generic cross-products. Albedo retains charcoal cargo jeans; green joggers stay Classic-only. Props and effects are not inventory.',
      'Pleated Joggers are a separate owned open-hem drawstring construction, not cargo joggers or denim. Ordinary long/half tops retain both legal hems; sweatshirts stay untucked; existing smooth-crew open-shacket and restricted half-over-full rules remain. Hoodie Fever and named cosplay recipes do not gain these bottoms. Grey has no supplied reference photograph.',
      'Carpenter jeans retain distinct constructions: reddish brown has owner-corrected relaxed / baggy straight legs and large front patch pockets; olive is wider with long panels and horizontal seams. When installed by Add clothing, muted blue-grey joins the relaxed straight family, not wide olive. Oversized half sleeves (both hems), crew-inner skater layers and every owned standalone untucked sweatshirt are scoped. No full sleeves alone, Henleys, shackets, hoodies, tucked sweatshirts or cosplay. Carpenter sweatshirt previews retain cargo-denim pockets, seams and leg geometry, not exact carpenter details. A black tank and tools in the style overview remain props.',
    ],
    inventory: { garments: wardrobe.length, tops: tops.length, longSleeves: longSleeves.length, halfSleeves: tops.filter(g => g.model === 'short-sleeve').length, graphicTees: tops.filter(g => g.model === 'graphic-tee').length, hoodies: hoodieTops().length, sweatshirts: sweatshirtTops().length, mandarinShirts: mandarinTops().length, coloredShirts: coloredShirtTops().length, poloShirts: poloTops().length, bottoms: allBottoms.length, outerwear: wardrobe.filter(g => g.category === 'outerwear').length, accessories: wardrobe.filter(g => g.category === 'accessory').length, others: wardrobe.filter(g => g.category === 'other').length, athletic: wardrobe.filter(g => g.category === 'athletic').length,
      footwear: wardrobe.filter(g => g.category === 'footwear').length },
    summary: {
      garmentCombinations: groupedVariants.size,
      styledPhotoTarget: combinations.length,
      availablePhotos,
      missingPhotos: combinations.length - covered.length,
      supportedStyledCombinations: combinations.filter(item => item.supportedByApp).length,
      missingWithinApp: combinations.filter(item => item.supportedByApp && !item.images).length,
      requiresAppSupport: combinations.filter(item => !item.supportedByApp).length,
      pairedDeliverableTarget: combinations.length * 2,
      availableFiles,
      missingDeliverableFiles: combinations.length * 2 - availableFiles,
    },
    boardCoverage: {
      availableBoards: groupedVariants.size,
      stylingVariants: combinations.length,
      missingBoards: 0,
      reusableGarmentImages: outfitWardrobe.length,
      generatedImagesPerBoard: 0,
      storedRasterFilesPerBoard: 0,
      presentation: 'Assembled on demand from existing garment photographs; private local photo overrides remain in the browser.',
    },
    presentationReceipt: 'public/editorial/combinations/sources/editorial-presentations.json',
    qualityEditionReceipt: qualityEdition.receipt,
    brandCorrectionReceipt: brandEdition.receipt,
    poseReviewReceipt: 'public/editorial/combinations/sources/editorial-pose-review.json',
    styleOverviewImages: fashionDirections.flatMap(style => {
      if (!style.overviewArt) return [];
      const outfit = style.overviewOutfit ?? fashionOutfit(style.variants[0], false);
      return [{
        styleId: style.id,
        coverageKey: coverageKey(outfitGarmentIds(outfit), outfitTuck(outfit)),
        outfit,
        image: imageReference(style.overviewArt.name),
      }];
    }),
    combinations,
    garmentCombinations: [...groupedVariants].map(([key, variants]) => ({ key, variants })),
  };
}
