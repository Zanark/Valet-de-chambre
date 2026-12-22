import type { OnboardedEntry } from './garment-onboarding';
import yuji from './yuji-style.json' with { type: 'json' };

const judgments: Record<string, { points: number[]; title: string; note: string }> = {
  'black-cargos': {
    points: [27, 18, 17, 12, 14], title: 'Yuji / red-neck black-denim guard',
    note: 'The dark navy pullover and black straight cargo jeans form a quiet close-value base for the bright red hood, wrap neck and narrow cuff accents. Three small gold buttons punctuate that upper focal area without requiring another colour below. Straight denim gives the free navy ribbed hem a cleaner vertical continuation than gathered ankles, although unknown hoodie length may produce a bulky waist boundary. Denim weave and utility flaps contrast the smooth-looking upper; the kangaroo pocket plus cargo pockets can compete. Real fibre, weight, dimensions, drape and personal fit are unknown.',
  },
  'black-cargo-joggers': {
    points: [27, 18, 18, 12, 14], title: 'Yuji / midnight crimson combat',
    note: 'Navy and black stay close in depth, letting the vivid red hood and high wrap neck lead; red cuffs repeat the accent rather than making the trousers another focal colour. Small gold neck and left-chest buttons give restrained warm punctuation. Baggy black cargo joggers and gathered ankles echo the pullover ribbed hem and cuffs, giving the untucked athletic silhouette coherence. Large thigh pockets and the kangaroo pouch add useful volume but may crowd the middle. Described construction supports this judgment, not actual fit; fibre, lengths and weight remain unknown.',
  },
  'indigo-cargo-jeans': {
    points: [26, 17, 17, 12, 14], title: 'Yuji / dark-indigo cursed current',
    note: 'Dark indigo cargo denim continues the navy upper in a cool tonal column, with the bright red actual hood, wrap neck and cuffs supplying the dominant warm accent and three gold buttons a small secondary highlight. Similar blue depths can merge across the free navy hem, so the denim weave and utility seams matter more than strong value contrast. Straight cargo-denim legs restrain the loose pullover volume, but their stiffness against the kangaroo-pocket top is unverified. Cargo flaps add character and also compete with the pouch. This dark indigo is not ordinary washed or light blue denim; real dyes, fibre, dimensions and personal fit remain unknown.',
  },
};

export const yujiEntries: OnboardedEntry[] = [{
  garment: {
    id: yuji.garmentId, name: 'Yuji Itadori navy and red pullover hoodie',
    category: 'top', model: 'hoodie', neckline: 'hooded', family: 'navy', color: '#20283f', size: null,
    detail: 'Owned unisex pullover hoodie · Dark navy smooth-looking body and full sleeves · Actual bright red hood and high wrap neck with TWO round gold buttons · Separate small round gold button on wearer left upper chest · Kangaroo pocket · Navy ribbed hem and red ribbed cuff accents · No zipper or drawstrings · Standalone, untucked, only owned black or dark indigo cargo bottoms · Fibre, size, weight, dimensions and personal fit unknown',
  },
  compositions: Object.fromEntries(yuji.bottomIds.map(bottomId => {
    const judgment = judgments[bottomId];
    if (!judgment) throw new Error(`Missing authored Yuji judgment: ${bottomId}`);
    return [`${yuji.garmentId}--${bottomId}`, {
      recommendation: { title: judgment.title, reason: judgment.note, score: 0, status: 'held',
        mood: 'statement', principle: 'Red hood and wrap neck over a quiet owned black or dark-indigo cargo base',
        focalPoint: 'Bright red hood, high neck and cuff accents with three small gold buttons' },
      assessment: { points: judgment.points, note: judgment.note, version: 'valet-fashion-v35-yuji-itadori',
        reviewed: '2026-12-23', reviewer: 'Copilot',
        evidence: 'Three independently authored five-component 30/20/20/15/15 clothing judgments. Bounded review of supplied retail front, rear and neck/cuff construction references, face-free garment crops, generated product and fictional male reusable photographic base, joined to exact existing owned-bottom records. Unisex garment; female references supply construction only. Size and fibre unknown. Only black cargo jeans, black cargo joggers and dark indigo cargo jeans are authorized; no ordinary blue, light blue or charcoal. Bottom-only masked recolouring preserves hoodie, buttons and all unmasked pixels; retained jogger geometry for denim is disclosed. Scars, cyan/blue black-ink aura, pose, face, model, footwear and background earn no points. No private rating or new exact-outfit editorial eligibility inferred.' },
    }];
  })),
}];
