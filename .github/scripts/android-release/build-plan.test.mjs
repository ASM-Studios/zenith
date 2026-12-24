import { describe, expect, it } from 'vitest';
import { planBuild } from './build-plan.mjs';

describe('planBuild', () => {
  it('plans a signed APK named after the version for a release', () => {
    expect(planBuild({ eventName: 'release', tag: 'v1.4.2', signingReady: true })).toEqual({
      versionName: '1.4.2',
      versionCode: 1_004_002,
      signed: true,
      apkName: 'zenith-1.4.2.apk',
    });
  });

  it('refuses a release when the signing secrets are missing', () => {
    expect(() => planBuild({ eventName: 'release', tag: 'v1.4.2', signingReady: false })).toThrow(
      'ANDROID_KEYSTORE_BASE64',
    );
  });

  it('refuses a release whose tag is malformed', () => {
    expect(() => planBuild({ eventName: 'release', tag: 'latest', signingReady: true })).toThrow(
      'is not vMAJOR.MINOR.PATCH',
    );
  });

  it.each([true, false])('signs a manual build only when the secrets exist (%s)', (signingReady) => {
    expect(planBuild({ eventName: 'workflow_dispatch', tag: '', signingReady })).toEqual({
      versionName: '0.0.0-manual',
      versionCode: 1,
      signed: signingReady,
      apkName: 'zenith-manual.apk',
    });
  });
});
