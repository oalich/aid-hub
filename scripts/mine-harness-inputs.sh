#!/usr/bin/env bash
set -euo pipefail

# Mines historical non-bot inline PR review comments via GitHub CLI (gh) into gitignored tmp/harness-mining/.
REPO="${1:-}"
LIMIT="${2:-300}"

if [[ -z "${REPO}" ]]; then
  echo "Usage: $0 <owner/repo> [limit]" >&2
  exit 2
fi

if ! command -v gh >/dev/null 2>&1; then
  echo "GitHub CLI (gh) is required for PR mining. Install and run 'gh auth login'." >&2
  exit 1
fi

HUB_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT_DIR="${HUB_ROOT}/tmp/harness-mining"
mkdir -p "${OUT_DIR}"

SAFE_NAME="${REPO//\//_}"
OUT_FILE="${OUT_DIR}/${SAFE_NAME}-pr-comments.json"

gh api --paginate "repos/${REPO}/pulls/comments?per_page=100" | \
  node --input-type=module - "${OUT_FILE}" "${LIMIT}" <<'NODE'
import { readFileSync, writeFileSync } from "node:fs";
const [outFile, limitRaw] = process.argv.slice(2);
const limit = Number.parseInt(limitRaw, 10) || 300;
const input = readFileSync(0, "utf8").trim();
const comments = input ? JSON.parse(input) : [];
const flat = Array.isArray(comments) ? comments : [];
const filtered = flat
  .filter((c) => c?.user?.type !== "Bot" && !c?.in_reply_to_id && String(c?.body || "").trim().length >= 20)
  .slice(0, limit)
  .map((c) => ({
    id: c.id,
    path: c.path,
    created_at: c.created_at,
    author: c.user?.login,
    body: c.body,
    url: c.html_url,
  }));
writeFileSync(outFile, `${JSON.stringify(filtered, null, 2)}\n`, "utf8");
console.log(`[MINED] ${filtered.length} non-bot top-level PR comments -> ${outFile}`);
NODE
