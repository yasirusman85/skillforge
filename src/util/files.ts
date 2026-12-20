import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
const IGNORED = new Set(["node_modules",".git","dist","coverage",".next",".cache"]);
export function exists(target:string){ return existsSync(target); }
export function isDir(target:string){ try { return statSync(target).isDirectory(); } catch { return false; } }
export function readText(target:string){ try { return readFileSync(target,"utf8").replace(/^\uFEFF/,""); } catch { return undefined; } }
export function listFiles(root:string): string[] {
  if (!existsSync(root)) return [];
  const out: string[] = []; const pending=[root];
  while (pending.length && out.length < 10000) {
    const dir = pending.pop(); if(!dir) continue;
    for (const e of readdirSync(dir,{withFileTypes:true})) {
      if (IGNORED.has(e.name)) continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) pending.push(full); else if (e.isFile()) out.push(full);
    }
  }
  return out.sort();
}
export function rel(root:string, target:string){ const r = path.relative(root,target); return r.split(path.sep).join("/") || "."; }
