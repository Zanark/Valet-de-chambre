import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function releaseStatus(env, now = new Date()) {
  if (env.GITHUB_REPOSITORY !== 'Zanark/Valet-de-chambre' || env.GITHUB_REF !== 'refs/heads/main'
    || !/^[a-f0-9]{40}$/.test(env.GITHUB_SHA ?? '') || !/^\d+$/.test(env.GITHUB_RUN_ID ?? '')
    || !['minimal', 'full'].includes(env.RELEASE_VERIFICATION)) {
    throw new Error('Release status requires an exact trusted-main Actions source and explicit verification lane.');
  }
  return {
    sourceSha: env.GITHUB_SHA,
    verification: env.RELEASE_VERIFICATION === 'minimal' ? 'minimal-tests' : 'full-suite',
    qualification: env.RELEASE_VERIFICATION === 'minimal'
      ? 'Build, Collection thumbnail gate and non-garment checks; full garment and browser tests are not a publication gate.'
      : 'Published after Website validation, build, the Collection thumbnail gate, domain tests and all release browser cases pass. Only the explicitly local visual audits are excluded; see docs/RELEASE-GATES.md.',
    builtAt: now.toISOString(),
    workflowUrl: `https://github.com/Zanark/Valet-de-chambre/actions/runs/${env.GITHUB_RUN_ID}`,
  };
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  writeFileSync(resolve('public', 'release-status.json'), JSON.stringify(releaseStatus(process.env), null, 2) + '\n');
}
