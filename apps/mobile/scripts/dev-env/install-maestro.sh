#!/usr/bin/env bash
set -euo pipefail

version="2.14.0"
checksum="8ec4d45b57d8fe1cabac5063fba93fe8badd1b0768a01918be2c192b28b96500"
target="${1:-$HOME/.local/share/zenith/maestro-$version}"

if [ ! -x "$target/bin/maestro" ]; then
  if [ -e "$target" ]; then
    echo "$target exists but holds no Maestro. Move it away or give another directory." >&2
    exit 1
  fi
  workdir="$(mktemp -d)"
  trap 'rm -rf "$workdir"' EXIT
  curl -fsSL -o "$workdir/maestro.zip" \
    "https://github.com/mobile-dev-inc/Maestro/releases/download/cli-$version/maestro.zip"
  if command -v sha256sum > /dev/null; then
    echo "$checksum  $workdir/maestro.zip" | sha256sum -c -
  else
    echo "$checksum  $workdir/maestro.zip" | shasum -a 256 -c -
  fi
  unzip -q "$workdir/maestro.zip" -d "$workdir"
  mkdir -p "$(dirname "$target")"
  mv "$workdir/maestro" "$target"
fi

echo "Maestro $version ready in $target"
echo "Add to your shell profile:"
echo "  export PATH=\"\$PATH:$target/bin\""
