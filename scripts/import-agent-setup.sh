#!/usr/bin/env bash
set -euo pipefail

# Imports unmodified upstream AID-multi-agent-setup files into aid-hub without overwriting ADLC overlay files.
HUB_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SOURCE="${HUB_ROOT}/../install/aid-multi-agent-setup"
FORCE=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --source)
      SOURCE="$2"
      shift 2
      ;;
    --force)
      FORCE=1
      shift
      ;;
    *)
      echo "Unknown argument: $1" >&2
      echo "Usage: $0 [--source <path>] [--force]" >&2
      exit 2
      ;;
  esac
done

if [[ ! -d "${SOURCE}" ]]; then
  echo "Upstream source directory not found: ${SOURCE}" >&2
  exit 1
fi

VERBATIM_FILES=(
  ".ai/hooks/adapter-stop.mjs"
  ".ai/hooks/gate-core.mjs"
  ".agents/hooks.json"
  ".github/hooks/guardrails.json"
  ".github/hooks/review-gate.json"
  ".opencode/plugins/repo-hooks.ts"
  ".opencode/tsconfig.json"
)

OVERLAY_FILES=(
  ".ai/hooks/pre-tool-guard.mjs"
  ".ai/hooks/post-edit-check.mjs"
  ".ai/hooks/doctor.mjs"
  ".ai/playbooks/feature-loop.md"
)

for rel in "${VERBATIM_FILES[@]}"; do
  src="${SOURCE}/${rel}"
  dst="${HUB_ROOT}/${rel}"
  if [[ ! -f "${src}" ]]; then
    echo "Missing expected upstream file: ${src}" >&2
    exit 1
  fi
  mkdir -p "$(dirname "${dst}")"
  cp "${src}" "${dst}"
  echo "[VERBATIM] ${rel}"
done

for rel in "${OVERLAY_FILES[@]}"; do
  src="${SOURCE}/${rel}"
  dst="${HUB_ROOT}/${rel}"
  if [[ -f "${dst}" && "${FORCE}" -eq 0 ]]; then
    echo "[KEEP-OVERLAY] ${rel} (pass --force to overwrite with upstream)"
    continue
  fi
  mkdir -p "$(dirname "${dst}")"
  cp "${src}" "${dst}"
  echo "[SEEDED] ${rel}"
done

if [[ -f "${SOURCE}/UPSTREAM.txt" ]]; then
  echo ""
  echo "Upstream provenance (${SOURCE}/UPSTREAM.txt):"
  sed 's/^/  /' "${SOURCE}/UPSTREAM.txt"
elif [[ -d "${SOURCE}/.git" ]]; then
  echo ""
  echo "Upstream git commit: $(git -C "${SOURCE}" rev-parse HEAD)"
fi

echo ""
echo "Excluded by AID/ADLC policy: .git/, .ai/.state/, .ai/memory/"
echo "Next: Ensure the ADLC overlay (4-role prompts, protected-path guards, .yml/suppression checks, .specify doctor) is applied."
