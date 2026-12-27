import type { OnboardedEntry } from './garment-onboarding';
import type { Outfit } from './wardrobe';

export const chillOutGraphicTeeId = 'lavender-chill-out-graphic-tee';
export const chillOutGraphicTeeEdition = 'valet-fashion-v57-chill-out-graphic-tee';

const treatments = {
  standalone: 'Standalone',
  'charcoal-tee': 'Charcoal crew',
  'white-tee': 'Cloud white crew',
  'sand-tee': 'Sand crew',
  'lilac-tee': 'Lilac crew',
  'red-tee': 'Brick red crew',
  'grey-ribbed': 'Grey-white ribbed crew',
} as const;

type Treatment = keyof typeof treatments;
type Review = [points: [number, number, number, number, number], note: string];
type BottomEdit = [name: string, variants: Record<Treatment, Review>];

// Each exact edit has its own judged colour, value, silhouette, detail and character.
const edits: Record<string, BottomEdit> = {
  'blue-jeans': ['Washed blue jeans', {
    standalone: [[26, 17, 18, 12, 14], 'Washed blue supports the cool lavender without competing with the white print. Straight denim gives the free hem a clear line; the two soft values make the top-to-bottom break gentle.'],
    'charcoal-tee': [[24, 16, 17, 11, 12], 'Charcoal cuffs frame the lavender and keep the straight denim from making the look all pastel. The sleeves are much darker than the washed legs and add a second, smaller focal area.'],
    'white-tee': [[27, 18, 17, 11, 14], 'Cloud-white sleeves repeat the lettering while washed blue keeps the denim informal. That repeat is intentional, although the two bright sleeve panels lessen the isolation of the chest print.'],
    'sand-tee': [[23, 15, 17, 11, 11], 'Sand sleeves soften the cool washed denim and lavender without adding more graphics. The warm cuff is a third temperature and has little echo beyond the faint warmth of the ink shadow.'],
    'lilac-tee': [[27, 15, 16, 11, 13], 'Lilac sleeves and washed blue make a soft cool gradient under the lettering. The two purples can merge at the dropped shoulder, giving less evidence of the intended half-over-full layer.'],
    'red-tee': [[21, 14, 17, 10, 11], 'Brick-red sleeves pick up the burgundy-like edge of the letters. Against blue denim the cuffs become standalone accents, so the small ink shadow no longer ties the whole palette together on its own.'],
    'grey-ribbed': [[26, 17, 17, 13, 13], 'Silver-grey ribs connect washed denim to the white ink without another strong hue. Their fine lines help mark the sleeve change, but add a third texture to an otherwise straightforward denim look.'],
  }],
  'light-grey-jeans': ['Light-grey plain denim', {
    standalone: [[27, 16, 18, 12, 13], 'Light grey leaves the burgundy-shadowed lettering to define the palette. Plain, straight denim clears space for the wide top; the pale lower half gives less definition at the hem.'],
    'charcoal-tee': [[26, 17, 17, 11, 13], 'Charcoal sleeves bracket the print and bridge towards the grey denim in hue. Their much darker value creates a strong frame that can pull attention sideways from the lettering.'],
    'white-tee': [[26, 15, 17, 11, 12], 'White sleeves link the chest letters to the pale denim. The palette is clean but bright panels at the arms and legs make the single white focal area less distinct.'],
    'sand-tee': [[24, 15, 17, 11, 12], 'Sand sleeves provide a warm interruption between lavender and plain grey. Similar light values soften the entire outline, so colour rather than contrast needs to read the layers.'],
    'lilac-tee': [[27, 14, 16, 11, 12], 'The lilac sleeves build a deliberately powdery palette over light-grey straight denim. There is little contrast at either sleeve or hem beyond the print, which weakens the layered idea.'],
    'red-tee': [[24, 16, 17, 10, 12], 'Brick red gives the light grey an anchor and nods to the print shadow. Broad warm cuffs nearly match the chest for emphasis in this pale outfit.'],
    'grey-ribbed': [[28, 16, 17, 13, 13], 'The grey-white ribs have a clear relationship to the light-grey jeans and add quiet detail. The nearly matched sleeve and trouser values can make the silhouette look evenly pale outside the lavender.'],
  }],
  'deep-black-straight-jeans': ['Deep-black relaxed straight jeans', {
    standalone: [[28, 19, 19, 13, 14], 'Plain deep-black denim anchors the dropped shoulder and leaves the white letters and burgundy-like offset as the only graphic. The sharp value break reads clearly, though it is a deliberately stark edit.'],
    'charcoal-tee': [[27, 18, 18, 12, 14], 'Charcoal cuffs link to the black denim without introducing another hue; lavender becomes an inset field around the type. The dark frame is heavier than the standalone silhouette.'],
    'white-tee': [[28, 18, 18, 12, 14], 'White under-sleeves repeat the print cleanly against plain black denim. The repeat works as a graphic frame, but the sleeves share the lettering’s prominence.'],
    'sand-tee': [[25, 16, 18, 11, 12], 'Deep black makes room for a warm sand sleeve without muddling the lavender. The sand is still detached from the white lettering, making this softer accent less decisive than white or grey.'],
    'lilac-tee': [[27, 17, 17, 12, 13], 'Lilac broadens the cool top block above black and the relaxed legs balance it. Similar sleeves hide some of the dropped-shoulder layering even while the hem remains clear.'],
    'red-tee': [[25, 17, 18, 11, 13], 'Brick sleeves amplify the print shadow and black denim lets the gesture read deliberately. The warmer red is fuller than the small dark shadow and must share the focus.'],
    'grey-ribbed': [[28, 18, 18, 14, 14], 'Grey-white ribbed cuffs bridge the white lettering and solid black without matching the ink outright. Fine cuff texture makes the layer readable, at the cost of the standalone’s sharper simplicity.'],
  }],
  'black-cargos': ['Black cargo jeans', {
    standalone: [[28, 18, 18, 12, 14], 'The black field makes the lavender pop and the cargo pockets give the broad tee a useful counterweight. Pocket flaps add a secondary cue under an already emphatic print.'],
    'charcoal-tee': [[27, 18, 17, 12, 13], 'Charcoal under-sleeves pull the black cargo denim up into the silhouette while preserving the type as the high point. Utility pockets and dark sleeves make the outer feel more framed and heavier.'],
    'white-tee': [[27, 17, 17, 11, 13], 'Cloud white makes the half-over-full split clear and repeats the type above black cargo legs. The cuffs and pockets give the eye more places to land than in the plain black pairing.'],
    'sand-tee': [[24, 16, 17, 11, 12], 'Muted sand adds warmth to the otherwise cool tee and dark cargo denim. That warm detail has no strong repeat and the pockets plus cuff compete with the cleaner type hierarchy.'],
    'lilac-tee': [[26, 17, 16, 11, 12], 'Adjacent purples leave the black utility pockets as secondary detail. The tonal sleeves blur the visible layer boundary, which makes the combination read closer to a single lavender top.'],
    'red-tee': [[24, 16, 17, 10, 13], 'Brick cuffs answer the burgundy-like drop shadow and the black cargos support a more assertive skater read. Saturated cuffs and three-dimensional pockets make the rounded type less singular.'],
    'grey-ribbed': [[27, 17, 17, 13, 13], 'Cool ribs offer a quieter repeat of the white lettering above the black utility pockets. Rib lines and pocket edges divide the detail budget, but both stay secondary to the chest.'],
  }],
  'deep-charcoal-cargos': ['Deep charcoal cargo jeans', {
    standalone: [[28, 18, 18, 12, 14], 'Dark-grey cargo denim gives lavender a softer landing than black while the white lettering still leads. Straight cargo volume holds the dropped shoulder, though pocket outlines remain visible.'],
    'charcoal-tee': [[28, 18, 17, 12, 14], 'Charcoal sleeves and charcoal denim form a coherent frame for the lavender front. Similar dark values can connect sleeves and legs at the expense of seeing the separate masses clearly.'],
    'white-tee': [[27, 17, 17, 11, 13], 'Cloud-white sleeves quote the chest letters and lift the smoky cargo bottom. With two bright sleeves and several pocket seams the type has less uninterrupted space.'],
    'sand-tee': [[25, 16, 17, 11, 12], 'Smoky denim keeps sand and lavender from feeling washed out together. The sleeve warmth is pleasant but unpaired, and the cargos give this otherwise soft combination extra visual weight.'],
    'lilac-tee': [[27, 16, 16, 11, 12], 'Lilac sleeves extend the lavender in clean contrast to the deep grey pockets. The quiet cuff contrast and broad top make the layer less legible than the overall colour pairing.'],
    'red-tee': [[25, 17, 17, 11, 13], 'Brick red and the burgundy-like shadow make a readable warm note within lavender and smoke. The red in the sleeves is larger and warmer than the printed echo, so it remains a competing accent.'],
    'grey-ribbed': [[28, 18, 17, 13, 14], 'Silver-grey ribs and charcoal cargo legs graduate the same neutral around lavender. Rib lines and pocket flaps add useful texture contrast, though the combination is not as sparse as straight jeans.'],
  }],
  'olive-cargos': ['Olive-green cargo jeans', {
    standalone: [[23, 16, 17, 12, 12], 'Muted olive gives the cool top an earthy contrast and the white type still sits clearly on lavender. Cargo pockets and the warm-green field make the bottom more present than a neutral would be.'],
    'charcoal-tee': [[24, 16, 17, 11, 12], 'Charcoal cuffs buffer the lavender and olive without adding another hue. The dark sleeves can still read as separate blocks from olive denim, which makes the outline more segmented.'],
    'white-tee': [[25, 17, 17, 11, 13], 'White cuffs link visibly to the print while olive provides one controlled earthy contrast. The crisp sleeve break and pockets make the outfit busier than lavender and olive alone.'],
    'sand-tee': [[25, 15, 17, 11, 12], 'Sand sleeves and olive denim share a softer earthy register, reserving lavender for the graphic field. Sand does not repeat the white ink and the muted lower contrast leaves the layer less crisp.'],
    'lilac-tee': [[24, 15, 16, 11, 12], 'Lilac sleeves consolidate the cool area so olive reads as a single offset. The nearly tonal sleeve transition weakens the skater cue while the cargo flaps still claim detail.'],
    'red-tee': [[19, 13, 17, 10, 10], 'Brick red picks up the shadow, and olive cargo denim already supplies the earthy counterpoint. All three coloured areas compete, with no clean bridge between the sleeves and legs.'],
    'grey-ribbed': [[25, 16, 17, 13, 13], 'Pale neutral ribs temper the purple/olive opposition without repeating the strong white directly. Fine cuffs counter utility pockets in scale, though this is still more detailed than the plain denim pairing.'],
  }],
  'indigo-cargo-jeans': ['Dark indigo cargo jeans', {
    standalone: [[28, 18, 17, 12, 14], 'Dark indigo grounds the cool lavender; the top stays visibly lighter as requested for blue denim. The wide open leg and flap pockets give the lower half almost as much volume as the tee.'],
    'charcoal-tee': [[26, 17, 17, 11, 13], 'Charcoal sleeves let indigo read as the one supporting colour below the lavender field. Both dark areas are strong enough to frame the print, but the widened profile can feel heavy.'],
    'white-tee': [[28, 18, 17, 12, 14], 'White sleeves echo the ink and bridge to the dark indigo with a sharp break. Contrast stitching and white cuffs join the visual story, but bring more edge detail than the standalone.'],
    'sand-tee': [[27, 16, 17, 12, 13], 'Sand cuffs answer the denim’s warm stitching without adding another print. The warm echo is small on the legs compared with the exposed sleeves, so the accent can look uneven.'],
    'lilac-tee': [[28, 16, 16, 11, 13], 'Lilac to indigo gives a continuous cool palette while preserving the lighter lavender upper field. Almost matched sleeves soften the upper boundary and make the wide leg more prominent.'],
    'red-tee': [[23, 15, 17, 10, 12], 'Brick cuffs have a relationship to the ink shadow and the warm stitching. Their hue is much louder than either accent against deep blue denim, leaving two places to focus.'],
    'grey-ribbed': [[27, 17, 17, 13, 13], 'Silver-grey ribbed cuffs lighten the transition from dark indigo to the chest white. Fine ribs are sympathetic to the top, though alongside contrast seams they add to the number of visible lines.'],
  }],
  'brown-straight-fit-jeans': ['Brown straight-fit jeans', {
    standalone: [[26, 17, 18, 12, 13], 'Plain brown lends warmth close to the burgundy-like shadow and supports the cool lavender without rival pockets. The warmer, darker block reads well but makes the top feel more pastel.'],
    'charcoal-tee': [[24, 16, 17, 11, 12], 'Charcoal cuffs sharpen the lavender before the warm brown straight legs take over. The warm legs and cool, dark sleeves sit on different colour tracks and do not quite frame the top together.'],
    'white-tee': [[27, 18, 17, 11, 14], 'White sleeves repeat the print and leave the plain brown as a deliberate warm base. Both arms become bright panels, making the graphic spread beyond the center.'],
    'sand-tee': [[28, 16, 17, 12, 14], 'Sand and brown form a graded warm frame for the lavender rather than two unrelated accents. The sand cuff is gentle enough that the chest wins, but the sleeve division reads less sharply than white.'],
    'lilac-tee': [[26, 16, 16, 11, 12], 'Lilac extends the powdery top above the warm brown straight legs. The warm/cool separation is clear at the hem but the near-match at the sleeves gives little depth to the layer.'],
    'red-tee': [[26, 16, 17, 11, 13], 'Brick sleeves bridge brown denim and the burgundy-like shadow with a warm progression. The colour connection is credible, but the apparent print echo grows into a stronger sleeve emphasis.'],
    'grey-ribbed': [[26, 17, 17, 13, 13], 'Silver-grey ribs provide a quiet cool break between white type and warm brown legs. The tonal bridge is weaker than sand’s, but fine ribs add interest without any pocket competition.'],
  }],
  'beige-cargo-joggers': ['Beige heavy-duty baggy cargo joggers', {
    standalone: [[25, 15, 16, 11, 12], 'Pale beige gives lavender a gentle warm contrast and leaves the white lettering on top. Stacked flaps and gathered ankles make the lower silhouette heavier than the simple palette suggests.'],
    'charcoal-tee': [[24, 15, 16, 11, 12], 'Charcoal sleeves add dark emphasis that the pale beige joggers lack. The upper frame reads clearly, but the disconnected cuffs and uneven flaps interrupt the otherwise soft sweep.'],
    'white-tee': [[25, 15, 16, 10, 12], 'White sleeves reuse the ink colour over the warm beige legs. High-value pants and sleeves dilute the print’s brightness, while stacked pockets remain conspicuous.'],
    'sand-tee': [[27, 15, 16, 11, 13], 'Sand sleeves and beige legs form a warm supporting field around lavender. The low-key cuffs are coherent but do little to separate the broad top from the baggy, gathered bottom.'],
    'lilac-tee': [[26, 14, 15, 11, 12], 'Lilac keeps the top field largely one colour against beige. Weak sleeve separation puts even more attention on the large jogger pockets and makes the additional inner feel unnecessary visually.'],
    'red-tee': [[23, 14, 16, 10, 11], 'Brick sleeves tie back to the shadow and stand cleanly against beige. The strong cuffs and stacked flaps make too many statements for the soft lavender middle to hold alone.'],
    'grey-ribbed': [[25, 15, 16, 12, 12], 'Grey-white ribs cool down the warm beige without competing in hue with the lettering. Fine cuffs help define the layer but do not simplify the bulky stacked-pocket legs.'],
  }],
  'black-cargo-joggers': ['Black heavy-duty baggy cargo joggers', {
    standalone: [[27, 18, 17, 11, 14], 'Black baggy joggers set off the lavender and white lettering in a legible skater pairing. Stacked cargo flaps and gathered cuffs add bulk below the already roomy tee.'],
    'charcoal-tee': [[27, 18, 17, 11, 14], 'Charcoal sleeves connect the dark joggers to the shoulder line and isolate a lavender center. The coherent frame is substantial at both sleeves and legs rather than airy.'],
    'white-tee': [[27, 17, 17, 10, 13], 'White cuffs make the layer break immediate and give the printed white an intentional repeat. The secondary bright blocks and baggy utility pockets make this louder than the standalone.'],
    'sand-tee': [[24, 16, 16, 10, 12], 'Black cuffs at the bottom visually anchor the soft sand-and-lavender top. The warm sleeve is isolated, and added fabric at both ends makes the central contrast feel less direct.'],
    'lilac-tee': [[26, 17, 16, 10, 13], 'Lilac extends the upper colour block above the black gathered hem. The palette is clear, but the matched sleeves and baggy legs obscure much of the intended layering silhouette.'],
    'red-tee': [[25, 16, 17, 10, 13], 'Brick-red cuffs turn the burgundy-like lettering shadow into a stronger streetwear accent. With black stacked pockets, the cuffs can compete with the soft shape of the print.'],
    'grey-ribbed': [[27, 17, 17, 12, 13], 'Silver-grey ribs sit neatly between black legs and white letters. The ribbed sleeve break is clearer than lilac’s, but it introduces another texture beside the stacked flaps.'],
  }],
  'brown-cargo-joggers': ['Brown heavy-duty baggy cargo joggers', {
    standalone: [[25, 16, 16, 11, 12], 'Earthy brown grounds the cool lavender and nods faintly to the warm-looking ink shadow. The gathered ankles and stacked flaps are weightier than the tee’s playful type.'],
    'charcoal-tee': [[23, 15, 16, 10, 11], 'Charcoal cuffs keep the lavender distinct, but do not repeat the warm brown below. Dense colours at the sides and cargo panels at the leg make the upper print less airy.'],
    'white-tee': [[26, 17, 16, 10, 13], 'White sleeves pick out the letters while brown manages the warm note. That clear divide helps the top, though the baggy flap pockets still balance it with substantial volume.'],
    'sand-tee': [[27, 16, 16, 11, 13], 'Sand cuffs light up the same earthy register as the brown joggers and leave lavender as the cool focal plane. The cuffs and taper remain visually soft beside the stacked trouser details.'],
    'lilac-tee': [[25, 15, 15, 10, 12], 'Lilac keeps the cold palette mainly above the hem in warm/cool opposition to brown. The sleeve match and large cargo volume make the skater layer read less distinctly.'],
    'red-tee': [[25, 15, 16, 10, 12], 'Brick red links the brown to the ink shadow better than charcoal does. More visible warm areas plus the flaps make a lively alternative, but draw the eye away from the single white graphic.'],
    'grey-ribbed': [[25, 16, 16, 12, 12], 'Grey-white ribs lend a cooler, quieter echo of the lettering against brown. The rib detail fits at cuff scale but makes an already pocket-heavy silhouette less sparse.'],
  }],
  'grey-cargo-joggers': ['Grey heavy-duty baggy cargo joggers', {
    standalone: [[27, 17, 17, 11, 13], 'Grey supports lavender without adding hue competition and makes the burgundy-like outlining readable. The stacked pockets and gathered ankles remain assertive against the open tee hem.'],
    'charcoal-tee': [[27, 17, 17, 11, 13], 'Charcoal steps down from the grey joggers to frame the chest. The darker cuffs have a clearer hierarchy than adding colour, although both ends of the silhouette carry more mass.'],
    'white-tee': [[27, 17, 17, 10, 13], 'White sleeves and white print form a bright pair above neutral cargo legs. The sleeves make the layer clear while reducing how much the lettering stands alone.'],
    'sand-tee': [[24, 15, 16, 10, 12], 'Sand is a soft warm break beside grey and lavender. With neither legs nor letters repeating that warmth, the cuffs read as an isolated accent amid the pockets.'],
    'lilac-tee': [[27, 15, 16, 10, 12], 'Lilac extends the lavender gently over the grey volume. The muted cuff edge and big lower pockets leave the second top less visible than the neutral colour relationship suggests.'],
    'red-tee': [[25, 16, 17, 10, 13], 'Grey is quiet enough to show the intended echo between brick cuffs and shadow. Bold sleeve colour competes with pocket placement for emphasis, but does not introduce another hue at the legs.'],
    'grey-ribbed': [[28, 17, 17, 12, 13], 'Silver-grey ribs link with grey legs across lavender and keep the white letters leading. The cuff-to-leg relationship is tidy, though pocket and rib lines add texture at both ends.'],
  }],
  'green-cargo-joggers': ['Green cargo joggers', {
    standalone: [[22, 15, 16, 10, 11], 'Green creates a streetwear colour counterpoint for lavender and the white letters remain clear. The approximate baggy cuff and pocket construction makes the lower mass more important than exact seam detail.'],
    'charcoal-tee': [[23, 15, 16, 10, 11], 'Charcoal cuffs separate the cool top from the green accent without adding saturation. Dark arms and the approximate baggy cuffs below create visible fragmentation rather than a single frame.'],
    'white-tee': [[24, 16, 16, 10, 12], 'White sleeves make an accessible visual repeat and stop green being the only vivid accent. Strong cuff contrast and the outdoorsy lower field leave less of the subdued lavender character.'],
    'sand-tee': [[24, 14, 16, 10, 12], 'Sand supports the earthy side of green while lavender keeps the look casual. The warm cuff-to-green relation is plausible but less direct than the white type cues.'],
    'lilac-tee': [[23, 14, 15, 10, 11], 'Lilac reduces the top to one broad cool block so green stays the only colour counterpoint. Nearly matched sleeves soften the layer break over an already roomy base.'],
    'red-tee': [[18, 12, 16, 9, 10], 'Brick extends the printed shadow and can make a deliberately brash accent. With green legs and lavender body, however, neither accent is small enough to leave the chest in charge.'],
    'grey-ribbed': [[24, 16, 16, 11, 12], 'Grey-white ribs calm the shift from lavender to green and add definition the lilac sleeves lack. That fine structure is not an exact match for the approximate utilitarian bottom.'],
  }],
  'mauve-cargo-joggers': ['Dusty mauve cargo joggers', {
    standalone: [[28, 16, 17, 11, 14], 'Muted purple-grey below makes the white lettering the cleanest point in a related lavender/mauve palette. Similar mid-light values soften the hem while stacked flaps carry much of the lower interest.'],
    'charcoal-tee': [[27, 17, 17, 11, 14], 'Charcoal cuffs give the two analogous purples a useful dark edge. The layer becomes clearer, though the cuffs are heavier than the soft mauve legs and draw a little extra attention.'],
    'white-tee': [[28, 17, 17, 10, 14], 'White sleeves carry the lettering outward across two quiet purples. The more even brightness makes the chest less singular, while the pockets supply plenty of structure at the leg.'],
    'sand-tee': [[25, 15, 16, 10, 12], 'Sand adds a warm note to a lavender-and-dusty-mauve palette that otherwise stays close. Its isolated warmth breaks some of the tonal character and the jogger pockets still carry weight.'],
    'lilac-tee': [[28, 14, 15, 11, 13], 'Lilac, lavender and dusty mauve create a deliberate three-step purple story. Sleeve and hem contrast are both soft; the print has to carry the focus while the exact layered construction is less visible.'],
    'red-tee': [[24, 15, 16, 10, 12], 'Brick cuffs relate to the redder cast of mauve and to the letter shadow. They are substantially stronger than both purple fields, shifting focus toward the exposed sleeves.'],
    'grey-ribbed': [[28, 17, 17, 12, 14], 'Silver-grey ribs bring out the grey cast of dusty mauve and echo the print more softly than white cuffs. The combination gains texture, but keeps the stacked pockets visible as secondary interest.'],
  }],
  'sand-cargo-joggers': ['Sand cargo joggers', {
    standalone: [[25, 15, 16, 11, 12], 'Sand makes a warmer, quiet companion to the lavender and lets the white type lead. Gathered cuffs and stacked flaps make this a roomier and more tactile option than plain beige-toned trousers.'],
    'charcoal-tee': [[24, 16, 16, 10, 12], 'Dark cuffs create the value anchor missing from the pale trouser. The separation is effective but makes the arms much darker than the legs, fragmenting the palette.'],
    'white-tee': [[26, 15, 16, 10, 12], 'White cuffs clarify the sleeve change and share the ink colour. Their lightness and the sand legs spread brightness nearly everywhere outside the lavender, lessening focal isolation.'],
    'sand-tee': [[28, 15, 16, 11, 13], 'Sand sleeves echo the sand joggers without adding visual noise, framing lavender clearly in hue. Nearby light values and the broad lower cut leave volume less sharply defined.'],
    'lilac-tee': [[26, 14, 15, 10, 12], 'Lilac keeps the top together against the warm legs. Little tonal separation shows where the outer sleeve ends, and the stacked pocket design is still more noticeable than the layer.'],
    'red-tee': [[23, 14, 16, 10, 11], 'Brick cuffs gesture towards the warm print shadow and make an intentional warm contrast. They are firmer than either sand or lavender, so the sleeves become more emphatic than the chest outline.'],
    'grey-ribbed': [[25, 16, 16, 12, 12], 'The cool grey cuff offsets the warmer sand without another saturate. Fine ribs help the skater seam read, though the very light value and stacked flaps limit the clarity of a single focal spot.'],
  }],
  'beige-pleated-joggers': ['Beige Pleated Joggers', {
    standalone: [[26, 16, 18, 13, 13], 'Pale beige softens lavender while the sewn pintucks introduce a quiet vertical to the wide open legs. The light hem transition is subtle, but the absence of cargo flaps keeps the chest free.'],
    'charcoal-tee': [[25, 16, 17, 12, 12], 'Charcoal cuffs add a sharper frame counter to the pale open-hem legs. It defines the layer at the shoulder but splits the palette into dark arms and a very light base.'],
    'white-tee': [[27, 16, 17, 12, 13], 'White sleeves repeat the type and the clean pintuck leaves the legs from becoming another graphic. With beige and white both light, the print’s value advantage is smaller than against black.'],
    'sand-tee': [[28, 16, 17, 12, 14], 'Sand cuffs and beige leg share a reserved warm field around lavender. That tonal frame is cohesive but does not give the skater layer the same decisive break as a dark inner.'],
    'lilac-tee': [[27, 15, 16, 12, 12], 'Lilac sleeves and beige pintucks make a pared-down, low-contrast contrast of temperatures. The pintucks preserve vertical structure despite how faintly the half-over-full seam reads.'],
    'red-tee': [[24, 15, 17, 11, 12], 'Brick sleeves pick up the print shadow and the plain pintuck keeps trouser detail in check. Red is still brighter than that shadow and becomes a second accent in the otherwise soft palette.'],
    'grey-ribbed': [[27, 17, 17, 14, 14], 'Silver-grey ribs and the straight pintucks echo one another in small linear details. There is a considered pale neutral frame, though similar sleeve and trouser values make it quiet rather than sharply graphic.'],
  }],
  'black-pleated-joggers': ['Black Pleated Joggers', {
    standalone: [[28, 19, 18, 14, 14], 'Black makes the lavender and white chest especially immediate. Long sewn pintucks give the relaxed open legs form without pockets competing with the type, though the overall palette is intentionally high contrast.'],
    'charcoal-tee': [[28, 18, 18, 13, 14], 'Charcoal sleeves soften the break from black joggers to lavender; dark framing and clean leg lines keep the chest forward. More dark area makes this less buoyant than the standalone.'],
    'white-tee': [[28, 18, 18, 13, 14], 'White cuffs turn the printed letters into an explicit top-half motif and the black open hems anchor it. The cuffs share the graphic’s bright value rather than preserving one isolated point.'],
    'sand-tee': [[25, 17, 17, 12, 12], 'Sand gives the black/lavender outline a muted warm interruption. The tidy pintucks prevent extra noise, but warm cuffs have no clear echo in the white print.'],
    'lilac-tee': [[27, 17, 17, 12, 13], 'Lilac expands the light upper block and black pintucks give the lower cut a defined line. The tonal sleeve junction is still less visible than the clean contrast at the free hem.'],
    'red-tee': [[25, 17, 18, 12, 13], 'Brick and the purplish red shadow suggest a stronger graphic edit against black. The open-leg line stays uncluttered, but the warm cuffs can pull the eye away from the chest.'],
    'grey-ribbed': [[28, 18, 18, 14, 14], 'Pale ribs repeat the pintuck’s linear restraint and mediate between white ink and black legs. The cuff texture is an intentional second detail rather than the simplest possible frame.'],
  }],
  'navy-blue-pleated-joggers': ['Navy blue Pleated Joggers', {
    standalone: [[28, 18, 18, 13, 14], 'Deep navy gives the lavender a tonal cool anchor while the pintuck keeps the wider leg long. White letters dominate, although the two blue-adjacent fields offer little temperature contrast.'],
    'charcoal-tee': [[26, 17, 17, 12, 13], 'Charcoal cuffs sit near the navy in dark value and isolate the lavender. They provide convincing framing, but the two near-dark shades are gentler in hue separation than the strong value break implies.'],
    'white-tee': [[28, 18, 18, 12, 14], 'Cloud-white sleeves repeat the type above a deep blue open-hem field. The layered silhouette is crisp; the only reservation is how much additional white competes for focus.'],
    'sand-tee': [[26, 16, 17, 12, 13], 'Sand adds restrained warmth to the cool lavender and navy. The pintuck is quiet enough to accommodate it, but the cuff stands apart from the white ink instead of echoing it.'],
    'lilac-tee': [[29, 17, 17, 12, 14], 'Lilac and lavender taper in colour towards navy, keeping the chest the brightest part of a purposeful cool gradient. The progression is stronger in colour than in sleeve definition.'],
    'red-tee': [[24, 16, 17, 11, 12], 'Brick sleeves connect with the print shadow while navy remains deep and clean. Red and navy together have a stronger character than the small shadow suggests, reducing the deliberate softness of lavender.'],
    'grey-ribbed': [[28, 18, 18, 14, 14], 'Grey-white ribs bridge navy and white without claiming as much attention as the white cuffs. Their fine lines respond to the pintuck, which adds quiet detail to a cool palette.'],
  }],
  'olive-green-pleated-joggers': ['Olive green Pleated Joggers', {
    standalone: [[24, 16, 18, 13, 13], 'Muted olive puts an earthy base under lavender, and a single front line keeps the wider legs clean. The colour contrast is more evident than the tonal separation at the free hem.'],
    'charcoal-tee': [[24, 16, 17, 12, 12], 'Charcoal cuffs buffer the olive purple opposition rather than adding saturation. Their darker weight at shoulder level can still feel separate from the open olive leg.'],
    'white-tee': [[26, 17, 17, 12, 13], 'White sleeves connect directly to the print, keeping olive an independent but quiet lower colour. Crisp cuffs increase movement at the edge where the pintucks otherwise suggest restraint.'],
    'sand-tee': [[27, 16, 17, 12, 13], 'Sand brings a related earthy tone upward from olive, leaving lavender central. The warm sleeve bridge is cohesive but does not separate from the top as sharply as white.'],
    'lilac-tee': [[25, 15, 16, 12, 12], 'Lilac allows olive to remain the only counter-colour and lets the white lettering punctuate the two large fields. The tonal sleeves provide too little separation to make the layer a feature.'],
    'red-tee': [[20, 14, 17, 11, 10], 'Brick cuffs echo the letter shadow and the plain pintucks cap the amount of texture. Olive and brick nonetheless become two warm-leaning accents beside lavender and dilute the graphic order.'],
    'grey-ribbed': [[26, 17, 17, 14, 13], 'Cool grey ribs cleanly separate the lavender sleeves and echo the pintuck at a smaller scale. The neutral cuff quiets the olive contrast but adds detail compared with the standalone.'],
  }],
  'brown-pleated-joggers': ['Brown Pleated Joggers', {
    standalone: [[26, 17, 18, 13, 13], 'Brown brings out the warmth of the shadow while the long pintucks give the loose legs a point of structure. The earthy contrast is less immediate than black, making this a quieter edit.'],
    'charcoal-tee': [[24, 16, 17, 12, 12], 'Charcoal cuffs shape the lavender around the letters but are cooler than the brown open-leg base. The two dark supports work in value more than in colour.'],
    'white-tee': [[27, 17, 17, 12, 13], 'White reinforces the lettering while the brown leg remains a single warm field with quiet verticals. The sleeves add brightness away from the desired chest focal point.'],
    'sand-tee': [[28, 17, 17, 13, 14], 'Sand and brown provide a graduated earthy frame that hints at the warmer shadow. Pale cuffs make that bridge stylish but slightly softens the layer break.'],
    'lilac-tee': [[26, 16, 16, 12, 12], 'Lilac keeps the dark-to-light transition at the chest and leaves brown as the sole warm field. Little sleeve edge contrast means the silhouette reads better from the leg than from the layering.'],
    'red-tee': [[26, 16, 17, 12, 13], 'Brick cuffs talk to brown and the print shadow while the pintuck keeps the leg unbusy. The warmer volume now spreads across two areas, reducing the cool lavender’s cleanness.'],
    'grey-ribbed': [[27, 17, 17, 14, 14], 'The fine grey ribs and dark brown pintucks add a deliberate line rhythm without more graphics. The grey is a quieter bridge to white, but less directly linked to brown than sand is.'],
  }],
  'grey-pleated-joggers': ['Grey Pleated Joggers', {
    standalone: [[27, 17, 18, 13, 13], 'A straight grey field gives the lavender sole colour leadership; its pintucks counter the broad top with a clean vertical. The grey is approximate, so the exact strength of the hem break is uncertain.'],
    'charcoal-tee': [[27, 17, 17, 12, 13], 'Darker charcoal cuffs and grey legs give the pale top two graded neutral supports. This clarifies the shoulder but removes some of the standalone’s lightness.'],
    'white-tee': [[27, 17, 17, 12, 13], 'White cuffs and chest white read as one clean accent above simple grey pintucks. The sleeves take some focus that the mostly low-detail bottom would otherwise leave to the graphic.'],
    'sand-tee': [[25, 15, 17, 12, 12], 'Sand gives warmth to an otherwise cool grey outfit without adding another graphic. It remains a small but isolated hue and does not clarify how pale the actual trouser will read.'],
    'lilac-tee': [[28, 16, 16, 12, 13], 'Closely related lavender and lilac sit naturally above simple grey legs. The thin value difference at the sleeve makes the layer flatter even as the pintuck keeps the bottom defined.'],
    'red-tee': [[25, 16, 17, 11, 12], 'Brick is readable against grey and links plausibly to the shadow in the lettering. It shifts attention outward, while a grey neutral base alone would have put it on the chest.'],
    'grey-ribbed': [[29, 18, 17, 14, 14], 'Silver-grey ribs make a delicate tonal and linear echo of grey pintucks, supporting the print without more colour. A close real-world grey value could still soften separation between the two light pieces.'],
  }],
  'reddish-brown-carpenter-jeans': ['Reddish brown carpenter jeans', {
    standalone: [[27, 17, 17, 12, 14], 'Reddish brown picks up the shadow’s warmer cast and puts plain lavender above workwear. Large patch pockets and hammer loop add shape and character but make this less graphic-led than plain straight jeans.'],
    'charcoal-tee': [[25, 16, 17, 11, 12], 'Charcoal cuffs make a clear upper frame while reddish brown carries warmth below. Dark cuffs and utility patches give the composition more weight at the edges than at the chest.'],
    'white-tee': [[27, 18, 17, 11, 14], 'White sleeves give the print a clean repeat and leave the red-brown denim as the single large warm block. Patch seams and cuffs are more noticeable, but the contrast order remains understandable.'],
    'sand-tee': [[28, 17, 17, 12, 14], 'Sand carries the warmth of red-brown workwear into the sleeve and lets lavender be the cool center. The lower patch zones stay visually heavier than the soft upper transition.'],
    'lilac-tee': [[27, 16, 16, 11, 13], 'Lilac keeps the upper plane uninterrupted above reddish-brown utilitarian detail. Keeping the sleeve demarcation soft helps the outline, but makes the added layer less purposeful.'],
    'red-tee': [[27, 16, 17, 11, 13], 'Brick cuffs link the deep red-brown leg with the shadow, giving the colours a more direct relationship than charcoal. That warm frame and the pocket detail also pull attention from the type.'],
    'grey-ribbed': [[27, 17, 17, 13, 13], 'Fine cool ribs emphasize the sleeve junction without mimicking the large warm patch pockets. The balance has a credible texture contrast, but is more layered visually than the isolated front graphic.'],
  }],
  'olive-green-carpenter-jeans': ['Olive green carpenter jeans', {
    standalone: [[23, 16, 16, 11, 12], 'Dark muted olive adds a workwear counterpoint to lavender. The broad hems and long front panels make the leg substantial enough to oppose, rather than merely frame, the dropped shoulder.'],
    'charcoal-tee': [[24, 16, 16, 11, 12], 'Charcoal neutralizes the palette at the cuffs and lets olive remain the main counter-colour. The combined wide hems, large patches and dark upper edge create a heavier skater silhouette.'],
    'white-tee': [[25, 17, 16, 11, 13], 'White cuffs repeat the chest while the wide workwear leg remains distinctly olive. Panel seams and bright sleeves share the action, so the print no longer has the lightest detail exclusively.'],
    'sand-tee': [[26, 16, 16, 11, 13], 'Sand sleeves relate to muted olive’s earthy cast and support a clear cool/warm division. The subdued cuffs do not lessen the competing broad hems and carpenter pocket geometry.'],
    'lilac-tee': [[24, 15, 15, 10, 11], 'Lilac consolidates the cool zone above the olive panels and white stays central. The soft sleeve seam leaves the eye on the broad leg rather than clarifying the layering shape.'],
    'red-tee': [[19, 13, 16, 9, 10], 'Brick cuffs reference the shadow, but olive panels and deep red at the sleeves build a competing palette. Wider legs and large utility features also make visual rest scarce.'],
    'grey-ribbed': [[25, 16, 16, 12, 12], 'Pale neutral ribs are quieter than white and give the sleeves a clear material break above olive. Vertical ribs compete less than graphic sleeve art would, yet the panelled bottom remains dominant in volume.'],
  }],
  'blue-grey-carpenter-jeans': ['Blue-grey carpenter jeans', {
    standalone: [[28, 17, 17, 12, 14], 'Slate denim gives the lavender a soft blue-adjacent foundation without becoming dark navy. Relaxed carpenter details counter the rounded letters, though the loop and patches add a second kind of character.'],
    'charcoal-tee': [[27, 17, 17, 11, 13], 'Charcoal sleeves make a darker step into the slate and separate the lavender more clearly. Cuff weight and carpenter features leave less breathing room than the plain blue pairing.'],
    'white-tee': [[28, 18, 17, 11, 14], 'White sleeves lift the lavender field and echo the print against subdued slate. The bright arms make the upper part more graphic while the workwear patches remain a quieter point below.'],
    'sand-tee': [[25, 16, 17, 11, 12], 'Sand introduces warmth to the slate-and-lavender cool field. The warmer cuff is isolated and relaxed carpenter stitching does more to define the leg than to tie that accent in.'],
    'lilac-tee': [[28, 16, 16, 11, 13], 'Lilac adds a neighbouring purple to muted slate while keeping the letters as the brightest spot. The soft sleeve junction is less clear alongside the leg’s distinct utility shapes.'],
    'red-tee': [[24, 16, 17, 10, 12], 'Brick sleeves add a warm counterpoint linked to the shadow. The subdued slate can accommodate it, though both cuff and tool pocket detail make the look less compact.'],
    'grey-ribbed': [[28, 17, 17, 13, 14], 'Silver-grey ribs tie into the slate’s grey cast, with fine detail scaled down from the workwear pockets. The coherent colour choice still makes a busier material story than the unlayered tee.'],
  }],
  'deep-black-carpenter-jeans': ['Deep-black carpenter jeans', {
    standalone: [[28, 19, 17, 12, 14], 'Solid black makes the lavender read cleanly while the large workwear patches register via shape rather than hue. The relaxed straight cut supports the tee, with more lower detail than plain black denim.'],
    'charcoal-tee': [[28, 18, 17, 12, 14], 'Charcoal frames the lavender against black carpenter legs without another hue. The deep workwear palette coheres, though the dark cuffs and tool-pocket shapes add upper and lower weight.'],
    'white-tee': [[28, 18, 17, 11, 14], 'Cloud-white sleeves repeat the rounded type and black gives the sharpest lower boundary. The sleeves increase flash, while utility geometry prevents a totally minimal reading.'],
    'sand-tee': [[25, 16, 17, 11, 12], 'Muted sand lets in warmth without disturbing the black-and-lavender value order. The cuffs feel distinctly separate from the lettering and black leg, and tool pockets add another set of edges.'],
    'lilac-tee': [[27, 17, 16, 11, 13], 'Lilac makes a larger lavender block against black workwear and holds chest white as the focal point. Near-tonal sleeves give less shape to the layered tee than the trouser detail gives the leg.'],
    'red-tee': [[25, 17, 17, 10, 13], 'Brick cuffs answer the print’s shadow against an assertive black carpenter base. Their brightness beyond the letters makes this a deliberate statement rather than the cleanest graphic treatment.'],
    'grey-ribbed': [[28, 18, 17, 13, 14], 'Silver-grey ribs bridge the print and deep black more gently than white cuffs. Fine texture stays at the sleeves and gives the broad patches a textural counterpoint, albeit not minimalism.'],
  }],
};

const evidence = 'Bounded review of the supplied front product image and the extracted sticker; exact owned bottom and six qualified crew-inner descriptions. No back view, on-body evidence, personal rating or editorial production. Size, fibre, weight, exact dye and personal fit are unknown.';

export function chillOutGraphicTeeCompositions(keyFor: (outfit: Outfit) => string): OnboardedEntry['compositions'] {
  return Object.fromEntries(Object.entries(edits).flatMap(([bottomId, [bottomName, variants]]) =>
    (Object.keys(treatments) as Treatment[]).map(treatment => {
      const standalone = treatment === 'standalone';
      const outfit: Outfit = standalone
        ? { topId: chillOutGraphicTeeId, bottomId, tuck: 'untucked' }
        : { topId: treatment, bottomId, layered: true, shortSleeveColor: `owned-${chillOutGraphicTeeId}` };
      const [points, reason] = variants[treatment];
      const note = `${reason} ${standalone ? 'Standalone graphic tee untucked.' : 'Tucked full-sleeve crew inner, graphic tee untucked.'}`;
      const row: OnboardedEntry['compositions'][string] = {
        recommendation: {
          title: `Lavender Chill Out / ${treatments[treatment]} / ${bottomName}`,
          mood: 'statement', score: 0, status: 'held', reason: note,
          principle: 'Selectable manual Graphic Tees pairing, not a curated recommendation or a personal rating.',
          focalPoint: 'White CHILL OUT lettering with burgundy-like shadow on lavender',
        },
        assessment: { points, note, version: chillOutGraphicTeeEdition, reviewed: '2026-12-27',
          reviewer: 'GitHub Copilot (worker model ID not exposed)', evidence },
      };
      return [keyFor(outfit), row];
    }),
  ));
}
