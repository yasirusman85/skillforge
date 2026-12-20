export type Severity = "critical" | "high" | "medium" | "low" | "info";
export type Category = "frontmatter" | "trigger" | "structure" | "safety" | "quality";

export interface SkillFile { path: string; content: string; }
export interface Skill { dir: string; skillPath: string; content: string; frontmatter: Record<string, string>; body: string; files: SkillFile[]; }
export interface Finding { id: string; ruleId: string; category: Category; severity: Severity; title: string; detail: string; evidence: string; path: string; suggestion: string; }
export interface FindingCounts { critical:number; high:number; medium:number; low:number; info:number; total:number; }
export interface CategoryScore { category: Category; score: number; deductions: number; }
export interface SkillScore { overall:number; grade:string; categories: CategoryScore[]; }
export interface Stats { skills:number; files:number; findings:number; }
export interface ScanResult { version:string; root:string; generatedAt:string; skills:string[]; findings:Finding[]; stats:Stats; score:SkillScore; counts:FindingCounts; }
