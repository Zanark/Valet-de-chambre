import { onboardedEntries } from '../src/onboarded-garments.generated';

const long = onboardedEntries.filter(entry => entry.garment.model === 'long-sleeve').length;
const short = onboardedEntries.filter(entry => entry.garment.model === 'short-sleeve').length;
const groups = 355 + 5 * (6 * long + 12 * short + long * short);
const variants = 435 + 5 * (7 * long + 13 * short + long * short);
const supported = 332 + 5 * (5 * long + 13 * short + long * short);
export const wardrobeCounts = {
  garments: 21 + long + short, tops: 16 + long + short, longSleeves: 11 + long,
  halfSleeves: 5 + short, groups, variants, supported, prospective: 103 + 10 * long,
  privateKeys: 727 + 5 * (6 * long + 13 * short + long * short),
  legacyTrouserKeys: 291 + 2 * (6 * long + 13 * short + long * short),
  legacyTrouserImages: 265 + 2 * (5 * long + 13 * short + long * short),
  missingPhotos: variants - 57, missingSupported: supported - 57,
  trouserLooks: 66 + 5 * long + 13 * short + long * short,
  existingHenleyLooks: 25 + 5 * short, existingHenleyGroups: 30 + 5 * short,
  unrestrictedOuterGroups: 60 + 5 * long,
};
