import type { OnboardedEntry } from './garment-onboarding';
import kakashi from './kakashi-style.json' with { type: 'json' };

const judgments: Record<string, { points: number[]; title: string; note: string }> = {
  'black-cargos': {
    points: [27, 18, 17, 12, 14], title: 'Kakashi / black-denim lightning line',
    note: 'Muted sage-green torso sits above black straight cargo denim, framed by deep navy sleeves and hood. The dark lower half keeps the green printed torso and small red sleeve spirals legible; close navy and black values create a quiet base rather than a perfect colour match. Straight denim gives the free ribbed jacket hem a clear vertical continuation, while denim weave and thigh flaps add utility character. The printed chest pouches already supply detail, so extra lower pockets can compete; actual jacket length, denim stiffness and personal fit are unknown.',
  },
  'black-cargo-joggers': {
    points: [27, 18, 18, 12, 14], title: 'Kakashi / shadow-current stance',
    note: 'Sage-green torso leads over black baggy cargo joggers, with deep navy sleeves and hood containing the small red spiral accents. Gathered ankles echo the jacket rib cuffs and waistband, making the closed free hem and relaxed utility volume coherent. Stacked cargo flaps reinforce the graphic pouch theme but can make an already detailed jacket busier; close black/navy surfaces may merge. Mask, red eye, scar, pose, electricity, model, footwear and lighting earn no points. Real fabric weight, lengths, drape and personal fit remain unknown.',
  },
};

export const kakashiEntries: OnboardedEntry[] = [{
  garment: {
    id: kakashi.garmentId, name: 'Kakashi sage and navy hooded zip jacket',
    category: 'outerwear', model: 'jacket', family: 'olive', color: '#607565', size: null,
    detail: 'Owner-supplied hooded zip-front jacket · Sage/olive-green torso, navy full sleeves and navy hood with drawcords · Black rib cuffs and waistband · Flat printed black vest/pouch and shoulder-button graphics, not actual armoured pouches · Two actual diagonal black zip hip pockets · Red spiral upper-sleeve graphics and large red spiral on BACK, not chest · Smooth fine-knit appearance, fibre unconfirmed · Owner correction: black cargos only, one unchanged preview photograph · Styled closed, hood down, free hem, no visible inner · Size, weight, dimensions and personal fit unknown',
  },
  compositions: Object.fromEntries(kakashi.bottomIds.map(bottomId => {
    const judgment = judgments[bottomId];
    if (!judgment) throw new Error(`Missing authored Kakashi judgment: ${bottomId}`);
    return [`${kakashi.garmentId}--${bottomId}`, {
      recommendation: { title: judgment.title, reason: judgment.note, score: 0, status: 'held',
        mood: 'statement', principle: 'Closed sage/navy hooded jacket over owner-approved existing black cargos',
        focalPoint: 'Muted green printed torso framed by navy sleeves and hood, with small red sleeve spirals' },
      assessment: { points: judgment.points, note: judgment.note, version: 'valet-fashion-v33-kakashi',
        reviewed: '2026-12-23', reviewer: 'Copilot / gpt-6.1-sol',
        evidence: 'Two independently authored owned-pairing judgments using the 30/20/20/15/15 rubric. Bounded review of supplied front/back/hood retail construction, corrected face-free garment crops, generated product and existing owned-bottom records. Owner explicitly confirms the hood and later requests the Naruto-style unchanged photograph across black cargo items. Closed zip, hood-down styling and default black joggers are assistant decisions. Unknown fibre, size, dye calibration, weight and personal fit. The shared photograph retains jogger geometry for denim; the mismatch is visibly disclosed. Requested mask, Sharingan, scar, electricity, pose, model, shoes and lighting earn no points. No personal stars or new exact-outfit editorial eligibility inferred.' },
    }];
  })),
}];
