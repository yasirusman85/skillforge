import { RULES } from "./rules.js";
import type { Finding } from "./types.js";
import { redact, truncate } from "./util/text.js";

export function makeFinding(ruleId: string, path: string, detail: string, evidence: string, suggestion: string): Finding {
  const rule = RULES[ruleId]; if (!rule) throw new Error(`Unknown rule ${ruleId}`);
  const safe = truncate(redact(evidence));
  return { id: `${ruleId}:${path}:${safe}`, ruleId, category: rule.category, severity: rule.severity, title: rule.title, detail, evidence: safe, path, suggestion };
}
