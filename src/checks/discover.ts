import path from "node:path";
import { exists, isDir, listFiles, readText, rel } from "../util/files.js";
import type { Skill } from "../types.js";

function parseFrontmatter(content: string): { frontmatter: Record<string,string>; body: string } {
  const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { frontmatter: {}, body: content };
  const frontmatter: Record<string,string> = {};
  for (const line of (m[1] ?? "").split(/\r?\n/)) {
    const mm = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!mm) continue;
    const key = mm[1];
    if (!key) continue;
    frontmatter[key] = (mm[2] ?? "").trim().replace(/^['"]|['"]$/g, "");
  }
  return { frontmatter, body: m[2] ?? "" };
}

export function discoverSkills(root: string): Skill[] {
  const absRoot = path.resolve(root);
  const skillFiles = isDir(absRoot)
    ? listFiles(absRoot).filter((f) => path.basename(f).toLowerCase() === "skill.md")
    : (path.basename(absRoot).toLowerCase() === "skill.md" ? [absRoot] : []);
  return skillFiles.map((skillPath) => {
    const content = readText(skillPath) ?? "";
    const dir = path.dirname(skillPath);
    const files = listFiles(dir).map((f) => ({ path: rel(dir, f), content: readText(f) ?? "" }));
    const { frontmatter, body } = parseFrontmatter(content);
    return { dir, skillPath: rel(absRoot, skillPath), content, frontmatter, body, files };
  });
}
