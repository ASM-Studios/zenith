import { androidVersion } from './version.mjs';

const manualVersion = { versionName: '0.0.0-manual', versionCode: 1 };

export function planBuild({ eventName, tag, signingReady }) {
  if (eventName !== 'release') {
    return { ...manualVersion, signed: signingReady, apkName: 'zenith-manual.apk' };
  }
  const version = androidVersion(tag);
  if (!signingReady) {
    throw new Error(
      'A release APK needs the secrets ANDROID_KEYSTORE_BASE64 and ANDROID_KEYSTORE_PASSWORD. See docs/android-release.md, then re-run this workflow.',
    );
  }
  return { ...version, signed: true, apkName: `zenith-${version.versionName}.apk` };
}
