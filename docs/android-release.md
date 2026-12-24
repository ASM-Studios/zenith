# Android release

The `Android APK` workflow (`.github/workflows/android-apk.yml`) builds the app with `expo prebuild` and Gradle on a GitHub runner. It needs no Expo account and no paid service.

| Trigger | Result |
| --- | --- |
| A release is published | `zenith-<version>.apk` and `zenith-<version>.apk.sha256` attached to the release, signed with the release key |
| Manual run, signing secrets set | `zenith-manual.apk` in the `zenith-signed` artifact, signed with the release key |
| Manual run, no signing secrets | `zenith-test-debug-signed.apk` in the `zenith-test-debug-signed` artifact only |

Every run also keeps the `zenith-test-debug-signed` artifact, which is the APK before signing. Artifacts are deleted after 7 days. A manual run never touches a release.

## Publish a release

1. Create the [signing secrets](#create-the-signing-secrets) once. Without them the release run stops before the build and attaches nothing.
2. Check that the commit to release contains `.github/workflows/android-apk.yml`: GitHub runs the workflow of the tagged commit.
3. Publish a release with a new tag such as `v1.4.2`, from the Releases page or with `gh release create v1.4.2 --target master --generate-notes`. A draft starts nothing until it is published. A release created by another workflow with `GITHUB_TOKEN` starts nothing either.
4. Wait for the `Android APK` run, then check that the release carries the APK and its checksum.

When the run failed for a missing secret, add the secret and re-run the failed run.

## Version rule

The tag gives both Android versions, and `apps/mobile/app.json` is changed on the runner only.

- The tag is `vMAJOR.MINOR.PATCH`, with no leading zero and no suffix. Anything else, such as `1.4.2` or `v1.4.2-rc.1`, fails the run. A pre-release needs a plain version number too.
- `versionName` is `MAJOR.MINOR.PATCH`.
- `versionCode` is `MAJOR * 1000000 + MINOR * 1000 + PATCH`, so `v1.4.2` gives `1004002`. `MINOR` and `PATCH` stop at 999, which makes every later version a higher code, and the code must be from 1 to 2100000000, the range Google Play accepts.
- A manual run uses `0.0.0-manual` and code 1.

Android refuses to install a lower `versionCode` over a higher one, so uninstall the app before going back to an older version.

## Create the signing secrets

Android installs an update only when it is signed with the same key as the installed app. Create one key, keep it for the life of the app, and never commit it.

1. Create the keystore outside the repository. `keytool` comes with any JDK and asks for the password. Use a long random one: GitHub drops any job output that contains a secret, so a short word such as `zenith` would break the run.

   ```sh
   keytool -genkeypair -v -storetype PKCS12 -keystore ~/zenith-release.keystore -alias zenith -keyalg RSA -keysize 4096 -validity 10000
   ```

2. Add two repository secrets, in Settings, Secrets and variables, Actions, or with `gh`, which asks for the password:

   ```sh
   base64 < ~/zenith-release.keystore | tr -d '\n' | gh secret set ANDROID_KEYSTORE_BASE64
   gh secret set ANDROID_KEYSTORE_PASSWORD
   ```

   | Secret | Value |
   | --- | --- |
   | `ANDROID_KEYSTORE_BASE64` | The keystore file, encoded in base64 |
   | `ANDROID_KEYSTORE_PASSWORD` | The password of the keystore, which is also the password of its key |

   The keystore must hold exactly one key, as the command above creates. Its alias is not needed.

3. Back up the keystore and its password in a password manager. If they are lost, users must uninstall the app before they can install a newer one.
4. Run the `Android APK` workflow by hand from the Actions tab. The `Sign the APK` job proves that the secrets work, and prints the SHA-256 digest of the certificate, which is public.

Only the `Sign the APK` job reads the secret values. It runs no npm or Gradle code, deletes the keystore when signing ends, and refuses a keystore that holds the public Android debug key. The job that can write to the release never sees the key.

## Install the APK

The APK runs on Android 7 and newer.

1. Download `zenith-<version>.apk` from the release page, on the phone.
2. To check the download on a computer, put the `.sha256` file next to it and run `sha256sum -c zenith-<version>.apk.sha256`.
3. Open the file and allow the browser or file manager to install unknown apps when Android asks. From a computer, `adb install -r zenith-<version>.apk` does the same over USB.
4. Open the app, go to Account, Server, and enter the address of your Zenith server.

Step 4 is needed because the build contains no server address: the default stays `http://10.0.2.2:8080`, which only means something inside the Android emulator.

The server must use `https://`. The release build leaves the Android default for unencrypted traffic: Android 9 and newer block `http://` addresses, and the app then says "Could not reach this server". Android 7 and 8 still allow them. The development app (Expo Go) accepts `http://`, so an address that works there can fail here.

A test APK and a release APK are signed with different keys, so one cannot update the other. Uninstall the first one before installing the second.
