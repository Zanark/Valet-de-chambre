import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function domainArgs(workers = '2') {
  if (!['1', '2'].includes(workers)) throw new Error('VALET_DOMAIN_WORKERS must be 1 or 2.');
  return ['run', `--maxWorkers=${workers}`, '--dir', 'tests',
    'wardrobe.test.ts', 'life.test.ts', 'wardrobe-insights.test.ts', 'spending.test.ts',
    'graphic-tees.test.ts', 'graphic-tees-integration.test.ts', 'deep-black-straight-jeans.test.ts', 'sand-jogger-data.test.ts', 'deep-black-carpenter.test.ts', 'collared-shirts-data.test.ts', 'collared-shirts.test.ts', 'carpenter-extension.test.ts', 'mandarin-style.test.ts', 'colored-shirts.test.ts', 'olive-check-style.test.ts', 'outfit-preview.test.ts', 'style-selection.test.ts', 'solid-oversized-tees.test.ts', 'polo-wardrobe.test.ts', 'traditional-wear.test.ts', 'supplied-traditional-preview.test.ts', 'business-casual-braces.test.ts', 'collection-filter-wardrobe.test.ts',
    'inventory-only-wardrobe.test.ts', 'sweatpants.test.ts', 'mehendi-preview.test.ts'];
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  const vitest = join(dirname(createRequire(import.meta.url).resolve('vitest/package.json')), 'vitest.mjs');
  const args = [...domainArgs(process.env.VALET_DOMAIN_WORKERS), ...process.argv.slice(2)];
  console.log(`Domain test concurrency: ${args[1]}. Test time limits unchanged.`);
  const result = spawnSync(process.execPath, [vitest, ...args], { stdio: 'inherit' });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}
