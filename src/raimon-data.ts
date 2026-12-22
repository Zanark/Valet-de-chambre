import type { Garment } from './wardrobe';
import type { OnboardedEntry } from './garment-onboarding';
import raimon from './raimon-style.json' with { type: 'json' };

export const isRaimonOutfit = (outfit: { topId: unknown }) => outfit.topId === raimon.garmentId;

const garment: Garment = {
  id: raimon.garmentId, name: 'Raimon yellow and blue football jersey',
  category: 'top', model: 'short-sleeve', family: 'yellow', color: '#f1da32',
  neckline: 'spread', size: null,
  detail: 'Owner-supplied Raimon jersey for Goenji Shuuya Cosplay · Yellow torso, blue raglan half sleeves and fold-down spread collar with open V neckline · Yellow sleeve bands · Two black front chest marks, blue 10 on the BACK · Fine sports-knit appearance, not confirmed fibre · Standalone, untucked styling selected by the assistant · Size, dimensions, weight and personal fit unknown · Listing necklace, jewellery, shorts, footwear and football are not owned inventory',
};

const judgments: Record<string, { points: number[]; note: string; title: string }> = {
  'blue-jeans': { points: [27, 17, 18, 13, 14], title: 'Raimon / washed-blue touchline',
    note: 'The yellow jersey leads above washed blue straight denim, while its blue sleeves repeat the lower hue at a deeper saturation. A light top with blue denim respects the existing lighter-top direction. Plain pockets let the collar and chest marks lead; a second large blue field softens the torso focus. Jersey length, denim drape and actual fit are unknown.' },
  'black-cargos': { points: [28, 19, 17, 13, 14], title: 'Raimon / black-denim striker',
    note: 'Yellow and blue remain the clear upper focal block over black straight cargo denim. Dark utility pockets add grounded surface structure without another hue. A free jersey hem with straight legs makes a credible sporty-casual outline rather than a replica football kit; exact jersey length and denim stiffness are unknown.' },
  'deep-charcoal-cargos': { points: [28, 18, 17, 13, 14], title: 'Raimon / charcoal sideline',
    note: 'Charcoal cargo denim gives the yellow-and-blue jersey a dark, lower-contrast anchor than black. The chest marks and blue collar stay primary, with denim and utility flaps providing secondary texture. Straight legs restrain the casual jersey outline, but close grey values and unknown hem length limit confidence about actual separation and fit.' },
  'olive-cargos': { points: [22, 15, 17, 12, 11], title: 'Raimon / olive away day',
    note: 'Muted olive cargo denim adds a third coloured field beneath saturated yellow and blue. Its earthier low saturation prevents equal competition, but yellow, blue and green divide attention more than the neutral options. Utility pockets and a free sports hem remain plausible casual styling; this is a held palette, not a character-accurate kit or a personal preference claim. Dyes and drape are unmeasured.' },
  'light-grey-jeans': { points: [28, 18, 18, 13, 14], title: 'Raimon / silver touchline',
    note: 'Light-grey plain straight denim supports the saturated yellow torso and blue sleeves without adding hue. The simple lower surface keeps the collar and chest graphics readable, and the standalone untucked hem avoids unnecessary sleeve bulk. The pale lower field shares some brightness with yellow, softening the waist boundary; actual jersey length and fit are unknown.' },
  'beige-cargo-joggers': { points: [26, 16, 18, 12, 13], title: 'Raimon / sand-pitch warm-up',
    note: 'Warm pale beige gathered joggers pick up yellow warmth while blue sleeves keep a cool edge. Baggy utility volume and the free jersey hem support a relaxed sports-cosplay direction. Similar light values below yellow dilute waist definition, and stacked cargo pockets compete slightly with the collar and chest marks. Exact fabric weight and lengths are unknown.' },
  'black-cargo-joggers': { points: [28, 19, 18, 12, 14], title: 'Raimon / Fire Tornado',
    note: 'Black baggy cargo joggers anchor the bright yellow torso and blue raglan sleeves without introducing another colour. The free standalone jersey and gathered ankle silhouette create a readable athletic-casual costume. Utility flaps are secondary to the collar and chest marks but busier than plain sports trousers. Pose, football, flames, shoes and lighting earn no points; true proportions, fabric and fit are unknown.' },
  'brown-cargo-joggers': { points: [24, 17, 18, 12, 12], title: 'Raimon / earth-pitch training',
    note: 'Deep brown joggers create a warm lower anchor beneath yellow while blue sleeves add a strong cool block. Baggy gathered legs and an untucked sports jersey are coherent, but brown introduces a less crisp third field than black and visible cargo flaps add competing detail. No football-kit authenticity or actual fit is inferred from this casual interpretation.' },
  'grey-cargo-joggers': { points: [27, 18, 18, 12, 14], title: 'Raimon / slate training ground',
    note: 'Cool grey baggy joggers quietly relate to the blue sleeves while yellow remains the dominant saturated area. Gathered ankles and a free sports hem support the relaxed training-ground direction. Mid-grey provides less graphic separation than black, and stacked pockets add detail below the chest marks. The actual grey tint, jersey length and volume balance remain approximate.' },
  'indigo-cargo-jeans': { points: [29, 19, 18, 13, 14], title: 'Raimon / midnight-blue striker',
    note: 'Dark indigo cargo denim repeats the jersey sleeves in a deeper blue value, concentrating brightness in the yellow torso. Wide straight open hems support a relaxed jersey, with denim weave and flap pockets as secondary detail. Contrast gold-brown stitching may add a small warm accent rather than an invented new garment; actual dye, jersey length and drape remain unknown.' },
};

export const raimonEntries: OnboardedEntry[] = [{
  garment,
  compositions: Object.fromEntries(raimon.bottomIds.map(bottomId => {
    const judgment = judgments[bottomId];
    if (!judgment) throw new Error(`Missing authored Raimon judgment: ${bottomId}`);
    return [`${garment.id}--${bottomId}`, {
      recommendation: { title: judgment.title, reason: judgment.note, score: 0,
        status: 'held', mood: 'statement', principle: 'Standalone untucked football jersey with existing owned bottoms',
        focalPoint: 'Yellow torso, blue raglan sleeves and collar; front chest marks' },
      assessment: { points: judgment.points, note: judgment.note,
        version: 'valet-fashion-v31-raimon', reviewed: '2026-12-22', reviewer: 'Copilot / gpt-6.1-sol',
        evidence: 'Ten individually authored owned-pairing judgments, 30/20/20/15/15 rubric. Bounded review of the five supplied retail jersey views and existing owned-bottom records. Standalone untucked styling is an assistant decision, not an owner restriction or replica match. Fibre, size, dyes, length and personal fit unknown. Reused Fire Tornado base retains baggy cargo-jogger construction; denim selections have a visible retained-geometry disclosure. Football, fire, model, footwear and photographic lighting earn no points. No personal rating or new exact-outfit editorial eligibility inferred.' },
    }];
  })),
}];
