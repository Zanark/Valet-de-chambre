import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { describe, expect, it } from 'vitest';
import products from '../src/graphic-tees-ironed-products.json' with { type: 'json' };
import stickerProducts from '../src/graphic-tees-sticker-products.json' with { type: 'json' };
import { editorialPath, editorialRevision } from '../src/editorial-assets';
import { graphicTeeIds, graphicTeeImageAlt, graphicTeesOverviewArt } from '../src/graphic-tees-data';
import { fashionDirections } from '../src/fashion';

const digest = (path: string) => createHash('sha256').update(readFileSync(join('public', path))).digest('hex');

describe('Ironed Graphic Tees immutable product and Styles routing', () => {
  it('preserves each historical ironed raster and routes all active aliases to the current sticker editions', () => {
    for (const garment of products.garments) {
      for (const asset of Object.values(garment.editions)) {
        expect(digest(asset.path)).toBe(asset.sha256);
        expect(asset.path).toContain('ironed-graphic-v2');
      }
    }
    expect(new Set(stickerProducts.garments.map(garment => garment.id))).toEqual(graphicTeeIds);
    for (const garment of stickerProducts.garments) {
      const frontOnly = garment.layout === 'front-only';
      expect(Object.keys(garment.editions).sort()).toEqual(frontOnly ? ['opaque', 'outlined', 'transparent']
        : ['back', 'front', 'opaque', 'outlined', 'transparent']);
      for (const [directory, edition] of [
        ['', 'opaque'], ['outlined/', 'outlined'], ['transparent/', 'transparent'],
        ['front/', 'front'], ['back/', 'back'],
      ] as const) {
        if (frontOnly && (edition === 'front' || edition === 'back')) continue;
        const current = garment.editions[edition];
        if (!current) throw new Error(`Missing ${edition} edition for ${garment.id}`);
        const logical = `garments/${directory}${garment.id}`;
        expect(digest(current.path)).toBe(current.sha256);
        expect(editorialPath(logical)).toBe(current.path);
        expect(editorialRevision(logical)).toBe(current.sha256.slice(0, 12));
      }
      expect(graphicTeeImageAlt(garment.id)).toContain(frontOnly ? 'front-only garment reference' : 'front left and back right');
    }
  });
  it('serves the current Chainsaw outline separately from the retained v1 sticker and photo', () => {
    const id = 'chainsaw-white-graphic-tee';
    const garment = stickerProducts.garments.find(product => product.id === id)!;
    const { opaque, outlined, transparent } = garment.editions;
    const v1 = `garments/graphic-stickers-v1/${id}`;
    const historicalName = `${v1}-sticker`;
    const historicalPath = `editorial/${historicalName}.webp`;
    const historicalHash = '2805c34056bcfcc8dd30967339ccbc162b6b8da7c9d17a1dc886158ca01fc5f5';

    expect(garment.sourceSHA256).toBe('c6c6ede655f7008d0be45c9b2f9ae8a2572a799fba8ff067fe8ac4ce507bc183');
    expect(opaque).toMatchObject({
      path: `editorial/${v1}-studio.webp`,
      sha256: 'b9ca556a4a05c114d7cdf1d5b70ac81d756bc894647498e1a365831032fabd2f',
    });
    expect(transparent).toMatchObject({
      path: `editorial/${v1}-transparent.webp`,
      sha256: '40da77654b65fd871baefa5416c828f549a1ca428cb60839878fbf5318033560',
    });
    expect(editorialPath(historicalName)).toBe(historicalPath);
    expect(digest(historicalPath)).toBe(historicalHash);
    expect(outlined).toMatchObject({
      path: `editorial/${v1}-sticker-smooth-v2.webp`,
      edgeTreatment: {
        sourceMatteSHA256: transparent.sha256,
        previousStickerSHA256: historicalHash,
      },
    });
    expect(outlined.sha256).not.toBe(transparent.sha256);
    expect(outlined.sha256).not.toBe(historicalHash);
    const activeName = `garments/outlined/${id}`;
    expect(editorialPath(activeName)).toBe(outlined.path);
    expect(editorialRevision(activeName)).toBe(outlined.sha256.slice(0, 12));
    expect(digest(outlined.path)).toBe(outlined.sha256);
    expect(digest(opaque.path)).toBe(opaque.sha256);

    const published = JSON.parse(readFileSync(join('public', 'editorial', 'garments', 'outlined', 'manifest.json'), 'utf8'));
    const current = published.garments.find((record: { id: string }) => record.id === id);
    expect(current).toMatchObject({
      sha256: outlined.sha256,
      sourceSHA256: opaque.sha256,
    });
    expect(posix.join('editorial/garments/outlined', current.path)).toBe(outlined.path);
    expect(posix.join('editorial/garments/outlined', current.source)).toBe(opaque.path);
  });
  it('retains the approved Van Gogh master without repainting or colour/text corrections', () => {
    const garment = products.garments.find(product => product.id === 'van-gogh-skull-graphic-tee')!;
    expect(garment.editions.product.sha256).toBe(garment.sourceSHA256);
    expect(garment.editions.product.path).toContain('owner-approved-6803ca.png');
    expect(garment.sideCrops).toEqual([[0, 0, 768, 1024], [768, 0, 1536, 1024]]);
    expect(garment.editions.front).toMatchObject({ width: 768, height: 1024 });
    expect(garment.editions.back).toMatchObject({ width: 768, height: 1024 });
  });
  it('uses the brown Meteor only on the Graphic Tees overview, never a rejected squat', () => {
    const graphic = fashionDirections.find(direction => direction.id === 'graphic-tees')!;
    expect(graphic.overviewArt).toEqual(graphicTeesOverviewArt);
    expect(fashionDirections.filter(direction => direction.overviewArt?.name === graphicTeesOverviewArt.name)).toEqual([graphic]);
    expect(editorialPath(graphicTeesOverviewArt.name)).toBe('editorial/styles/graphic-tees-meteor-brown-v1.png');
    expect(graphicTeesOverviewArt.alt).toContain('brown cargo joggers');
    expect(graphicTeesOverviewArt.alt).toContain('far shoe occluded');
    expect(graphicTeesOverviewArt.alt).not.toContain('squat');
    expect(digest(editorialPath(graphicTeesOverviewArt.name)).slice(0, 12)).toBe(editorialRevision(graphicTeesOverviewArt.name));
  });
});
