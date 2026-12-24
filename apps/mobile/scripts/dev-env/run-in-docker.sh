#!/usr/bin/env bash
set -euo pipefail

image="${1:?usage: run-in-docker.sh <image> [screenshot.png or directory], e.g. ubuntu:24.04 or fedora:42}"
output="${2:-}"
repo="$(cd "$(dirname "$0")/../../../.." && pwd)"

options=()
if [[ "$output" == *.png ]]; then
  mkdir -p "$(dirname "$output")"
  options=(-v "$(cd "$(dirname "$output")" && pwd):/screenshots" -e "SCREENSHOT=/screenshots/$(basename "$output")")
elif [[ -n "$output" ]]; then
  mkdir -p "$output"
  options=(-v "$(cd "$output" && pwd):/screenshots" -e "SCREENSHOT=/screenshots")
fi

exec docker run --rm --device /dev/kvm -v "$repo:/work:ro" "${options[@]}" -w /work "$image" \
  bash apps/mobile/scripts/dev-env/in-container.sh
