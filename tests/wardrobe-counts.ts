import { onboardedEntries } from '../src/onboarded-garments.generated';
import { hoodieCombinations, hoodieTops, shacketCombinations, shacketInners, shacketOuters, sweatshirtCombinations, sweatshirtTops } from '../src/wardrobe';

const long = onboardedEntries.filter(entry => entry.garment.model === 'long-sleeve').length;
const short = onboardedEntries.filter(entry => entry.garment.model === 'short-sleeve').length;
const outerwear = shacketOuters().length;
const hoodies = hoodieTops().length;
const hoodieLooks = hoodieCombinations().length;
const sweatshirts = sweatshirtTops().length;
const sweatshirtLooks = sweatshirtCombinations().length;
const joggers = onboardedEntries.filter(entry => entry.garment.model === 'cargo-jogger').length;
const shacketLooks = shacketCombinations().length;
const shacketLegacyTrouserLooks = outerwear * shacketInners().length * 2;
const cargoDenim = onboardedEntries.filter(entry => entry.garment.id === 'indigo-cargo-jeans').length;
const longCount = 11 + long, halfCount = 5 + short, topCount = longCount + halfCount;
const cargoLayers = longCount * (halfCount - 2) + 2;
const groups = 355 + 5 * (6 * long + 12 * short + long * short) + shacketLooks + hoodieLooks + sweatshirtLooks
  + cargoDenim * (topCount + longCount * halfCount);
const variants = 435 + 5 * (7 * long + 13 * short + long * short) + shacketLooks + hoodieLooks + sweatshirtLooks
  + cargoDenim * (2 * topCount + longCount * halfCount);
const supported = 332 + 5 * (5 * long + 13 * short + long * short) + shacketLooks + hoodieLooks + sweatshirtLooks
  + cargoDenim * (2 * topCount + cargoLayers);
export const wardrobeCounts = {
  garments: 21 + long + short + outerwear + hoodies + sweatshirts + joggers + cargoDenim, tops: 16 + long + short + hoodies + sweatshirts, longSleeves: 11 + long,
  bottoms: 5 + joggers + cargoDenim, ordinaryBottoms: 5 + cargoDenim, cargoDenim,
  halfSleeves: 5 + short, hoodies, sweatshirts, sweatshirtLooks, groups, variants, supported, prospective: 103 + 10 * long + cargoDenim * (longCount * halfCount - cargoLayers),
  unrestrictedOuterLooks: (5 + cargoDenim) * (longCount + 2),
  privateKeys: 727 + 5 * (6 * long + 13 * short + long * short) + shacketLooks + hoodieLooks + sweatshirtLooks
    + cargoDenim * (2 * topCount + cargoLayers + longCount),
  legacyTrouserKeys: 291 + 2 * (6 * long + 13 * short + long * short) + shacketLegacyTrouserLooks + sweatshirts,
  legacyTrouserImages: 265 + 2 * (5 * long + 13 * short + long * short) + shacketLegacyTrouserLooks + sweatshirts,
  missingPhotos: variants - 57, missingSupported: supported - 57,
  trouserLooks: 66 + 5 * long + 13 * short + long * short + outerwear * shacketInners().length + sweatshirts,
  existingHenleyLooks: (5 + cargoDenim) * halfCount, existingHenleyGroups: (5 + cargoDenim) * (halfCount + 1),
  unrestrictedOuterGroups: (5 + cargoDenim) * (1 + longCount),
  styleFamilies: 4 + Number(outerwear > 0) + Number(hoodies > 0) + Number(sweatshirts > 0),
  styleVariants: 8 + (outerwear > 0 ? 2 : 0) + Number(hoodies > 0) + 2 * Number(sweatshirts > 0),
  styleIdentities: 14 + (outerwear > 0 ? 2 : 0) + Number(hoodies > 0) + 2 * Number(sweatshirts > 0),
};
