import { getGarment, historicalGarments, isCosplayOutfit, outfitCombinations, outfitImage, outfitKey, outfitMode, outfitTuck, outfitUsesReference, shortSleeveColors, validOutfit, type Outfit, type ShortSleeveColor } from './wardrobe';
import { currentReviewRows, oliveMandarinColourReview, reviewBottomNotes, reviewBottomOrder, scoreEdition, scoreReviewAdditions, scoreRubric } from './fashion-score-data';
import { onboardedEntries } from './onboarded-garments.generated';
import { blackSwordsmanReviewEdition } from './black-swordsman-graphic-tee-assessments';
import { microsoftHackathonEdition } from './microsoft-hackathon-graphic-tee';
import { faaaaaahGraphicTeeEdition } from './faaaaaah-graphic-tee-data';
import { chillOutGraphicTeeEdition } from './graphic-tees-chill-out';
import { unrealEngineReviewEdition } from './unreal-engine-graphic-tee-assessments';
import { blackAcidWashAssessments, blackAcidWashReviewEdition } from './black-acid-wash-assessments';
import { heatherGreyScoreVersion } from './heather-grey-waffle';
import cargoDenim from './cargo-denim-style.json' with { type: 'json' };
import { isRaimonOutfit } from './raimon-data';
import naruto from './naruto-style.json' with { type: 'json' };
import kakashi from './kakashi-style.json' with { type: 'json' };
import yuji from './yuji-style.json' with { type: 'json' };
import spiderManStitched from './spider-man-stitched-style.json' with { type: 'json' };
import { konohaLeafId } from './konoha-leaf-data';
import ben10AlienForce from './ben-10-alien-force-style.json' with { type: 'json' };
import oliveCheckStyle from './olive-check-style.json' with { type: 'json' };
import { deepBlackJeansId } from './deep-black-straight-jeans-data';
import generated from './fashion-scores.generated.json' with { type: 'json' };
import { fashionAutomationReassessments, fashionAutomationRubric, fashionEvidence, fashionEvidenceRevision } from './fashion-evidence';

export { scoreEdition, scoreRubric };

export type AutomatedReview = {
  rubric: string; revision: string; model: string; reviewed: string; sourceSha: string; runId: string;
  points: number[]; rationale: string[]; strength: string; limitation: string;
};
const automated: Readonly<Record<string, AutomatedReview>> = generated.reviews;
const baseline: Readonly<Record<string, string>> = generated.baseline;
const referenceOnlyGraphicReviews: ReadonlySet<string> = new Set([
  blackSwordsmanReviewEdition, microsoftHackathonEdition, faaaaaahGraphicTeeEdition, chillOutGraphicTeeEdition, unrealEngineReviewEdition,
]);
const escape = (value: string): string => value.replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);
const bandFor = (total: number) => total >= 90 ? 'Exceptional in this edit' : total >= 80 ? 'Strong pairing'
  : total >= 70 ? 'Considered pairing' : total >= 60 ? 'Conditional pairing' : 'Needs refinement';

export function fashionReview(outfit: Outfit) { return reviewOutfit(outfit, true, true)!; }

function reviewOutfit(outfit: Outfit, useAutomated: boolean, required: boolean) {
  if (!validOutfit(outfit)) throw new Error('Fashion review requires a valid wardrobe composition.');
  const key = outfitKey(outfit);
  const generatedReview = useAutomated ? automated[key] : undefined;
  const revision = useAutomated && (generatedReview || baseline[key]) ? fashionEvidenceRevision(fashionEvidence(outfit)) : undefined;
  const generatedCurrent = generatedReview && generatedReview.rubric === fashionAutomationRubric && generatedReview.revision === revision;
  if (generatedCurrent) {
    const reference = outfitUsesReference(outfit) || historicalGarments.some(item => item.id === outfit.topId);
    const total = generatedReview.points.reduce((sum, points) => sum + points, 0);
    return {
      edition: generatedReview.rubric, reviewed: generatedReview.reviewed, reviewer: `GitHub Copilot / ${generatedReview.model}`,
      evidence: `Metadata-led Actions review at source ${generatedReview.sourceSha}, run ${generatedReview.runId}. No photographs or private data inspected.`,
      points: generatedReview.points, note: `${generatedReview.strength} ${generatedReview.limitation}`,
      rationale: generatedReview.rationale, total, reference, image: outfitImage(outfit), band: bandFor(total),
      basis: reference ? 'Provisional / illustrated reference' : 'Owned pairing / AI editorial',
      scope: 'Scores the exact described garments and styling only. Colours are approximate; actual fit, fabric, weight and drape are not established.',
    };
  }
  const awaitingUpdate = useAutomated && (!!generatedReview || (baseline[key] !== undefined && baseline[key] !== revision)
    || Object.hasOwn(fashionAutomationReassessments, outfit.topId));
  const mode = outfitMode(outfit);
  const outer = outfit.shortSleeveColor ?? 'charcoal';
  const family = getGarment(outfit.topId).family;
  const reviewFamily = ['maroon-henley', 'green-henley', 'white-henley'].includes(outfit.topId) ? outfit.topId : family;
  const rowKey = mode === 'hoodie' ? `hoodie:${outfit.topId}:untucked` : mode === 'short'
    ? outfitUsesReference(outfit) ? `reference-short:${outer}` : `owned-short:${family}:${outfitTuck(outfit)}`
    : mode === 'long' ? `long:${reviewFamily}:${outfit.tuck === 'untucked' ? 'untucked' : 'tucked'}`
    : `layered:${reviewFamily}:${outer}`;
  const row = currentReviewRows[rowKey];
  const onboarded = onboardedEntries.find(entry => entry.compositions[key])
    ?? onboardedEntries.find(entry => entry.garment.id === outfit.bottomId || entry.garment.id === outfit.outerId || entry.garment.id === outfit.topId || `owned-${entry.garment.id}` === outfit.shortSleeveColor);
  const correctedReviews: Record<string, { points: number[]; note: string }> = oliveMandarinColourReview.reviews;
  const corrected = outfit.topId === oliveMandarinColourReview.garmentId && ![deepBlackJeansId, 'deep-black-carpenter-jeans'].includes(outfit.bottomId) ? correctedReviews[outfit.bottomId] : undefined;
  const manualSweatpants = getGarment(outfit.bottomId).model === 'sweatpants';
  const authored = blackAcidWashAssessments.get(key)
    ?? (corrected ? { ...oliveMandarinColourReview.edition, ...corrected } : onboarded?.compositions[key]?.assessment);
  if ((onboarded || manualSweatpants || outfit.outerId !== undefined
    || mode === 'hoodie' || mode === 'mandarin' || mode === 'colored-shirts') && !authored) {
    if (required) throw new Error('The onboarded garment needs an exact authored assessment.');
    return null;
  }
  const bottomIndex = reviewBottomOrder.findIndex(id => id === outfit.bottomId);
  const bottomId = reviewBottomOrder[bottomIndex];
  const points = authored?.points ?? row?.[0][bottomIndex];
  if (!points || points.length !== scoreRubric.length || !(authored?.note ?? row?.[1]) || (!authored && !bottomId)
    || points.some((value, i) => !Number.isInteger(value) || value < 0 || value > scoreRubric[i].maximum)) {
    if (required) throw new Error('Fashion review is missing or outside its reviewed rubric. A new Copilot assessment is required.');
    return null;
  }
  const note = authored?.note ?? `${row[1]} ${reviewBottomNotes[bottomId]}${row[2]?.[bottomId] ? ` ${row[2][bottomId]}` : ''}`;
  const total = points.reduce((sum, value) => sum + value, 0);
  const withdrawn = historicalGarments.some(g => g.id === outfit.topId);
  const reference = outfitUsesReference(outfit);
  const edition = authored ?? scoreReviewAdditions.find(addition => addition.rows.some(key => key === rowKey)) ?? scoreEdition;
  const recentGraphicReview = authored !== undefined && referenceOnlyGraphicReviews.has(authored.version);
  const acidWash = authored?.version === blackAcidWashReviewEdition;
  const heatherGreyReviewed = authored?.version === heatherGreyScoreVersion;
  const currentTeeReview = recentGraphicReview || acidWash || heatherGreyReviewed;
  const cutCorrection = !currentTeeReview
    && outfit.bottomId !== deepBlackJeansId && !['pleated-jogger', 'carpenter-jeans'].includes(getGarment(outfit.bottomId).model) && !outfit.outerId && ['charcoal-tee', 'white-tee', 'sand-tee', 'lilac-tee', 'red-tee', 'light-blue-long-sleeve'].includes(outfit.topId)
    ? ` Owner correction, 22 December 2026: this smooth full-sleeve crew has an oversized cut. The existing component points and reasoning are the pre-correction snapshot, not recalibrated scores.${mode === 'layered' ? ' Oversized inner bulk and clearance beneath the half-sleeve outer need reassessment; the outer still conceals most inner fabric.' : outfitTuck(outfit) === 'untucked' ? ' The loose straight hem and its actual length need reassessment against the selected trousers.' : ' Tucked oversized fabric can add waist bulk; actual tuck clearance needs reassessment.'} Exact dimensions and personal fit remain unknown; older regular-fit wording is not the current garment fact.`
    : '';
  const denimCorrection = !currentTeeReview && cargoDenim.ownerCorrectedIds.includes(outfit.bottomId)
    && authored?.version !== 'valet-fashion-v39-olive-check'
    && authored?.version !== 'valet-fashion-v27-cargo-denim-correction'
    && authored?.version !== 'valet-fashion-v30-cosplay'
    && authored?.version !== 'valet-fashion-v31-raimon'
    && authored?.version !== 'valet-fashion-v32-naruto'
    && authored?.version !== 'valet-fashion-v33-kakashi'
    && authored?.version !== 'valet-fashion-v35-yuji-itadori'
    && authored?.version !== 'valet-fashion-v34-spider-man'
    && authored?.version !== 'valet-fashion-v36-spider-man-stitched'
    && authored?.version !== 'valet-fashion-v38-spider-man-stitched-tucked'
    && authored?.version !== 'valet-fashion-v37-ben-10-alien-force'
    && authored?.version !== 'valet-fashion-v37-konoha-leaf'
    && authored?.version !== 'mandarin-brown-private-v1'
    && authored?.version !== 'valet-fashion-2026-12-24-olive-mandarin-untucked'
    && authored?.version !== 'valet-fashion-v50-greener-olive-mandarin'
    && authored?.version !== 'valet-fashion-v51-olive-full-button-reference'
    && authored?.version !== 'valet-fashion-mandarin-black-v2-button-through'
    && authored?.version !== 'valet-fashion-dark-maroon-mandarin-v1'
    && authored?.version !== 'valet-fashion-baby-pink-basketweave-v1'
    && authored?.version !== 'valet-fashion-v48-mint-mandarin-popover'
    && authored?.version !== 'light-brown-ivory-slub-v1'
    && authored?.version !== 'navy-grouped-stripe-mandarin-v1'
    && authored?.version !== 'valet-fashion-blue-ivory-check-v1'
    && authored?.version !== 'valet-fashion-v49-olive-cut-sweatshirt-colours'
    ? ' Owner correction, 22 December 2026: these bottoms are cargo jeans, not non-denim cargo trousers. Their existing component points and reasoning are the pre-correction snapshot, not recalibrated denim assessments. Older fabric wording is not the current garment fact; denim texture and drape require reassessment. Colour, utility-pocket identity and private ratings are retained; fibre, weight and personal fit remain unknown.'
    : '';
  return {
    edition: edition.version, reviewed: edition.reviewed, reviewer: edition.reviewer, evidence: edition.evidence,
    total, points, note, reference, image: outfitImage(outfit),
    band: bandFor(total),
    basis: withdrawn ? 'Historical reference / ownership withdrawn' : reference ? 'Provisional / pictured reference'
      : cutCorrection ? 'Owned pairing / cut reassessment pending'
      : denimCorrection ? 'Owned pairing / denim reassessment pending'
      : currentTeeReview || manualSweatpants ? `Owned ${mode === 'layered' ? 'layering' : 'pairing'} / authored assessment`
      : outfit.outerId ? 'Owned layering / authored assessment' : 'Owned pairing / AI editorial',
    ...(awaitingUpdate ? { updatePending: true } : {}),
    scope: (manualSweatpants
      ? 'Scores the exact two owned garment references and selected hem. No construction-matched worn image or fit is inferred.'
      : recentGraphicReview
      ? 'Scores the exact owned graphic tee, bottom and optional tucked crew inner from the available garment references. The graphic tee stays untucked; this score is neither a worn preview nor a fit claim.'
      : acidWash
      ? `Scores the pictured acid-wash finish, dropped sleeves and crew collar with the selected owned bottoms${outfit.outerId
        ? ' and open shacket over the tucked tee' : mode === 'layered'
          ? ' and the tucked full-sleeve inner under the untucked acid-wash tee' : ` and ${outfitTuck(outfit)} hem`}. Not personal fit, fibre, footwear, pose, lighting or a personal rating.`
      : outfit.topId === oliveCheckStyle.garment.id || outfit.outerId === oliveCheckStyle.garment.id
      ? `${oliveCheckStyle.limits} Scores this ${outfit.outerId ? 'exact plain crew inner beneath the open checked outer' : `closed full-button shirt with its ${outfitTuck(outfit)} hem`} and owner-authorized black cargo denim, not model, footwear, pose, skin, lighting or photographic polish. Component points are metadata-led authored judgments; no personal stars are inferred.`
      : outfit.topId === konohaLeafId
      ? 'Scores the owned oversized Konoha Leaf full-sleeve crew tee with cream/off-white curved front, beige/taupe panels and back, forest-green sleeves, collar and cuffs, dark contrast seams and embroidered chest emblem, with the exact selected bottom and optional compatible open shacket. Both standalone hems; shacket inner tucked and outer open. No ordinary half-over-full or closed costume layers. Size, fibre, weight, dimensions and personal fit unknown. Retained photographic cut, texture, seams and pockets remain approximate; top panels and emblem are not recoloured. Not footwear, model, pose, skin, lighting or a worn-fit photograph.'
      : outfit.topId === ben10AlienForce.garmentId
      ? 'Scores the metadata-described owned closed green Ben 10: Alien Force jacket with white wearer-left stripe and 10 patch, two white wearer-right forearm bands, black collar and zipper tape, and the actual selected dark indigo or black cargo jeans. Standalone untucked straight hem; no selectable inner or extra outer. One unchanged shared photograph retains pictured black-denim geometry and colour for the dark-indigo selection; actual product boards and separate personal ratings/export identities remain. Listing-attributed fleece is not verified fibre, weight or drape. No photographs inspected for this assessment. Not personal fit, model, Omnitrix, accessories, pose, footwear or lighting.'
      : outfit.topId === spiderManStitched.garmentId
      ? `Scores ONE owned integrated black/red stitched-sleeve crew top with permanently attached red full sleeves and selected owned black or charcoal cargo bottoms, ${outfitTuck(outfit)}. No separate inner, outer, cap or accessories are inferred. ${outfitTuck(outfit) === 'tucked' ? 'This tucked assessment is metadata-led; its model photograph is unavailable and no photographed tuck or hem geometry is claimed.' : 'Red sleeves remain unchanged in the bottom-only masked reusable photograph. Straight denim geometry is retained for joggers and visibly disclosed;'} product boards show the actual selected garment. Not personal fit, exact fabric, footwear, pose, lighting or the model.`
      : outfit.topId === yuji.garmentId
      ? 'Scores the described owned standalone untucked navy Yuji pullover with its actual red hood, high wrap neck, two gold neck buttons, separate gold left-chest button, red cuffs and selected black or dark indigo cargo bottoms. No additional layers, ordinary blue denim or charcoal are authorized. Bottom-only recolouring retains photographed jogger geometry for denim; the selected product references show actual construction. Not personal fit, exact fibre, scars, face, fist energy, pose, footwear, lighting or model.'
      : outfit.topId === kakashi.garmentId
      ? 'Scores the described owned closed sage/navy hooded Kakashi jacket and selected black cargos with a free hem. No visible inner or separate armoured vest is inferred; chest pouch graphics are printed. One unchanged shared photograph retains jogger construction even for cargo jeans; selected product references show the actual chosen garment. Not personal fit, exact fabric, footwear, mask, Sharingan, scar, pose, electricity, lighting or the model.'
      : outfit.topId === naruto.garmentId
      ? 'Scores the described owned closed orange-and-black Naruto jacket and selected black cargos with a free hem. No visible inner is inferred. One unchanged shared photograph retains jogger construction even for cargo jeans; selected product references show the actual chosen garment. Not personal fit, exact fabric, footwear, smoke, the hand sign or the model.'
      : withdrawn
      ? 'The earlier inferred olive reference was withdrawn. Separately confirmed olive garments have different identities. This metadata-led assessment describes the historical reference, not an owned outfit or current recommendation. Any short-sleeve outer has its own ownership status; no real fit is established.'
      : reference
      ? outer === 'light-olive'
        ? 'Scores the product-reference muted khaki-olive outer with crossed V stitching over white sleeves and the selected trousers. Olive ownership, calibrated cloth colour and actual fit are not confirmed; historical darker olive identities are unchanged.'
        : `Scores the illustrated ${outer} short sleeve${mode === 'layered' ? ' over the selected long sleeve' : ''}, not a confirmed owned garment identity. The separately owned charcoal half sleeve does not convert this historical reference selection into inventory or establish its actual construction.`
      : `Scores the described owned ${isRaimonOutfit(outfit) ? 'standalone yellow-and-blue Raimon jersey and selected owned bottoms, without an inner layer' : isCosplayOutfit(outfit) ? 'named cosplay half-sleeve outer over its allowed full-sleeve inner and cargo bottoms' : outfit.outerId ? `smooth crew inner tucked beneath the ${outfit.outerId === 'navy-corduroy-shacket' ? 'open untucked corduroy shacket' : 'selected open untucked outer'} and trousers` : mode === 'hoodie' ? 'smooth oversized pullover hoodie and heavy-duty baggy cargo joggers, wide through the ankles with gathered cuffs, two stacked flap cargo pockets on one leg and one cargo pocket on the opposite leg (three total), plus ordinary hip pockets, without layers, denim or straight cargos' : mode === 'layered' ? 'inner, half-sleeve outer and trousers' : 'top and trousers'}${mode === 'short' ? ` with the half sleeve ${outfitTuck(outfit)}` : outfitTuck(outfit) === 'untucked' ? ' with a free untucked hem' : ''}, not personal fit, exact fabric, footwear, set lighting or the model.`) + (getGarment(outfit.bottomId).model === 'pleated-jogger'
        ? ' These are owner-confirmed joggers: drawstring waist, relaxed straight / wide open hems and front vertical pintuck / crease detailing, not tailored pleats, cargo pockets or gathered cuffs. Grey has no supplied photograph; its colour is approximate. No fibre, size or actual fit inferred.' : '') + cutCorrection + denimCorrection
      + (awaitingUpdate ? ' This earlier score has not been reassessed against the current garment evidence and rubric.' : ''),
  };
}

export function fashionReviewIfAvailable(outfit: Outfit, useAutomated = true) {
  return reviewOutfit(outfit, useAutomated, false);
}

type ScorePreview = { recipeKey?: string; sleeves?: 'straight' | 'rolled'; boardOnly?: boolean; rationale?: boolean; suggestion?: string };
const scoreTarget = (outfit: Outfit | null, preview?: ScorePreview) =>
  ' type="button" aria-haspopup="dialog"'
  + (outfit ? ` data-fashion-score="${escape(outfitKey(outfit))}"` : '')
  + (preview?.recipeKey ? ` data-fashion-recipe="${escape(preview.recipeKey)}"` : '')
  + (preview?.sleeves ? ` data-fashion-sleeves="${preview.sleeves}"` : '')
  + (preview?.boardOnly ? ' data-fashion-board' : '')
  + (preview?.rationale ? ' data-fashion-rationale' : '')
  + (preview?.suggestion ? ` data-fashion-suggestion="${escape(preview.suggestion)}"` : '');

export function scoreDetailsButton(outfit: Outfit | null, preview?: ScorePreview): string {
  return `<button class="secondary-button fashion-score-action"${scoreTarget(outfit, preview)}>Fashion score</button>`;
}

export function scoreBadge(outfit: Outfit, interactive = false, preview?: ScorePreview): string {
  const review = fashionReviewIfAvailable(outfit);
  const tag = interactive ? 'button' : 'span';
  const basis = review ? 'updatePending' in review ? 'Earlier assessment / update pending' : review.basis : 'Editorial assessment pending';
  const value = review ? `${review.total}<small>/100</small>` : 'Pending';
  const summary = review ? ` ${review.total} out of 100.` : '.';
  const trigger = interactive ? `${scoreTarget(outfit, preview)} aria-label="Fashion score${summary} ${escape(basis)}. Read the details"` : '';
  return `<${tag} class="fashion-score"${review ? ` data-score="${review.total}" data-score-basis="${review.reference ? 'reference' : 'owned'}"` : ''}${trigger}><span>Fashion score</span><strong>${value}</strong><em>${escape(basis)}</em></${tag}>`;
}

let outfitsByScoreKey: Map<string, Outfit> | undefined;
export function outfitForScoreKey(key: string): Outfit | undefined {
  if (!outfitsByScoreKey) {
    outfitsByScoreKey = new Map();
    for (const look of outfitCombinations(true)) {
      const id = outfitKey(look);
      if (!outfitsByScoreKey.has(id)) outfitsByScoreKey.set(id, look);
    }
  }
  return outfitsByScoreKey.get(key);
}

export function scoreBreakdown(identity: string | Outfit): string {
  let outfit = typeof identity === 'string' ? outfitForScoreKey(identity) : identity;
  if (!outfit && typeof identity === 'string') {
    const pictures = outfitCombinations().filter(look => outfitImage(look) === identity);
    if (new Set(pictures.map(look => JSON.stringify(fashionReviewIfAvailable(look)))).size > 1) {
      throw new Error('This illustration has distinct owned and reference reviews. Choose an exact outfit identity.');
    }
    outfit = pictures[0];
  }
  if (!outfit) throw new Error('No reviewed fashion score exists for this illustration.');
  const review = fashionReviewIfAvailable(outfit);
  if (!review) return '<p class="score-basis">Editorial assessment pending.</p><p>No fashion score has been published for this exact outfit. Your personal rating is separate.</p>';
  const withdrawn = historicalGarments.some(g => g.id === outfit.topId);
  const paletteName = (color: ShortSleeveColor): string => shortSleeveColors.find(candidate => candidate.id === color)!.name;
  const base = review.reference && !withdrawn && outfitMode(outfit) === 'layered'
    ? fashionReviewIfAvailable({ topId: outfit.topId, bottomId: outfit.bottomId }) : null;
  const reasons = review.rationale?.map((reason, index) => `<li><strong>${scoreRubric[index].name}:</strong> ${escape(reason)}</li>`).join('');
  return `<p class="score-total">${review.total}<small>/100</small><span>${review.band}</span></p><p class="score-basis">${review.basis}</p><p>${review.scope}</p><dl class="score-components">${scoreRubric.map((part, i) => `<div><dt>${part.name}</dt><dd>${review.points[i]}<span>/${part.maximum}</span></dd></div>`).join('')}</dl><h3>The reasoning</h3><p>${escape(review.note)}</p>${reasons ? `<details><summary>Why each component scored this way</summary><ul>${reasons}</ul></details>` : ''}${review.reference && !withdrawn ? `<p>The ${paletteName(outfit.shortSleeveColor ?? 'charcoal')} short-sleeve colour belongs to the pictured study, not confirmed inventory.${base ? ` The owned inner/trouser base separately scores ${base.total}/100.` : ''}</p>` : ''}<p class="score-method">AI-authored editorial judgment, not a fit prediction or measured percentage. No runtime AI requests.</p><details class="score-provenance"><summary>Assessment method and review limits</summary><p class="score-method">${escape(review.reviewer)} applied rubric ${escape(review.edition)} on ${escape(review.reviewed)}. ${escape(review.evidence)} Points are a subjective current editorial judgment, not a measured percentage of attractiveness or scientific colour accuracy. Model appearance, lighting and backdrop earn no points. No AI request occurs when you open or change a look. Historical records remain readable; eligibility follows current ownership and the authored recommendation edit.</p></details>`;
}
