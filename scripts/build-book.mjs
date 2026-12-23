import { readFile, mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { marked } from 'marked';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const git = promisify(execFile);
const edition = process.env.BOOK_EDITION || 'v2-magazine';
if (!/^[a-z0-9-]+$/.test(edition)) throw new Error('Invalid edition name.');
const output = path.join(root, ...(process.env.BOOK_PRIVATE === '1' ? ['.local', 'book-editions'] : ['docs', 'book', 'editions']), edition);
try {
  await access(output);
  throw new Error(`Edition already exists: ${output}`);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const files = [
  '01-product/chapter.md', '02-algorithms/chapter.md', '03-geometry/chapter.md',
  '04-state/chapter.md', '05-delivery/chapter.md', '06-practical/chapter.md',
  '07-packing/chapter.md', 'SOURCES.md',
];
const manifest = { edition, cutoff: new Date().toISOString(), sources: [], figures: [], sourceMap: [], browser: '', pageSize: 'A4', humanAcceptance: null };
manifest.sourceState = 'Reviewed working-tree inputs; exact hashes below, not a clean-commit reproducibility claim.';
for (const file of ['src/wardrobe.ts', 'src/main.ts', 'src/style.css', 'src/studio.ts', 'src/storage.ts', 'src/life.ts', 'src/private-store.ts', 'src/tools.ts', 'src/tools.css', 'tests/life.test.ts', 'tests/browser/tools.spec.ts', 'tests/wardrobe.test.ts', 'tests/browser/studio.spec.ts', 'vite.config.ts', 'playwright.config.ts', 'public/editorial/PROVENANCE.json', 'scripts/build-book.mjs', '.github/workflows/pages.yml', 'package-lock.json']) {
  manifest.sources.push({ file, sha256: createHash('sha256').update(await readFile(path.join(root, file))).digest('hex') });
}
const sections = [];
for (const file of files) {
  const source = await readFile(path.join(root, 'docs', 'book', file), 'utf8');
  manifest.sources.push({ file: `docs/book/${file}`, sha256: createHash('sha256').update(source).digest('hex') });
  let html = await marked.parse(source);
  html = await replaceAsync(html, /src="([^"]+)"/g, async (_match, asset) => {
    const sourcePath = path.resolve(root, 'docs', 'book', path.dirname(file), asset);
    const relative = path.relative(root, sourcePath).replaceAll('\\', '/');
    const allowed = new Set([
      'docs/assets/wardrobe-flow.svg', 'docs/assets/coordinate-frames.svg',
      'docs/assets/magazine-cover.jpg', 'docs/assets/butler-cover.jpg',
      'docs/assets/private-flow.svg', 'docs/book/06-practical/paired-editorials.svg',
      'public/editorial/styles/skater-flip.webp',
      'public/editorial/combinations/editorial/white-tee--black-cargos--light-olive.webp',
    ]);
    if (!allowed.has(relative)) throw new Error(`Figure outside allowlist: ${asset}`);
    let bytes;
    let origin = 'working-tree';
    try {
      bytes = await readFile(sourcePath);
    } catch (error) {
      if (error.code !== 'ENOENT' || !relative.startsWith('public/editorial/')) throw error;
      const { stdout: commit } = await git('git', ['rev-parse', 'HEAD'], { cwd: root });
      origin = `git:${commit.trim()}`;
      const { stdout } = await git('git', ['show', `${commit.trim()}:${relative}`], { cwd: root, encoding: 'buffer', maxBuffer: 20 * 1024 * 1024 });
      bytes = stdout;
    }
    manifest.figures.push({ file: relative, origin, sha256: createHash('sha256').update(bytes).digest('hex') });
    const mime = sourcePath.endsWith('.svg') ? 'image/svg+xml' : sourcePath.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
    return `src="data:${mime};base64,${bytes.toString('base64')}"`;
  });
  sections.push(`<section class="chapter" id="section-${sections.length + 1}">${html}</section>`);
  manifest.sourceMap.push({ file: `docs/book/${file}`, anchor: `section-${sections.length}` });
}
const titles = ['The wardrobe is the product', 'Ten possibilities, not a black box', 'Historical V1: clothes that occupy space', 'A browser that remembers honestly', 'From checkout to public fitting room', 'A photograph is evidence, not a promise', 'A small suitcase is a flow problem', 'Sources and glossary'];
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Building a Wardrobe with Perspective</title><style>
*{box-sizing:border-box}html{background:#e8ebe1;color:#293d34}body{font:15px/1.8 Georgia,serif;max-width:820px;margin:auto;background:#fffef9;padding:55px}h1,h2,h3{font-family:Georgia,serif;line-height:1.25;color:#294f40;break-after:avoid}h1{font-size:35px;letter-spacing:-1px;margin:0 0 27px}h2{font-size:23px;margin-top:30px}h3{font-size:18px;margin-top:25px}p{orphans:3;widows:3}a{color:#345c48;text-underline-offset:3px}code{font:11px/1.6 Consolas,monospace;background:#eff1e8;padding:2px 4px;overflow-wrap:anywhere}table{border-collapse:collapse;font:10px/1.6 sans-serif;width:100%;margin:20px 0}td,th{border:1px solid #d5dccd;padding:8px;vertical-align:top;overflow-wrap:anywhere}img{max-width:100%;max-height:430px;display:block;margin:20px auto;object-fit:contain}li{margin:8px 0}.cover{min-height:790px;display:flex;flex-direction:column;justify-content:center;border-top:12px solid #294f40}.cover h1{font-size:62px;line-height:1.06}.cover .subtitle{font-size:23px;font-style:italic}.cover .note{font:11px/1.8 sans-serif;max-width:460px;margin-top:45px;color:#66745e}.cover svg{width:160px;height:110px;margin:25px 0}.chapter{break-before:page}.contents{break-before:page;min-height:500px}.contents a{font-size:18px}.edition{font:11px sans-serif;letter-spacing:2px;margin-top:30px}@page{size:A4;margin:20mm 19mm 22mm}@media print{html,body{background:white}body{max-width:none;padding:0;font-size:11.5pt;line-height:1.65}h1{font-size:30pt}h2{font-size:19pt}h3{font-size:14pt}.cover{min-height:240mm}.cover h1{font-size:48pt}.contents{min-height:240mm}a{color:#294f40}img{max-height:108mm}.chapter table{font-size:8pt}tr{break-inside:avoid}}@media(max-width:600px){body{padding:25px}.cover h1{font-size:44px}.cover{min-height:650px}h1{font-size:30px}}
</style><body><header class="cover"><p class="edition">VALET DE CHAMBRE · ENGINEERING BOOK · ${edition.toUpperCase()}</p><h1>Building a Wardrobe<br>with Perspective</h1><p class="subtitle">Seven garments. Ten possibilities.<br>A photographic magazine on a static foundation.</p><p class="note">Issue 02 learning edition. Original photographic illustrations, explainable pairings and honest browser-local state. The original geometry lesson is preserved as explicitly parked history. Not a likeness, personal try-on or sizing guide.</p></header><nav class="contents" id="contents"><h1>Your reading route</h1><ol>${titles.map((title, i) => `<li><a href="#section-${i + 1}">${title}</a></li>`).join('')}</ol><p>Read in order to build the mental model, or use these links as a maintainer's route. Exercises have linked explanations after an attempt boundary. All figures are embedded; this reader needs no network.</p></nav>${sections.join('')}</body></html>`;
await mkdir(output, { recursive: true });
await writeFile(path.join(output, 'index.html'), html
  .replace('Seven garments. Ten possibilities.<br>A photographic magazine on a static foundation.', '67 owned garments. Ten Styles families.<br>A photographic wardrobe on a static foundation.')
  .replace('Issue 02 learning edition.', '23 December 2026 source candidate; new publication pending. The seven-piece origin is historical.')
  .replace('</style>', '#section-8 table th:first-child,#section-8 table td:first-child{width:7%;white-space:nowrap;overflow-wrap:normal}</style>'));
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  manifest.browser = browser.version();
  const page = await browser.newPage();
  await page.context().setOffline(true);
  await page.goto(`file:///${path.join(output, 'index.html').replaceAll('\\', '/')}`);
  const failures = await page.evaluate(() => [...document.querySelectorAll('img')].filter((image) => !image.complete || !image.naturalWidth).length);
  if (failures) throw new Error('Offline figures did not load.');
  const duplicateIds = await page.locator('[id]').evaluateAll((nodes) => {
    const ids = nodes.map((node) => node.id);
    return ids.filter((id, index) => ids.indexOf(id) !== index);
  });
  if (duplicateIds.length) throw new Error(`Duplicate learning/navigation IDs: ${duplicateIds.join(', ')}`);
  const links = await page.locator('a[href^="#"]').evaluateAll((anchors) => anchors.map((a) => ({ href: a.getAttribute('href'), exists: !!document.querySelector(a.getAttribute('href')) })));
  if (links.some((link) => !link.exists)) throw new Error('Broken internal learning/navigation link.');
  manifest.offlineLinksVerified = links.length;
  await page.pdf({
    path: path.join(output, 'wardrobe-engineering.pdf'), format: 'A4', printBackground: true,
    outline: true, tagged: true, displayHeaderFooter: true,
    headerTemplate: '<span style="font:8px sans-serif;color:#66745e;width:100%;text-align:center">BUILDING A WARDROBE WITH PERSPECTIVE</span>',
    footerTemplate: '<span style="font:8px sans-serif;color:#66745e;width:100%;text-align:center"><span class="pageNumber"></span> / <span class="totalPages"></span></span>',
  });
} finally { await browser.close(); }
manifest.pdfSha256 = createHash('sha256').update(await readFile(path.join(output, 'wardrobe-engineering.pdf'))).digest('hex');
await writeFile(path.join(output, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`Created ${output}; review pending.`);

async function replaceAsync(text, regex, replacer) {
  const matches = [...text.matchAll(regex)];
  const replacements = await Promise.all(matches.map((match) => replacer(...match)));
  let result = text;
  for (let i = matches.length - 1; i >= 0; i--) result = result.slice(0, matches[i].index) + replacements[i] + result.slice(matches[i].index + matches[i][0].length);
  return result;
}
