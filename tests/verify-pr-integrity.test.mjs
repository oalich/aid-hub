// tests/verify-pr-integrity.test.mjs
// Zero-dependency unit tests (Node built-in node:test) for scripts/verify-pr-integrity.mjs.

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { evaluatePrIntegrity } from "../scripts/verify-pr-integrity.mjs";

describe("verify-pr-integrity", () => {
  it("rejects .yml files in every profile", () => {
    const res = evaluatePrIntegrity({
      profile: "hub",
      actor: "alice",
      labels: ["harness-change"],
      changedFiles: [".github/workflows/ci.yml"],
    });
    assert.equal(res.ok, false);
    assert.match(res.errors[0], /\.yml/);
  });

  it("allows dependabot[bot] pure dependency PRs without dependency-change label", () => {
    const backend = evaluatePrIntegrity({
      profile: "backend",
      actor: "dependabot[bot]",
      isBot: true,
      labels: [],
      changedFiles: ["gradle/libs.versions.toml"],
    });
    assert.equal(backend.ok, true);

    const frontend = evaluatePrIntegrity({
      profile: "frontend",
      actor: "dependabot[bot]",
      isBot: true,
      labels: [],
      changedFiles: ["package.json", "pnpm-lock.yaml"],
    });
    assert.equal(frontend.ok, true);
  });

  it("blocks dependabot[bot] touching non-dependency files", () => {
    const res = evaluatePrIntegrity({
      profile: "backend",
      actor: "dependabot[bot]",
      isBot: true,
      labels: [],
      changedFiles: ["gradle/libs.versions.toml", "src/main/java/App.java"],
    });
    assert.equal(res.ok, false);
    assert.match(res.errors.join("\n"), /may only edit dependency manifests/);
  });

  it("blocks unauthorized bots on protected paths", () => {
    const res = evaluatePrIntegrity({
      profile: "hub",
      actor: "random-ai[bot]",
      isBot: true,
      labels: ["harness-change"],
      changedFiles: [".ai/hooks/pre-tool-guard.mjs"],
    });
    assert.equal(res.ok, false);
    assert.match(res.errors.join("\n"), /Unauthorized bot/);
  });

  it("requires dependency-change label for human/agent dependency edits", () => {
    const blocked = evaluatePrIntegrity({
      profile: "backend",
      actor: "dev",
      labels: [],
      changedFiles: ["gradle/libs.versions.toml"],
    });
    assert.equal(blocked.ok, false);
    assert.match(blocked.errors.join("\n"), /dependency-change/);

    const allowed = evaluatePrIntegrity({
      profile: "backend",
      actor: "dev",
      labels: ["dependency-change"],
      changedFiles: ["gradle/libs.versions.toml"],
    });
    assert.equal(allowed.ok, true);
  });

  it("protects multi-tool hook & plugin files requiring harness-change label", () => {
    const paths = [
      ".ai/hooks/pre-tool-guard.mjs",
      ".agents/hooks.json",
      ".github/hooks/guardrails.json",
      ".opencode/plugins/repo-hooks.ts",
    ];
    for (const p of paths) {
      const blocked = evaluatePrIntegrity({
        profile: "frontend",
        actor: "dev",
        labels: [],
        changedFiles: [p],
      });
      assert.equal(blocked.ok, false, `Expected ${p} to require harness-change`);

      const allowed = evaluatePrIntegrity({
        profile: "frontend",
        actor: "dev",
        labels: ["harness-change"],
        changedFiles: [p],
      });
      assert.equal(allowed.ok, true, `Expected ${p} allowed with harness-change`);
    }
  });

  it("requires spec-change label on hub specs and contracts", () => {
    const blocked = evaluatePrIntegrity({
      profile: "hub",
      actor: "dev",
      labels: [],
      changedFiles: ["contracts/openapi/orders/order-status-v1.yaml"],
    });
    assert.equal(blocked.ok, false);
    assert.match(blocked.errors.join("\n"), /spec-change/);

    const allowed = evaluatePrIntegrity({
      profile: "hub",
      actor: "dev",
      labels: ["spec-change"],
      changedFiles: ["contracts/openapi/orders/order-status-v1.yaml"],
    });
    assert.equal(allowed.ok, true);
  });

  it("blocks Mixed PRs with unverified oracle edits alongside src/", () => {
    const res = evaluatePrIntegrity({
      profile: "backend",
      actor: "dev",
      labels: [],
      changedFiles: [
        "src/main/java/com/org/orderstatus/api/OrderController.java",
        "src/test/resources/golden-master/orders/order-status/cases.json",
      ],
    });
    assert.equal(res.ok, false);
    assert.match(res.errors.join("\n"), /Mixed PR blocked/);
  });

  it("allows deadlock-free synced contract updates alongside src/ when SHA-256 matches lock", () => {
    const oracle = "src/test/resources/golden-master/orders/order-status/cases.json";
    const res = evaluatePrIntegrity({
      profile: "backend",
      actor: "dev",
      labels: [],
      changedFiles: [
        "contracts.lock.json",
        oracle,
        "src/main/java/com/org/orderstatus/api/OrderController.java",
      ],
      verifiedContractFiles: {
        "contracts.lock.json": true,
        [oracle]: true,
      },
    });
    assert.equal(res.ok, true);
  });

  it("allows contract sync alongside src/ with explicit contract-sync label", () => {
    const oracle = "tests/golden-master/orders/order-status/cases.json";
    const res = evaluatePrIntegrity({
      profile: "frontend",
      actor: "dev",
      labels: ["contract-sync"],
      changedFiles: [
        "contracts.lock.json",
        oracle,
        "src/api/orderStatusClient.ts",
      ],
    });
    assert.equal(res.ok, true);
  });

  it("blocks newly added inline suppressions unless allow-suppression label is present", () => {
    const backendDiff = [
      "+++ b/src/main/java/Example.java",
      "+@SuppressWarnings(\"unchecked\")",
    ].join("\n");

    const blockedBe = evaluatePrIntegrity({
      profile: "backend",
      actor: "dev",
      labels: [],
      changedFiles: ["src/main/java/Example.java"],
      diffText: backendDiff,
    });
    assert.equal(blockedBe.ok, false);
    assert.match(blockedBe.errors.join("\n"), /@SuppressWarnings/);

    const allowedBe = evaluatePrIntegrity({
      profile: "backend",
      actor: "dev",
      labels: ["allow-suppression"],
      changedFiles: ["src/main/java/Example.java"],
      diffText: backendDiff,
    });
    assert.equal(allowedBe.ok, true);

    const feDiff = [
      "+++ b/src/api/client.ts",
      "+// eslint-disable-next-line @typescript-eslint/no-explicit-any",
    ].join("\n");
    const blockedFe = evaluatePrIntegrity({
      profile: "frontend",
      actor: "dev",
      labels: [],
      changedFiles: ["src/api/client.ts"],
      diffText: feDiff,
    });
    assert.equal(blockedFe.ok, false);
    assert.match(blockedFe.errors.join("\n"), /eslint-disable/);
  });

  it("ignores suppression keywords inside markdown documentation diffs", () => {
    const mdDiff = [
      "+++ b/docs/AID.md",
      "+Do not use eslint-disable or @SuppressWarnings.",
    ].join("\n");
    const res = evaluatePrIntegrity({
      profile: "hub",
      actor: "dev",
      labels: [],
      changedFiles: ["docs/AID.md"],
      diffText: mdDiff,
    });
    assert.equal(res.ok, true);
  });
});
