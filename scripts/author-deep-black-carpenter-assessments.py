"""Serialize individually authored deep-black carpenter whole-outfit judgments."""

import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
ID = "deep-black-carpenter-jeans"
VERSION = "valet-fashion-deep-black-carpenter-2026-12-25"
OUTERS = [
    ("charcoal-half-sleeve", "charcoal", "Charcoal waffle"),
    ("olive-half-sleeve", "light-olive", "Muted khaki-olive waffle"),
    ("white-half-sleeve", "cloud-white", "Cloud-white waffle"),
    ("sand-half-sleeve", "warm-sand", "Warm-sand waffle"),
    ("navy-half-sleeve", "navy-blue", "Dusky-blue smooth"),
    ("deep-black-oversized-tee", "owned-deep-black-oversized-tee", "Deep-black smooth"),
    ("maroon-oversized-tee", "owned-maroon-oversized-tee", "Maroon smooth"),
]
INNERS = [
    ("charcoal-tee", "Charcoal smooth crew"),
    ("white-tee", "Cloud-white smooth crew"),
    ("sand-tee", "Sand smooth crew"),
    ("lilac-tee", "Lilac smooth crew"),
    ("red-tee", "Brick-red smooth crew"),
    ("grey-ribbed", "Silver-grey ribbed crew"),
    ("light-blue-long-sleeve", "Light-blue crew"),
    ("camel-ribbed", "Camel ribbed crew"),
    ("charcoal-ribbed", "Charcoal ribbed crew"),
    ("olive-green-ribbed", "Olive-green ribbed crew"),
    ("baby-pink-long-sleeve", "Baby-pink crew"),
    ("navy-blue-long-sleeve", "Navy-blue crew"),
]
HALF = [
    ([24, 14, 17, 12, 12], [24, 15, 18, 12, 12],
     "Charcoal waffle is a restrained upper field over deeper black utility denim; low value separation leaves the patch pockets and waffle carrying most of the interest."),
    ([27, 17, 17, 12, 14], [27, 18, 18, 12, 14],
     "Muted khaki-olive gives the deep-black carpenter legs a earthy upper focus and a clear utility direction; waffle and pocket stitching can become competing small-scale detail."),
    ([28, 19, 18, 13, 14], [28, 19, 18, 13, 14],
     "Cloud-white waffle against deep-black carpenter denim makes a crisp graphic pairing with a textured upper focus; the severe light/dark split can overpower subtle lower seams."),
    ([27, 18, 17, 12, 13], [27, 18, 18, 12, 13],
     "Warm-sand waffle supplies a soft warm focal field against deep black; relaxed utility legs ground it, though peach-beige sweetness is less forceful than the pocket construction."),
    ([25, 15, 17, 11, 13], [25, 16, 18, 11, 13],
     "Smooth dusky blue and deep black form a muted cool upper-to-lower progression; modest value separation and two quiet surfaces make the utility seams essential."),
    ([24, 12, 17, 11, 12], [24, 13, 17, 11, 12],
     "Deep-black smooth tee and deep-black carpenter legs give a deliberately monochrome relaxed uniform; the broad dark field lacks a strong focal boundary despite pocket detail."),
    ([27, 16, 17, 11, 14], [27, 17, 18, 11, 14],
     "Maroon smooth tee places a rich restrained colour above deep-black utility denim; shared dark values reduce colour visibility, so construction rather than high contrast leads."),
]

# Each row follows OUTERS order; all five points are literal whole-palette judgments.
LAYERED = {
    "charcoal-tee": [
        ([23, 12, 17, 12, 11], "Charcoal sleeves under charcoal waffle over deep black produce a consistent dark utility stack; near-identical upper values obscure the reason for the sleeve layer."),
        ([26, 16, 17, 12, 13], "Charcoal sleeves quietly support khaki-olive waffle above deep black; the olive torso leads clearly, but the dark cuffs merge into the lower field."),
        ([28, 19, 18, 13, 14], "Charcoal sleeves bracket cloud-white waffle and reconnect it to deep-black denim; the graphic frame is convincing, though fine lower pocket seams recede."),
        ([27, 18, 17, 12, 13], "Charcoal sleeves frame warm-sand waffle over deep black with a controlled warm centre; similar charcoal/black depth makes the arm and trouser boundaries understated."),
        ([24, 13, 17, 11, 12], "Charcoal sleeves and dusky-blue smooth torso give deep-black denim a cool tonal stack; weak sleeve separation keeps the layer less legible than a lighter inner."),
        ([23, 11, 17, 11, 11], "Charcoal sleeves lighten a deep-black smooth torso and deep-black carpenter legs only slightly; the dark silhouette is cohesive but its layer hierarchy remains subdued."),
        ([26, 15, 17, 11, 13], "Charcoal sleeves restrain the maroon smooth torso against deep black; the rich central colour supplies character but all three fields stay fairly dark."),
    ],
    "white-tee": [
        ([28, 19, 18, 13, 14], "White sleeves cut a clear bracket around charcoal waffle over deep black; the arm contrast makes the layer readable but may pull focus away from utility pockets."),
        ([27, 18, 18, 13, 14], "White sleeves brighten khaki-olive waffle above deep black with a clean earthy centre; two strong light/dark edges can fragment the otherwise relaxed silhouette."),
        ([27, 18, 17, 13, 13], "White sleeves and cloud-white waffle unite a light upper block over deep-black denim; texture distinguishes the torso but colour does not explain the added layer."),
        ([27, 18, 18, 12, 13], "White sleeves cool warm-sand waffle over deep-black legs; a softly graded upper palette is balanced, though the brightest sleeves compete with the sand torso."),
        ([28, 19, 18, 12, 14], "White sleeves make the smooth dusky-blue torso readable over deep black; the cool three-level hierarchy is strong, while vivid sleeve edges lessen the lower detail focus."),
        ([28, 19, 18, 12, 14], "White sleeves interrupt a deep-black smooth torso and matching carpenter legs with deliberate graphic accents; the arms become the focus rather than the pocketed trousers."),
        ([28, 18, 18, 12, 14], "White sleeves illuminate a maroon smooth torso above deep-black denim; rich colour and clean framing cohere, but the sleeve contrast is sharper than the soft maroon field."),
    ],
    "sand-tee": [
        ([27, 18, 18, 12, 13], "Sand sleeves warm the charcoal-waffle torso over deep black; a dark central spine holds the layered utility look, but sleeve warmth becomes the main accent."),
        ([27, 17, 18, 12, 14], "Sand sleeves and khaki-olive waffle form a muted earth-toned upper over deep black; compatible warmth suits utility detail, though the two upper colours can blend."),
        ([27, 18, 18, 12, 13], "Sand sleeves soften cloud-white waffle above deep-black denim; the white torso leads a gentle warm-neutral hierarchy, but pale edges still divide the upper silhouette."),
        ([25, 15, 17, 12, 12], "Sand sleeves under warm-sand waffle over deep black give a coherent warm upper block; close beige values weaken sleeve-layer definition despite the clear trouser boundary."),
        ([27, 17, 18, 11, 14], "Sand sleeves counter the cool dusky-blue smooth torso above deep black; warm/cool framing has character, but neither supporting upper colour should compete with the central blue."),
        ([27, 18, 18, 11, 13], "Sand sleeves frame deep-black smooth tee and carpenter denim as one dark core; the warm accent is controlled, but visible sleeve bands carry almost all the colour."),
        ([27, 17, 18, 11, 14], "Sand sleeves lighten maroon smooth tee over deep-black denim into a warm rich centre; the earthy accent works, though both coloured upper fields seek attention."),
    ],
    "lilac-tee": [
        ([27, 18, 18, 12, 14], "Lilac sleeves add a soft cool accent around charcoal waffle above deep-black utility legs; the dark spine grounds the pastel, while pale arms dominate the small pocket seams."),
        ([25, 16, 17, 12, 13], "Lilac sleeves and khaki-olive waffle create an unusual soft cool/earthy contrast over deep black; both upper hues compete, making the centre less settled."),
        ([28, 19, 18, 13, 14], "Lilac sleeves give cloud-white waffle a gentle cool frame above deep-black carpenter legs; the bright torso stays primary, though subtle pastel separation depends on approximate dyes."),
        ([26, 17, 18, 12, 13], "Lilac sleeves surround warm-sand waffle above deep black with a soft warm/cool exchange; matching gentle saturation helps, but two pastel fields weaken a decisive focus."),
        ([27, 17, 18, 11, 14], "Lilac sleeves lighten dusky-blue smooth tee over deep-black denim in a cool tonal progression; the sleeve accent is readable, but the torso-to-trouser boundary remains quiet."),
        ([27, 18, 18, 11, 14], "Lilac sleeves animate a deep-black smooth torso and matching utility legs with a restrained pastel accent; most character resides in the sleeves rather than surface contrast."),
        ([25, 16, 17, 11, 13], "Lilac sleeves and maroon smooth tee share a purple-red relationship over deep black; the softer accent has charm but competes with the richer torso for colour focus."),
    ],
    "red-tee": [
        ([27, 17, 18, 12, 14], "Brick-red sleeves provide a concentrated warm accent around charcoal waffle above deep black; the neutral spine contains them, but saturated arms can eclipse pocket detail."),
        ([25, 15, 17, 12, 13], "Brick-red sleeves and khaki-olive waffle make a strongly contrasted earthy upper over deep-black denim; both hues are assertive, so the sleeve framing is less quiet."),
        ([27, 18, 18, 13, 14], "Brick-red sleeves energise cloud-white waffle over deep-black legs with a graphic warm accent; three distinct fields are readable but the red arms can steal the white torso focus."),
        ([26, 17, 18, 12, 13], "Brick-red sleeves strengthen the warmth of sand waffle above deep black; the sand torso moderates saturation, though the sleeve colour remains louder than the utility construction."),
        ([25, 16, 17, 11, 13], "Brick-red sleeves oppose a muted dusky-blue smooth torso over deep black; the lively warm/cool exchange is intentional, but two coloured areas compete without a clear quiet support."),
        ([27, 18, 18, 11, 14], "Brick-red sleeves stand out against a deep-black smooth torso and carpenter legs; the single vivid accent is clear, though the large black field loses finer construction detail."),
        ([24, 14, 17, 11, 12], "Brick-red sleeves beside maroon smooth tee above deep black build a related red family; different saturation and close hue roles make the sleeves louder than the intended torso."),
    ],
    "grey-ribbed": [
        ([27, 18, 18, 13, 14], "Silver-grey ribbed sleeves frame charcoal waffle above deep black with ordered neutral values; ribs and waffle make the layer tactile but can crowd utility stitching."),
        ([27, 18, 18, 13, 14], "Silver-grey ribbed sleeves cool khaki-olive waffle above deep-black denim; the muted torso leads, though three surface rhythms risk drawing attention to detail everywhere."),
        ([27, 18, 18, 13, 13], "Silver-grey ribbed sleeves shade cloud-white waffle into deep-black denim with a clear neutral gradient; pale values stay coherent but ribs add another pattern beside the waffle."),
        ([27, 18, 18, 12, 13], "Silver-grey ribbed sleeves balance warm-sand waffle over deep black; cool framing clarifies the torso, but exposed ribs and waffle compete at the sleeve junction."),
        ([28, 18, 18, 12, 14], "Silver-grey ribbed sleeves contrast the smooth dusky-blue torso over deep black; the single visible rib texture gives structure, though cool upper colours limit warmth and surprise."),
        ([28, 19, 18, 12, 14], "Silver-grey ribbed sleeves articulate a deep-black smooth torso and carpenter denim; neutral contrast and ribs define the layer, while lower black stitching remains low-key."),
        ([28, 18, 18, 12, 14], "Silver-grey ribbed sleeves give maroon smooth tee a cool pale frame above deep black; the rich torso leads clearly, but bright sleeve ribs still catch competing attention."),
    ],
    "light-blue-long-sleeve": [
        ([27, 18, 18, 12, 13], "Light-blue sleeves soften charcoal waffle above deep black with a cool bright frame; the neutral centre grounds the colour, but arm contrast outweighs subtle lower detail."),
        ([26, 17, 18, 12, 13], "Light-blue sleeves cool khaki-olive waffle over deep-black denim; both muted hues are workable, though the warm torso and cool sleeve accent divide attention."),
        ([28, 19, 18, 12, 14], "Light-blue sleeves shade cloud-white waffle above deep black into a calm cool upper palette; white remains the focal field, but delicate blue/white separation is dye-dependent."),
        ([27, 18, 18, 12, 14], "Light-blue sleeves frame warm-sand waffle above deep black with a gentle warm/cool balance; the sand centre stays legible, though pastel arms slightly soften utility character."),
        ([27, 17, 18, 11, 13], "Light-blue sleeves and dusky-blue smooth torso form a cool graded upper above deep black; sleeve contrast works, but the two blues reduce the layer's novelty."),
        ([27, 18, 18, 11, 14], "Light-blue sleeves brighten the deep-black smooth torso and matching carpenter legs as one cool accent; the dark core coheres but low-value seams are not a strong second focus."),
        ([27, 17, 18, 11, 14], "Light-blue sleeves counter a maroon smooth torso above deep black with clear cool/warm contrast; the rich centre leads, although the pale arms remain prominent."),
    ],
    "camel-ribbed": [
        ([27, 18, 18, 13, 14], "Camel ribbed sleeves warm charcoal waffle over deep black; the restrained neutral core keeps the earthy accent coherent, but ribs and waffle can compete with tool-pocket stitching."),
        ([27, 17, 18, 13, 14], "Camel ribbed sleeves support khaki-olive waffle above deep-black legs with an earthy utility palette; near warmth unifies the upper, though its two textures add visual density."),
        ([27, 18, 18, 13, 14], "Camel ribbed sleeves frame cloud-white waffle above deep-black denim with a warm intermediate value; the torso stays primary, but rib/waffle transitions are busy."),
        ([26, 16, 17, 12, 13], "Camel ribbed sleeves and warm-sand waffle form related warm upper fields over deep black; a quieter value shift helps unity but weakens the layered sleeve outline."),
        ([27, 18, 18, 12, 14], "Camel ribbed sleeves enliven dusky-blue smooth tee above deep black with warm texture against a cool centre; the exchange is convincing, though the sleeves draw considerable focus."),
        ([27, 18, 18, 12, 14], "Camel ribbed sleeves break up deep-black smooth torso and utility legs with one warm textured accent; the clear framing works but the black lower construction remains visually recessive."),
        ([27, 17, 18, 12, 14], "Camel ribbed sleeves complement a rich maroon smooth torso above deep-black denim with earthy warmth; two warm areas have character but can compete for dominance."),
    ],
    "charcoal-ribbed": [
        ([24, 12, 17, 12, 12], "Charcoal ribbed sleeves under charcoal waffle above deep black make a dark tonal utility stack; texture helps distinguish the sleeves, but value barely does."),
        ([26, 16, 18, 12, 13], "Charcoal ribbed sleeves support khaki-olive waffle over deep black without adding another hue; the earthy torso leads, though visible ribs and waffle complicate its edges."),
        ([28, 19, 18, 13, 14], "Charcoal ribbed sleeves frame cloud-white waffle and reconnect it to deep-black legs; strong graphic hierarchy works, but two patterned upper surfaces can crowd the pocket seams."),
        ([27, 18, 18, 12, 13], "Charcoal ribbed sleeves give warm-sand waffle a dark textured bracket above deep black; the warm torso is clear, though arm-to-leg tonal separation is modest."),
        ([25, 14, 18, 12, 13], "Charcoal ribbed sleeves distinguish the smooth dusky-blue torso over deep black by surface rather than bright contrast; the cool dark stack is coherent but restrained in focus."),
        ([24, 12, 17, 12, 12], "Charcoal ribbed sleeves subtly separate from deep-black smooth torso and carpenter legs; texture rescues the monochrome layer, but its low-value boundary remains weak."),
        ([26, 15, 18, 12, 13], "Charcoal ribbed sleeves support maroon smooth tee above deep black with a restrained dark frame; ribs add definition, but the rich torso still shares close dark values."),
    ],
    "olive-green-ribbed": [
        ([25, 15, 18, 12, 13], "Olive-green ribbed sleeves under charcoal waffle over deep black give a subdued earthy accent; dark sleeve values and layered surface detail reduce a clear arm boundary."),
        ([25, 14, 17, 12, 13], "Olive-green ribbed sleeves and khaki-olive waffle unite an earthy upper over deep black; related greens suit utility denim, but close hue roles make the layer less distinct."),
        ([27, 18, 18, 13, 14], "Olive-green ribbed sleeves surround cloud-white waffle above deep black with an earthy dark frame; the bright torso leads, while rib and waffle rhythms compete locally."),
        ([27, 17, 18, 12, 14], "Olive-green ribbed sleeves ground warm-sand waffle above deep-black denim in a natural earthy palette; the sand centre leads, though dark arms merge somewhat with the trousers."),
        ([25, 15, 18, 12, 13], "Olive-green ribbed sleeves and dusky-blue smooth tee give deep-black denim a muted cool/earthy upper; ribs add separation but neither upper field is a decisive light focus."),
        ([25, 14, 18, 12, 13], "Olive-green ribbed sleeves animate deep-black smooth torso and carpenter legs with a dark earthy accent; surface contrast helps, but low values keep sleeve hierarchy subdued."),
        ([25, 15, 18, 12, 13], "Olive-green ribbed sleeves and maroon smooth tee create rich earthy contrast above deep black; the palette has character but the two dark colours compete rather than frame quietly."),
    ],
    "baby-pink-long-sleeve": [
        ([27, 18, 18, 12, 14], "Baby-pink sleeves soften charcoal waffle above deep-black utility legs into a deliberate pastel/dark contrast; the pale arms are expressive but can distract from patch pockets."),
        ([26, 17, 18, 12, 13], "Baby-pink sleeves lighten khaki-olive waffle above deep black with a soft earthy/pastel exchange; muted saturation helps, though two contrasting upper colours divide the focus."),
        ([28, 19, 18, 12, 14], "Baby-pink sleeves give cloud-white waffle a gentle warm frame above deep-black denim; the bright torso remains primary, but delicate colour edges depend on approximate swatches."),
        ([26, 17, 18, 12, 13], "Baby-pink sleeves and warm-sand waffle make a softly warm upper block over deep black; colour affinity is gentle, though the similar light fields weaken a decisive sleeve hierarchy."),
        ([27, 18, 18, 11, 14], "Baby-pink sleeves counter the dusky-blue smooth torso above deep black with a clear soft warm/cool contrast; the blue centre leads, but the light arms become a strong competing accent."),
        ([27, 18, 18, 11, 14], "Baby-pink sleeves interrupt deep-black smooth torso and carpenter legs with one gentle warm accent; the dark core grounds the pastel, though lower seams remain a quiet detail."),
        ([26, 17, 18, 11, 13], "Baby-pink sleeves lighten a maroon smooth torso above deep black within a related red family; the richer centre leads, but paired pink/red areas reduce the layer's colour surprise."),
    ],
    "navy-blue-long-sleeve": [
        ([24, 13, 17, 12, 12], "Navy-blue sleeves under charcoal waffle over deep black give a cool dark utility stack; subdued values cohere but make the sleeve layer difficult to distinguish."),
        ([26, 16, 18, 12, 13], "Navy-blue sleeves support khaki-olive waffle above deep-black legs with a muted cool/earthy frame; the olive torso leads, though dark arms recede into the trousers."),
        ([28, 19, 18, 13, 14], "Navy-blue sleeves frame cloud-white waffle above deep black with a graphic cool bracket; the white centre is decisive, while the dark sleeve/denim boundary stays understated."),
        ([27, 18, 18, 12, 14], "Navy-blue sleeves ground warm-sand waffle above deep black with a quiet cool frame; the warm torso leads, but the dark sleeves and lower field share close depth."),
        ([24, 13, 17, 11, 12], "Navy-blue sleeves and dusky-blue smooth tee form a close cool upper over deep black; tonal unity is intentional, though the sleeves add little focal definition."),
        ([24, 12, 17, 11, 12], "Navy-blue sleeves beside a deep-black smooth torso and carpenter legs make a nearly dark-uniform stack; the slight blue accent is controlled but not strongly readable."),
        ([25, 14, 18, 11, 13], "Navy-blue sleeves and maroon smooth tee give deep black a restrained rich cool/warm upper; both colours have character but dark values leave the central hierarchy unresolved."),
    ],
}
SWEATSHIRTS = [
    ("grey-oversized-sweatshirt", "Grey oversized sweatshirt", [27, 18, 17, 12, 13],
     "Medium grey oversized crew above deep-black relaxed carpenter legs gives a clear neutral value hierarchy and coherent volume; the broad free rib hem may obscure the upper patch pockets."),
    ("black-oversized-sweatshirt", "Black oversized sweatshirt", [24, 12, 17, 11, 12],
     "Black oversized crew over deeper-black carpenter denim makes a relaxed dark uniform; rib edges and denim stitching supply structure, but a bulky upper hem and weak contrast mute the waist."),
    ("olive-sweatshirt", "Olive sweatshirt", [27, 17, 18, 12, 14],
     "Olive crew above deep-black utility legs makes an earthy focused torso and an intentional casual silhouette; its smooth-looking face leaves lower stitching prominent, but dark values limit separation."),
    ("mocha-bisque-sweatshirt", "Mocha bisque sweatshirt", [27, 17, 18, 12, 13],
     "Mocha-bisque crew warms deep-black carpenter denim with a controlled brown upper focus; the relaxed utility base grounds it, though muted brown and black produce a quiet rather than graphic boundary."),
    ("pink-clay-sweatshirt", "Pink clay sweatshirt", [27, 18, 18, 12, 14],
     "Owner-corrected light blush-pink crew above deep-black carpenter legs makes a soft bright focus against firm utility detail; the pastel/denim contrast is deliberate but pocket seams can recede under the light torso."),
    ("burgundy-sweatshirt", "Burgundy sweatshirt", [27, 16, 18, 12, 14],
     "Burgundy crew gives deep-black carpenter legs a rich restrained upper colour and relaxed coherence; both fields are dark, so hem ribs and utility seams must provide the boundary."),
    ("light-green-sweatshirt", "Light green sweatshirt", [27, 18, 18, 12, 14],
     "Pale light-green crew leads clearly above deep-black utility denim with a gentle earthy contrast; the soft colour is readable, though its lightness draws more attention than fine lower pocket detail."),
    ("navy-blue-sweatshirt", "Navy blue sweatshirt", [24, 13, 18, 11, 12],
     "Navy-blue crew and deep-black carpenter legs create a cool dark casual stack with coherent relaxed cuts; limited value separation and a smooth-looking upper make the composition understated in focus."),
    ("brown-sweatshirt", "Brown sweatshirt", [27, 17, 18, 12, 14],
     "Warm brown crew puts an earthy centre above deep-black carpenter denim, supporting the utility direction without extra layers; the strong brown field leads, but lower black seams remain subtle."),
    ("dark-brown-sweatshirt", "Dark brown sweatshirt", [25, 14, 18, 12, 13],
     "Dark-brown crew over deep-black carpenter legs offers a subdued warm tonal uniform with relaxed structure; close dark values soften the upper/lower boundary and leave little bright focal relief."),
]
MANDARINS = [
    ("brown-mandarin-collar-shirt", "Brown button-through Mandarin", [25, 14, 17, 11, 13],
     "Dark brown band-collar shirt above deep-black relaxed carpenter legs gives a restrained warm tonal upper; the full-button centre structures the torso, but close dark values and the curved free hem obscure some utility waist detail."),
    ("olive-green-mandarin-collar-shirt", "Dark-green button-through Mandarin", [25, 14, 17, 12, 13],
     "Owner-corrected dark muted green band-collar shirt above deep black makes a subdued earthy utility pairing; light buttons give the torso a small focal spine, though the dark shirt and carpenter legs have weak value separation."),
    ("black-mandarin-collar-shirt", "Black button-through Mandarin", [24, 12, 17, 11, 12],
     "Black full-button Mandarin shirt over deep-black carpenter denim is a deliberate dark uniform; the band collar and front closure supply structure, but monochrome fields hide pocket seams and weaken the upper/lower boundary."),
    ("dark-maroon-mandarin-collar-shirt", "Dark-maroon button-through Mandarin", [26, 15, 17, 11, 14],
     "Dark maroon band-collar shirt gives deep-black utility denim a rich restrained upper colour and ordered full-button front; its dark value makes the hue subtle, while the curved untucked hem covers upper patch-pocket detail."),
    ("light-brown-slub-mandarin-shirt", "Light-brown slub Mandarin popover", [27, 18, 17, 13, 14],
     "Light-brown slub band-collar popover above deep-black carpenter legs makes a warm textured focal field with a clear value boundary; its very short chest placket and single patch pocket echo utility detail, but slub and denim stitching can compete."),
    ("navy-striped-mandarin-shirt", "Navy grouped-stripe Mandarin", [27, 17, 17, 12, 14],
     "Navy grouped-stripe band-collar shirt gives deep-black carpenter legs an intentional patterned upper focus; grouped vertical stripes structure the torso, but multiple stripe and utility-seam rhythms compete and the dark ground limits lower separation."),
    ("baby-pink-textured-mandarin-shirt", "Baby-pink basketweave Mandarin", [27, 19, 17, 13, 14],
     "Pale baby-pink basketweave band-collar shirt above deep-black carpenter denim makes a soft bright torso against firm utility construction; tactile cloth and patch pockets have character, but the light textured shirt draws nearly all the attention."),
    ("mint-mandarin-popover-shirt", "Mint/sage Mandarin popover", [27, 18, 17, 12, 14],
     "Pale mint/sage band-collar popover above deep-black utility legs makes a gentle earthy focal field with clear light/dark placement; the short chest placket and pocket echo practical detail, but the free curved hem hides the waist and some patch pockets."),
]
POPOVER = [
    ("tucked", [24, 13, 18, 12, 13],
     "Deep-black spread-collar popover tucked into deep-black relaxed carpenter jeans gives a deliberately dark tailored/utility contrast; the open collar and exposed waistband articulate the torso, but near-identical values hide pocket detail and unmeasured tuck bulk may interrupt the line."),
    ("untucked", [24, 12, 17, 12, 12],
     "Deep-black spread-collar popover untucked above deep-black relaxed carpenter legs creates a coherent dark casual uniform; the three-button chest placket and single pocket structure the upper, but the free hem covers the utility waist and monochrome fields weaken the focal boundary."),
]
GEOMETRY = (
    " Deep-black carpenter denim retains the owner-confirmed relaxed/baggy straight brown construction, "
    "large front patch pockets, side tool pockets and wearer-left hammer loop; narrower than wide olive. "
    "Colour and geometry are approximations; size, fibre, weight, dimensions and personal fit unknown."
)
EVIDENCE = (
    "Metadata-led whole-outfit 30/20/20/15/15 review with individually authored literal tuples. "
    "Author inspected corrected brown transparent product, new black opaque/transparent/outlined contact sheet on light/dark backgrounds "
    "and native pocket-detail crop; no on-person exact outfit photographs reviewed. "
    "Product evidence: .local/garment-onboarding/deep-black-carpenter-jeans/asset-evidence.json. "
    "Owned seven outer colours, twelve crew inners and ten sweatshirt colours from current carpenter contract and wardrobe. "
    "Eight current Mandarin constructions and the existing deep-black spread-collar popover are metadata-led from their style contracts; no new shirt photographs inspected by this author. "
    "Charcoal implicit/explicit keys intentionally share one physical composition without merging saved identities. "
    "No copied brown/olive colour rows, RGB-score heuristic, runtime inference, model/pose/footwear/background points, personal stars or production authority."
)


def entry(title, points, note):
    return {
        "recommendation": {
            "title": title, "reason": note, "score": 0, "status": "held", "mood": "everyday",
            "principle": "Owned relaxed carpenter utility composition; existing recommendation curation unchanged",
            "focalPoint": "The described upper colour hierarchy against deep-black carpenter construction",
        },
        "assessment": {
            "points": points, "note": note, "version": VERSION, "reviewed": "2026-12-25",
            "reviewer": "GitHub Copilot (runtime model identity not exposed to this agent)", "evidence": EVIDENCE,
        },
    }


def main():
    contract = json.loads((ROOT / "src" / "carpenter-jeans-contract.json").read_text(encoding="utf-8"))
    if [x[0] for x in OUTERS] != contract["outerIds"] or [x[0] for x in INNERS] != contract["innerIds"]:
        raise ValueError("Partner scope changed; new manual review required.")
    if [x[0] for x in SWEATSHIRTS] != contract["recipes"]["sweatshirt"]["topIds"]:
        raise ValueError("Sweatshirt scope changed; new manual review required.")
    mandarin_style = json.loads((ROOT / "src" / "mandarin-style.json").read_text(encoding="utf-8"))
    if [x[0] for x in MANDARINS] != [x["id"] for x in mandarin_style["garments"]]:
        raise ValueError("Mandarin scope changed; new manual review required.")
    colored_style = json.loads((ROOT / "src" / "colored-shirts-style.json").read_text(encoding="utf-8"))
    popover_id = colored_style["garment"]["id"]
    if popover_id != "deep-black-collared-popover-shirt":
        raise ValueError("Existing Business Casual scope changed; new manual review required.")
    rows = {}
    for (top, _, name), (free, tucked, judgment) in zip(OUTERS, HALF, strict=True):
        for hem, points in [("untucked", free), ("tucked", tucked)]:
            key = f"{top}--{ID}" + ("--tucked" if hem == "tucked" else "")
            hem_note = (
                " The free oversized hem supports a relaxed top/leg balance but hides waist and upper pocket detail."
                if hem == "untucked" else
                " The tucked oversized hem reveals waistband and upper patch pockets but unmeasured tuck bulk may interrupt the line."
            )
            rows[key] = entry(f"{name} / deep-black carpenter jeans / {hem}", points, judgment + hem_note + GEOMETRY)
    for inner, name in INNERS:
        if len(LAYERED[inner]) != len(OUTERS):
            raise ValueError(f"Incomplete manually authored outer review: {inner}")
        for (outer, token, outer_name), (points, judgment) in zip(OUTERS, LAYERED[inner], strict=True):
            note = judgment + (
                " Crew inner tucked; oversized outer untucked. Sleeve framing, not extra clothing, earns layering points; "
                "the outer conceals most inner texture and upper pocket detail."
            ) + GEOMETRY
            row = entry(f"{outer_name} over {name} / deep-black carpenter jeans / skater", points, note)
            rows[f"{inner}--{ID}--{token}"] = row
            if outer == "charcoal-half-sleeve":
                rows[f"{inner}--{ID}--reference"] = row
    for top, name, points, judgment in SWEATSHIRTS:
        note = judgment + (
            " One untucked crew sweatshirt only: no tucked hem, inner, outer or additional layer. "
            "Reused sweatshirt preview retains photographed cargo-denim pockets, seams, volume and hem, "
            "not a carpenter-construction photograph; the product board shows the selected carpenter. "
            "Grey/black heavy-fleece wording is only a listing claim."
        ) + GEOMETRY
        rows[f"{top}--{ID}"] = entry(f"{name} / deep-black carpenter jeans / untucked", points, note)
    for top, name, points, judgment in MANDARINS:
        note = judgment + (
            " Standalone untucked Mandarin only, no tuck or layers. Reused straight-denim model photograph retains its "
            "pockets, seams and leg volume, not a reconstruction of selected relaxed carpenter construction; product boards identify the selected garment."
        ) + GEOMETRY
        rows[f"{top}--{ID}"] = entry(f"{name} / deep-black carpenter jeans / untucked", points, note)
    for hem, points, judgment in POPOVER:
        note = judgment + (
            " Standalone spread-collar popover with three chest buttons and a short pointed reinforced placket ending below "
            "its single wearer-left pocket, not a full-button Mandarin. Existing distinct tucked/untucked photographic bases "
            "retain the deep-black shirt; only trousers recolour. Photographed straight-denim pockets, seams and volume do not "
            "reconstruct carpenter detail. The label's 100% cotton claim applies to this shirt only."
        ) + GEOMETRY
        key = f"{popover_id}--{ID}" + ("--untucked" if hem == "untucked" else "")
        rows[key] = entry(f"Deep-black collared popover / deep-black carpenter jeans / {hem}", points, note)
    expected = {
        *[f"{top}--{ID}{suffix}" for top, _, _ in OUTERS for suffix in ["", "--tucked"]],
        *[f"{inner}--{ID}--{token}" for inner, _ in INNERS for token in [*[x[1] for x in OUTERS], "reference"]],
        *[f"{top}--{ID}" for top, *_ in SWEATSHIRTS],
        *[f"{top}--{ID}" for top, *_ in MANDARINS],
        f"{popover_id}--{ID}", f"{popover_id}--{ID}--untucked",
    }
    if set(rows) != expected:
        raise ValueError("Missing or unexpected exact identities.")
    for key, row in rows.items():
        points = row["assessment"]["points"]
        if len(points) != 5 or any(type(value) is not int or not 0 <= value <= maximum
                                   for value, maximum in zip(points, [30, 20, 20, 15, 15], strict=True)):
            raise ValueError(f"Invalid rubric: {key}")
    output = ROOT / "src" / "deep-black-carpenter-assessments.json"
    output.write_text(json.dumps({ID: rows}, indent=2) + "\n", encoding="utf-8")
    stage = ROOT / ".local" / "garment-onboarding" / ID
    stage.mkdir(parents=True, exist_ok=True)
    (stage / "coverage.json").write_text(json.dumps({
        "garmentId": ID, "privateKeys": sorted(expected), "privateKeyCount": len(rows),
        "hemVariantCount": 118, "orderedGarmentSetCount": 110,
        "disposition": "All 130 supported identities held for existing curation, fully assessed; no personal rating asserted.",
        "excluded": contract["excluded"],
        "scope": "Carpenter halves, crew-inner skater, untucked sweatshirts, eight current untucked Mandarins and existing black Business Casual popover both hems. Separate new-shirt agent owns four additional keys. Existing six-bottom blue/ivory restriction unchanged; olive checked paths not newly authorized.",
        "calibration": [
            "Cloud-white half is stronger than monochrome deep black through value hierarchy, not automatic neutral approval.",
            "White sleeves/charcoal outer and charcoal sleeves/white outer tie overall but have different focal framing.",
            "Lilac under white outranks lilac under olive; unchanged inner and black bottom do not force equal outer scores.",
            "Black single tee and navy-under-black layer remain quieter; adding a layer earns no automatic bonus.",
            "Grey ribbed under smooth dusky blue is texture-led; rib/waffle/utility combinations retain competing-detail reservations.",
            "White standalone hems deliberately tie overall; they remain separately saved identities with different hem tradeoffs.",
        ],
    }, indent=2) + "\n", encoding="utf-8")
    print(f"Authored {len(rows)} keys / 118 hem variants / 110 ordered sets; {output}")


if __name__ == "__main__":
    main()
