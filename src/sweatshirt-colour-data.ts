import type { OnboardedEntry } from './garment-onboarding';
import colours from './sweatshirt-colours.json' with { type: 'json' };

type Judgment = [bottomId: string, points: number[], title: string, palette: string];
const judgments: Record<string, Judgment[]> = {
  'burgundy-sweatshirt': [
    ['black-cargo-joggers', [26, 16, 17, 12, 14], 'Berry after sunset', 'Deep wine burgundy is the sole coloured field above black; nearby dark values soften the waist boundary despite the clear hue focus.'],
    ['grey-cargo-joggers', [27, 18, 17, 12, 14], 'Wine and silver air', 'Dark berry above lighter neutral grey gives clear separation; the pale legs rather than the darker torso carry the strongest light focus.'],
    ['beige-cargo-joggers', [27, 19, 17, 12, 14], 'Claret and parchment', 'Deep burgundy and pale warm beige make a deliberate rich-to-light ladder; prominent pale utility pockets can compete with the wine torso.'],
    ['brown-cargo-joggers', [22, 12, 17, 12, 12], 'Berry over cocoa', 'Wine-red and cocoa are close warm dark fields; the red undertone gives character, but little value contrast defines the waist.'],
    ['indigo-cargo-jeans', [22, 12, 17, 13, 12], 'Wine on midnight blue', 'Deep berry and indigo create a subdued red-blue relationship, not complementary colours; close depths weaken the focal hierarchy and the owner favours lighter tops over denim.'],
    ['black-cargos', [26, 16, 17, 13, 14], 'Claret on black denim', 'Wine burgundy supplies one controlled hue over black denim; the near-dark values depend on real knit-versus-denim separation rather than studio lighting.'],
    ['deep-charcoal-cargos', [25, 14, 17, 13, 13], 'Berry and graphite', 'Muted berry against deep neutral charcoal is restrained rather than loud; close values leave the ribbed hem less decisively framed than a pale top.'],
    ['olive-cargos', [24, 15, 17, 13, 13], 'Claret and olive utility', 'Dark wine-red and lighter yellow-olive make two earthy accents; the hue contrast has character but neither field is a neutral supporting frame.'],
    ['beige-pleated-joggers', [27, 19, 17, 11, 14], 'Wine above chalk folds', 'Burgundy anchors pale beige with a clear dark-to-light order; the bright open-leg lower field shares focus instead of making the torso automatically dominant.'],
    ['black-pleated-joggers', [26, 16, 17, 11, 14], 'Claret, drawn straight', 'Wine-red gives a single subdued accent over black; close dark values make the long pintucks less visible and leave the hem boundary quiet.'],
    ['navy-blue-pleated-joggers', [22, 11, 17, 11, 12], 'Two midnight colours', 'Dark berry and very deep navy remain two distinct hues but nearly one value; neither establishes a strong focal field without verified cloth contrast.'],
    ['olive-green-pleated-joggers', [23, 12, 17, 11, 12], 'Wine and forest dusk', 'Burgundy and dark olive make a subdued red-green tension; similarly deep fields can become muddy rather than an automatically harmonious earth palette.'],
    ['brown-pleated-joggers', [23, 14, 17, 11, 12], 'Berry and warm creases', 'Deep berry above lighter muted brown offers a modest value step; warm undertones relate, but the palette remains quieter than burgundy with beige.'],
    ['grey-pleated-joggers', [27, 18, 17, 11, 14], 'Claret in grey lines', 'Dark wine above medium grey gives the coloured torso a neutral counterweight; the brighter trouser creases also attract attention below the waist.'],
    ['reddish-brown-carpenter-jeans', [21, 11, 17, 12, 12], 'Two red-earth registers', 'Wine burgundy and reddish-brown denim repeat related red warmth at close depths; the utility details cannot by themselves repair an indistinct colour hierarchy.'],
    ['olive-green-carpenter-jeans', [23, 12, 16, 12, 13], 'Claret on broad olive', 'Deep berry and dark olive provide restrained red-green character, but the darker wide lower field and close values leave the overall hierarchy subdued.'],
    ['blue-grey-carpenter-jeans', [25, 15, 17, 12, 13], 'Berry over slate', 'Warm berry against muted blue-grey gives a restrained temperature break; the slate legs are a second cool field, not a fully neutral black frame.'],
  ],
  'light-green-sweatshirt': [
    ['black-cargo-joggers', [28, 19, 17, 12, 14], 'Pistachio in an ink frame', 'Pale low-chroma green leads clearly above black; the soft yellow-green stays the sole coloured field rather than competing with another accent.'],
    ['grey-cargo-joggers', [25, 13, 17, 12, 13], 'Sage in grey air', 'Pale green and light grey make a gentle coloured-neutral pair; similar light values blur the waist boundary despite their small warm-cool distinction.'],
    ['beige-cargo-joggers', [25, 13, 17, 12, 13], 'Pistachio and oatmeal', 'Light green and pale warm beige suggest quiet earth tones; both fields are light and their modest temperature difference does most of the separating work.'],
    ['brown-cargo-joggers', [28, 19, 17, 12, 14], 'Sage above cocoa', 'Pale green over deep warm brown establishes a clear upper light focus; subdued green and earthy brown relate without needing a saturated accent.'],
    ['indigo-cargo-jeans', [28, 19, 17, 13, 14], 'Green light on indigo', 'Pale muted green supplies a clear lighter top above deep indigo; the restrained second blue hue supports rather than overwhelms the owner-directed light-top denim preference.'],
    ['black-cargos', [28, 19, 17, 13, 14], 'Sage and black utility', 'Pale green becomes a calm upper light field above black denim; strong value separation clarifies the composition without requiring high colour saturation.'],
    ['deep-charcoal-cargos', [27, 18, 17, 13, 14], 'Pistachio over graphite', 'Light green leads above deep charcoal with a softer dark frame than black; the controlled green remains the only clear hue accent.'],
    ['olive-cargos', [25, 16, 17, 13, 13], 'Two green temperatures', 'Pale cool-leaning green and medium yellow-olive make a related green ladder, not a matched set; the warmer trousers introduce some competing colour.'],
    ['beige-pleated-joggers', [25, 13, 17, 11, 13], 'Sage and pale folds', 'Pale green against light beige is intentionally soft; close light values make the long front creases more important than a sharp waist boundary.'],
    ['black-pleated-joggers', [28, 19, 17, 11, 14], 'Green light, black lines', 'A pale green crew over black open-leg joggers has a decisive light-to-dark order; the low chroma keeps the effect gentle rather than graphic neon.'],
    ['navy-blue-pleated-joggers', [28, 19, 17, 11, 14], 'Sage over deep navy', 'Light muted green and very dark navy make a clear upper focus with restrained cool colour character; the navy is still a second hue, not black.'],
    ['olive-green-pleated-joggers', [26, 18, 17, 11, 14], 'Pale sage, forest lines', 'Pale green above deep olive creates a readable tonal green ladder; different green temperatures keep it from being a confidently exact matching set.'],
    ['brown-pleated-joggers', [27, 18, 17, 11, 14], 'Pistachio and walnut folds', 'Pale green leads above medium warm brown with clear value and temperature order; the earthy pairing remains restrained rather than saturated.'],
    ['grey-pleated-joggers', [26, 16, 17, 11, 13], 'Sage and silver creases', 'Light green above medium grey has more value separation than the pale-grey cargo option; its quiet colour still gives only a gentle focal accent.'],
    ['reddish-brown-carpenter-jeans', [27, 18, 17, 12, 14], 'Green light on red earth', 'Pale green above deeper reddish-brown denim has a clear upper light focus; the muted red-green relationship carries character without claiming exact complementary dyes.'],
    ['olive-green-carpenter-jeans', [27, 19, 16, 12, 14], 'Sage above broad forest', 'Pale green leads above dark wide olive legs in a readable green value ladder; lower-leg volume shares attention with the lighter torso.'],
    ['blue-grey-carpenter-jeans', [27, 18, 17, 12, 14], 'Pistachio over slate denim', 'Pale yellow-green and deeper cool blue-grey have a clear light-to-dark order; muted chroma prevents the two hue fields becoming equally loud.'],
  ],
  'navy-blue-sweatshirt': [
    ['black-cargo-joggers', [23, 11, 17, 12, 12], 'Navy after hours', 'Dark navy over black forms an intentionally quiet cool column; low value separation and restrained hue leave no strong torso focus.'],
    ['grey-cargo-joggers', [27, 19, 17, 12, 14], 'Navy and silver ground', 'Deep navy above lighter grey gives a crisp cool-neutral boundary; the trousers carry the light focus rather than making the dark top appear brighter.'],
    ['beige-cargo-joggers', [28, 19, 17, 12, 14], 'Midnight and pale sand', 'Deep cool navy and pale warm beige have a clear temperature and value hierarchy; bright lower pockets can compete with the upper silhouette.'],
    ['brown-cargo-joggers', [24, 14, 17, 12, 13], 'Midnight over cocoa', 'Cool navy and warm brown make a subdued temperature contrast; both remain dark, so the waist boundary depends on unverified finish separation.'],
    ['indigo-cargo-jeans', [20, 10, 17, 13, 11], 'Two indigo depths', 'Navy and deep indigo repeat cool blue at similar values; the sweatshirt loses separation from denim and opposes the owner-directed lighter-top denim edit.'],
    ['black-cargos', [23, 11, 17, 13, 12], 'Midnight on black denim', 'Dark navy against black denim is a deliberate near-tonal study; the hue distinction is subtle and real texture must supply much of the separation.'],
    ['deep-charcoal-cargos', [25, 15, 17, 13, 13], 'Navy and graphite denim', 'Deep navy above lighter charcoal creates a modest neutral value break; the upper blue field remains understated rather than decisively focal.'],
    ['olive-cargos', [26, 17, 17, 13, 14], 'Midnight with olive utility', 'Cool navy against lighter muted olive creates a readable restrained colour contrast; the trousers supply the stronger light field and a second hue.'],
    ['beige-pleated-joggers', [28, 19, 17, 11, 14], 'Navy above chalk lines', 'Dark navy anchors pale beige with a strong value ladder; long light creases lead the eye downward rather than promising a torso-led composition.'],
    ['black-pleated-joggers', [23, 11, 17, 11, 12], 'Midnight in black lines', 'Navy and black form close dark fields with restrained cool character; neither hue nor value clearly separates the untucked waist.'],
    ['navy-blue-pleated-joggers', [20, 9, 17, 11, 11], 'Navy, not a matched set', 'Two deep navy fields are close in hue and value without evidence of matching dyes; the result risks an indistinct column rather than an intentional verified set.'],
    ['olive-green-pleated-joggers', [24, 12, 17, 11, 13], 'Navy and forest lines', 'Deep navy and dark olive give quiet cool-earth contrast; their similar depths weaken the value order and can conceal the front pintucks.'],
    ['brown-pleated-joggers', [26, 17, 17, 11, 14], 'Midnight over walnut', 'Dark navy and lighter muted brown provide a restrained warm-cool hierarchy; the lower half supplies the brighter field rather than a vivid top accent.'],
    ['grey-pleated-joggers', [27, 18, 17, 11, 14], 'Navy over silver creases', 'Deep navy against medium grey offers clear neutral separation; the cool upper field is anchored, while the lighter long creases share attention.'],
    ['reddish-brown-carpenter-jeans', [26, 16, 17, 12, 14], 'Navy on copper earth', 'Cool navy and reddish-brown denim make a controlled warm-cool relationship; both are fairly dark, so the separation is chiefly chromatic rather than bright.'],
    ['olive-green-carpenter-jeans', [24, 12, 16, 12, 13], 'Midnight over broad olive', 'Deep navy and dark olive keep utility character restrained; close values and broad dark legs leave the upper focal hierarchy unresolved.'],
    ['blue-grey-carpenter-jeans', [25, 15, 17, 12, 13], 'Navy above blue slate', 'Deep navy and lighter blue-grey form a related cool value ladder; the moderate step is more readable than navy-indigo but remains quiet.'],
  ],
  'brown-sweatshirt': [
    ['black-cargo-joggers', [27, 18, 17, 12, 14], 'Copper above ink', 'Warm tobacco-brown leads above black with a readable lighter upper field; the orange-brown warmth gives character without another coloured accent.'],
    ['grey-cargo-joggers', [26, 17, 17, 12, 13], 'Tobacco and silver air', 'Warm brown against lighter cool grey creates restrained temperature contrast; the pale trousers share attention rather than leaving the torso solely focal.'],
    ['beige-cargo-joggers', [28, 18, 17, 12, 14], 'Copper and parchment', 'Rich brown and pale warm beige make a deliberate earth-toned ladder; the lighter utility pockets draw attention below the warmer torso.'],
    ['brown-cargo-joggers', [22, 12, 17, 12, 12], 'Two tobacco depths', 'Orange-leaning brown above cocoa repeats brown warmth at relatively close depths; differences in hue alone do not ensure a readable waist boundary.'],
    ['indigo-cargo-jeans', [25, 16, 17, 13, 13], 'Copper over deep indigo', 'Warm brown against deep cool indigo has deliberate temperature character; the medium-dark top is less clear than a light top in the owner-directed denim edit.'],
    ['black-cargos', [27, 18, 17, 13, 14], 'Tobacco on black denim', 'Warm medium-dark brown is the sole coloured field over black denim; the lighter top and orange undertone provide a readable controlled focus.'],
    ['deep-charcoal-cargos', [26, 16, 17, 13, 13], 'Copper against graphite', 'Warm brown and cool neutral charcoal create a restrained temperature break; their fairly close depths are less decisive than a pale top or black base.'],
    ['olive-cargos', [24, 14, 17, 13, 13], 'Tobacco and olive denim', 'Orange-brown and yellow-olive are related earthy fields of similar depth; both contribute colour and neither provides a quiet neutral frame.'],
    ['beige-pleated-joggers', [28, 18, 17, 11, 14], 'Copper above pale folds', 'Warm brown and pale beige make a readable rich-to-light progression; the lighter long trouser lines share focus with the coloured crew.'],
    ['black-pleated-joggers', [27, 18, 17, 11, 14], 'Tobacco in black lines', 'Warm brown stands above black as the single lighter coloured field; controlled value contrast keeps the earth tone distinct rather than loud.'],
    ['navy-blue-pleated-joggers', [26, 16, 17, 11, 14], 'Copper over midnight lines', 'Warm brown above very dark navy gives a clear temperature contrast and moderate value step; navy remains a second hue rather than a neutral black base.'],
    ['olive-green-pleated-joggers', [25, 15, 17, 11, 13], 'Tobacco and forest folds', 'Warmer brown above dark olive has grounded earth character; limited value contrast and two warm-leaning fields soften the torso boundary.'],
    ['brown-pleated-joggers', [22, 11, 17, 11, 12], 'Two brown temperatures', 'Richer orange-brown and muted taupe-brown repeat related colour at close values; no exact matching dye or strong upper focus is established.'],
    ['grey-pleated-joggers', [26, 16, 17, 11, 13], 'Copper and grey creases', 'Warm brown above medium grey supplies a gentle temperature distinction; similar middle values keep the boundary quieter than brown with beige or black.'],
    ['reddish-brown-carpenter-jeans', [21, 11, 17, 12, 12], 'Copper and red earth', 'Orange-brown and reddish-brown denim sit near each other in warmth and depth; repeated earth colour offers character but a weak hierarchy.'],
    ['olive-green-carpenter-jeans', [25, 15, 16, 12, 13], 'Tobacco above broad olive', 'Warm brown above dark muted olive has a modest lighter-top order; related earth hues and wide lower volume make it less decisive than black denim.'],
    ['blue-grey-carpenter-jeans', [27, 17, 17, 12, 14], 'Copper over blue slate', 'Warm tobacco-brown against cool slate denim has a readable temperature contrast; fairly close values mean the hue relationship does more work than a bright top.'],
  ],
  'dark-brown-sweatshirt': [
    ['black-cargo-joggers', [23, 11, 17, 12, 13], 'Espresso after dark', 'Deep espresso and black form a restrained warm-dark column; close values leave the ribbed waist boundary dependent on real surface contrast.'],
    ['grey-cargo-joggers', [27, 19, 17, 12, 14], 'Espresso and silver air', 'Dark warm brown above light cool grey gives a strong neutral temperature and value break; the lighter trousers carry much of the focus.'],
    ['beige-cargo-joggers', [28, 19, 17, 12, 14], 'Espresso and oat light', 'Deep brown and pale warm beige make an intentional dark-to-light earth ladder; bright utility pockets share attention below the anchored torso.'],
    ['brown-cargo-joggers', [23, 13, 17, 12, 12], 'Espresso over cocoa', 'Deep brown above warmer cocoa forms a related tonal ladder; the modest depth difference does not guarantee a crisp waist boundary or matching set.'],
    ['indigo-cargo-jeans', [21, 11, 17, 13, 12], 'Espresso on indigo dusk', 'Very dark warm brown and deep cool indigo offer muted temperature contrast but little light separation, weaker than a lighter top in this denim edit.'],
    ['black-cargos', [23, 11, 17, 13, 13], 'Espresso on black utility', 'Dark brown is subtly warmer than black denim but close in value; knit ribs and real denim finish must supply interest rather than an invented bright focus.'],
    ['deep-charcoal-cargos', [25, 14, 17, 13, 13], 'Espresso and graphite', 'Dark warm brown against lighter cool charcoal gives a small temperature and value step; the restrained palette remains dependent on actual dye separation.'],
    ['olive-cargos', [26, 17, 17, 13, 14], 'Espresso above olive denim', 'Deep warm brown anchors lighter yellow-olive as the coloured lower field; the earth relationship is coherent without claiming the dark top leads through brightness.'],
    ['beige-pleated-joggers', [28, 19, 17, 11, 14], 'Espresso above oat folds', 'Deep brown and pale beige have a decisive earth-toned value ladder; the long bright lower field shares visual priority with the darker crew.'],
    ['black-pleated-joggers', [23, 11, 17, 11, 13], 'Espresso in black lines', 'Dark brown and black are deliberately close warm-neutral fields; subdued contrast can hide the front pintucks and soften the hem boundary.'],
    ['navy-blue-pleated-joggers', [22, 10, 17, 11, 12], 'Espresso and blue midnight', 'Very dark brown and navy give a slight warm-cool distinction with almost no value step; neither field is clearly focal.'],
    ['olive-green-pleated-joggers', [23, 11, 17, 11, 12], 'Espresso and forest dusk', 'Deep brown and dark olive share muted earthy depth; the close fields can read muddy unless real fabric finish gives stronger separation.'],
    ['brown-pleated-joggers', [25, 16, 17, 11, 13], 'Espresso over walnut lines', 'Deep espresso above lighter muted walnut forms a readable brown value ladder; its tonal warmth remains quieter than the beige alternative.'],
    ['grey-pleated-joggers', [27, 18, 17, 11, 14], 'Espresso over silver lines', 'Dark warm brown and medium cool grey have clear neutral separation; brighter front creases share attention with the dark torso.'],
    ['reddish-brown-carpenter-jeans', [24, 14, 17, 12, 13], 'Espresso over red earth', 'Deep brown above lighter reddish-brown denim forms a subtle warm ladder; related hues and only moderate separation keep the focal hierarchy quiet.'],
    ['olive-green-carpenter-jeans', [23, 11, 16, 12, 13], 'Espresso on broad forest', 'Dark brown and broad dark olive legs make a low-contrast earth column; warm hue differences do not by themselves establish a clear upper focus.'],
    ['blue-grey-carpenter-jeans', [26, 16, 17, 12, 14], 'Espresso above slate denim', 'Deep warm brown above lighter cool slate supplies a controlled temperature and value break; neither field needs saturation to remain distinct.'],
  ],
};

function construction(bottomId: string): string {
  if (bottomId.endsWith('-pleated-joggers')) return 'The owner-confirmed Olive-cut relaxed crew stays untucked above relaxed open-hem joggers. Ribbed knit boundaries and raised front pintucks provide quiet linear detail, not tailored waist pleats or gathered cuffs. Actual hem clearance, dye, fibre, weight, size and personal fit are unknown.';
  if (bottomId.endsWith('-carpenter-jeans')) return `The owner-confirmed Olive-cut relaxed crew stays untucked above ${bottomId === 'olive-green-carpenter-jeans' ? 'wider panelled' : 'relaxed straight'} carpenter denim. Fine-knit appearance and tool-pocket seams supply supporting detail, but a long hem may hide upper patch pockets. The reused preview retains cargo-denim geometry, not exact carpenter pockets. Actual dimensions, fibre, size and personal fit are unknown.`;
  return `The owner-confirmed Olive-cut relaxed crew stays untucked above ${bottomId.endsWith('-cargo-joggers') ? 'baggy gathered-cuff cargo joggers, with compatible relaxed volume' : 'straight cargo denim, giving a cleaner leg boundary than gathered joggers'}. The fine-knit face, ribbed edges and utility pockets have distinct supporting roles. A long ribbed hem may conceal upper pockets; fibre, weight, size, actual drape and personal fit are unknown.`;
}

export const sweatshirtColourEntries: OnboardedEntry[] = colours.products.map(product => ({
  garment: {
    ...product, family: product.family as OnboardedEntry['garment']['family'],
    category: 'top', model: 'sweatshirt', neckline: 'crew', size: null,
    detail: 'Owner-confirmed same fit and construction as Olive sweatshirt; supplied image is a colour reference only, not the actual product · Relaxed straight body · Slightly dropped shoulders · Smooth-looking fine-knit face · Ribbed round neckline, cuffs and straight hem · No assumed fibre, weight, size or personal fit · Colour and generated product are approximations',
  },
  compositions: Object.fromEntries(judgments[product.id].map(([bottomId, points, title, palette]) => {
    const note = `${palette} ${construction(bottomId)}`;
    return [`${product.id}--${bottomId}`, {
      assessment: {
        points, note, version: colours.version, reviewed: colours.reviewed, reviewer: 'Copilot / gpt-6.1-sol',
        evidence: '85 individually authored 30/20/20/15/15 judgments for five owner-confirmed new sweatshirt colours, all sharing the existing Olive construction. Five supplied commercial images are colour references only, not actual-product evidence; their models, fit, brands, white underlayers, trousers and footwear are not adopted. Approximate swatches and existing owned-bottom metadata inform these judgments, not RGB scoring, personal stars or measured fit. Eight cargo bottoms, six open-hem pintuck joggers and three distinct carpenter constructions; standalone untucked only. All old assessment points remain unchanged. No new dedicated editorial authority or personal rating inferred.',
      },
      recommendation: {
        title, reason: note, score: 0, status: 'held' as const, mood: 'everyday',
        principle: 'The Olive-cut crew and its existing owned utility-bottom scope',
        focalPoint: palette,
      },
    }];
  })),
}));
