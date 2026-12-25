// Keep this in step with Snapshot's push.paths-ignore.
const snapshotIgnores = /^(?:config\/owner-profile\.json$|docs\/|TODO\/|onboarding\/requests\/)/;
export const needsConfigDeploy = files => !files || !files.some(({ filename }) => !snapshotIgnores.test(filename));
