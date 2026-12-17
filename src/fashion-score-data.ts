import type { ShortSleeveColor } from './wardrobe';

export const scoreEdition = {
  version: 'valet-fashion-v8-white-waffle-editorials',
  reviewed: '2026-12-18',
  reviewer: 'Copilot / gpt-6.1-sol',
  evidence: 'The owner supplied a white waffle half sleeve, confirmed all supplied half sleeves have waffle texture, and requested white over lilac for the blue-denim gallery lead instead of dark tops over denim. Exactly that new layer and four standalone white hem/trouser options receive new authored assessments; historical component points remain unchanged. Paired clean/cover scenes use a distinct fictional Indian adult model per style family. Application qualification and deployment observation remain owner-deferred. Set lighting, scenery, typography and model appearance earn no points. No exact garment reconstruction or actual-wear fit evidence.',
  source: 'Historical component reviews originate in f44213d45f98a0f2b8a7d0b3ae62e4013d732b7f and later hem/cloth corrections. editorial-scenes.json records the earlier 52 rooms; editorial-covers.json records 57 recreated clean/cover pairs, including five new white-waffle compositions. Earlier points remain unchanged; four standalone white hem/trouser reviews and one white-over-lilac denim review are new subjective assessments. Models, sets and typography earn no points. No personal rating or saved key is migrated.',
} as const;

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
type HistoricalColor = Exclude<ShortSleeveColor, 'light-olive' | 'cloud-white'>;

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
