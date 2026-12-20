import path from "node:path";
import { discoverSkills } from "./checks/discover.js";
import { checkSkill } from "./checks/lint.js";
import { computeScore, countFindings } from "./scorecard.js";
import type { ScanResult } from "./types.js";
import { VERSION } from "./version.js";

export function scan(target: string): ScanResult {
  const root = path.resolve(target);
  const skills = discoverSkills(root);
  const findings = skills.flatMap((skill) => checkSkill(skill));
  const counts = countFindings(findings);
  return {
    version: VERSION,
    root: root.split(path.sep).join("/"),
    generatedAt: new Date().toISOString(),
    skills: skills.map((s) => s.skillPath),
    findings,
    stats: { skills: skills.length, files: skills.reduce((n,s)=>n+s.files.length,0), findings: findings.length },
    score: computeScore(findings),
    counts
  };
}

export function initSkill(dir: string, name: string): string {
  return `---
name: ${name}
description: Describe what this skill does and when to use it.
---

# ${name}

## When to use
- Use when...

## Steps
1. ...

## Verification
- Run the relevant tests/checks.
`;
}
