import { chromium } from 'playwright';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { spawnSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { values } = parseArgs({ options: {
  photo: { type: 'string' }, mask: { type: 'string' }, out: { type: 'string' },
} });
if (!values.photo || !values.mask || !values.out) throw new Error('Provide --photo, --mask and --out (staging only).');
const output = resolve(values.out);
if (!output.startsWith(`${join(root, '.local')}${process.platform === 'win32' ? '\\' : '/'}`)) {
  throw new Error('Render into ignored .local staging; promotion requires separate review.');
}
await mkdir(output, { recursive: true });
const files = await Promise.all([
  values.photo, values.mask, join(root, 'public/fonts/bodoni-moda-normal.woff2'),
  join(root, 'public/fonts/bodoni-moda-italic.woff2'),
].map(path => readFile(path)));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const browser = await chromium.launch({ ...(process.platform === 'win32' ? { channel: 'msedge' } : {}), headless: true });
let rendered;
try {
  const page = await browser.newPage();
  await page.setContent(`<style>
    @font-face{font-family:Editorial;src:url(data:font/woff2;base64,${files[2].toString('base64')})}
    @font-face{font-family:EditorialItalic;src:url(data:font/woff2;base64,${files[3].toString('base64')})}
  </style>`);
  rendered = await page.evaluate(async ({ photo, mask }) => {
    const load = src => new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Source image or reviewed occlusion mask failed to decode.'));
      image.src = `data:image/png;base64,${src}`;
    });
    const [image, occlusion] = await Promise.all([load(photo), load(mask),
      document.fonts.load('180px Editorial'), document.fonts.load('120px EditorialItalic')]);
    const width = image.naturalWidth, height = image.naturalHeight;
    if (width < 1000 || width * 4 !== height * 3) throw new Error('Use one native3:4 photograph at least1000px wide; no enlargement or sheet crop.');
    if (occlusion.naturalWidth !== width || occlusion.naturalHeight !== height) throw new Error('Occlusion dimensions must match the photograph.');
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    const scale = width / 1086;
    context.scale(scale, scale);
    context.fillStyle = '#f6f0e2';
    const ink = [];
    const line = (text, family, size, x, baseline, maxWidth) => {
      context.font = `${size}px ${family}`;
      while (context.measureText(text).width > maxWidth) {
        size -= 1;
        context.font = `${size}px ${family}`;
      }
      const metrics = context.measureText(text);
      context.strokeStyle = context.fillStyle;
      context.lineWidth = 0.9;
      context.strokeText(text, x, baseline);
      context.fillText(text, x, baseline);
      ink.push({ text, x, top: baseline - metrics.actualBoundingBoxAscent,
        right: x + metrics.width, bottom: baseline + metrics.actualBoundingBoxDescent });
    };
    line('VALET', 'Editorial', 180, 321, 158, 700);
    line('de', 'EditorialItalic', 44, 250, 158, 70);
    line('CHAMBRE', 'Editorial', 180, 104, 302, 940);
    line('Pastel,', 'Editorial', 128, 55, 1195, 420);
    line('in motion', 'EditorialItalic', 128, 55, 1310, 430);
    if (ink.some(box => box.x < 0 || box.top < 0 || box.right > 1086 || box.bottom > 1448)) {
      throw new Error('Cover lettering exceeds the native frame.');
    }
    context.resetTransform();
    const foreground = document.createElement('canvas');
    foreground.width = width; foreground.height = height;
    const cutout = foreground.getContext('2d');
    cutout.drawImage(image, 0, 0);
    cutout.globalCompositeOperation = 'destination-in';
    cutout.drawImage(occlusion, 0, 0);
    context.drawImage(foreground, 0, 0);
    return { png: canvas.toDataURL('image/png').split(',')[1], size: [width, height], ink };
  }, { photo: files[0].toString('base64'), mask: files[1].toString('base64') });
} finally {
  await browser.close();
}
const cover = join(output, 'cover.png');
await writeFile(cover, Buffer.from(rendered.png, 'base64'));
const python = process.platform === 'win32' ? 'python' : 'python3';
const conversion = spawnSync(python, ['-c',
  'from PIL import Image; import sys; Image.open(sys.argv[1]).convert("RGB").save(sys.argv[3],quality=96,method=6); Image.open(sys.argv[2]).convert("RGB").save(sys.argv[4],quality=96,method=6)',
  resolve(values.photo), cover, join(output, 'pastel-clean.webp'), join(output, 'pastel-cover.webp'),
], { encoding: 'utf8' });
if (conversion.status !== 0) throw new Error(conversion.stderr || 'WebP conversion failed.');
const outputs = await Promise.all(['pastel-clean.webp', 'pastel-cover.webp'].map(async name => {
  const bytes = await readFile(join(output, name));
  return { name, size: rendered.size, sha256: sha(bytes), bytes: bytes.length };
}));
await writeFile(join(output, 'render.json'), `${JSON.stringify({
  identity: 'lilac-tee--blue-jeans--untucked', title: 'Pastel in motion',
  masterSHA256: sha(files[0]), occlusionSHA256: sha(files[1]),
  fontSHA256: files.slice(2).map(sha), size: rendered.size, ink: rendered.ink, outputs,
  method: 'Single native-resolution photograph; no upscaling/cropping/sharpening. Deterministic full-bleed Bodoni lettering; source pixels restored through reviewed head-only occlusion, without relocating subject or scene.',
}, null, 2)}\n`);
console.log(JSON.stringify(outputs, null, 2));
