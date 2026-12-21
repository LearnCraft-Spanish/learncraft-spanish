#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

rm -f .shared-local-mode

echo "Installing published @learncraft-spanish/shared from the root lockfile..."
pnpm install --frozen-lockfile

echo "Published shared mode enabled."
