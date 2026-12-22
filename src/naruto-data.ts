import type { OnboardedEntry } from './garment-onboarding';
import naruto from './naruto-style.json' with { type: 'json' };

const judgments: Record<string, { points: number[]; title: string; note: string }> = {
  'black-cargos': {
    points: [28, 18, 17, 13, 14], title: 'Naruto / black-denim shadow seal',
    note: 'Vivid orange torso panels lead within black shoulders, sleeves and the broad zipper band, repeated by black straight cargo denim. The controlled two-colour hierarchy makes the jacket identifiable without orange trousers. Denim weave and thigh flaps support its utility character but add detail below the sleeve emblem and welt pockets. A closed ribbed hem against straight legs is coherent; actual jacket length, denim stiffness and fit are unknown.',
  },
  'black-cargo-joggers': {
    points: [28, 18, 18, 12, 14], title: 'Naruto / shadow-clone stance',
    note: 'Orange torso panels are isolated by black full sleeves, black centre zipper and black baggy cargo joggers. Gathered ankles echo the jacket cuffs and ribbed waistband, giving the free closed-jacket hem a coherent relaxed utility outline. The sleeve patch and welt pockets remain the upper details; stacked lower cargo flaps are busier than plain trousers and close black surfaces may merge. The hand seal, model, smoke, shoes and lighting earn no points. Real volume, length and fit are unknown.',
  },
};

export const narutoEntries: OnboardedEntry[] = [{
  garment: {
    id: naruto.garmentId, name: 'Naruto orange and black zip jacket',
    category: 'outerwear', model: 'jacket', family: 'orange', color: '#f47720', size: null,
    detail: 'Owner-supplied zip-front jacket · Black shoulder yoke, full sleeves, low ribbed bomber collar, cuffs and waistband · Orange lower torso panels around a broad black centre zipper band · Two angled black welt pockets · Grey spiral sleeve emblem on brown tabs; large red spiral on BACK, not chest · Smooth fine-knit appearance, fibre unconfirmed · Latest owner edit: black cargos only, one unchanged preview photograph · Styled zipped closed, free hem, no visible inner · Size, weight, dimensions and personal fit unknown',
  },
  compositions: Object.fromEntries(naruto.bottomIds.map(bottomId => {
    const judgment = judgments[bottomId];
    if (!judgment) throw new Error(`Missing authored Naruto judgment: ${bottomId}`);
    return [`${naruto.garmentId}--${bottomId}`, {
      recommendation: { title: judgment.title, reason: judgment.note, score: 0, status: 'held',
        mood: 'statement', principle: 'Closed orange-and-black jacket over explicitly allowed owned black cargos',
        focalPoint: 'Orange torso panels inside black sleeves and zipper band; sleeve spiral emblem' },
      assessment: { points: judgment.points, note: judgment.note, version: 'valet-fashion-v32-naruto',
        reviewed: '2026-12-23', reviewer: 'Copilot / gpt-6.1-sol',
        evidence: 'Two independently authored owned-pairing judgments using the 30/20/20/15/15 rubric. Bounded review of supplied jacket retail views, face-free construction crops and existing owned-bottom records. Latest owner direction narrows this costume to selectable black cargos with one unchanged, unrecoloured photograph. Zipped-closed styling and default black joggers are assistant decisions. Unknown fibre, size, dye calibration, weight and personal fit. The shared photograph retains jogger geometry for denim; the mismatch is visibly disclosed. Pose, hand sign, smoke, footwear and lighting earn no points. No personal stars or new exact-outfit editorial eligibility inferred.' },
    }];
  })),
}];
