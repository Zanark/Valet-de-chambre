import { createHash, randomUUID } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
export const toolsTitle = 'automatic tools contain neither questionnaires nor repeated optional maintenance forms';
export const toolsTitles = [toolsTitle, ...[1440, 390].map(width =>
  `photos and backup have exclusive Tools workspaces and retain unsubmitted drafts at ${width}px`)];
const toolsGrep = `(?:^|\\s)(?:${toolsTitles.join('|')})(?:\\s@|$)`;

export function options(args) {
  const { values } = parseArgs({
    args,
    options: { garment: { type: 'string', multiple: true }, full: { type: 'boolean', default: false },
      'domain-workers': { type: 'string' } },
  });
  if (!values.garment?.length || values.garment.some(id => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) ||
      new Set(values.garment).size !== values.garment.length) {
    throw new Error('Use npm run onboarding:check -- --garment <stable-id> [--garment <stable-id> ...] [--full]; IDs must be unique.');
  }
  if (values['domain-workers'] !== undefined && !['1', '2'].includes(values['domain-workers'])) {
    throw new Error('--domain-workers must be 1 or 2; only domain-test concurrency changes.');
  }
  return values;
}

export function plan({ garment, full }) {
  const garments = Array.isArray(garment) ? garment : [garment];
  const stages = [
    { name: 'build', npm: ['run', 'build'] },
    { name: 'domain', npm: ['test'] },
    { name: 'environment', grep: 'missing raster assets and blocked legacy storage remain explicit and usable' },
    { name: 'garment', grep: `@onboarding-inventory|(?:^|\\s)(?:${garments.join('|')}) onboarding\\b`, grepInvert: toolsGrep },
    { name: 'tools', grep: toolsGrep, requiredTitles: toolsTitles },
  ];
  if (full) stages.push({ name: 'complete' });
  return stages;
}

export function browserArgs(stage, run) {
  return ['run', 'test:e2e', '--', '--max-failures=1', '--reporter=line,json',
    '--output', join(run, `${stage.name}-artifacts`),
    ...(stage.grep ? ['--grep', stage.grep] : []),
    ...(stage.grepInvert ? ['--grep-invert', stage.grepInvert] : [])];
}

function specs(suite) {
  return [...(suite.specs ?? []), ...(suite.suites ?? []).flatMap(specs)];
}

export function verifyReport(report, garment, requiredTitles = []) {
  const selected = specs(report);
  const tests = selected.flatMap(spec => spec.tests ?? []);
  if (report.errors?.length || !tests.length || selected.some(spec => !spec.tests?.length) || tests.some(test =>
    test.expectedStatus !== 'passed' || test.results?.length !== 1 ||
    test.results[0].status !== 'passed' || test.results[0].retry !== 0)) {
    throw new Error('Browser report is missing, incomplete, failed, skipped or retried; qualification is blocked.');
  }
  for (const id of garment ? (Array.isArray(garment) ? garment : [garment]) : []) {
    if (!selected.some(spec => spec.title.startsWith(`${id} onboarding `))) {
      throw new Error(`No exact ${id} onboarding case ran. Add its focused regression before qualification.`);
    }
  }
  for (const title of [requiredTitles].flat()) {
    if (!selected.some(spec => spec.title === title)) {
      throw new Error(`Required browser case did not run: ${title}`);
    }
  }
  return tests.length;
}

export function createReceipt(settings, inputSha256, startedAt = new Date().toISOString()) {
  return {
    schemaVersion: 2, garment: settings.garment.length === 1 ? settings.garment[0] : null,
    garments: [...settings.garment], scope: 'garment-integration',
    mode: settings.full ? 'full-audit' : 'local', startedAt, status: 'running',
    localIntegrationPassed: false, fullSuitePassed: false,
    deliveryVerified: false, sourcePublished: false, deploymentTriggered: false, publicSiteVerified: false,
    node: process.version, browser: process.env.CI ? 'chromium' : 'msedge',
    browserPort: Number(process.env.VALET_TEST_PORT ?? 4178),
    domainWorkers: settings['domain-workers'] ? Number(settings['domain-workers']) : null,
    inputSha256, stages: plan(settings).map(stage => ({ ...stage, status: 'not-run' })),
  };
}

export function runDirectory(garments) {
  const label = garments.length === 1 ? garments[0] : `batch-${garments.join('-')}`;
  const scope = label.length <= 100 ? label
    : `batch-${garments.length}-${createHash('sha256').update(JSON.stringify(garments)).digest('hex').slice(0, 16)}`;
  return join(root, '.local', 'garment-onboarding', scope, 'checks',
    `${new Date().toISOString().replace(/[:.]/g, '-')}-${process.pid}-${randomUUID()}`);
}

export function runStages(stages, execute, save) {
  for (const stage of stages) {
    stage.startedAt = new Date().toISOString();
    const start = performance.now();
    stage.status = 'running';
    save();
    try {
      execute(stage);
      stage.status = 'passed';
    } catch (error) {
      stage.status = 'failed';
      stage.error = String(error);
      throw error;
    } finally {
      stage.durationMs = performance.now() - start;
      save();
    }
  }
}

function fingerprint() {
  const files = [];
  function collect(directory) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) collect(path);
      else if (entry.isFile()) files.push(path);
      else throw new Error(`Unexpected non-file qualification input: ${path}`);
    }
  }
  for (const directory of ['src', 'tests', 'public', 'scripts']) collect(join(root, directory));
  for (const name of readdirSync(root)) {
    if (/^(package(-lock)?\.json|playwright\.config\..+|vite\.config\..+|tsconfig.*\.json|index\.html)$/.test(name)) {
      files.push(join(root, name));
    }
  }
  const hash = createHash('sha256');
  for (const path of files.sort()) {
    const name = relative(root, path).split(sep).join('/');
    const digest = createHash('sha256').update(readFileSync(path)).digest('hex');
    hash.update(`${name}\0${digest}\n`);
  }
  return hash.digest('hex');
}

function main(args) {
  const settings = options(args);
  if (!process.env.npm_execpath) throw new Error('Invoke through npm run onboarding:check.');
  const start = performance.now();
  const startedAt = new Date().toISOString();
  const run = runDirectory(settings.garment);
  mkdirSync(run, { recursive: true });
  const receipt = createReceipt(settings, fingerprint(), startedAt);
  const save = () => writeFileSync(join(run, 'receipt.json'), `${JSON.stringify(receipt, null, 2)}\n`);
  // Never reuse an unrelated server or let LIVE_URL redirect source qualification.
  const env = { ...process.env, LIVE_URL: '', VALET_TEST_BUILD: '1', VALET_ONBOARDING_IDS: settings.garment.join(',') };
  try {
    runStages(receipt.stages, stage => {
      console.log(`\nOnboarding: ${stage.name}`);
      const report = join(run, `${stage.name}.json`);
      if (!stage.npm) {
        stage.report = report;
        stage.artifacts = join(run, `${stage.name}-artifacts`);
      }
      const args = [process.env.npm_execpath, ...(stage.npm ?? browserArgs(stage, run))];
      const result = spawnSync(process.execPath, args, {
        cwd: root, stdio: 'inherit',
        env: { ...env, PLAYWRIGHT_JSON_OUTPUT_FILE: report,
          ...(stage.name === 'domain' ? { VALET_DOMAIN_WORKERS: settings['domain-workers'] ?? '2' } : {}) },
      });
      stage.exitCode = result.status;
      if (result.error) throw result.error;
      if (result.status !== 0) throw new Error(`${stage.name} exited ${result.status}; later stages were not run.`);
      if (!stage.npm) {
        stage.tests = verifyReport(JSON.parse(readFileSync(report, 'utf8')),
          stage.name === 'garment' ? settings.garment : undefined, stage.requiredTitles);
      }
    }, save);
    if (fingerprint() !== receipt.inputSha256) {
      throw new Error('Qualification inputs changed during this run. Do not reuse its pass.');
    }
    receipt.status = settings.full ? 'full-suite-passed' : 'local-integration-passed';
    receipt.localIntegrationPassed = true;
    receipt.fullSuitePassed = settings.full;
  } catch (error) {
    receipt.status = 'failed';
    receipt.error = String(error);
    console.error(receipt.error);
    process.exitCode = 1;
  } finally {
    receipt.finishedAt = new Date().toISOString();
    receipt.durationMs = performance.now() - start;
    save();
    console.log(`\n${receipt.status}; receipt: ${join(run, 'receipt.json')}`);
    console.log('Local evidence only. Authorized commit/push and deployment trigger are separate; public-site verification is follow-up.');
    if (!settings.full) console.log('Optional broad audit (--full) was not run; unrelated wallpaper/native optical checks do not block routine garment integration.');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2));
}
