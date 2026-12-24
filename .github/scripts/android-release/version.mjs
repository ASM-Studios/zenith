const releaseTag = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const highestVersionCode = 2_100_000_000;
const partsPerStep = 1000;

export function androidVersion(tag) {
  const match = releaseTag.exec(tag);
  if (match === null) {
    throw new Error(`Release tag ${JSON.stringify(tag)} is not vMAJOR.MINOR.PATCH, such as v1.4.2.`);
  }
  const [major, minor, patch] = match.slice(1).map(Number);
  if (minor >= partsPerStep || patch >= partsPerStep) {
    throw new Error(`Release tag ${tag} has a minor or patch number above ${partsPerStep - 1}.`);
  }
  const versionCode = (major * partsPerStep + minor) * partsPerStep + patch;
  if (versionCode < 1 || versionCode > highestVersionCode) {
    throw new Error(`Release tag ${tag} gives versionCode ${versionCode}, outside 1 to ${highestVersionCode}.`);
  }
  return { versionName: `${major}.${minor}.${patch}`, versionCode };
}
