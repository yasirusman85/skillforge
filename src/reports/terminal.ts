import type { ScanResult } from "../types.js";
import { VERSION } from "../version.js";
const C: Record<string,string> = {critical:"\u001b[35m",high:"\u001b[31m",medium:"\u001b[33m",low:"\u001b[36m",info:"\u001b[90m"};
const R="\u001b[0m";
function p(t:string,c:string|undefined,n:boolean){ return !n&&c?`${c}${t}${R}`:t; }
export function renderTerminal(result: ScanResult, noColor=false){
  const lines = [`${p(`SkillForge v${VERSION}`,"\u001b[36m",noColor)}  ${result.root}`,"",`Skills        ${result.stats.skills} · ${result.stats.files} files` ,`Score         ${result.score.overall}/100 (${result.score.grade})  ${result.score.categories.map((c)=>`${c.category} ${c.score}`).join(" · ")}`,""];
  if(!result.findings.length){ lines.push("No findings."); return lines.join("\n"); }
  lines.push("Findings");
  for(const f of result.findings){ lines.push(`${p(`[${f.severity}]`,C[f.severity],noColor)}  ${f.title}  ${p(f.ruleId,"\u001b[2m",noColor)}`,`        ${f.path}`,`        ${f.detail}`,`        evidence: ${f.evidence}`,`        fix: ${f.suggestion}`); }
  return lines.join("\n");
}
