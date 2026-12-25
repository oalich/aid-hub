#!/usr/bin/env node
// scripts/validate-system-map.mjs
// Validates system-map.yaml against schemas/system-map.schema.json, checks hub file existence,
// enforces unique repository/contract IDs, and verifies every consumed contract has a provider.
// Requires pnpm dependencies (ajv, ajv-formats, yaml) installed in F-pnpm.

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { parse as parseYaml } from "yaml";

const HUB_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAP_PATH = path.join(HUB_ROOT, "system-map.yaml");
const SCHEMA_PATH = path.join(HUB_ROOT, "schemas", "system-map.schema.json");

function main() {
  const errors = [];

  if (!existsSync(MAP_PATH)) {
    throw new Error(`Missing system-map.yaml at ${MAP_PATH}`);
  }
  if (!existsSync(SCHEMA_PATH)) {
    throw new Error(`Missing schema at ${SCHEMA_PATH}`);
  }

  const systemMap = parseYaml(readFileSync(MAP_PATH, "utf8"));
  const schema = JSON.parse(readFileSync(SCHEMA_PATH, "utf8"));

  const ajv = new Ajv2020({ allErrors: true, strict: true });
  addFormats(ajv);
  const validate = ajv.compile(schema);
  if (!validate(systemMap)) {
    for (const err of validate.errors ?? []) {
      errors.push(`Schema error at ${err.instancePath || "/"}: ${err.message}`);
    }
  }

  if (errors.length === 0) {
    // Verify hub paths exist inside aid-hub.
    const hubPaths = [
      systemMap.hub.constitution,
      systemMap.hub.glossary,
      systemMap.hub.standards_dir,
      systemMap.hub.capabilities_dir,
      systemMap.hub.contracts_dir,
    ];
    for (const rel of hubPaths) {
      if (!existsSync(path.join(HUB_ROOT, rel))) {
        errors.push(`Hub path does not exist: ${rel}`);
      }
    }

    // Check unique repository IDs and collect provided contracts.
    const repoIds = new Set();
    const providedContracts = new Map();

    for (const repo of systemMap.repositories) {
      if (repoIds.has(repo.id)) {
        errors.push(`Duplicate repository id: ${repo.id}`);
      }
      repoIds.add(repo.id);

      for (const contract of repo.provides_contracts) {
        if (providedContracts.has(contract.id)) {
          errors.push(
            `Duplicate provided contract id "${contract.id}" (${providedContracts.get(contract.id)} and ${repo.id})`,
          );
        }
        providedContracts.set(contract.id, repo.id);

        if (!existsSync(path.join(HUB_ROOT, contract.path))) {
          errors.push(`Provided contract file missing for "${contract.id}": ${contract.path}`);
        }
        if (contract.golden_master && !existsSync(path.join(HUB_ROOT, contract.golden_master))) {
          errors.push(
            `Golden-Master oracle missing for "${contract.id}": ${contract.golden_master}`,
          );
        }
      }
    }

    // Verify every consumed contract matches an existing provider.
    for (const repo of systemMap.repositories) {
      for (const consumedId of repo.consumes_contracts) {
        if (!providedContracts.has(consumedId)) {
          errors.push(
            `Repository "${repo.id}" consumes unknown contract "${consumedId}" (no provider registered in system-map.yaml)`,
          );
        }
      }
    }
  }

  if (errors.length > 0) {
    console.error("system-map validation FAILED:");
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  console.log(
    `[PASS] system-map.yaml valid (${systemMap.repositories.length} registered repositories).`,
  );
}

main();
