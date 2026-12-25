const repository = 'Zanark/Valet-de-chambre';
const runUrl = `https://github.com/${repository}/actions/runs/`;
const deploymentsUrl = `https://api.github.com/repos/${repository}/deployments`;
const pagesUrl = 'https://zanark.github.io/Valet-de-chambre/';

type ReleaseDate = { kind: 'deployed' | 'built'; date: Date };

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function utcDate(value: unknown): Date | null {
  if (typeof value !== 'string') return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  const iso = date.toISOString();
  return value === iso || value === iso.replace(/\.000Z$/, 'Z') ? date : null;
}

async function fetchJson(url: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(url, {
    signal, credentials: 'omit', redirect: 'error', cache: 'no-cache', referrerPolicy: 'no-referrer',
  });
  if (!response.ok) throw new Error('Release evidence is unavailable.');
  return response.json();
}

export async function readReleaseDate(): Promise<ReleaseDate | null> {
  let fallback: ReleaseDate | null = null;
  try {
    const signal = AbortSignal.timeout(5000);
    const release = record(await fetchJson(`${import.meta.env.BASE_URL}release-status.json`, signal));
    if (!release) return null;
    const { sourceSha, workflowUrl } = release;
    const built = utcDate(release.builtAt);
    if (!built || typeof sourceSha !== 'string' || !/^[0-9a-f]{40}$/.test(sourceSha) ||
      typeof workflowUrl !== 'string' || !workflowUrl.startsWith(runUrl) ||
      !/^\d+$/.test(workflowUrl.slice(runUrl.length))) return null;
    fallback = { kind: 'built', date: built };

    // The Pages artifact is frozen before deployment. Match the served build's
    // source and workflow, not the newest deployment or mutable updated_at.
    const jobUrl = `${workflowUrl}/job/`;
    const deployments = await fetchJson(`${deploymentsUrl}?environment=github-pages&sha=${sourceSha}&per_page=5`, signal);
    if (!Array.isArray(deployments)) return fallback;
    for (const value of deployments.slice(0, 5)) {
      const deployment = record(value);
      if (deployment?.sha !== sourceSha || deployment.environment !== 'github-pages' ||
        typeof deployment.id !== 'number' || !Number.isSafeInteger(deployment.id) || deployment.id < 1) continue;
      const created = utcDate(deployment.created_at);
      if (!created || created < built) continue;
      const statuses = await fetchJson(`${deploymentsUrl}/${deployment.id}/statuses`, signal);
      if (!Array.isArray(statuses)) continue;
      for (const entry of statuses) {
        const status = record(entry);
        if (status?.state !== 'success' || status.environment !== 'github-pages' ||
          status.environment_url !== pagesUrl || typeof status.log_url !== 'string' ||
          !status.log_url.startsWith(jobUrl) || !/^\d+$/.test(status.log_url.slice(jobUrl.length))) continue;
        const date = utcDate(status.created_at);
        if (date && date >= created) return { kind: 'deployed', date };
      }
    }
  } catch {
    // A rate limit, missing file or offline browser cannot establish a deploy.
  }
  return fallback;
}
