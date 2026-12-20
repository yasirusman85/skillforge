import path from "node:path";
import { exists } from "../util/files.js";
import { makeFinding } from "../finding.js";
import type { Finding, Skill } from "../types.js";

export function checkSkill(skill: Skill): Finding[] {
  const findings: Finding[] = [];
  const p = skill.skillPath;
  if (!skill.content.trim()) { findings.push(makeFinding("SF_FM_001", p, "SKILL.md is empty.", p, "Add YAML frontmatter and instructions.")); return findings; }
  if (!skill.content.startsWith("---")) findings.push(makeFinding("SF_FM_002", p, "SKILL.md is missing YAML frontmatter.", p, "Add frontmatter with name and description."));
  const name = skill.frontmatter.name;
  const desc = skill.frontmatter.description;
  if (!name) findings.push(makeFinding("SF_FM_003", p, "Frontmatter is missing name.", "name:", "Add a lowercase kebab-case name."));
  else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) findings.push(makeFinding("SF_FM_005", p, `Skill name '${name}' is not kebab-case.`, name, "Use lowercase kebab-case, e.g. my-skill."));
  if (!desc) findings.push(makeFinding("SF_FM_004", p, "Frontmatter is missing description.", "description:", "Describe what the skill does and when to use it."));
  else if (desc.length < 30 || !/\b(use when|when|if|for)\b/i.test(desc)) findings.push(makeFinding("SF_TR_001", p, "Description is vague or missing trigger guidance.", desc, "Say what the skill does and exactly when to use it."));

  if (!/\b(example|usage|trigger)\b/i.test(skill.body)) findings.push(makeFinding("SF_TR_002", p, "Skill body has no obvious examples/trigger phrases.", p, "Add concrete usage examples and trigger phrases."));

  const refs = [...skill.body.matchAll(/`([^`]+\.(?:md|sh|js|ts|py|json|yaml|yml))`/g)].map((m)=>m[1]).filter(Boolean) as string[];
  for (const ref of refs) {
    if (ref.startsWith("http")) continue;
    const abs = path.resolve(skill.dir, ref);
    if (!exists(abs)) findings.push(makeFinding("SF_ST_001", p, `Referenced file does not exist: ${ref}`, ref, "Fix the path or add the missing file."));
  }

  if (skill.body.split(/\r?\n/).length > 350) findings.push(makeFinding("SF_ST_002", p, "SKILL.md is very long (>350 lines).", `${skill.body.split(/\r?\n/).length} lines`, "Move detail into references/ and keep SKILL.md focused."));

  const allText = [skill.content, ...skill.files.map((f)=>f.content)].join("\n");
  if (/\brm\s+-rf\b|curl[^\n]*\|\s*(?:ba)?sh|wget[^\n]*\|\s*(?:ba)?sh/i.test(allText)) findings.push(makeFinding("SF_SF_001", p, "Skill contains dangerous shell command.", "rm -rf / curl|sh", "Remove destructive or pipe-to-shell commands."));
  const secret = allText.match(/(api[_-]?key|token|secret|password|authorization)\s*[:=]\s*["']?([A-Za-z0-9_\-\.]{10,})/i);
  if (secret && !/example|placeholder|your_|<|changeme|\[redacted\]/i.test(secret[2] ?? "")) findings.push(makeFinding("SF_SF_002", p, "Skill contains a possible literal secret.", `${secret[1]}=...`, "Remove the secret and use an environment variable."));
  if (/\bnpx\s+(?:-y|--yes)\b|\buvx\b|\bpip\s+install\b/i.test(allText)) findings.push(makeFinding("SF_SF_003", p, "Skill uses unpinned package execution/install.", "npx -y / uvx / pip install", "Pin exact package versions and review before execution."));

  if (!/\b(test|validate|verify|lint|typecheck)\b/i.test(skill.body)) findings.push(makeFinding("SF_QL_001", p, "Skill gives no validation/testing guidance.", p, "Add a short verification/testing section."));

  findings.push(makeFinding("SF_OK_001", p, "Skill parsed successfully.", name ?? p, "Keep the skill focused and tested."));
  return findings;
}
