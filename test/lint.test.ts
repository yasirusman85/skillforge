import assert from "node:assert/strict";
import test from "node:test";
import path from "node:path";
import { scan, initSkill } from "../src/index.js";
import { renderHtml } from "../src/reports/html.js";
import { renderSarif } from "../src/reports/sarif.js";

const FIXTURE = path.resolve(process.cwd(), "fixtures", "skills");

test("lint detects broken and good skills", () => {
  const result = scan(FIXTURE);
  assert.equal(result.stats.skills, 2);
  assert.ok(result.findings.some((f) => f.ruleId === "SF_FM_002"));
  assert.ok(result.findings.some((f) => f.ruleId === "SF_SF_003"));
  assert.ok(result.findings.some((f) => f.ruleId === "SF_SF_002"));
  assert.ok(result.findings.some((f) => f.ruleId === "SF_OK_001"));
});

test("initSkill creates a starter template", () => {
  const text = initSkill("/tmp/demo", "demo-skill");
  assert.match(text, /name: demo-skill/);
  assert.match(text, /## When to use/);
  assert.match(text, /## Verification/);
});

test("renders html and sarif", () => {
  const result = scan(FIXTURE);
  assert.ok(renderHtml(result).includes("<!doctype html>"));
  const sarif = JSON.parse(renderSarif(result)) as { version: string; runs: unknown[] };
  assert.equal(sarif.version, "2.1.0");
  assert.equal(sarif.runs.length, 1);
});
