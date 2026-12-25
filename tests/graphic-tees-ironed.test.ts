import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import products from '../src/graphic-tees-ironed-products.json' with { type: 'json' };
import { editorialPath, editorialRevision } from '../src/editorial-assets';
import { graphicTeeImageAlt, graphicTeesOverviewArt } from '../src/graphic-tees-data';
import { fashionDirections } from '../src/fashion';

const digest = (path: string) => createHash('sha256').update(readFileSync(join('public', path))).digest('hex');

describe('Ironed Graphic Tees immutable product and Styles routing', () => {
  it('routes every product/side alias to the new unoutlined bytes, without changing identities', () => {
    for (const garment of products.garments) {
      for (const [directory, edition] of [
        ['', 'product'], ['outlined/', 'product'], ['transparent/', 'product'],
        ['front/', 'front'], ['back/', 'back'],
      ] as const) {
        const asset = garment.editions[edition];
        const logical = `garments/${directory}${garment.id}`;
        expect(editorialPath(logical)).toBe(asset.path);
        expect(editorialRevision(logical)).toBe(asset.sha256.slice(0, 12));
        expect(digest(asset.path)).toBe(asset.sha256);
        expect(asset.path).toContain('ironed-graphic-v2');
      }
    }
    expect(graphicTeeImageAlt('berserk-red-graphic-tee')).toContain('front above back');
    expect(graphicTeeImageAlt('van-gogh-skull-graphic-tee')).toContain('front left and back right');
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
