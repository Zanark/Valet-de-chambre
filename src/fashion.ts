import { coloredShirtBottoms, coloredShirtTops, getGarment, hoodieBottoms, hoodieTops, mandarinBottoms, mandarinTops, oliveCheckGarment, oliveCheckInners, outfitMode, outfitUsesReference, poloBottoms, poloTops, shacketInnersFor, shacketOuters, sweatshirtBottoms, sweatshirtTops, validOutfit, wardrobe, type Outfit } from './wardrobe';
import oliveCheckStyle from './olive-check-style.json' with { type: 'json' };
import mandarinStyle from './mandarin-style.json' with { type: 'json' };
import coloredShirtsStyle from './colored-shirts-style.json' with { type: 'json' };
import fullButtonCollaredStyle from './collared-shirts-contract.json' with { type: 'json' };
import hoodieStyle from './hoodie-style.json' with { type: 'json' };
import cosplayStyle from './cosplay-style.json' with { type: 'json' };
import { cosplayGarmentIds, cosplayLookFor } from './cosplay-data';
import { standaloneCosplayFor, standaloneCostumeLooks, standaloneHems } from './standalone-cosplay';
import spiderManStitched from './spider-man-stitched-style.json' with { type: 'json' };
import { cosplayHems } from './cosplay-hems';
import { pleatedJoggerIds } from './pleated-jogger-data';
import { carpenterJeansIds } from './carpenter-jeans-data';
import { konohaLeafId } from './konoha-leaf-data';
import { blueIvoryCheckId, blueIvoryBottom, blueIvoryInner } from './blue-ivory-check';
import { graphicTeeIds, graphicTeeBottomAllowed, graphicTeeInnerAllowed, isGraphicTeeSelection, graphicTeesOverviewArt } from './graphic-tees-data';
import { golfGreenPoloId, poloOverview, poloStyleId, poloStyleName } from './polo-data';
import { isLegacyAquaPair, isTraditionalTop, traditionalOverview, traditionalRecipes, traditionalStyleId, traditionalStyleName } from './traditional-wear-data';
import { businessCasualBraces, isBusinessCasualBracesOutfit } from './business-casual-braces-data';

export type GalleryOuter = 'charcoal' | 'light-olive' | 'cloud-white' | 'warm-sand' | 'navy-blue' | `owned-${string}`;
export type TrouserKind = 'cargo' | 'jeans' | 'cargo-jogger' | 'pleated-jogger' | 'carpenter-jeans' | 'traditional-bottom' | 'tailored-trousers' | 'sweatpants';

export function isGalleryOuter(value: unknown): value is GalleryOuter {
  return typeof value === 'string' && (['charcoal', 'light-olive', 'cloud-white', 'warm-sand', 'navy-blue'].includes(value)
    || wardrobe.some(garment => ['short-sleeve', 'graphic-tee'].includes(garment.model) && !cosplayGarmentIds.has(garment.id) && `owned-${garment.id}` === value));
}

export function trouserKind(bottomId: string): TrouserKind {
  const garment = getGarment(bottomId);
  if (garment.category !== 'bottom' || !['cargo', 'jeans', 'cargo-jogger', 'pleated-jogger', 'carpenter-jeans', 'traditional-bottom', 'tailored-trousers', 'sweatpants'].includes(garment.model)) {
    throw new Error('Choose a known trouser type.');
  }
  return garment.model as TrouserKind;
}

export function trouserColours(kind: TrouserKind) {
  return wardrobe.filter(garment => garment.category === 'bottom' && garment.model === kind);
}

export function halfSleeveColours() {
  return wardrobe.filter(garment => garment.category === 'top' && garment.model === 'short-sleeve' && !cosplayGarmentIds.has(garment.id));
}

function shirtsFor(outfit: Outfit) {
  if (outfit.topId === blueIvoryCheckId) return [getGarment(blueIvoryCheckId)];
  if (outfit.outerId === blueIvoryCheckId) return wardrobe.filter(blueIvoryInner);
  if (outfit.topId === oliveCheckStyle.garment.id) return oliveCheckGarment() ? [oliveCheckGarment()!] : [];
  if (outfit.outerId === oliveCheckStyle.garment.id) return oliveCheckInners();
  if (standaloneCosplayFor(outfit.topId)) return [getGarment(outfit.topId)];
  const cosplay = cosplayLookFor(outfit.outerId);
  if (cosplay) return cosplay.innerIds.map(getGarment);
  if (outfit.outerId) return shacketInnersFor(outfit.outerId);
  const top = getGarment(outfit.topId);
  if (top.model === 'hoodie') return hoodieTops();
  if (top.model === 'sweatshirt') return sweatshirtTops();
  if (top.model === 'mandarin-shirt') return mandarinTops();
  if (top.model === 'polo-shirt') return poloTops();
  if (isTraditionalTop(top.id)) return wardrobe.filter(garment => isTraditionalTop(garment.id));
  if (['collared-popover-shirt', 'collared-shirt'].includes(top.model)) return coloredShirtTops();
  return wardrobe.filter(garment => garment.category === 'top' && garment.model === top.model
    && !cosplayGarmentIds.has(garment.id)
    && (garment.id !== konohaLeafId || !outfit.layered && !carpenterJeansIds.has(outfit.bottomId))
    && (!carpenterJeansIds.has(outfit.bottomId) || garment.neckline !== 'henley')
    && (outfit.layered || top.model !== 'long-sleeve'
      || (garment.neckline ?? 'crew') === (top.neckline ?? 'crew')));
}

export function fashionShirts(style: FashionDirection) {
  if (style.id === 'graphic-tees') return wardrobe.filter(g => graphicTeeIds.has(g.id));
  if (style.id === coloredShirtsStyle.styleId) return [...coloredShirtTops(), getGarment(businessCasualBraces.outfit.topId)];
  if (style.id === 'psuedo-pleats') return wardrobe.filter(garment => garment.category === 'top'
    && ['long-sleeve', 'short-sleeve', 'sweatshirt'].includes(garment.model) && !cosplayGarmentIds.has(garment.id));
  const shirts = shirtsFor(style.variants[0].outfit);
  return style.id === spiderManStitched.styleId ? [...shirts, getGarment(spiderManStitched.garmentId)] : shirts;
}

export function fashionTrouserColours(style: FashionDirection, kind: TrouserKind) {
  if (kind === 'sweatpants') return [];
  if (style.id === 'graphic-tees') return wardrobe.filter(g => g.model === kind && graphicTeeBottomAllowed(g));
  if (style.id === poloStyleId) return poloBottoms().filter(bottom => bottom.model === kind);
  if (style.id === traditionalStyleId) return wardrobe.filter(bottom => bottom.model === kind
    && traditionalRecipes.some(recipe => recipe.bottomId === bottom.id));
  if (style.id === 'blue-ivory-checked-shirt') return wardrobe.filter(blueIvoryBottom).filter(bottom => bottom.model === kind);
  if (style.id.startsWith('olive-check-')) return wardrobe.filter(bottom => bottom.model === kind
    && oliveCheckStyle.bottomIds.includes(bottom.id));
  return style.id === hoodieStyle.styleId ? hoodieBottoms().filter(bottom => bottom.model === kind)
    : style.id === mandarinStyle.styleId ? mandarinBottoms().filter(bottom => bottom.model === kind)
    : style.id === coloredShirtsStyle.styleId ? kind === 'tailored-trousers' ? [getGarment(businessCasualBraces.outfit.bottomId)]
      : coloredShirtBottoms().filter(bottom => bottom.model === kind)
    : style.id === 'sweatshirts' ? sweatshirtBottoms().filter(bottom => bottom.model === kind)
    : kind === 'carpenter-jeans' && !['grunge', 'oversized-half-sleeve', 'carpenter-jeans'].includes(style.id) ? []
    : kind === 'cargo-jogger' || kind === 'traditional-bottom' || kind === 'tailored-trousers' ? [] : trouserColours(kind);
}

export function fashionOuterwear(style: FashionDirection) {
  if (style.id === 'autumn-shacket') return shacketOuters();
  return shacketOuters().filter(outer => style.id === 'olive-check-open'
    ? outer.id === oliveCheckStyle.garment.id : outer.id !== oliveCheckStyle.garment.id && outer.id !== blueIvoryCheckId);
}

export type FashionVariant = { id: string; name: string; outfit: Outfit; sleeves?: 'straight' | 'rolled' };
export type FashionDirection = {
  id: string; name: string; note: string; variants: FashionVariant[];
  familyId?: string;
  overviewOutfit?: Outfit;
  overviewArt?: { name: string; alt: string };
  plannedVariants?: { id: string; name: string; note: string; owned?: boolean }[];
};

const blueIvoryDirections: FashionDirection[] = wardrobe.filter(garment => garment.id === blueIvoryCheckId).map(garment => ({
    id: 'blue-ivory-checked-shirt', familyId: 'autumn-shacket', name: 'Blue / ivory checked shacket',
    note: 'Oversized and open only, over a tucked full-sleeve crew. Choose straight or rolled outer sleeves; the inner sleeves stay down. Both previews reuse the corduroy construction, with approximate checked colours and retained base weave/pockets. Ivory has a very faint yellow tint, not clean white. The existing denim scope and Konoha Leaf inner remain unchanged.',
    variants: ['jeans', 'cargo', 'carpenter-jeans'].flatMap(kind => {
      const bottom = wardrobe.find(item => blueIvoryBottom(item) && item.model === kind);
      return bottom ? (['straight', 'rolled'] as const).map(sleeves => ({
        id: `blue-ivory-${kind}${sleeves === 'rolled' ? '-rolled' : ''}`,
        name: `${kind === 'jeans' ? 'Plain denim' : kind === 'cargo' ? 'Cargo denim' : 'Carpenter denim'} / ${sleeves} sleeves`,
        sleeves, outfit: { topId: 'white-tee', bottomId: bottom.id, outerId: garment.id },
      })) : [];
    }),
  }));
export const fashionDirections: FashionDirection[] = [
  { id: 'grunge', name: 'Skater fashion', note: 'Denim leads with white waffle over lilac. Charcoal and olive alternatives remain available. The existing Spider-Man stitched-sleeve top is a dropdown option: one integrated garment, untucked only, with its three allowed cargo bottoms and no added layer.',
    overviewOutfit: { topId: 'sand-tee', bottomId: 'black-cargos', layered: true, shortSleeveColor: 'charcoal' },
    overviewArt: { name: 'styles/skater-flip-cargo-v2', alt: 'Fictional adult model performing an airborne skateboard flip in an outdoor skate park, with his full body and skateboard visible. Charcoal half sleeves over sand full sleeves, black cargo trousers with a single outer-thigh pocket per leg and plain lower legs, and white sneakers. The skateboard is a styling prop, not owned inventory.' },
    variants: [
      { id: 'grunge', name: 'Cargo variant', outfit: { topId: 'white-tee', bottomId: 'black-cargos', layered: true } },
      { id: 'skater', name: 'Denim variant', outfit: { topId: 'white-tee', bottomId: 'blue-jeans', layered: true } },
      { id: 'skater-pleated', name: 'Pleated jogger variant', outfit: { topId: 'white-tee', bottomId: 'grey-pleated-joggers', layered: true, shortSleeveColor: 'charcoal' } },
      { id: 'skater-carpenter', name: 'Carpenter jeans variant', outfit: { topId: 'white-tee', bottomId: 'olive-green-carpenter-jeans', layered: true, shortSleeveColor: 'charcoal' } },
    ] },
  { id: 'minimal', name: 'Full-sleeve casual', note: 'Crew-neck full sleeves share one style. Colour and smooth or ribbed texture are clothing options, not extra styles.',
    overviewOutfit: { topId: 'lilac-tee', bottomId: 'blue-jeans', tuck: 'tucked' },
    overviewArt: { name: 'styles/full-sleeve-flowers-denim', alt: 'Fictional adult Indian model choosing a stem from a small vase while holding a modest bouquet, against a quiet flower-shop wall with sparse flowers. Full body and both shoes visible; lilac full sleeves tucked into blue denim and white sneakers. Flowers are styling props, not inventory.' },
    variants: [
      { id: 'minimal', name: 'Cargo variant', outfit: { topId: 'white-tee', bottomId: 'black-cargos' } },
      { id: 'normcore', name: 'Denim variant', outfit: { topId: 'white-tee', bottomId: 'blue-jeans' } },
    ] },
  { id: 'texture', name: 'Henley casual', note: 'The distinct buttoned neckline keeps its existing style. Choose shirt, trousers and hem inside its variants.',
    overviewArt: { name: 'styles/henley-metro-cargo-v2', alt: 'Fictional adult Indian model wearing spectacles and reading an open book in one hand inside a metro, the other hand gripping an overhead hanging handhold. Full body and both shoes visible; brown waffle Henley, black cargos with a single outer-thigh pocket per leg and plain lower legs, and white sneakers. Spectacles and book are styling props, not inventory.' },
    variants: [
      { id: 'tonal', name: 'Cargo variant', outfit: { topId: 'brown-waffle', bottomId: 'black-cargos' } },
      { id: 'texture', name: 'Denim variant', outfit: { topId: 'brown-waffle', bottomId: 'blue-jeans' } },
    ] },
  { id: 'oversized-half-sleeve', name: 'Oversized Half Sleeve', note: 'Choose an owned smooth or waffle shirt, trouser colour and hem. One card per trouser type.',
    overviewArt: { name: 'styles/half-sleeve-gaming-cargo-v2', alt: 'Fictional adult Indian model sitting on a couch gaming with an Xbox controller held in both hands. Full body and both shoes visible; charcoal oversized waffle half sleeves, black cargos with a single outer-thigh pocket per leg and plain lower legs, and white sneakers. Controller and furnishings are styling props, not inventory.' },
    variants: [
      { id: 'half-cargos', name: 'Cargo variant', outfit: { topId: 'charcoal-half-sleeve', bottomId: 'black-cargos' } },
      { id: 'half-denim', name: 'Denim variant', outfit: { topId: 'charcoal-half-sleeve', bottomId: 'blue-jeans' } },
      { id: 'half-carpenter', name: 'Carpenter jeans variant', outfit: { topId: 'charcoal-half-sleeve', bottomId: 'reddish-brown-carpenter-jeans' } },
    ],
    plannedVariants: [
      { id: 'cargo-joggers', name: 'Cargo jogger variant',
        owned: hoodieBottoms().length > 0,
        note: hoodieBottoms().length > 0
          ? 'Thick everyday fabric, not military or tactical styling. The owned baggy cargo joggers are scoped to Hoodie Fever and Sweatshirts. This half-sleeve style has no supported jogger template or assessment.'
          : 'Thick everyday fabric, not military or tactical styling. No owned pair, colour or garment reference has been supplied yet.' },
    ] },
  ...shacketOuters().filter(outer => outer.id !== oliveCheckStyle.garment.id && outer.id !== blueIvoryCheckId).slice(0, 1).map(outer => ({
    id: 'autumn-shacket', name: 'Autumn shacket',
    note: 'An open shacket over a tucked crew. Each outer has its own compatible inners and bottoms; photographic previews are approximate.',
    overviewOutfit: { topId: 'white-tee', bottomId: 'blue-jeans', outerId: outer.id },
    overviewArt: { name: 'styles/shacket-autumn-coffee', alt: 'Style preview: a fictional adult Indian male walking and drinking coffee in a cold autumn park, wearing an open navy corduroy shacket over a tucked white smooth full-sleeve crew and wide washed-blue jeans. Coffee and accessories are styling props, not owned inventory. Reused style preview, not a dedicated outfit editorial.' },
    variants: [
      { id: 'shacket-cargo', name: 'Cargo variant', outfit: { topId: 'white-tee', bottomId: 'black-cargos', outerId: outer.id } },
      { id: 'shacket-denim', name: 'Denim variant', outfit: { topId: 'white-tee', bottomId: 'blue-jeans', outerId: outer.id } },
      { id: 'shacket-pleated', name: 'Pleated jogger variant', outfit: { topId: 'white-tee', bottomId: 'grey-pleated-joggers', outerId: outer.id } },
    ],
  })),
  ...(oliveCheckGarment() ? [{
    id: 'olive-check-open', familyId: 'autumn-shacket', name: 'Olive / black checked shacket, open',
    note: `${oliveCheckStyle.limits} ${oliveCheckStyle.excluded}`,
    overviewOutfit: { topId: 'white-tee', bottomId: 'black-cargos', outerId: oliveCheckStyle.garment.id },
    variants: (['straight', 'rolled'] as const).map(sleeves => ({
      id: `olive-check-open${sleeves === 'rolled' ? '-rolled' : ''}`, name: `Black cargo jeans / ${sleeves} sleeves`, sleeves,
      outfit: { topId: 'white-tee', bottomId: 'black-cargos', outerId: oliveCheckStyle.garment.id },
    })),
  }] : []),
  ...hoodieTops().filter(() => hoodieBottoms().length > 0).slice(0, 1).map(top => ({
    id: hoodieStyle.styleId, name: 'Hoodie Fever',
    note: 'An oversized smooth pullover hoodie, always untucked, with owned heavy-duty baggy cargo joggers, wide through the ankles with gathered cuffs. Two stacked flap cargo pockets sit on one leg and one cargo pocket on the opposite leg: three cargo pockets total, plus ordinary hip pockets. Both straight-fit denims and the old straight cargo trousers are excluded from this style. Other tops with these joggers are unsupported, not universally incompatible. Chunky shoes are styling references only, not inventory.',
    overviewOutfit: { topId: hoodieTops().find(garment => garment.id === 'light-blue-oversized-hoodie')?.id ?? top.id,
      bottomId: hoodieBottoms().find(garment => garment.id === 'black-cargo-joggers')?.id ?? hoodieBottoms()[0].id },
    overviewArt: { name: 'styles/hoodie-fever-freeze', alt: 'Hoodie Fever style preview: a fictional adult Indian male standing relaxed and upright in a concrete studio, wearing a light-blue hoodie and black baggy cargo joggers with two stacked cargo pockets on one leg and one on the opposite leg. His right hand holds a hoodie drawstring at his chest, his left hand rests in a hip pocket, and both feet are grounded; complete face and shoes are visible. Chunky shoes are styling references, not owned inventory. Reused style preview, not a dedicated outfit editorial.' },
    variants: [
      { id: 'hoodie-cargo', name: 'Cargo jogger variant', outfit: { topId: top.id, bottomId: hoodieBottoms()[0].id } },
    ],
  })),
  ...sweatshirtTops().slice(0, 1).map(top => ({
    id: 'sweatshirts', name: 'Sweatshirts',
    note: 'One crew-neck sweatshirt, untucked over owned cargo joggers, cargo jeans, open-hem Pleated Joggers or any owned carpenter jeans. Grey and black share an oversized drop-shoulder construction with rib cuffs and hem; “heavy fleece” is a listing description, not verified fibre or weight. Olive, mocha bisque and pink clay use the separate supplied crew construction. Burgundy, light green, navy blue, brown and dark brown are owner-confirmed Olive-cut colour variants; their supplied images establish colour only, not actual product construction. No plain straight-fit jeans, straight cargo trousers, tucked hems or added layers in this edit. Size, fibre, dimensions and personal fit remain unknown. Carpenter previews retain the cargo-denim photograph’s pockets, seams and volume, not exact carpenter construction. Reused photographs are approximations, not new dedicated outfit editorials.',
    overviewOutfit: { topId: top.id, bottomId: 'black-cargo-joggers' },
    overviewArt: { name: 'styles/sweatshirts-courtyard', alt: 'Sweatshirts reusable family preview: a fictional adult Indian male in a terracotta courtyard playfully tossing an orange above one hand, wearing an oversized grey crew-neck sweatshirt and black cargo joggers. Full face and shoes visible. Generated style approximation; orange and shoes are props, not inventory or a dedicated exact-outfit editorial.' },
    variants: [
      { id: 'sweatshirt-joggers', name: 'Cargo jogger variant', outfit: { topId: top.id, bottomId: 'black-cargo-joggers' } },
      { id: 'sweatshirt-cargo-denim', name: 'Cargo jeans variant', outfit: { topId: top.id, bottomId: 'indigo-cargo-jeans' } },
      { id: 'sweatshirt-pleated', name: 'Pleated jogger variant', outfit: { topId: top.id, bottomId: 'grey-pleated-joggers' } },
      { id: 'sweatshirt-carpenter', name: 'Carpenter jeans variant', outfit: { topId: top.id, bottomId: 'reddish-brown-carpenter-jeans' } },
    ],
  })),
  ...coloredShirtTops().filter(() => coloredShirtBottoms().length > 0).slice(0, 1).map(top => ({
    id: coloredShirtsStyle.styleId, name: coloredShirtsStyle.name,
    note: `${coloredShirtsStyle.limits} ${coloredShirtsStyle.templateLimits} ${fullButtonCollaredStyle.limits} ${fullButtonCollaredStyle.preview.limits}`,
    overviewOutfit: { topId: top.id, bottomId: coloredShirtBottoms().find(bottom => bottom.id === 'black-cargos')?.id ?? coloredShirtBottoms()[0].id },
    overviewArt: { name: 'styles/business-casual-office-party-v1', alt: 'Business Casual Styles thumbnail only: a fictional adult Indian male at a casual office party, laughing with a soft drink, wearing a deep-black spread-collar three-button short-placket popover tucked into light-grey jeans. Complete face and shoes visible. Colleagues, refreshments and decorations are scenery, not owned inventory. Not an exact-combination editorial, personal likeness or fit evidence.' },
    variants: [...(['jeans', 'cargo', 'carpenter-jeans'] as const).flatMap(kind => {
      const bottom = coloredShirtBottoms().find(bottom => bottom.model === kind);
      return bottom ? [{ id: `colored-shirts-${kind}`, name: kind === 'carpenter-jeans' ? 'Carpenter jeans'
        : kind === 'cargo' ? 'Cargo denim' : 'Plain denim', outfit: { topId: top.id, bottomId: bottom.id } }] : [];
    }), { id: businessCasualBraces.id, name: businessCasualBraces.name, outfit: businessCasualBraces.outfit }],
  })),
  ...mandarinTops().filter(() => mandarinBottoms().length > 0).slice(0, 1).map(top => ({
    id: mandarinStyle.styleId, name: mandarinStyle.name,
    note: mandarinStyle.limits,
    overviewOutfit: { topId: top.id, bottomId: mandarinBottoms().find(bottom => bottom.id === 'black-cargos')?.id ?? mandarinBottoms()[0].id },
    overviewArt: { name: 'styles/mandarin-table-tennis-v3', alt: 'Mandarin Styles thumbnail only: fictional adult Indian male playing table tennis in a dark muted olive-green full-button shirt with light neutral buttons down to the untucked hem, and black cargo jeans in a leafy courtyard. Paddle, ball, table and shoes are scenery, not owned inventory. Brown-shirt band-collar interpretation; not an exact-fit preview or dedicated outfit editorial.' },
    variants: (['jeans', 'cargo', 'carpenter-jeans', 'pleated-jogger'] as const).flatMap(kind => {
      const bottom = mandarinBottoms().find(bottom => bottom.model === kind);
      return bottom ? [{ id: `mandarin-${kind}`, name: kind === 'pleated-jogger' ? 'Pleated Joggers'
        : kind === 'carpenter-jeans' ? 'Carpenter jeans' : kind === 'cargo' ? 'Cargo denim' : 'Plain denim',
        outfit: { topId: top.id, bottomId: bottom.id } }] : [];
    }),
  })),
  { id: 'psuedo-pleats', name: 'Psuedo Pleats',
    note: 'Owner-confirmed Pleated Joggers: drawstring waist, front vertical pintuck / crease detailing and relaxed straight / wide open hems, not tailored pleats, cargo pockets or gathered cuffs. Tucked Henleys and oversized tops lead; legal untucked variants remain available. Sweatshirts stay untucked; open shackets and half-over-full layers have their own variants. Grey has no supplied photograph and is an approximation. Size, fibre, dimensions and actual fit are unknown. Reused style photographs are not dedicated exact-outfit editorials.',
    overviewOutfit: { topId: 'black-henley', bottomId: 'grey-pleated-joggers' },
    overviewArt: { name: 'styles/psuedo-pleats-stitched-v2', alt: 'Psuedo Pleats reusable style photograph: fictional adult Indian male in grey relaxed open-hem joggers with sewn front pintucks and a black smooth Henley tucked in, examining the label of a protein-shake bottle inside a shopping mart. Complete face and shoes visible. Grey is approximate because no grey reference photo was supplied. Bottle, mart and shoes are display props, not inventory. Reused style preview, not a dedicated exact-outfit editorial or actual fit.' },
    variants: [{ id: 'psuedo-pleats', name: 'Pleated Joggers', outfit: { topId: 'black-henley', bottomId: 'grey-pleated-joggers' } }],
  },
  { id: 'carpenter-jeans', name: 'Carpenter jeans',
    note: 'Distinct carpenter constructions: reddish brown has owner-corrected relaxed / baggy straight legs and large front patch pockets; olive is wider with long panels and horizontal seams. The registered blue-grey construction, when installed, follows the relaxed straight family, not wide olive. Choose an owned oversized half sleeve below, the crew-inner carpenter variant in Skater fashion, or any owned standalone untucked sweatshirt in Sweatshirts. No Henleys, full sleeves alone, shackets, hoodies or cosplay recipes. The overview is a fictional style study: its black tank top, hammer, shoes and workbench are styling props, not newly owned inventory or a whole-owned recommendation. Reused colour templates retain photographed pockets and volume; sweatshirt previews retain cargo-denim geometry, not exact carpenter construction or fit. They are not dedicated rated editorials.',
    overviewOutfit: { topId: 'deep-black-oversized-tee', bottomId: 'olive-green-carpenter-jeans' },
    overviewArt: { name: 'styles/carpenter-jeans-workbench', alt: 'Fictional adult Indian male in a black tank top and wide olive carpenter jeans marking clamped wood at a workbench. A hammer is supported by its head in the wearer-left thigh loop, handle downward; full face and shoes visible. Tank, tools and shoes are styling props, not inventory or a whole-owned recommendation. Style-only photograph, not a dedicated rated outfit editorial.' },
    variants: [{ id: 'carpenter-half', name: 'Oversized half-sleeve variant', outfit: { topId: 'deep-black-oversized-tee', bottomId: 'olive-green-carpenter-jeans' } }],
  },
  { id: 'cosplay', name: 'Cosplay',
    note: `Named costumes, only their specified owned pieces. The separate red webbed Spider-Man half-sleeve costume offers its existing optional tucked hem; the integrated black/red stitched full sleeve belongs in Full-sleeve casual instead. The original four use full sleeves under oversized half sleeves; no charcoal inner for Classic or Omniverse. Albedo also admits the owner-requested charcoal cargo jeans. ${standaloneCostumeLooks.map(look => look.note).join(' ')} Reusable fictional-model previews are not new dedicated editorials, personal fit or actual-wear evidence. Omnitrix devices are props, not inventory.`,
    overviewOutfit: { topId: 'black-henley', outerId: 'ben-ten-classic-half-sleeve', bottomId: 'green-cargo-joggers' },
    overviewArt: { name: 'styles/cosplay-classic-omnitrix', alt: 'Cosplay reusable style preview: fictional adult Indian male in a dynamic forward lunge, presenting a realistic green-dial Omnitrix prop on his left wrist. Cream and black Ben 10 Classic oversized half sleeve untucked over black full sleeves and olive-green cargo joggers. Full face and shoes visible. Omnitrix and shoes are not owned inventory; this is a shared style template, not an exact-outfit editorial or personal likeness.' },
    variants: [...cosplayStyle.looks.map(look => ({ id: look.id, name: look.name,
      outfit: { topId: look.defaultInnerId, outerId: look.outerId, bottomId: look.defaultBottomId } })),
      ...standaloneCostumeLooks.map(look => ({ id: look.id, name: look.name,
        outfit: { topId: look.garmentId, bottomId: look.defaultBottomId } }))],
  },
  ...blueIvoryDirections,
  { id: poloStyleId, name: poloStyleName,
    note: 'One polo, tucked or untucked, with straight-fit jeans or pleated joggers. No cargo, carpenter or layered looks.',
    overviewOutfit: { topId: golfGreenPoloId, bottomId: 'beige-pleated-joggers' },
    overviewArt: poloOverview,
    variants: [
      { id: 'polo-pleated', name: 'Pleated joggers', outfit: { topId: golfGreenPoloId, bottomId: 'beige-pleated-joggers' } },
      { id: 'polo-denim', name: 'Straight-fit jeans', outfit: { topId: golfGreenPoloId, bottomId: 'blue-jeans' } },
    ],
  },
  { id: traditionalStyleId, name: traditionalStyleName,
    note: 'Specified bottoms and an untucked hem. Kurtas can be worn with or without the Silver-Gray Dupatta.',
    overviewOutfit: { topId: 'yellow-kurta', bottomId: 'beige-pleated-joggers' },
    overviewArt: traditionalOverview,
    variants: traditionalRecipes.map(({ id, topId, bottomId }) => ({
      id, name: getGarment(topId).name, outfit: { topId, bottomId },
    })),
  },
  { id: 'graphic-tees', name: 'Graphic Tees',
    note: 'Oversized printed half sleeves, always untucked. Wear alone or over crew full sleeves.',
    overviewArt: graphicTeesOverviewArt,
    variants: [
      { id: 'graphic-standalone', name: 'Standalone', outfit: { topId: 'berserk-red-graphic-tee', bottomId: 'black-cargos', tuck: 'untucked' } },
      { id: 'graphic-denim', name: 'Plain denim', outfit: { topId: 'chainsaw-white-graphic-tee', bottomId: 'blue-jeans', tuck: 'untucked' } },
      { id: 'graphic-jogger', name: 'Cargo joggers', outfit: { topId: 'berserk-monochrome-graphic-tee', bottomId: 'black-cargo-joggers', tuck: 'untucked' } },
      { id: 'graphic-pintuck', name: 'Pintuck joggers', outfit: { topId: 'van-gogh-skull-graphic-tee', bottomId: 'black-pleated-joggers', tuck: 'untucked' } },
      { id: 'graphic-carpenter', name: 'Carpenter jeans', outfit: { topId: 'green-red-lineart-graphic-tee', bottomId: 'deep-black-carpenter-jeans', tuck: 'untucked' } },
      { id: 'graphic-layered', name: 'Crew skater layer', outfit: { topId: 'white-tee', bottomId: 'black-cargos', layered: true, shortSleeveColor: 'owned-berserk-red-graphic-tee' } },
    ] },
];

export function fashionOutfit(variant: FashionVariant, untucked: boolean, outer: GalleryOuter = 'charcoal', bottomId = variant.outfit.bottomId, shirtId?: string): Outfit {
  if (variant.id === businessCasualBraces.id) {
    const outfit = { topId: shirtId ?? variant.outfit.topId, bottomId };
    if (!isBusinessCasualBracesOutfit(outfit) || !validOutfit(outfit)) {
      throw new Error('Keep the mint shirt, checked tie, suspenders and tailored trousers together.');
    }
    return outfit;
  }
  if (isTraditionalTop(variant.outfit.topId)) {
    const pair = { topId: shirtId ?? variant.outfit.topId, bottomId };
    const outfit: Outfit = isLegacyAquaPair(pair) ? { ...pair, accessoryId: null } : pair;
    if (!isTraditionalTop(outfit.topId) || !validOutfit(outfit)) {
      throw new Error('Choose an owned traditional top and its specified bottom.');
    }
    return outfit;
  }
  if (getGarment(variant.outfit.topId).model === 'polo-shirt') {
    const outfit: Outfit = { topId: shirtId ?? variant.outfit.topId, bottomId, ...(untucked ? { tuck: 'untucked' } : {}) };
    if (!poloTops().some(top => top.id === outfit.topId) || !validOutfit(outfit)) {
      throw new Error('Choose a standalone owned polo and straight-fit jeans or pleated joggers.');
    }
    return outfit;
  }
  const graphicOuter = [...graphicTeeIds].some(id => outer === `owned-${id}`);
  if (isGraphicTeeSelection(variant.outfit) || variant.outfit.layered && graphicOuter) {
    if (trouserKind(bottomId) !== trouserKind(variant.outfit.bottomId)) throw new Error('Keep the selected trouser type.');
    const outfit: Outfit = variant.outfit.layered
      ? { topId: shirtId ?? variant.outfit.topId, bottomId, layered: true,
          shortSleeveColor: graphicOuter ? outer : variant.outfit.shortSleeveColor }
      : { topId: shirtId ?? variant.outfit.topId, bottomId, tuck: 'untucked' };
    if (!validOutfit(outfit) || outfit.layered && !graphicTeeInnerAllowed(getGarment(outfit.topId))) {
      throw new Error('Choose an owned Graphic Tee, untucked, alone or over an eligible crew inner and scoped trousers.');
    }
    return outfit;
  }
  if (['collared-popover-shirt', 'collared-shirt'].includes(getGarment(variant.outfit.topId).model)) {
    const outfit: Outfit = { topId: shirtId ?? variant.outfit.topId, bottomId, ...(untucked ? { tuck: 'untucked' } : {}) };
    if (trouserKind(bottomId) !== trouserKind(variant.outfit.bottomId)
      || !coloredShirtTops().some(top => top.id === outfit.topId) || !validOutfit(outfit)) {
      throw new Error('Choose an installed Colored Shirts popover and owned jeans/trousers; no joggers or layers.');
    }
    return outfit;
  }
  if (variant.outfit.topId === oliveCheckStyle.garment.id || variant.outfit.outerId === oliveCheckStyle.garment.id) {
    const outfit: Outfit = variant.outfit.outerId
      ? { topId: shirtId ?? variant.outfit.topId, bottomId, outerId: oliveCheckStyle.garment.id }
      : { topId: shirtId ?? variant.outfit.topId, bottomId };
    if (!validOutfit(outfit)) throw new Error('Choose the exact checked shirt or an eligible plain crew inner with Black cargo jeans only.');
    return outfit;
  }
  if (getGarment(variant.outfit.topId).model === 'mandarin-shirt') {
    const outfit = { topId: shirtId ?? variant.outfit.topId, bottomId };
    if (trouserKind(bottomId) !== trouserKind(variant.outfit.bottomId)
      || !mandarinTops().some(top => top.id === outfit.topId) || !validOutfit(outfit)) {
      throw new Error('Choose an installed mandarin shirt and its allowed owned trouser type, standalone untucked only.');
    }
    return outfit;
  }
  if (variant.id === 'psuedo-pleats') {
    const top = getGarment(shirtId ?? variant.outfit.topId);
    if (!pleatedJoggerIds.has(bottomId) || !['long-sleeve', 'short-sleeve', 'sweatshirt'].includes(top.model)
      || cosplayGarmentIds.has(top.id)) throw new Error('Choose an owned ordinary top and Pleated Joggers.');
    const outfit: Outfit = { topId: top.id, bottomId,
      ...(top.model === 'sweatshirt' ? {} : top.model === 'short-sleeve'
        ? untucked ? {} : { tuck: 'tucked' as const } : untucked ? { tuck: 'untucked' as const } : {}) };
    if (!validOutfit(outfit)) throw new Error('Unsupported Pleated Joggers styling.');
    return outfit;
  }
  if (variant.outfit.topId === blueIvoryCheckId) {
    const outfit = { ...variant.outfit, topId: shirtId ?? variant.outfit.topId, bottomId };
    if (!validOutfit(outfit)) throw new Error('Choose the closed untucked blue/ivory checked shirt and an eligible owned denim bottom.');
    return outfit;
  }
  const standalone = standaloneCosplayFor(variant.outfit.topId);
  if (standalone) {
    const outfit = { ...variant.outfit, topId: shirtId ?? variant.outfit.topId, bottomId,
      ...(!untucked && standaloneHems(standalone).includes('tucked') ? { tuck: 'tucked' as const } : {}) };
    if (outfit.topId !== standalone.garmentId || !validOutfit(outfit)) throw new Error(`Choose the standalone ${standalone.name} and an allowed owned bottom and hem.`);
    return outfit;
  }
  const cosplay = cosplayLookFor(variant.outfit.outerId);
  if (cosplay) {
    const outfit: Outfit = { ...variant.outfit, topId: shirtId ?? variant.outfit.topId, bottomId,
      ...(cosplayHems(cosplay).length > 1 ? { tuck: untucked ? 'untucked' : 'tucked' } : {}) };
    if (!validOutfit(outfit)) throw new Error('Choose the named cosplay’s allowed full-sleeve inner, cargo bottoms and hem.');
    return outfit;
  }
  if (trouserKind(bottomId) !== trouserKind(variant.outfit.bottomId)) {
    throw new Error('A trouser colour must stay within the card\'s cargo or denim type, or its scoped cargo-jogger type.');
  }
  if (shirtId !== undefined && !shirtsFor(variant.outfit).some(garment => garment.id === shirtId)) {
    throw new Error('Choose an owned shirt in the card\'s sleeve type and neckline.');
  }
  const outfit = { ...variant.outfit, topId: shirtId ?? variant.outfit.topId, bottomId };
  if (getGarment(outfit.topId).model === 'sweatshirt') {
    if (!validOutfit(outfit)) throw new Error('Choose an owned sweatshirt with scoped utility bottoms, untucked without layers.');
    return outfit;
  }
  if (getGarment(outfit.topId).model === 'hoodie') {
    if (!validOutfit(outfit)) throw new Error('Choose an owned hoodie and supported baggy cargo joggers for Hoodie Fever.');
    return outfit;
  }
  if (outfit.outerId) {
    if (!validOutfit(outfit)) throw new Error('Choose an owned smooth crew inner and supported trousers for the open shacket style.');
    return outfit;
  }
  if (outfit.layered && outer === 'cloud-white') {
    const whiteLayer: Outfit = { topId: 'lilac-tee', bottomId, layered: true, shortSleeveColor: 'cloud-white' };
    return validOutfit(whiteLayer) ? whiteLayer : outfit;
  }
  if (outfit.layered && outer === 'light-olive') {
    return { ...outfit, topId: 'white-tee', shortSleeveColor: outer };
  }
  if (outfit.layered && (outer === 'warm-sand' || outer === 'navy-blue' || outer.startsWith('owned-'))) {
    return { ...outfit, shortSleeveColor: outer };
  }
  if (outfitMode(outfit) === 'short' && !outfitUsesReference(outfit)) {
    const { tuck: _, ...base } = outfit;
    return untucked ? base : { ...base, tuck: 'tucked' };
  }
  return untucked && !outfit.layered && !outfit.shortSleeveColor
    && getGarment(outfit.topId).model === 'long-sleeve'
    ? { ...outfit, tuck: 'untucked' } : outfit;
}
