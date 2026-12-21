import { scoreBadge, scoreEdition } from './fashion-score';
import { outfitCombinations, type Outfit } from './wardrobe';

export type ColourContext = 'casual' | 'smart' | 'formal' | 'all';
export const colourContexts = { casual: 'Relaxed casual', smart: 'Smart casual', formal: 'Tailored / elegant', all: 'All contexts' } as const;
export const colourSources = [
  { id: 'undertone', title: 'Healthline: skin undertones', date: '29 May 2024', url: 'https://www.healthline.com/health/beauty-skin-care/skin-undertones', scope: 'Depth and undertone are different; darker skin can have cool undertones. Personal preference outranks a colour chart. Not a clinical test of outfit quality.' },
  { id: 'capsule', title: 'Permanent Style: a complete capsule wardrobe', date: '17 June 2020', url: 'https://www.permanentstyle.com/2020/06/a-complete-capsule-wardrobe.html', scope: 'Mid-blue jeans are paired with brown, green and cream. Editorial counterexample to a universal brown/blue ban, not approval of every brown tee and denim wash.' },
  { id: 'tailoring', title: 'Permanent Style: blue and brown suit combinations', date: '18 July 2012', url: 'https://www.permanentstyle.com/2012/07/blue-and-brown-suit-combinations.html', scope: 'Blue/brown tailoring examples. A tailored palette does not turn a Henley and washed jeans into formalwear.' },
  { id: 'formality', title: 'Permanent Style: structured jackets with jeans', date: '16 July 2025', url: 'https://www.permanentstyle.com/2025/07/can-you-wear-structured-jackets-with-jeans.html', scope: 'Construction, material, cut and finish change formality; hue names alone cannot determine whether an outfit works.' },
  { id: 'contrast', title: 'MR PORTER: colour and dark skin', date: '16 April 2021', url: 'https://www.mrporter.com/en-ca/journal/fashion/ask-mrp-dark-skin-tone-style-clothes-bold-colour-matching-1825240', scope: 'Stylist suggestions: light neutrals, pastels, jewel tones and one focal colour. Indexed extract reviewed; direct page returned403. Its blanket avoid-brown advice is not adopted as a rule.' },
] as const;

type Palette = {
  id: string; title: string; context: Exclude<ColourContext, 'all'>;
  colours: readonly (readonly [string, string])[];
  why: string; watch: string; sources: readonly string[]; outfit?: Outfit;
};
export const colourPalettes: readonly Palette[] = [
  { id: 'white-black', title: 'Cloud white + black', context: 'casual', colours: [['Cloud white', '#eeeef0'], ['Black', '#292b2c']],
    why: 'A clear light-dark break gives one uncomplicated focal area. Try white or off-white near the face and judge the actual cloth in daylight, not a skin-tone rule.',
    watch: 'Large loose pieces still need a deliberate hem. Black cargo pockets make this utility casual, not formal.', sources: ['undertone', 'contrast'], outfit: { topId: 'white-tee', bottomId: 'black-cargos' } },
  { id: 'white-blue', title: 'White waffle + washed blue', context: 'casual', colours: [['White waffle', '#f0efeb'], ['Washed blue', '#7890a8']],
    why: 'A light neutral top lets washed denim stay quiet. Waffle adds restrained texture without requiring another coloured layer.',
    watch: 'Pale denim gives softer separation than black; check the real wash and oversized hem length.', sources: ['capsule', 'contrast'], outfit: { topId: 'white-half-sleeve', bottomId: 'blue-jeans' } },
  { id: 'brick-black', title: 'Brick red + black', context: 'casual', colours: [['Brick red', '#b73540'], ['Black', '#292b2c']],
    why: 'One warm, stronger colour leads above a neutral base. This is a useful starting point for a richer accent near medium-to-deep complexions, not a guarantee for every undertone.',
    watch: 'Keep other large areas quiet. A very vivid red and loud accessories could compete; those accessories are not inventory.', sources: ['contrast', 'undertone'], outfit: { topId: 'red-tee', bottomId: 'black-cargos' } },
  { id: 'lilac-black', title: 'Lilac + black', context: 'casual', colours: [['Lilac', '#d3bfdd'], ['Black', '#292b2c']],
    why: 'Black gives a soft pastel a strong clothing boundary. Pastels are an option on deeper skin, not something to ban because of an ethnicity label.',
    watch: 'Try the actual lilac beside your face in neutral daylight. The generated swatch cannot establish its dye or your undertone.', sources: ['contrast', 'undertone'], outfit: { topId: 'lilac-tee', bottomId: 'black-cargos' } },
  { id: 'silver-black', title: 'Silver grey + black', context: 'casual', colours: [['Silver grey', '#c9cbcd'], ['Black', '#292b2c']],
    why: 'Light ribs against dark utility trousers supply both surface detail and value separation without two competing hues.',
    watch: 'This is deliberately restrained, not automatically dull. Keep the fine ribbing visible rather than adding an unnecessary outer.', sources: ['formality'], outfit: { topId: 'grey-ribbed', bottomId: 'black-cargos' } },
  { id: 'olive-black', title: 'Muted khaki olive + black', context: 'casual', colours: [['Khaki olive', '#71664f'], ['Black', '#292b2c']],
    why: 'An earthy upper field and black cargos share an understated utility language. Waffle and crossed collar stitching add quiet detail.',
    watch: 'Close depth can hide the waist break. This olive is a different colour from cocoa brown; it does not inherit the brown/blue reservation.', sources: ['capsule', 'formality'], outfit: { topId: 'olive-half-sleeve', bottomId: 'black-cargos' } },
  { id: 'white-olive', title: 'Cloud white + olive green', context: 'casual', colours: [['Cloud white', '#eeeef0'], ['Olive green', '#737653']],
    why: 'White leaves the muted cargo colour as the only earth-tone field. The lighter top separates clearly from the mid-depth trousers.',
    watch: 'Owned pieces, but this exact editorial photograph is not created. The score is a metadata-led assessment, not visual or fit verification.', sources: ['capsule', 'contrast'], outfit: { topId: 'white-tee', bottomId: 'olive-cargos' } },
  { id: 'white-lilac-blue', title: 'White + lilac + washed blue', context: 'casual', colours: [['White waffle', '#f0efeb'], ['Lilac sleeves', '#d3bfdd'], ['Washed blue', '#7890a8']],
    why: 'The white outer leads, lilac sleeves supply a small accent, and blue stays muted. This keeps the requested half-over-full construction readable.',
    watch: 'Three pale fields can become indistinct. Real layer bulk and sleeve length remain unknown; layering does not automatically improve a score.', sources: ['contrast', 'formality'], outfit: { topId: 'lilac-tee', bottomId: 'blue-jeans', layered: true, shortSleeveColor: 'cloud-white' } },
  { id: 'navy-ecru', title: 'Navy knit + ecru trousers', context: 'smart', colours: [['Navy', '#23344c'], ['Ecru', '#e7dfcb']],
    why: 'A dark, quiet upper field and a light neutral base make a controlled starting point for more polished casual dressing.',
    watch: 'Palette example, not owned inventory. Knit gauge, trouser cut and finish determine polish; ecru denim remains casual.', sources: ['capsule', 'formality'] },
  { id: 'burgundy-grey', title: 'Burgundy + mid grey', context: 'smart', colours: [['Burgundy', '#652c3c'], ['Mid grey', '#858783']],
    why: 'One deep accent can sit against a quieter grey without competing saturated fields. Try the actual burgundy near the face rather than assuming all deeper skin has warm undertones.',
    watch: 'Palette example only. Very dark grey may merge with the burgundy; this is not a review of a garment you own.', sources: ['undertone', 'contrast', 'formality'] },
  { id: 'emerald-cream', title: 'Deep green + cream', context: 'smart', colours: [['Deep green', '#235649'], ['Cream', '#e9e1d0']],
    why: 'A richer green can provide one focal colour while cream supplies a lighter supporting field. Jewel tones are options, not obligations.',
    watch: 'Palette example only. A highly saturated green is a stronger statement; check its actual intensity and cloth finish.', sources: ['contrast', 'undertone'] },
  { id: 'navy-grey-white', title: 'Navy + grey + white', context: 'formal', colours: [['Navy', '#23344c'], ['Mid grey', '#858783'], ['White shirt', '#f0efeb']],
    why: 'Restrained tailoring lets construction and a clean shirt frame carry the outfit. A limited palette makes the intended hierarchy easy to read.',
    watch: 'Requires appropriate tailored pieces; these are not owned garments. Dress-code details matter, and this is not black-tie guidance.', sources: ['capsule', 'formality'] },
  { id: 'brown-blue-tailored', title: 'Chocolate tailoring + pale blue', context: 'formal', colours: [['Chocolate', '#584334'], ['Pale blue', '#bbcddd'], ['White accent', '#eeeef0']],
    why: 'A dark brown tailored field with a pale blue shirt gives a clear value hierarchy. Menswear editors document this elegant pairing.',
    watch: 'This is not the same composition as a brown casual Henley with washed wide-leg jeans. Tailored examples do not grant the casual outfit a high score.', sources: ['tailoring', 'formality'] },
  { id: 'charcoal-blue', title: 'Charcoal tailoring + pale blue', context: 'formal', colours: [['Charcoal', '#444649'], ['Pale blue', '#bbcddd']],
    why: 'A cool, pale shirt separates from darker tailoring without requiring a vivid second accent.',
    watch: 'Palette example only. Smooth wool and structured trousers differ from charcoal tees, utility cargos and distressed denim.', sources: ['capsule', 'formality'] },
];

const citations = (ids: readonly string[]) => ids.map(id => {
  const source = colourSources.find(source => source.id === id);
  if (!source) throw new Error(`Unknown colour-guide source: ${id}`);
  return `<a href="${source.url}" target="_blank" rel="noopener noreferrer">${source.title}</a>`;
}).join(' · ');

export function colourGuideView(context: ColourContext): string {
  const palettes = colourPalettes.filter(palette => context === 'all' || palette.context === context);
  return `<header class="tool-intro"><p class="eyebrow">08 / COLOUR, NOT COLOUR RULES</p><h3>Colour, with context.</h3>
    <p>A menswear starting guide for medium-to-deep complexions, including what is often called dusky skin in India. Indian men do not share one skin tone or undertone. No skin, ethnicity or body is scored here.</p>
    <p>These are researched editorial starting points, not every possible good combination. Undertone, clothing contrast, saturation, cloth and occasion matter. Your taste wins; no photograph is uploaded or skin analysis performed.</p></header>
    <label class="colour-context">Dress context<select id="colour-context">${Object.entries(colourContexts).map(([id, label]) => `<option value="${id}"${context === id ? ' selected' : ''}>${label}</option>`).join('')}</select></label>
    <h4>Start with these ${palettes.length} palettes</h4>
    <div class="colour-palettes">${palettes.map(palette => `<article class="colour-palette" data-palette="${palette.id}">
      <h4>${palette.title}</h4><div class="swatches">${palette.colours.map(([label, colour]) => `<span><i style="background:${colour}" aria-hidden="true"></i>${label}</span>`).join('')}</div>
      <p><strong>Why try it:</strong> ${palette.why}</p>
      ${palette.outfit ? `<p>Exact owned selection / current casual editorial assessment</p>${scoreBadge(palette.outfit, true)}` : '<p>Illustrative palette / not an owned outfit / no garment score</p>'}
      <details class="tool-details"><summary>Styling notes &amp; sources</summary><p><strong>Watch for:</strong> ${palette.watch}</p><p class="colour-citations">Research basis, not endorsement of this exact outfit: ${citations(palette.sources)}</p></details></article>`).join('')}</div>
    <details class="tool-details"><summary>Colour notes, scoring &amp; research</summary><h4>Brown and blue: context, not a ban</h4>
    <p>This wardrobe edit treats cocoa brown with washed blue as conditional for casual wear after the requested correction. The older 92/100 Henley rating was too confident for that brief. The current score reflects the casual reservation, not a claim that the hues cannot coexist.</p>
    <p>Research also documents mid-blue jeans with brown and blue/brown tailoring. Shade, wash, texture and cut change the result. Brown tailoring with a pale blue shirt is not equivalent to a brown Henley with washed denim. ${citations(['capsule', 'tailoring'])}</p>
    <h4>When a palette needs more care</h4>
    <p>Pale lilac with light-grey denim or pale blue has a soft boundary. It can be deliberate, but is not a strong-contrast default. Try a darker neutral if you want more definition.</p>
    <p>Charcoal with black can merge at the waist. Texture and a visible hem break can help; dark tonal dressing is not inherently wrong. Red with lilac or several strong accents needs a clear lead rather than a colour-wheel slogan.</p>
    <p>White and pastels are not banned on deeper skin; neither are earth tones compulsory. If a near-face colour feels too close to your complexion, compare a lighter or darker shade. Do not equate lighter-looking skin with a better outfit.</p>
    <h4>A useful daylight comparison</h4>
    <p>Hold white and off-white, then a muted warm and cool colour, near your face in the same indirect daylight. Decide which effect you prefer. This is a practical comparison, not a reliable undertone diagnosis; phone white balance and room lighting can mislead. ${citations(['undertone'])}</p>
    <h4>What the refreshed scores cover</h4>
    <p>${outfitCombinations().length} selectable and historical outfit identities have versioned assessments: the base review is ${scoreEdition.version}, with separately dated new-garment additions shown in each breakdown. Five authored components assess colour, value, silhouette, texture and casual coherence. New trouser colours receive their own points; missing artwork is still missing.</p>
    <p>Scores are subjective metadata-led judgments, not scientifically accurate percentages or skin-specific predictions. Similar numbers are not meaningful precision. Your 1-5 ratings, saved keys, ownership and recommendation eligibility are separate and unchanged.</p>
    <h4>Sources and limits / reviewed 19 December 2026</h4>
    ${colourSources.map(source => `<p><a href="${source.url}" target="_blank" rel="noopener noreferrer">${source.title}</a> / ${source.date}. ${source.scope}</p>`).join('')}
    <p>The palette recipes and current component scores are VALET editorial synthesis, not numbers supplied or validated by these sources. No exact personal colouring or actual-wear review is claimed.</p></details>`;
}
