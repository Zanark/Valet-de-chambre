import type { OnboardedEntry } from './garment-onboarding';

export const mauveJoggerId = 'mauve-cargo-joggers';
export const mauveJoggerEdition = 'valet-fashion-v53-mauve-joggers';

type Judgment = [topId: string, title: string, points: number[], palette: string];
const judgments: Judgment[] = [
  ['black-oversized-hoodie', 'Ink over dusty orchid', [28, 18, 17, 12, 14],
    'Black provides an achromatic upper anchor above lighter, muted mauve. The purple-grey lower field supplies the sole coloured accent and draws the light focus downwards; this is intentional, not a claim that the black torso is brightest.'],
  ['pink-oversized-hoodie', 'Rose into mauve', [25, 14, 17, 12, 13],
    'The muted rosy-pink hoodie and greyer, cooler mauve legs form a related red-purple palette with a modest lighter-top step. Their nearby middle values soften the waist boundary, so this is a gentle tonal direction rather than a crisp contrasting one.'],
  ['green-oversized-hoodie', 'Forest and dusty orchid', [27, 18, 17, 12, 14],
    'Deep forest green above lighter dusty mauve creates a readable dark-to-light order and restrained green-purple tension. Neither dye is calibrated or exactly complementary; the lighter utility legs share focus with the coloured torso.'],
  ['light-blue-oversized-hoodie', 'Blue air, mauve ground', [24, 12, 17, 12, 12],
    'Muted light blue and dusty mauve make two cool-leaning coloured fields at fairly close values. The soft relationship is credible casual colour, but neither establishes a decisive focal hierarchy and the waist is less clear than black with mauve.'],
  ['dark-brown-oversized-hoodie', 'Espresso over heather', [26, 18, 17, 12, 13],
    'Deep warm brown above lighter, cooler mauve makes a clear value step and a controlled earthy-purple temperature contrast. The trousers supply the lighter focal field; brown and mauve are not an assumed matching set, and their actual undertones remain unmeasured.'],
  ['grey-oversized-sweatshirt', 'Silver beside heather', [26, 14, 17, 12, 13],
    'Neutral medium grey gives the muted mauve / purple-grey joggers room to carry the colour interest without a second hue. Their fairly close middle values make the waist boundary subdued, so pocket construction matters more than a sharp upper light focus.'],
  ['black-oversized-sweatshirt', 'Graphite over dusty orchid', [28, 18, 17, 12, 14],
    'Black above lighter muted mauve creates one neutral anchor and one controlled coloured field. The lower half carries the light focus, with utility pockets more visible than in black-on-black; the plain crew does not need another accent to establish character.'],
  ['olive-sweatshirt', 'Olive in the heather', [25, 16, 17, 12, 13],
    'Earthy olive above cooler mauve makes a subdued green-purple relationship with a moderate lighter-bottom step. Both pieces carry colour, so the palette is less centred than an olive-and-black pair even though neither is highly saturated.'],
  ['mocha-bisque-sweatshirt', 'Mocha beside heather', [24, 15, 17, 12, 13],
    'Warm medium mocha and cooler muted mauve provide a restrained temperature break, with the trousers somewhat lighter. Two dusty coloured fields share attention rather than presenting a single obvious accent; approximate undertones could make the separation muddier in real cloth.'],
  ['pink-clay-sweatshirt', 'Blush above dusty orchid', [28, 19, 17, 12, 14],
    'The owner-corrected light blush pink leads clearly above deeper, greyer mauve. Related rosy-purple undertones and a decisive pale-to-mid value ladder give the soft palette structure without reviving the rejected saturated-rose interpretation.'],
  ['burgundy-sweatshirt', 'Claret into heather', [27, 18, 17, 12, 14],
    'Deep wine burgundy and lighter dusty mauve form a related red-purple value ladder, not a verified matching dye family. Mauve pockets draw some attention below the dark berry torso; the repeated undertone keeps the two coloured fields more controlled than unrelated vivid accents.'],
  ['light-green-sweatshirt', 'Pistachio above heather', [26, 18, 17, 12, 13],
    'Pale yellow-green above deeper muted mauve establishes a clear upper light focus and gentle warm-green/cool-purple contrast. Both pieces remain coloured rather than neutral, so their two soft accents share more attention than pistachio with black.'],
  ['navy-blue-sweatshirt', 'Midnight above dusty orchid', [28, 19, 17, 12, 14],
    'Deep navy gives lighter mauve a quiet cool frame, with a decisive dark-to-mid value boundary. The trousers carry the light focus and purple accent while navy remains supporting blue, not falsely described as black or as a matching set.'],
  ['brown-sweatshirt', 'Tobacco beside heather', [24, 12, 17, 12, 13],
    'Warm tobacco-brown and cooler mauve occupy relatively similar middle depths. Their temperature distinction adds character, but two coloured fields and little value separation leave a weaker waist hierarchy than a pale blush or deep navy top.'],
  ['dark-brown-sweatshirt', 'Dark cocoa over heather', [26, 18, 17, 12, 13],
    'Deep espresso brown above lighter mauve has a readable warm-to-cool and dark-to-mid order. The brighter lower utility field shares focus with the restrained brown torso; true dye separation and finish are not established by the approximate swatches.'],
  ['raimon-jersey', 'Raimon / heather training ground', [21, 15, 18, 11, 11],
    'The bright yellow torso and strong blue sleeves already make two graphic colour blocks; mauve joggers add a third, quieter purple field rather than a character-accurate kit. Yellow still leads through brightness and saturation, but the additional hue and utility pockets divide attention below the collar and chest marks.'],
];

export const mauveJoggerEntries: OnboardedEntry[] = [{
  garment: {
    id: mauveJoggerId, name: 'Dusty mauve cargo joggers', category: 'bottom', model: 'cargo-jogger',
    color: '#8c7686', family: 'lilac', size: null,
    detail: 'Owner-confirmed same fit as the existing baggy cargo joggers; supplied images establish dusty mauve / muted purple-grey colour only · Baggy through the ankles · Elastic drawstring waist and gathered cuffs · Two stacked flap cargo pockets on one leg and one on the opposite leg, plus hip pockets · Smooth-looking cloth, not verified fibre · Colour, dye, weight, size, dimensions and personal fit unknown · Separate from open-hem pintuck joggers and cargo denim',
  },
  compositions: Object.fromEntries(judgments.map(([topId, title, points, palette]) => {
    const hoodie = topId.endsWith('-hoodie');
    const jersey = topId === 'raimon-jersey';
    const silhouette = jersey
      ? 'A free sports-jersey hem and broad gathered legs make a coherent relaxed athletic silhouette, not a replica uniform.'
      : `${hoodie ? 'Oversized dropped shoulders and a free ribbed hoodie hem' : ['grey-oversized-sweatshirt', 'black-oversized-sweatshirt'].includes(topId) ? 'Oversized dropped shoulders and a free ribbed crew hem' : 'The relaxed straight ribbed crew hem'} relate coherently to broad gathered legs; actual waist bulk and hem clearance are unknown.`;
    const detail = jersey
      ? 'The spread collar and chest graphics compete somewhat with the three cargo flaps; sports-knit appearance is not verified fibre.'
      : `${hoodie ? 'The hood, drawstrings, kangaroo pocket and ribbed edges' : 'The smooth-looking knit face and ribbed edges'} provide controlled structure beside the two-plus-one cargo layout, not an automatic bonus for more pockets.`;
    const note = `${palette} ${silhouette} ${detail} Approximate colour and retained photographic geometry do not establish fabric weight, drape, dimensions or personal fit.`;
    return [`${topId}--${mauveJoggerId}`, {
      recommendation: {
        title, reason: note, score: 0, status: 'held', mood: jersey ? 'statement' : 'everyday',
        principle: 'The exact owned top with same-fit dusty-mauve baggy cargo joggers',
        focalPoint: jersey ? 'The yellow-and-blue jersey above the subdued third colour'
          : 'The authored value relationship between the selected top and muted mauve utility legs',
      },
      assessment: {
        points, note, version: mauveJoggerEdition, reviewed: '2026-12-24', reviewer: 'Copilot / gpt-6.1-sol',
        evidence: 'Sixteen individually authored metadata-led 30/20/20/15/15 judgments. Three supplied commercial colour references were inspected; the owner explicitly says this owned item has the same fit as the existing cargo joggers, with only colour changed. The reviewed same-fit grey product establishes the retained baggy two-plus-one-pocket construction; reference models, shoes and tops are not new inventory. Approximate #8c7686 mauve is not calibrated dye. Five hoodies, ten crew sweatshirts and the assistant-styled standalone Raimon jersey, each untucked only. Existing named layered-cosplay bottom palettes stay restricted; no new tuck, generic shirt or shacket support. Original grey/black sweatshirt heavy-fleece attribution remains unverified. Reused photographic previews and colour-derived garment products are not actual-owned photographs. Model, pose, skin, shoes, effects, lighting and backdrop earn no points. No personal ratings, new dedicated editorials or pose-uniqueness checks.'
          + (jersey ? ' Standalone jersey without an inner layer; preserve its photographed yellow-blue panels and recolour only the bottom mask.' : ''),
      },
    }];
  })),
}];
