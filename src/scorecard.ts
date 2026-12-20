import type { Category, CategoryScore, Finding, FindingCounts, Severity, SkillScore } from "./types.js";
const CATS: Category[] = ["frontmatter","trigger","structure","safety","quality"];
const DEDUCT: Record<Severity,number> = {critical:30, high:18, medium:9, low:3, info:0};
export function countFindings(findings: Finding[]): FindingCounts {
  return findings.reduce<FindingCounts>((a,f)=>{a[f.severity]+=1;a.total+=1;return a;},{critical:0,high:0,medium:0,low:0,info:0,total:0});
}
function grade(score:number){ if(score>=90) return "A"; if(score>=80) return "B"; if(score>=70) return "C"; if(score>=60) return "D"; return "F"; }
export function computeScore(findings: Finding[]): SkillScore {
  const categories: CategoryScore[] = CATS.map((category)=>{ const deductions = findings.reduce((t,f)=> f.category===category ? t+DEDUCT[f.severity]:t,0); return {category,deductions,score:Math.max(0,100-deductions)}; });
  const overall = Math.round(categories.reduce((t,c)=>t+c.score,0)/categories.length);
  return { overall, grade: grade(overall), categories };
}
