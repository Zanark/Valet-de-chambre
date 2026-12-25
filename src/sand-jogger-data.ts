import type { OnboardedEntry } from './garment-onboarding';

export const sandJoggerId = 'sand-cargo-joggers';
export const sandJoggerColour = '#b09a7c';
export const sandJoggerEdition = 'valet-fashion-v54-sand-cargo-joggers';

type Judgment = [topId: string, title: string, points: number[], palette: string];
const judgments: Judgment[] = [
  ['black-oversized-hoodie', 'Ink over warm dune', [27, 18, 17, 12, 14],
    'Black anchors the torso above medium-light warm sand. The neutral upper field leaves the sandy utility legs as the sole warm colour and lighter focal area; this is a clear boundary without claiming that black is brightest. Sand is deeper than the existing pale beige, so the contrast is strong rather than maximal.'],
  ['pink-oversized-hoodie', 'Rose above dry sand', [25, 15, 17, 12, 13],
    'Muted rosy pink and warm sand make a gentle warm palette without pretending their undertones match. The pink torso supplies the clearer hue, but fairly close middle values leave a soft waist boundary. A restrained casual relationship, less graphically resolved than black with sand.'],
  ['green-oversized-hoodie', 'Forest above dune', [28, 18, 17, 12, 14],
    'Deep forest green sits clearly above lighter muted sand. The warm lower field supports rather than duplicates the darker green torso, giving the earthy pairing a readable value order and one stronger coloured upper area. The sandy pockets still attract some lower attention.'],
  ['light-blue-oversized-hoodie', 'Blue air over warm dune', [26, 16, 17, 12, 13],
    'Pale muted blue above warmer, deeper sand makes a controlled cool-to-warm break with an upper light focus. The soft blue is not vivid royal blue and the trousers are not cream; the moderate value step is quieter than a pale top over black, but the temperature contrast keeps the fields distinct.'],
  ['dark-brown-oversized-hoodie', 'Espresso above dry sand', [28, 19, 17, 12, 14],
    'Deep espresso and medium-light sand form a convincing warm brown-to-tan ladder. The darker hoodie frames the torso while lighter utility legs carry the light focus; related warmth gives coherence without asserting identical dyes. Tonal restraint sacrifices the colour drama of green with sand, not the waist separation.'],
  ['grey-oversized-sweatshirt', 'Silver beside dune', [25, 14, 17, 12, 12],
    'Cool medium grey beside warm medium-light sand offers a restrained neutral temperature contrast. Neither field is much brighter than the other, so the waist and focal hierarchy remain subdued. Ribbing and pocket shapes help articulate this quiet pairing but cannot manufacture a strong value break.'],
  ['black-oversized-sweatshirt', 'Graphite above dry sand', [27, 18, 17, 12, 14],
    'Black above warmer and lighter sand makes a simple neutral-and-earth arrangement with a clear waist boundary. The lower half is the light field, while the black crew anchors the outfit. The plain crew keeps the pocketed legs readable; its restraint is intentional rather than an automatic bonus for neutrals.'],
  ['olive-sweatshirt', 'Olive beside dune', [28, 17, 17, 12, 14],
    'Muted green-olive and warm sand express a related earthy direction with a moderate darker-top step. Olive supplies the stronger hue, and the lighter sand is supporting rather than a second vivid accent. The boundary is softer than forest green with sand, and real olive undertones could reduce the distinction further.'],
  ['mocha-bisque-sweatshirt', 'Mocha through dry sand', [26, 15, 17, 12, 13],
    'Medium warm mocha above lighter sand makes a credible dusty brown-to-tan tonal relationship, not a matching set. The lighter lower half provides some separation, but nearby warm middle values leave the focal hierarchy less decisive than espresso with sand. Approximate dye depth could make this pair muddier in actual cloth.'],
  ['pink-clay-sweatshirt', 'Blush above dune', [27, 17, 17, 12, 13],
    'The owner-corrected pale low-chroma blush pink sits above deeper warm sand. A clear upper light field gives the soft rosy-and-tan palette structure without reviving the rejected saturated rose. Sand remains visibly warmer and deeper, though this gentle arrangement has less graphic clarity than blush over black.'],
  ['burgundy-sweatshirt', 'Claret above dry sand', [28, 19, 17, 12, 14],
    'Deep wine burgundy and lighter muted sand create a clear berry-to-earth relationship. Burgundy supplies the stronger coloured torso while sand provides the lower light field, so hue and value establish different supporting roles. The warm utility pockets are visible, not automatically a distraction or a claim of matching undertones.'],
  ['light-green-sweatshirt', 'Pistachio over dune', [26, 16, 17, 12, 13],
    'Pale yellow-green above deeper warm sand makes a gentle earthy palette with a moderate upper light focus. Their shared warmth is coherent without identical hue, but neither field provides a dark anchor. Pocket flaps consequently share more attention than in pistachio over black.'],
  ['navy-blue-sweatshirt', 'Midnight above warm dune', [28, 19, 17, 12, 14],
    'Deep cool navy gives warmer, lighter sand a clear dark-to-light frame. Navy supplies the controlled blue torso and sand the lower light field; their temperature difference adds character without needing a vivid second accent. Actual dyes are approximate, and this is not an assumed nautical uniform or a matching set.'],
  ['brown-sweatshirt', 'Tobacco beside dune', [25, 13, 17, 12, 13],
    'Warm tobacco brown and sand share an earthy family at relatively nearby middle depths. The trousers are somewhat lighter but the waist and intended focal area remain weak compared with navy or espresso above sand. Related warmth supplies credible tonal character; pocket construction cannot by itself solve limited value separation.'],
  ['dark-brown-sweatshirt', 'Cocoa above dry sand', [28, 19, 17, 12, 14],
    'Deep warm cocoa above lighter muted sand creates a readable warm tonal ladder. The darker torso anchors the outfit and lighter legs carry the light focus, with no extra vivid hue competing. The relaxed crew is quieter than the espresso hoodie, but its simpler upper detail still supports an intentional earthy utility composition.'],
  ['raimon-jersey', 'Raimon / sandy training ground', [24, 16, 18, 11, 12],
    'The bright yellow torso and strong blue sleeves already establish two graphic fields. Muted sand is a quieter warm lower support than mauve, but it is still a third colour rather than a character-accurate kit. Yellow leads through brightness and saturation; sandy utility pockets and the blue sleeve blocks divide some attention away from the chest graphics.'],
];

export const sandJoggerEntries: OnboardedEntry[] = [{
  garment: {
    id: sandJoggerId, name: 'Sand cargo joggers', category: 'bottom', model: 'cargo-jogger',
    color: sandJoggerColour, family: 'sand', size: null,
    detail: 'Owner-confirmed same fit as the existing baggy cargo joggers; supplied image is a sand colour reference only, not construction · Baggy through the ankles · Elastic drawstring waist and gathered cuffs · Two stacked flap cargo pockets on one leg and one on the opposite leg, plus hip pockets · Smooth-looking cloth, not verified fibre · Size, weight, dimensions, calibrated dye and personal fit unknown · Separate owned item from beige cargo joggers, open-hem pintuck joggers and cargo denim',
  },
  compositions: Object.fromEntries(judgments.map(([topId, title, points, palette]) => {
    const hoodie = topId.endsWith('-hoodie');
    const jersey = topId === 'raimon-jersey';
    const silhouette = jersey
      ? 'A free sports-jersey hem and broad gathered legs express a coherent relaxed athletic silhouette, not a replica uniform.'
      : `${hoodie ? 'Oversized dropped shoulders and the free ribbed hoodie hem'
        : ['grey-oversized-sweatshirt', 'black-oversized-sweatshirt'].includes(topId)
          ? 'Oversized dropped shoulders and the free ribbed crew hem'
          : 'The relaxed straight ribbed crew hem'} relate coherently to broad gathered legs; physical waist bulk and hem clearance remain unknown.`;
    const detail = jersey
      ? 'The spread collar and chest graphics compete somewhat with three cargo flaps; sports-knit appearance does not establish fibre.'
      : `${hoodie ? 'The hood, drawstrings, kangaroo pocket and ribbed boundaries'
        : 'The smooth-looking knit face and ribbed boundaries'} give controlled upper structure beside the two-plus-one cargo layout, not an automatic bonus for extra detail.`;
    const note = `${palette} ${silhouette} ${detail} Retained photographic geometry and approximate colour do not establish cloth weight, drape, dimensions or personal fit.`;
    return [`${topId}--${sandJoggerId}`, {
      recommendation: {
        title, reason: note, score: 0, status: 'held', mood: jersey ? 'statement' : 'everyday',
        principle: 'The exact owned top with same-fit sand baggy cargo joggers',
        focalPoint: jersey ? 'The yellow-and-blue jersey above muted sandy utility legs'
          : 'The authored value relationship between the selected top and warm sand utility legs',
      },
      assessment: {
        points, note, version: sandJoggerEdition, reviewed: '2026-12-25',
        reviewer: 'Copilot / runtime model identity not exposed',
        evidence: 'Sixteen individually authored metadata-led 30/20/20/15/15 judgments, calibrated comparatively across graphic black, close grey, earthy olive, tonal brown, pale blush, cool navy and graphic Raimon. One supplied commercial colour reference and the existing grey and mauve garment products were inspected. Owner explicitly confirms existing cargo-jogger fit; the supplied non-cargo image establishes sand colour only and does not remove pockets. Approximate #b09a7c is an editorial mid-light sand interpretation, not a calibrated photograph sample or dye. Retain existing baggy two-plus-one-pocket construction, drawstring waist and gathered cuffs; unknown size. Five hoodies, ten crew sweatshirts and the standalone Raimon jersey, untucked only. No generic shirt, shacket or expanded named layered-cosplay scope. Original grey/black sweatshirt heavy-fleece attribution remains unverified. Photographic templates and locally colour-derived garment products are approximations, not actual-owned photographs. Model, pose, body, skin, footwear, effects, lighting and backdrop earn no points. Fashion scores do not change curation rank or personal stars. New dedicated editorials still require readable durably saved exact-combination ratings of at least3/5 and separate production authority; none produced. Pose-uniqueness checks remain paused.'
          + (jersey ? ' Standalone jersey without an inner; retain photographed yellow-blue panels and recolour only the bottom mask.' : ''),
      },
    }];
  })),
}];
