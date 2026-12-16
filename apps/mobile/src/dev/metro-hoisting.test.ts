import { describe, expect, it } from 'vitest';
import lockfile from '../../../../package-lock.json' with { type: 'json' };

const installedPaths = Object.keys(lockfile.packages);

describe('packages that react-native imports at runtime', () => {
  it.each(['@react-native/normalize-colors', '@react-native/asset-utils'])(
    'installs %s at the root of node_modules, where Metro looks',
    (name) => {
      expect(installedPaths).toContain(`node_modules/${name}`);
    },
  );
});
