import type { OnboardedEntry } from './garment-onboarding';
import style from './ben-10-alien-force-style.json' with { type: 'json' };

const judgments: Record<string, { points: number[]; title: string; note: string }> = {
  'indigo-cargo-jeans': {
    points: [25, 17, 17, 11, 14], title: 'Alien Force / indigo field signal',
    note: 'Green leads the closed jacket while deep indigo cargo denim supplies a second, quieter cool hue. The white wearer-left stripe and 10 patch establish the upper focal axis; the two white wearer-right forearm bands balance it asymmetrically rather than making the design symmetric. Black collar and zipper tape frame the green, but indigo does not repeat those black accents as directly as black denim. The straight stitched free hem over relaxed wide straight cargo legs gives a coherent utility outline, with actual lengths and clearance unknown. Smooth-knit appearance against denim adds useful surface separation; gold-brown contrast stitching, patch hip pockets and thigh flaps introduce additional lower detail that competes with the jacket markings. This is a considered green/indigo costume composition, not an ordinary dark-top/washed-blue recommendation or a score for the reused black-denim photograph.',
  },
  'black-cargos': {
    points: [28, 18, 17, 12, 14], title: 'Alien Force / black-denim signal',
    note: 'Black straight cargo denim repeats the black stand collar, zipper tape and round patch, allowing the green jacket to remain the single dominant hue. The white wearer-left vertical stripe and patch digits carry the focal line; two white bands on the opposite forearm provide a deliberate secondary rhythm. A closed straight stitched hem above straight cargo legs reads as a controlled utility silhouette without inventing a tucked inner. Denim weave and thigh utility pockets support the costume character, although lower flaps remain extra detail beneath the already graphic jacket and the dark waist can lose separation. Unknown jacket length, denim stiffness, dye values and personal fit limit the silhouette judgment. No points come from the model, Omnitrix, footwear, effects or photographic polish.',
  },
};

export const ben10AlienForceEntries: OnboardedEntry[] = [{
  garment: {
    id: style.garmentId, name: 'Ben 10: Alien Force green zip jacket',
    category: 'outerwear', model: 'jacket', family: 'green', color: '#318b46', size: null,
    detail: 'Explicitly owned NEW Ben 10: Alien Force jacket, distinct from Classic and Omniverse half sleeves · Green full sleeves, black stand collar and black zipper tape · White vertical stripe on WEARER LEFT (viewer right), with round black applique 10 patch in white digits · TWO white horizontal bands on WEARER RIGHT forearm · Green cuffs, plain green back, straight stitched hem · Visible smooth-knit appearance · Retail listing calls it premium heavy fleece; fibre, actual weight, size, dimensions and fit unknown · Closed standalone untucked only, no selectable inner · Only owned dark indigo cargo jeans or black cargo jeans · Omnitrix and model accessories are not inventory',
  },
  compositions: Object.fromEntries(style.bottomIds.map(bottomId => {
    const judgment = judgments[bottomId];
    if (!judgment) throw new Error(`Missing authored Ben 10: Alien Force judgment: ${bottomId}`);
    return [`${style.garmentId}--${bottomId}`, {
      recommendation: { title: judgment.title, reason: judgment.note, score: 0, status: 'held',
        mood: 'statement', principle: 'Closed asymmetric green-and-white jacket over the two explicitly allowed owned cargo jeans',
        focalPoint: 'White wearer-left stripe and black 10 patch, balanced by two white wearer-right forearm bands' },
      assessment: { points: judgment.points, note: judgment.note, version: 'valet-fashion-v37-ben-10-alien-force',
        reviewed: '2026-12-23', reviewer: 'Copilot (runtime model identifier not exposed)',
        evidence: 'Two independently authored metadata-led owned-pairing judgments, rubric 30/20/20/15/15. Source: explicit owner task construction description, canonical src/wardrobe.ts black-cargos record and onboarded indigo-cargo-jeans record at baseline8b59eed. No garment, generated product or model photograph was inspected by this worker. Compared the black accent repetition against the quieter green/indigo hue relationship, and straight black denim against the described wide indigo cargo cut and contrast seams. Closed standalone untucked only, no visible selectable inner. Listing-attributed premium heavy fleece is not verified fibre or weight; size, dimensions, drape and personal fit unknown. The item-specific owner authorization is one unchanged shared photograph retaining black-denim geometry and colour for dark-indigo selection, visibly disclosed; it neither merges keys nor changes generic exact-rating>=3 production eligibility. Model, Omnitrix, accessories, pose and lighting earn no points. No personal stars, actual-wear evidence, image review or pose uniqueness inferred.' },
    }];
  })),
}];
