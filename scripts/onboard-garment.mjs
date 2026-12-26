import { createHash } from 'node:crypto';
import { appendFileSync, copyFileSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import ts from 'typescript';
import { readOwnedInventory } from './read-owned-inventory.mjs';

export const root = dirname(dirname(fileURLToPath(import.meta.url)));
const read = path => JSON.parse(readFileSync(path, 'utf8'));
export const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const save = (path, value) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`); };
const generatedPath = 'src/onboarded-garments.generated.ts';
const ledgerPath = 'onboarding/registry.json';
const fail = message => { throw new Error(message); };
export function generatedEntriesSource(entries, previous) {
  const source = ts.createSourceFile(generatedPath, previous, ts.ScriptTarget.Latest, true);
  const declaration = source.statements.flatMap(statement =>
    ts.isVariableStatement(statement) ? [...statement.declarationList.declarations] : [])
    .find(node => ts.isIdentifier(node.name) && node.name.text === 'onboardedEntries');
  if (!declaration || !ts.isArrayLiteralExpression(declaration.initializer)) {
    fail('Expected the generated inventory array; refusing to discard authored entries.');
  }
  const imports = source.statements.filter(ts.isImportDeclaration);
  const localEntries = new Set(imports.flatMap(({ importClause, moduleSpecifier }) => {
    const bindings = importClause?.namedBindings;
    if (!bindings || importClause.isTypeOnly || !ts.isNamedImports(bindings)
      || !ts.isStringLiteral(moduleSpecifier) || !moduleSpecifier.text.startsWith('./')
      || moduleSpecifier.text.split(/[\\/]/).includes('..')) return [];
    return bindings.elements.filter(binding => !binding.isTypeOnly).map(binding => binding.name.text);
  }));
  const rows = [];
  let packageIndex;
  for (const node of declaration.initializer.elements) {
    if (ts.isObjectLiteralExpression(node)) {
      packageIndex ??= rows.length;
      continue;
    }
    const binding = ts.isSpreadElement(node) ? node.expression : node;
    if (!ts.isIdentifier(binding) || !localEntries.has(binding.text)) {
      fail('Unsupported generated inventory element; refusing to discard authored entries.');
    }
    rows.push(`  ${node.getText(source)}`);
  }
  const projected = entries.map(({ garment, compositions }) => {
    const pendingRecommendations = Object.fromEntries(Object.entries(compositions)
      .filter(([, row]) => row.assessment === null).map(([key, row]) => [key, row.recommendation]));
    return { garment, compositions: Object.fromEntries(Object.entries(compositions).filter(([, row]) => row.assessment !== null)),
      ...(Object.keys(pendingRecommendations).length ? { pendingRecommendations } : {}) };
  });
  if (projected.length) rows.splice(packageIndex ?? rows.length, 0, JSON.stringify(projected, null, 2).slice(2, -2));
  return `${imports.map(node => node.getText(source)).join('\n')}\n\nexport const onboardedEntries: OnboardedEntry[] = [\n${rows.map(row => `${row},\n`).join('')}];\n`;
}
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const hashPattern = /^[a-f0-9]{64}$/;
const hoodieStyle = read(join(root, 'src/hoodie-style.json'));
const checkedOvershirts = read(join(root, 'src/checked-overshirts.json'));
const shacketStyle = read(join(root, 'src/shacket-style.json'));
const blueIvoryStyle = read(join(root, 'src/blue-ivory-check-style.json'));
const blueIvoryBottom = garment => blueIvoryStyle.bottomIds.includes(garment.id)
  && (garment.model === 'jeans' || garment.model === 'cargo' && garment.texture === 'denim'
    || garment.model === 'carpenter-jeans')
  && !['red', 'maroon', 'green', 'olive', 'brown'].includes(garment.family);
const blueIvoryInner = garment => blueIvoryStyle.innerIds.includes(garment.id)
  && garment.model === 'long-sleeve' && !garment.texture && (garment.neckline ?? 'crew') === 'crew';
const blueIvoryConstruction = bottom => bottom.model === 'jeans' ? 'jeans' : bottom.model === 'carpenter-jeans' ? 'carpenter' : 'cargo';
const cargoDenim = read(join(root, 'src/cargo-denim-style.json'));
const carpenterContract = read(join(root, 'src/carpenter-jeans-contract.json'));
const mandarinStyle = read(join(root, 'src/mandarin-style.json'));
const coloredShirtsStyle = read(join(root, 'src/colored-shirts-style.json'));
const qualifiedColoredShirt = garment => garment.category === 'top'
  && Object.entries(coloredShirtsStyle.garment).every(([key, value]) => garment[key] === value)
  && garment.texture === undefined && garment.size === null;
const oliveCheckStyle = read(join(root, 'src/olive-check-style.json'));
const qualifiedOliveCheck = garment => Object.entries(oliveCheckStyle.garment).every(([key, value]) => garment[key] === value);
const qualifiedMandarin = garment => {
  const descriptor = mandarinStyle.garments.find(item => item.id === garment.id);
  return descriptor && garment.category === 'top' && garment.model === mandarinStyle.model
    && garment.neckline === mandarinStyle.neckline && garment.color === descriptor.color
    && garment.family === descriptor.family && garment.texture === descriptor.texture && garment.size === null;
};
const qualifiedCarpenter = garment => Object.entries(carpenterContract.pendingGarment)
  .filter(([key]) => !['name', 'detail'].includes(key)).every(([key, value]) => garment[key] === value)
  && garment.neckline === undefined;
const qualifiedCargoDenim = garment => garment.id === cargoDenim.id && garment.category === 'bottom'
  && garment.model === cargoDenim.model && garment.texture === cargoDenim.texture
  && garment.family === cargoDenim.family && garment.color === cargoDenim.color && garment.neckline === undefined;
const shacketFamily = id => id === shacketStyle.denimOuter.id ? 'shacket-denim'
  : id === shacketStyle.blackOuter.id ? 'shacket-corduroy'
  : checkedOvershirts[id] ? 'shacket-checks' : 'shacket';
function qualifiedShacket(garment) {
  if (garment.id === blueIvoryStyle.id) return garment.category === 'outerwear'
    && garment.model === 'shacket' && garment.neckline === 'spread' && garment.texture === 'checks'
    && garment.color === blueIvoryStyle.color && garment.family === blueIvoryStyle.family && garment.size === null;
  if (garment.id === oliveCheckStyle.garment.id) return qualifiedOliveCheck(garment);
  const checked = checkedOvershirts[garment.id];
  return garment.category === 'outerwear' && garment.model === 'shacket' && garment.neckline === 'spread'
    && (checked ? garment.texture === 'checks' && garment.color === checked.color && garment.family === checked.family
      : garment.id === shacketStyle.denimOuter.id
        ? garment.texture === 'denim' && garment.color === shacketStyle.denimOuter.color && garment.family === shacketStyle.denimOuter.family
        : garment.id === shacketStyle.blackOuter.id
          ? garment.texture === 'corduroy' && garment.color === shacketStyle.blackOuter.color && garment.family === shacketStyle.blackOuter.family
        : garment.id === 'navy-corduroy-shacket' && garment.family === 'navy'
          && garment.color === '#161827' && garment.texture === 'corduroy');
}
const hoodieColours = {
  'black-oversized-hoodie': ['#171719', 'black'],
  'pink-oversized-hoodie': ['#cb969b', 'pink'],
  'green-oversized-hoodie': ['#153f36', 'green'],
  'light-blue-oversized-hoodie': ['#5f8fb3', 'blue'],
  'black-cargo-joggers': ['#202326', 'black'],
  'grey-cargo-joggers': ['#788589', 'grey'],
  'beige-cargo-joggers': ['#d8cbb5', 'sand'],
  'brown-cargo-joggers': ['#493b35', 'brown'],
};
const qualifiedHoodieStyle = {
  garmentIds: hoodieStyle.garmentIds.filter(id => Object.hasOwn(hoodieColours, id)),
  bottomIds: hoodieStyle.bottomIds.filter(id => Object.hasOwn(hoodieColours, id)),
};
function qualifiedHoodieConstruction(garment) {
  const colour = hoodieColours[garment.id];
  if (!colour || garment.color !== colour[0] || garment.family !== colour[1] || garment.texture !== undefined) return false;
  return qualifiedHoodieStyle.garmentIds.includes(garment.id)
    ? garment.category === 'top' && garment.model === 'hoodie' && garment.neckline === 'hooded'
    : qualifiedHoodieStyle.bottomIds.includes(garment.id) && garment.category === 'bottom'
      && garment.model === 'cargo-jogger' && garment.neckline === undefined;
}
const fields = (value, names, label) => {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(key => !names.includes(key))) fail(`Invalid ${label} fields.`);
};
const text = (value, label) => {
  if (typeof value !== 'string' || !value.trim() || value.length > 5000 || /[<>&"`\u0000-\u001f]/.test(value)) fail(`Invalid public-safe text: ${label}.`);
};
function literal(node) {
  if (ts.isStringLiteral(node)) return node.text;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  fail('Inventory reader accepts literal strings/null only; extend it deliberately for a new construction.');
}
function legacyInventory(base = root) {
  const source = ts.createSourceFile('wardrobe.ts', readFileSync(join(base, 'src/wardrobe.ts'), 'utf8'), ts.ScriptTarget.Latest, true);
  let garments;
  function visit(node) {
    if (ts.isVariableDeclaration(node) && node.name.getText(source) === 'wardrobe' && ts.isArrayLiteralExpression(node.initializer)) {
      garments = node.initializer.elements.filter(ts.isObjectLiteralExpression).map(object => Object.fromEntries(object.properties.map(property => {
        if (!ts.isPropertyAssignment(property)) fail('Unsupported inventory property.');
        return [property.name.getText(source).replace(/^['"]|['"]$/g, ''), literal(property.initializer)];
      })));
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  if (!garments?.length) fail('No literal owned inventory found.');
  const detailCorrections = read(join(base, 'src/garment-detail-corrections.json'));
  return [...garments, ...read(join(base, ledgerPath)).entries.map(({ garment }) => ({
    ...garment, detail: detailCorrections[garment.id] ?? garment.detail,
  }))];
}
export function inventory(base = root) {
  return readOwnedInventory(base);
}
export function recipes(garment, owned) {
  // Authored closed costumes and the restricted Konoha top were never ordinary
  // shirt-layer partners in the qualified legacy Actions construction.
  const legacyIds = new Set(legacyInventory().map(item => item.id));
  if (['long-sleeve', 'short-sleeve'].includes(garment.model)
    && !legacyIds.has(garment.id) && inventory().some(item => item.id === garment.id)) return [];
  const all = [...owned.filter(item => item.id !== garment.id
    && (!['long-sleeve', 'short-sleeve'].includes(item.model) || legacyIds.has(item.id))), garment];
  if (garment.model === coloredShirtsStyle.garment.model) {
    if (!qualifiedColoredShirt(garment)) fail('Unsupported Colored Shirts construction.');
    return all.filter(bottom => bottom.category === 'bottom'
      && (coloredShirtsStyle.bottomModels.includes(bottom.model)
        || bottom.model === coloredShirtsStyle.denimCargo.model && bottom.texture === coloredShirtsStyle.denimCargo.texture))
      .flatMap(bottom => coloredShirtsStyle.hems.map(hem => ({
        key: `${garment.id}--${bottom.id}${hem === 'untucked' ? '--untucked' : ''}`,
        outfit: { topId: garment.id, bottomId: bottom.id, ...(hem === 'untucked' ? { tuck: hem } : {}) },
        hem, template: `colored-shirts-popover-${hem}-jeans`, garmentIds: [garment.id, bottom.id], smoothHenley: false,
      })));
  }
  if (garment.id === blueIvoryStyle.id) {
    if (!qualifiedShacket(garment)) fail('Unsupported blue/ivory checked construction.');
    return all.filter(blueIvoryBottom).flatMap(bottom => [
      { key: `${garment.id}--${bottom.id}`, outfit: { topId: garment.id, bottomId: bottom.id }, hem: 'untucked',
        template: `blue-ivory-check-closed-${blueIvoryConstruction(bottom)}`, garmentIds: [garment.id, bottom.id], smoothHenley: false },
      ...owned.filter(blueIvoryInner).map(inner => ({
        key: `${inner.id}--${bottom.id}--outer-${garment.id}`,
        outfit: { topId: inner.id, bottomId: bottom.id, outerId: garment.id }, hem: null,
        template: `blue-ivory-check-open-${inner.id === 'konoha-leaf-long-sleeve' ? 'konoha-' : ''}${blueIvoryConstruction(bottom)}`,
        garmentIds: [inner.id, garment.id, bottom.id], smoothHenley: false,
      })),
    ]);
  }
  if (garment.id === oliveCheckStyle.garment.id) {
    if (!qualifiedOliveCheck(garment)) fail('Unsupported olive/black checked dual-use construction.');
    return owned.filter(bottom => oliveCheckStyle.bottomIds.includes(bottom.id) && bottom.model === 'cargo'
      && bottom.texture === 'denim' && bottom.category === 'bottom').flatMap(bottom => [
      ...oliveCheckStyle.closedHems.map(hem => ({
        key: `${garment.id}--${bottom.id}${hem === 'untucked' ? '--untucked' : ''}`,
        outfit: { topId: garment.id, bottomId: bottom.id, ...(hem === 'untucked' ? { tuck: hem } : {}) },
        hem, template: `${oliveCheckStyle.templatePrefix}-closed-${hem}`,
        garmentIds: [garment.id, bottom.id], smoothHenley: false,
      })),
      ...owned.filter(inner => oliveCheckStyle.innerIds.includes(inner.id) && inner.category === 'top'
        && inner.model === 'long-sleeve' && !inner.texture && (inner.neckline ?? 'crew') === 'crew')
        .map(inner => ({
          key: `${inner.id}--${bottom.id}--outer-${garment.id}`,
          outfit: { topId: inner.id, bottomId: bottom.id, outerId: garment.id },
          hem: null, template: `${oliveCheckStyle.templatePrefix}-open${inner.id === oliveCheckStyle.retainedInnerId ? '-konoha' : ''}`,
          garmentIds: [inner.id, garment.id, bottom.id], smoothHenley: false,
        })),
    ]);
  }
  if (garment.model === mandarinStyle.model) {
    if (!qualifiedMandarin(garment)) fail('Unsupported mandarin construction.');
    const descriptor = mandarinStyle.garments.find(item => item.id === garment.id);
    return all.filter(bottom => bottom.category === 'bottom'
      && (mandarinStyle.bottomModels.includes(bottom.model)
        || bottom.model === mandarinStyle.denimCargo.model && bottom.texture === mandarinStyle.denimCargo.texture))
      .map(bottom => ({
        key: `${garment.id}--${bottom.id}`, outfit: { topId: garment.id, bottomId: bottom.id }, hem: 'untucked',
        template: `${descriptor.templatePrefix ?? `mandarin-${descriptor.construction}`}-${bottom.model === 'pleated-jogger' ? 'pleated' : 'jeans'}`,
        garmentIds: [garment.id, bottom.id], smoothHenley: false,
      }));
  }
  if (garment.model === 'carpenter-jeans') {
    if (!qualifiedCarpenter(garment)) fail('Unsupported carpenter construction.');
    const construction = carpenterContract.bottomConstructions[garment.id];
    const outers = carpenterContract.outerIds.flatMap(id => all.filter(item => item.id === id && item.model === 'short-sleeve'));
    const inners = carpenterContract.innerIds.flatMap(id => all.filter(item => item.id === id && item.model === 'long-sleeve'
      && item.neckline !== 'henley'));
    const looks = outers.flatMap(top => [
      { topId: top.id, bottomId: garment.id }, { topId: top.id, bottomId: garment.id, tuck: 'tucked' },
    ]);
    for (const inner of inners) {
      looks.push({ topId: inner.id, bottomId: garment.id, layered: true });
      for (const outer of outers) looks.push({ topId: inner.id, bottomId: garment.id, layered: true,
        shortSleeveColor: carpenterContract.outerColours[outer.id] });
    }
    for (const topId of carpenterContract.recipes.sweatshirt.topIds) {
      if (all.some(item => item.id === topId && item.model === 'sweatshirt')) looks.push({ topId, bottomId: garment.id });
    }
    return looks.map(outfit => {
      const top = all.find(item => item.id === outfit.topId);
      const layered = outfit.layered === true;
      const hem = layered ? null : top.model === 'sweatshirt' ? 'untucked' : outfit.tuck ?? 'untucked';
      const suffix = layered ? outfit.shortSleeveColor ?? 'reference' : outfit.tuck;
      const outerId = layered ? outers.find(item => carpenterContract.outerColours[item.id] === (outfit.shortSleeveColor ?? 'charcoal'))?.id : null;
      return {
        key: `${top.id}--${garment.id}${suffix ? `--${suffix}` : ''}`, outfit, hem,
        template: top.model === 'sweatshirt' ? carpenterContract.sweatshirtTemplateRoutes[top.id]
          : `carpenter-${construction}-${layered ? 'skater' : `half-${hem}`}`,
        garmentIds: [top.id, ...(outerId ? [outerId] : []), garment.id], smoothHenley: false,
      };
    });
  }
  if (garment.id === cargoDenim.id) {
    if (!qualifiedCargoDenim(garment)) fail('Unsupported cargo denim construction.');
    const looks = [];
    for (const top of all.filter(item => ['long-sleeve', 'short-sleeve'].includes(item.model))) {
      looks.push({ topId: top.id, bottomId: garment.id }, {
        topId: top.id, bottomId: garment.id, tuck: top.model === 'short-sleeve' ? 'tucked' : 'untucked',
      });
      if (top.model !== 'long-sleeve') continue;
      looks.push({ topId: top.id, bottomId: garment.id, layered: true });
      for (const outer of all.filter(item => item.model === 'short-sleeve')) {
        const colour = ({ 'charcoal-half-sleeve': 'charcoal', 'olive-half-sleeve': 'light-olive',
          'white-half-sleeve': 'cloud-white', 'sand-half-sleeve': 'warm-sand', 'navy-half-sleeve': 'navy-blue' })[outer.id] ?? `owned-${outer.id}`;
        if (colour === 'light-olive' && top.id !== 'white-tee' || colour === 'cloud-white' && top.id !== 'lilac-tee') continue;
        looks.push({ topId: top.id, bottomId: garment.id, layered: true, shortSleeveColor: colour });
      }
    }
    for (const outer of all.filter(item => qualifiedShacket(item) && item.id !== blueIvoryStyle.id
      && item.id !== oliveCheckStyle.garment.id)) for (const inner of all.filter(item => shacketStyle.innerIds.includes(item.id)
      && item.model === 'long-sleeve' && !item.texture && (item.neckline ?? 'crew') === 'crew')) {
      looks.push({ topId: inner.id, bottomId: garment.id, outerId: outer.id });
    }
    return looks.map(outfit => {
      const top = all.find(item => item.id === outfit.topId);
      const layered = outfit.layered || outfit.outerId;
      const hem = layered ? null : outfit.tuck ?? (top.model === 'short-sleeve' ? 'untucked' : 'tucked');
      const suffix = outfit.outerId ? `outer-${outfit.outerId}` : layered ? outfit.shortSleeveColor ?? 'reference' : outfit.tuck ?? '';
      const outerId = outfit.outerId ?? (layered ? ({ charcoal: 'charcoal-half-sleeve', 'light-olive': 'olive-half-sleeve',
        'cloud-white': 'white-half-sleeve', 'warm-sand': 'sand-half-sleeve', 'navy-blue': 'navy-half-sleeve' })[outfit.shortSleeveColor ?? 'charcoal']
        ?? outfit.shortSleeveColor.slice('owned-'.length) : undefined);
      const family = outfit.outerId ? shacketFamily(outfit.outerId) : layered ? top.neckline === 'henley' ? 'skater-henley' : 'skater'
        : `${top.model === 'short-sleeve' ? 'half' : top.neckline === 'henley' ? 'henley' : 'full'}-${hem}`;
      return { key: `${top.id}--${garment.id}${suffix ? `--${suffix}` : ''}`, outfit, hem, template: `${family}-cargo`,
        garmentIds: [top.id, ...(outerId ? [outerId] : []), garment.id], smoothHenley: top.neckline === 'henley' && !top.texture };
    });
  }
  if (garment.model === 'hoodie' || garment.model === 'cargo-jogger') {
    if (!qualifiedHoodieConstruction(garment)) fail('Unsupported Hoodie Fever construction.');
    return all.filter(top => qualifiedHoodieStyle.garmentIds.includes(top.id) && qualifiedHoodieConstruction(top))
      .flatMap(top => all.filter(bottom => qualifiedHoodieStyle.bottomIds.includes(bottom.id)
        && qualifiedHoodieConstruction(bottom)).map(bottom => ({
        key: `${top.id}--${bottom.id}`,
        outfit: { topId: top.id, bottomId: bottom.id }, hem: 'untucked',
        template: 'hoodie-untucked-cargo-jogger', garmentIds: [top.id, bottom.id], smoothHenley: false,
      }))).filter(recipe => recipe.garmentIds.includes(garment.id));
  }
  const bottoms = all.filter(item => item.category === 'bottom' && ['jeans', 'cargo'].includes(item.model));
  const shacketBottoms = bottoms.filter(bottom => (shacketStyle.bottomIds.includes(bottom.id) || qualifiedCargoDenim(bottom))
    && ['jeans', 'cargo'].includes(bottom.model));
  if (garment.model === 'shacket') return shacketBottoms.flatMap(bottom =>
    all.filter(inner => shacketStyle.innerIds.includes(inner.id) && inner.category === 'top'
      && inner.model === 'long-sleeve' && !inner.texture && (inner.neckline ?? 'crew') === 'crew').map(inner => ({
      key: `${inner.id}--${bottom.id}--outer-${garment.id}`,
      outfit: { topId: inner.id, bottomId: bottom.id, outerId: garment.id },
      hem: null, template: `${shacketFamily(garment.id)}-${bottom.model === 'jeans' ? 'jeans' : 'cargo'}`,
      garmentIds: [inner.id, garment.id, bottom.id], smoothHenley: false,
    })));
  const looks = [];
  for (const bottom of bottoms) {
    looks.push({ topId: garment.id, bottomId: bottom.id }, {
      topId: garment.id, bottomId: bottom.id, tuck: garment.model === 'short-sleeve' ? 'tucked' : 'untucked',
    });
    if (garment.model === 'short-sleeve') {
      for (const inner of all.filter(item => item.model === 'long-sleeve')) {
        if (bottom.id === cargoDenim.id && (garment.id === 'olive-half-sleeve' && inner.id !== 'white-tee'
          || garment.id === 'white-half-sleeve' && inner.id !== 'lilac-tee')) continue;
        const colour = bottom.id === cargoDenim.id ? ({
          'charcoal-half-sleeve': 'charcoal', 'olive-half-sleeve': 'light-olive', 'white-half-sleeve': 'cloud-white',
          'sand-half-sleeve': 'warm-sand', 'navy-half-sleeve': 'navy-blue',
        })[garment.id] : undefined;
        looks.push({ topId: inner.id, bottomId: bottom.id, layered: true, shortSleeveColor: colour ?? `owned-${garment.id}` });
        if (bottom.id === cargoDenim.id && colour === 'charcoal') looks.push({ topId: inner.id, bottomId: bottom.id, layered: true });
      }
    } else {
      looks.push({ topId: garment.id, bottomId: bottom.id, layered: true });
      for (const color of ['charcoal', 'warm-sand', 'navy-blue', ...all.filter(item => item.model === 'short-sleeve'
        && !['charcoal-half-sleeve', 'olive-half-sleeve', 'white-half-sleeve', 'sand-half-sleeve', 'navy-half-sleeve'].includes(item.id)).map(item => `owned-${item.id}`)]) {
        looks.push({ topId: garment.id, bottomId: bottom.id, layered: true, shortSleeveColor: color });
      }
      if (bottom.id === cargoDenim.id && ['white-tee', 'lilac-tee'].includes(garment.id)) {
        looks.push({ topId: garment.id, bottomId: bottom.id, layered: true,
          shortSleeveColor: garment.id === 'white-tee' ? 'light-olive' : 'cloud-white' });
      }
    }
  }
  if (garment.model === 'long-sleeve' && shacketStyle.innerIds.includes(garment.id)
    && !garment.texture && (garment.neckline ?? 'crew') === 'crew') {
    for (const outer of all.filter(item => item.category === 'outerwear' && item.model === 'shacket'
      && item.id !== blueIvoryStyle.id && item.id !== oliveCheckStyle.garment.id)) {
      for (const bottom of shacketBottoms) {
        looks.push({ topId: garment.id, bottomId: bottom.id, outerId: outer.id });
      }
    }
  }
  return looks.map(outfit => {
    const top = all.find(item => item.id === outfit.topId);
    const bottom = all.find(item => item.id === outfit.bottomId);
    const layered = outfit.layered === true || outfit.outerId !== undefined;
    const hem = layered ? null : outfit.tuck ?? (top.model === 'short-sleeve' ? 'untucked' : 'tucked');
    const suffix = outfit.outerId ? `outer-${outfit.outerId}` : layered ? outfit.shortSleeveColor ?? 'reference' : outfit.tuck ? outfit.tuck : '';
    const key = `${top.id}--${bottom.id}${suffix ? `--${suffix}` : ''}`;
    const family = outfit.outerId ? shacketFamily(outfit.outerId) : layered ? top.neckline === 'henley' ? 'skater-henley' : 'skater'
      : `${top.model === 'short-sleeve' ? 'half' : top.neckline === 'henley' ? 'henley' : 'full'}-${hem}`;
    const outerId = outfit.outerId ?? (layered ? ({ charcoal: 'charcoal-half-sleeve', 'light-olive': 'olive-half-sleeve',
      'cloud-white': 'white-half-sleeve', 'warm-sand': 'sand-half-sleeve', 'navy-blue': 'navy-half-sleeve' }[outfit.shortSleeveColor ?? 'charcoal']
      ?? outfit.shortSleeveColor.slice('owned-'.length)) : undefined);
    return { key, outfit, hem, template: `${family}-${bottom.model === 'jeans' ? 'jeans' : 'cargo'}`,
      garmentIds: [top.id, ...(outerId ? [outerId] : []), bottom.id], smoothHenley: top.neckline === 'henley' && !top.texture };
  });
}
export function validateManifest(manifest, owned) {
  fields(manifest, ['schemaVersion', 'mode', 'garment', 'ownership', 'publicSafe', 'sessionId', 'product', 'review', 'compositions'], 'manifest');
  if (![1, 2].includes(manifest.schemaVersion) || !['add', 'verify-existing'].includes(manifest.mode)
    || (manifest.schemaVersion === 2 && manifest.mode !== 'add') || manifest.publicSafe !== true) {
    fail('Use an explicit public-safe v1 add/rehearsal or v2 add request.');
  }
  fields(manifest.garment, ['id', 'name', 'category', 'color', 'family', 'detail', 'size', 'model', 'texture', 'neckline'], 'garment');
  const garment = manifest.garment;
  const shacket = garment.model === 'shacket';
  const hoodie = garment.model === 'hoodie' || garment.model === 'cargo-jogger';
  const cargo = garment.category === 'bottom' && qualifiedCargoDenim(garment);
  const carpenter = garment.model === 'carpenter-jeans';
  const mandarin = garment.model === mandarinStyle.model;
  const coloredShirt = garment.model === coloredShirtsStyle.garment.model;
  if (!idPattern.test(garment.id) || (shacket
    ? !qualifiedShacket(garment)
    : hoodie ? !qualifiedHoodieConstruction(garment) : carpenter ? !qualifiedCarpenter(garment)
      : mandarin ? !qualifiedMandarin(garment) : coloredShirt ? !qualifiedColoredShirt(garment) : cargo ? false
      : garment.category !== 'top' || !['long-sleeve', 'short-sleeve'].includes(garment.model))
    || !/^#[a-f0-9]{6}$/i.test(garment.color) || !['charcoal', 'white', 'sand', 'lilac', 'red', 'pink', 'brown', 'olive', 'grey', 'navy', 'blue', 'denim', 'black', 'maroon', 'green'].includes(garment.family)
    || (!shacket && !hoodie && !cargo && !carpenter && !mandarin && !coloredShirt && garment.texture !== undefined && !['waffle', 'vertical-rib'].includes(garment.texture))
    || (!shacket && !hoodie && !carpenter && !mandarin && !coloredShirt && garment.neckline !== undefined && !['crew', 'henley'].includes(garment.neckline))
    || (garment.model === 'short-sleeve' && garment.neckline === 'henley')) fail('Unsupported garment construction/palette. Never disguise a new garment type as an existing one.');
  for (const key of ['name', 'detail']) text(garment[key], key);
  if (garment.size !== null) text(garment.size, 'explicitly confirmed size');
  fields(manifest.ownership, ['confirmed', 'evidence'], 'ownership');
  if (manifest.ownership.confirmed !== true) fail('Explicit ownership is required.');
  text(manifest.ownership.evidence, 'ownership evidence');
  if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(manifest.sessionId)) fail('Actual preparing-session UUID is required.');
  const existing = owned.find(item => item.id === garment.id);
  if (manifest.mode === 'add' && existing) fail(`Duplicate owned garment: ${garment.id}.`);
  if (manifest.mode === 'verify-existing' && (!existing || JSON.stringify(existing) !== JSON.stringify(garment))) fail('Rehearsal must match the existing garment exactly.');
  fields(manifest.product, ['path', 'sha256', 'provenance'], 'product');
  if (!hashPattern.test(manifest.product.sha256)) fail('Missing product source hash.');
  text(manifest.product.provenance, 'real product provenance');
  const allowed = `onboarding/requests/${garment.id}/product.png`;
  if (manifest.product.path !== allowed && !(manifest.mode === 'verify-existing' && manifest.product.path === `public/editorial/garments/transparent/${garment.id}.webp`)) fail('Product must be the exact local public-safe request raster, not a URL or arbitrary path.');
  fields(manifest.review, ['reviewer', 'reviewed', 'notes', 'outputs'], 'visual review');
  text(manifest.review.reviewer, 'visual reviewer'); text(manifest.review.notes, 'visual findings');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(manifest.review.reviewed)) fail('Review date is required.');
  fields(manifest.review.outputs, ['opaque', 'transparent', 'outlined', 'templates'], 'reviewed output hashes');
  for (const name of ['opaque', 'transparent', 'outlined', 'templates']) if (!hashPattern.test(manifest.review.outputs[name])) fail(`Actual reviewed ${name} output hash is required; run draft preparation first.`);
  const expected = recipes(garment, owned);
  if (hoodie && expected.length !== (garment.model === 'hoodie' ? qualifiedHoodieStyle.bottomIds : qualifiedHoodieStyle.garmentIds).length) {
    fail('Hoodie Fever requires every explicitly owned partner in the same reviewed batch or registered inventory.');
  }
  if (!expected.length) fail('Unsupported construction: no qualified Actions recipes.');
  fields(manifest.compositions, expected.map(recipe => recipe.key), 'exact composition');
  if (Object.keys(manifest.compositions).length !== expected.length) {
    fail(manifest.schemaVersion === 1 ? 'Missing exact hem/inner/outer/bottom assessments.' : 'Missing exact hem/inner/outer/bottom recipes.');
  }
  for (const recipe of expected) {
    const composition = manifest.compositions[recipe.key];
    fields(composition, ['recommendation', 'assessment'], recipe.key);
    fields(composition.recommendation, ['title', 'mood', 'reason', 'score', 'status', 'principle', 'focalPoint'], 'recommendation');
    const recommendation = composition.recommendation;
    if (!['everyday', 'minimal', 'statement'].includes(recommendation.mood) || !['recommended', 'held'].includes(recommendation.status)
      || !Number.isInteger(recommendation.score) || recommendation.score < 0 || recommendation.score > 100) fail('Invalid separate recommendation disposition/rank.');
    for (const key of ['title', 'reason', 'principle', 'focalPoint']) text(recommendation[key], key);
    const assessment = composition.assessment;
    if (assessment === null && manifest.schemaVersion === 2 && recommendation.status === 'held' && recommendation.score === 0) continue;
    fields(assessment, ['points', 'note', 'version', 'reviewed', 'reviewer', 'evidence'], 'authored assessment');
    if (!Array.isArray(assessment.points) || assessment.points.length !== 5
      || assessment.points.some((point, index) => !Number.isInteger(point) || point < 0 || point > [30, 20, 20, 15, 15][index])) fail('Five authored rubric components are required.');
    for (const key of ['note', 'version', 'reviewer', 'evidence']) text(assessment[key], key);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(assessment.reviewed)) fail('Assessment review date is required.');
  }
  return expected;
}
export function request(id, base = root) {
  if (!idPattern.test(id)) fail('Invalid request ID.');
  const path = join(base, 'onboarding/requests', id, 'manifest.json');
  const manifest = read(path);
  let owned = inventory(base);
  const ledger = read(join(base, ledgerPath));
  const registered = ledger.entries.find(entry => entry.garment.id === id);
  if (registered) {
    if (registered.manifestSha256 !== digest(readFileSync(path))) fail('A published request is immutable; its source has changed.');
    return { manifest, registered, inventory: owned, recipes: recipes(manifest.garment, owned), manifestSha256: registered.manifestSha256 };
  }
  if (['hoodie', 'cargo-jogger'].includes(manifest.garment.model)) {
    const pending = [...qualifiedHoodieStyle.garmentIds, ...qualifiedHoodieStyle.bottomIds]
      .filter(partner => partner !== id && !owned.some(item => item.id === partner))
      .map(partner => {
        const path = join(base, 'onboarding/requests', partner, 'manifest.json');
        if (!existsSync(path)) fail(`Missing explicitly owned Hoodie Fever partner request: ${partner}.`);
        const value = read(path);
        if (value.garment?.id !== partner || value.mode !== 'add' || value.publicSafe !== true
          || value.ownership?.confirmed !== true || !qualifiedHoodieConstruction(value.garment)) {
          fail(`Unsupported or unconfirmed Hoodie Fever partner request: ${partner}.`);
        }
        return value.garment;
      });
    owned = [...owned, ...pending];
  }
  const expected = validateManifest(manifest, owned);
  if (manifest.garment.id !== id) fail('Request folder and garment ID differ.');
  const product = join(base, manifest.product.path);
  if (!realpathSync(product).startsWith(`${realpathSync(base)}${sep}`) || lstatSync(product).isSymbolicLink()
    || digest(readFileSync(product)) !== manifest.product.sha256) fail('Product source escaped its checkout or changed.');
  return { manifest, inventory: owned, recipes: expected, manifestSha256: digest(readFileSync(path)) };
}
function output(values) {
  for (const [key, value] of Object.entries(values)) if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${typeof value === 'string' ? value : JSON.stringify(value)}\n`);
}
function git(args, options = {}) {
  const result = spawnSync('git', args, { cwd: root, encoding: 'utf8', ...options });
  if (result.status !== 0) fail(`git ${args[0]} failed: ${result.stderr || result.error}`);
  return result.stdout.trimEnd();
}
function preparedEntries(directory) {
  return readdirSync(directory, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => {
    const directoryPath = join(directory, entry.name);
    const prepared = read(join(directoryPath, 'prepared.json'));
    const current = request(entry.name);
    if (prepared.status !== 'reviewed' || prepared.manifestSha256 !== current.manifestSha256) fail('Prepared package is unreviewed or belongs to different request bytes.');
    for (const [name, hash] of Object.entries(current.manifest.review.outputs)) {
      const file = name === 'templates' ? 'templates.json' : `${name}.webp`;
      if (digest(readFileSync(join(directoryPath, file))) !== hash) fail(`Prepared ${name} differs from reviewed bytes.`);
    }
    return { ...current, directory: directoryPath, prepared };
  });
}
export function validateBatch(packages, owned = inventory()) {
  const additions = packages.filter(entry => !entry.registered && entry.manifest.mode === 'add');
  const constructions = new Set(additions.map(entry => entry.manifest.garment.model));
  const hoodieBatch = [...constructions].every(model => ['hoodie', 'cargo-jogger'].includes(model));
  if (constructions.size > 1 && !hoodieBatch) {
    const independent = additions.every(({ manifest: { garment } }) =>
      qualifiedMandarin(garment) || qualifiedColoredShirt(garment) || qualifiedShacket(garment));
    if (!independent) fail('New garment constructions require separate runs so their cross-layer assessments can be reviewed against the updated inventory.');
    const combined = [...owned, ...additions.map(entry => entry.manifest.garment)];
    for (const { manifest } of additions) {
      const partners = combined.filter(garment => garment.id !== manifest.garment.id);
      const expected = validateManifest(manifest, partners);
      if (JSON.stringify(expected) !== JSON.stringify(recipes(manifest.garment, owned))) {
        fail(`Batch changes reviewed recipes for ${manifest.garment.id}; prepare complete cross-garment coverage first.`);
      }
    }
  }
  if (hoodieBatch && constructions.size) {
    const available = new Set([...owned.map(item => item.id), ...packages.map(entry => entry.manifest.garment.id)]);
    if ([...qualifiedHoodieStyle.garmentIds, ...qualifiedHoodieStyle.bottomIds].some(id => !available.has(id))) {
      fail('Incomplete Hoodie Fever batch: all new hoodie and jogger partner requests must be selected together.');
    }
    const compositions = new Map();
    for (const { manifest } of packages) for (const [key, composition] of Object.entries(manifest.compositions)) {
      const previous = compositions.get(key);
      if (previous && previous !== JSON.stringify(composition)) fail(`Conflicting shared Hoodie Fever assessment: ${key}.`);
      compositions.set(key, JSON.stringify(composition));
    }
  }
}
export function integrate(directory) {
  const packages = preparedEntries(directory);
  validateBatch(packages);
  const ledger = read(join(root, ledgerPath));
  const revisions = read(join(root, 'src/editorial-image-revisions.json'));
  const products = ['opaque', 'transparent', 'outlined'].map(kind => ({
    kind, path: kind === 'opaque' ? 'public/editorial/garments' : `public/editorial/garments/${kind}`,
  })).map(item => ({ ...item, manifest: read(join(root, item.path, 'manifest.json')) }));
  const changedPaths = [ledgerPath, generatedPath, 'src/editorial-image-revisions.json'];
  for (const entry of packages) {
    if (entry.registered || entry.manifest.mode === 'verify-existing') continue;
    const id = entry.manifest.garment.id;
    const metadataPath = `public/editorial/garments/sources/${id}-templates.json`;
    if (existsSync(join(root, metadataPath))) fail('Refusing to overwrite an existing template receipt.');
    copyFileSync(join(entry.directory, 'templates.json'), join(root, metadataPath));
    changedPaths.push(metadataPath);
    const sourcePath = `public/editorial/garments/sources/${id}-product.png`;
    if (existsSync(join(root, sourcePath))) fail('Refusing to overwrite an existing product source.');
    copyFileSync(join(root, entry.manifest.product.path), join(root, sourcePath));
    changedPaths.push(sourcePath);
    for (const product of products) {
      const target = `${product.path}/${id}.webp`;
      if (existsSync(join(root, target)) || product.manifest.garments.some(item => item.id === id)) fail('Refusing to overwrite historical product imagery.');
      copyFileSync(join(entry.directory, `${product.kind}.webp`), join(root, target));
      const hash = entry.manifest.review.outputs[product.kind];
      const source = product.kind === 'outlined' ? `../transparent/${id}.webp`
        : `${product.kind === 'opaque' ? '' : '../'}sources/${id}-product.png`;
      product.manifest.garments.push({ id, path: `${id}.webp`, sha256: hash, width: 600, height: 800,
        source, sourceSHA256: product.kind === 'outlined' ? entry.manifest.review.outputs.transparent : entry.manifest.product.sha256,
        ...(product.kind === 'transparent' ? { opaqueSourceSHA256: entry.manifest.review.outputs.opaque } : {}),
        method: entry.manifest.product.provenance, onboardingRequest: `onboarding/requests/${id}/manifest.json` });
      if (product.kind !== 'outlined') product.manifest.sources.push({
        path: source, sha256: entry.manifest.product.sha256, width: 600, height: 800,
        method: entry.manifest.product.provenance,
      });
      revisions[`garments/${product.kind === 'opaque' ? '' : `${product.kind}/`}${id}`] = hash.slice(0, 12);
      changedPaths.push(target, `${product.path}/manifest.json`);
    }
    ledger.entries.push({ garment: entry.manifest.garment, compositions: entry.manifest.compositions,
      manifestSha256: entry.manifestSha256, sessionId: entry.manifest.sessionId });
  }
  if (packages.some(entry => !entry.registered && entry.manifest.mode === 'add')) {
    save(join(root, ledgerPath), ledger); save(join(root, 'src/editorial-image-revisions.json'), revisions);
    for (const product of products) save(join(root, product.path, 'manifest.json'), product.manifest);
    writeFileSync(join(root, generatedPath), generatedEntriesSource(
      ledger.entries.map(({ garment, compositions }) => ({ garment, compositions })),
      readFileSync(join(root, generatedPath), 'utf8')));
  }
  save(join(root, '.local/onboarding-integration.json'), { schemaVersion: 1, baseSha: git(['rev-parse', 'HEAD']),
    ids: packages.map(entry => entry.manifest.garment.id), paths: [...new Set(changedPaths)],
    rehearsal: packages.every(entry => entry.manifest.mode === 'verify-existing') });
  return packages;
}
export function qualificationArgs(ids, domainWorkers) {
  if (domainWorkers !== undefined && !['1', '2'].includes(domainWorkers)) fail('--domain-workers must be 1 or 2; only domain-test concurrency changes.');
  return [join(root, 'scripts/check-garment-onboarding.mjs'), ...ids.flatMap(id => ['--garment', id]),
    ...(domainWorkers ? ['--domain-workers', domainWorkers] : [])];
}
function main(args) {
  const [command, ...rest] = args;
  const { values } = parseArgs({ args: rest, options: { request: { type: 'string' }, prepared: { type: 'string' }, 'domain-workers': { type: 'string' } } });
  if (values['domain-workers'] !== undefined && command !== 'check') fail('--domain-workers is supported only by check.');
  if (command === 'describe') {
    console.log(JSON.stringify(request(values.request))); return;
  }
  if (command === 'plan') {
    const ids = values.request ? values.request.split(',').map(id => id.trim())
      : readdirSync(join(root, 'onboarding/requests'), { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name);
    if (ids.some(id => !idPattern.test(id)) || new Set(ids).size !== ids.length) fail('Select unique request IDs separated by commas; empty entries are not allowed.');
    ids.sort();
    const pending = ids.map(id => request(id)).filter(entry => !entry.registered);
    validateBatch(pending);
    const selected = pending.map(entry => entry.manifest.garment.id);
    const rehearsal = pending.length > 0 && pending.every(entry => entry.manifest.mode === 'verify-existing');
    if (pending.some(entry => entry.manifest.mode === 'verify-existing') && !rehearsal) fail('Do not mix rehearsal and publication packages.');
    output({ matrix: { id: selected }, ids: selected, has_requests: String(selected.length > 0), rehearsal: String(rehearsal) });
    console.log(JSON.stringify({ ids: selected, rehearsal, baseSha: git(['rev-parse', 'HEAD']) })); return;
  }
  if (!values.prepared) fail('--prepared is required.');
  const directory = resolve(values.prepared);
  if (command === 'integrate') {
    console.log(JSON.stringify({ integrated: integrate(directory).map(entry => entry.manifest.garment.id) })); return;
  }
  const packages = preparedEntries(directory);
  if (!packages.length) fail('No prepared packages.');
  if (command === 'check') {
    if (!process.env.npm_execpath) fail('Invoke qualification through npm run onboarding:action -- check --prepared <directory>.');
    const ids = packages.map(entry => entry.manifest.garment.id);
    const child = spawnSync(process.execPath, qualificationArgs(ids, values['domain-workers']), { cwd: root, stdio: 'inherit' });
    if (child.status !== 0) fail('Scoped garment qualification failed.');
    const integration = read(join(root, '.local/onboarding-integration.json'));
    integration.qualified = true;
    integration.diff = digest(git(['diff', '--binary', 'HEAD']));
    integration.assets = Object.fromEntries(integration.paths.map(path => [path, digest(readFileSync(join(root, path)))]));
    integration.artifactFiles = Object.fromEntries(files(join(root, 'dist')).map(path =>
      [relative(join(root, 'dist'), path).split(sep).join('/'), digest(readFileSync(path))]));
    save(join(root, '.local/onboarding-integration.json'), integration); return;
  }
  if (command === 'publish') {
    if (process.env.GITHUB_ACTIONS !== 'true' || process.env.GITHUB_REPOSITORY !== 'Zanark/Valet-de-chambre'
      || process.env.GITHUB_REF !== 'refs/heads/main') fail('Publishing is restricted to this repository trusted-main Actions run.');
    const integration = read(join(root, '.local/onboarding-integration.json'));
    if (!integration.qualified || integration.rehearsal || integration.baseSha !== git(['rev-parse', 'HEAD'])
      || integration.diff !== digest(git(['diff', '--binary', 'HEAD']))
      || Object.entries(integration.assets).some(([path, hash]) => digest(readFileSync(join(root, path))) !== hash)) fail('Publication requires unchanged qualified integration.');
    if (!integration.artifactFiles?.['index.html'] || Object.values(integration.artifactFiles).some(hash => !hashPattern.test(hash))) {
      fail('Publication requires the qualified distribution manifest captured before source publication.');
    }
    const auth = ['-c', 'credential.helper=', '-c', 'credential.helper=!gh auth git-credential'];
    const remote = git([...auth, 'ls-remote', 'origin', 'refs/heads/main']).split(/\s/)[0];
    if (remote !== integration.baseSha) fail('main advanced during preparation; rerun against current main. No force push or stale deployment.');
    const changed = git(['status', '--porcelain', '--untracked-files=all']).split('\n').filter(Boolean).map(line => line.slice(3).replaceAll('\\', '/'));
    if (changed.some(path => !integration.paths.includes(path))) fail('Unexpected changed files; refusing broad staging.');
    git(['add', '--', ...integration.paths]);
    const sessions = [...new Set(packages.map(entry => entry.manifest.sessionId))];
    const message = `Onboard ${integration.ids.join(', ')} through reviewed asset packages\n\nCo-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>\n${sessions.map(id => `Copilot-Session: ${id}`).join('\n')}\nOnboarding-Run: https://github.com/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`;
    git(['-c', 'user.name=Zanark', '-c', 'user.email=zanarkdev@gmail.com', 'commit', '-m', message]);
    git([...auth, 'push', 'origin', 'HEAD:refs/heads/main']);
    const sourceSha = git(['rev-parse', 'HEAD']);
    if (git([...auth, 'ls-remote', 'origin', 'refs/heads/main']).split(/\s/)[0] !== sourceSha) fail('Published source readback differs.');
    output({ source_sha: sourceSha });
    save(join(root, '.local/onboarding-publication.json'), { schemaVersion: 1, sourceSha, ids: integration.ids, sourcePublished: true,
      deploymentTriggered: false, publicSiteVerified: false, run: process.env.GITHUB_RUN_ID,
      artifactFiles: integration.artifactFiles });
    console.log(`Published ${sourceSha}; Pages deployment is a separate job.`); return;
  }
  fail(`Unknown onboarding command: ${command}`);
}
function files(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isSymbolicLink()) fail('Artifact symlinks are not allowed.');
    return entry.isDirectory() ? files(path) : [path];
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
