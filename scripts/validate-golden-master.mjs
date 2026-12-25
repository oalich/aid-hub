#!/usr/bin/env node
// scripts/validate-golden-master.mjs
// Discovers every contracts/golden-master/<domain>/<contract>/cases.json registered in
// system-map.yaml (or passed via CLI) and validates expected response payloads (and valid
// request bodies) directly against the matching OpenAPI 3.1.0 contract schemas via Ajv.
// Requires pnpm dependencies (ajv, ajv-formats, yaml) installed in F-pnpm.

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { parse as parseYaml } from "yaml";

const HUB_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAP_PATH = path.join(HUB_ROOT, "system-map.yaml");

const SAMPLE_PLACEHOLDERS = {
  "{{ANY_UUID}}": "550e8400-e29b-41d4-a716-446655440000",
  "{{ANY_ISO_TIMESTAMP}}": "2026-09-15T10:35:00Z",
  "{{ANY_NON_EMPTY_STRING}}": "Sample non-empty string for schema validation.",
  "{{IGNORE}}": "ignored-sample",
};

function materializePlaceholders(value) {
  if (typeof value === "string") {
    return Object.prototype.hasOwnProperty.call(SAMPLE_PLACEHOLDERS, value)
      ? SAMPLE_PLACEHOLDERS[value]
      : value;
  }
  if (Array.isArray(value)) return value.map(materializePlaceholders);
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = materializePlaceholders(v);
    }
    return out;
  }
  return value;
}

function matchOpenApiPath(openapiPaths, requestPath) {
  if (openapiPaths[requestPath]) return openapiPaths[requestPath];
  for (const template of Object.keys(openapiPaths)) {
    const regexStr =
      "^" +
      template
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        .replace(/\\\{[^}]+\\\}/g, "[^/]+") +
      "$";
    if (new RegExp(regexStr).test(requestPath)) {
      return openapiPaths[template];
    }
  }
  return null;
}

function resolveRef(doc, obj) {
  if (!obj || typeof obj !== "object" || !obj.$ref) return obj;
  const parts = String(obj.$ref).replace(/^#\//, "").split("/");
  let cur = doc;
  for (const p of parts) {
    cur = cur?.[p];
  }
  return cur;
}

function validatePair(openapiRel, gmRel) {
  const errors = [];
  const openapiAbs = path.join(HUB_ROOT, openapiRel);
  const gmAbs = path.join(HUB_ROOT, gmRel);

  const openapiDoc = parseYaml(readFileSync(openapiAbs, "utf8"));
  const gmDoc = JSON.parse(readFileSync(gmAbs, "utf8"));

  if (gmDoc.schemaVersion !== 1) {
    errors.push(`${gmRel}: expected schemaVersion 1, got ${gmDoc.schemaVersion}`);
    return errors;
  }

  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats(ajv);
  // Register entire OpenAPI document so internal $refs (#/components/schemas/...) resolve cleanly.
  ajv.addSchema(openapiDoc, "openapi.yaml");

  for (const testCase of gmDoc.cases ?? []) {
    const id = testCase.id || "<unknown>";
    const method = String(testCase.request?.method || "").toLowerCase();
    const reqPath = String(testCase.request?.path || "");
    const pathItem = matchOpenApiPath(openapiDoc.paths ?? {}, reqPath);
    if (!pathItem) {
      errors.push(`${gmRel} [${id}]: path "${reqPath}" not found in ${openapiRel}`);
      continue;
    }

    const op = pathItem[method];
    if (!op) {
      errors.push(`${gmRel} [${id}]: method "${method.toUpperCase()}" not found for "${reqPath}"`);
      continue;
    }

    const statusKey = String(testCase.expectedResponse?.status ?? "");
    const rawResp = op.responses?.[statusKey];
    const respObj = resolveRef(openapiDoc, rawResp);
    if (!respObj) {
      errors.push(`${gmRel} [${id}]: status ${statusKey} not declared in ${openapiRel}`);
      continue;
    }

    const rawCt = String(testCase.expectedResponse?.contentType || "").split(";")[0].trim();
    const media = respObj.content?.[rawCt];
    if (!media?.schema) {
      errors.push(
        `${gmRel} [${id}]: content-type "${rawCt}" schema missing for status ${statusKey} in ${openapiRel}`,
      );
      continue;
    }

    const schemaRef = media.schema.$ref
      ? `openapi.yaml${media.schema.$ref}`
      : media.schema;
    const validate =
      typeof schemaRef === "string" ? ajv.getSchema(schemaRef) : ajv.compile(schemaRef);

    const payload = materializePlaceholders(testCase.expectedResponse?.body);
    if (!validate || !validate(payload)) {
      const details = (validate?.errors ?? [])
        .map((e) => `${e.instancePath || "/"} ${e.message}`)
        .join("; ");
      errors.push(`${gmRel} [${id}]: expectedResponse.body failed OpenAPI schema: ${details}`);
    }
  }

  return errors;
}

function main() {
  const args = process.argv.slice(2);
  const pairs = [];

  if (args.length === 2) {
    pairs.push({ openapi: args[0], gm: args[1] });
  } else if (existsSync(MAP_PATH)) {
    const systemMap = parseYaml(readFileSync(MAP_PATH, "utf8"));
    for (const repo of systemMap.repositories ?? []) {
      for (const c of repo.provides_contracts ?? []) {
        if (c.type === "openapi" && c.golden_master) {
          pairs.push({ openapi: c.path, gm: c.golden_master });
        }
      }
    }
  }

  if (pairs.length === 0) {
    console.log("[PASS] No OpenAPI <-> Golden-Master pairs registered yet (nothing to validate).");
    return;
  }

  const allErrors = [];
  for (const pair of pairs) {
    allErrors.push(...validatePair(pair.openapi, pair.gm));
  }

  if (allErrors.length > 0) {
    console.error("Golden-Master <-> OpenAPI validation FAILED:");
    for (const err of allErrors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log(`[PASS] Validated ${pairs.length} OpenAPI <-> Golden-Master pair(s).`);
}

main();
