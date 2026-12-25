#!/usr/bin/env node
// scripts/verify-pr-integrity.mjs
// Zero-dependency PR governance & anti-tampering engine invoked by reusable-harness-integrity.yaml
// and unit-tested locally via `node --test tests/verify-pr-integrity.test.mjs`.

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const COMMON_HARNESS_PATTERNS = [
  /^\.ai\/hooks\/.+/,
  /^\.agents\/hooks\.json$/,
  /^\.agents\/skills\/.+/,
  /^\.github\/hooks\/.+/,
  /^\.github\/workflows\/.+/,
  /^\.github\/CODEOWNERS$/,
  /^\.github\/dependabot\.yaml$/,
  /^\.opencode\/plugins\/.+/,
  /^AGENTS\.md$/,
  /^contracts\.lock\.json$/,
];

const COMMON_SPEC_PATTERNS = [
  /^\.specify\/.+/,
  /^specs\/.+/,
  /^contracts\/.+/,
  /^docs\/glossary\.md$/,
  /^docs\/adr\/.+/,
];

const PROFILE_CONFIG = {
  hub: {
    dependencyFiles: [/^package\.json$/, /^pnpm-lock\.yaml$/],
    harnessPatterns: [
      ...COMMON_HARNESS_PATTERNS,
      /^schemas\/.+/,
      /^scripts\/.+/,
      /^tests\/verify-pr-integrity\.test\.mjs$/,
      /^system-map\.yaml$/,
    ],
    specPatterns: [...COMMON_SPEC_PATTERNS],
    oraclePatterns: [/^contracts\/golden-master\/.+\/cases\.json$/],
    codePatterns: [],
    suppressionRx:
      /(@SuppressWarnings|@Disabled|@Ignore|CHECKSTYLE:OFF|spotless:off|FreezingArchRule|eslint-disable|@ts-ignore|@ts-nocheck|@ts-expect-error|\.(skip|only)\()/,
  },
  backend: {
    dependencyFiles: [/^gradle\/libs\.versions\.toml$/],
    harnessPatterns: [
      ...COMMON_HARNESS_PATTERNS,
      /^gradle\/harness\.gradle\.kts$/,
      /^src\/test\/.+\/arch\/.+/,
      /^src\/test\/.+\/contract\/.+/,
    ],
    specPatterns: [...COMMON_SPEC_PATTERNS, /^src\/test\/resources\/golden-master\/.+\/cases\.json$/],
    oraclePatterns: [/^src\/test\/resources\/golden-master\/.+\/cases\.json$/],
    codePatterns: [/^src\/main\/.+/, /^src\/test\/(?!.+\/(arch|contract|golden-master)\/).+/],
    suppressionRx:
      /(@SuppressWarnings|@Disabled|@Ignore|CHECKSTYLE:OFF|spotless:off|FreezingArchRule)/,
  },
  frontend: {
    dependencyFiles: [/^package\.json$/, /^pnpm-lock\.yaml$/],
    harnessPatterns: [
      ...COMMON_HARNESS_PATTERNS,
      /^vite\.config\.ts$/,
      /^vitest\.config\.ts$/,
      /^eslint\.config\.mjs$/,
      /^\.dependency-cruiser\.cjs$/,
      /^playwright\.config\.ts$/,
      /^scripts\/check-widget-bundle\.mjs$/,
      /^scripts\/verify-lock\.mjs$/,
      /^tests\/contract\/.+/,
      /^tests\/e2e\/.+/,
    ],
    specPatterns: [...COMMON_SPEC_PATTERNS, /^tests\/golden-master\/.+\/cases\.json$/],
    oraclePatterns: [/^tests\/golden-master\/.+\/cases\.json$/],
    codePatterns: [/^src\/.+/],
    suppressionRx:
      /(eslint-disable|@ts-ignore|@ts-nocheck|@ts-expect-error|\.(skip|only)\()/,
  },
};

function matchesAny(filePath, patterns) {
  return patterns.some((rx) => rx.test(filePath));
}

function normalizePath(p) {
  return String(p || "").replace(/\\/g, "/").replace(/^\.\//, "");
}

function extractAddedLines(diffText) {
  const added = [];
  let currentFile = "";
  for (const line of String(diffText || "").split(/\r?\n/)) {
    if (line.startsWith("+++ b/")) {
      currentFile = normalizePath(line.slice(6));
      continue;
    }
    if (line.startsWith("+++ ")) continue;
    if (line.startsWith("+")) {
      added.push({ file: currentFile, content: line.slice(1) });
    }
  }
  return added;
}

/**
 * Evaluates PR integrity deterministically.
 *
 * @param {object} input
 * @param {"hub"|"backend"|"frontend"} input.profile
 * @param {string} input.actor - GitHub username (e.g., "dependabot[bot]")
 * @param {boolean} [input.isBot] - Whether actor is a bot account
 * @param {string[]} input.labels - PR labels
 * @param {string[]} input.changedFiles - Changed relative file paths
 * @param {string} [input.diffText] - Unified git diff text for added-line suppression scanning
 * @param {string[]} [input.extraProtectedPatterns] - Extra glob-like regex strings
 * @param {Record<string, boolean>} [input.verifiedContractFiles] - Map of synced contract/oracle path -> true if SHA-256 matches lock/hub release
 * @returns {{ ok: boolean, errors: string[] }}
 */
export function evaluatePrIntegrity({
  profile,
  actor = "",
  isBot = false,
  labels = [],
  changedFiles = [],
  diffText = "",
  extraProtectedPatterns = [],
  verifiedContractFiles = {},
}) {
  const cfg = PROFILE_CONFIG[profile];
  if (!cfg) {
    return { ok: false, errors: [`Unknown repo profile: "${profile}". Expected hub | backend | frontend.`] };
  }

  const labelSet = new Set(labels.map((l) => String(l).trim()));
  const files = [...new Set(changedFiles.map(normalizePath).filter(Boolean))];
  const extraRx = extraProtectedPatterns.map((s) => new RegExp(s));
  const actorIsBot = isBot || /\[bot\]$/i.test(actor);
  const isDependabot = actor === "dependabot[bot]";
  const errors = [];

  // 1. Forbid .yml files everywhere (strictly .yaml).
  for (const file of files) {
    if (/\.yml$/i.test(file)) {
      errors.push(`Forbidden '.yml' file changed: "${file}". Use '.yaml' instead.`);
    }
  }

  const depFiles = files.filter((f) => matchesAny(f, cfg.dependencyFiles));
  const harnessFiles = files.filter(
    (f) => matchesAny(f, cfg.harnessPatterns) || matchesAny(f, extraRx),
  );
  const specFiles = files.filter((f) => matchesAny(f, cfg.specPatterns));
  const oracleFiles = files.filter((f) => matchesAny(f, cfg.oraclePatterns));
  const codeFiles = files.filter((f) => matchesAny(f, cfg.codePatterns));

  // Identify deadlock-free verified contract syncs (product repos only).
  const isContractSyncPath = (f) =>
    f === "contracts.lock.json" ||
    f.startsWith("contracts/") ||
    matchesAny(f, cfg.oraclePatterns);
  const allChangedContractPathsVerified = (list) =>
    profile !== "hub" &&
    list.length > 0 &&
    list.every(
      (f) => verifiedContractFiles[f] === true || labelSet.has("contract-sync"),
    );

  // 2. Bot protection & Dependabot-only pure dependency PRs.
  if (actorIsBot) {
    if (isDependabot) {
      const nonDepFiles = files.filter((f) => !matchesAny(f, cfg.dependencyFiles));
      if (nonDepFiles.length > 0) {
        errors.push(
          `dependabot[bot] may only edit dependency manifests. Unexpected files: ${nonDepFiles.join(", ")}`,
        );
      }
    } else {
      const protectedTouched = [...new Set([...harnessFiles, ...specFiles, ...depFiles])];
      if (protectedTouched.length > 0) {
        errors.push(
          `Unauthorized bot "${actor}" modified protected files: ${protectedTouched.join(", ")}`,
        );
      }
    }
  } else if (depFiles.length > 0 && !labelSet.has("dependency-change")) {
    // 3. Manual/agent dependency changes require explicit label.
    errors.push(
      `Dependency manifest(s) modified (${depFiles.join(", ")}) without required PR label "dependency-change".`,
    );
  }

  // 4. Label requirements for harness and spec changes (skip Dependabot pure dep PRs).
  if (!isDependabot) {
    const nonLockHarnessFiles = harnessFiles.filter(
      (f) => !(f === "contracts.lock.json" && allChangedContractPathsVerified([f])),
    );
    if (nonLockHarnessFiles.length > 0 && !labelSet.has("harness-change")) {
      errors.push(
        `Protected harness file(s) modified (${nonLockHarnessFiles.join(", ")}) without required PR label "harness-change".`,
      );
    }

    const unverifiedSpecFiles = specFiles.filter(
      (f) => !(isContractSyncPath(f) && allChangedContractPathsVerified([f])),
    );
    if (unverifiedSpecFiles.length > 0 && !labelSet.has("spec-change")) {
      errors.push(
        `Protected spec/contract file(s) modified (${unverifiedSpecFiles.join(", ")}) without required PR label "spec-change".`,
      );
    }
  }

  // 5. Mixed-PR blocking (deadlock-free when synced contracts match contracts.lock.json / hub release).
  if (profile !== "hub" && codeFiles.length > 0) {
    const unverifiedOracles = oracleFiles.filter(
      (f) => verifiedContractFiles[f] !== true && !labelSet.has("contract-sync"),
    );
    if (unverifiedOracles.length > 0) {
      errors.push(
        `Mixed PR blocked: production/test code changed together with unverified oracle file(s) (${unverifiedOracles.join(", ")}). Sync from aid-hub with matching SHA-256 checksums or add "contract-sync" label after human review.`,
      );
    }
  }

  // 6. Added-line inline suppression blocking (unless allow-suppression label is set).
  if (!labelSet.has("allow-suppression") && diffText) {
    const exemptRx =
      /(^|\/)\.ai\/hooks\/post-edit-check\.mjs$|(^|\/)scripts\/verify-pr-integrity\.mjs$|(^|\/)tests\/verify-pr-integrity\.test\.mjs$|\.md$/i;
    for (const entry of extractAddedLines(diffText)) {
      if (exemptRx.test(entry.file)) continue;
      const match = entry.content.match(cfg.suppressionRx);
      if (match) {
        errors.push(
          `Forbidden inline suppression "${match[1]}" added in "${entry.file}" (add PR label "allow-suppression" only for approved exceptions).`,
        );
      }
    }
  }

  return { ok: errors.length === 0, errors };
}

// --- CLI entry point for GitHub Actions (reusable-harness-integrity.yaml) ---
const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const profile = process.env.REPO_PROFILE || "hub";
  const actor = process.env.PR_ACTOR || "";
  const isBot = process.env.PR_IS_BOT === "true";
  const labels = (process.env.PR_LABELS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const changedFiles = process.env.CHANGED_FILES_PATH
    ? readFileSync(process.env.CHANGED_FILES_PATH, "utf8")
        .split(/\r?\n/)
        .filter(Boolean)
    : [];
  const diffText = process.env.DIFF_TEXT_PATH
    ? readFileSync(process.env.DIFF_TEXT_PATH, "utf8")
    : "";
  const extraProtectedPatterns = (process.env.EXTRA_PROTECTED_REGEX || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const verifiedContractFiles = process.env.VERIFIED_CONTRACT_FILES_JSON
    ? JSON.parse(process.env.VERIFIED_CONTRACT_FILES_JSON)
    : {};

  const result = evaluatePrIntegrity({
    profile,
    actor,
    isBot,
    labels,
    changedFiles,
    diffText,
    extraProtectedPatterns,
    verifiedContractFiles,
  });

  if (!result.ok) {
    console.error("PR Integrity Check FAILED:");
    for (const err of result.errors) console.error(`  - ${err}`);
    process.exit(1);
  }
  console.log(`[PASS] PR integrity check passed for profile "${profile}".`);
}
