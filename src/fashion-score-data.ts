import type { ShortSleeveColor } from './wardrobe';
import oliveMandarinColourReview from './olive-mandarin-colour.json' with { type: 'json' };

export { oliveMandarinColourReview };

export const scoreEdition = {
  version: 'valet-fashion-v9-context-and-colour',
  reviewed: '2026-12-19',
  reviewer: 'Copilot / gpt-6.1-sol',
  evidence: 'Metadata-led reassessment of every current supported composition and hem, including held and historical reference identities and all five owned trouser colours. No new image inspection or personal skin/fit assessment. The casual edit now explicitly reserves cocoa brown with washed blue after the owner correction; research does not establish a universal incompatibility. Each numeric tuple is authored, not generated from RGB distance, an old score, a skin label or a hidden penalty. Equal scores can remain after reconsideration. Missing artwork remains missing.',
  source: 'Current reviews are currentReviewRows below; the preceding v8 tables remain historical audit data, not active results. Sources and contextual synthesis: src/colour-guide.ts and docs/COLOUR-GUIDE.md. Permanent Style capsule/tailoring/formality articles, Healthline undertone guidance and the explicitly limited MR PORTER indexed extract inform the explanation, not numerical truth. Existing illustration identities, recommendation ranks, eligibility and private ratings are unchanged.',
} as const;

export const scoreReviewAdditions = [{
  version: 'valet-fashion-v10-sand-half-sleeve',
  reviewed: '2026-12-20',
  reviewer: 'Copilot / gpt-6.1-sol',
  evidence: 'Metadata-led new-item review using the six supplied views of one warm peach-beige oversized waffle half sleeve and existing owned garment descriptions. Colour is approximate; size, fibre, dimensions and physical fit are unknown. No new product/output image inspection or personal ratings are claimed. Existing v9 tuples retain their original review date and values.',
  rows: [
    'owned-short:sand:untucked', 'owned-short:sand:tucked',
    'layered:charcoal:warm-sand', 'layered:white:warm-sand',
    'layered:sand:warm-sand', 'layered:lilac:warm-sand',
    'layered:red:warm-sand', 'layered:brown:warm-sand',
    'layered:grey:warm-sand',
  ],
}, {
  version: 'valet-fashion-v12-dusky-blue-correction',
  supersedes: 'valet-fashion-v11-smooth-navy-half-sleeve',
  reviewed: '2026-12-21',
  reviewer: 'Copilot / gpt-6.1-sol',
  evidence: 'Explicit colour-correction review after the owner specified dusky blue rather than the bright blue seen in the retained-base review sheet. Muted slate-blue replaces the earlier deep-navy approximation; both standalone hems and seven owned inner colours are reconsidered with all five bottoms. The 45 affected component assessments and notes supersede v11, retained in source history ac89dd2; the other 562 exact reviews, recommendation ranks and personal ratings are unchanged. Uniform smooth fabric and an ordinary round crew collar remain confirmed. Product recolouring and masked photographic previews are approximations, not calibrated dye, exact fit or new dedicated editorials. Size, fibre, dimensions and real drape remain unknown.',
  rows: [
    'owned-short:navy:untucked', 'owned-short:navy:tucked',
    'layered:charcoal:navy-blue', 'layered:white:navy-blue',
    'layered:sand:navy-blue', 'layered:lilac:navy-blue',
    'layered:red:navy-blue', 'layered:brown:navy-blue',
    'layered:grey:navy-blue',
  ],
}, {
  version: 'valet-fashion-v13-smooth-black-henley',
  reviewed: '2026-12-21',
  reviewer: 'Copilot / gpt-6.1-sol',
  evidence: 'Metadata-led assessment of the newly owned smooth black long-sleeve four-button Henley from five supplied commercial product views and the owner statement that it has no waffle texture. Both standalone hems and legal charcoal, warm-sand and dusky-blue owned layers are independently considered with all five bottoms: 25 exact compositions, with retained default/explicit charcoal private-key aliases. No new historical unowned outer studies, personal ratings, fit assumptions or dedicated editorials are introduced. All 607 earlier exact-key reviews retain their points, notes and editions. Approximate black dye, unknown size, fibre, dimensions and drape; photographic Henley templates retain existing waffle construction rather than proving this garment is waffle.',
  rows: ['long:black:tucked', 'long:black:untucked', 'layered:black:charcoal',
    'layered:black:warm-sand', 'layered:black:navy-blue'],
}, {
  version: 'valet-fashion-v14-smooth-colour-henleys',
  reviewed: '2026-12-21',
  reviewer: 'Copilot / model identity unavailable in this delegated session',
  evidence: 'Metadata-led assessment from owner-confirmed maroon #672c40, green #2e4234 and white #eeeae6 smooth four-button long-sleeve Henleys of the same construction. No photographs inspected for this review. Size, fibre, fit, dimensions and drape are unknown; no waffle is inferred. Seventy-five exact compositions are individually authored across both standalone hems, charcoal/warm-sand/dusky-blue owned outers and five bottoms. Default/explicit charcoal aliases share their exact composition review. All 607 prior reviews and 30 black-Henley private keys retain their original assessments and editions. No personal ratings, historical unowned outer studies or new editorials are introduced.',
  rows: [
    'long:maroon-henley:tucked', 'long:maroon-henley:untucked', 'layered:maroon-henley:charcoal', 'layered:maroon-henley:warm-sand', 'layered:maroon-henley:navy-blue',
    'long:green-henley:tucked', 'long:green-henley:untucked', 'layered:green-henley:charcoal', 'layered:green-henley:warm-sand', 'layered:green-henley:navy-blue',
    'long:white-henley:tucked', 'long:white-henley:untucked', 'layered:white-henley:charcoal', 'layered:white-henley:warm-sand', 'layered:white-henley:navy-blue',
  ],
}] as const;

export const scoreRubric = [
  { name: 'Colour relationship', maximum: 30 },
  { name: 'Value & focal hierarchy', maximum: 20 },
  { name: 'Silhouette & layering', maximum: 20 },
  { name: 'Texture & detail', maximum: 15 },
  { name: 'Style & character', maximum: 15 },
] as const;

export type Rating = readonly [number, number, number, number, number];
type Entry = readonly [Rating, string];
type Pair = { black: Entry; denim: Entry };
type Eight<T> = readonly [T, T, T, T, T, T, T, T];
type HistoricalColor = Exclude<ShortSleeveColor, 'light-olive' | 'cloud-white' | 'warm-sand' | 'navy-blue'>;

// Retained v8 assessments; active v9 assessments are currentReviewRows below.
export const whiteLilacDenimReview: Entry = [[27, 16, 18, 14, 13],
  'White waffle makes the outer a light focal field rather than the dark-over-denim combination the owner dislikes. Lilac long sleeves introduce a restrained accent, with washed blue continuing the cool palette. The pale fields have limited value separation; the fine waffle surface and sleeve layering supply structure without a loud print. An oversized outer and wide-leg jeans read as relaxed skater styling, but actual layer bulk, sleeve length and fit are unknown. This is an authored assessment, not an inferred personal rating; the set, pose and model earn no points.'];

export const ownedWhiteHalfSleeveReviews: Record<'tucked' | 'untucked', Pair> = {
  untucked: {
    black: [[28, 19, 17, 14, 12], 'White waffle against black cargos gives clear light-dark separation. A free oversized hem and utility pockets support relaxed proportions, while fine grid texture and a tonal crossed collar detail keep the white field from looking flat. Exact fabric, drape and fit remain unknown; footwear, pose and scenery are not scored.'],
    denim: [[27, 17, 17, 14, 12], 'A white waffle outer field stays lighter than washed denim, matching the requested light-over-blue gallery direction without asserting a private rating. The free oversized hem and wide legs form a relaxed casual silhouette; fine grid texture adds surface interest. Pale values make the boundary softer than white over black. Actual fabric and fit are unknown.'],
  },
  tucked: {
    black: [[28, 19, 16, 14, 12], 'The visible black cargo waistband sharpens the white waffle boundary. Tucking articulates the waist but gathers oversized cloth and can add bulk, so the silhouette is not automatically better than the free hem. Fine waffle and crossed collar stitching remain restrained upper details. Actual fabric weight, comfort and fit cannot be judged from generated art.'],
    denim: [[27, 18, 16, 14, 12], 'White waffle and washed denim remain a light, restrained casual palette. A fully visible denim waistband makes the tucked boundary clearer, while bloused oversized fabric and wide legs maintain the relaxed shape. Tucking adds potential bulk, not a guaranteed improvement; neutral-light colour and actual fit remain unknown. No scenery, model or pose points.'],
  },
};

export const lightOliveLayeredReviews: Pair = {
  black: [[28, 18, 19, 11, 14], 'Muted brown-khaki olive forms an earthy middle value between white sleeves and black cargos. White makes the half-over-full construction readable, while the darker utility pockets ground it without adding another hue. The tonal crossed V stitching is a small construction detail, not another neckline opening or loud graphic. The oversized outer and relaxed trousers support this skater silhouette; exact cloth, hem length and fit remain unknown. The owner has now confirmed the olive half sleeve as inventory; the historical component points are retained.'],
  denim: [[27, 17, 19, 12, 13], 'Muted brown-khaki olive and cooler washed blue give a restrained warm-cool palette, with white sleeves clarifying the two-top construction. The corrected deeper outer separates more clearly from faded denim than the rejected pale study. Tonal crossed V stitching and denim texture add small-scale interest without competing graphics. Relaxed volumes suit this direction. Olive half-sleeve ownership is now confirmed separately; actual garment length, neutral-light cloth colour and drape remain unknown.'],
};

export const ownedOliveHalfSleeveReviews: Record<'tucked' | 'untucked', Pair> = {
  untucked: {
    black: [[27, 16, 17, 13, 13], 'Muted brown-khaki olive forms an earthy focal field over black utility trousers. Fine waffle texture and the small crossed collar gusset add restrained surface interest. The free oversized hem and straight legs give an easy utility silhouette; the fairly dark waist boundary is less graphic than white over black. This assesses the selected owned garments, not the room lighting, model or actual fit.'],
    denim: [[28, 17, 17, 13, 13], 'Brown-khaki olive and cooler washed blue provide a quiet warm-cool contrast, while the finer waffle surface differs from the denim wash. A free hem and wide legs form a relaxed casual proportion rather than a tailored waist. Real shirt length and bulk remain unknown; the photographed room and pose are not fashion-score bonuses.'],
  },
  tucked: {
    black: [[27, 17, 16, 13, 13], 'Olive over black retains the restrained utility palette. Tucking exposes the cargo waistband and separates the dark fields more clearly, but gathers the oversized cloth at the waist and interrupts the loose tee line. Fine waffle and crossed neckline stitching remain the upper detail. Waist articulation is a tradeoff, not an automatic improvement; actual fabric bulk and comfort are unknown.'],
    denim: [[28, 18, 16, 13, 13], 'Earthy khaki olive and faded blue have a clear muted temperature relationship. The exposed denim waistband articulates the waist, while bloused oversized fabric and wide legs preserve a relaxed silhouette. Compared with the free hem this gains boundary clarity but risks bulk; the illustration cannot resolve that actual-fit question. No points come from the studio, lighting or model.'],
  },
};

export const ownedHalfSleeveReviews: Pair = {
  denim: [[26, 16, 17, 13, 12], 'Charcoal-grey leads above lighter, cooler washed denim: restrained colour with a readable dark-to-light order. The free untucked hem, described oversized short sleeve and wide leg form a relaxed single-top composition; fine waffle/grid texture and the V seam give the upper half interest without a second accent. This is less graphic than white over black and less warm/cool or texturally assertive than the brown Henley with denim. Size, fabric weight and actual drape are unknown. The current product-conditioned room image remains an approximation, not verified fabric or seam reconstruction.'],
  black: [[24, 11, 17, 13, 12], 'Charcoal-grey and black form a deliberate dark tonal composition, with the described fine waffle/grid and V collar seam separating the upper surface from utility pockets. A free untucked hem, oversized half sleeves and straight cargos support a relaxed casual direction without a layering bonus. Close values still obscure the hem boundary and give less immediate focal hierarchy than the denim alternative; texture cannot be assumed to rescue every dark outfit. Size, fabric weight and actual drape are unknown. The current product-conditioned room image remains an approximation, not verified fabric or seam reconstruction.'],
};

export const ownedHalfSleeveTuckedReviews: Pair = {
  denim: [[26, 17, 17, 13, 12], 'Neutral charcoal-grey over lighter, cooler washed denim keeps one quiet upper focal field. The visible waistband and tucked blousing clarify where the oversized tee ends and the wide legs begin; the short sleeves still keep the silhouette relaxed rather than tailored. Fine grid and a small V seam provide restrained upper detail without competing with the denim wash. This is a more articulated waist treatment than the free hem, not an automatic reward for tucking: it interrupts the long loose tee line and depends on real fabric bulk and comfort, which are unknown. The new generated picture illustrates the requested tuck, not actual fit or verified fabric.'],
  black: [[24, 13, 17, 13, 12], 'Charcoal-grey and black retain a close dark tonal relationship. Here the visible cargo waistband and modest tucked blousing provide a construction break that the hanging dark hem lacks; fine grid and the V seam concentrate quiet detail above the cargo pockets. Oversized sleeves and straight legs remain coherent casual volumes. The dark waist boundary is still subtler than charcoal with blue denim, and tucking adds bulk that cannot be assessed from an illustration. The new generated picture demonstrates a fully tucked styling option, not actual fit, fabric weight or a guarantee that the owned tee behaves this way.'],
};

export const outerOrder = ['charcoal', 'white', 'sand', 'lilac', 'red', 'brown', 'olive', 'grey'] as const;

export const longReviews: Record<HistoricalColor, Pair> = {
  charcoal: {
    black: [[20, 7, 16, 7, 6], 'The restrained dark silhouette is coherent, but smooth charcoal and black lack enough value or surface separation for this character-led edit.'],
    denim: [[23, 12, 16, 8, 8], 'Washed blue separates somewhat from the charcoal top; the familiar muted pairing still lacks the focal colour or texture preferred in this edit.'],
  },
  white: {
    black: [[28, 19, 17, 10, 12], 'White against black gives a precise graphic focal area and clear casual proportions. Cargo detail carries the otherwise simple surfaces; originality is modest.'],
    denim: [[27, 17, 17, 10, 12], 'The white upper half reads cleanly against washed blue and relaxed denim. It is intentionally straightforward rather than a texture-rich statement.'],
  },
  sand: {
    black: [[27, 18, 17, 10, 13], 'Warm sand leads against a quiet dark cargo base. The temperature and value hierarchy are clear, while the smooth top supplies limited surface detail.'],
    denim: [[29, 17, 17, 11, 13], 'Muted warm sand and cool washed blue give a particularly balanced casual palette. Similar relaxed volumes need real-life hem and fit checks, not assumed precision.'],
  },
  lilac: {
    black: [[27, 18, 16, 9, 12], 'Black frames the pale lilac as one deliberate accent. The contrast is clear, though the smooth pale top offers less material character than the textured options.'],
    denim: [[23, 10, 16, 8, 9], 'Lilac and faded blue form a valid soft palette, but weak value hierarchy leaves this quieter than the stronger-character direction requested here.'],
  },
  red: {
    black: [[28, 18, 17, 11, 14], 'Brick red supplies one confident focal area above restrained black utility detail. The saturated top dominates; this is a statement rather than a quiet neutral look.'],
    denim: [[27, 16, 17, 10, 13], 'Warm brick red has clear character against cooler washed denim. The trouser wash must remain visually quiet so that two large colour fields do not compete.'],
  },
  brown: {
    black: [[25, 12, 16, 13, 12], 'Waffle texture and the Henley neckline give close dark brown and black a real point of interest. Low value contrast still makes this less immediate than brown with denim.'],
    denim: [[29, 18, 17, 14, 14], 'Warm cocoa waffle, an articulated neckline and lighter cool denim create both palette and surface hierarchy. Actual fabric weight and fit remain unknown.'],
  },
  olive: {
    black: [[27, 16, 17, 13, 13], 'Muted olive, fine ribs and cargo pockets share a coherent utility language. Dark-on-dark separation is quieter than the graphic white or silver options.'],
    denim: [[27, 16, 17, 12, 12], 'Darker muted olive has breathing room against lighter washed denim. Fine ribs add interest, but this remains a restrained everyday look rather than a strong accent.'],
  },
  grey: {
    black: [[27, 18, 17, 13, 12], 'Pale silver ribs are sharply defined by black cargo trousers. Surface detail prevents flat minimalism; the palette remains deliberately low in colour character.'],
    denim: [[23, 10, 16, 9, 8], 'Ribs add a little surface interest to pale grey and washed blue, but their soft value relationship lacks a decisive focal area in this edit.'],
  },
};

export const untuckedReviews: Record<Exclude<HistoricalColor, 'olive'>, Pair> = {
  charcoal: {
    black: [[20, 7, 15, 7, 7], 'An untucked smooth charcoal hem keeps the outfit relaxed, but runs into similarly dark cargos with little focal separation. The free hem is coherent casual styling, not a cure for the flat dark fields.'],
    denim: [[23, 12, 16, 8, 9], 'Cool washed denim separates the hanging charcoal top and supports an easy single-top silhouette. The free hem suits casual wear, while subdued colour and smooth fabric still offer limited character.'],
  },
  white: {
    black: [[28, 19, 17, 10, 12], 'The free white hem remains clearly legible over black cargos, preserving graphic hierarchy without a visible waistband. Its relaxed length should stop before overwhelming the cargo detail; exact personal proportions are unknown.'],
    denim: [[27, 17, 16, 10, 12], 'White leads above washed blue, with the untucked hem making this an easy casual pairing. A loose upper hem and wide-leg denim distribute volume across both halves, so real garment length matters more than a generated pose.'],
  },
  sand: {
    black: [[27, 18, 17, 10, 13], 'Warm sand remains the single focal field against dark cargos. A free upper-hip hem gives relaxed continuity, but excessive actual length could conceal the useful trouser structure rather than improve it.'],
    denim: [[29, 17, 16, 11, 13], 'Muted warm sand and cool blue remain a balanced palette with a softer untucked boundary. Relaxed shirt and wide denim need a controlled real hem length; the illustration does not establish those measurements.'],
  },
  lilac: {
    black: [[27, 18, 16, 9, 12], 'Black frames a pale lilac top even when the hem hangs outside the waistband. The clear accent is the strength; smooth fabric and an unstructured hem supply less tactile character than the Henley option.'],
    denim: [[23, 10, 15, 8, 9], 'Lilac and faded denim keep a gentle cool palette, but a free pale hem does not add the missing focal depth. Relaxed volume on both halves makes this conditional in the stronger-character edit, not an inherently wrong colour combination.'],
  },
  red: {
    black: [[28, 18, 17, 11, 14], 'Brick red remains the confident focal area above black utility trousers. An untucked upper-hip hem supports the easy casual direction; keeping cargo details below it visible avoids a needlessly heavy middle.'],
    denim: [[27, 16, 16, 10, 13], 'Warm brick red gives the relaxed untucked silhouette character while washed blue stays quieter. The hanging top and wide denim add volume together, making actual hem length a reservation rather than an assumed fit benefit.'],
  },
  brown: {
    black: [[25, 12, 17, 13, 13], 'The free waffle hem and short Henley placket make brown over black a coherent rugged casual variant. Texture supplies the distinction between close dark values; it cannot provide the clearer colour separation of the denim pairing.'],
    denim: [[29, 18, 17, 14, 14], 'Warm cocoa waffle, the buttoned Henley neckline and lighter cool denim give a convincing casual composition with the hem worn out. This classic garment pairing still needs actual length and fabric-weight checks with wide-leg jeans.'],
  },
  grey: {
    black: [[27, 18, 17, 13, 12], 'Fine silver ribs and a free hem stand clearly above dark cargo structure. Surface and value contrast carry the outfit; restrained colour means the hem itself should stay simple rather than becoming an oversized feature.'],
    denim: [[23, 10, 15, 9, 8], 'Silver-grey ribs bring surface detail to pale washed denim, but the untucked boundary stays soft in value. Loose volume and a quiet palette leave this less defined than the same ribbed top over black cargos.'],
  },
};

export const shortReviews: Record<HistoricalColor, Pair> = {
  charcoal: {
    black: [[20, 7, 17, 8, 7], 'A plain dark reference tee and black cargos make a restrained utility silhouette, but have little colour or value distinction. No textured inner is present.'],
    denim: [[24, 13, 17, 10, 10], 'Washed denim breaks up the dark reference tee and gives an easy relaxed silhouette. It is serviceable rather than distinctive in this contrast-first edit.'],
  },
  white: {
    black: [[28, 19, 18, 11, 12], 'The white short-sleeve reference creates clear graphic contrast with black cargos. Simplicity is intentional, but material richness is not established.'],
    denim: [[27, 17, 18, 11, 12], 'White and washed blue support an easy warm-weather-looking reference silhouette. This does not establish actual garment ownership or thermal comfort.'],
  },
  sand: {
    black: [[27, 18, 18, 10, 13], 'A warm sand reference tee gives the black cargo base a single focal field. The smooth reference surface has less detail than a known textured long sleeve.'],
    denim: [[28, 17, 18, 11, 13], 'Muted sand and cool denim balance temperature without competing saturation. The relaxed reference cut is plausible, not evidence of personal fit.'],
  },
  lilac: {
    black: [[27, 18, 17, 10, 12], 'Pale lilac stands clearly above black utility trousers. The colour carries most of the character because the reference tee has no confirmed texture.'],
    denim: [[23, 10, 17, 9, 9], 'The pale lilac reference and faded denim form a gentle palette, but the weak focal hierarchy is softer than the requested edit.'],
  },
  red: {
    black: [[28, 18, 18, 11, 14], 'Brick-red reference tee and black cargos give one strong accent and a coherent relaxed shape. It remains a reference, not a confirmed owned statement outfit.'],
    denim: [[27, 16, 18, 11, 13], 'A strong warm reference tee gains casual support from cooler muted denim. The red must lead rather than compete with an overly prominent wash.'],
  },
  brown: {
    black: [[24, 10, 17, 9, 9], 'Plain brown and black reference surfaces are close in depth. Cargo detail helps, but this short sleeve cannot borrow the owned Henley waffle texture.'],
    denim: [[28, 17, 18, 11, 13], 'Warm brown and cool lighter denim create an intentional reference palette. Its plain tee is less texture-led than the actual brown long-sleeve pairing.'],
  },
  olive: {
    black: [[27, 15, 18, 11, 13], 'Muted olive and black cargo detail share a clear utility direction. The plain reference tee has less surface separation than the known ribbed long sleeve.'],
    denim: [[27, 16, 18, 11, 12], 'Darker olive is balanced by lighter cool denim in a relaxed reference silhouette. The quiet palette has limited statement character.'],
  },
  grey: {
    black: [[27, 18, 18, 11, 12], 'A pale grey reference tee creates clear value separation above black cargos. It is graphic but less tactile than the owned silver ribbed top.'],
    denim: [[23, 10, 17, 9, 9], 'Pale grey and faded blue keep this reference understated, but neither a strong value break nor confirmed tee texture supplies a focal point.'],
  },
};

// Each row follows outerOrder. Points are Copilot-authored judgments, not hue-distance output.
export const layeredReviews: Record<HistoricalColor, { black: Eight<Rating>; denim: Eight<Rating>; notes: Eight<string> }> = {
  charcoal: {
    black: [[20,7,17,8,7],[28,19,18,11,14],[27,18,18,11,13],[25,17,17,10,12],[26,15,18,10,13],[23,9,17,9,9],[24,11,18,10,11],[27,18,18,11,13]],
    denim: [[23,12,17,9,9],[27,18,18,12,13],[28,17,18,12,13],[23,12,17,10,10],[25,14,18,11,12],[25,14,17,10,11],[25,14,18,11,11],[25,16,18,11,12]],
    notes: [
      'Charcoal torso and matching dark sleeves keep the palette restrained, but obscure the layered construction and supply little focal contrast.',
      'A light white torso with dark charcoal sleeves gives the layered construction a crisp graphic outline; the large white block dominates.',
      'Warm sand over charcoal makes the darker sleeves a quiet frame; the simple colour hierarchy matters more than concealed inner detail.',
      'Lilac over charcoal frames a pale torso with dark sleeves; its softer hue needs the trousers to remain supporting rather than another accent.',
      'Brick red over charcoal creates a confident torso accent and dark sleeve frame; stronger saturation makes the balance less quiet.',
      'Brown over charcoal keeps warm dark neutrals together, but close values conceal much of the reason for adding the layer.',
      'Olive over charcoal supports a muted utility direction, though two dark upper fields provide only modest sleeve separation.',
      'Pale grey over charcoal clarifies torso and sleeves without competing hues; this reference outer has no confirmed rib texture.',
    ],
  },
  white: {
    black: [[28,19,19,11,14],[25,14,17,10,10],[28,18,19,11,14],[25,16,18,10,12],[28,18,19,11,14],[28,18,18,11,13],[28,18,19,11,14],[25,14,18,10,11]],
    denim: [[27,18,19,12,14],[25,13,17,11,10],[28,17,19,12,13],[23,11,18,10,10],[27,17,19,12,13],[28,17,18,12,13],[27,17,19,12,13],[24,12,18,10,10]],
    notes: [
      'Charcoal torso and white sleeves make the preferred double-tee construction immediately readable; its graphic contrast is stronger than subtle texture.',
      'White over white is clean, but matching sleeves and torso largely erase the visual purpose of the extra layer.',
      'Warm sand gains a clean sleeve frame from white; low saturation keeps the layered blocks deliberate rather than noisy.',
      'Lilac and white form soft upper blocks with readable sleeves; the restrained values offer less definition than a dark outer.',
      'Brick red becomes one clear torso accent between white sleeves; the bold colour remains dominant rather than an all-over pattern.',
      'Warm brown and white sleeves give the torso a clear boundary; the reference outer is plain, not an assumed waffle garment.',
      'Olive torso and white sleeves combine an earth-colour focus with readable casual layering; cargo detail must not overwhelm the upper structure.',
      'Pale grey and white are restrained, but the small difference between sleeve and torso values weakens the layering statement.',
    ],
  },
  sand: {
    black: [[28,18,19,11,14],[27,17,18,11,12],[25,12,17,10,10],[20,12,17,9,9],[24,14,18,10,11],[27,15,18,11,12],[28,16,19,11,13],[26,16,18,11,12]],
    denim: [[28,17,19,12,13],[27,16,18,12,12],[26,13,17,11,11],[20,10,17,9,8],[23,13,18,10,10],[28,16,18,12,13],[28,16,19,12,13],[26,15,18,12,11]],
    notes: [
      'Dark charcoal torso lets warm sand sleeves supply a controlled lighter accent; the outer conceals most of the inner surface.',
      'White over sand makes a restrained light/warm layer, but the pale upper blocks offer less depth than a dark outer.',
      'Sand over sand is warm and consistent, but matching sleeve and torso colours make the extra layer difficult to read.',
      'Lilac torso and sand sleeves mix two soft coloured fields without a decisive lead; the muted palette risks looking unresolved rather than intentional.',
      'Brick red and sand share warmth, but the red torso and golden sleeves can compete instead of producing one quiet accent.',
      'Brown torso with lighter sand sleeves creates a coherent earth-tone hierarchy; this depends on value difference rather than an exact tonal dye match.',
      'Muted olive and sand make a readable earth/utility layer; both colours stay restrained while the cuffs distinguish the construction.',
      'Pale grey cools warm sand sleeves, but neither upper block has the decisive value depth of charcoal or brown.',
    ],
  },
  lilac: {
    black: [[26,18,19,11,13],[25,16,18,10,12],[20,12,17,9,9],[24,12,17,10,10],[18,10,17,9,8],[21,13,17,10,10],[22,14,18,10,11],[25,15,18,11,12]],
    denim: [[24,15,19,11,11],[23,11,18,10,10],[20,10,17,9,8],[23,10,17,10,9],[18,9,17,9,7],[21,11,17,10,9],[21,11,18,10,9],[23,10,18,10,9]],
    notes: [
      'Charcoal torso turns pale lilac sleeves into one controlled colour accent; restrained trousers are important to preserve that focus.',
      'White and lilac sleeves are soft but readable; the upper palette has less value depth than the darker-outer version.',
      'Sand and lilac form two subdued coloured blocks with no strong hierarchy; compatibility alone does not give this edit a clear character.',
      'Lilac over lilac keeps a coherent pastel field, but erases sleeve separation and adds little visible benefit from layering.',
      'Brick red torso and lilac sleeves both ask for colour attention; the abrupt warm/pastel split is less resolved than one neutral upper layer.',
      'Brown and lilac can be deliberate, but this muted warm/pastel combination is harder to unify without more confirmed material detail.',
      'Olive torso and lilac sleeves provide colour interest, but the earth/pastel split is less immediately coherent than olive with white or sand.',
      'Pale grey with lilac sleeves is a quiet cool layer; close light values make its focal hierarchy deliberately soft.',
    ],
  },
  red: {
    black: [[28,18,19,11,14],[27,18,19,11,13],[23,14,18,10,10],[18,11,17,9,8],[24,12,17,10,10],[24,13,18,11,11],[22,13,18,10,10],[27,17,19,11,13]],
    denim: [[26,16,19,12,13],[26,16,19,12,12],[22,12,18,10,9],[18,9,17,9,7],[23,11,17,11,9],[23,12,18,11,10],[21,11,18,10,9],[25,15,19,11,12]],
    notes: [
      'Charcoal torso contains the brick-red accent in the sleeves, making the preferred construction clear without colouring every upper surface.',
      'White torso gives red sleeves a clear graphic role; the sleeve accent is stronger and less quiet than a white-sleeve neutral look.',
      'Sand torso and red sleeves keep warmth together, but two warm upper fields compete more than a neutral outer would.',
      'Lilac torso and red sleeves create two distinct colour claims without a quiet upper anchor; the palette feels less resolved in this edit.',
      'Red over red makes a confident colour field, but hides the layered boundary and leaves little tonal relief.',
      'Brown torso and brick-red sleeves have an earthy link, though close warm depth needs more separation to avoid a heavy upper half.',
      'Olive and red sleeves create a pronounced colour opposition; similar muted depths can look busier than the intended single-accent direction.',
      'Pale grey torso provides a neutral frame for red sleeves; the accent stays readable without adding another vivid upper colour.',
    ],
  },
  brown: {
    black: [[24,11,18,12,11],[28,18,19,13,14],[28,16,19,13,13],[21,13,17,11,10],[24,14,18,12,11],[25,11,17,12,10],[27,14,19,13,13],[27,17,19,13,13]],
    denim: [[26,15,18,13,12],[28,17,19,13,13],[29,17,19,13,14],[21,11,17,11,9],[23,12,18,12,10],[27,14,17,12,11],[28,16,19,13,13],[27,16,19,13,12]],
    notes: [
      'Charcoal and brown waffle sleeves give dark layers some real surface distinction, but much of the Henley front is concealed and values stay close.',
      'White torso clearly frames warm waffle sleeves and their texture; most inner-front detail is hidden rather than earning full single-top credit.',
      'Sand torso and brown waffle sleeves form a coherent earth-tone hierarchy; the visible cuff texture gives the restrained palette character.',
      'Lilac over brown waffle introduces a more difficult pastel/earth split; texture helps, but does not by itself unify the colours.',
      'Brick-red torso and brown waffle sleeves share warmth; the combination risks a heavy upper half and partly conceals the more interesting inner front.',
      'Plain brown outer and brown waffle sleeves are tactile but close in value; layering hides the Henley rather than improving every part of it.',
      'Olive with brown waffle sleeves has an intentional earthy utility language; similar dark values keep it quieter than the white-outer version.',
      'Pale grey torso gives warm brown waffle sleeves both a value and surface frame; the result is restrained rather than a saturated statement.',
    ],
  },
  olive: {
    black: [[25,12,19,12,12],[28,18,19,13,14],[28,16,19,13,13],[22,14,18,11,11],[22,13,18,11,10],[27,14,19,12,12],[25,11,18,12,11],[28,17,19,13,13]],
    denim: [[26,15,19,12,12],[27,17,19,13,13],[28,16,19,13,13],[21,11,18,11,9],[21,11,18,11,9],[28,16,19,12,13],[26,13,18,12,11],[27,16,19,13,12]],
    notes: [
      'Charcoal torso and olive ribbed sleeves share a quiet utility direction; close dark values make visible cuff texture important.',
      'White torso sharply frames olive ribbed sleeves and makes the construction legible; most of the inner texture remains concealed.',
      'Sand torso and olive sleeves form a restrained earth palette with readable cuff texture; the result depends on muted colour rather than a loud accent.',
      'Lilac over olive ribs gives the sleeves a distinct colour role, but the pastel/earth split is less coherent than a neutral outer here.',
      'Brick red and olive sleeves produce a competing colour opposition; fine ribs cannot alone make the two focal colours feel restrained.',
      'Brown torso and olive ribs support an earthy layered direction; close warm/dark values need the trouser break to avoid heaviness.',
      'Olive over olive keeps the utility palette consistent, but similar sleeves and torso understate the reason for adding an outer.',
      'Pale grey torso gives darker olive ribs a clear sleeve frame; this is a quiet texture/colour construction rather than a bold statement.',
    ],
  },
  grey: {
    black: [[28,19,19,13,14],[25,14,18,12,11],[27,16,19,12,12],[25,14,18,11,11],[28,18,19,12,14],[27,17,19,12,13],[28,17,19,12,13],[24,12,17,12,10]],
    denim: [[26,16,19,13,12],[24,11,18,11,9],[26,14,19,12,11],[23,10,18,11,9],[26,15,19,12,12],[27,16,19,12,12],[27,16,19,12,12],[23,10,17,11,9]],
    notes: [
      'Charcoal torso and pale ribbed sleeves give the layered silhouette a crisp value outline and visible cuff detail; it stays almost achromatic.',
      'White torso and silver ribs are refined but close in value; fine sleeve texture must do more work than a strong colour boundary.',
      'Warm sand torso gains a cool pale sleeve frame; the mixed temperature stays restrained, though neither field is a vivid accent.',
      'Lilac and silver ribs create a soft cool upper palette; similar pale values reduce the layered statement.',
      'Brick-red torso is framed cleanly by pale ribbed sleeves; one dominant coloured field keeps the detail hierarchy clear.',
      'Brown torso gains a clear lighter silver sleeve boundary; the warm/cool contrast is deliberate but much of the inner ribbing is hidden.',
      'Olive torso and silver ribs combine restrained earth colour with readable light sleeves; fine detail supports rather than replaces the palette hierarchy.',
      'Grey over grey retains cuff texture but erases much of the sleeve/torso value boundary; the extra layer has limited visual payoff.',
    ],
  },
};

export const reviewBottomOrder = ['black-cargos', 'blue-jeans', 'deep-charcoal-cargos', 'olive-cargos', 'light-grey-jeans'] as const;
type ReviewBottom = typeof reviewBottomOrder[number];
type CurrentRow = readonly [
  readonly [Rating | null, Rating | null, Rating | null, Rating | null, Rating | null],
  string,
  Partial<Record<ReviewBottom, string>>?,
];

// Column order is reviewBottomOrder. Every tuple is an authored whole-outfit
// judgment; no column is calculated from another trouser's assessment.
export const currentReviewRows: Record<string, CurrentRow> = {
  'long:maroon-henley:tucked': [
    [[28,17,17,10,13],[27,16,17,10,12],[28,15,17,10,12],[25,14,17,10,12],[29,19,17,11,14]],
    'Deep wine-maroon leads through colour rather than waffle texture; the four-button placket gives restrained detail. A tuck exposes the waist but may gather cloth of unknown weight.',
    {
      'black-cargos': 'Black anchors the wine accent and utility pockets; close dark values keep this less graphic than white over black.',
      'blue-jeans': 'Muted washed blue separates the warm wine torso, though a dark top is not the preferred light-over-denim lead.',
      'deep-charcoal-cargos': 'Charcoal softens the coloured-to-neutral boundary; the visible waistband helps but does not make the close values bright.',
      'olive-cargos': 'Muted olive and wine create earthy character; two coloured fields need restraint and are less focused than a neutral base.',
      'light-grey-jeans': 'Pale grey gives the wine field its clearest frame, with the placket a small upper focus rather than another print.',
    },
  ],
  'long:maroon-henley:untucked': [
    [[28,16,17,10,13],[27,15,16,10,12],[28,13,17,10,12],[25,13,16,10,11],[29,18,17,11,14]],
    'The free smooth maroon hem supports an easy collarless casual line. The short buttoned opening adds detail, not imagined texture; actual length and fit remain unknown.',
    {
      'black-cargos': 'Wine remains the only coloured focal field, but its hanging dark hem separates less decisively from black than a waistband.',
      'blue-jeans': 'Cool washed denim clarifies the warm dark upper shape; a free hem with wide legs needs a real length check.',
      'deep-charcoal-cargos': 'Dark grey and wine approach in depth; buttons cannot rescue the soft unarticulated waist boundary.',
      'olive-cargos': 'Earthy green and wine can coexist, but a long hem over utility pockets adds volume to an already two-colour composition.',
      'light-grey-jeans': 'Pale denim outlines the wine hem clearly, preserving one strong colour; unknown hem length is the remaining silhouette reservation.',
    },
  ],
  'layered:maroon-henley:charcoal': [
    [[27,14,18,12,13],[25,14,18,12,11],[26,11,18,12,11],[24,12,17,12,11],[28,18,18,12,13]],
    'Charcoal waffle dominates the torso while smooth maroon sleeves supply a restrained wine accent. The covered placket earns no exposed-detail credit; real sleeve and hem lengths remain unknown.',
    {
      'black-cargos': 'Black grounds the dark charcoal centre and wine sleeve edges, but the upper and lower value steps remain quiet.',
      'blue-jeans': 'Lighter blue opens the dark upper arrangement, while wine adds another muted hue and the dark-over-blue preference remains.',
      'deep-charcoal-cargos': 'Torso and trousers nearly repeat, leaving wine sleeves as the main distinction rather than a clear waist hierarchy.',
      'olive-cargos': 'Olive introduces a third muted field; utility coherence helps but the wine accent no longer has a neutral-only frame.',
      'light-grey-jeans': 'Pale grey cleanly separates the charcoal torso and lets the wine sleeves remain the sole hue; layering bulk is still unverified.',
    },
  ],
  'layered:maroon-henley:warm-sand': [
    [[28,18,18,13,14],[27,16,18,13,13],[28,17,18,13,13],[24,13,17,12,11],[27,15,18,13,12]],
    'Warm peach-beige waffle is lighter than the smooth wine sleeves, giving a warm centre and deeper coloured frame. The half-over-full silhouette is intentional, but collar overlap and bulk are unverified.',
    {
      'black-cargos': 'Black anchors the pale warm torso and wine edges, keeping one dominant light field rather than three equal accents.',
      'blue-jeans': 'Washed blue provides cool support under a light torso; wine sleeves complicate but do not overwhelm the muted palette.',
      'deep-charcoal-cargos': 'Dark grey is a gentler lower anchor than black, retaining the sand focal field without erasing wine sleeves.',
      'olive-cargos': 'Sand, wine and olive create several earthy accents; the layered construction is legible but focal simplicity is reduced.',
      'light-grey-jeans': 'Pale legs approach the sand value, so wine sleeves carry more of the outline and the waist is less decisive.',
    },
  ],
  'layered:maroon-henley:navy-blue': [
    [[27,15,18,10,13],[23,11,17,10,10],[26,12,18,10,11],[23,12,17,10,10],[28,18,18,10,13]],
    'Smooth dusky blue leads above wine sleeves as a muted cool-warm pairing, not exact complementary colours. Both plain surfaces and the concealed placket limit detail; dimensions remain unknown.',
    {
      'black-cargos': 'Black contains the two muted upper hues; close values leave a quieter hierarchy than sand over wine.',
      'blue-jeans': 'The washed-blue legs echo the torso and wine adds a third field, weakening the lower boundary and light-top preference.',
      'deep-charcoal-cargos': 'Charcoal approaches the blue torso in depth, so the sleeve colour alone cannot supply whole-outfit separation.',
      'olive-cargos': 'Olive introduces another coloured area beside wine and blue; restrained saturation helps but does not establish one clear leader.',
      'light-grey-jeans': 'Pale neutral legs separate the blue torso and let the wine sleeve accent remain controlled; plain fabric still supplies little texture.',
    },
  ],
  'long:green-henley:tucked': [
    [[27,14,17,10,12],[27,16,17,10,12],[26,11,17,10,11],[25,12,17,10,11],[28,18,17,11,13]],
    'Deep muted green gives the smooth four-button Henley quiet utility character. Tucking clarifies the waist without claiming tailored fit; weight, fibre and dimensions remain unknown.',
    {
      'black-cargos': 'Black supports one restrained green field; the button line adds modest detail but the dark waist contrast is limited.',
      'blue-jeans': 'Washed blue separates from forest-green depth and keeps saturation low, though the dark upper is not the preferred denim lead.',
      'deep-charcoal-cargos': 'Charcoal and green are close in value; the waistband helps while the plain cloth leaves little surface separation.',
      'olive-cargos': 'Deep green above lighter yellow-olive makes a tonal utility palette; similar hues risk looking accidental rather than sharply framed.',
      'light-grey-jeans': 'Pale grey provides clean separation and lets the green placket area lead; novelty remains deliberately restrained.',
    },
  ],
  'long:green-henley:untucked': [
    [[27,12,17,10,12],[27,15,16,10,12],[26,9,17,10,10],[25,11,16,10,11],[28,17,17,11,13]],
    'A free deep-green hem keeps the smooth Henley relaxed, with four buttons as its only specified small-scale detail. No oversized cut or real drape is inferred from this construction.',
    {
      'black-cargos': 'Muted green remains legible as a hue but the dark free hem has less value definition against black utility trousers.',
      'blue-jeans': 'The blue wash separates the hem; loose length and wide legs need checking rather than assuming an improved silhouette.',
      'deep-charcoal-cargos': 'Very dark grey nearly meets the green depth, and a hanging hem removes the useful waistband break.',
      'olive-cargos': 'Two greens support utility styling but a free hem can crowd the pockets and leaves the tonal boundary soft.',
      'light-grey-jeans': 'Light denim cleanly outlines the dark green, keeping the relaxed hem readable; exact length remains unknown.',
    },
  ],
  'layered:green-henley:charcoal': [
    [[26,12,18,12,12],[25,13,18,12,11],[25,9,18,12,10],[25,12,18,12,12],[27,17,18,12,12]],
    'Charcoal waffle over deeper smooth green sleeves makes a quiet utility layer rather than a graphic contrast. Most Henley buttons are concealed; known outer texture counts, invented inner ribs do not.',
    {
      'black-cargos': 'Black anchors a muted charcoal-and-green upper field, but no large light area clarifies the close dark values.',
      'blue-jeans': 'Washed denim breaks up the dark upper layers, although the green edges remain subtle and this is not light-over-blue.',
      'deep-charcoal-cargos': 'Matching torso and trouser depths leave only quiet green sleeves; the extra layer cannot automatically supply hierarchy.',
      'olive-cargos': 'Olive legs echo the green sleeves around a neutral torso, giving utility continuity at the cost of a decisive single accent.',
      'light-grey-jeans': 'Pale denim creates the strongest lower break and lets the green sleeves read, while bulk and upper-value separation remain reservations.',
    },
  ],
  'layered:green-henley:warm-sand': [
    [[29,18,18,13,14],[28,17,18,13,13],[28,17,18,13,13],[25,13,17,13,11],[27,15,18,13,12]],
    'Peach-beige waffle forms a lighter warm centre within deep green smooth sleeves. The temperature and value hierarchy makes layering readable; the hidden placket adds no bonus and physical bulk is unknown.',
    {
      'black-cargos': 'Black anchors the green frame and lets the pale sand torso lead, with controlled earthy character rather than competing bright colours.',
      'blue-jeans': 'Muted blue supports a light warm torso and dark green sleeve edge; three hues remain restrained, though not as simple as neutral legs.',
      'deep-charcoal-cargos': 'Dark grey is a softer neutral base, preserving sand as the focal field while reducing the sharpness of the lower frame.',
      'olive-cargos': 'Olive echoes the sleeve family and sand adds warmth, but several earth tones blur which secondary field should lead.',
      'light-grey-jeans': 'Pale legs repeat the light torso value; green sleeves outline the centre but the waist is softer than with dark cargos.',
    },
  ],
  'layered:green-henley:navy-blue': [
    [[26,12,18,10,11],[23,10,17,10,9],[25,10,18,10,10],[24,12,17,10,10],[27,17,18,10,12]],
    'Dusky blue and deep green form neighbouring muted cool fields, with the oversized outer lighter than the smooth sleeves. Covered buttons and two plain fabrics limit detail; layer proportions remain unverified.',
    {
      'black-cargos': 'Black grounds the cool upper fields but their close values keep the result quieter than the sand outer alternative.',
      'blue-jeans': 'Blue torso and washed-blue legs approach while green adds a low-value edge; this lacks the preferred light-over-denim clarity.',
      'deep-charcoal-cargos': 'Charcoal and dusky blue have a soft boundary and the deeper green sleeve frame does not fully resolve the waist.',
      'olive-cargos': 'Olive repeats the green family beneath blue, producing utility colour continuity but a less decisive focal order.',
      'light-grey-jeans': 'Pale neutral legs separate the cool dark layers and allow the blue centre to lead, though surface character stays modest.',
    },
  ],
  'long:white-henley:tucked': [
    [[29,19,17,11,13],[28,17,17,11,13],[29,18,17,11,13],[28,17,17,11,13],[25,11,17,10,10]],
    'Warm off-white smooth cloth and a four-button placket identify this Henley, not the existing cloud-white crew. Tucking exposes the waistband; neither fibre nor actual blousing is known.',
    {
      'black-cargos': 'Black creates graphic light-dark structure and utility pockets balance the restrained button line; little hue variety is intentional.',
      'blue-jeans': 'Light off-white above muted washed blue follows the light-top direction; the placket adds detail without claiming waffle texture.',
      'deep-charcoal-cargos': 'Charcoal gives a gentler dark frame than black but still establishes a clear light torso and visible waistband.',
      'olive-cargos': 'Muted olive supplies one earthy hue below a pale neutral Henley; cargo details and buttons need no invented accessory.',
      'light-grey-jeans': 'Two pale fields weaken waist hierarchy; the tuck and buttons help articulation but do not create strong value contrast.',
    },
  ],
  'long:white-henley:untucked': [
    [[29,18,17,11,13],[28,16,16,11,13],[29,17,17,11,13],[28,16,17,11,13],[25,9,16,10,10]],
    'The warm off-white Henley wears its smooth hem free, retaining a distinct four-button neckline rather than inheriting the crew review. Exact hem length and physical fit are unknown.',
    {
      'black-cargos': 'The pale hem remains clearly framed by black cargos, while the loose line is casual rather than automatically oversized.',
      'blue-jeans': 'Off-white keeps a light focal upper field over washed blue; free shirt length and wide legs make actual proportion a reservation.',
      'deep-charcoal-cargos': 'Dark grey provides a readable neutral border; the free hem is softer than an exposed waistband without losing its outline.',
      'olive-cargos': 'Olive grounds the warm pale upper shape and adds quiet utility colour, though a long hem could conceal pocket structure.',
      'light-grey-jeans': 'Pale denim merges most readily with the hanging off-white hem, leaving the button line too small to establish whole-outfit hierarchy.',
    },
  ],
  'layered:white-henley:charcoal': [
    [[28,18,19,13,14],[27,16,18,13,13],[28,17,19,13,13],[28,17,18,13,13],[27,15,18,12,12]],
    'Warm off-white smooth sleeves frame a charcoal waffle torso with a clear light edge. The concealed four-button placket does not earn crew or exposed-Henley detail points; actual collar overlap is unknown.',
    {
      'black-cargos': 'Pale sleeves, charcoal torso and black cargos give a legible stepped hierarchy; outer waffle and pockets supply restrained detail.',
      'blue-jeans': 'Pale sleeves lighten the dark torso above washed blue, but this remains a charcoal-led denim layer rather than a light outer.',
      'deep-charcoal-cargos': 'The sleeves clarify layering while torso and cargos nearly repeat, making the waist softer than the black-cargo arrangement.',
      'olive-cargos': 'Olive supplies a single earthy lower hue beneath neutral layers, with the pale sleeves keeping the construction readable.',
      'light-grey-jeans': 'Light legs echo the sleeves and frame the dark centre; repeating pale areas competes slightly with the torso focus.',
    },
  ],
  'layered:white-henley:warm-sand': [
    [[28,17,18,13,13],[28,16,18,13,13],[28,16,18,13,12],[26,13,17,13,11],[25,10,17,12,10]],
    'Warm off-white sleeves and peach-beige waffle form a soft warm upper palette. The smooth inner is a distinct Henley whose covered buttons add no visible detail; similar pale values soften layering.',
    {
      'black-cargos': 'Black anchors both light upper fields, giving the sand torso a clear lower edge even when sleeve contrast is gentle.',
      'blue-jeans': 'Cool washed blue supports the light warm layers and the preferred denim direction; close sleeve and torso values stay understated.',
      'deep-charcoal-cargos': 'Dark grey frames the pale warm upper arrangement without the graphic force of black, leaving a quiet rather than dramatic focus.',
      'olive-cargos': 'Olive adds another earth tone near the sand value; the pale sleeves help but the three-part hierarchy remains soft.',
      'light-grey-jeans': 'Pale legs join the pale sleeves and sand torso in a compressed value range; texture alone does not establish a strong focal order.',
    },
  ],
  'layered:white-henley:navy-blue': [
    [[29,18,19,11,14],[26,15,18,11,12],[28,17,19,11,13],[29,17,18,11,14],[27,16,18,10,12]],
    'Warm off-white smooth sleeves give the dusky blue torso a light frame; both fabrics are plain, not waffle. The hidden Henley placket is not an extra neckline accent; dimensions and bulk remain unknown.',
    {
      'black-cargos': 'Pale sleeves, muted blue torso and black legs establish the clearest cool-centred hierarchy, with limited texture as the tradeoff.',
      'blue-jeans': 'The washed-blue lower field repeats the dusky torso while off-white sleeves clarify construction; the waist remains softer than dark neutral legs.',
      'deep-charcoal-cargos': 'Dark grey is a gentler anchor under muted blue, and the pale sleeves keep the layer readable despite a softer waist.',
      'olive-cargos': 'Olive adds a restrained earthy counterpoint to blue while pale sleeves keep the top structured; three fields require muted saturation.',
      'light-grey-jeans': 'Pale legs repeat the off-white sleeve frame around a blue centre, giving an intentional but less decisively grounded arrangement.',
    },
  ],
  'owned-short:navy:untucked': [
    [[27,16,17,8,12],[23,11,17,9,10],[25,12,17,8,10],[28,16,17,10,13],[28,18,17,10,13]],
    'The corrected smooth dusky blue is a muted middle-dark field, not royal blue or near-black navy. Its free oversized hem separates more clearly from black cargos than the previous dark approximation; deep charcoal remains closer in value. Olive gives restrained warm/cool character and light-grey denim a clear light frame. Washed blue is a softer near-tonal pairing with less waist definition, not the owner-directed light-over-denim lead. Plain cloth contributes no invented waffle detail; length, weight and drape are unknown.',
  ],
  'owned-short:navy:tucked': [
    [[27,17,16,8,12],[23,13,16,9,10],[25,14,16,8,10],[28,17,16,10,12],[28,19,16,10,12]],
    'Tucking the smooth dusky blue tee exposes the waistband, especially useful where muted blue and washed denim otherwise merge. Black gives a clear lower boundary; charcoal is softer, olive adds restrained temperature contrast and pale grey supplies a lighter frame. The tuck also gathers oversized cloth and interrupts its free line, so it earns no automatic silhouette bonus. This muted slate-navy correction is not a brighter accent or exact fit evidence; physical bulk is unknown.',
  ],
  'layered:charcoal:navy-blue': [
    [[26,16,18,8,12],[23,12,18,9,10],[25,13,17,8,10],[27,15,18,10,12],[27,18,18,10,12]],
    'Dark charcoal sleeves now read beneath a lighter smooth dusky blue torso, giving the half-over-full silhouette more purpose than the earlier close dark-navy study. Black cargos anchor that cool hierarchy; deep charcoal repeats the sleeves but softens the waist. Olive supplies a quiet temperature counterpoint and pale grey a lighter lower frame. Washed blue repeats the torso value and weakens separation. No waffle, crossed-V seam or concealed texture is credited; actual layer lengths remain unknown.',
  ],
  'layered:white:navy-blue': [
    [[28,18,19,11,14],[26,15,19,11,12],[28,17,19,11,13],[29,17,18,11,14],[27,16,18,10,12]],
    'White sleeves frame the smooth dusky blue torso clearly without making its muted colour look like a saturated royal-blue accent. Black and charcoal cargos establish light sleeves, middle-blue torso and dark legs; olive adds a restrained earthy counterpoint. Washed blue reduces the lower value break, while pale-grey denim repeats the light sleeves and keeps the centre prominent. The plain outer contributes no invented waffle; collar overlap, bulk and exact fit are unknown.',
  ],
  'layered:sand:navy-blue': [
    [[28,17,18,10,13],[25,13,18,10,11],[28,16,18,10,13],[26,14,17,10,11],[28,18,18,10,13]],
    'Golden-sand sleeves make a warm edge around the cool smooth dusky blue, with neither colour needing vivid saturation. Black or charcoal lets that relationship lead and light-grey denim provides a clean lower boundary. Olive adds an additional earthy field; washed blue approaches the outer value and makes the composition less distinct. Most inner cloth is hidden, so extra fabric or an imagined pattern earns no bonus. Actual layering bulk is unknown.',
  ],
  'layered:lilac:navy-blue': [
    [[29,18,19,11,14],[25,13,18,10,11],[28,16,19,11,13],[25,14,17,10,11],[28,17,18,10,13]],
    'Pale lilac gives the smooth dusky blue centre a soft, distinct cool frame. Black cargos focus that restrained colour relationship; charcoal offers a gentler value step and light-grey denim a light surround. Washed blue adds a similar muted blue field, while olive introduces another temperature, so neither gains automatically from layering. The outer retains an ordinary crew collar, not crossed-V waffle construction. Exact dyes, collar overlap and proportions remain approximate.',
  ],
  'layered:red:navy-blue': [
    [[28,17,18,10,13],[24,12,17,10,11],[27,16,18,10,12],[23,12,17,10,10],[28,18,18,10,13]],
    'Brick-red sleeves carry the stronger colour accent around a desaturated smooth dusky blue torso. Black and pale-grey trousers contain that warm/cool contrast; charcoal is a softer dark frame. Washed blue adds a similar torso-coloured region and olive another competing hue. Red and blue are not an exact complementary pair, and vivid background light cannot earn clothing points. The muted correction improves colour hierarchy without establishing real collar, sleeve or hem balance.',
  ],
  'layered:brown:navy-blue': [
    [[26,15,17,9,12],[23,10,17,9,9],[25,12,17,9,10],[24,12,16,9,10],[27,16,17,10,12]],
    'Cocoa waffle Henley sleeves now form a darker warm border around the lighter smooth dusky blue outer instead of disappearing into a near-black navy torso. Black anchors that change and pale-grey denim adds a useful lower frame; charcoal remains quieter and olive crowds the earthy side. Washed blue retains the owner-directed reservation about casual brown/blue. Much of the Henley placket and texture stays hidden, so no concealed detail or extra layer earns an automatic bonus; actual bulk is unknown.',
  ],
  'layered:grey:navy-blue': [
    [[28,17,19,12,14],[26,14,18,12,12],[28,16,19,12,13],[28,16,18,12,13],[26,13,18,11,11]],
    'Pale silver-grey ribs give the smooth dusky blue torso a controlled light sleeve edge, though the corrected middle-blue value is less graphic than the earlier dark navy. Black and charcoal cargos anchor the cool fields; olive supplies a quiet warm/cool counterpoint. Washed blue repeats the softened torso and pale-grey denim repeats the sleeves, reducing focal separation. Only visible ribs count; the outer is not waffle and the approximate palette establishes neither fibre nor actual fit.',
  ],
  'owned-short:sand:untucked': [
    [[28,18,17,13,13],[29,17,17,13,14],[28,16,17,13,12],[25,11,17,13,12],[27,10,17,13,11]],
    'The new owned half sleeve is warm peach-beige waffle, not the darker smooth sand long sleeve or historical sand reference. Its free oversized hem makes a relaxed warm focal field; olive and pale grey soften the boundary. Crew-collar V stitching is detail, not a V-neck. Colour, length and actual drape are unverified.',
  ],
  'owned-short:sand:tucked': [
    [[28,18,16,13,13],[29,18,16,13,14],[28,16,16,13,12],[25,12,15,13,11],[27,11,16,13,11]],
    'Tucking the warm peach-beige waffle shows a waistband and can articulate the relaxed tee against muted trousers. It may gather oversized cloth and interrupt the free shape, so it is not an automatic silhouette improvement. Close olive or pale-grey fields remain softer; neither bulk nor actual fit is known.',
  ],
  'layered:charcoal:warm-sand': [
    [[28,18,18,13,13],[28,16,18,13,13],[28,17,18,13,12],[25,13,17,13,11],[27,16,18,13,12]],
    'Warm sand waffle leads over dark charcoal sleeves and collar, making the half-over-full construction readable without a vivid second accent. Dark or grey trousers frame that warm centre; olive adds another earth tone. The outer conceals most smooth inner cloth, and real sleeve length and layered bulk are unknown.',
  ],
  'layered:white:warm-sand': [
    [[28,18,18,14,13],[29,17,18,14,14],[28,17,18,14,13],[26,14,17,14,12],[27,12,17,14,12]],
    'Cloud-white sleeves brighten the edges of the warm sand waffle outer while washed blue supplies muted cool support or dark cargos a firm frame. This is a light, textured half-over-full palette, not the existing white outer. Pale trousers soften its outline; actual collar overlap and garment bulk require real-wear evidence.',
  ],
  'layered:sand:warm-sand': [
    [[25,13,16,12,10],[27,14,16,12,11],[25,12,16,12,10],[22,9,15,12,9],[24,9,16,12,9]],
    'The smooth golden-sand inner and lighter peach-beige waffle outer form neighbouring warm fields. Surface contrast helps, but similar sleeve and torso colours weaken the reason for layering; most inner texture is concealed. Blue or dark trousers provide a clearer frame than olive or pale grey. Exact dyes and layer lengths are not verified.',
  ],
  'layered:lilac:warm-sand': [
    [[26,16,17,13,12],[25,13,17,13,11],[26,15,17,13,12],[22,12,16,12,9],[24,10,16,13,10]],
    'Soft lilac sleeves add a cool accent around a warm peach-beige waffle torso. A dark lower frame keeps the two pale colours intentional; faded blue, olive or pale grey make the hierarchy less decisive. Neither colour is a calibrated dye sample, and adding a second top does not establish better proportions or personal fit.',
  ],
  'layered:red:warm-sand': [
    [[25,17,17,12,12],[24,14,17,12,11],[25,16,17,12,11],[21,11,16,12,9],[25,16,17,12,11]],
    'Brick-red sleeves are more saturated than the warm sand waffle torso and can become the focal accent rather than quiet support. Neutral trousers restrain that competition; olive or blue adds another coloured field. The partly concealed smooth inner earns no invented texture benefit, and actual collar, sleeve and hem balance is unknown.',
  ],
  'layered:brown:warm-sand': [
    [[26,16,17,12,12],[25,14,17,11,10],[26,14,17,12,11],[23,10,16,11,9],[27,15,17,12,12]],
    'Cocoa Henley sleeves frame a lighter peach-beige waffle outer in a warm tonal palette. Much of the Henley placket and inner waffle is concealed, so two textures are not an automatic bonus. Dark or pale-grey trousers give useful separation; olive compresses the earth tones and washed blue retains the casual reservation. Physical bulk is unknown.',
  ],
  'layered:grey:warm-sand': [
    [[27,17,18,14,12],[27,15,17,13,12],[27,16,18,14,12],[25,12,17,13,11],[23,8,16,13,9]],
    'Pale silver ribbed sleeves give fine surface detail around the warm sand waffle outer. Dark cargos clarify the pale upper layers; washed blue is softer and light-grey denim can merge with the sleeves. Only visible inner ribs count, not concealed cloth or photographic polish. The approximate palette does not verify dimensions, layering bulk or fit.',
  ],
  'long:black:tucked': [
    [[24,10,17,10,10],[25,16,17,10,10],[25,12,17,10,11],[27,16,17,10,12],[28,19,17,10,13]],
    'The smooth black Henley concentrates quiet detail in its short four-button placket. Tucking defines the waistband but does not make a casual collarless shirt tailored; cloth bulk and actual fit are unknown. This plain surface earns no waffle-texture credit.',
    {
      'black-cargos': 'Black on black has a weak waist boundary; the small placket and cargo shapes provide modest interest rather than a strong focal colour.',
      'blue-jeans': 'Washed blue separates clearly from black, although this dark-over-blue option is held under the existing light-top preference, not banned or privately rated.',
      'deep-charcoal-cargos': 'Very dark grey is slightly lighter than the black top, giving a quiet tonal step rather than the graphic separation of pale denim.',
      'olive-cargos': 'Muted green is the sole coloured field; black keeps the upper half restrained and the tuck distinguishes its utility waistband.',
      'light-grey-jeans': 'Pale grey creates the clearest achromatic waist break and lets the dark buttoned neckline lead without a second hue.',
    },
  ],
  'long:black:untucked': [
    [[24,8,17,10,10],[25,15,17,10,11],[25,10,17,10,10],[27,15,17,10,12],[28,18,17,10,13]],
    'A free hem keeps the smooth black long sleeve casual and lets the short Henley placket remain the upper detail. Shirt length and actual drape are unknown, so relaxed presentation is not an oversized-fit claim. No waffle or hidden accessory earns points.',
    {
      'black-cargos': 'The hanging black hem merges most readily with black cargos; pockets and buttons do not create a strong waist boundary.',
      'blue-jeans': 'The lighter washed-blue legs separate from the dark hem, but the owner-directed light-over-blue reservation remains and the wide legs need a real length check.',
      'deep-charcoal-cargos': 'The dark-grey lower field provides only a small tonal step; removing the tuck reduces the visible waist articulation.',
      'olive-cargos': 'Muted olive adds controlled utility colour below a quiet black torso; a long free hem could cover part of the pocket area.',
      'light-grey-jeans': 'Light-grey denim gives a clean dark-to-light outline; the free hem is softer than the tucked version without needing a contrived score difference.',
    },
  ],
  'layered:black:charcoal': [
    [[25,12,18,12,11],[24,13,18,12,10],[24,9,18,12,10],[26,13,18,12,12],[27,17,18,12,12]],
    'Charcoal waffle sits over smooth black Henley sleeves in a restrained tonal skater composition. The grey torso is lighter than the cuffs, but the difference is modest; most of the button placket is covered and earns no exposed-neckline bonus. Existing half-over-full proportions are intentional while actual layer bulk is unknown.',
    {
      'black-cargos': 'The charcoal torso has a subtle frame from black sleeves and trousers, not the graphic clarity of a white outer.',
      'blue-jeans': 'Washed denim breaks up the dark upper layers, although the dark-over-blue preference keeps this a supported held option.',
      'deep-charcoal-cargos': 'Charcoal torso and very dark-grey cargos sit close together; darker cuffs alone cannot establish a decisive whole-outfit hierarchy.',
      'olive-cargos': 'Olive introduces one muted utility colour while waffle and cargo pockets supply distinct but restrained surface detail.',
      'light-grey-jeans': 'Pale denim separates the lower field most clearly, keeping the dark sleeve frame readable without another coloured accent.',
    },
  ],
  'layered:black:warm-sand': [
    [[28,18,18,13,13],[27,16,18,13,12],[28,17,18,13,13],[25,13,17,12,11],[27,16,18,13,12]],
    'Warm peach-beige waffle leads inside smooth black long sleeves, giving an explicit light torso/dark sleeve hierarchy. The Henley placket is mostly concealed, so the visible contribution is the plain dark frame rather than another texture or decorative neckline. A second top adds real bulk uncertainty, not automatic style points.',
    {
      'black-cargos': 'Black sleeves and cargos bracket one warm lighter torso; the repeated dark frame supports the clearest focal arrangement in this small batch.',
      'blue-jeans': 'Washed blue adds muted cool support below the warm outer; this is a light-over-denim composition, not the black standalone palette.',
      'deep-charcoal-cargos': 'The very dark-grey base is a slightly softer frame than black but retains the warm outer as the single dominant field.',
      'olive-cargos': 'Olive adds another earth-coloured field near the sand torso; black sleeves help, but the three-part hierarchy is less immediate.',
      'light-grey-jeans': 'Pale-grey legs keep the overall palette light while black sleeves define its edges; lower value contrast is softer than the black-cargo arrangement.',
    },
  ],
  'layered:black:navy-blue': [
    [[25,12,18,11,11],[23,10,18,11,9],[25,10,18,11,10],[26,13,18,11,12],[27,17,18,11,12]],
    'The smooth dusky blue oversized torso sits above darker smooth black sleeves. Muted blue, not bright royal blue, supplies the quiet colour; both plain surfaces give limited texture contrast and the covered Henley placket is not an extra focal point. Layer lengths, collar overlap and physical fit remain unknown.',
    {
      'black-cargos': 'Black sleeves and cargos form a restrained frame but the muted dark torso keeps the value hierarchy subdued.',
      'blue-jeans': 'Two cool blue fields plus black sleeves create a muted but low-definition composition; the dark-over-denim reservation remains explicit.',
      'deep-charcoal-cargos': 'Dark-grey legs are close in depth to the dusky torso, so the sleeve boundary cannot fully separate the outfit.',
      'olive-cargos': 'Muted olive supplies a controlled warm-leaning utility counterpoint to slate-blue while black sleeves hold the edge.',
      'light-grey-jeans': 'Pale neutral denim supplies the clearest lower separation and lets the muted blue torso lead without a competing colour.',
    },
  ],
  'long:charcoal:tucked': [
    [[20,7,16,7,6],[23,12,16,8,8],[20,6,16,7,6],[24,12,16,8,10],[25,17,16,8,10]],
    'Smooth charcoal keeps the upper field quiet. A tuck articulates the waist, but cannot create missing colour or surface hierarchy; actual blousing and shirt length are unknown.',
  ],
  'long:white:tucked': [
    [[28,19,17,10,12],[27,17,17,10,12],[28,18,17,10,12],[28,17,17,10,13],[25,11,16,10,10]],
    'Cloud white supplies a light upper focal field. Tucking clarifies the waistband without making a relaxed crew neck formal; smooth fabric gives limited texture and fit is not verified.',
  ],
  'long:sand:tucked': [
    [[27,18,17,10,13],[29,17,17,11,13],[27,16,17,10,12],[24,12,16,10,10],[26,14,17,10,11]],
    'Golden sand is lighter and more yellow than the cocoa Henley. Its warm field can lead over a quieter base, but neighbouring earth tones or pale trousers reduce separation. Tucked bulk is unknown.',
  ],
  'long:lilac:tucked': [
    [[27,18,16,9,12],[23,10,16,8,9],[27,17,16,9,12],[22,13,16,9,9],[23,10,16,9,9]],
    'Lilac is a soft cool accent, not inherently unsuitable on deeper skin. A tucked waistband gives structure; the smooth pale surface still needs a deliberate value hierarchy and actual fit check.',
  ],
  'long:red:tucked': [
    [[28,18,17,11,14],[27,16,17,10,13],[28,17,17,11,13],[23,13,16,10,10],[27,17,17,10,13]],
    'Brick red should lead rather than share equal emphasis with another coloured field. The tuck frames the waist; strong colour and cargo detail can compete, and physical fabric and fit are unknown.',
  ],
  'long:brown:tucked': [
    [[24,12,16,13,11],[22,13,16,10,4],[24,10,16,13,10],[25,12,16,12,11],[26,16,16,13,12]],
    'Cocoa waffle and a Henley neckline bring tactile casual character, not tailored elegance. Tucking exposes the waistband but can gather textured cloth. Unknown real drape prevents a fit claim.',
    { 'blue-jeans': 'Cocoa plus washed blue is conditional in this casual edit: the requested palette preference outweighs the old texture-led92. This65 is not evidence that brown/blue cannot work elsewhere; a suit/shirt example is a different outfit.' },
  ],
  'long:olive:tucked': [
    [[27,16,17,13,13],[27,16,17,12,12],[26,14,17,12,12],[23,9,16,12,9],[27,17,17,12,12]],
    'This dark olive ribbed long sleeve is a withdrawn historical reference, not inventory. Fine ribs give quiet structure, while similar earth-coloured fields need a clearer waist boundary. Actual fit is unknown.',
  ],
  'long:grey:tucked': [
    [[27,18,17,13,12],[23,10,16,9,8],[27,17,17,12,12],[26,15,17,12,12],[22,7,16,11,8]],
    'Pale silver ribs provide fine texture without a vivid hue. Tucking offers a waist break, but close pale fields remain low-definition; surface detail is not an automatic cure for that tradeoff.',
  ],
  'long:charcoal:untucked': [
    [[20,7,15,7,7],[23,12,16,8,9],[20,6,15,7,7],[24,12,16,8,10],[25,16,16,8,10]],
    'An untucked hem keeps smooth charcoal relaxed, but similar dark fields can merge. Contrast elsewhere can clarify the free outline; exact hem length and wide-leg balance remain unverified.',
  ],
  'long:white:untucked': [
    [[28,19,17,10,12],[27,17,16,10,12],[28,18,17,10,12],[28,17,17,10,13],[25,11,16,10,10]],
    'The free white hem creates an easy casual upper field with little competing detail. It must not swallow the trouser structure; close light values and unknown garment length limit certainty.',
  ],
  'long:sand:untucked': [
    [[27,18,17,10,13],[29,17,16,11,13],[27,16,17,10,12],[24,12,16,10,10],[26,14,16,10,11]],
    'Muted sand can be one warm focal field with a free upper-hip hem. Pale or earthy neighbours soften that boundary; a relaxed shirt and broad trousers need a real length check, not an assumed fit benefit.',
  ],
  'long:lilac:untucked': [
    [[27,18,16,9,12],[23,10,15,8,9],[27,17,16,9,12],[22,13,15,9,9],[23,10,15,9,9]],
    'A hanging lilac hem supports soft casual dressing but adds no missing colour depth. Pale lower fields reduce its outline; actual shirt length and the desired degree of softness need checking.',
  ],
  'long:red:untucked': [
    [[28,18,17,11,14],[27,16,16,10,13],[28,17,17,11,13],[23,13,16,10,10],[27,17,16,10,13]],
    'An untucked brick-red top supplies one clear accent. Keep its actual hem from concealing useful trouser detail; a coloured base or broad volume on both halves makes the composition less restrained.',
  ],
  'long:brown:untucked': [
    [[24,12,17,13,12],[22,13,17,10,4],[24,10,17,13,11],[25,12,17,12,12],[26,16,17,13,12]],
    'Cocoa waffle and the short Henley placket retain rugged casual character with the hem worn out. Texture is a strength, not a reason to ignore the full palette or unknown real hem length.',
    { 'blue-jeans': 'The brown/washed-blue casual reservation now makes this66 conditional rather than an automatic92. Wearing the hem out supports casual coherence but does not erase the stated palette preference. Brown/blue tailoring is a separate example.' },
  ],
  'long:grey:untucked': [
    [[27,18,17,13,12],[23,10,15,9,8],[27,17,17,12,12],[26,15,16,12,12],[22,7,15,11,8]],
    'Fine silver ribs give a free casual hem tactile detail. They cannot guarantee definition against another pale field; keeping the line simple and checking real length matters more than a generated pose.',
  ],
  'owned-short:charcoal:untucked': [
    [[24,11,17,13,12],[26,16,17,13,12],[23,8,17,13,11],[26,13,17,13,12],[27,18,17,13,12]],
    'The owned charcoal oversized tee has fine waffle and a V collar seam, not a V-neck opening. A free untucked hem and relaxed lower shape are coherent; close values can still obscure the waist and actual drape is unknown.',
  ],
  'owned-short:charcoal:tucked': [
    [[24,13,17,13,12],[26,17,17,13,12],[23,10,16,13,11],[26,14,16,13,12],[27,18,16,13,12]],
    'Fine charcoal waffle and crossed collar stitching keep one quiet upper field. A visible waistband makes tucked blousing legible, but interrupted tee length and real oversized-cloth bulk are tradeoffs, not automatic tuck bonuses.',
  ],
  'owned-short:olive:untucked': [
    [[27,16,17,13,13],[28,17,17,13,13],[27,14,17,13,12],[23,9,17,13,10],[28,17,17,13,13]],
    'Muted khaki olive, fine waffle and crossed collar stitching give the free oversized tee restrained utility character. This is not the cocoa Henley colour; similar earth tones can merge and actual length is unknown.',
  ],
  'owned-short:olive:tucked': [
    [[27,17,16,13,13],[28,18,16,13,13],[27,15,16,13,12],[23,11,16,13,10],[28,18,16,13,13]],
    'Tucked khaki-olive waffle exposes the waistband and creates blousing. That improves articulation, not necessarily the relaxed silhouette; similar earthy depths and unknown fabric bulk remain limitations.',
  ],
  'owned-short:white:untucked': [
    [[28,19,17,14,12],[27,17,17,14,12],[28,18,17,14,12],[28,17,17,14,13],[25,11,17,13,10]],
    'White fine waffle and small crossed collar stitching add quiet texture to a free oversized silhouette. A light upper field need not be vivid to lead; pale trousers soften the boundary and actual hem length remains unknown.',
  ],
  'owned-short:white:tucked': [
    [[28,19,16,14,12],[27,18,16,14,12],[28,18,16,14,12],[28,18,16,14,13],[25,12,16,13,10]],
    'A visible waistband sharpens the tucked white waffle boundary without making it tailored clothing. Oversized cloth can gather at the waist, and pale lower fields remain softer than dark ones; fit is not verified.',
  ],
  'reference-short:charcoal': [
    [[20,7,17,8,7],[24,13,17,10,10],[20,6,17,8,7],[24,12,17,9,10],[25,17,17,9,10]],
    'A plain charcoal reference tee gives relaxed proportions but no confirmed waffle texture. Dark tonal dressing can be intentional; weak waist separation and unknown construction make this a provisional assessment.',
  ],
  'reference-short:white': [
    [[28,19,18,11,12],[27,17,18,11,12],[28,18,18,11,12],[28,17,18,11,13],[25,11,17,10,10]],
    'The historical white tee reference makes a simple light upper field. Material and ownership are unconfirmed, so it cannot borrow the owned white waffle texture; pale neighbours have less definition.',
  ],
  'reference-short:sand': [
    [[27,18,18,10,13],[28,17,18,11,13],[27,16,18,10,12],[24,12,17,10,10],[26,14,17,10,11]],
    'A muted golden-sand reference tee offers a warm focal field and relaxed shape. It is not the cocoa Henley; similar earth tones or light values need care and no personal fit is established.',
  ],
  'reference-short:lilac': [
    [[27,18,17,10,12],[23,10,17,9,9],[27,17,17,10,12],[22,13,17,9,9],[23,10,17,9,9]],
    'The lilac reference is a soft accent with unconfirmed surface detail. A clear darker frame gives it definition; soft lower fields make it a quieter, conditional choice rather than a universal clash.',
  ],
  'reference-short:red': [
    [[28,18,18,11,14],[27,16,18,11,13],[28,17,18,11,13],[23,13,17,10,10],[27,17,18,11,13]],
    'Brick red supplies the reference outfit with a dominant warm field. Other coloured areas can compete; actual fabric, fit and ownership remain unconfirmed rather than earning statement points by assumption.',
  ],
  'reference-short:brown': [
    [[24,10,17,9,9],[22,13,17,9,4],[24,8,17,9,9],[25,12,17,10,10],[26,16,17,10,11]],
    'The plain brown short-sleeve reference cannot borrow the owned long Henley waffle. A warm torso can be deliberate, but low separation and the casual washed-blue reservation make the whole context important.',
    { 'blue-jeans': 'This65 is conditional in the requested casual edit. General brown/blue compatibility is documented, but does not justify a high score for this unconfirmed plain tee and washed denim.' },
  ],
  'reference-short:olive': [
    [[27,15,18,11,13],[27,16,18,11,12],[26,13,18,10,12],[23,8,17,10,9],[27,17,18,11,12]],
    'A darker olive reference tee supports muted utility dressing. This colour is not the separately owned khaki-olive waffle; similar green fields have little separation and actual construction is unconfirmed.',
  ],
  'reference-short:grey': [
    [[27,18,18,11,12],[23,10,17,9,9],[27,17,18,11,12],[26,15,18,10,12],[22,7,17,9,8]],
    'A plain pale-grey reference creates a quiet upper field. It has no confirmed ribs, and another pale field can erase the focal hierarchy; ownership and actual fit remain unconfirmed.',
  ],
  'layered:charcoal:charcoal': [
    [[20,7,17,10,7],[23,12,17,11,9],[20,6,17,10,7],[24,11,17,10,10],[25,16,17,11,11]],
    'The owned charcoal waffle outer covers smooth charcoal, so matching dark sleeves hide the reason for layering. Fine outer texture helps but cannot guarantee a clear boundary; real double-tee bulk is unknown.',
  ],
  'layered:charcoal:white': [
    [[28,19,18,11,14],[27,18,18,12,13],[28,18,18,11,13],[27,16,18,11,12],[25,13,17,11,10]],
    'The historical plain white outer frames charcoal sleeves graphically. The light torso leads but hides the inner front; it is not the owned white waffle and actual layering bulk remains unconfirmed.',
  ],
  'layered:charcoal:sand': [
    [[27,18,18,11,13],[28,17,18,12,13],[27,16,18,11,12],[24,12,17,10,10],[26,15,18,11,11]],
    'Warm sand leads inside a dark charcoal sleeve frame. This gives the reference outer a clear role, but similar earth or pale trouser fields need care and hidden inner material earns no extra texture credit.',
  ],
  'layered:charcoal:lilac': [
    [[25,17,17,10,12],[23,12,17,10,10],[25,16,17,10,11],[21,12,16,10,8],[23,11,17,10,9]],
    'A lilac reference torso and dark sleeves give a readable pastel frame. The palette needs a quiet base; an extra coloured or similarly pale field can distract, and material and actual bulk are unknown.',
  ],
  'layered:charcoal:red': [
    [[26,15,18,10,13],[25,14,18,11,12],[26,14,18,10,12],[22,11,17,10,9],[26,17,18,11,12]],
    'Brick red is the clear reference torso accent between dark sleeves. Another coloured area competes more easily than a neutral; the inner is mostly concealed and garment weight is unconfirmed.',
  ],
  'layered:charcoal:brown': [
    [[23,9,17,9,9],[21,12,17,9,5],[23,8,17,9,8],[24,10,17,10,9],[25,15,17,10,10]],
    'A plain brown reference outer and charcoal sleeves have a heavy, close-depth upper field. The added tee has limited visible payoff; brown with washed blue also remains conditional in this casual edit.',
  ],
  'layered:charcoal:olive': [
    [[24,11,18,10,11],[25,14,18,11,11],[24,10,18,10,10],[22,8,17,10,8],[26,16,18,11,12]],
    'Dark olive reference cloth and charcoal sleeves keep utility colours quiet but close in value. A second green field can weaken hierarchy; neither unconfirmed outer texture nor actual fit is assumed.',
  ],
  'layered:charcoal:grey': [
    [[27,18,18,11,13],[25,16,18,11,12],[27,17,18,11,12],[26,14,18,11,12],[23,10,17,10,9]],
    'Pale-grey reference cloth outlines the charcoal sleeves without a strong hue contest. Its plain surface cannot borrow ribbing; a similarly pale lower field makes the composition less decisive.',
  ],
  'layered:white:charcoal': [
    [[28,19,19,12,13],[27,18,19,13,13],[28,18,19,12,13],[27,16,19,12,12],[27,17,18,12,12]],
    'Owned charcoal waffle over white gives the preferred half-over-full silhouette a crisp sleeve outline. The outer texture is known, but two layers plus relaxed trousers still need real length and bulk checks.',
  ],
  'layered:white:white': [
    [[25,14,17,10,10],[25,13,17,11,10],[25,13,17,10,10],[26,14,17,10,11],[22,7,16,10,8]],
    'A historical white reference outer on white sleeves is clean but largely erases the visible layering boundary. Extra cloth is not a silhouette bonus, and this outer has no confirmed waffle construction.',
  ],
  'layered:white:sand': [
    [[28,18,19,11,14],[28,17,19,12,13],[28,17,19,11,13],[24,12,18,10,10],[26,13,18,11,11]],
    'Muted sand has a clear lighter white sleeve frame. The warm torso should lead; another earth or pale field can soften that hierarchy, while unknown reference cloth and double-tee bulk limit certainty.',
  ],
  'layered:white:lilac': [
    [[25,16,18,10,12],[23,11,18,10,10],[25,15,18,10,11],[21,11,17,10,8],[23,9,17,10,9]],
    'Lilac and white form soft reference upper blocks. Darker trousers give the clearest outline; a third pale or coloured field reduces focus and the reference outer cannot claim owned texture.',
  ],
  'layered:white:red': [
    [[28,18,19,11,14],[27,17,19,12,13],[28,17,19,11,13],[23,12,18,10,10],[27,17,19,11,13]],
    'White sleeves give brick red one dominant reference torso field. The accent works best with quieter support; a coloured base can compete and actual layer weight remains unconfirmed.',
  ],
  'layered:white:brown': [
    [[28,18,18,11,13],[23,15,18,10,5],[28,17,18,11,12],[25,13,18,11,11],[27,17,18,11,12]],
    'White sleeves separate a plain brown reference torso from the face and frame the layer. Brown/washed-blue remains conditional for the casual brief; clear sleeves do not automatically make it an elegant tailored outfit.',
  ],
  'layered:white:olive': [
    [[28,18,19,11,14],[27,17,19,12,13],[28,17,19,11,13],[23,10,18,10,9],[27,17,19,11,13]],
    'White sleeves make a darker olive reference torso readable. Muted utility colour has purpose, but a second olive field can erase hierarchy; this is not the separately owned khaki waffle.',
  ],
  'layered:white:grey': [
    [[25,14,18,10,11],[24,12,18,10,10],[25,13,18,10,10],[25,13,18,10,11],[22,7,17,10,8]],
    'Pale-grey reference cloth and white sleeves keep the layer quiet but close in value. A matching pale base gives little outline; material and true double-tee comfort are not established.',
  ],
  'layered:sand:charcoal': [
    [[28,18,19,12,13],[28,17,19,13,13],[28,17,19,12,12],[25,13,18,12,11],[28,17,19,12,12]],
    'The owned charcoal waffle outer gives warm sand sleeves a controlled accent role. Much inner cloth is hidden, so the sleeve colour and outer texture must justify the layer; actual bulk is unknown.',
  ],
  'layered:sand:white': [
    [[27,17,18,11,12],[27,16,18,12,12],[27,16,18,11,11],[24,12,17,10,10],[24,10,17,10,9]],
    'White reference cloth over sand sleeves is a restrained light/warm layer. There is less upper depth than a dark outer, and another pale or earth field can leave the hierarchy unresolved.',
  ],
  'layered:sand:sand': [
    [[25,12,17,10,10],[26,13,17,11,11],[25,11,17,10,9],[22,8,16,10,8],[25,12,17,10,10]],
    'Sand on sand gives a consistent warm field but hides sleeve separation. Without a verified texture difference, the extra reference outer adds bulk rather than a clear layering purpose.',
  ],
  'layered:sand:lilac': [
    [[20,12,17,9,9],[20,10,17,9,8],[20,11,17,9,8],[18,8,16,9,6],[20,9,16,9,7]],
    'A lilac reference torso and sand sleeves make two soft coloured claims without a decisive lead. Another pale or earthy field complicates them; colour compatibility alone does not establish a coherent layered edit.',
  ],
  'layered:sand:red': [
    [[24,14,18,10,11],[23,13,18,10,10],[24,13,18,10,10],[20,9,17,9,7],[24,15,18,10,11]],
    'Brick red and golden sand share warmth, but torso and sleeves can compete. A quiet base helps; an additional earth colour needs more control than a colour-wheel shortcut or hidden inner texture can provide.',
  ],
  'layered:sand:brown': [
    [[27,15,18,11,12],[22,13,18,10,5],[27,14,18,11,11],[24,10,17,11,9],[27,16,18,11,12]],
    'A darker brown reference torso gives sand sleeves an earth-tone order. It relies on value difference, not matching dyes; washed-blue casual styling retains the requested reservation and true fabric is unconfirmed.',
  ],
  'layered:sand:olive': [
    [[28,16,19,11,13],[28,16,19,12,13],[28,15,19,11,12],[23,9,17,10,8],[28,16,19,11,12]],
    'Olive reference cloth and sand sleeves can express muted earth/utility layering. The sleeves provide the lighter break; another olive field can merge with the torso, and actual fit is not established.',
  ],
  'layered:sand:grey': [
    [[26,16,18,11,12],[26,15,18,12,11],[26,15,18,11,11],[23,11,17,10,9],[23,9,17,10,8]],
    'A pale-grey reference torso cools the sand sleeves. Neither upper field is very deep, so lower value separation matters; the outer has no confirmed rib texture and layers may feel bulky.',
  ],
  'layered:lilac:charcoal': [
    [[26,18,19,12,13],[24,15,19,12,11],[26,17,19,12,12],[22,12,18,11,9],[25,16,19,12,11]],
    'Owned charcoal waffle contains lilac in the sleeves, creating one controlled cool accent. A further coloured field can distract; texture is known but actual sleeve length and layered bulk are not.',
  ],
  'layered:lilac:white': [
    [[25,16,18,10,12],[23,11,18,10,10],[25,15,18,10,11],[21,11,17,10,8],[22,8,17,10,8]],
    'The historical white outer makes a soft lilac sleeve frame. These pale upper blocks have limited depth, especially with a pale base; it is not the separately owned white-waffle composition.',
  ],
  'layered:lilac:sand': [
    [[20,12,17,9,9],[20,10,17,9,8],[20,11,17,9,8],[18,8,16,9,6],[19,8,16,9,7]],
    'Sand reference cloth and lilac sleeves mix soft warm and cool blocks without a clear lead. Adding pale or green trousers makes the edit harder to resolve; unconfirmed material cannot supply an assumed bridge.',
  ],
  'layered:lilac:lilac': [
    [[24,12,17,10,10],[23,10,17,10,9],[24,11,17,10,9],[21,10,16,9,8],[21,7,16,9,7]],
    'Lilac on lilac is a deliberate pastel field but largely conceals the layer boundary. The reference outer adds little visible structure, and a pale base leaves weak focal hierarchy.',
  ],
  'layered:lilac:red': [
    [[18,10,17,9,8],[18,9,17,9,7],[18,9,17,9,7],[16,7,16,8,5],[18,10,17,9,7]],
    'Brick-red reference cloth and lilac sleeves ask for two different colour accents. Without a quiet upper anchor, a further coloured base feels busy; texture or a polished photograph cannot fix that composition automatically.',
  ],
  'layered:lilac:brown': [
    [[21,13,17,10,10],[19,10,17,9,5],[21,12,17,10,9],[20,9,16,10,8],[22,13,17,10,9]],
    'A brown reference torso and pastel lilac sleeves are a harder earth/cool split to unify. There is no confirmed material bridge; washed-blue casual styling adds the stated reservation rather than earning elegance points.',
  ],
  'layered:lilac:olive': [
    [[22,14,18,10,11],[21,11,18,10,9],[22,13,18,10,10],[19,8,17,9,7],[22,13,18,10,10]],
    'Olive reference cloth and lilac sleeves can be expressive, but the earth/pastel split needs intention. Another green or pale field weakens the simple-accent hierarchy; real cloth and fit are unknown.',
  ],
  'layered:lilac:grey': [
    [[25,15,18,11,12],[23,10,18,10,9],[25,14,18,11,11],[22,11,17,10,9],[21,7,17,10,7]],
    'Pale grey and lilac form a soft cool reference layer. Similar values make the sleeve boundary subtle, especially over a pale base; this can be intentional but is not a crisp-contrast default.',
  ],
  'layered:red:charcoal': [
    [[28,18,19,12,13],[26,16,19,13,13],[28,17,19,12,12],[23,12,18,11,9],[27,17,19,12,12]],
    'Owned charcoal waffle keeps brick red in the sleeves as one accent. The known outer texture gives quiet interest, but a coloured trouser can compete and real two-top bulk is not verified.',
  ],
  'layered:red:white': [
    [[27,18,19,11,13],[26,16,19,12,12],[27,17,19,11,12],[22,12,18,10,9],[25,14,18,10,10]],
    'White reference cloth gives red sleeves a clear graphic role. The sleeve accent is stronger than neutral layering, so a coloured lower field can become excessive; ownership and outer texture are unconfirmed.',
  ],
  'layered:red:sand': [
    [[23,14,18,10,10],[22,12,18,10,9],[23,13,18,10,9],[19,8,17,9,6],[23,13,17,10,9]],
    'Sand reference cloth and red sleeves keep warmth together but create two noticeable upper fields. Another earth colour makes the hierarchy harder; hidden inner surface and unknown reference fabric earn no extra credit.',
  ],
  'layered:red:lilac': [
    [[18,11,17,9,8],[18,9,17,9,7],[18,10,17,9,7],[16,7,16,8,5],[18,9,17,9,7]],
    'Lilac reference cloth and brick-red sleeves compete for colour attention without a quiet torso anchor. Adding a third coloured or pale field does not resolve that split; actual fabric is unconfirmed.',
  ],
  'layered:red:red': [
    [[24,12,17,10,10],[23,11,17,11,9],[24,11,17,10,9],[20,9,16,9,7],[24,13,17,10,10]],
    'Red on red can be a deliberate statement, but it hides the sleeve boundary and leaves little tonal relief. A second coloured base increases visual activity; this reference outer is not a known owned garment.',
  ],
  'layered:red:brown': [
    [[24,13,18,11,11],[21,11,18,10,5],[24,12,18,11,10],[22,9,17,10,8],[25,14,18,11,11]],
    'A brown reference torso and brick-red sleeves share earthy warmth but make a heavy upper half. Clearer values help; washed-blue casual styling is reserved in this edit and actual outer texture is unknown.',
  ],
  'layered:red:olive': [
    [[22,13,18,10,10],[21,11,18,10,9],[22,12,18,10,9],[18,8,17,9,6],[23,13,18,10,10]],
    'Olive reference cloth against red sleeves creates a pronounced two-colour statement. Neither fine detail nor another green field makes it restrained; it needs more intentional hierarchy than a neutral outer.',
  ],
  'layered:red:grey': [
    [[27,17,19,11,13],[25,15,19,11,12],[27,16,19,11,12],[23,11,18,10,9],[24,11,18,10,9]],
    'A pale-grey reference torso gives red sleeves a neutral frame. A quiet base helps preserve one accent; another pale field softens the layer shape and actual cloth and fit remain unknown.',
  ],
  'layered:brown:charcoal': [
    [[24,11,18,13,11],[23,14,18,12,8],[24,10,18,13,10],[25,12,18,12,11],[26,16,18,13,12]],
    'Owned charcoal waffle hides most of the brown Henley front; visible brown sleeves are a smaller accent than a whole brown torso. Two textured tops can add bulk, and washed blue remains a more cautious casual choice here.',
  ],
  'layered:brown:white': [
    [[28,18,19,13,14],[25,15,19,12,9],[28,17,19,13,13],[26,14,18,12,12],[25,12,18,12,10]],
    'A historical white outer frames the warm waffle sleeves clearly, but conceals the Henley front. A neutral torso moderates the brown accent; that does not make washed-blue casual dressing equivalent to tailored blue/brown.',
  ],
  'layered:brown:sand': [
    [[28,16,19,13,13],[25,14,19,12,7],[28,15,19,13,12],[24,10,18,12,9],[28,16,19,13,12]],
    'A sand reference torso and cocoa waffle sleeves make an earth-tone order with visible cuff texture. They hide the Henley neckline and can feel heavy; the washed-blue casual reservation still applies.',
  ],
  'layered:brown:lilac': [
    [[21,13,17,11,10],[19,10,17,10,5],[21,12,17,11,9],[20,9,16,10,8],[22,12,17,11,9]],
    'A lilac reference torso over cocoa waffle sleeves mixes pastel and earth without an obvious lead. Cuff texture helps but cannot unify every colour split, and the interesting Henley front is concealed.',
  ],
  'layered:brown:red': [
    [[24,14,18,12,11],[21,11,18,11,6],[24,13,18,12,10],[21,9,17,11,8],[25,14,18,12,11]],
    'Brick-red reference cloth and cocoa waffle sleeves share warmth but make a dense upper field. More coloured areas compete and the outer hides the Henley; actual double-texture bulk is unverified.',
  ],
  'layered:brown:brown': [
    [[25,11,17,12,10],[21,11,17,10,4],[25,10,17,12,9],[24,9,17,11,8],[26,15,17,12,11]],
    'Plain brown over brown waffle is tactile but close in value and hides the Henley front. More cloth is not an improvement by itself; brown with washed blue is especially conditional for this casual brief.',
  ],
  'layered:brown:olive': [
    [[27,14,19,13,13],[24,13,19,12,8],[27,13,19,13,12],[22,8,17,12,8],[28,16,19,13,12]],
    'Olive reference cloth and brown waffle sleeves share an earthy utility direction. Similar depths and a third earth field can become muddy; the brown accent is smaller than a torso but washed blue still needs care.',
  ],
  'layered:brown:grey': [
    [[27,17,19,13,13],[25,14,19,12,9],[27,16,19,13,12],[26,13,18,12,11],[24,10,18,12,9]],
    'A pale-grey reference torso frames warm waffle sleeves with value and surface contrast. The Henley front remains hidden and pale lower fields can dilute the frame; no fit or outer texture is assumed.',
  ],
  'layered:olive:charcoal': [
    [[25,12,19,13,12],[26,15,19,13,12],[25,11,19,12,11],[22,8,18,12,8],[27,17,19,13,12]],
    'Owned charcoal waffle and withdrawn olive-ribbed sleeves form a quiet historical utility study. Close upper depths need cuff texture to separate them; the withdrawn inner is not restored to inventory by this score.',
  ],
  'layered:olive:white': [
    [[28,18,19,13,14],[27,17,19,13,13],[28,17,19,13,13],[23,10,18,12,9],[25,12,18,12,10]],
    'A historical white outer frames withdrawn dark-olive ribbed sleeves. Most inner texture is concealed, and a similar green lower field weakens hierarchy; neither garment ownership nor real fit is inferred.',
  ],
  'layered:olive:sand': [
    [[28,16,19,13,13],[28,16,19,13,13],[28,15,19,12,12],[23,9,18,12,8],[28,16,19,12,12]],
    'A sand reference torso and withdrawn olive ribs make restrained earth layering with lighter sleeve contrast. Another green field can blur the structure; the score is historical/reference, not an owned recommendation.',
  ],
  'layered:olive:lilac': [
    [[22,14,18,11,11],[21,11,18,11,9],[22,13,18,11,10],[19,8,17,10,7],[22,12,18,11,9]],
    'Lilac reference cloth and withdrawn olive sleeves give an unusual pastel/earth split. It is less immediately unified than a neutral torso, and another olive field adds complexity rather than a skin-tone rule.',
  ],
  'layered:olive:red': [
    [[22,13,18,11,10],[21,11,18,11,9],[22,12,18,11,9],[18,8,17,10,6],[23,13,18,11,10]],
    'A red reference torso and withdrawn olive ribs both claim colour attention. Fine sleeve texture cannot quiet the opposition automatically; a further green field makes this historical study more demanding.',
  ],
  'layered:olive:brown': [
    [[27,14,19,12,12],[23,12,18,11,5],[27,13,19,12,11],[22,8,17,11,8],[28,16,19,12,12]],
    'Brown reference cloth and withdrawn olive ribs support earthy layering but share close depth. The actual inner is not owned, and the brown/washed-blue casual reservation prevents a generic warm-cool bonus.',
  ],
  'layered:olive:olive': [
    [[25,11,18,12,11],[26,13,18,12,11],[25,10,18,12,10],[21,6,17,11,7],[27,16,18,12,12]],
    'Olive over withdrawn olive ribs makes a consistent but indistinct upper field. Matching torso and sleeves hide the reason for layering; similar green trousers further reduce separation and ownership stays historical.',
  ],
  'layered:olive:grey': [
    [[28,17,19,13,13],[27,16,19,13,12],[28,16,19,12,12],[24,11,18,12,9],[24,10,18,12,9]],
    'A pale-grey reference torso frames darker withdrawn olive sleeves. Cuff texture supports the quiet palette, but a pale base softens the outline and neither current ownership nor actual fit is established.',
  ],
  'layered:grey:charcoal': [
    [[28,19,19,14,13],[26,16,19,14,12],[28,18,19,13,12],[26,14,19,13,12],[26,15,18,13,11]],
    'Owned charcoal waffle and pale ribbed sleeves make a clear near-achromatic outline. Much inner ribbing is hidden, so the visible cuffs and outer texture must justify extra bulk; real dimensions remain unknown.',
  ],
  'layered:grey:white': [
    [[25,14,18,12,11],[24,11,18,11,9],[25,13,18,12,10],[25,13,18,11,11],[22,7,17,11,8]],
    'Historical white cloth and silver ribs are refined but close in value. Fine sleeve texture does more work than a colour break, especially over pale trousers; the reference outer is not owned white waffle.',
  ],
  'layered:grey:sand': [
    [[27,16,19,12,12],[26,14,19,12,11],[27,15,19,12,11],[23,10,18,11,9],[24,10,18,11,9]],
    'Warm sand reference cloth gains cool pale ribbed sleeves. Both upper fields stay restrained, but a pale or neighbouring earth base reduces depth and much of the inner surface is concealed.',
  ],
  'layered:grey:lilac': [
    [[25,14,18,11,11],[23,10,18,11,9],[25,13,18,11,10],[21,10,17,10,8],[21,7,17,10,7]],
    'Lilac reference cloth and silver ribs make a soft cool layer. Similar upper values need a definite supporting base; pale or extra coloured trousers weaken focus and actual layer bulk is unverified.',
  ],
  'layered:grey:red': [
    [[28,18,19,12,14],[26,15,19,12,12],[28,17,19,12,13],[23,11,18,11,9],[25,13,18,11,10]],
    'Brick-red reference cloth is framed by pale ribbed sleeves, keeping one upper accent. A coloured base can compete and pale trousers can dilute the frame; the inner front is mostly hidden.',
  ],
  'layered:grey:brown': [
    [[27,17,19,12,13],[23,13,19,11,5],[27,16,19,12,12],[25,12,18,11,10],[25,13,18,11,10]],
    'Brown reference cloth gains a lighter silver sleeve boundary. Its warm/cool contrast is deliberate, but hidden ribs earn limited credit and washed-blue casual styling retains the stated brown reservation.',
  ],
  'layered:grey:olive': [
    [[28,17,19,12,13],[27,16,19,12,12],[28,16,19,12,12],[23,9,18,11,8],[25,13,18,11,10]],
    'Olive reference cloth with silver ribs is a readable earth-and-light-sleeve construction. Another olive field can merge with the torso and a pale base softens the frame; actual fit remains unknown.',
  ],
  'layered:grey:grey': [
    [[24,12,17,12,10],[23,10,17,11,9],[24,11,17,12,9],[24,11,17,11,10],[21,6,16,11,7]],
    'Grey reference cloth on silver ribs retains cuff texture but erases much of the sleeve boundary. An extra layer has limited visible payoff, especially with pale trousers; known inner ribs do not prove outer texture.',
  ],
  'layered:white:light-olive': [
    [[28,18,19,13,13],[27,17,19,13,12],[28,17,19,13,12],[23,10,18,12,9],[27,17,19,13,12]],
    'The owned muted khaki-olive waffle outer and white sleeves make readable utility layering. Crossed V stitching is a small detail below a crew neck, not a V-neck opening. Similar green fields and actual layer bulk need care.',
  ],
  'layered:lilac:cloud-white': [
    [null,[27,16,18,14,13],null,null,[24,10,17,13,9]],
    'Owned white waffle leads over lilac sleeves, not a historical plain-white reference. The light sleeve/torso palette has limited value separation; pale denim can make it softer still and actual fabric bulk is unknown.',
  ],
};

export const reviewBottomNotes: Record<ReviewBottom, string> = {
  'black-cargos': 'Black straight-leg utility trousers supply a dark base and pocket detail; do not score invented extra model pockets or assume formal construction.',
  'blue-jeans': 'Washed blue wide-leg denim is a lighter, cool casual field, not navy tailored wool. Wash, real hem length and volume matter; a generic warm-cool label is not sufficient.',
  'deep-charcoal-cargos': 'The same cargo design is lighter very dark grey, not black. This exact colour can merge with charcoal or cocoa above; its utility construction remains casual and the artwork is not created.',
  'olive-cargos': 'The muted olive-green cargo base is a separate mid-depth coloured field. Earthy upper colours can merge and red/pastel accents can compete; actual cloth and construction are approximate and the artwork is not created.',
  'light-grey-jeans': 'Light-grey plain denim is pale and low in saturation, not washed blue. It can frame dark accents but soften white/pastel boundaries; fabric and fit remain unknown and the artwork is not created.',
};
