import { onboardedEntries } from '../src/onboarded-garments.generated';
import cosplay from '../src/cosplay-style.json' with { type: 'json' };
import raimon from '../src/raimon-style.json' with { type: 'json' };
import yuji from '../src/yuji-style.json' with { type: 'json' };
import { standaloneCosplayLooks, standaloneHems } from '../src/standalone-cosplay';
import { cosplayHems } from '../src/cosplay-hems';
import { konohaLeafId } from '../src/konoha-leaf-data';
import { brownStraightJeansId } from '../src/brown-straight-fit-jeans';
import { blueIvoryCheckId, blueIvoryBottom } from '../src/blue-ivory-check';
import graphicTeesContract from '../src/graphic-tees-contract.json' with { type: 'json' };
import { graphicTeeBottomIds } from '../src/graphic-tees-data';
import { solidOversizedTees } from '../src/solid-oversized-tees';
import { isTraditionalKurta, traditionalRecipes } from '../src/traditional-wear-data';
import { isSweatpant, sweatpantTopHems } from '../src/sweatpants-data';
import { carpenterCombinations, carpenterInners, carpenterOuters, coloredShirtBottoms, coloredShirtCombinations, coloredShirtTops, getGarment, hoodieCombinations, hoodieTops, mandarinBottoms, mandarinCombinations, mandarinTops, oliveCheckClosedCombinations, shacketCombinations, shacketOuters, sweatshirtCombinations, sweatshirtTops, wardrobe } from '../src/wardrobe';

const blueBottoms = wardrobe.some(garment => garment.id === blueIvoryCheckId) ? wardrobe.filter(blueIvoryBottom) : [];
const blueClosed = 0;
const blueClosedLegacy = 0;
const oliveOpen = Number(wardrobe.some(garment => garment.id === 'olive-black-checked-shacket'));
const long = onboardedEntries.filter(entry => entry.garment.model === 'long-sleeve' && entry.garment.id !== konohaLeafId).length;
const shacketOnlyLong = onboardedEntries.filter(entry => entry.garment.id === konohaLeafId).length;
const restricted = new Set([...cosplay.looks.map(look => look.outerId), raimon.garmentId]);
const short = onboardedEntries.filter(entry => entry.garment.model === 'short-sleeve' && !restricted.has(entry.garment.id)).length;
const cosplayGroups = cosplay.looks.reduce((sum, look) => sum + look.innerIds.length * look.bottomIds.length, 0) + standaloneCosplayLooks.reduce((sum, look) => sum + look.bottomIds.length, 0);
const cosplayLooks = cosplay.looks.reduce((sum, look) => sum + look.innerIds.length * look.bottomIds.length * cosplayHems(look).length, 0) + standaloneCosplayLooks.reduce((sum, look) => sum + look.bottomIds.length * standaloneHems(look).length, 0);
const cosplayLegacy = cosplay.looks.reduce((sum, look) => sum + look.innerIds.length * cosplayHems(look).length * look.bottomIds.filter(id => id === 'black-cargos' || id === 'blue-jeans').length, 0)
  + standaloneCosplayLooks.reduce((sum, look) => sum + look.bottomIds.filter(id => id === 'black-cargos' || id === 'blue-jeans').length * standaloneHems(look).length, 0);
const outerwear = shacketOuters().length;
const hoodies = hoodieTops().length;
const hoodieLooks = hoodieCombinations().length;
const sweatshirts = sweatshirtTops().length;
const sweatshirtLooks = sweatshirtCombinations().length;
const mandarinShirts = mandarinTops().length;
const mandarinLooks = mandarinCombinations().length;
const mandarinLegacyLooks = mandarinCombinations().filter(look => ['blue-jeans', 'black-cargos'].includes(look.bottomId)).length;
const mandarinKinds = new Set(mandarinBottoms().map(bottom => bottom.model)).size;
const coloredShirts = coloredShirtTops().length;
const coloredShirtGroups = coloredShirts * coloredShirtBottoms().length;
const coloredShirtLooks = coloredShirtCombinations().length;
const coloredLegacy = coloredShirtCombinations().filter(look => ['blue-jeans', 'black-cargos'].includes(look.bottomId)).length;
const coloredKinds = new Set(coloredShirtBottoms().map(bottom => bottom.model)).size;
const joggers = onboardedEntries.filter(entry => entry.garment.model === 'cargo-jogger').length;
const shacketLooks = shacketCombinations().length;
const closedCheckLooks = oliveCheckClosedCombinations().length;
const closedCheckGroups = closedCheckLooks ? 1 : 0;
const shacketLegacyTrouserLooks = shacketCombinations().filter(outfit => ['black-cargos', 'blue-jeans'].includes(outfit.bottomId)).length;
const cargoDenim = onboardedEntries.filter(entry => entry.garment.id === 'indigo-cargo-jeans').length;
const standaloneJackets = onboardedEntries.filter(entry => entry.garment.model === 'jacket').length;
const standaloneHoodies = onboardedEntries.filter(entry => entry.garment.id === yuji.garmentId).length;
const stitchedTops = onboardedEntries.filter(entry => entry.garment.model === 'stitched-top').length;
const newPlainDenims = wardrobe.filter(garment => ['deep-black-straight-jeans', brownStraightJeansId].includes(garment.id)).length;
const graphicTees = wardrobe.filter(g => g.model === 'graphic-tee').length;
const graphicGroups = graphicTees * graphicTeeBottomIds.length * (1 + graphicTeesContract.innerIdsAtReview.length);
const sweatpants = wardrobe.filter(isSweatpant).length;
const sweatpantHems = wardrobe.map(top => sweatpantTopHems(top).length);
const sweatpantGroups = sweatpants * sweatpantHems.filter(Boolean).length;
const sweatpantVariants = sweatpants * sweatpantHems.reduce((sum, count) => sum + count, 0);
const pleated = onboardedEntries.filter(entry => entry.garment.model === 'pleated-jogger').length;
const poloShirts = wardrobe.filter(g => g.model === 'polo-shirt').length;
const poloGroups = poloShirts * (2 + newPlainDenims + pleated);
const poloLooks = 2 * poloGroups;
const poloLegacy = poloShirts * 2;
const poloStyles = Number(poloShirts > 0);
const traditionalTops = wardrobe.filter(g => g.model === 'kurta' || g.model === 'sherwani').length;
const traditionalBottoms = wardrobe.filter(g => g.model === 'traditional-bottom').length;
const traditionalPairs = traditionalRecipes.length;
const traditionalLooks = traditionalPairs + traditionalRecipes.filter(({ topId }) => isTraditionalKurta(topId)).length;
const traditionalStyles = Number(traditionalTops > 0);
const bracesSet = Number(wardrobe.some(g => g.id === 'mint-dress-shirt'));
const accessories = wardrobe.filter(g => g.category === 'accessory').length;
const carpenters = onboardedEntries.filter(entry => entry.garment.model === 'carpenter-jeans').length;
const carpenterGroups = carpenters * carpenterOuters().length * (1 + carpenterInners().length);
const carpenterVariants = carpenters * carpenterOuters().length * (2 + carpenterInners().length);
const longCount = 11 + long, halfCount = 5 + short, topCount = longCount + halfCount;
const cargoLayers = longCount * (halfCount - 2) + 2;
const newPlainDenimOversizedTees = solidOversizedTees.length
  + Number(wardrobe.some(g => g.id === 'heather-grey-half-sleeve'));
const newPlainDenimGroups = newPlainDenims * newPlainDenimOversizedTees * (1 + longCount);
const newPlainDenimVariants = newPlainDenims * newPlainDenimOversizedTees * (2 + longCount);
const groups = sweatpantGroups + bracesSet + traditionalLooks + poloGroups + graphicGroups + 355 + 144 * newPlainDenims + newPlainDenimGroups + blueClosed + shacketOnlyLong * (5 + cargoDenim + pleated) + 5 * (6 * long + 12 * short + long * short) + shacketLooks + hoodieLooks + sweatshirtLooks + cosplayGroups
  + cargoDenim * (topCount + longCount * halfCount) + pleated * (topCount + longCount * halfCount) + carpenterGroups + mandarinLooks + coloredShirtGroups + closedCheckGroups;
const variants = sweatpantVariants + bracesSet + traditionalLooks + poloLooks + graphicGroups + 435 + 169 * newPlainDenims + newPlainDenimVariants + blueClosed + 2 * shacketOnlyLong * (5 + cargoDenim + pleated) + 5 * (7 * long + 13 * short + long * short) + shacketLooks + hoodieLooks + sweatshirtLooks + cosplayLooks
  + cargoDenim * (2 * topCount + longCount * halfCount) + pleated * (2 * topCount + longCount * halfCount) + carpenterVariants + mandarinLooks + coloredShirtLooks + closedCheckLooks;
const supported = sweatpantVariants + bracesSet + traditionalLooks + poloLooks + graphicGroups + 332 + 137 * newPlainDenims + newPlainDenimVariants + blueClosed + 2 * shacketOnlyLong * (5 + cargoDenim + pleated) + 5 * (5 * long + 13 * short + long * short) + shacketLooks + hoodieLooks + sweatshirtLooks + cosplayLooks
  + cargoDenim * (2 * topCount + cargoLayers) + pleated * (2 * topCount + cargoLayers - 1) + carpenterVariants + mandarinLooks + coloredShirtLooks + closedCheckLooks;
const outfitPieces = sweatpants + 2 * bracesSet + accessories + traditionalTops + traditionalBottoms + poloShirts + graphicTees + 21 + newPlainDenims + standaloneJackets + standaloneHoodies + stitchedTops + long + shacketOnlyLong + short + restricted.size + outerwear + hoodies + sweatshirts + joggers + cargoDenim + pleated + carpenters + mandarinShirts + coloredShirts;
const others = wardrobe.filter(g => g.category === 'other').length;
const athletic = wardrobe.filter(g => g.category === 'athletic').length;
const footwear = wardrobe.filter(g => g.category === 'footwear').length;
const bodyAccessories = wardrobe.filter(g => g.category === 'accessories').length;
export const wardrobeCounts = {
  garments: outfitPieces + others + athletic + footwear + bodyAccessories, outfitPieces, others, athletic, footwear, tops: bracesSet + traditionalTops + poloShirts + graphicTees + 16 + long + shacketOnlyLong + short + restricted.size + hoodies + sweatshirts + standaloneHoodies + stitchedTops + mandarinShirts + coloredShirts, longSleeves: 11 + long + shacketOnlyLong,
  bottoms: sweatpants + bracesSet + traditionalBottoms + 5 + newPlainDenims + joggers + cargoDenim + pleated + carpenters, ordinaryBottoms: 5 + newPlainDenims + cargoDenim + pleated, carpenters, carpenterGroups, carpenterVariants, cargoDenim, standaloneHoodies, stitchedTops,
  sweatpantGroups, sweatpantVariants,
  sweatpantLooksWith: (id: string) => sweatpants * sweatpantTopHems(getGarment(id)).length,
  sweatpantGroupsWith: (id: string) => sweatpants * Number(sweatpantTopHems(getGarment(id)).length > 0),
  halfSleeves: 5 + short + restricted.size, graphicTees, graphicGroups, unrestrictedHalfSleeves: halfCount, restrictedTops: restricted.size, hoodies, hoodieLooks, sweatshirts, sweatshirtLooks, mandarinShirts, mandarinLooks, coloredShirts, coloredShirtGroups, coloredShirtLooks, groups, variants, supported, prospective: 103 + 32 * newPlainDenims + 10 * long + cargoDenim * (longCount * halfCount - cargoLayers) + pleated * (longCount * halfCount - cargoLayers + 1),
  cosplayGreyJoggerLooks: cosplay.looks.reduce((sum, look) => sum + (look.bottomIds.includes('grey-cargo-joggers') ? look.innerIds.length : 0), 0) + standaloneCosplayLooks.filter(look => look.bottomIds.includes('grey-cargo-joggers')).length,
  poloShirts, poloGroups,
  traditionalTops, traditionalPairs, traditionalLooks,
  bracesSet,
  unrestrictedOuterLooks: (5 + newPlainDenims + cargoDenim + pleated) * (longCount + 2) + carpenters * (carpenterInners().length + 2),
  privateKeys: sweatpantVariants + bracesSet + traditionalLooks + poloLooks + graphicGroups + 727 + 154 * newPlainDenims + newPlainDenimVariants + blueClosed + 2 * shacketOnlyLong * (5 + cargoDenim + pleated) + 5 * (6 * long + 13 * short + long * short) + shacketLooks + hoodieLooks + sweatshirtLooks + cosplayLooks
    + cargoDenim * (2 * topCount + cargoLayers + longCount) + pleated * (2 * topCount + cargoLayers - 1) + carpenterCombinations().length + mandarinLooks + coloredShirtLooks + closedCheckLooks,
  legacyTrouserKeys: poloLegacy + graphicTees * 2 * (1 + graphicTeesContract.innerIdsAtReview.length) + 291 + blueClosedLegacy + 4 * shacketOnlyLong + 2 * (6 * long + 13 * short + long * short) + shacketLegacyTrouserLooks + sweatshirts + cosplayLegacy + mandarinLegacyLooks + coloredLegacy + closedCheckLooks,
  legacyTrouserImages: poloLegacy + graphicTees * 2 * (1 + graphicTeesContract.innerIdsAtReview.length) + 265 + blueClosedLegacy + 4 * shacketOnlyLong + 2 * (5 * long + 13 * short + long * short) + shacketLegacyTrouserLooks + sweatshirts + cosplayLegacy + mandarinLegacyLooks + coloredLegacy + closedCheckLooks,
  missingPhotos: variants - 57, missingSupported: supported - 57,
  trouserLooks: graphicTees * (1 + graphicTeesContract.innerIdsAtReview.length) + 66 + Number(blueClosed > 0) + 2 * shacketOnlyLong + 5 * long + 13 * short + long * short + shacketCombinations().filter(outfit => outfit.bottomId === 'deep-charcoal-cargos').length + sweatshirts
    + cosplay.looks.reduce((sum, look) => sum + (look.bottomIds.includes('deep-charcoal-cargos') ? look.innerIds.length : 0), 0) + standaloneCosplayLooks.filter(look => look.bottomIds.includes('deep-charcoal-cargos')).reduce((sum, look) => sum + standaloneHems(look).length, 0) + mandarinShirts + 2 * coloredShirts,
  existingHenleyLooks: (5 + newPlainDenims + cargoDenim + pleated) * halfCount, existingHenleyGroups: (5 + newPlainDenims + cargoDenim + pleated) * (halfCount + 1),
  cosplayInnerLooks: (id: string) => cosplay.looks.reduce((sum, look) => sum + (look.innerIds.includes(id) ? look.bottomIds.length * cosplayHems(look).length : 0), 0),
  cosplayInnerGroups: (id: string) => cosplay.looks.reduce((sum, look) => sum + (look.innerIds.includes(id) ? look.bottomIds.length : 0), 0),
  unrestrictedOuterGroups: (5 + newPlainDenims + cargoDenim + pleated) * (1 + longCount) + carpenters * (1 + carpenterInners().length),
  styleFamilies: traditionalStyles + poloStyles + Number(graphicTees > 0) + 5 + Number(blueBottoms.length > 0) + Number(outerwear > 0) + Number(hoodies > 0) + Number(sweatshirts > 0) + Number(pleated > 0) + Number(carpenters > 0) + Number(mandarinShirts > 0) + Number(coloredShirts > 0) + oliveOpen,
  styleVariants: bracesSet + traditionalPairs + 2 * poloStyles + 6 * Number(graphicTees > 0) + 13 + (blueBottoms.length ? 6 : 0) + standaloneJackets + standaloneHoodies + cosplay.looks.length - 4 + (outerwear > 0 ? 2 : 0) + Number(hoodies > 0) + 3 * Number(sweatshirts > 0) + (pleated > 0 ? 4 : 0) + (carpenters > 0 ? 3 : 0) + (mandarinShirts > 0 ? mandarinKinds : 0) + Number(coloredShirts > 0) * coloredKinds + oliveOpen * 2,
  styleIdentities: bracesSet + traditionalPairs + 4 * poloStyles + 6 * Number(graphicTees > 0) + 19 + (blueBottoms.length ? 3 : 0) + standaloneJackets + standaloneHoodies + cosplay.looks.reduce((sum, look) => sum + cosplayHems(look).length, 0) - 4 + (outerwear > 0 ? 2 : 0) + Number(hoodies > 0) + 4 * Number(sweatshirts > 0) + (pleated > 0 ? 4 : 0) + (carpenters > 0 ? 5 : 0) + (mandarinShirts > 0 ? mandarinKinds : 0) + Number(coloredShirts > 0) * coloredKinds * 2 + oliveOpen,
};
