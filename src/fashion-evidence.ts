import { businessCasualBraces, businessCasualBracesRole, businessCasualSuspendersId, isBusinessCasualBracesOutfit } from './business-casual-braces-data';
import { floralCollaredShirtId, floralSourceDescription, floralStickerDescription } from './collared-shirts-data';
import { traditionalAccessory } from './traditional-wear-data';
import {
  getGarment, historicalGarments, isCosplayOutfit, outfitGarmentIds, outfitKey, outfitMode, outfitOuter,
  outfitTuck, outfitUsesReference, shortSleeveColors, shortSleeveReference, type Garment, type Outfit,
} from './wardrobe';

export const fashionAutomationRubric = 'valet-fashion-actions-v1';
export const fashionAutomationReassessments: Readonly<Record<string, string>> = {
  'light-green-sweatshirt': 'Earlier assessment predates the corrected greener palette; reconsider the actual value and hue against each bottom.',
};
const depth = (value: string) => {
  const channels = [1, 3, 5].map(index => parseInt(value.slice(index, index + 2), 16) / 255)
    .map(channel => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
  const luminance = channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
  return luminance < .08 ? 'dark' : luminance > .52 ? 'light' : 'medium';
};
// This fingerprint invalidates cached assessments; Git SHA and artifact hashes bind publication.
function evidenceRevision(text: string): string {
  let left = 0x811c9dc5, right = 0x9e3779b9;
  for (let index = 0; index < text.length; index++) {
    const value = text.charCodeAt(index);
    left = Math.imul(left ^ value, 0x01000193);
    right = Math.imul(right ^ value, 0x85ebca6b);
  }
  return [left, right].map(value => (value >>> 0).toString(16).padStart(8, '0')).join('');
}

export function fashionEvidence(outfit: Outfit) {
  const mode = outfitMode(outfit);
  const colour = shortSleeveColors.find(item => item.id === (outfit.shortSleeveColor ?? 'charcoal'));
  const referenceTee = {
    ...shortSleeveReference, name: colour ? `${colour.name} short-sleeve styling reference` : shortSleeveReference.name,
    color: colour?.color ?? shortSleeveReference.color,
  };
  const pieces = (garment: Garment, role: string) => ({
    id: garment.id, role, name: garment.name, color: garment.color, detail: garment.detail, construction: garment.model,
    texture: garment.texture ?? null, neckline: garment.neckline ?? null, approximateValue: depth(garment.color),
  });
  const ids = outfitGarmentIds(outfit);
  const braces = isBusinessCasualBracesOutfit(outfit);
  const accessory = mode === 'traditional' ? traditionalAccessory(outfit) : undefined;
  const garments = ids.map((id, index) => {
    const role = index === ids.length - 1 ? 'bottom' : braces
      ? index === 0 ? 'top' : businessCasualBracesRole(id)!.toLowerCase()
      : accessory ? id === accessory ? 'accessory' : 'top'
      : ids.length === 2 ? 'top' : index === 0 ? 'inner' : 'outer';
    return pieces(id === shortSleeveReference.id ? referenceTee : getGarment(id), role);
  });
  const hem = outfitTuck(outfit);
  return {
    key: outfitKey(outfit),
    scope: historicalGarments.some(item => item.id === outfit.topId) ? 'withdrawn reference'
      : outfitUsesReference(outfit) ? 'illustrated reference' : 'owned composition',
    mode, hem, garments, reassessment: Object.hasOwn(fashionAutomationReassessments, outfit.topId)
      ? fashionAutomationReassessments[outfit.topId] : null,
    styling: braces ? businessCasualBraces.styling
      : accessory ? 'Untucked kurta with the Silver-Gray Dupatta draped over it'
      : garments.length < 3 ? hem ?? 'historical illustrative styling'
      : isCosplayOutfit(outfit) ? `Named half-sleeve outer over full-sleeve inner; ${hem ?? 'no separate hem option'}`
      : outfit.outerId ? 'Tucked inner under open, untucked shacket'
      : `Tucked inner under untucked ${outfitOuter(outfit)?.model === 'graphic-tee' ? 'graphic tee' : 'half sleeve'}`,
  };
}

export type FashionEvidence = ReturnType<typeof fashionEvidence>;

// Preserve the pre-rename fingerprints for these two display-only title changes.
const evidenceNameAliases = new Map([
  ['chainsaw-white-graphic-tee', { current: 'White Chainsaw Man graphic tee', baseline: 'White Chainsaw graphic tee' }],
  ['green-red-lineart-graphic-tee', { current: 'Berserk White outline and red text', baseline: 'Black green / red line-art graphic tee' }],
]);

export function fashionEvidenceRevision(evidence: FashionEvidence): string {
  // The exact Business Casual rename changes only the wording of three evidence fields.
  const suspendersRename = evidence.styling === businessCasualBraces.styling
    && evidence.key === outfitKey(businessCasualBraces.outfit)
    && evidence.garments.some(garment => garment.id === businessCasualSuspendersId
      && garment.name === 'Black Clip-on Suspenders' && garment.role === 'suspenders');
  const garments = evidence.garments.map(garment => {
    if (suspendersRename && garment.id === businessCasualSuspendersId) {
      return { ...garment, name: 'Black Clip-on Braces', role: 'braces' };
    }
    // The sticker changes display provenance, not the evidence about the shirt.
    if (garment.id === floralCollaredShirtId && garment.detail.includes(floralStickerDescription)) {
      return { ...garment, detail: garment.detail.replace(floralStickerDescription, floralSourceDescription) };
    }
    const alias = evidenceNameAliases.get(garment.id);
    return alias && garment.name === alias.current ? { ...garment, name: alias.baseline } : garment;
  });
  const styling = suspendersRename
    ? evidence.styling.replace('black clip-on suspenders', 'black clip-on braces') : evidence.styling;
  return evidenceRevision(JSON.stringify({ ...evidence, garments, styling }));
}
