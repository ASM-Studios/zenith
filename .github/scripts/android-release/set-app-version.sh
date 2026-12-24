#!/usr/bin/env bash
set -euo pipefail

config="$1"
updated="$(jq --arg name "$VERSION_NAME" --argjson code "$VERSION_CODE" \
  '.expo.version = $name | .expo.android.versionCode = $code' "$config")"
printf '%s\n' "$updated" > "$config"
