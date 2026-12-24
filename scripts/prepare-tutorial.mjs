import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import navigation from '../src/navigation.json' with { type: 'json' };
import { tutorialSteps } from '../src/tutorial-data.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const escape = text => String(text).replace(/[&<>"']/g, value => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[value]);

export function tutorialPackage(catalogue, steps, revision) {
  const ids = new Set();
  for (const step of steps) {
    if (!step.id || ids.has(step.id)) throw new Error(`Duplicate or missing tutorial ID: ${step.id}`);
    ids.add(step.id);
    if (!Object.hasOwn(catalogue.main, step.view) || !step.target || !step.title || typeof step.guide !== 'string' || step.guide.trim().length < 40) {
      throw new Error(`Incomplete tutorial: ${step.id}`);
    }
    if (step.panel && !Object.hasOwn(catalogue.panels, step.panel)) throw new Error(`Unknown panel: ${step.panel}`);
    if (step.tool && !Object.hasOwn(catalogue.tools, step.tool)) throw new Error(`Unknown tool: ${step.tool}`);
  }
  for (const [kind, field] of [['main', 'view'], ['panels', 'panel'], ['tools', 'tool']]) {
    for (const [id, content] of Object.entries(catalogue[kind])) {
      if (!content.label || typeof content.guide !== 'string' || content.guide.trim().length < 40 ||
          !steps.some(step => step[field] === id && step.guide === content.guide)) {
        throw new Error(`Missing authored tutorial coverage for ${kind}/${id}`);
      }
    }
  }
  return { format: 'valet-guided-tutorial', version: 1, sourceRevision: revision, steps };
}

if (path.resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
  const guide = tutorialPackage(navigation, tutorialSteps, revision);
  const sources = ['src/navigation.json', 'src/tutorial-data.ts', 'src/tutorial.ts', 'src/tutorial.css',
    'src/main.ts', 'src/tools.ts', 'src/editorial-ui.ts', 'src/editorial-ui.css', 'scripts/prepare-tutorial.mjs'];
  guide.sources = Object.fromEntries(sources.map(file => [file, createHash('sha256').update(readFileSync(path.join(root, file))).digest('hex')]));
  const output = path.join(root, '.local', 'tutorial-package');
  mkdirSync(output, { recursive: true });
  writeFileSync(path.join(output, 'tutorial.json'), JSON.stringify(guide, null, 2) + '\n');
  writeFileSync(path.join(output, 'tutorial.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>VALET de CHAMBRE - Guided tutorial</title><style>body{max-width:48rem;margin:3rem auto;padding:0 1rem;font:18px/1.7 Georgia,serif;color:#222;background:#f8f6f0}nav{font:16px/1.8 system-ui}section{margin:3rem 0}code{overflow-wrap:anywhere}a{color:#315d50}</style><h1>VALET de CHAMBRE</h1><h2>Guided tutorial</h2><p>Prepared from source <code>${escape(revision)}</code>. This offline reading companion performs no wardrobe actions. The website contains the interactive guide.</p><nav aria-label="Tutorial topics">${guide.steps.map(step => `<a href="#${escape(step.id)}">${escape(step.title)}</a><br>`).join('')}</nav>${guide.steps.map(step => `<section id="${escape(step.id)}"><h2>${escape(step.title)}</h2><p>${escape(step.guide)}</p><a href="#">Back to topics</a></section>`).join('')}</html>`);
  console.log(`Prepared ${guide.steps.length} source-bound tutorial steps in ${output}. Browser qualification is separate.`);
}
