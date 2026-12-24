import type { OnboardedEntry } from './garment-onboarding';

export const darkBrownHoodieId = 'dark-brown-oversized-hoodie';
export const darkBrownHoodieEdition = 'valet-fashion-v52-dark-brown-hoodie';

type Judgment = [bottomId: string, title: string, points: number[], note: string];
const judgments: Judgment[] = [
  ['black-cargo-joggers', 'Espresso after hours', [25, 14, 17, 12, 13],
    'Deep warm brown above black creates a restrained earthy-neutral relationship, not an automatic clash. The hoodie is only modestly lighter, so the hood and free ribbed hem must carry the upper focus rather than strong value contrast. Oversized dropped shoulders and baggy gathered legs share a coherent relaxed scale; smooth cloth, kangaroo pocket and the joggers’ two-plus-one cargo pockets provide controlled structural detail. Considered quiet streetwear, limited by close dark depths and unknown actual cloth finish, hoodie length and waist bulk. Beige joggers provide a clearer boundary using another supported owned piece.'],
  ['grey-cargo-joggers', 'Espresso and silver air', [26, 18, 17, 12, 13],
    'Deep warm brown above lighter cool grey gives a deliberate temperature contrast and a clear dark-to-light order. The brighter lower field and utility flaps draw some attention downward rather than making the hoodie the only focal area. Oversized shoulders and baggy gathered legs remain coherent, while smooth hoodie cloth, ribbed edges and asymmetrical cargo pockets supply restrained detail. Strong casual character without a competing vivid hue; the exact grey cast, hem clearance and fabric drape are approximate rather than measured.'],
  ['beige-cargo-joggers', 'Espresso on pale earth', [28, 19, 17, 12, 14],
    'Dark warm brown above pale beige makes an intentional earth-toned value ladder with the clearest waist boundary in this four-pair review. The darker torso anchors the outfit while the light trousers and cargo pockets share the visual focus. Oversized dropped shoulders and broad gathered legs express the same relaxed utility scale; smooth cloth, ribs and the kangaroo pocket do not compete with the two-plus-one cargo layout. Exceptional clarity within this small scoped edit, not a claim about luxury fabric or personal fit. A long hoodie could conceal upper-pocket structure, and real dye, thickness and drape remain unknown.'],
  ['brown-cargo-joggers', 'Two depths of cocoa', [23, 11, 17, 12, 12],
    'Dark brown hoodie and brown cargo joggers sit in close warm hues and depths, giving a deliberate tonal direction but a weak waist boundary and no decisive colour focus. Shared oversized-above-baggy volume keeps the silhouette coherent. Smooth hoodie cloth, ribbed edges, kangaroo pocket and cargo flaps supply structural interest, but different construction does not guarantee visible surface separation in dark light. Considered tonal utility with a real risk of merging into one mass; unknown dyes, hem length and drape limit confidence. The supported beige or grey joggers create a clearer value break without adding garments.'],
];

export const darkBrownHoodieEntries: OnboardedEntry[] = [{
  garment: {
    id: darkBrownHoodieId, name: 'Dark brown oversized hoodie',
    category: 'top', model: 'hoodie', neckline: 'hooded', color: '#49352b', family: 'brown', size: null,
    detail: 'Owner-confirmed dark brown · Same oversized fit and smooth pullover construction as the existing hoodies · Dropped shoulders · Hood with drawstrings · Kangaroo pocket · Ribbed cuffs and hem · Untucked standalone Hoodie Fever with the four scoped baggy cargo joggers only · Colour approximate; size, fibre, weight, dimensions and personal fit unknown',
  },
  compositions: Object.fromEntries(judgments.map(([bottomId, title, points, note]) => [
    `${darkBrownHoodieId}--${bottomId}`, {
      recommendation: {
        title, mood: 'everyday', score: 0, status: 'held',
        reason: `${note} Held at the existing hoodie edit’s rank 0; this is independent of the authored rubric total and does not invent a personal rating.`,
        principle: 'Warm dark-brown smooth oversized hoodie with the explicitly selected baggy utility base',
        focalPoint: bottomId === 'black-cargo-joggers' || bottomId === 'brown-cargo-joggers'
          ? 'The hood, ribbed hem and pocket construction within close dark values'
          : 'The deep-brown torso against the lighter utility legs',
      },
      assessment: {
        points, note, version: darkBrownHoodieEdition, reviewed: '2026-12-24',
        reviewer: 'Copilot',
        evidence: 'Metadata-led Copilot editorial review using the fashion-scoring 30/20/20/15/15 rubric. Owner explicitly confirms a newly owned dark-brown hoodie with the same fit as existing hoodies. Current source establishes smooth oversized pullover construction, hood/drawstrings, kangaroo pocket and ribbed cuffs/hem. The four allowed cargo joggers are baggy including the ankles, with gathered cuffs and two stacked flap cargo pockets on one leg plus one on the opposite leg, in addition to hip pockets. Approximate dark-brown swatch, unknown exact dye, size, fibre, thickness, dimensions and personal fit; the colour derivative is not an actual-owned garment photograph. Standalone untucked only; no denim, pleated joggers, green cosplay joggers, layers or tucked variant. Model, pose, footwear, backdrop and lighting earn no points. No personal ratings or new dedicated outfit editorials. Exact underlying model identifier is not exposed to this task; reviewer identity is recorded as Copilot rather than guessed.',
      },
    },
  ])),
}];
