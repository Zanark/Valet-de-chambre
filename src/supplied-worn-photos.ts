import { businessCasualBraces } from './business-casual-braces-data';
import { silverGrayDupattaId, silverGreyLinenTrousersId } from './traditional-wear-data';

type SuppliedWornReference = {
  id: string;
  garmentIds: readonly string[];
  hem: 'tucked' | 'untucked' | null;
  photo: {
    name: string;
    path: string;
    sha256: string;
    width: number;
    height: number;
    alt: string;
  };
  limits: string;
};

const plainMehendiBeigePhoto = {
  name: 'styling/mehendi-kurta-beige-pleated-joggers-v1',
  path: 'editorial/styling/mehendi-kurta-beige-pleated-joggers-v1.png',
  sha256: 'abd4b359c5712c15a694006a3db5bce2711dc9d7e283f28ae2f3d94ee1585fc5',
  width: 864, height: 1152,
  alt: 'Supplied styling photo: an untucked mehendi-olive kurta and pale trousers among yellow and orange garlands.',
};

const mehendiDupattaPalePhoto = {
  name: 'styling/mehendi-kurta-silver-dupatta-pale-bottom-owner-5fb16e0b8807',
  path: 'editorial/styling/mehendi-kurta-silver-dupatta-pale-bottom-owner-5fb16e0b8807.png',
  sha256: '5fb16e0b880708cefbb07179cabdf1fffcff8250ade3410fd3f98983d9153e9c',
  width: 672, height: 756,
  alt: 'Supplied styling photo: an untucked mehendi-olive kurta, a silver-gray dupatta over one shoulder, and pale trousers by a courtyard railing.',
};

const suppliedWornReferences: readonly SuppliedWornReference[] = [
  { id: businessCasualBraces.id, garmentIds: businessCasualBraces.garmentIds,
    hem: 'tucked', photo: businessCasualBraces.photo, limits: businessCasualBraces.limits },
  {
    id: 'full-size-sherwani-set',
    garmentIds: ['full-size-sherwani', 'burgundy-sherwani-trousers'],
    hem: 'untucked',
    photo: {
      name: 'styling/full-size-sherwani-worn-v1',
      path: 'editorial/styling/full-size-sherwani-worn-v1.png',
      sha256: '420317ae6444aac4ce23d0352844268e3c082bd0e08b58bfd8ab9b878a3fa455',
      width: 864,
      height: 1152,
      alt: 'Supplied styling photo: the burgundy Full Size Sherwani with Matching Burgundy Trousers, shown full-length.',
    },
    limits: 'Unchanged owner-supplied styling photo for this exact pair only, not a try-on or evidence of fit. No template is substituted. The pictured brooch, watch and shoes are not owned inventory.',
  },
  {
    id: 'vest-jacket-sherwani-set',
    garmentIds: ['vest-jacket-sherwani', 'pink-sherwani-trousers'],
    hem: 'untucked',
    photo: {
      name: 'styling/vest-jacket-sherwani-pink-owner-7f8aa6ed1725',
      path: 'editorial/styling/vest-jacket-sherwani-pink-owner-7f8aa6ed1725.png',
      sha256: '7f8aa6ed1725f2ef8912e460fa2d350ed64d4a3a0ca8cd5683c0cc3bda08d23a',
      width: 864, height: 1152,
      alt: 'Supplied styling photo: a patterned pink vest over a long-sleeved pink kurta with matching pink trousers and pale gold jutti in a courtyard.',
    },
    limits: 'Unchanged owner-supplied styling photo for this exact pair only, not a try-on or evidence of fit. The pictured shoes are not inventory.',
  },
  {
    id: 'yellow-kurta-beige',
    garmentIds: ['yellow-kurta', 'beige-pleated-joggers'],
    hem: 'untucked',
    photo: {
      name: 'styling/yellow-kurta-beige-v1',
      path: 'editorial/styling/yellow-kurta-beige-v1.png',
      sha256: 'ab11b2b9102f5635c5f3b86eca19d680aa92c1c1b7cfd74f28a18a0c6c613f01',
      width: 864, height: 1152,
      alt: 'Supplied styling photo: an untucked golden-yellow kurta with pale trousers, holding a diya outdoors.',
    },
    limits: 'Unchanged owner-supplied styling photo for Yellow Kurta and Beige Pleated Joggers without the dupatta. The photographed lower looks lighter and slimmer, and the joggers’ pintucks are not clearly visible. Use the garment board for construction; this is not fit evidence. The shoes and diya are not inventory.',
  },
  {
    id: 'mehendi-kurta-beige',
    garmentIds: ['mehendi-kurta', 'beige-pleated-joggers'],
    hem: 'untucked',
    photo: plainMehendiBeigePhoto,
    limits: 'Unchanged owner-supplied styling photo for Mehendi Kurta and Beige Pleated Joggers without the dupatta. The photographed trousers look cream and tapered; the owned joggers’ sewn pintucks are not confirmed by this photo. Not a try-on or evidence of fit; shoes are not inventory.',
  },
  {
    id: 'mehendi-kurta-silver-grey-linen',
    garmentIds: ['mehendi-kurta', silverGreyLinenTrousersId],
    hem: 'untucked',
    photo: plainMehendiBeigePhoto,
    limits: 'This plain Mehendi look reuses the unchanged Beige Pleated Joggers photo. The pictured cream, tapered trousers differ from the selected Silver-Grey Linen Trousers in colour and shape. The garment board shows the selected pieces; this photo is not evidence of fit. Shoes are not inventory.',
  },
  {
    id: 'mehendi-kurta-black',
    garmentIds: ['mehendi-kurta', 'black-pleated-joggers'],
    hem: 'untucked',
    photo: {
      name: 'styling/mehendi-kurta-black-pleated-joggers-worn-v1',
      path: 'editorial/styling/mehendi-kurta-black-pleated-joggers-worn-v1.png',
      sha256: '1ae4a94427d36f5681fce73c7cbcde21ee837cf4602855145f95a6e629facede',
      width: 864, height: 1152,
      alt: 'Supplied styling photo: a seated model in an untucked mehendi-olive kurta and black trousers.',
    },
    limits: 'Unchanged owner-supplied styling photo for Mehendi Kurta and Black Pleated Joggers without the dupatta. The pose and kurta hide the waistband and upper pleats. Not a try-on or evidence of fit; shoes and props are not inventory.',
  },
  {
    id: 'mehendi-kurta-beige-dupatta',
    garmentIds: ['mehendi-kurta', silverGrayDupattaId, 'beige-pleated-joggers'],
    hem: 'untucked',
    photo: mehendiDupattaPalePhoto,
    limits: 'Unchanged left panel of the owner-supplied Mehendi and Silver-Gray Dupatta photograph. The pictured pale trousers differ from the selected Beige Pleated Joggers in colour and shape; the joggers’ pintucks are not confirmed. See the garment board for the selected pieces, not the photo for fit. Shoes and props are not inventory.',
  },
  {
    id: 'mehendi-kurta-silver-grey-linen-dupatta',
    garmentIds: ['mehendi-kurta', silverGrayDupattaId, silverGreyLinenTrousersId],
    hem: 'untucked',
    photo: mehendiDupattaPalePhoto,
    limits: 'Unchanged left panel of the owner-supplied Mehendi and Silver-Gray Dupatta photograph. The pictured pale trousers differ from the selected Silver-Grey Linen Trousers in colour and shape. See the garment board for the selected pieces, not the photo for fit. Shoes and props are not inventory.',
  },
  {
    id: 'mehendi-kurta-black-dupatta',
    garmentIds: ['mehendi-kurta', silverGrayDupattaId, 'black-pleated-joggers'],
    hem: 'untucked',
    photo: {
      name: 'styling/mehendi-kurta-silver-dupatta-black-bottom-owner-41333406f212',
      path: 'editorial/styling/mehendi-kurta-silver-dupatta-black-bottom-owner-41333406f212.png',
      sha256: '41333406f212b3543e6634cfd62ac4a4013078560d23c6d0c175e703135aa5a7',
      width: 672, height: 756,
      alt: 'Supplied styling photo: an untucked mehendi-olive kurta, a silver-gray dupatta draped on both shoulders, and black trousers in a courtyard.',
    },
    limits: 'Unchanged right panel of the owner-supplied Mehendi and Silver-Gray Dupatta photograph. The pose and kurta obscure the upper construction of the Black Pleated Joggers. This is not a try-on or evidence of fit. Shoes and props are not inventory.',
  },
  {
    id: 'aqua-mint-linen-dupatta',
    garmentIds: ['cyan-silver-dupatta-kurta', 'silver-gray-dupatta', 'cyan-silver-dupatta-trousers'],
    hem: 'untucked',
    photo: {
      name: 'styling/aqua-mint-linen-silver-dupatta-owner-d30e0eed4d60',
      path: 'editorial/styling/aqua-mint-linen-silver-dupatta-owner-d30e0eed4d60.png',
      sha256: 'd30e0eed4d603d7db1695c69d79c47170041d915da7832767eabf8abda96aa86',
      width: 864, height: 1152,
      alt: 'Supplied styling photo: an Aqua-Mint Kurta with a Silver-Gray Dupatta, pale linen trousers and white shoes by a terrace railing.',
    },
    limits: 'Unchanged owner-supplied styling photo for the three selected pieces. Not shown for bare Aqua-Mint. The photographed drape is illustrative, not a try-on or evidence of linen weave or personal fit. Shoes are not inventory.',
  },
  {
    id: 'gold-accents-set',
    garmentIds: ['gold-accents-kurta', 'gold-accents-trousers'],
    hem: 'untucked',
    photo: {
      name: 'styling/gold-accents-ivory-trousers-owner-6f6b1896588f',
      path: 'editorial/styling/gold-accents-ivory-trousers-owner-6f6b1896588f.png',
      sha256: '6f6b1896588f1ebd514b4457db85681ec11fbd86e12daa7323a7ff248b56a9ed',
      width: 864, height: 1152,
      alt: 'Supplied styling photo: an ivory kurta with gold floral motifs and matching ivory trousers, without a dupatta.',
    },
    limits: 'Unchanged owner-supplied styling photo for Gold Accents with Matching Ivory Trousers and no dupatta. The linen and dupatta choices use their own previews. Not evidence of exact fit; shoes are not inventory.',
  },
  {
    id: 'black-kurta-set',
    garmentIds: ['black-kurta', 'black-kurta-pajama'],
    hem: 'untucked',
    photo: {
      name: 'styling/black-kurta-black-pajama-owner-18f31e5ac982',
      path: 'editorial/styling/black-kurta-black-pajama-owner-18f31e5ac982.png',
      sha256: '18f31e5ac98206c617680ef746b085c86d80eae4c978b305f260a84b505cf2f9',
      width: 864, height: 1152,
      alt: 'Supplied styling photo: an untucked patterned Black Kurta and Black Pajama dancing without a dupatta.',
    },
    limits: 'Unchanged owner-supplied styling photo for Black Kurta and Black Pajama without a dupatta. Not a try-on or evidence of fit; shoes and setting are not inventory.',
  },
  {
    id: 'black-kurta-set-dupatta',
    garmentIds: ['black-kurta', 'silver-gray-dupatta', 'black-kurta-pajama'],
    hem: 'untucked',
    photo: {
      name: 'styling/black-kurta-black-pajama-silver-dupatta-owner-18f8b39c5fc3',
      path: 'editorial/styling/black-kurta-black-pajama-silver-dupatta-owner-18f8b39c5fc3.png',
      sha256: '18f8b39c5fc39126b5bec429a4eba5f3b4d80f386832ded8ae4d06ba417e8b4e',
      width: 864, height: 1152,
      alt: 'Supplied styling photo: a dancing model wears an untucked Black Kurta and Black Pajama with a flowing Silver-Gray Dupatta.',
    },
    limits: 'Unchanged owner-supplied styling photo for Black Kurta, Black Pajama and the selected Silver-Gray Dupatta only. Not a try-on or evidence of fit; shoes and setting are not inventory.',
  },
];

const byVariant = new Map(suppliedWornReferences.map(reference => [
  `${reference.garmentIds.join('--')}--${reference.hem ?? 'layered'}`, reference,
]));
if (byVariant.size !== suppliedWornReferences.length) {
  throw new Error('Duplicate outfit for a supplied worn photo.');
}
const byName = new Map<string, SuppliedWornReference['photo']>();
for (const { photo } of suppliedWornReferences) {
  const registered = byName.get(photo.name);
  if (registered && registered !== photo) throw new Error('Duplicate name for different supplied worn photos.');
  byName.set(photo.name, photo);
}

export const suppliedWornReferenceFor = (variantKey: string) => byVariant.get(variantKey);
export const suppliedWornPhotoAssets = Object.fromEntries(byName);
