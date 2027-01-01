import publishedCoverTitles from './editorial-cover-catalogue.json' with { type: 'json' };
import { onboardedEntries } from './onboarded-garments.generated';
import garmentDetailCorrections from './garment-detail-corrections.json' with { type: 'json' };
import ownedGarmentQuantities from './owned-garment-quantities.json' with { type: 'json' };
import { isInventoryOnlyCategory, type InventoryOnlyCategory } from './inventory-category';
import oliveMandarinColour from './olive-mandarin-colour.json' with { type: 'json' };
import shacketStyle from './shacket-style.json' with { type: 'json' };
import blueIvoryStyle from './blue-ivory-check-style.json' with { type: 'json' };
import { blueIvoryCheckId, blueIvoryBottom, blueIvoryInner } from './blue-ivory-check';
import hoodieStyle from './hoodie-style.json' with { type: 'json' };
import checkedOvershirts from './checked-overshirts.json' with { type: 'json' };
import cargoDenim from './cargo-denim-style.json' with { type: 'json' };
import sweatshirtStyle from './sweatshirt-style.json' with { type: 'json' };
import mandarinStyle from './mandarin-style.json' with { type: 'json' };
import coloredShirtsStyle from './colored-shirts-style.json' with { type: 'json' };
import cosplayStyle from './cosplay-style.json' with { type: 'json' };
import { cosplayGarmentIds, cosplayLookFor } from './cosplay-data';
import { standaloneCosplayFor, standaloneCosplayLooks, standaloneHems, standaloneStoredHems } from './standalone-cosplay';
import { cosplayHems } from './cosplay-hems';
import { pleatedJoggerIds } from './pleated-jogger-data';
import { carpenterJeansIds, carpenterOuterColours } from './carpenter-jeans-data';
import carpenterContract from './carpenter-jeans-contract.json' with { type: 'json' };
import { konohaLeafId } from './konoha-leaf-data';
import oliveCheckStyle from './olive-check-style.json' with { type: 'json' };
import { deepBlackJeansId } from './deep-black-straight-jeans-data';
import { brownStraightJeansId } from './brown-straight-fit-jeans';
import { isFullButtonCollaredShirt } from './collared-shirts-data';
import { graphicTeeIds, graphicTeeBottomAllowed, graphicTeeInnerAllowed, graphicTeeCombinations, graphicTeeKey, graphicTeeGarmentIds, isGraphicTeeSelection } from './graphic-tees-data';
import { solidOversizedRecommendation, solidOversizedTeeIn, solidOversizedTees } from './solid-oversized-tees';
import { oliveRibbedShacket, oliveRibbedShacketRecommendation } from './olive-ribbed-shacket-data';
import { poloBottomAllowed, poloProductFor, poloRecommendation } from './polo-data';
import { isLegacyAquaPair, isTraditionalTop, silverGrayDupattaId, traditionalAccessory, traditionalRecipeFor, traditionalRecipes, traditionalRecommendation } from './traditional-wear-data';
import { businessCasualBraces, isBusinessCasualBracesOutfit } from './business-casual-braces-data';
import { isSweatpant, sweatpantTopHems } from './sweatpants-data';
import { bodyAccessories } from './body-accessories';

const coverTitles: Record<string, string> = publishedCoverTitles;
const oliveMandarinReviews: Record<string, { note: string }> = oliveMandarinColour.reviews;
const detailCorrections: Record<string, string> = garmentDetailCorrections;
const quantities = new Map(Object.entries(ownedGarmentQuantities));
export const garmentQuantity = (id: string): number => quantities.get(id) ?? 1;

export type Category = 'top' | 'bottom' | 'outerwear' | 'accessory' | InventoryOnlyCategory;
export type Garment = {
  id: string;
  name: string;
  category: Category;
  color: string;
  family: 'charcoal' | 'white' | 'sand' | 'lilac' | 'red' | 'pink' | 'brown' | 'olive' | 'grey' | 'navy' | 'blue' | 'denim' | 'black' | 'maroon' | 'green' | 'yellow' | 'orange';
  detail: string;
  size: string | null;
  model: 'long-sleeve' | 'short-sleeve' | 'graphic-tee' | 'stitched-top' | 'hoodie' | 'sweatshirt' | 'mandarin-shirt' | 'collared-popover-shirt' | 'collared-shirt' | 'polo-shirt' | 'kurta' | 'sherwani' | 'jeans' | 'cargo' | 'cargo-jogger' | 'pleated-jogger' | 'carpenter-jeans' | 'traditional-bottom' | 'tailored-trousers' | 'necktie' | 'suspenders' | 'dupatta' | 'shacket' | 'jacket' | 'sleeveless-vest' | 'jersey-vest' | 'boxer-shorts' | 'casual-shorts' | 'ankle-socks' | 'crew-socks' | 'headwear' | 'belt' | 'swimming-trunks' | 'swimming-cap' | 'swimming-goggles' | 'cycling-shorts' | 'bandana' | 'arm-sleeves' | 'back-support' | 'knee-sleeves' | 'fitness-gloves' | 'wrist-support' | 'quarter-zip-jersey' | 'athletic-short-sleeve' | 'athletic-joggers'
    | 'sneakers' | 'mojari' | 'sweatpants' | 'ring' | 'watch' | 'necklace';
  texture?: 'waffle' | 'vertical-rib' | 'horizontal-rib' | 'corduroy' | 'checks' | 'denim' | 'slub' | 'grouped-stripes' | 'basketweave';
  neckline?: 'crew' | 'henley' | 'hooded' | 'spread' | 'mandarin';
  oversizedCut?: true;
};

// Only the garments identified by the owner are inventory, not the models' accessories.
export const wardrobe: Garment[] = [
  { id: 'charcoal-tee', name: 'Charcoal long sleeve', category: 'top', color: '#474944', family: 'charcoal', detail: 'Oversized design · Smooth fabric · Crew neck · Exact dimensions and personal fit unknown', size: 'L', model: 'long-sleeve' },
  { id: 'white-tee', name: 'Cloud white long sleeve', category: 'top', color: '#eeeef0', family: 'white', detail: 'Oversized design · Smooth fabric · Crew neck · Exact dimensions and personal fit unknown', size: 'L', model: 'long-sleeve' },
  { id: 'sand-tee', name: 'Sand long sleeve', category: 'top', color: '#c4a16d', family: 'sand', detail: 'Oversized design · Smooth fabric · Crew neck · Exact dimensions and personal fit unknown', size: 'L', model: 'long-sleeve' },
  { id: 'lilac-tee', name: 'Lilac long sleeve', category: 'top', color: '#d3bfdd', family: 'lilac', detail: 'Oversized design · Smooth fabric · Crew neck · Exact dimensions and personal fit unknown', size: 'L', model: 'long-sleeve' },
  { id: 'red-tee', name: 'Brick red long sleeve', category: 'top', color: '#b73540', family: 'red', detail: 'Oversized design · Smooth fabric · Crew neck · Exact dimensions and personal fit unknown', size: 'L', model: 'long-sleeve' },
  { id: 'brown-waffle', name: 'Brown waffle long sleeve', category: 'top', color: '#65503e', family: 'brown', detail: 'Waffle grid texture · Henley neckline', size: null, model: 'long-sleeve', texture: 'waffle', neckline: 'henley' },
  { id: 'black-henley', name: 'Black smooth Henley', category: 'top', color: '#242526', family: 'black', detail: 'Smooth uniform fabric, not waffle · Long sleeves · Round Henley neckline · Four dark buttons · No chest pocket', size: null, model: 'long-sleeve', neckline: 'henley' },
  { id: 'maroon-henley', name: 'Maroon smooth Henley', category: 'top', color: '#672c40', family: 'maroon', detail: 'Smooth uniform fabric, not waffle · Long sleeves · Round Henley neckline · Four-button placket · Size, fibre and fit unknown', size: null, model: 'long-sleeve', neckline: 'henley' },
  { id: 'green-henley', name: 'Green smooth Henley', category: 'top', color: '#2e4234', family: 'green', detail: 'Smooth uniform fabric, not waffle · Long sleeves · Round Henley neckline · Four-button placket · Size, fibre and fit unknown', size: null, model: 'long-sleeve', neckline: 'henley' },
  { id: 'white-henley', name: 'White smooth Henley', category: 'top', color: '#eeeae6', family: 'white', detail: 'Smooth uniform fabric, not waffle · Long sleeves · Round Henley neckline · Four-button placket · Size, fibre and fit unknown', size: null, model: 'long-sleeve', neckline: 'henley' },
  { id: 'grey-ribbed', name: 'Grey-white ribbed long sleeve', category: 'top', color: '#c9cbcd', family: 'grey', detail: 'Silver-grey / greyish white · Fine vertical ribs', size: null, model: 'long-sleeve', texture: 'vertical-rib' },
  { id: 'charcoal-half-sleeve', name: 'Charcoal oversized half sleeve', category: 'top', color: '#484848', family: 'charcoal', detail: 'Oversized · Crew neck · Fine waffle/grid texture · Crossed V stitching below collar', size: null, model: 'short-sleeve', texture: 'waffle' },
  { id: 'olive-half-sleeve', name: 'Olive oversized half sleeve', category: 'top', color: '#71664f', family: 'olive', detail: 'Muted khaki olive · Oversized · Crew neck · Fine waffle/grid texture · Crossed V stitching below collar', size: null, model: 'short-sleeve', texture: 'waffle' },
  { id: 'white-half-sleeve', name: 'White oversized half sleeve', category: 'top', color: '#f0efeb', family: 'white', detail: 'Cloud white · Oversized · Crew neck · Fine waffle texture · Crossed V stitching below collar', size: null, model: 'short-sleeve', texture: 'waffle' },
  { id: 'sand-half-sleeve', name: 'Warm sand oversized half sleeve', category: 'top', color: '#d9b58e', family: 'sand', detail: 'Warm peach-beige / sand · Oversized · Dropped shoulders · Crew neck · Fine waffle/grid texture · V stitching below collar · Straight hem', size: null, model: 'short-sleeve', texture: 'waffle', neckline: 'crew' },
  { id: 'navy-half-sleeve', name: 'Dusky blue oversized half sleeve', category: 'top', color: '#40536b', family: 'navy', detail: 'Dusky blue / muted slate-navy · Oversized · Dropped shoulders · Round crew neck · Smooth uniform fabric, not waffle · Straight hem', size: null, model: 'short-sleeve', neckline: 'crew' },
  { id: 'blue-jeans', name: 'Washed blue jeans', category: 'bottom', color: '#7890a8', family: 'denim', detail: 'Washed denim · Straight fit', size: null, model: 'jeans' },
  { id: 'black-cargos', name: 'Black cargo jeans', category: 'bottom', color: '#292b2c', family: 'black', detail: 'Owner-confirmed cargo jeans · Denim · Utility pockets · Straight leg · Fibre, weight and dimensions unknown', size: null, model: 'cargo', texture: 'denim' },
  { id: 'deep-charcoal-cargos', name: 'Deep charcoal cargo jeans', category: 'bottom', color: '#444444', family: 'charcoal', detail: 'Owner-confirmed cargo jeans · Very dark grey denim, lighter than black · Same utility-pocket, straight-leg design as black cargo jeans · Fibre, weight and dimensions unknown', size: null, model: 'cargo', texture: 'denim' },
  { id: 'olive-cargos', name: 'Olive-green cargo jeans', category: 'bottom', color: '#737653', family: 'olive', detail: 'Owner-confirmed cargo jeans · Olive-green denim · Construction approximate · Fibre, weight and dimensions unknown', size: null, model: 'cargo', texture: 'denim' },
  { id: 'light-grey-jeans', name: 'Light-grey plain denim', category: 'bottom', color: '#b8b9b7', family: 'grey', detail: 'Light grey · Plain denim · Straight fit · Construction approximate', size: null, model: 'jeans' },
  ...onboardedEntries.map(({ garment }) => ({
    ...garment,
    ...(garment.id === oliveMandarinColour.garmentId ? { color: oliveMandarinColour.color, detail: oliveMandarinColour.detail }
      : { detail: detailCorrections[garment.id] ?? garment.detail }),
  })),
  { id: 'brown-straight-fit-jeans', name: 'Brown straight-fit jeans', category: 'bottom', color: '#76543d', family: 'brown',
    detail: 'Brown plain denim · Owner-confirmed same straight fit as the washed blue and light-grey jeans · Approximate colour; size, fibre and measurements unknown',
    size: null, model: 'jeans', texture: 'denim' },
  { id: 'white-sleeveless-vest', name: 'White sleeveless vest', category: 'other', color: '#f0eff2', family: 'white', detail: 'Plain crew-neck cotton vest, per owner · Same fit across the five colours · Exact fibre blend, size and measurements unknown', size: null, model: 'sleeveless-vest', neckline: 'crew' },
  { id: 'pink-sleeveless-vest', name: 'Pink sleeveless vest', category: 'other', color: '#d6acc2', family: 'pink', detail: 'Plain crew-neck cotton vest, per owner · Same fit across the five colours · Exact fibre blend, size and measurements unknown', size: null, model: 'sleeveless-vest', neckline: 'crew' },
  { id: 'mint-sleeveless-vest', name: 'Light blue sleeveless vest', category: 'other', color: '#acd7d2', family: 'blue', detail: 'Light blue with an aqua cast in the supplied reference · Plain crew-neck cotton vest, per owner · Shared fit; exact fibre blend, size and measurements unknown', size: null, model: 'sleeveless-vest', neckline: 'crew' },
  { id: 'navy-sleeveless-vest', name: 'Navy blue sleeveless vest', category: 'other', color: '#1f293f', family: 'navy', detail: 'Plain crew-neck cotton vest, per owner · Same fit across the five colours · Exact fibre blend, size and measurements unknown', size: null, model: 'sleeveless-vest', neckline: 'crew' },
  { id: 'black-sleeveless-vest', name: 'Black sleeveless vest', category: 'other', color: '#1d1d1f', family: 'black', detail: 'Plain crew-neck cotton vest, per owner · Same fit across the five colours · Exact fibre blend, size and measurements unknown', size: null, model: 'sleeveless-vest', neckline: 'crew' },
  { id: 'maroon-sleeveless-vest', name: 'Maroon sleeveless vest', category: 'other', color: '#510a10', family: 'maroon', detail: 'Deep maroon crew-neck cotton vest, per owner · Exact fibre blend, size and measurements unknown', size: null, model: 'sleeveless-vest', neckline: 'crew' },
  { id: 'black-jersey-vest', name: 'Black jersey vest', category: 'other', color: '#202124', family: 'black', detail: 'Sleeveless crew-neck jersey vest · Fibre, size and measurements unknown', size: null, model: 'jersey-vest', neckline: 'crew' },
  { id: 'red-striped-jersey-vest', name: 'Red striped jersey vest', category: 'other', color: '#a22631', family: 'red', detail: 'Red sleeveless crew-neck jersey vest with two dark chest stripes · Fibre, size and measurements unknown', size: null, model: 'jersey-vest', neckline: 'crew' },
  { id: 'light-grey-jersey-vest', name: 'Light grey jersey vest', category: 'other', color: '#d4dde2', family: 'grey', detail: 'Pale cool-grey sleeveless crew-neck jersey vest with a small two-stroke chest mark · Fibre, size and measurements unknown', size: null, model: 'jersey-vest', neckline: 'crew' },
  { id: 'olive-jersey-vest', name: 'Olive jersey vest', category: 'other', color: '#4e503c', family: 'olive', detail: 'Dark olive sleeveless crew-neck jersey vest · Fibre, size and measurements unknown', size: null, model: 'jersey-vest', neckline: 'crew' },
  { id: 'checked-boxer-shorts', name: 'Checked boxer shorts', category: 'other', color: '#303239', family: 'charcoal', detail: 'Charcoal boxer shorts with fine white and pale blue checks, an elastic waist and a pale fly button · Fibre, size and measurements unknown', size: null, model: 'boxer-shorts', texture: 'checks' },
  { id: 'navy-adidas-shorts', name: 'Navy Adidas shorts', category: 'other', color: '#202a43', family: 'navy', detail: 'Deep navy athletic shorts with white side stripes and a white Adidas logo · Elastic drawstring waist, slash pockets and a relaxed knee-length cut · Size and fibre unknown', size: null, model: 'casual-shorts' },
  { id: 'lilac-relaxed-shorts', name: 'Lilac relaxed shorts', category: 'other', color: '#d5c7d5', family: 'lilac', detail: 'Pale lilac cotton-blend jersey, per the supplied description · Ribbed elastic waist, lilac drawstring and side pockets · Relaxed wide legs; size unknown', size: null, model: 'casual-shorts' },
  { id: 'white-waffle-texture-shorts', name: 'White waffle texture shorts', category: 'other', color: '#efeadf', family: 'white', detail: 'Cream-white waffle texture with an elastic waist, braided drawstring, metal eyelets and tips · Relaxed cut and side pockets · Size and fibre unknown', size: null, model: 'casual-shorts' },
  { id: 'white-athletic-shorts', name: 'White athletic shorts', category: 'other', color: '#eae9e5', family: 'white', detail: 'White shorts with navy side panels, a gathered waistband and a dark thigh emblem · Size and fibre unknown', size: null, model: 'casual-shorts' },
  { id: 'black-active-shorts', name: 'Black active shorts', category: 'other', color: '#262628', family: 'black', detail: 'Black shorts with fine white side piping, a gathered waistband and a small pale hem mark · Size and fibre unknown', size: null, model: 'casual-shorts' },
  { id: 'navy-jersey-shorts', name: 'Navy jersey shorts', category: 'other', color: '#303548', family: 'navy', detail: 'Deep navy jersey shorts with an exposed drawstring, angled pockets and a small orange mark · Size and fibre blend unknown', size: null, model: 'casual-shorts' },
  { id: 'heather-grey-shorts', name: 'Heather grey shorts', category: 'other', color: '#747374', family: 'grey', detail: 'Heather grey shorts with orange-trimmed pocket openings and a gathered waistband · Size and fibre unknown', size: null, model: 'casual-shorts' },
  { id: 'grey-striped-ankle-socks', name: 'Grey striped ankle socks', category: 'other', color: '#757477', family: 'grey', detail: 'Grey ankle socks with charcoal and white horizontal stripes · Counted in pairs · Size and fibre unknown', size: null, model: 'ankle-socks' },
  { id: 'navy-blue-ankle-socks', name: 'Navy blue ankle socks', category: 'other', color: '#242e43', family: 'navy', detail: 'Navy ankle socks with pale angled stripes · Counted in pairs · Size and fibre unknown', size: null, model: 'ankle-socks' },
  { id: 'black-adidas-ankle-socks', name: 'Black Adidas ankle socks', category: 'other', color: '#212123', family: 'black', detail: 'Black ankle socks with light Adidas cuff lettering · Counted in pairs · Size and fibre unknown', size: null, model: 'ankle-socks' },
  { id: 'black-striped-ankle-socks', name: 'Black striped ankle socks', category: 'other', color: '#212124', family: 'black', detail: 'Black ankle socks with fine grey cuff stripes · Counted in pairs · Size and fibre unknown', size: null, model: 'ankle-socks' },
  { id: 'dark-grey-artengo-ankle-socks', name: 'Dark grey Artengo ankle socks', category: 'other', color: '#414044', family: 'grey', detail: 'Dark grey ankle socks with light Artengo lettering · Counted in pairs · Size and fibre unknown', size: null, model: 'ankle-socks' },
  { id: 'heather-grey-ankle-socks', name: 'Heather grey ankle socks', category: 'other', color: '#929092', family: 'grey', detail: 'Heather grey ankle socks with ribbed cuffs · Counted in pairs · Size and fibre unknown', size: null, model: 'ankle-socks' },
  { id: 'white-grey-ankle-socks', name: 'White and grey ankle socks', category: 'other', color: '#e8e7e5', family: 'white', detail: 'White ankle socks with grey cuffs, heels and toes · Counted in pairs · Size and fibre unknown', size: null, model: 'ankle-socks' },
  { id: 'orange-grip-ankle-socks', name: 'Orange grip ankle socks', category: 'other', color: '#eb7927', family: 'orange', detail: 'Orange ankle socks with grip-textured soles · Counted in pairs · Size and fibre unknown', size: null, model: 'ankle-socks' },
  { id: 'grey-striped-crew-socks', name: 'Grey striped crew socks', category: 'other', color: '#a29f9c', family: 'grey', detail: 'Grey heather crew socks with dark cuff stripes and Crocodile lettering · Counted in pairs · Size and fibre unknown', size: null, model: 'crew-socks' },
  { id: 'white-crew-socks', name: 'White crew socks', category: 'other', color: '#f0eff0', family: 'white', detail: 'Plain white crew socks with ribbed legs · Counted in pairs · Size and fibre unknown', size: null, model: 'crew-socks' },
  { id: 'navy-ribbed-crew-socks', name: 'Navy blue ribbed crew socks', category: 'other', color: '#222a40', family: 'navy', detail: 'Plain deep navy ribbed crew socks · Counted in pairs · Size and fibre unknown', size: null, model: 'crew-socks' },
  { id: 'cream-ribbed-crew-socks', name: 'Cream ribbed crew socks', category: 'other', color: '#d4cdb0', family: 'sand', detail: 'Light cream ribbed crew socks · Counted in pairs · Size and fibre unknown', size: null, model: 'crew-socks' },
  { id: 'olive-ribbed-crew-socks', name: 'Olive green ribbed crew socks', category: 'other', color: '#4b4c37', family: 'olive', detail: 'Dark olive green ribbed crew socks · Counted in pairs · Size and fibre unknown', size: null, model: 'crew-socks' },
  { id: 'black-jockey-crew-socks', name: 'Black Jockey crew socks', category: 'other', color: '#222123', family: 'black', detail: 'Black crew socks with Jockey lettering near the cuff · Counted in pairs · Size and fibre unknown', size: null, model: 'crew-socks' },
  { id: 'navy-jockey-crew-socks', name: 'Navy blue Jockey crew socks', category: 'other', color: '#252d43', family: 'navy', detail: 'Navy blue crew socks with Jockey lettering near the cuff · Counted in pairs · Size and fibre unknown', size: null, model: 'crew-socks' },
  { id: 'grey-jockey-crew-socks', name: 'Grey Jockey crew socks', category: 'other', color: '#9e9c99', family: 'grey', detail: 'Grey heather crew socks with Jockey lettering near the cuff · Counted in pairs · Size and fibre unknown', size: null, model: 'crew-socks' },
  { id: 'navy-adidas-crew-socks', name: 'Navy Adidas crew socks', category: 'other', color: '#252c44', family: 'navy', detail: 'Deep navy ribbed crew socks with light Adidas cuff marks · Counted in pairs · Size and fibre unknown', size: null, model: 'crew-socks' },
  { id: 'off-white-adidas-crew-socks', name: 'Off-white Adidas crew socks', category: 'other', color: '#e8e0d1', family: 'white', detail: 'Off-white ribbed crew socks with darker Adidas cuff marks · Counted in pairs · Size and fibre unknown', size: null, model: 'crew-socks' },
  { id: 'black-adidas-crew-socks', name: 'Black Adidas crew socks', category: 'other', color: '#232225', family: 'black', detail: 'Black ribbed crew socks with a light Adidas cuff mark · Pair thumbnail repeats the supplied sock photo · Size and fibre unknown', size: null, model: 'crew-socks' },
  { id: 'brown-adidas-crew-socks', name: 'Brown Adidas crew socks', category: 'other', color: '#6e5649', family: 'brown', detail: 'Brown ribbed crew socks with a light Adidas cuff mark · Pair thumbnail repeats the supplied sock photo · Size and fibre unknown', size: null, model: 'crew-socks' },
  { id: 'charcoal-ribbed-crew-socks', name: 'Charcoal ribbed crew socks', category: 'other', color: '#474749', family: 'charcoal', detail: 'Charcoal heather crew socks with ribbed legs · Counted in pairs · Size and fibre unknown', size: null, model: 'crew-socks' },
  { id: 'beige-ribbed-crew-socks', name: 'Beige ribbed crew socks', category: 'other', color: '#bcab92', family: 'sand', detail: 'Warm beige ribbed crew socks · Pair thumbnail repeats the supplied sock photo · Size and fibre unknown', size: null, model: 'crew-socks' },
  { id: 'white-crocodile-crew-socks', name: 'White Crocodile crew socks', category: 'other', color: '#f1f0ed', family: 'white', detail: 'White ribbed crew socks with two black cuff stripes and Crocodile lettering on each sock · Counted in pairs · Size and fibre unknown', size: null, model: 'crew-socks' },
  { id: 'black-ribbed-crew-socks', name: 'Black ribbed crew socks', category: 'other', color: '#252525', family: 'black', detail: 'Plain black ribbed crew socks with folded cuffs and a stitched toe · Counted in pairs · Size and fibre unknown', size: null, model: 'crew-socks' },
  { id: 'konoha-head-band', name: 'Konoha Head Band', category: 'other', color: '#222132', family: 'navy', detail: 'Folded navy-black cloth with a silver-tone plate, six rivets and a dark leaf emblem · Size and fibre unknown', size: null, model: 'headwear' },
  { id: 'white-ediko-cap', name: 'White Ediko cap', category: 'other', color: '#eee8db', family: 'white', detail: 'Ivory-white cap with a curved stitched brim, eyelets and a tan Ediko patch · Size and fibre unknown', size: null, model: 'headwear' },
  { id: 'black-ediko-cap', name: 'Black Ediko cap', category: 'other', color: '#242323', family: 'black', detail: 'Black cap with a curved stitched brim, eyelets and a tan Ediko patch · Size and fibre unknown', size: null, model: 'headwear' },
  { id: 'black-swimming-trunks', name: 'Black swimming trunks', category: 'athletic', color: '#242528', family: 'black', detail: "Men's black swimming shorts · Garment-only reference · Exact cut, brand, materials and size unknown", size: null, model: 'swimming-trunks' },
  { id: 'black-swimming-cap', name: 'Black swimming cap', category: 'athletic', color: '#252628', family: 'black', detail: 'Black swimming cap · Exact brand, material and size unknown', size: null, model: 'swimming-cap' },
  { id: 'green-accent-swimming-goggles', name: 'Clear swimming goggles with green accents', category: 'athletic', color: '#4c8a47', family: 'green', detail: 'Transparent swimming goggles with green accents · Brand, lens specification and fit unknown', size: null, model: 'swimming-goggles' },
  { id: 'black-padded-cycling-shorts', name: 'Black padded cycling shorts', category: 'athletic', color: '#242427', family: 'black', detail: 'Black cycling shorts with a blue interior pad shown in the reference · Brand, materials, size and fit unknown', size: null, model: 'cycling-shorts' },
  { id: 'black-bandana', name: 'Black bandana', category: 'athletic', color: '#252426', family: 'black', detail: 'Black tubular bandana / neck gaiter · Brand, material and dimensions unknown', size: null, model: 'bandana' },
  { id: 'yellow-floral-bandana', name: 'Yellow floral bandana', category: 'athletic', color: '#d79d25', family: 'yellow', detail: 'Yellow bandana with pale flowers and dark outlines · The thumbnail applies the supplied pattern to the black bandana drape · Fibre and dimensions unknown', size: null, model: 'bandana' },
  { id: 'black-arm-sleeves', name: 'Black arm sleeves (pair)', category: 'athletic', color: '#232225', family: 'black', detail: 'Pair of black arm sleeves with thumb openings · Each owned unit is one pair · Brand, material and size unknown', size: null, model: 'arm-sleeves' },
  { id: 'hook-belt', name: 'Hook belt (pair)', category: 'other', color: '#242324', family: 'black', detail: 'Pair of black woven hook belts with stitched tabs and metal hardware · One pair is one owned and priced unit · Dimensions unknown', size: null, model: 'belt' },
  { id: 'nylon-belt', name: 'Nylon belt', category: 'other', color: '#242527', family: 'black', detail: 'Black nylon webbing belt with a textured dark clasp and keeper · Dimensions unknown', size: null, model: 'belt' },
  { id: 'matte-black-leather-belt', name: 'Leather belt with matte black buckle', category: 'other', color: '#242527', family: 'black', detail: 'Black leather belt with a matte black buckle, pebbled strap and pictured inner ratchet track · Dimensions and leather grade unknown', size: null, model: 'belt' },
  { id: 'stretch-belt', name: 'Stretch belt', category: 'other', color: '#252423', family: 'black', detail: 'Black elastic webbing belt with snap ends and warm metal hardware · Dimensions and fibre blend unknown', size: null, model: 'belt' },
  { id: 'glossy-buckle-leather-belt', name: 'Leather belt with glossy buckle', category: 'other', color: '#23242a', family: 'black', detail: 'Black leather belt with a glossy dark buckle and pictured stitched strap · Dimensions and leather grade unknown', size: null, model: 'belt' },
  { id: 'shirt-tucker-belt', name: 'Shirt Tucker Belt', category: 'other', color: '#242326', family: 'black', detail: 'Black thigh band with adjustable shirt-clip straps · Garment-only product approximation; exact hardware and dimensions unknown', size: null, model: 'belt' },
  { id: 'back-support-belt', name: 'Back support belt', category: 'athletic', color: '#242325', family: 'black', detail: 'Black shoulder-and-waist support with crossed straps · Garment-only product approximation; size and materials unknown', size: null, model: 'back-support' },
  { id: 'black-knee-sleeves', name: 'Black knee sleeves (pair)', category: 'athletic', color: '#242324', family: 'black', detail: 'Pair of black knit knee sleeves with white Boldfit cuff marks · Size, material and compression rating unknown', size: null, model: 'knee-sleeves' },
  { id: 'blue-black-fitness-gloves', name: 'Blue and black fitness gloves (pair)', category: 'athletic', color: '#2c73a8', family: 'blue', detail: 'Pair of fingerless fitness gloves with blue backs, black palms and wrist closures · The product reference shows the palm and back views · Size and material unknown', size: null, model: 'fitness-gloves' },
  { id: 'green-emblem-wrist-support-band', name: 'Green-emblem wrist support band', category: 'athletic', color: '#487d52', family: 'green', detail: 'Black adjustable wrist wrap with a green emblem panel and thumb loop · Size and material unknown', size: null, model: 'wrist-support' },
  { id: 'grey-melange-quarter-zip-jersey', name: 'Grey melange quarter-zip jersey', category: 'athletic', color: '#747477', family: 'grey', detail: 'Grey melange jersey with black full-length raglan sleeves, a standing collar, quarter zip, pale shoulder piping and thumb openings · Size and fibre unknown', size: null, model: 'quarter-zip-jersey' },
  { id: 'ochre-yellow-quarter-zip-jersey', name: 'Ochre yellow quarter-zip jersey', category: 'athletic', color: '#ac8746', family: 'yellow', detail: 'Ochre yellow melange jersey with black full-length raglan sleeves, a standing collar, quarter zip, pale shoulder piping and thumb openings · Size and fibre unknown', size: null, model: 'quarter-zip-jersey' },
  { id: 'bewakoof-brown-athletic-joggers', name: 'Bewakoof brown joggers', category: 'athletic', color: '#41352f', family: 'brown', detail: 'Dark brown joggers with an elastic drawstring waist, broad angled snap-flap cargo pockets and gathered cuffs · Size and fibre unknown', size: null, model: 'athletic-joggers' },
  { id: 'bewakoof-blue-athletic-joggers', name: 'Bewakoof blue joggers', category: 'athletic', color: '#20283a', family: 'blue', detail: 'Deep blue joggers with a drawstring waist, slanted cargo flaps and gathered cuffs · Size and fibre unknown', size: null, model: 'athletic-joggers' },
  { id: 'black-performance-tee', name: 'Black performance T-shirt', category: 'athletic', color: '#252526', family: 'black', detail: 'Black short-sleeve crew-neck tee with a small grey chest mark · Size and fibre unknown', size: null, model: 'athletic-short-sleeve', neckline: 'crew' },
  { id: 'navy-blue-panel-jersey', name: 'Navy & blue panel jersey', category: 'athletic', color: '#293955', family: 'navy', detail: 'Short-sleeve V-neck jersey with navy and sky-blue panels, a pale collar and a white horizontal band · Size and fibre unknown', size: null, model: 'athletic-short-sleeve' },
  { id: 'turquoise-navy-jersey', name: 'Turquoise & navy jersey', category: 'athletic', color: '#2295bb', family: 'blue', detail: 'Short-sleeve V-neck jersey with a turquoise front, navy sleeves and side panel, and white shoulder and cuff trim · Size and fibre unknown', size: null, model: 'athletic-short-sleeve' },
  { id: 'neon-green-athletic-jersey', name: 'Neon green jersey', category: 'athletic', color: '#c4e94b', family: 'green', detail: 'Neon lime short-sleeve crew-neck jersey with a black CXP chest patch and colourful sleeve prints · Size and fibre unknown', size: null, model: 'athletic-short-sleeve', neckline: 'crew' },
  { id: 'red-adidas-cotton-athletic-jersey', name: 'Red Adidas cotton jersey', category: 'athletic', color: '#fa3824', family: 'red', detail: 'Bright red short-sleeve crew-neck jersey with a large white Adidas chest print · Cotton, per owner; size and exact fibre blend unknown', size: null, model: 'athletic-short-sleeve', neckline: 'crew' },
  { id: 'red-adidas-three-stripe-athletic-jersey', name: 'Red Adidas three-stripe jersey', category: 'athletic', color: '#f72720', family: 'red', detail: 'Red short-sleeve crew-neck jersey with white stripes from shoulders to cuffs and a small white Adidas chest mark · Size and fibre unknown', size: null, model: 'athletic-short-sleeve', neckline: 'crew' },
  { id: 'orange-adidas-training-jersey', name: 'Orange Adidas training jersey', category: 'athletic', color: '#ff471d', family: 'orange', detail: 'Orange short-sleeve crew-neck training jersey with raglan seams, a white Adidas chest mark and three short white bars on one sleeve · Size and fibre unknown', size: null, model: 'athletic-short-sleeve', neckline: 'crew' },
  { id: 'black-batman-athletic-tee', name: 'Black Batman athletic tee', category: 'athletic', color: '#292724', family: 'black', detail: 'Black short-sleeve crew-neck tee with a white bat emblem and Batman wordmark · Size and fibre unknown', size: null, model: 'athletic-short-sleeve', neckline: 'crew' },
  { id: 'black-cuffed-athletic-joggers', name: 'Black cuffed joggers', category: 'athletic', color: '#252525', family: 'black', detail: 'Black drawstring joggers with ribbed ankle cuffs, red-and-white pocket trim and a small red thigh mark · Size and fibre unknown', size: null, model: 'athletic-joggers' },
  { id: 'black-active-joggers', name: 'Black active joggers', category: 'athletic', color: '#282727', family: 'black', detail: 'Black drawstring joggers with plain open hems, slanted pockets and light script on the thigh · Size and fibre unknown', size: null, model: 'athletic-joggers' },
  { id: 'black-lounge-joggers', name: 'Black lounge joggers', category: 'athletic', color: '#242424', family: 'black', detail: 'Plain black joggers with open hems, rounded pocket openings and a tied drawcord · Size and fibre unknown', size: null, model: 'athletic-joggers' },
  { id: 'black-paisley-athletic-joggers', name: 'Black paisley-stripe joggers', category: 'athletic', color: '#242328', family: 'black', detail: 'Black wide-leg joggers with paisley-patterned side stripes and a tipped drawcord · Size and fibre unknown', size: null, model: 'athletic-joggers' },
  { id: 'black-side-stripe-athletic-joggers', name: 'Black side-stripe joggers', category: 'athletic', color: '#2c2926', family: 'black', detail: 'Black open-hem track joggers with wide white side panels, dark outer piping and a white drawcord · Size and fibre unknown', size: null, model: 'athletic-joggers' },
  { id: 'brown-sneakers', name: 'Brown sneakers', category: 'footwear', color: '#6b5144', family: 'brown', detail: 'Brown lace-up low tops with dark blue-green panels, perforated toes and layered brown soles · One pair · Size and materials unknown', size: null, model: 'sneakers' },
  { id: 'black-sneakers', name: 'Black sneakers', category: 'footwear', color: '#29292a', family: 'black', detail: 'Black lace-up low tops with perforated toes, tonal soles and small pale side marks · One pair · Size and materials unknown', size: null, model: 'sneakers' },
  { id: 'dark-grey-sneakers', name: 'Dark grey sneakers', category: 'footwear', color: '#4d5053', family: 'grey', detail: 'Dark grey lace-up low tops with grey laces, perforated toes and layered grey soles · One pair · Size and materials unknown', size: null, model: 'sneakers' },
  { id: 'white-sneakers', name: 'White sneakers', category: 'footwear', color: '#e7e6e3', family: 'white', detail: 'White lace-up low tops with stitched panels, perforated toe boxes and layered pale soles · One pair · Size and materials unknown', size: null, model: 'sneakers' },
  { id: 'white-grey-mid-top-sneakers', name: 'White and grey mid-top sneakers', category: 'footwear', color: '#e3e5e5', family: 'white', detail: 'White lace-up mid tops with grey side accents and thick sculpted soles · One pair · Size and materials unknown', size: null, model: 'sneakers' },
  { id: 'black-chunky-sneakers', name: 'Black chunky sneakers', category: 'footwear', color: '#242427', family: 'black', detail: 'Black lace-up sneakers with mesh panels and thick sculpted soles · One pair · Visible shoe cutouts from a worn reference; hidden collars, size and materials unknown', size: null, model: 'sneakers' },
  { id: 'beige-chunky-sneakers', name: 'Beige chunky sneakers', category: 'footwear', color: '#d8c8b3', family: 'sand', detail: 'Beige lace-up sneakers with pull loops, curved overlays and deeply sculpted soles · One pair · Size and materials unknown', size: null, model: 'sneakers' },
  { id: 'black-glitter-mojari', name: 'Black glitter mojari', category: 'footwear', color: '#29272a', family: 'black', detail: 'Traditional black slip-ons with tonal glitter stitching, tan lining and a dark heel · One pair shown by one source shoe · Size and materials unknown', size: null, model: 'mojari' },
  { id: 'beige-glitter-mojari', name: 'Beige glitter mojari', category: 'footwear', color: '#dec5a6', family: 'sand', detail: 'Traditional beige slip-ons with glitter accents, patterned stitching, tan lining and a dark sole · One pair shown by one source shoe · Size and materials unknown', size: null, model: 'mojari' },
  { id: 'beige-leaf-green-mid-top-sneakers', name: 'Beige and leaf green mid-top sneakers', category: 'footwear', color: '#b5aa89', family: 'sand', detail: 'Beige and leaf green lace-up mid tops with brown side panels and cream laces and soles · One pair · Size and materials unknown', size: null, model: 'sneakers' },
  { id: 'black-high-top-sneakers', name: 'Black high-top sneakers', category: 'footwear', color: '#202022', family: 'black', detail: 'Black high tops with contrast stitching, pale flat laces, metal eyelets and pale toe caps and soles · One pair · Brand, size and materials unconfirmed', size: null, model: 'sneakers' },
  ...bodyAccessories.map(({ placement: _placement, ...item }) => item),
];

export type OutfitGarment = Garment & { category: Exclude<Category, InventoryOnlyCategory> };
export const isOutfitGarment = (item: Garment): item is OutfitGarment => !isInventoryOnlyCategory(item.category);
export const outfitWardrobe = wardrobe.filter(isOutfitGarment);
const inventoryOnlyIds = new Set(wardrobe.filter(item => !isOutfitGarment(item)).map(item => item.id));
const isInventoryOnlyId = (id: unknown) => typeof id === 'string' && inventoryOnlyIds.has(id);
export function outfitUsesInventoryOnlyPiece(outfit: Record<string, unknown>): boolean {
  return isInventoryOnlyId(outfit.topId) || isInventoryOnlyId(outfit.bottomId)
    || isInventoryOnlyId(outfit.outerId) || isInventoryOnlyId(outfit.accessoryId)
    || typeof outfit.shortSleeveColor === 'string' && outfit.shortSleeveColor.startsWith('owned-')
    && isInventoryOnlyId(outfit.shortSleeveColor.slice('owned-'.length));
}

// Decode old private records without continuing to assert withdrawn ownership.
export const historicalGarments: Garment[] = [
  { id: 'olive-ribbed', name: 'Olive ribbed reference (ownership withdrawn)', category: 'top', color: '#4d5744', family: 'olive', detail: 'Historical illustration only · Not owned inventory', size: null, model: 'long-sleeve', texture: 'vertical-rib' },
];

export const layeredStyling = {
  description: 'Long-sleeve inner tucked in; oversized charcoal short-sleeve outer untucked.',
  ownership: 'Charcoal, muted khaki-olive, white and warm sand waffle half sleeves and a smooth navy half sleeve are owned. White-over-lilac denim, warm sand and navy layers use their own owned keys; historical white, sand and other outer colours remain references. Shoes and furnishings pictured with the references are display props, not inventory records.',
};

export const shortSleeveReference: Garment = {
  id: 'reference-short-tee', name: 'Short-sleeve tee (styling reference)', category: 'top',
  color: '#484848', family: 'charcoal', detail: 'Historical illustrative silhouette · Not an owned garment identity',
  size: null, model: 'short-sleeve',
};
const ownedGarmentsById = new Map(wardrobe.map(garment => [garment.id, garment]));
const historicalGarmentsById = new Map(historicalGarments.map(garment => [garment.id, garment]));

function selectOwnedGarments(ids: Iterable<string>, matches: (garment: Garment) => boolean): Garment[] {
  const selected: Garment[] = [];
  for (const id of ids) {
    const garment = ownedGarmentsById.get(id);
    if (garment && matches(garment)) selected.push(garment);
  }
  return selected;
}

// Historical white remains a reference; the separately owned white waffle uses cloud-white.
export const shortSleeveColors = [
  { id: 'charcoal', name: 'Charcoal', color: '#484848' },
  { id: 'white', name: 'Cloud white', color: '#eeeef0' },
  { id: 'sand', name: 'Sand', color: '#c4a16d' },
  { id: 'lilac', name: 'Lilac', color: '#d3bfdd' },
  { id: 'red', name: 'Brick red', color: '#b73540' },
  { id: 'brown', name: 'Brown', color: '#65503e' },
  { id: 'olive', name: 'Olive', color: '#4d5744' },
  { id: 'grey', name: 'Silver grey', color: '#c9cbcd' },
  { id: 'light-olive', name: 'Olive green', color: '#71664f' },
  { id: 'cloud-white', name: 'Owned white waffle', color: '#f0efeb' },
  { id: 'warm-sand', name: 'Owned warm sand waffle', color: '#d9b58e' },
  { id: 'navy-blue', name: 'Owned smooth dusky blue', color: '#40536b' },
  ...onboardedEntries.filter(entry => entry.garment.model === 'short-sleeve' && !cosplayGarmentIds.has(entry.garment.id)).map(({ garment }) => ({
    id: `owned-${garment.id}` as const, name: garment.name, color: garment.color,
  })),
] as const;
export type ShortSleeveColor = typeof shortSleeveColors[number]['id'];
export type Outfit = { topId: string; bottomId: string; outerId?: string; accessoryId?: typeof silverGrayDupattaId | null; layered?: boolean; shortSleeveColor?: ShortSleeveColor; tuck?: 'untucked' | 'tucked' };
export type OutfitMode = 'long' | 'short' | 'graphic-tees' | 'stitched-top' | 'hoodie' | 'sweatshirt' | 'mandarin' | 'colored-shirts' | 'polo' | 'traditional' | 'jacket' | 'shacket-shirt' | 'layered';
export type Recommendation = Outfit & {
  title: string; mood: string; reason: string; score: number;
  status: 'recommended' | 'held' | 'unconfirmed'; principle: string; focalPoint: string;
};
export type Mood = 'all' | 'everyday' | 'minimal' | 'statement';

type PairingReview = {
  score: number; title: string; reason: string; mood: Mood;
  status: 'recommended' | 'held'; principle: string; focalPoint: string;
};

// Scores order this authored edit; they are not measured attractiveness or colour-science percentages.
const pairings: Record<string, { denim: PairingReview; black: PairingReview }> = {
  charcoal: {
    denim: { score: 0, title: 'A manual neutral study', mood: 'everyday', status: 'held',
      principle: 'Muted neutral comparison', focalPoint: 'No strong focal point in this edit',
      reason: 'Withheld from this contrast-first edit after the rejected charcoal-led reference. Charcoal and blue are not inherently incompatible, but stronger colour or texture is preferred here.' },
    black: { score: 0, title: 'A manual dark study', mood: 'minimal', status: 'held',
      principle: 'Low value separation', focalPoint: 'Insufficient separation for this edit',
      reason: 'The smooth charcoal top and black trousers sit close in depth. Without a stronger surface or colour break, this edit reads too flat; it is not a current stylist pick.' },
  },
  white: {
    denim: { score: 3, title: 'Clean blue, clear white', mood: 'everyday', status: 'recommended',
      principle: 'Light-dark separation', focalPoint: 'The clean white upper half',
      reason: 'White is clearly lighter than the muted blue denim. The top supplies a clean focal area while the washed trousers keep the saturation restrained.' },
    black: { score: 6, title: 'Graphic, not complicated', mood: 'minimal', status: 'recommended',
      principle: 'Achromatic contrast', focalPoint: 'The white silhouette against black',
      reason: 'White and black create an intentional light-dark break without competing hues. The cargo pockets add shape, so the simplicity has a graphic structure.' },
  },
  sand: {
    denim: { score: 5, title: 'Warm sand, cool blue', mood: 'everyday', status: 'recommended',
      principle: 'Muted warm-cool contrast', focalPoint: 'The warm sand top',
      reason: 'Warm sand and cool washed blue give a restrained temperature contrast. Both are muted, so neither fights for attention; the warm top remains the focal point.' },
    black: { score: 11, title: 'Grounded in sand', mood: 'minimal', status: 'recommended',
      principle: 'Warm colour on a dark neutral', focalPoint: 'The golden-sand upper half',
      reason: 'Black grounds the warm sand top with a clear difference in lightness. The trousers stay neutral, leaving one warm focal area rather than two competing colours.' },
  },
  lilac: {
    denim: { score: 0, title: 'A manual pastel study', mood: 'everyday', status: 'held',
      principle: 'Soft neighbouring hues', focalPoint: 'Too soft for this contrast-first edit',
      reason: 'Lilac and faded blue can form a valid soft palette, but this edit withholds the pale-on-muted result. Black trousers give the lilac a more defined focal point.' },
    black: { score: 7, title: 'Lilac, sharply framed', mood: 'statement', status: 'recommended',
      principle: 'Pastel against a dark neutral', focalPoint: 'The pale lilac top',
      reason: 'Black gives the pale lilac a decisive light-dark boundary. Only the top carries a coloured accent, so the result stays focused rather than sugary or busy.' },
  },
  red: {
    denim: { score: 4, title: 'Brick meets washed blue', mood: 'statement', status: 'recommended',
      principle: 'One stronger colour, muted support', focalPoint: 'The brick-red top',
      reason: 'The warmer, stronger red sits against cooler, desaturated blue denim. The jeans act as quiet support rather than a second vivid colour; this is not an exact complementary-colour claim.' },
    black: { score: 12, title: 'One confident colour', mood: 'statement', status: 'recommended',
      principle: 'Accent on a neutral base', focalPoint: 'The brick-red upper half',
      reason: 'Black provides a quiet dark base for the more saturated brick red. One coloured focal area gives the outfit character without adding an unconfirmed layer or accessory.' },
  },
  brown: {
    denim: { score: 10, title: 'Cocoa and washed blue', mood: 'everyday', status: 'recommended',
      principle: 'Conditional casual palette', focalPoint: 'The warm waffle texture',
      reason: 'Retained as a selectable curated option, not a top-scoring casual endorsement. Cocoa waffle gives tactile interest, but brown with washed blue is conditional in the current owner-directed casual edit. Tailored brown/blue examples do not establish this Henley pairing; its current fashion assessment is separate from the historical curation order.' },
    black: { score: 2, title: 'Texture after dark', mood: 'minimal', status: 'recommended',
      principle: 'Textured dark neutrals', focalPoint: 'The waffle front and Henley neckline',
      reason: 'Brown and black are close in depth, so this pairing relies on the visible waffle texture and Henley neckline, not a claim that two flat dark colours automatically look intentional.' },
  },
  olive: {
    denim: { score: 1, title: 'Olive, with room to breathe', mood: 'everyday', status: 'recommended',
      principle: 'Muted colour and value separation', focalPoint: 'The darker olive ribbed top',
      reason: 'The darker muted olive separates from the lighter washed denim. Fine ribs provide surface interest; neither garment introduces a second strong saturated accent.' },
    black: { score: 8, title: 'Olive with intent', mood: 'minimal', status: 'recommended',
      principle: 'Muted colour on a dark neutral', focalPoint: 'The olive colour and fine ribs',
      reason: 'Black anchors the muted olive while the ribs distinguish the upper surface. Colour, texture and cargo-pocket structure give this quiet utility look an intentional focus.' },
  },
  grey: {
    denim: { score: 0, title: 'A manual soft-neutral study', mood: 'everyday', status: 'held',
      principle: 'Restrained pale palette', focalPoint: 'Not enough definition for this edit',
      reason: 'Pale grey and faded blue are compatible, but their restrained combination is withheld from this stronger-character edit. Black cargos make the pale ribbed top more distinct.' },
    black: { score: 9, title: 'Silver with definition', mood: 'minimal', status: 'recommended',
      principle: 'Light-dark and surface contrast', focalPoint: 'The pale vertical ribs',
      reason: 'Pale silver-grey separates clearly from black. Fine vertical ribs add surface detail, so this is not simply two undifferentiated neutral fields.' },
  },
};

export function getGarment(id: string): Garment {
  const garment = id === shortSleeveReference.id ? shortSleeveReference : ownedGarmentsById.get(id) ?? historicalGarmentsById.get(id);
  if (!garment) throw new Error(`Unknown garment: ${id}`);
  return garment;
}

export function isSmoothHenley(id: string): boolean {
  const garment = getGarment(id);
  return garment.neckline === 'henley' && garment.texture === undefined;
}

export function hoodieTops(): Garment[] {
  return hoodieStyle.garmentIds.flatMap(id => wardrobe.filter(garment => garment.id === id
    && garment.category === 'top' && garment.model === 'hoodie' && garment.neckline === 'hooded'));
}

export function hoodieBottoms(): Garment[] {
  return hoodieStyle.bottomIds.flatMap(id => wardrobe.filter(garment => garment.id === id
    && garment.category === 'bottom' && garment.model === 'cargo-jogger'));
}

export function hoodieCombinations(): Outfit[] {
  return hoodieTops().flatMap(top => hoodieBottoms().map(bottom => ({ topId: top.id, bottomId: bottom.id })));
}

export function sweatshirtTops(): Garment[] {
  return sweatshirtStyle.garmentIds.flatMap(id => wardrobe.filter(garment => garment.id === id
    && garment.category === 'top' && garment.model === 'sweatshirt' && garment.neckline === 'crew'));
}

export function sweatshirtBottoms(): Garment[] {
  return [...sweatshirtStyle.bottomIds, ...pleatedJoggerIds, ...carpenterJeansIds].flatMap(id => wardrobe.filter(garment => garment.id === id
    && garment.category === 'bottom' && (garment.model === 'cargo-jogger' || garment.model === 'pleated-jogger'
      || garment.model === 'carpenter-jeans'
      || garment.model === 'cargo' && garment.texture === 'denim')));
}

export function sweatshirtCombinations(): Outfit[] {
  return sweatshirtTops().flatMap(top => sweatshirtBottoms().map(bottom => ({ topId: top.id, bottomId: bottom.id })));
}

export function mandarinTops(): Garment[] {
  return wardrobe.filter(top => top.category === 'top' && top.model === 'mandarin-shirt' && top.neckline === 'mandarin'
    && mandarinStyle.garments.some(descriptor => descriptor.id === top.id
      && ('texture' in descriptor ? descriptor.texture === top.texture : top.texture === undefined)
      && (top.id === oliveMandarinColour.garmentId ? oliveMandarinColour.color : descriptor.color) === top.color
      && descriptor.family === top.family));
}

export function mandarinBottoms(): Garment[] {
  return wardrobe.filter(bottom => bottom.category === 'bottom'
    && (mandarinStyle.bottomModels.includes(bottom.model)
      || bottom.model === 'cargo' && bottom.texture === 'denim'));
}

export function mandarinCombinations(): Outfit[] {
  return mandarinTops().flatMap(top => mandarinBottoms().map(bottom => ({ topId: top.id, bottomId: bottom.id })));
}

export function coloredShirtTops(): Garment[] {
  const descriptor = coloredShirtsStyle.garment;
  return wardrobe.filter(top => (top.category === 'top' && top.id === descriptor.id
    && top.model === descriptor.model && top.neckline === descriptor.neckline
    && top.color === descriptor.color && top.family === descriptor.family && top.texture === undefined)
    || isFullButtonCollaredShirt(top));
}

export function coloredShirtBottoms(): Garment[] {
  return wardrobe.filter(bottom => bottom.category === 'bottom'
    && (coloredShirtsStyle.bottomModels.includes(bottom.model)
      || bottom.model === coloredShirtsStyle.denimCargo.model && bottom.texture === coloredShirtsStyle.denimCargo.texture));
}

export function coloredShirtCombinations(): Outfit[] {
  return coloredShirtTops().flatMap(top => coloredShirtBottoms().flatMap(bottom =>
    [{ topId: top.id, bottomId: bottom.id }, { topId: top.id, bottomId: bottom.id, tuck: 'untucked' as const }]));
}

export function poloTops(): Garment[] {
  return wardrobe.filter(top => top.category === 'top' && top.model === 'polo-shirt' && poloProductFor(top.id));
}

export function poloBottoms(): Garment[] {
  return wardrobe.filter(poloBottomAllowed);
}

export function poloCombinations(): Outfit[] {
  const bottoms = poloBottoms();
  return poloTops().flatMap(top => bottoms.flatMap(bottom => [
    { topId: top.id, bottomId: bottom.id },
    { topId: top.id, bottomId: bottom.id, tuck: 'untucked' as const },
  ]));
}

export function traditionalCombinations(): Outfit[] {
  return traditionalRecipes.flatMap<Outfit>(({ topId, bottomId }) => {
    const pair = { topId, bottomId };
    const standalone: Outfit = isLegacyAquaPair(pair) ? { ...pair, accessoryId: null } : pair;
    return ownedGarmentsById.get(topId)?.model === 'kurta'
      ? [standalone, { ...pair, accessoryId: silverGrayDupattaId }] : [standalone];
  }).filter(validOutfit);
}

export function shacketInners(): Garment[] {
  return selectOwnedGarments([...shacketStyle.innerIds, konohaLeafId], garment => garment.category === 'top'
    && garment.model === 'long-sleeve' && garment.texture === undefined && (garment.neckline ?? 'crew') === 'crew');
}

export function oliveCheckGarment(): Garment | undefined {
  return wardrobe.find(garment => garment.id === oliveCheckStyle.garment.id && Object.entries(oliveCheckStyle.garment)
    .every(([key, value]) => garment[key as keyof Garment] === value));
}

export function oliveCheckInners(): Garment[] {
  return shacketInners().filter(inner => oliveCheckStyle.innerIds.includes(inner.id));
}

export function shacketInnersFor(outerId: string): Garment[] {
  if (outerId === blueIvoryCheckId) return shacketInners().filter(blueIvoryInner);
  if (outerId === oliveCheckStyle.garment.id) return oliveCheckInners();
  return [...shacketInners(), ...solidOversizedTees];
}

export function retiredCheckedOutfit(outfit: Outfit): boolean {
  return !outfit.outerId && [blueIvoryCheckId, oliveCheckStyle.garment.id].includes(outfit.topId);
}

export function oliveCheckClosedCombinations(includeRetired = false): Outfit[] {
  if (!includeRetired) return [];
  const top = oliveCheckGarment();
  return top ? oliveCheckStyle.bottomIds.flatMap(bottomId => wardrobe.some(bottom => bottom.id === bottomId
    && bottom.category === 'bottom' && bottom.model === 'cargo' && bottom.texture === 'denim')
    ? oliveCheckStyle.closedHems.map(hem => ({ topId: top.id, bottomId, ...(hem === 'untucked' ? { tuck: 'untucked' as const } : {}) })) : []) : [];
}

export function shacketOuters(): Garment[] {
  return wardrobe.filter(garment => garment.category === 'outerwear' && garment.model === 'shacket'
    && garment.neckline === 'spread' && (garment.id === blueIvoryCheckId && garment.texture === 'checks'
      && garment.color === blueIvoryStyle.color && garment.family === blueIvoryStyle.family
      || garment.id === oliveCheckStyle.garment.id && garment.id === oliveCheckGarment()?.id
      || garment.id === shacketStyle.outerId && garment.texture === 'corduroy'
      || garment.id === shacketStyle.blackOuter.id && garment.texture === 'corduroy'
        && garment.color === shacketStyle.blackOuter.color && garment.family === shacketStyle.blackOuter.family
      || garment.id in checkedOvershirts && garment.texture === 'checks'
      || garment.id === shacketStyle.denimOuter.id && garment.texture === 'denim'
        && garment.color === shacketStyle.denimOuter.color && garment.family === shacketStyle.denimOuter.family
      || garment.id === oliveRibbedShacket.id && garment.texture === oliveRibbedShacket.texture));
}

export function shacketBottoms(): Garment[] {
  return selectOwnedGarments([...shacketStyle.bottomIds, cargoDenim.id, ...pleatedJoggerIds], garment =>
    garment.category === 'bottom' && (garment.model === 'jeans' || garment.model === 'cargo' || garment.model === 'pleated-jogger'));
}

export function shacketCombinations(): Outfit[] {
  const ordinaryBottoms = shacketBottoms();
  return shacketOuters().flatMap(outer => {
    const bottoms = outer.id === blueIvoryCheckId ? wardrobe.filter(blueIvoryBottom)
      : outer.id === oliveCheckStyle.garment.id ? ordinaryBottoms.filter(bottom => oliveCheckStyle.bottomIds.includes(bottom.id))
      : ordinaryBottoms;
    return shacketInnersFor(outer.id).flatMap(inner => bottoms.map(bottom => ({
      topId: inner.id, outerId: outer.id, bottomId: bottom.id,
    })));
  });
}

export function cosplayCombinations(includeRetired = false): Outfit[] {
  return [...cosplayStyle.looks.flatMap(look => look.innerIds.flatMap(topId =>
    look.bottomIds.flatMap(bottomId => cosplayHems(look).map(hem => ({
      topId, outerId: look.outerId, bottomId, ...(hem === 'tucked' ? { tuck: hem } : {}),
    }))))),
    ...standaloneCosplayLooks.flatMap(look => look.bottomIds.flatMap(bottomId => (includeRetired ? standaloneStoredHems(look) : standaloneHems(look)).map(hem => ({
      topId: look.garmentId, bottomId, ...(hem === 'tucked' ? { tuck: hem } : {}),
    }))))];
}

export function isCosplayOutfit(outfit: Outfit): boolean {
  return cosplayLookFor(outfit.outerId) !== undefined || standaloneCosplayFor(outfit.topId) !== undefined;
}

export const outfitHasSweatpants = (outfit: Pick<Outfit, 'bottomId'>): boolean =>
  isSweatpant(ownedGarmentsById.get(outfit.bottomId));

export const sweatpantTops = (): Garment[] => wardrobe.filter(top => sweatpantTopHems(top).length);

export function sweatpantCombinations(bottomId?: string): Outfit[] {
  const bottoms = wardrobe.filter(g => isSweatpant(g) && (bottomId === undefined || bottomId === g.id));
  if (!bottoms.length) return [];
  const tops = sweatpantTops();
  return bottoms.flatMap(bottom => tops.flatMap(top => sweatpantTopHems(top).map(hem => ({
    topId: top.id, bottomId: bottom.id, ...(hem === 'tucked' ? { tuck: hem } : {}),
  }))));
}

export function validOutfit(value: unknown): value is Outfit {
  if (!value || typeof value !== 'object') return false;
  const outfit = value as Record<string, unknown>;
  if (outfitUsesInventoryOnlyPiece(outfit)) return false;
  const top = typeof outfit.topId === 'string' ? ownedGarmentsById.get(outfit.topId) : undefined;
  const bottom = typeof outfit.bottomId === 'string' ? ownedGarmentsById.get(outfit.bottomId) : undefined;
  if (isSweatpant(bottom)) {
    return outfit.outerId === undefined && outfit.accessoryId === undefined && outfit.layered === undefined
      && outfit.shortSleeveColor === undefined
      && sweatpantTopHems(top).some(hem => hem === (outfit.tuck === undefined ? 'untucked' : outfit.tuck));
  }
  if (outfit.accessoryId !== undefined && (top?.model !== 'kurta'
    || (outfit.accessoryId === null ? !bottom || !isLegacyAquaPair({ topId: top.id, bottomId: bottom.id })
      : outfit.accessoryId !== silverGrayDupattaId || !ownedGarmentsById.has(silverGrayDupattaId)))) return false;
  if (outfit.topId === businessCasualBraces.outfit.topId || bottom?.model === 'tailored-trousers') {
    return isBusinessCasualBracesOutfit(outfit)
      && businessCasualBraces.garmentIds.every(id => ownedGarmentsById.has(id));
  }
  if (top?.model === 'kurta' || top?.model === 'sherwani' || bottom?.model === 'traditional-bottom') {
    return top?.category === 'top' && bottom?.category === 'bottom' && Boolean(traditionalRecipeFor(top.id, bottom.id))
      && outfit.outerId === undefined && outfit.layered === undefined && outfit.shortSleeveColor === undefined
      && (outfit.tuck === undefined || outfit.tuck === 'untucked');
  }
  if (top?.model === 'polo-shirt') {
    return top.category === 'top' && Boolean(poloProductFor(top.id)) && !!bottom && poloBottomAllowed(bottom)
      && outfit.outerId === undefined && outfit.layered === undefined && outfit.shortSleeveColor === undefined
      && (outfit.tuck === undefined || outfit.tuck === 'tucked' || outfit.tuck === 'untucked');
  }
  if (graphicTeeIds.has(String(outfit.topId)) || graphicTeeIds.has(String(outfit.outerId))
    || [...graphicTeeIds].some(id => outfit.shortSleeveColor === `owned-${id}`)) {
    return isGraphicTeeSelection(outfit)
      && wardrobe.some(g => g.id === outfit.bottomId && graphicTeeBottomAllowed(g))
      && (graphicTeeIds.has(String(outfit.topId))
        || wardrobe.some(g => g.id === outfit.topId && graphicTeeInnerAllowed(g)));
  }
  if ((outfit.bottomId === deepBlackJeansId || outfit.bottomId === brownStraightJeansId) && (outfit.topId === shortSleeveReference.id
    || historicalGarments.some(garment => garment.id === outfit.topId)
    || outfit.shortSleeveColor !== undefined
      && !['charcoal', 'light-olive', 'cloud-white', 'warm-sand', 'navy-blue'].includes(String(outfit.shortSleeveColor))
      && !wardrobe.some(garment => garment.model === 'short-sleeve'
        && !cosplayGarmentIds.has(garment.id) && `owned-${garment.id}` === outfit.shortSleeveColor))) return false;
  if (top?.model === 'collared-popover-shirt' || top?.model === 'collared-shirt') {
    return coloredShirtTops().some(top => top.id === outfit.topId)
      && coloredShirtBottoms().some(bottom => bottom.id === outfit.bottomId)
      && outfit.outerId === undefined && outfit.layered === undefined && outfit.shortSleeveColor === undefined
      && (outfit.tuck === undefined || outfit.tuck === 'tucked' || outfit.tuck === 'untucked');
  }
  if (outfit.topId === blueIvoryCheckId || outfit.outerId === blueIvoryCheckId) {
    if (outfit.bottomId === deepBlackJeansId && outfit.topId === blueIvoryCheckId) return false;
    if (!shacketOuters().some(outer => outer.id === blueIvoryCheckId)
      || !wardrobe.some(bottom => bottom.id === outfit.bottomId && blueIvoryBottom(bottom))) return false;
    return outfit.topId === blueIvoryCheckId
      ? outfit.outerId === undefined && outfit.layered === undefined && outfit.shortSleeveColor === undefined
        && (outfit.tuck === undefined || outfit.tuck === 'untucked')
      : wardrobe.some(inner => inner.id === outfit.topId && blueIvoryInner(inner))
        && outfit.layered === undefined && outfit.shortSleeveColor === undefined && outfit.tuck === undefined;
  }
  if (outfit.topId === oliveCheckStyle.garment.id || outfit.outerId === oliveCheckStyle.garment.id) {
    if (!oliveCheckGarment() || !oliveCheckStyle.bottomIds.includes(String(outfit.bottomId))
      || !wardrobe.some(bottom => bottom.id === outfit.bottomId && bottom.category === 'bottom'
        && bottom.model === 'cargo' && bottom.texture === 'denim')
      || outfit.layered !== undefined || outfit.shortSleeveColor !== undefined) return false;
    return outfit.outerId === oliveCheckStyle.garment.id
      ? oliveCheckInners().some(inner => inner.id === outfit.topId) && outfit.tuck === undefined
      : outfit.outerId === undefined && (outfit.tuck === undefined
        || oliveCheckStyle.closedHems.includes(String(outfit.tuck)));
  }
  if (top?.model === 'mandarin-shirt') {
    return mandarinTops().some(top => top.id === outfit.topId)
      && mandarinBottoms().some(bottom => bottom.id === outfit.bottomId)
      && outfit.outerId === undefined && outfit.layered === undefined && outfit.shortSleeveColor === undefined
      && (outfit.tuck === undefined || outfit.tuck === 'untucked');
  }
  if (outfit.topId === konohaLeafId && (outfit.layered === true || outfit.shortSleeveColor !== undefined)) return false;
  if (carpenterJeansIds.has(String(outfit.bottomId))) {
    if (!wardrobe.some(bottom => bottom.id === outfit.bottomId && bottom.model === 'carpenter-jeans')) return false;
    if (sweatshirtTops().some(top => top.id === outfit.topId)) {
      return outfit.outerId === undefined && outfit.layered === undefined && outfit.shortSleeveColor === undefined
        && (outfit.tuck === undefined || outfit.tuck === 'untucked');
    }
    if (outfit.outerId !== undefined || outfit.layered === false || outfit.tuck !== undefined
      && !['tucked', 'untucked'].includes(String(outfit.tuck))) return false;
    if (carpenterOuters().some(top => top.id === outfit.topId)) {
      return outfit.layered === undefined && outfit.shortSleeveColor === undefined;
    }
    if (!carpenterInners().some(inner => inner.id === outfit.topId) || outfit.tuck !== undefined
      || outfit.layered !== true) return false;
    return carpenterOuters().some(outer =>
      (carpenterOuterColours[outer.id] ?? `owned-${outer.id}`) === (outfit.shortSleeveColor ?? 'charcoal'));
  }
  const standalone = standaloneCosplayFor(outfit.topId);
  if (standalone) {
    return standalone.bottomIds.some(id => id === outfit.bottomId)
      && outfit.outerId === undefined && outfit.layered === undefined && outfit.shortSleeveColor === undefined
      && (outfit.tuck === undefined || standaloneStoredHems(standalone).some(hem => hem === outfit.tuck));
  }
  const cosplay = cosplayLookFor(outfit.outerId);
  if (cosplay) {
    return cosplay.innerIds.some(id => id === outfit.topId)
      && cosplay.bottomIds.some(id => id === outfit.bottomId)
      && outfit.layered === undefined && outfit.shortSleeveColor === undefined
      && (outfit.tuck === undefined || cosplayHems(cosplay).some(hem => hem === outfit.tuck));
  }
  if (cosplayGarmentIds.has(String(outfit.topId)) || outfit.bottomId === cosplayStyle.greenJoggersId) return false;
  if (pleatedJoggerIds.has(String(outfit.bottomId))
    && (outfit.topId === shortSleeveReference.id || historicalGarments.some(garment => garment.id === outfit.topId)
      || outfit.shortSleeveColor !== undefined
        && !['charcoal', 'light-olive', 'warm-sand', 'navy-blue'].includes(String(outfit.shortSleeveColor))
        && !wardrobe.some(garment => garment.model === 'short-sleeve'
          && !cosplayGarmentIds.has(garment.id) && `owned-${garment.id}` === outfit.shortSleeveColor))) return false;
  if (top?.model === 'sweatshirt') {
    return sweatshirtTops().some(top => top.id === outfit.topId)
      && sweatshirtBottoms().some(bottom => bottom.id === outfit.bottomId)
      && outfit.outerId === undefined && outfit.layered === undefined && outfit.shortSleeveColor === undefined
      && (outfit.tuck === undefined || outfit.tuck === 'untucked');
  }
  if (outfit.bottomId === cargoDenim.id && (outfit.topId === shortSleeveReference.id
    || historicalGarments.some(garment => garment.id === outfit.topId)
    || outfit.shortSleeveColor !== undefined && !['charcoal', 'light-olive', 'cloud-white', 'warm-sand', 'navy-blue'].includes(String(outfit.shortSleeveColor))
      && !wardrobe.some(garment => garment.model === 'short-sleeve' && `owned-${garment.id}` === outfit.shortSleeveColor))) return false;
  if (top?.model === 'hoodie') {
    return hoodieTops().some(top => top.id === outfit.topId)
      && hoodieBottoms().some(bottom => bottom.id === outfit.bottomId)
      && outfit.outerId === undefined && outfit.layered === undefined && outfit.shortSleeveColor === undefined
      && (outfit.tuck === undefined || outfit.tuck === 'untucked');
  }
  if (outfit.outerId !== undefined) {
    return typeof outfit.outerId === 'string' && shacketOuters().some(outer => outer.id === outfit.outerId)
      && shacketInnersFor(outfit.outerId).some(inner => inner.id === outfit.topId)
      && shacketBottoms().some(bottom => bottom.id === outfit.bottomId)
      && outfit.layered === undefined && outfit.shortSleeveColor === undefined && outfit.tuck === undefined;
  }
  const ownedShort = top?.model === 'short-sleeve';
  return (outfit.topId === shortSleeveReference.id || top?.category === 'top'
    || typeof outfit.topId === 'string' && historicalGarmentsById.get(outfit.topId)?.category === 'top')
    && bottom?.category === 'bottom' && bottom.model !== 'cargo-jogger'
    && (outfit.layered === undefined || outfit.layered === false || (outfit.layered === true && outfit.topId !== shortSleeveReference.id))
    && (outfit.layered !== false || outfit.topId === shortSleeveReference.id || outfit.shortSleeveColor === undefined)
    && (outfit.shortSleeveColor === undefined || shortSleeveColors.some(color => color.id === outfit.shortSleeveColor))
    && (!onboardedEntries.some(entry => entry.garment.id === outfit.topId)
      || outfit.shortSleeveColor === undefined || ['charcoal', 'warm-sand', 'navy-blue'].includes(String(outfit.shortSleeveColor))
      || String(outfit.shortSleeveColor).startsWith('owned-'))
    && (!isSmoothHenley(String(outfit.topId)) || !(outfit.layered || outfit.shortSleeveColor)
      || ['charcoal', 'warm-sand', 'navy-blue'].includes(String(outfit.shortSleeveColor ?? 'charcoal'))
      || String(outfit.shortSleeveColor).startsWith('owned-'))
    && (!String(outfit.shortSleeveColor).startsWith('owned-') || (outfit.layered === true
      && top?.model === 'long-sleeve'))
    && (outfit.shortSleeveColor !== 'light-olive' || (outfit.topId === 'white-tee' && outfit.layered === true))
    && (outfit.shortSleeveColor !== 'cloud-white' || (outfit.topId === 'lilac-tee' && (bottom.model === 'jeans' || bottom.id === cargoDenim.id) && outfit.layered === true))
    && (!['warm-sand', 'navy-blue'].includes(String(outfit.shortSleeveColor)) || (outfit.layered === true && top?.model === 'long-sleeve'))
    && (!ownedShort || (outfit.layered !== true && outfit.shortSleeveColor === undefined))
    && (outfit.tuck === undefined || (ownedShort && (outfit.tuck === 'tucked' || outfit.tuck === 'untucked'))
      || (outfit.tuck === 'untucked' && !outfit.layered
      && outfit.shortSleeveColor === undefined && top?.model === 'long-sleeve'));
}

export function outfitMode(outfit: Outfit): OutfitMode {
  if (graphicTeeIds.has(outfit.topId)
    || outfitHasSweatpants(outfit) && ownedGarmentsById.get(outfit.topId)?.model === 'graphic-tee') return 'graphic-tees';
  if (isTraditionalTop(outfit.topId)) return 'traditional';
  if (getGarment(outfit.topId).model === 'polo-shirt') return 'polo';
  if (['collared-popover-shirt', 'collared-shirt'].includes(getGarment(outfit.topId).model)) return 'colored-shirts';
  if (outfit.topId === blueIvoryCheckId) return 'shacket-shirt';
  return outfit.outerId ? 'layered' : getGarment(outfit.topId).model === 'mandarin-shirt' ? 'mandarin' : getGarment(outfit.topId).model === 'stitched-top' ? 'stitched-top' : getGarment(outfit.topId).model === 'jacket' ? 'jacket' : getGarment(outfit.topId).model === 'sweatshirt' ? 'sweatshirt' : getGarment(outfit.topId).model === 'hoodie' ? 'hoodie'
    : getGarment(outfit.topId).model === 'short-sleeve' ? 'short' : outfit.layered || outfit.shortSleeveColor ? 'layered' : 'long';
}

export function outfitUsesReference(outfit: Outfit): boolean {
  return !wardrobe.some(g => g.id === outfit.topId && (g.category === 'top' || standaloneCosplayFor(g.id)
    || g.id === blueIvoryCheckId || g.id === oliveCheckGarment()?.id))
    || (outfitMode(outfit) === 'layered' && !outfitOuter(outfit));
}

export function outfitOuter(outfit: Outfit): Garment | undefined {
  if (cosplayLookFor(outfit.outerId)) return getGarment(outfit.outerId!);
  if (outfit.outerId !== undefined) return shacketOuters().find(outer => outer.id === outfit.outerId);
  if (outfitMode(outfit) !== 'layered') return undefined;
  const color = outfit.shortSleeveColor ?? 'charcoal';
  const graphic = wardrobe.find(g => graphicTeeIds.has(g.id) && `owned-${g.id}` === color);
  if (graphic) return graphic;
  const onboarded = onboardedEntries.find(entry => `owned-${entry.garment.id}` === color && entry.garment.model === 'short-sleeve');
  if (onboarded) return onboarded.garment;
  return color === 'charcoal' ? getGarment('charcoal-half-sleeve')
    : color === 'light-olive' ? getGarment('olive-half-sleeve')
    : color === 'cloud-white' ? getGarment('white-half-sleeve')
    : color === 'warm-sand' ? getGarment('sand-half-sleeve')
    : color === 'navy-blue' ? getGarment('navy-half-sleeve') : undefined;
}

export function outfitGarmentIds(outfit: Outfit): string[] {
  if (isBusinessCasualBracesOutfit(outfit)) return [...businessCasualBraces.garmentIds];
  if (isGraphicTeeSelection(outfit)) return graphicTeeGarmentIds(outfit);
  const accessory = traditionalAccessory(outfit);
  return [outfit.topId, ...(outfitMode(outfit) === 'layered'
    ? [outfitOuter(outfit)?.id ?? shortSleeveReference.id] : accessory ? [accessory] : []), outfit.bottomId];
}

export function outfitTuck(outfit: Outfit): 'tucked' | 'untucked' | null {
  if (outfitHasSweatpants(outfit)) return outfit.tuck === 'tucked' ? 'tucked' : 'untucked';
  if (isGraphicTeeSelection(outfit)) return graphicTeeIds.has(outfit.topId) ? 'untucked' : 'tucked';
  const standalone = standaloneCosplayFor(outfit.topId);
  if (standalone) return outfit.tuck === 'tucked' && standaloneStoredHems(standalone).includes('tucked') ? 'tucked' : 'untucked';
  if (['polo', 'colored-shirts'].includes(outfitMode(outfit))) return outfit.tuck ?? 'tucked';
  if (outfit.topId === blueIvoryCheckId) return 'untucked';
  if (isCosplayOutfit(outfit)) return outfit.tuck === 'tucked' && cosplayLookFor(outfit.outerId)
    && cosplayHems(cosplayLookFor(outfit.outerId)!).includes('tucked') ? 'tucked' : 'untucked';
  if (outfitUsesReference(outfit) || outfitMode(outfit) === 'layered') return null;
  if (['hoodie', 'sweatshirt', 'mandarin', 'traditional'].includes(outfitMode(outfit))) return 'untucked';
  return outfitMode(outfit) === 'short'
    ? outfit.tuck === 'tucked' ? 'tucked' : 'untucked'
    : outfit.tuck === 'untucked' ? 'untucked' : 'tucked';
}

export function outfitKey(outfit: Outfit): string {
  if (outfitHasSweatpants(outfit)) return `${outfit.topId}--${outfit.bottomId}${outfit.tuck === 'tucked' ? '--tucked' : ''}`;
  if (isGraphicTeeSelection(outfit)) return graphicTeeKey(outfit);
  if (['polo', 'colored-shirts'].includes(outfitMode(outfit))) return `${outfit.topId}--${outfit.bottomId}${outfit.tuck === 'untucked' ? '--untucked' : ''}`;
  const base = `${outfit.topId}--${outfit.bottomId}`;
  if (outfit.topId === blueIvoryCheckId) return base;
  if (outfit.outerId !== undefined) return `${base}--outer-${outfit.outerId}${cosplayLookFor(outfit.outerId) && outfit.tuck === 'tucked' ? '--tucked' : ''}`;
  if (standaloneCosplayFor(outfit.topId)) return `${base}${outfitTuck(outfit) === 'tucked' ? '--tucked' : ''}`;
  if (isLegacyAquaPair(outfit)) return traditionalAccessory(outfit) ? base : `${base}--without-dupatta`;
  const accessory = traditionalAccessory(outfit);
  if (accessory) return `${base}--accessory-${accessory}`;
  if (['hoodie', 'sweatshirt', 'mandarin', 'traditional'].includes(outfitMode(outfit))) return base;
  if (outfitMode(outfit) === 'short' && !outfitUsesReference(outfit)) return `${base}${outfit.tuck === 'tucked' ? '--tucked' : ''}`;
  return outfitMode(outfit) === 'long' ? `${base}${outfit.tuck === 'untucked' ? '--untucked' : ''}` : `${base}--${outfit.shortSleeveColor ?? (outfit.layered !== undefined ? 'reference' : 'charcoal')}`;
}

export function outfitLabel(outfit: Outfit): string {
  if (isBusinessCasualBracesOutfit(outfit)) return `${businessCasualBraces.garmentIds.map(id => getGarment(id).name).join(' + ')} / Tucked`;
  if (isGraphicTeeSelection(outfit)) return `${graphicTeeGarmentIds(outfit).map(id => getGarment(id).name).join(' + ')} + ${graphicTeeIds.has(outfit.topId) ? 'Graphic tee untucked' : 'Crew inner tucked / graphic tee outer untucked'}`;
  const color = shortSleeveColors.find(c => c.id === (outfit.shortSleeveColor ?? 'charcoal'))!;
  const short = outfitOuter(outfit)?.name
    ?? (outfit.shortSleeveColor ? `${color.name} short sleeve (historical unconfirmed colour study)`
    : 'Short sleeve (historical unowned styling reference)');
  const accessory = traditionalAccessory(outfit);
  return [outfit.topId === shortSleeveReference.id ? short : getGarment(outfit.topId).name,
    ...(outfitMode(outfit) === 'layered' ? [short] : accessory ? [getGarment(accessory).name] : []), getGarment(outfit.bottomId).name,
    ...(standaloneCosplayFor(outfit.topId) ? [standaloneCosplayFor(outfit.topId)!.label, outfitTuck(outfit)!]
      : isCosplayOutfit(outfit) ? [`Full-sleeve inner / half-sleeve outer, ${outfitTuck(outfit)}`]
      : outfit.outerId ? ['Inner tucked / outer open, untucked']
      : outfit.topId === oliveCheckStyle.garment.id ? [`Closed shirt / ${outfitTuck(outfit)}`]
      : outfitTuck(outfit) === 'untucked' ? ['Untucked'] : outfit.tuck === 'tucked' || outfitMode(outfit) === 'polo' ? ['Tucked'] : [])].join(' + ');
}

export function outfitImage(outfit: Outfit): string {
  if (isBusinessCasualBracesOutfit(outfit)) return businessCasualBraces.photo.name;
  if (outfit.outerId !== undefined) return `combinations/editorial/${outfitKey(outfit)}`;
  if (isLegacyAquaPair(outfit) ? !traditionalAccessory(outfit) : traditionalAccessory(outfit)) {
    return `combinations/editorial/${outfitKey(outfit)}--untucked`;
  }
  if (!outfitUsesReference(outfit)) {
    const identity = outfitMode(outfit) === 'layered'
      ? `${outfit.topId}--${outfit.bottomId}--${outfit.shortSleeveColor ?? 'charcoal'}`
      : `${outfit.topId}--${outfit.bottomId}--${outfitTuck(outfit)}`;
    return `combinations/editorial/${identity}`;
  }
  if (outfitMode(outfit) === 'long') return `combinations/${outfit.tuck === 'untucked' ? 'untucked' : 'long'}/${outfit.topId}--${outfit.bottomId}`;
  if (outfitMode(outfit) === 'short') return `combinations/short/${outfit.shortSleeveColor ?? 'charcoal'}--${outfit.bottomId}`;
  return `combinations/layered/${outfit.topId}--${outfit.bottomId}--${outfit.shortSleeveColor ?? 'charcoal'}`;
}

export function outfitCoverImage(outfit: Outfit): string {
  const image = outfitImage(outfit);
  return coverTitles[image] ? image.replace('combinations/editorial/', 'combinations/covers/') : image;
}

export function reviewedTrouser(bottomId: string): 'black' | 'denim' | undefined {
  return bottomId === 'black-cargos' ? 'black' : bottomId === 'blue-jeans' ? 'denim' : undefined;
}

export function hasOutfitArtwork(outfit: Outfit): boolean {
  if (outfitUsesInventoryOnlyPiece(outfit) || outfitHasSweatpants(outfit) && !validOutfit(outfit)) return false;
  return outfitUsesReference(outfit) ? reviewedTrouser(outfit.bottomId) !== undefined : Boolean(coverTitles[outfitImage(outfit)]);
}

export function outfitEditorialTitle(outfit: Outfit): string {
  return coverTitles[outfitImage(outfit)] ?? describeOutfit(outfit).title;
}

export function outfitCombinations(includeRetired = false): Outfit[] {
  return [...wardrobe.filter(g => g.category === 'bottom' && !isSweatpant(g) && !['cargo-jogger', 'pleated-jogger', 'carpenter-jeans', 'traditional-bottom', 'tailored-trousers'].includes(g.model)).flatMap<Outfit>(bottom => [
    ...[...wardrobe, ...historicalGarments].filter(g => g.model === 'long-sleeve').flatMap(top => [
      { topId: top.id, bottomId: bottom.id },
      { topId: top.id, bottomId: bottom.id, layered: true as const },
      ...shortSleeveColors.filter(color => color.id !== 'light-olive' && color.id !== 'cloud-white' && color.id !== 'warm-sand' && color.id !== 'navy-blue'
        && !color.id.startsWith('owned-')
        && ((!isSmoothHenley(top.id) && !onboardedEntries.some(entry => entry.garment.id === top.id)) || color.id === 'charcoal')).map(color => ({ topId: top.id, bottomId: bottom.id, shortSleeveColor: color.id })),
    ]),
    ...wardrobe.filter(g => g.model === 'long-sleeve').map(top => ({
      topId: top.id, bottomId: bottom.id, tuck: 'untucked' as const,
    })),
    ...wardrobe.filter(g => g.model === 'short-sleeve' && !cosplayGarmentIds.has(g.id)).flatMap(top => [
      { topId: top.id, bottomId: bottom.id },
      { topId: top.id, bottomId: bottom.id, tuck: 'tucked' as const },
    ]),
    ...shortSleeveColors.filter(color => color.id !== 'light-olive' && color.id !== 'cloud-white' && color.id !== 'warm-sand' && color.id !== 'navy-blue' && !color.id.startsWith('owned-')).map(color => ({ topId: shortSleeveReference.id, bottomId: bottom.id, shortSleeveColor: color.id })),
    ...wardrobe.filter(g => g.model === 'long-sleeve').map(top => ({
      topId: top.id, bottomId: bottom.id, layered: true as const, shortSleeveColor: 'warm-sand' as const,
    })),
    ...wardrobe.filter(g => g.model === 'long-sleeve').map(top => ({
      topId: top.id, bottomId: bottom.id, layered: true as const, shortSleeveColor: 'navy-blue' as const,
    })),
    ...onboardedEntries.filter(entry => entry.garment.model === 'short-sleeve' && !cosplayGarmentIds.has(entry.garment.id)).flatMap(({ garment }) =>
      wardrobe.filter(g => g.model === 'long-sleeve').map(top => ({
        topId: top.id, bottomId: bottom.id, layered: true as const, shortSleeveColor: `owned-${garment.id}` as const,
      }))),
    { topId: shortSleeveReference.id, bottomId: bottom.id, layered: false },
    { topId: 'white-tee', bottomId: bottom.id, layered: true, shortSleeveColor: 'light-olive' },
    ...(bottom.model === 'jeans' || bottom.id === cargoDenim.id ? [{ topId: 'lilac-tee', bottomId: bottom.id, layered: true as const, shortSleeveColor: 'cloud-white' as const }] : []),
  ]), ...wardrobe.filter(top => includeRetired && top.id === blueIvoryCheckId).flatMap(top =>
    wardrobe.filter(bottom => blueIvoryBottom(bottom) && bottom.id !== deepBlackJeansId).map(bottom => ({ topId: top.id, bottomId: bottom.id }))),
  ...graphicTeeCombinations(), ...carpenterCombinations(), ...pleatedJoggerCombinations(), ...shacketCombinations(), ...oliveCheckClosedCombinations(includeRetired), ...hoodieCombinations(), ...sweatshirtCombinations(), ...mandarinCombinations(), ...coloredShirtCombinations(), ...[businessCasualBraces.outfit].filter(validOutfit), ...cosplayCombinations(includeRetired), ...poloCombinations(), ...traditionalCombinations(), ...sweatpantCombinations()].filter(look =>
    look.bottomId !== cargoDenim.id && look.bottomId !== deepBlackJeansId
      && look.bottomId !== brownStraightJeansId && look.topId !== konohaLeafId || validOutfit(look));
}

export function carpenterInners(): Garment[] {
  return selectOwnedGarments(carpenterContract.innerIds, top =>
    top.model === 'long-sleeve' && top.neckline !== 'henley' && top.id !== konohaLeafId);
}

export function carpenterOuters(): Garment[] {
  return selectOwnedGarments([...carpenterContract.outerIds, ...solidOversizedTees.map(tee => tee.id)],
    top => top.model === 'short-sleeve' && !cosplayGarmentIds.has(top.id));
}

export function carpenterCombinations(): Outfit[] {
  const outers = carpenterOuters(), inners = carpenterInners();
  return wardrobe.filter(bottom => bottom.model === 'carpenter-jeans' && carpenterJeansIds.has(bottom.id)).flatMap(({ id: bottomId }) => [
    ...outers.flatMap<Outfit>(top => [
      { topId: top.id, bottomId }, { topId: top.id, bottomId, tuck: 'tucked' },
    ]),
    ...inners.flatMap<Outfit>(top => [
      { topId: top.id, bottomId, layered: true },
      ...outers.map(outer => ({ topId: top.id, bottomId, layered: true as const,
        shortSleeveColor: (carpenterOuterColours[outer.id] ?? `owned-${outer.id}`) as ShortSleeveColor })),
    ]),
  ]);
}

export function pleatedJoggerCombinations(): Outfit[] {
  const tops = wardrobe.filter(g => ['long-sleeve', 'short-sleeve'].includes(g.model) && !cosplayGarmentIds.has(g.id));
  return [...pleatedJoggerIds].flatMap(bottomId => [
    ...tops.flatMap<Outfit>(top => [{ topId: top.id, bottomId }, {
      topId: top.id, bottomId, tuck: top.model === 'short-sleeve' ? 'tucked' : 'untucked',
    }]),
    ...tops.filter(top => top.model === 'long-sleeve').flatMap(top =>
      shortSleeveColors.map(color => ({ topId: top.id, bottomId, layered: true as const, shortSleeveColor: color.id }))),
  ]).filter(validOutfit);
}
export function recommendations(mood: Mood = 'all', locked?: { category: Category; id: string }): Recommendation[] {
  return ownedCombinationCandidates().filter(hasOutfitArtwork).filter(validOutfit).map(describeOutfit).filter((look) => look.status === 'recommended' && (mood === 'all' || look.mood === mood)
    && (!locked || (locked.category === 'outerwear' ? look.outerId === locked.id || look.topId === locked.id
      : (locked.category === 'top' ? look.topId : look.bottomId) === locked.id)))
    .sort((a, b) => b.score - a.score || a.topId.localeCompare(b.topId));
}

function ownedCombinationCandidates(): Outfit[] {
  const bottoms = wardrobe.filter(g => g.category === 'bottom' && !isSweatpant(g));
  return wardrobe.filter(g => g.category === 'top' || standaloneCosplayFor(g.id)).flatMap(top =>
    bottoms.map(bottom => ({ topId: top.id, bottomId: bottom.id })));
}

export function ownedCombinations(): Outfit[] {
  return [...ownedCombinationCandidates().filter(validOutfit), ...sweatpantCombinations().filter(outfit => outfit.tuck === undefined)];
}

export function randomRecommendation(previous?: Outfit, random = Math.random): Recommendation {
  const bases = recommendations();
  const choices = bases.flatMap(look => [look, { topId: look.topId, bottomId: look.bottomId, layered: true }])
    .filter(validOutfit).map(describeOutfit)
    .filter(look => !previous || outfitKey(look) !== outfitKey(previous));
  return choices[Math.floor(random() * choices.length)];
}

export function describeOutfit(outfit: Outfit): Recommendation {
  if (!validOutfit(outfit)) throw new Error('Outfit must contain known top selections and one known bottom.');
  const key = outfitKey(outfit);
  const composition = onboardedEntries.find(entry => entry.compositions[key])?.compositions[key];
  if (composition) {
    if (outfit.topId === oliveMandarinColour.garmentId && ![deepBlackJeansId, 'deep-black-carpenter-jeans'].includes(outfit.bottomId)) {
      const corrected = oliveMandarinReviews[outfit.bottomId];
      if (!corrected) throw new Error('The corrected olive shirt needs its exact current colour review.');
      return { ...outfit, ...composition.recommendation,
        title: `Olive green / ${getGarment(outfit.bottomId).name}`,
        reason: corrected.note, principle: 'A visible muted olive-green upper field with the selected owned trousers',
        focalPoint: 'The dark olive-green shirt and full line of light buttons' };
    }
    return { ...outfit, ...composition.recommendation };
  }
  if (outfitHasSweatpants(outfit)) {
    return {
      ...outfit, title: `${getGarment(outfit.topId).name} / ${getGarment(outfit.bottomId).name}`,
      mood: 'everyday', score: 0, status: 'held',
      principle: 'Standalone tee with the selected owned sweatpants',
      focalPoint: 'The exact selected pieces',
      reason: `Two owned pieces, tee ${outfitTuck(outfit)}. Independent fashion assessment pending; a garment board does not show worn drape or fit.`,
    };
  }
  const matchingEntries = onboardedEntries.filter(({ garment: { id } }) =>
    id === outfit.bottomId || id === outfit.outerId || id === outfit.topId || `owned-${id}` === outfit.shortSleeveColor);
  for (const entry of matchingEntries) {
    const pending = entry.pendingRecommendations?.[key];
    if (pending?.status === 'held' && pending.score === 0) return { ...outfit, ...pending };
  }
  const plainTee = solidOversizedTeeIn(outfit);
  if (plainTee?.finish === 'acid-wash') {
    return { ...outfit, ...solidOversizedRecommendation(plainTee, outfit, getGarment(outfit.topId), outfitOuter(outfit),
      getGarment(outfit.bottomId), outfitTuck(outfit)) };
  }
  if (outfit.bottomId === brownStraightJeansId) {
    const top = getGarment(outfit.topId), bottom = getGarment(outfit.bottomId);
    const outer = outfitOuter(outfit), hem = outfitTuck(outfit);
    const name = (garment: Garment) => wardrobe.some(item => item.id !== garment.id && item.name === garment.name)
      ? `${garment.name} (${garment.texture === 'waffle' ? 'waffle' : 'smooth'})` : garment.name;
    const styling = outer
      ? `${name(top)} tucked beneath ${name(outer)}${outfit.outerId ? ', worn open' : ', worn untucked'}`
      : `${name(top)}, ${hem}`;
    return {
      ...outfit, title: `${styling} / ${bottom.name}`, mood: 'everyday', score: 0, status: 'held',
      principle: 'Exact owned pieces with the existing straight-denim styling',
      focalPoint: 'Your selected pieces',
      reason: `${styling} with ${bottom.name}. The photographic preview is approximate and reuses an existing base. Fashion assessments and personal ratings are separate from the preview.`,
    };
  }
  if (outfit.outerId === oliveRibbedShacket.id) {
    return { ...outfit, ...oliveRibbedShacketRecommendation(getGarment(outfit.topId), getGarment(outfit.bottomId)) };
  }
  if (traditionalRecipeFor(outfit.topId, outfit.bottomId)) {
    const accessory = traditionalAccessory(outfit);
    return { ...outfit, ...traditionalRecommendation(getGarment(outfit.topId), getGarment(outfit.bottomId), accessory ? getGarment(accessory) : undefined) };
  }
  if (poloProductFor(outfit.topId)) {
    return { ...outfit, ...poloRecommendation(getGarment(outfit.topId), getGarment(outfit.bottomId), outfit.tuck ?? 'tucked') };
  }
  if (plainTee) {
    return { ...outfit, ...solidOversizedRecommendation(plainTee, outfit, getGarment(outfit.topId), outfitOuter(outfit),
      getGarment(outfit.bottomId), outfitTuck(outfit)) };
  }
  if (matchingEntries.length) throw new Error('The onboarded garment is missing its exact composition assessment.');
  if (outfit.outerId !== undefined) throw new Error('The shacket requires its exact authored composition recommendation.');
  if (outfitMode(outfit) === 'hoodie') throw new Error('The hoodie requires its exact authored composition recommendation.');
  if (outfitMode(outfit) === 'mandarin') throw new Error('The mandarin shirt requires its exact authored composition recommendation.');
  if (isSmoothHenley(outfit.topId)) {
    const outer = outfitOuter(outfit);
    const top = getGarment(outfit.topId);
    return {
      ...outfit,
      title: outer
        ? `${outer.name} over ${top.name.toLowerCase()} / ${getGarment(outfit.bottomId).name.toLowerCase()}`
        : `${top.name} button line / ${getGarment(outfit.bottomId).name.toLowerCase()} / ${outfitTuck(outfit)}`,
      mood: 'minimal', score: 0, status: 'held',
      principle: outer ? 'A smooth sleeve frame around the selected outer' : 'A smooth colour field with a short buttoned neckline',
      focalPoint: outer ? 'The torso-to-sleeve boundary' : 'The four-button Henley placket',
      reason: `Your ${top.name.toLowerCase()} ${outer ? `under ${outer.name.toLowerCase()}` : `worn ${outfitTuck(outfit)}`} with ${getGarment(outfit.bottomId).name.toLowerCase()}. The owner confirms its fabric is uniform, not waffle; the short four-button neckline is not a crew-neck V stitch. ${outer ? 'Most of the placket is concealed by the outer; visible sleeves carry the inner colour.' : 'The neckline provides restrained detail.'} Each supported composition has an independently authored assessment and a reused photographic preview, not a dedicated editorial. Existing Henley bases retain their brown-waffle construction and do not reproduce this smooth fabric exactly. It remains outside the curated automatic edit; saved personal ratings separately guide private tools. The existing preference for light tops over blue denim remains unchanged. Size, fibre, dimensions and actual fit are unknown.`,
    };
  }
  if (outfit.topId === 'navy-half-sleeve' || outfit.shortSleeveColor === 'navy-blue') {
    const layered = outfitMode(outfit) === 'layered';
    return {
      ...outfit,
      title: layered
        ? `Dusky blue over ${getGarment(outfit.topId).name.toLowerCase()} / ${getGarment(outfit.bottomId).name.toLowerCase()}`
        : `Dusky blue / ${getGarment(outfit.bottomId).name.toLowerCase()} / ${outfitTuck(outfit)}`,
      mood: 'everyday', score: 0, status: 'held',
      principle: 'A smooth dusky blue focal field with independently assessed partners',
      focalPoint: layered ? 'The muted blue torso and visible inner sleeves' : 'The plain dusky blue oversized silhouette',
      reason: `Your smooth dusky blue oversized half sleeve ${layered ? `over ${getGarment(outfit.topId).name.toLowerCase()}` : `worn ${outfitTuck(outfit)}`} with ${getGarment(outfit.bottomId).name.toLowerCase()}. Its fabric is uniform, not waffle, with an ordinary round crew collar and no crossed-V detail. The owner corrected its colour to dusky blue; the swatch and recoloured preview are muted approximations, not bright royal blue or calibrated dye measurements. This exact composition has its own metadata-led assessment and a reused photographic preview, not a dedicated editorial. It remains outside the curated automatic edit; saved personal ratings separately guide private tools. The owner prefers light tops over blue denim, but this supported pairing remains available. Fabric weight, dimensions and actual fit are unknown.`,
    };
  }
  if (outfit.topId === 'sand-half-sleeve' || outfit.shortSleeveColor === 'warm-sand') {
    const layered = outfitMode(outfit) === 'layered';
    return {
      ...outfit,
      title: layered
        ? `Warm sand over ${getGarment(outfit.topId).name.toLowerCase()} / ${getGarment(outfit.bottomId).name.toLowerCase()}`
        : `Warm sand / ${getGarment(outfit.bottomId).name.toLowerCase()} / ${outfitTuck(outfit)}`,
      mood: 'everyday', score: 0, status: 'held',
      principle: 'A warm waffle focal field with independently assessed partners',
      focalPoint: 'The peach-beige waffle and crew-collar stitching',
      reason: `Your warm sand oversized waffle half sleeve ${layered ? `over ${getGarment(outfit.topId).name.toLowerCase()}` : `worn ${outfitTuck(outfit)}`} with ${getGarment(outfit.bottomId).name.toLowerCase()}. The stitched V sits below a round crew collar, not a V-neck opening. This exact composition has a metadata-led fashion assessment and a photographic colour-template route; its dedicated editorial has not been created. It stays outside the curated automatic edit without borrowing another garment's art, recommendation rank or personal rating. Colour, garment length, material and actual fit remain unverified.`,
    };
  }
  const trouser = reviewedTrouser(outfit.bottomId);
  if (!trouser) return {
    ...outfit, title: `${getGarment(outfit.topId).name} / ${getGarment(outfit.bottomId).name}`,
    mood: 'everyday', score: 0, status: 'held',
    principle: 'Authored assessment, editorial image still pending', focalPoint: 'Your selected pieces',
    reason: 'These trousers are in Collection and the exact supported composition has its own metadata-led fashion assessment. Its editorial image is not created and it is not included in automatic recommendations. A score does not supply missing artwork or establish actual fit.',
  };
  if (outfitMode(outfit) === 'short' && !outfitUsesReference(outfit)) return {
    ...outfit, title: outfit.topId === 'white-half-sleeve'
      ? outfit.bottomId === 'blue-jeans' ? 'White, wide awake' : 'White, with intent'
      : 'Oversized half sleeve', mood: 'everyday', score: 0, status: 'held',
    principle: 'Textured colour, relaxed proportions', focalPoint: 'The fine grid and crossed collar stitching',
    reason: `Your ${getGarment(outfit.topId).name.toLowerCase()}, worn ${outfitTuck(outfit)}, with ${getGarment(outfit.bottomId).name.toLowerCase()}. The crew neck has small crossed V stitching, not a V-neck opening. Size and actual drape remain unknown. This catalogue look does not change the curated colour-reviewed edit.`,
  };
  if (outfitMode(outfit) === 'short') return {
    ...outfit, title: 'Short sleeves on hold', mood: 'everyday', score: 0, status: 'unconfirmed',
    principle: 'Colour assessment pending', focalPoint: 'Cannot assess an unsupplied colour',
    reason: 'One illustrative short-sleeve tee with bare forearms, plus your selected trousers. This historical reference identity does not establish ownership and is not the separately confirmed charcoal half sleeve.',
  };
  const top = getGarment(outfit.topId), bottom = getGarment(outfit.bottomId);
  if (historicalGarments.some(g => g.id === top.id)) return {
    ...outfit, title: 'Withdrawn garment reference', mood: 'everyday', score: 0, status: 'unconfirmed',
    principle: 'Ownership withdrawn', focalPoint: 'Historical illustration, not an owned outfit',
    reason: 'The previously inferred olive piece was withdrawn from inventory and recommendations; its identity remains only so existing private records still open. Separately confirmed garments have their own identities and do not inherit these historical keys.',
  };
  const result = pairings[top.family]?.[trouser];
  if (!result) throw new Error('Outfit must contain one known top and one known bottom.');
  if (outfit.shortSleeveColor === 'cloud-white') return {
    ...outfit, title: 'Lilac in daylight', mood: 'everyday', score: 0, status: 'held',
    principle: 'A light waffle outer, lilac sleeves and washed denim', focalPoint: 'The white texture and pale lilac sleeve contrast',
    reason: 'Your white oversized waffle half sleeve over the lilac long sleeve with washed blue jeans. This is the gallery alternative requested instead of a dark top over denim. The small crossed stitching belongs below the crew neck. Existing charcoal and olive looks remain available; their private ratings are unchanged. Actual fabric bulk, colour and fit remain approximate.',
  };
  if (outfit.shortSleeveColor === 'light-olive') return {
    ...outfit, title: 'Olive over white', mood: 'everyday', score: 0, status: 'held',
    principle: 'Muted khaki olive, light sleeves, grounded trousers', focalPoint: 'The olive outer with crossed V stitching',
    reason: `Your muted brown-khaki olive half sleeve over the cloud-white long sleeve with ${bottom.name.toLowerCase()}. Small crossed V stitching sits below the crew neck. These are three owned pieces; actual fabric and fit remain approximate. Historical darker olive and green full-sleeve references are unchanged.`,
  };
  if (outfitOuter(outfit)) return {
    ...outfit, title: 'The layered edit.', mood: 'everyday', score: 0, status: 'held',
    principle: 'A dark textured outer over long sleeves', focalPoint: 'The contrast at the sleeves and collar',
    reason: `Your charcoal oversized half sleeve over ${top.name.toLowerCase()} with ${bottom.name.toLowerCase()}. These are three owned pieces, matched by the same composition in Collection and Styles. Layering is a manual styling choice; actual fabric, size and fit remain unknown.`,
  };
  return outfitMode(outfit) === 'long' ? { ...outfit, ...result } : {
    ...result, ...outfit, title: 'Full sleeves, half sleeves', score: 0, status: 'unconfirmed',
    principle: 'Full palette not confirmed', focalPoint: 'Cannot assess the outer colour',
    reason: `Two explicitly selected tops: ${outfitLabel(outfit)}. Skater fashion is your primary style direction. The half sleeve is an illustrative reference; garment details and colours are still needed to establish this historical outer selection, independently of the newly owned standalone charcoal half sleeve.`,
  };
}

export function garmentSvg(item: Garment): string {
  const top = `<path d="M69 32 91 23Q100 36 109 23L131 32 151 93 131 100 117 62 119 146 81 146 83 62 69 100 49 93Z" fill="${item.color}" stroke="currentColor" stroke-opacity=".18" stroke-width="1.5"/><path d="M91 24Q100 43 109 24M81 138h38M55 86l16 6m58 0 16-6M86 46l-2 76m30-76 2 76" fill="none" stroke="currentColor" stroke-opacity=".13" stroke-width="2"/>`;
  const bottom = `<path d="M73 25h54l2 41 13 83-31 4-11-82-11 82-31-4 13-83Z" fill="${item.color}" stroke="currentColor" stroke-opacity=".2" stroke-width="1.5"/><path d="M74 34h52M100 34v35M80 37q2 15-9 19m49-19q-2 15 9 19M69 144l20 2m22 0 25-2" fill="none" stroke="currentColor" stroke-opacity=".23" stroke-width="2"/>${item.model === 'cargo' ? '<path d="M65 77h23v26H65m47-26h23v26h-23M65 83h23m24 0h23" fill="none" stroke="#8b9090" stroke-opacity=".6"/>' : '<path d="m76 61-9 74m57-74 9 74" stroke="#d6e0e8" stroke-opacity=".35" fill="none"/>'}`;
  return `<svg viewBox="0 0 200 176" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><ellipse cx="100" cy="158" rx="43" ry="5" fill="currentColor" opacity=".05"/>${item.category === 'top' ? top : bottom}</svg>`;
}
