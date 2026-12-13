import { describe, expect, it } from 'vitest';
import bundledByExpoGo from 'expo/bundledNativeModules.json' with { type: 'json' };
import manifest from '../../package.json' with { type: 'json' };

const asyncStorage = '@react-native-async-storage/async-storage';

describe('native modules of Expo Go', () => {
  it('keeps AsyncStorage on the version that Expo Go bundles', () => {
    expect(manifest.dependencies[asyncStorage]).toBe(bundledByExpoGo[asyncStorage]);
  });
});
