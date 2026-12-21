import { onboardedEntries } from '../src/onboarded-garments.generated';
import { shacketCombinations, shacketInners, shacketOuters } from '../src/wardrobe';

const long = onboardedEntries.filter(entry => entry.garment.model === 'long-sleeve').length;
const short = onboardedEntries.filter(entry => entry.garment.model === 'short-sleeve').length;
const outerwear = shacketOuters().length;
const shacketLooks = shacketCombinations().length;
const shacketLegacyTrouserLooks = outerwear * shacketInners().length * 2;
const groups = 355 + 5 * (6 * long + 12 * short + long * short) + shacketLooks;
const variants = 435 + 5 * (7 * long + 13 * short + long * short) + shacketLooks;
const supported = 332 + 5 * (5 * long + 13 * short + long * short) + shacketLooks;
export const wardrobeCounts = {
  garments: 21 + long + short + outerwear, tops: 16 + long + short, longSleeves: 11 + long,
  halfSleeves: 5 + short, groups, variants, supported, prospective: 103 + 10 * long,
  privateKeys: 727 + 5 * (6 * long + 13 * short + long * short) + shacketLooks,
  legacyTrouserKeys: 291 + 2 * (6 * long + 13 * short + long * short) + shacketLegacyTrouserLooks,
  legacyTrouserImages: 265 + 2 * (5 * long + 13 * short + long * short) + shacketLegacyTrouserLooks,
  missingPhotos: variants - 57, missingSupported: supported - 57,
  trouserLooks: 66 + 5 * long + 13 * short + long * short + outerwear * shacketInners().length,
  existingHenleyLooks: 25 + 5 * short, existingHenleyGroups: 30 + 5 * short,
  unrestrictedOuterGroups: 60 + 5 * long,
  styleFamilies: 4 + Number(outerwear > 0),
  styleVariants: 8 + (outerwear > 0 ? 2 : 0),
  styleIdentities: 14 + (outerwear > 0 ? 2 : 0),
};
