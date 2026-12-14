#!/usr/bin/env bash
# Build the Agensi skill package: a zip with SKILL.md at its root.
# Usage: scripts/build-agensi-zip.sh   (writes dist/limit-bars-agensi.zip)
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
src="$root/agensi/limit-bars"
out="$root/dist/limit-bars-agensi.zip"

mkdir -p "$root/dist"
rm -f "$out"
(cd "$src" && zip -X -q "$out" SKILL.md)
unzip -l "$out"
