import { onboardedEntries } from '../src/onboarded-garments.generated';
import cosplay from '../src/cosplay-style.json' with { type: 'json' };
import raimon from '../src/raimon-style.json' with { type: 'json' };
import naruto from '../src/naruto-style.json' with { type: 'json' };
import { hoodieCombinations, hoodieTops, shacketCombinations, shacketInners, shacketOuters, sweatshirtCombinations, sweatshirtTops } from '../src/wardrobe';

const long = onboardedEntries.filter(entry => entry.garment.model === 'long-sleeve').length;
const restricted = new Set([...cosplay.looks.map(look => look.outerId), raimon.garmentId]);
const short = onboardedEntries.filter(entry => entry.garment.model === 'short-sleeve' && !restricted.has(entry.garment.id)).length;
const cosplayLooks = cosplay.looks.reduce((sum, look) => sum + look.innerIds.length * look.bottomIds.length, 0) + raimon.bottomIds.length + naruto.bottomIds.length;
const cosplayLegacy = cosplay.looks.reduce((sum, look) => sum + look.innerIds.length * look.bottomIds.filter(id => id === 'black-cargos' || id === 'blue-jeans').length, 0)
  + raimon.bottomIds.filter(id => id === 'black-cargos' || id === 'blue-jeans').length
  + naruto.bottomIds.filter(id => id === 'black-cargos' || id === 'blue-jeans').length;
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
const groups = 355 + 5 * (6 * long + 12 * short + long * short) + shacketLooks + hoodieLooks + sweatshirtLooks + cosplayLooks
  + cargoDenim * (topCount + longCount * halfCount);
const variants = 435 + 5 * (7 * long + 13 * short + long * short) + shacketLooks + hoodieLooks + sweatshirtLooks + cosplayLooks
  + cargoDenim * (2 * topCount + longCount * halfCount);
const supported = 332 + 5 * (5 * long + 13 * short + long * short) + shacketLooks + hoodieLooks + sweatshirtLooks + cosplayLooks
  + cargoDenim * (2 * topCount + cargoLayers);
export const wardrobeCounts = {
  garments: 22 + long + short + restricted.size + outerwear + hoodies + sweatshirts + joggers + cargoDenim, tops: 16 + long + short + restricted.size + hoodies + sweatshirts, longSleeves: 11 + long,
  bottoms: 5 + joggers + cargoDenim, ordinaryBottoms: 5 + cargoDenim, cargoDenim,
  halfSleeves: 5 + short + restricted.size, unrestrictedHalfSleeves: halfCount, restrictedTops: restricted.size, hoodies, hoodieLooks, sweatshirts, sweatshirtLooks, groups, variants, supported, prospective: 103 + 10 * long + cargoDenim * (longCount * halfCount - cargoLayers),
  cosplayGreyJoggerLooks: cosplay.looks.reduce((sum, look) => sum + (look.bottomIds.includes('grey-cargo-joggers') ? look.innerIds.length : 0), 0) + Number(raimon.bottomIds.includes('grey-cargo-joggers')),
  unrestrictedOuterLooks: (5 + cargoDenim) * (longCount + 2),
  privateKeys: 727 + 5 * (6 * long + 13 * short + long * short) + shacketLooks + hoodieLooks + sweatshirtLooks + cosplayLooks
    + cargoDenim * (2 * topCount + cargoLayers + longCount),
  legacyTrouserKeys: 291 + 2 * (6 * long + 13 * short + long * short) + shacketLegacyTrouserLooks + sweatshirts + cosplayLegacy,
  legacyTrouserImages: 265 + 2 * (5 * long + 13 * short + long * short) + shacketLegacyTrouserLooks + sweatshirts + cosplayLegacy,
  missingPhotos: variants - 57, missingSupported: supported - 57,
  trouserLooks: 66 + 5 * long + 13 * short + long * short + outerwear * shacketInners().length + sweatshirts
    + cosplay.looks.reduce((sum, look) => sum + (look.bottomIds.includes('deep-charcoal-cargos') ? look.innerIds.length : 0), 0) + Number(raimon.bottomIds.includes('deep-charcoal-cargos')),
  existingHenleyLooks: (5 + cargoDenim) * halfCount, existingHenleyGroups: (5 + cargoDenim) * (halfCount + 1),
  cosplayInnerLooks: (id: string) => cosplay.looks.reduce((sum, look) => sum + (look.innerIds.includes(id) ? look.bottomIds.length : 0), 0),
  unrestrictedOuterGroups: (5 + cargoDenim) * (1 + longCount),
  styleFamilies: 5 + Number(outerwear > 0) + Number(hoodies > 0) + Number(sweatshirts > 0),
  styleVariants: 14 + (outerwear > 0 ? 2 : 0) + Number(hoodies > 0) + 2 * Number(sweatshirts > 0),
  styleIdentities: 20 + (outerwear > 0 ? 2 : 0) + Number(hoodies > 0) + 2 * Number(sweatshirts > 0),
};
