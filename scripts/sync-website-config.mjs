import { createHash } from 'node:crypto';
import { appendFileSync, lstatSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { sourceLoader } from './read-owned-inventory.mjs';

export const configPath = 'config/garment-spending.json';
const root = fileURLToPath(new URL('../', import.meta.url));
const format = 'valet-garment-spending';
const record = value => !!value && typeof value === 'object' && !Array.isArray(value);

function publicProductLink(value) {
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password && !url.port && !url.search && !url.hash
    && !/[\s?#\\]/u.test(value)
    && !/(?:^|\/)(?:account|orders?|receipts?|invoices?|checkout|payment|profile|signin|login|tracking|address|share|token)(?:\/|$)/i.test(decodeURIComponent(url.pathname));
}

export function configCompiler(base = root) {
  const { load } = sourceLoader(base);
  const { wardrobe } = load('wardrobe.ts');
  const { validSpending, mergeSpending } = load('spending.ts');
  const owned = new Set(wardrobe.map(item => item.id));
  const clean = spending => {
    if (!validSpending(spending) || Object.entries(spending).some(([id, entry]) => !owned.has(id)
      || !Object.keys(entry).length || (entry.shoppingUrl !== undefined && !publicProductLink(entry.shoppingUrl)))) {
      throw new Error('Expected owned garments, valid INR prices and public HTTPS product links without credentials, queries or fragments.');
    }
    return spending;
  };
  const verify = value => {
    if (!record(value) || Object.keys(value).length !== 3 || value.format !== format || value.version !== 1
      || !Object.hasOwn(value, 'garmentSpending')) {
      throw new Error('Only the garment-spending configuration may be committed, never a browser export.');
    }
    return clean(value.garmentSpending);
  };
  const project = value => {
    const state = record(value) && value.version === 1
      ? value.format === 'valet-private-tools' ? value.data
        : value.format === 'valet-preference-handoff' ? value.privateTools : undefined
      : undefined;
    if (!record(state) || state.version !== 1 || !record(state.garmentSpending)) throw new Error('Select a Valet export with garment prices or product links.');
    const rows = Object.entries(state.garmentSpending).filter(([id]) => owned.has(id))
      .filter(([, entry]) => !record(entry) || Object.keys(entry).length > 0);
    return clean(Object.fromEntries(rows));
  };
  return { verify, project, merge: mergeSpending };
}

function read(path, limit) {
  const stat = lstatSync(path);
  if (!stat.isFile() || stat.size > limit) throw new Error('Choose a regular JSON file within the size limit.');
  return readFileSync(path);
}

function parse(bytes) {
  try { return JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/, '')); }
  catch { throw new Error('Invalid JSON. No values were written.'); }
}

function main([command, ...args]) {
  const compiler = configCompiler();
  const path = resolve(root, configPath);
  const bytes = read(path, 1024 * 1024);
  const current = compiler.verify(parse(bytes));
  if (command === 'sync' && !args.length) {
    const sha = createHash('sha256').update(bytes).digest('hex');
    const count = Object.keys(current).length;
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `sha256=${sha}\ncount=${count}\n`);
    console.log(`Verified ${count} public garment spending records (${sha}).`);
    return;
  }
  if (command === 'update-spending' && args.length) {
    if (process.env.GITHUB_ACTIONS) throw new Error('Project raw exports locally; commit only the spending configuration.');
    const patches = args.map(file => compiler.project(parse(read(resolve(file), 100 * 1024 * 1024))));
    const spending = patches.reduce((previous, patch) => compiler.merge(previous, patch).spending, current);
    const packet = { format, version: 1, garmentSpending: Object.fromEntries(Object.entries(spending).sort(([a], [b]) => a.localeCompare(b, 'en'))) };
    compiler.verify(packet);
    if (!isDeepStrictEqual(spending, current)) {
      const temp = `${path}.${process.pid}.tmp`;
      try {
        writeFileSync(temp, JSON.stringify(packet, null, 2) + '\n', { flag: 'wx' });
        renameSync(temp, path);
      } finally { rmSync(temp, { force: true }); }
    }
    console.log(`Ready to publish ${Object.values(spending).filter(tag => tag.amountInr !== undefined).length} prices and `
      + `${Object.values(spending).filter(tag => tag.shoppingUrl !== undefined).length} product links. No other export fields copied.`);
    return;
  }
  throw new Error('Use update-spending <local-export> [<local-export> ...], or sync.');
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
