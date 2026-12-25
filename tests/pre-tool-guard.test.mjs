// tests/pre-tool-guard.test.mjs
// Zero-dependency unit tests for .ai/hooks/pre-tool-guard.mjs (CODEOWNERS + safety floor).

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { evaluateToolCall, parseCodeownersPatterns } from "../.ai/hooks/pre-tool-guard.mjs";

const SAMPLE_CODEOWNERS = `
# Sample CODEOWNERS
/.specify/      @org/arch-stewards
/specs/         @org/domain-owners
/schemas/       @org/platform-engineers
/docs/glossary.md @org/domain-owners
/package.json   @org/platform-engineers
`;

describe("pre-tool-guard CODEOWNERS enforcement", () => {
  it("parses CODEOWNERS rules ignoring comments, blanks, and wildcard *", () => {
    const rules = parseCodeownersPatterns(`${SAMPLE_CODEOWNERS}\n* @org/fallback\n`);
    assert.deepEqual(
      rules.map((r) => r.pattern),
      ["/.specify/", "/specs/", "/schemas/", "/docs/glossary.md", "/package.json"],
    );
  });

  it("blocks agent writes to paths protected by .github/CODEOWNERS", () => {
    const targets = [
      ".specify/memory/constitution.md",
      "specs/standards/backend-service-nfr.md",
      "schemas/system-map.schema.json",
      "docs/glossary.md",
      "package.json",
    ];
    for (const filePath of targets) {
      const res = evaluateToolCall({
        toolName: "write_file",
        filePath,
        codeownersText: SAMPLE_CODEOWNERS,
      });
      assert.equal(res.allow, false, `Expected write to ${filePath} to be blocked`);
      assert.match(res.reason, /CODEOWNERS rule/);
    }
  });

  it("allows read_file on CODEOWNERS-protected paths", () => {
    const res = evaluateToolCall({
      toolName: "read_file",
      filePath: "docs/glossary.md",
      codeownersText: SAMPLE_CODEOWNERS,
    });
    assert.equal(res.allow, true);
  });

  it("allows writes to non-protected paths", () => {
    const res = evaluateToolCall({
      toolName: "write_file",
      filePath: "docs/notes.md",
      codeownersText: SAMPLE_CODEOWNERS,
    });
    assert.equal(res.allow, true);
  });

  it("still blocks safety-floor paths even if CODEOWNERS is empty", () => {
    for (const filePath of [
      ".ai/hooks/pre-tool-guard.mjs",
      ".github/CODEOWNERS",
      "contracts/golden-master/orders/order-status/cases.json",
    ]) {
      const res = evaluateToolCall({
        toolName: "edit_file",
        filePath,
        codeownersText: "",
      });
      assert.equal(res.allow, false, `Expected safety floor to block ${filePath}`);
      assert.match(res.reason, /AID safety floor/);
    }
  });

  it("reads the real repository .github/CODEOWNERS when codeownersText is omitted", () => {
    const blocked = evaluateToolCall({
      toolName: "write_file",
      filePath: "scripts/verify-pr-integrity.mjs",
    });
    assert.equal(blocked.allow, false);
    assert.match(blocked.reason, /CODEOWNERS rule "\/scripts\/"/);
  });

  it("allows explicit override via AID_ALLOW_PROTECTED_EDITS=1", () => {
    const prev = process.env.AID_ALLOW_PROTECTED_EDITS;
    process.env.AID_ALLOW_PROTECTED_EDITS = "1";
    try {
      const res = evaluateToolCall({
        toolName: "write_file",
        filePath: "specs/standards/backend-service-nfr.md",
        codeownersText: SAMPLE_CODEOWNERS,
      });
      assert.equal(res.allow, true);
    } finally {
      if (prev === undefined) delete process.env.AID_ALLOW_PROTECTED_EDITS;
      else process.env.AID_ALLOW_PROTECTED_EDITS = prev;
    }
  });
});
