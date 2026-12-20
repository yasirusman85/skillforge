import type { Category, Severity } from "./types.js";
export interface RuleInfo { id:string; category:Category; severity:Severity; title:string; description:string; }
export const RULES: Record<string, RuleInfo> = {
  SF_FM_001: {id:"SF_FM_001", category:"frontmatter", severity:"high", title:"Missing SKILL.md", description:"Skill directory must contain SKILL.md."},
  SF_FM_002: {id:"SF_FM_002", category:"frontmatter", severity:"high", title:"Missing frontmatter", description:"SKILL.md should start with YAML frontmatter."},
  SF_FM_003: {id:"SF_FM_003", category:"frontmatter", severity:"high", title:"Missing name", description:"Frontmatter must include name."},
  SF_FM_004: {id:"SF_FM_004", category:"frontmatter", severity:"high", title:"Missing description", description:"Frontmatter must include description."},
  SF_FM_005: {id:"SF_FM_005", category:"frontmatter", severity:"medium", title:"Invalid name format", description:"Skill name should be lowercase kebab-case."},
  SF_TR_001: {id:"SF_TR_001", category:"trigger", severity:"medium", title:"Vague description", description:"Description should say when to use the skill."},
  SF_TR_002: {id:"SF_TR_002", category:"trigger", severity:"low", title:"No trigger examples", description:"Skill should include concrete usage examples or trigger phrases."},
  SF_ST_001: {id:"SF_ST_001", category:"structure", severity:"medium", title:"Broken file reference", description:"Skill references a local file that does not exist."},
  SF_ST_002: {id:"SF_ST_002", category:"structure", severity:"low", title:"Very long SKILL.md", description:"Long skills burn context; split into references."},
  SF_SF_001: {id:"SF_SF_001", category:"safety", severity:"critical", title:"Dangerous shell command", description:"Skill contains destructive or pipe-to-shell command."},
  SF_SF_002: {id:"SF_SF_002", category:"safety", severity:"high", title:"Possible secret literal", description:"Skill contains a literal secret/token."},
  SF_SF_003: {id:"SF_SF_003", category:"safety", severity:"medium", title:"Unpinned package execution", description:"Skill uses npx -y/uvx/pip install without pinning."},
  SF_QL_001: {id:"SF_QL_001", category:"quality", severity:"low", title:"No verification guidance", description:"Skill should mention validation/testing expectations."},
  SF_OK_001: {id:"SF_OK_001", category:"quality", severity:"info", title:"Skill parsed", description:"Skill frontmatter and body were parsed."}
};
export const RULE_LIST = Object.values(RULES);
