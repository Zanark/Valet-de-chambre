import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { compileFunction } from 'node:vm';
import ts from 'typescript';

const snapshots = new Map();
const revision = path => {
  const stat = statSync(path, { bigint: true });
  return `${stat.mtimeNs}:${stat.ctimeNs}:${stat.size}`;
};

export function readOwnedInventory(base) {
  const sourceRoot = realpathSync(join(base, 'src'));
  const previous = snapshots.get(sourceRoot);
  if (previous && [...previous.files].every(([path, stamp]) => existsSync(path) && revision(path) === stamp)) {
    return structuredClone(previous.wardrobe);
  }
  const { load, files } = sourceLoader(base);
  const { wardrobe } = load('wardrobe.ts');
  if (!Array.isArray(wardrobe) || !wardrobe.length || new Set(wardrobe.map(item => item.id)).size !== wardrobe.length) {
    throw new Error('Owned inventory must contain unique installed garment identities.');
  }
  snapshots.set(sourceRoot, { files, wardrobe: structuredClone(wardrobe) });
  return structuredClone(wardrobe);
}

export function sourceLoader(base) {
  const sourceRoot = realpathSync(join(base, 'src'));
  const cache = new Map();
  const files = new Map();
  function load(filename) {
    const path = realpathSync(filename);
    if (!path.startsWith(`${sourceRoot}${sep}`)) throw new Error('Inventory dependency escaped the trusted source directory.');
    if (cache.has(path)) return cache.get(path).exports;
    files.set(path, revision(path));
    const module = { exports: {} };
    cache.set(path, module);
    if (extname(path) === '.json') {
      module.exports = JSON.parse(readFileSync(path, 'utf8'));
      return module.exports;
    }
    if (extname(path) !== '.ts') throw new Error('Unsupported inventory source module.');
    const require = specifier => {
      if (!specifier.startsWith('.')) throw new Error('Inventory data cannot load external modules.');
      const target = resolve(dirname(path), specifier);
      return load(existsSync(target) ? target : `${target}.ts`);
    };
    const compiled = ts.transpileModule(readFileSync(path, 'utf8').replace(/\bimport\.meta\.env\.BASE_URL\b/g, '"/Valet-de-chambre/"'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
      fileName: path,
    }).outputText;
    // Load trusted committed source, never code from an export or model output.
    compileFunction(compiled, ['exports', 'require', 'module', '__filename', '__dirname'], {
      filename: path,
    })(module.exports, require, module, path, dirname(path));
    return module.exports;
  }
  return { load: file => load(join(sourceRoot, file)), files };
}
