import type { Garment } from './wardrobe';

type AccessoryPlacement = 'finger' | 'wrist' | 'neck';
type BodyAccessory = Garment & {
  category: 'accessories';
  model: 'ring' | 'watch' | 'necklace';
  placement: AccessoryPlacement;
};

export const bodyAccessories: readonly BodyAccessory[] = [
  { id: 'silver-watch-ring', name: 'Silver Watch Ring', category: 'accessories', model: 'ring', placement: 'finger',
    color: '#b8bbc0', family: 'grey', size: null, detail: 'Silver-tone finger ring with a watch face' },
  { id: 'casio-enticer-silver', name: 'CASIO Enticer Silver', category: 'accessories', model: 'watch', placement: 'wrist',
    color: '#b7bac0', family: 'grey', size: null, detail: 'Silver-tone link bracelet and white dial' },
  { id: 'timex-analog-leather-brown-dial', name: 'TIMEX Analog Leather Brown Dial', category: 'accessories', model: 'watch', placement: 'wrist',
    color: '#694b39', family: 'brown', size: null, detail: 'Analog watch with a dark brown dial and brown strap' },
  { id: 'timex-rose-gold-leather-strap', name: 'TIMEX Rose Gold Leather Strap', category: 'accessories', model: 'watch', placement: 'wrist',
    color: '#b6816e', family: 'pink', size: null, detail: 'Black dial, rose-gold-tone case and brown strap' },
  { id: 'carlington-black-pattern-dial', name: 'CARLINGTON BLACK Pattern Dial', category: 'accessories', model: 'watch', placement: 'wrist',
    color: '#28282d', family: 'black', size: null, detail: 'Black dial with a wave pattern' },
  { id: 'timex-green-roman-numerals', name: 'TIMEX Green Roman Numerals', category: 'accessories', model: 'watch', placement: 'wrist',
    color: '#355445', family: 'green', size: null, detail: 'Green strap with a light dial and dark Roman numerals' },
  { id: 'novelty-watch-manga-style', name: 'Novelty Watch - Manga Style', category: 'accessories', model: 'watch', placement: 'wrist',
    color: '#d3d5d8', family: 'grey', size: null, detail: 'Outlined silver-and-white manga-style wristwatch' },
  { id: 'carlington-aqua-steel', name: 'CARLINGTON Aqua Steel', category: 'accessories', model: 'watch', placement: 'wrist',
    color: '#64a6aa', family: 'blue', size: null, detail: 'Aqua dial and steel bracelet' },
  { id: 'titan-karishma-quartz-green-dial', name: 'TITAN Karishma Quartz Green Dial', category: 'accessories', model: 'watch', placement: 'wrist',
    color: '#3a5849', family: 'green', size: null, detail: 'Quartz wristwatch with a dark green dial and black strap' },
  { id: 'benyar-business-casual', name: 'BENYAR Business Casual', category: 'accessories', model: 'watch', placement: 'wrist',
    color: '#36455a', family: 'blue', size: null, detail: 'Black links and a blue patterned dial' },
  { id: 'sonata-digital-plastic-strap', name: 'SONATA Digital Plastic Strap', category: 'accessories', model: 'watch', placement: 'wrist',
    color: '#ae3236', family: 'red', size: null, detail: 'Red strap and black rectangular digital display' },
  { id: 'amazfit-gtr-2e', name: 'AmazFit GTR 2e', category: 'accessories', model: 'watch', placement: 'wrist',
    color: '#a4c4ae', family: 'green', size: null, detail: 'Mint-coloured strap and round black smartwatch face' },
];

const byId = new Map(bodyAccessories.map(item => [item.id, item]));
export const bodyAccessoryFor = (id: string) => byId.get(id);
export const accessoryProductName = (id: string) => `accessories/products/${id}-sticker-v1`;

const placementLabel: Record<AccessoryPlacement, { label: string; anatomy: string }> = {
  finger: { label: 'Finger close-up', anatomy: 'a finger' },
  wrist: { label: 'Wrist close-up', anatomy: 'a wrist' },
  neck: { label: 'Neck close-up', anatomy: 'the neck' },
};

export function accessoryWornPreview(item: Pick<BodyAccessory, 'id' | 'name' | 'placement'>) {
  const { label, anatomy } = placementLabel[item.placement];
  return { name: `accessories/worn/${item.id}-worn-v1`, label, alt: `${item.name} worn on ${anatomy}` };
}
