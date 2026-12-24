#!/usr/bin/env bash
set -euo pipefail

input="$1"
output="$2"

apksigner="$(command -v apksigner || find "$ANDROID_HOME/build-tools" -name apksigner | sort -V | tail -n 1)"
keystore="$(mktemp "$RUNNER_TEMP/keystore.XXXXXX")"
trap 'rm -f "$keystore"' EXIT

printf '%s' "$ANDROID_KEYSTORE_BASE64" | base64 --decode > "$keystore"
"$apksigner" sign \
  --ks "$keystore" \
  --ks-pass env:ANDROID_KEYSTORE_PASSWORD \
  --out "$output" \
  "$input"

certificates="$("$apksigner" verify --print-certs "$output")"
printf '%s\n' "$certificates"
if grep -q 'CN=Android Debug' <<< "$certificates"; then
  rm -f "$output"
  echo '::error::The keystore holds the public Android debug key. Create a real one, see docs/android-release.md.'
  exit 1
fi
