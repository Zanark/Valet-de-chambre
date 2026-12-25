const snapshotIgnores = /^(?:config\/garment-spending\.json$|docs\/|TODO\/|onboarding\/requests\/)/;

// If the comparison might be truncated, prefer a refresh over relying on a path-filtered run.
export const needsConfigDeploy = files => !files || files.length >= 300
  || files.every(({ filename, previous_filename: previous }) => snapshotIgnores.test(filename) && (!previous || snapshotIgnores.test(previous)));
