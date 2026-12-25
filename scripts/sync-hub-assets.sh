#!/usr/bin/env bash
set -euo pipefail

# Syncs canonical AID platform assets (and optional domain contracts) from aid-hub into a
# target service or widget repository and writes/verifies contracts.lock.json (SHA-256).

HUB_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET=""
DOMAIN=""
CONTRACT_TAG="contracts-v0.0.0-local"
PROFILE="backend"
CHECK=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --target) TARGET="$2"; shift 2 ;;
    --domain) DOMAIN="$2"; shift 2 ;;
    --contract-tag) CONTRACT_TAG="$2"; shift 2 ;;
    --profile) PROFILE="$2"; shift 2 ;;
    --check) CHECK=1; shift ;;
    *)
      echo "Unknown argument: $1" >&2
      echo "Usage: $0 --target <repo-dir> [--domain <domain>] [--profile backend|frontend] [--contract-tag <tag>] [--check]" >&2
      exit 2
      ;;
  esac
done

if [[ -z "${TARGET}" || ! -d "${TARGET}" ]]; then
  echo "Valid --target directory is required." >&2
  exit 2
fi

TARGET_ROOT="$(cd "${TARGET}" && pwd)"

node --input-type=module - "${HUB_ROOT}" "${TARGET_ROOT}" "${DOMAIN}" "${PROFILE}" "${CONTRACT_TAG}" "${CHECK}" <<'NODE'
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const [hubRoot, targetRoot, domain, profile, contractTag, checkFlag] = process.argv.slice(2);
const isCheck = checkFlag === "1";

function sha256(filePath) {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex");
}

function walkFiles(dir, excludeRx) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir)) {
    const abs = path.join(dir, entry);
    const norm = abs.replace(/\\/g, "/");
    if (excludeRx && excludeRx.test(norm)) continue;
    const st = statSync(abs);
    if (st.isDirectory()) out.push(...walkFiles(abs, excludeRx));
    else if (st.isFile()) out.push(abs);
  }
  return out;
}

const items = [];
const dirs = [
  { src: ".ai", dst: ".ai", exclude: /(\/\.state(\/|$)|\/memory(\/|$))/ },
  { src: ".agents", dst: ".agents", exclude: null },
  { src: ".github/agents", dst: ".github/agents", exclude: null },
  { src: ".github/hooks", dst: ".github/hooks", exclude: null },
  { src: ".opencode", dst: ".opencode", exclude: null },
  { src: ".specify", dst: ".specify", exclude: null },
];

for (const d of dirs) {
  const srcAbsDir = path.join(hubRoot, d.src);
  for (const abs of walkFiles(srcAbsDir, d.exclude)) {
    const rel = path.relative(srcAbsDir, abs).replace(/\\/g, "/");
    items.push({ srcAbs: abs, dstRel: `${d.dst}/${rel}`, category: "platform" });
  }
}

const glossarySrc = path.join(hubRoot, "docs/glossary.md");
if (existsSync(glossarySrc)) {
  items.push({ srcAbs: glossarySrc, dstRel: "docs/glossary.md", category: "platform" });
}

const nfrRel = profile === "frontend"
  ? "specs/standards/frontend-widget-nfr.md"
  : "specs/standards/backend-service-nfr.md";
const nfrSrc = path.join(hubRoot, nfrRel);
if (existsSync(nfrSrc)) {
  items.push({ srcAbs: nfrSrc, dstRel: nfrRel, category: "platform" });
}

if (profile === "frontend") {
  const mountSrc = path.join(hubRoot, "contracts/widget-mount/mount-contract-v1.md");
  if (existsSync(mountSrc)) {
    items.push({
      srcAbs: mountSrc,
      dstRel: "contracts/widget-mount/mount-contract-v1.md",
      category: "contract",
    });
  }
}

if (domain) {
  const openapiDir = path.join(hubRoot, "contracts/openapi", domain);
  for (const abs of walkFiles(openapiDir, null).filter((f) => f.endsWith(".yaml"))) {
    const rel = path.relative(openapiDir, abs).replace(/\\/g, "/");
    items.push({ srcAbs: abs, dstRel: `contracts/openapi/${domain}/${rel}`, category: "contract" });
  }

  const gmDir = path.join(hubRoot, "contracts/golden-master", domain);
  const gmDstBase = profile === "frontend"
    ? `tests/golden-master/${domain}`
    : `src/test/resources/golden-master/${domain}`;
  for (const abs of walkFiles(gmDir, null).filter((f) => path.basename(f) === "cases.json")) {
    const rel = path.relative(gmDir, abs).replace(/\\/g, "/");
    items.push({ srcAbs: abs, dstRel: `${gmDstBase}/${rel}`, category: "contract" });
  }
}

items.sort((a, b) => a.dstRel.localeCompare(b.dstRel));
const lockPath = path.join(targetRoot, "contracts.lock.json");

if (isCheck) {
  const mismatches = [];
  if (!existsSync(lockPath)) {
    mismatches.push(`Missing contracts.lock.json in ${targetRoot}`);
  } else {
    const lock = JSON.parse(readFileSync(lockPath, "utf8"));
    for (const item of items) {
      const dstAbs = path.join(targetRoot, item.dstRel);
      if (!existsSync(dstAbs)) {
        mismatches.push(`Missing synced file: ${item.dstRel}`);
        continue;
      }
      const hubHash = sha256(item.srcAbs);
      const dstHash = sha256(dstAbs);
      if (hubHash !== dstHash) {
        mismatches.push(`Checksum mismatch vs aid-hub: ${item.dstRel}`);
      }
      const section = item.category === "contract" ? lock.contracts : lock.platformAssets;
      if (!section || section[item.dstRel] !== dstHash) {
        mismatches.push(`Lockfile mismatch in contracts.lock.json: ${item.dstRel}`);
      }
    }
  }
  if (mismatches.length > 0) {
    console.error("sync-hub-assets CHECK FAILED:\n" + mismatches.join("\n"));
    process.exit(1);
  }
  console.log(`[PASS] All ${items.length} synced asset(s) match aid-hub and contracts.lock.json.`);
  process.exit(0);
}

const contracts = {};
const platformAssets = {};
for (const item of items) {
  const dstAbs = path.join(targetRoot, item.dstRel);
  mkdirSync(path.dirname(dstAbs), { recursive: true });
  copyFileSync(item.srcAbs, dstAbs);
  const hash = sha256(dstAbs);
  if (item.category === "contract") contracts[item.dstRel] = hash;
  else platformAssets[item.dstRel] = hash;
}

const lock = {
  schemaVersion: 1,
  hub: "aid-hub",
  profile,
  domain: domain || null,
  contractTag,
  contracts,
  platformAssets,
};

writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`, "utf8");
console.log(`[SYNCED] ${Object.keys(contracts).length} contract file(s) and ${Object.keys(platformAssets).length} platform asset(s) into ${targetRoot}`);
console.log(`[LOCKED] ${lockPath} (contractTag: ${contractTag})`);
NODE
