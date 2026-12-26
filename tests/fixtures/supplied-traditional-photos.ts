import type { Outfit } from '../../src/wardrobe';

const dupatta = 'silver-gray-dupatta';
const aqua = 'cyan-silver-dupatta-kurta';
const linen = 'cyan-silver-dupatta-trousers';

const pairs = [
  ['full-size-sherwani', 'burgundy-sherwani-trousers', '420317ae6444aac4ce23d0352844268e3c082bd0e08b58bfd8ab9b878a3fa455'],
  ['vest-jacket-sherwani', 'pink-sherwani-trousers', '7f8aa6ed1725f2ef8912e460fa2d350ed64d4a3a0ca8cd5683c0cc3bda08d23a'],
  ['yellow-kurta', 'beige-pleated-joggers', 'ab11b2b9102f5635c5f3b86eca19d680aa92c1c1b7cfd74f28a18a0c6c613f01'],
  ['mehendi-kurta', 'beige-pleated-joggers', 'abd4b359c5712c15a694006a3db5bce2711dc9d7e283f28ae2f3d94ee1585fc5'],
  ['mehendi-kurta', 'black-pleated-joggers', '1ae4a94427d36f5681fce73c7cbcde21ee837cf4602855145f95a6e629facede'],
  ['gold-accents-kurta', 'gold-accents-trousers', '6f6b1896588f1ebd514b4457db85681ec11fbd86e12daa7323a7ff248b56a9ed'],
  ['black-kurta', 'black-kurta-pajama', '18f31e5ac98206c617680ef746b085c86d80eae4c978b305f260a84b505cf2f9'],
] as const;

export const suppliedTraditionalPhotos: readonly {
  outfit: Outfit; garmentIds: string[]; key: string; hash: string;
}[] = [
  ...pairs.map(([topId, bottomId, hash]) => ({
    outfit: { topId, bottomId }, garmentIds: [topId, bottomId], key: `${topId}--${bottomId}`, hash,
  })),
  {
    outfit: { topId: aqua, bottomId: linen, accessoryId: dupatta },
    garmentIds: [aqua, dupatta, linen],
    key: `${aqua}--${linen}`,
    hash: 'd30e0eed4d603d7db1695c69d79c47170041d915da7832767eabf8abda96aa86',
  },
  {
    outfit: { topId: 'black-kurta', bottomId: 'black-kurta-pajama', accessoryId: dupatta },
    garmentIds: ['black-kurta', dupatta, 'black-kurta-pajama'],
    key: `black-kurta--black-kurta-pajama--accessory-${dupatta}`,
    hash: '18f8b39c5fc39126b5bec429a4eba5f3b4d80f386832ded8ae4d06ba417e8b4e',
  },
];
