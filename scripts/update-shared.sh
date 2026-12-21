#!/usr/bin/env bash
# Usage: pnpm update-shared <version>   e.g. pnpm update-shared 0.30.0
# Takes an explicit published version (never @latest, so a prerelease can't sneak in).
set -euo pipefail
VERSION="${1:-}"
if [[ ! "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.-]+)?$ ]]; then
  echo "usage: pnpm update-shared <exact-version>  (e.g. 0.30.0)" >&2
  exit 1
fi
cd "$(dirname "${BASH_SOURCE[0]}")/.."
pnpm add "@learncraft-spanish/shared@${VERSION}" --save-exact
