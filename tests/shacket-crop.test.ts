import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import templates from '../src/outfit-photo-templates.json';
import cropEdition from '../src/shacket-photo-crop.json';
import { editorialPath, editorialRevision } from '../src/editorial-assets';
import { outfitCatalogue } from '../src/outfit-catalogue';
import { outfitTemplate, photoTemplateFor, renderOutfitTemplates } from '../src/outfit-template';
import { initialPreferences } from '../src/storage';
import { initialLife } from '../src/life';
import { preferenceExport } from '../src/preferences-export';

type Pixels = { width: number; height: number; data: Uint8ClampedArray };
const decoded = new Map<string, Pixels>();
function pixels(path: string): Pixels {
  let value = decoded.get(path);
  if (!value) {
    const bytes = execFileSync('python', ['-c',
      'from PIL import Image; import sys,struct; i=Image.open(sys.argv[1]).convert("RGBA"); sys.stdout.buffer.write(struct.pack("<II",*i.size)+i.tobytes())',
      resolve('public', path)], { maxBuffer: 8 * 1024 * 1024 });
    value = { width: bytes.readUInt32LE(0), height: bytes.readUInt32LE(4), data: new Uint8ClampedArray(bytes.subarray(8)) };
    decoded.set(path, value);
  }
  return value;
}

class TestImage {
  src = '';
  crossOrigin = '';
  naturalWidth = 0;
  naturalHeight = 0;
  image!: Pixels;
  async decode() {
    this.image = pixels(this.src.replace(/^.*?(editorial\/)/, '$1'));
    this.naturalWidth = this.image.width;
    this.naturalHeight = this.image.height;
  }
}
class TestImageData implements Pixels {
  constructor(public data: Uint8ClampedArray, public width: number, public height: number) {}
}
class TestCanvas {
  width = 0;
  height = 0;
  isConnected = true;
  image?: Pixels;
  output?: Pixels;
  getContext() {
    return {
      drawImage: (image: TestImage) => { this.image = image.image; },
      getImageData: () => this.image,
      putImageData: (image: Pixels) => { this.output = image; },
    };
  }
}
vi.stubGlobal('Image', TestImage);
vi.stubGlobal('ImageData', TestImageData);
vi.stubGlobal('document', { createElement: () => new TestCanvas() });
afterAll(() => vi.unstubAllGlobals());

const recipes = outfitCatalogue().flatMap(group => group.variants)
  .filter(recipe => recipe.garmentIds[0] === 'white-tee' && recipe.garmentIds.length === 3)
  .filter(recipe => ['black-cargos', 'blue-jeans'].includes(recipe.garmentIds[2]))
  .filter(recipe => recipe.garmentIds[1].includes('shacket'));
const cases = [...new Map(recipes.map(recipe => {
  const base = photoTemplateFor(recipe);
  return [`${base.family}-${recipe.garmentIds[2]}`, recipe] as const;
})).entries()];

async function render(recipe: typeof recipes[number]): Promise<Pixels> {
  const canvas = new TestCanvas();
  const element = {
    dataset: { templateKey: recipe.key } as Record<string, string>,
    isConnected: true,
    getClientRects: () => [1],
    closest: () => null,
    querySelector: () => canvas,
  };
  renderOutfitTemplates({ querySelectorAll: () => [element] } as unknown as ParentNode);
  await vi.waitFor(() => expect(element.dataset.templateReady).toBe('true'), { timeout: 30000 });
  return canvas.output!;
}
function central(image: Pixels): Uint8ClampedArray {
  const { x, y, width, height } = cropEdition.crop;
  const output = new Uint8ClampedArray(width * height * 4);
  for (let row = 0; row < height; row++) {
    const start = ((row + y) * image.width + x) * 4;
    output.set(image.data.subarray(start, start + width * 4), row * width * 4);
  }
  return output;
}

describe('shacket authentic photographic centre', () => {
  it('routes the style thumbnail to the same lossless derivative and leaves unrelated artwork alone', () => {
    const photo = cropEdition.derivatives['editorial/template-photos/shacket-jeans.webp'];
    expect(editorialPath('styles/shacket-autumn-coffee')).toBe(photo.path);
    expect(editorialRevision('styles/shacket-autumn-coffee')).toBe(photo.sha256.slice(0, 12));
    expect(editorialPath('garments/navy-corduroy-shacket')).not.toContain('central-v1');
    expect(outfitTemplate(cases[0][1])).toContain('canvas width="534" height="800"');
    const plain = outfitCatalogue().flatMap(group => group.variants)
      .find(recipe => recipe.garmentIds.length === 2 && recipe.garmentIds[0] === 'white-tee')!;
    expect(outfitTemplate(plain)).toContain('canvas width="600" height="800"');
  });

  it('keeps every derivative pixel and mask exactly aligned with the historical source', () => {
    for (const native of Object.values(cropEdition.nativeMasters)) {
      expect(createHash('sha256').update(readFileSync(join('public', native.path))).digest('hex')).toBe(native.sha256);
    }
    for (const [source, derivative] of Object.entries(cropEdition.derivatives)) {
      const actual = pixels(derivative.path);
      expect([actual.width, actual.height]).toEqual([534, 800]);
      expect(Buffer.from(actual.data).equals(Buffer.from(central(pixels(source)))), source).toBe(true);
      expect(createHash('sha256').update(readFileSync(join('public', derivative.path))).digest('hex')).toBe(derivative.sha256);
      expect(createHash('sha256').update(readFileSync(join('public', source))).digest('hex')).toBe(derivative.sourceSHA256);
    }
  }, 30000);

  it.each(cases)('renders %s as the exact centre of the original recolouring, including check phase and unmasked pixels',
    async (name, recipe) => {
      const base = photoTemplateFor(recipe);
      const entry = Object.values(templates).find(candidate => candidate === base)! as typeof base;
      const saved = structuredClone(entry);
      const reverse = new Map(Object.entries(cropEdition.derivatives).map(([source, derivative]) => [derivative.path, source]));
      let before: Pixels;
      try {
        entry.photo = reverse.get(entry.photo)!;
        entry.masks = Object.fromEntries(Object.entries(entry.masks).map(([role, path]) => [role, reverse.get(path)!]));
        delete entry.crop;
        before = await render(recipe);
      } finally { Object.assign(entry, saved); }
      const after = await render(recipe);
      expect([after.width, after.height]).toEqual([534, 800]);
      expect(Buffer.from(after.data).equals(Buffer.from(central(before!)))).toBe(true);
      const original = pixels(base.photo).data;
      const masks = Object.values(base.masks).map(path => pixels(path).data);
      let unmasked = 0;
      for (let offset = 0; offset < after.data.length; offset += 4) {
        if (masks.some(mask => mask[offset])) continue;
        unmasked++;
        if (!after.data.subarray(offset, offset + 4).every((channel, index) => channel === original[offset + index])) {
          throw new Error(`Unmasked pixel changed at ${offset / 4}`);
        }
      }
      expect(unmasked).toBeGreaterThan(100000);
      const evidence = process.env.VALET_CROP_EVIDENCE_DIRECTORY;
      if (evidence) {
        mkdirSync(evidence, { recursive: true });
        writeFileSync(join(evidence, `${name}-before.rgba`), before!.data);
        writeFileSync(join(evidence, `${name}-after.rgba`), after.data);
      }
    }, 30000);

  it('exports the revisioned photograph, registered masks and crop without changing outfit identities', () => {
    const result = preferenceExport({
      preferences: initialPreferences(), privateData: initialLife(), session: {}, storageWarnings: [],
    }, true);
    for (const [, recipe] of cases) {
      const choice = result.outfitChoices.find(outfit => outfit.key === recipe.privateOutfitKeys[0])!;
      expect(choice.template).toMatchObject({
        sourcePhoto: photoTemplateFor(recipe).photo,
        sourceSHA256: photoTemplateFor(recipe).sha256,
        crop: cropEdition.crop,
        masks: photoTemplateFor(recipe).masks,
        garmentIds: recipe.garmentIds,
      });
    }
  });
});
