import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { appendFileSync, lstatSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sourceLoader } from './read-owned-inventory.mjs';

export const configPath = 'config/owner-profile.json';
const root = fileURLToPath(new URL('../', import.meta.url));

export function configCompiler(base = root) {
  const { load } = sourceLoader(base);
  const { validateOwnerEnvelope, decodeProfileKey, ownerProfileAAD } = load('owner-profile-envelope.ts');
  const { ownerProfileFromExport, ownerSpendingFromExport, validateOwnerProfile } = load('owner-profile-data.ts');
  const { mergeSpending } = load('spending.ts');
  const seal = (value, recoveryKey, revision) => {
    const data = validateOwnerProfile(value);
    const nonce = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', decodeProfileKey(recoveryKey), nonce);
    cipher.setAAD(Buffer.from(ownerProfileAAD(revision)));
    const ciphertext = Buffer.concat([cipher.update(JSON.stringify(data), 'utf8'), cipher.final(), cipher.getAuthTag()]);
    return validateOwnerEnvelope({ format: 'valet-sealed-owner-profile', version: 1, revision,
      nonce: nonce.toString('base64url'), ciphertext: ciphertext.toString('base64url') });
  };
  const open = (value, recoveryKey) => {
    const packet = validateOwnerEnvelope(value);
    if (!packet.revision) return validateOwnerProfile({ garmentSpending: {}, ratings: {}, combinationRatings: {}, saved: [] });
    const sealed = Buffer.from(packet.ciphertext, 'base64url');
    const decipher = createDecipheriv('aes-256-gcm', decodeProfileKey(recoveryKey), Buffer.from(packet.nonce, 'base64url'));
    decipher.setAAD(Buffer.from(ownerProfileAAD(packet.revision)));
    decipher.setAuthTag(sealed.subarray(-16));
    let decoded;
    try { decoded = Buffer.concat([decipher.update(sealed.subarray(0, -16)), decipher.final()]).toString('utf8'); }
    catch { throw new Error('The existing profile could not be decrypted with the local recovery key. Nothing was changed.'); }
    return validateOwnerProfile(JSON.parse(decoded));
  };
  return { verify: validateOwnerEnvelope, project: ownerProfileFromExport, spending: ownerSpendingFromExport, mergeSpending, seal, open };
}

function read(path, limit) {
  const stat = lstatSync(path);
  if (!stat.isFile() || stat.size > limit) throw new Error('The configuration input must be a regular JSON file within the size limit.');
  return readFileSync(path);
}

function parse(bytes) {
  try { return JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/, '')); }
  catch { throw new Error('The configuration input is invalid JSON. No values were written.'); }
}

function keyFor(path, allowCreate) {
  try { return read(path, 128).toString('ascii').trim(); }
  catch (error) {
    if (error.code !== 'ENOENT' || !allowCreate) throw new Error('The local owner-profile recovery key is unavailable. Nothing was changed.');
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
    const key = randomBytes(32).toString('base64url');
    writeFileSync(path, key + '\n', { flag: 'wx', mode: 0o600 });
    return key;
  }
}

function main([command, ...args]) {
  const compiler = configCompiler();
  const path = resolve(root, configPath);
  const bytes = read(path, 8 * 1024 * 1024);
  const packet = compiler.verify(parse(bytes));
  if (command === 'sync' && !args.length) {
    const digest = createHash('sha256').update(bytes).digest('hex');
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `sha256=${digest}\nrevision=${packet.revision}\n`);
    console.log(`Verified sealed owner profile revision ${packet.revision} (${digest}). The runner has no recovery key.`);
    return;
  }
  if (['seal', 'seal-spending'].includes(command) && args.length) {
    if (process.env.GITHUB_ACTIONS) throw new Error('Seal exports locally. GitHub Actions must never receive the raw exports or key.');
    const spendingOnly = command === 'seal-spending';
    const patches = args.map(file => parse(read(resolve(file), 100 * 1024 * 1024)))
      .map(spendingOnly ? compiler.spending : compiler.project);
    const keyPath = join(process.env.LOCALAPPDATA || homedir(), 'Valet-de-chambre', 'owner-profile.key');
    const recoveryKey = keyFor(keyPath, !packet.revision);
    const prior = compiler.open(packet, recoveryKey);
    const data = spendingOnly
      ? { ...prior, garmentSpending: patches.reduce((spending, patch) => compiler.mergeSpending(spending, patch).spending, prior.garmentSpending) }
      : Object.assign({}, prior, ...patches);
    if (!isDeepStrictEqual(data, prior)) {
      const next = compiler.seal(data, recoveryKey, packet.revision + 1);
      const temp = `${path}.${process.pid}.tmp`;
      try {
        writeFileSync(temp, JSON.stringify(next, null, 2) + '\n', { flag: 'wx' });
        renameSync(temp, path);
      } finally { rmSync(temp, { force: true }); }
      console.log(`Sealed owner profile revision ${next.revision}. Recovery key kept only at ${keyPath}.`);
    } else console.log('The owner profile already contains the provided records. Nothing was changed.');
    console.log(JSON.stringify({ prices: Object.values(data.garmentSpending).filter(tag => tag.amountInr !== undefined).length,
      links: Object.values(data.garmentSpending).filter(tag => tag.shoppingUrl !== undefined).length,
      exactRatings: Object.keys(data.ratings).length, combinationRatings: Object.keys(data.combinationRatings).length, saved: data.saved.length }));
    return;
  }
  throw new Error('Use seal or seal-spending <local-export> [<local-export> ...], or sync.');
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
