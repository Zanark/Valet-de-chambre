import type { OnboardedEntry } from './garment-onboarding';
import style from './spider-man-stitched-style.json' with { type: 'json' };

const judgments: Record<string, { points: number[]; title: string; note: string }> = {
  'black-cargos': {
    points: [28, 19, 18, 13, 14], title: 'Spider-Man / midnight webline',
    note: 'Bright red permanently attached sleeves repeat the red front spider emblem against a dominant black torso and black straight cargo denim. This restrained two-colour hierarchy makes the upper graphic the focal point without another lower hue. Oversized free hem and straight legs give a coherent relaxed vertical outline; denim weave and utility flaps add structure under the smoother knit. Close black values can merge the waist, and cargo pockets introduce secondary detail. Actual top length, denim stiffness, dye match and personal fit are unknown.',
  },
  'deep-charcoal-cargos': {
    points: [28, 18, 18, 13, 14], title: 'Spider-Man / charcoal webline',
    note: 'Deep charcoal cargo denim introduces a slightly lighter neutral lower plane beneath the black oversized torso, while the permanently stitched red sleeves and red spider emblem remain the only saturated accents. The tonal waist break clarifies the free hem without adding a competing hue. Straight utility denim supports the broad half-sleeve silhouette and visible full-sleeve extensions. Denim and flap pockets give controlled texture, but lessen the uninterrupted graphic darkness of the black-denim pairing; actual charcoal value, hem length and drape remain unmeasured.',
  },
  'black-cargo-joggers': {
    points: [28, 19, 18, 12, 14], title: 'Spider-Man / shadow-signal stance',
    note: 'Black baggy cargo joggers anchor the black torso so bright red stitched full sleeves and the red chest spider carry the colour story. An oversized untucked crew and gathered-ankle relaxed legs make a readable athletic-cosplay silhouette without an invented inner layer. Stacked utility pockets add lower detail but compete somewhat with the front emblem, and close black surfaces can obscure the waist boundary. The reusable preview retains straight cargo-denim geometry rather than these joggers actual gathered cuffs; the assessment uses the owned jogger description, not that retained construction. Fabric weight, lengths, drape and personal fit are unknown.',
  },
};

const tuckedJudgments: typeof judgments = {
  'black-cargos': {
    points: [28, 19, 17, 13, 14], title: 'Spider-Man / midnight webline / tucked',
    note: 'Bright attached red sleeves and the chest spider remain the only saturated accents against black torso and black cargo denim. A tucked black hem emphasizes a continuous dark column and a clearer waist rather than the old free oversized hem. Straight denim supports the broad upper silhouette, but folding oversized knit into an unmeasured waistband can add bulk and alter the graphic-to-waist balance. Cargo flaps supply secondary structure, not another focal colour. Exact shirt length, rise, fabric weight, dye match and personal fit are unknown; this metadata-led hem assessment is not based on a tucked model photograph.',
  },
  'deep-charcoal-cargos': {
    points: [28, 18, 17, 13, 14], title: 'Spider-Man / charcoal webline / tucked',
    note: 'Deep charcoal denim introduces a restrained value step below black, while the attached red sleeves and spider stay primary. Tucking removes the loose black hem and makes that tonal waist division more explicit. Straight utility legs support the broad upper garment, but an oversized knit may bunch at the waistband; neither actual shirt length nor trouser rise is known. Denim weave and flaps add controlled structure without another hue, although they make the graphic column less uninterrupted than black denim. No tucked worn image or precise drape is claimed.',
  },
  'black-cargo-joggers': {
    points: [28, 18, 16, 12, 13], title: 'Spider-Man / shadow-signal / tucked',
    note: 'Black baggy cargo joggers keep attached red sleeves and chest spider as the sole chromatic focus. A tucked hem creates a shorter upper silhouette against gathered, roomy legs, a credible sporty contrast rather than the original continuous loose outline. The uncertain waistband and oversized knit can crowd the waist, and stacked cargo pockets compete with the chest detail; these are stronger reservations than for straight cargo denim. The selected joggers have gathered cuffs even though the existing untucked preview retains denim geometry. Fabric weight, lengths, waist construction and fit remain unknown; no tucked photograph is available.',
  },
};

export const spiderManStitchedEntries: OnboardedEntry[] = [{
  garment: {
    id: style.garmentId, name: 'Spider-Man black/red stitched-sleeve top',
    category: 'top', model: 'stitched-top', family: 'black', color: '#18191b', neckline: 'crew', size: null,
    detail: 'ONE owned standalone full-sleeve twofer top · Owner explicitly confirms bright RED full sleeves permanently stitched into black oversized half-sleeve silhouette · Red front spider emblem · Plain black back · Dropped shoulders, round crew neck, loose straight hem · Smooth fine-knit appearance, fibre unconfirmed · No separate selectable inner · Skater fashion dropdown option, untucked only with scoped black/charcoal cargo bottoms · Historical tucked records preserved, not offered as current choices · Size, weight, dimensions and personal fit unknown · Listing cap, accessories and striped model pants are not inventory',
  },
  compositions: Object.fromEntries(style.bottomIds.map(bottomId => {
    const judgment = judgments[bottomId];
    if (!judgment) throw new Error(`Missing authored stitched Spider-Man assessment: ${bottomId}`);
    return [`${style.garmentId}--${bottomId}`, {
      recommendation: { title: judgment.title, reason: judgment.note, score: 0, status: 'held',
        mood: 'statement', principle: 'One integrated black/red stitched-sleeve top, untucked over authorized owned cargo bottoms',
        focalPoint: 'Red spider emblem and permanently attached red sleeves against a black torso' },
      assessment: { points: judgment.points, note: judgment.note, version: 'valet-fashion-v36-spider-man-stitched',
        reviewed: '2026-12-23', reviewer: 'Copilot / gpt-6.1-sol',
        evidence: 'Three independently authored five-component 30/20/20/15/15 owned-pairing judgments. Bounded review of eight supplied retail references (first and last duplicate), face-free front/back crops, generated product and fictional-model base, joined to actual owned black cargo jeans, deep-charcoal cargo jeans and black cargo joggers. Owner confirms permanently attached red sleeves; one integrated garment, plain back, no separate inner. Untucked styling and theatrical action are assistant decisions, not claimed user choices. Bottom-only mask preserves the red sleeves and all unmasked pixels; retained straight denim geometry for joggers is disclosed. Fibre, dye calibration, weight, dimensions and personal fit unknown. Model, pose, footwear and lighting earn no points. No personal stars, new dedicated exact editorial or verified pose uniqueness inferred.' },
    }];
  }).concat(style.bottomIds.map(bottomId => {
    const judgment = tuckedJudgments[bottomId];
    return [`${style.garmentId}--${bottomId}--tucked`, {
      recommendation: { title: judgment.title, reason: judgment.note, score: 0, status: 'held',
        mood: 'statement', principle: 'One integrated black/red full-sleeve top, tucked into an authorized owned cargo bottom',
        focalPoint: 'Red spider emblem and attached red sleeves, with an explicit tucked waist' },
      assessment: { points: judgment.points, note: judgment.note, version: 'valet-fashion-v38-spider-man-stitched-tucked',
        reviewed: '2026-12-24', reviewer: 'Copilot / gpt-6.1-sol',
        evidence: 'Three independently authored five-component 30/20/20/15/15 metadata-led tucked assessments after explicit owner permission for both hems. Same single permanently attached-sleeve garment and original three scoped bottoms; no new layer, ownership, fabric or fit facts inferred. Existing untucked photograph is not tucked evidence and must not be relabelled; a separate tucked model base is unavailable. Original untucked scores and private keys remain unchanged. No personal stars, automatic curation promotion, new editorial production or pose check.' },
    }];
  }))),
}];
