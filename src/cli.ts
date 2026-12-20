import { mkdirSync, existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { initSkill, scan } from "./engine.js";
import { writeOutput } from "./reports/index.js";
import { renderHtml } from "./reports/html.js";
import { renderJson } from "./reports/json.js";
import { renderSarif } from "./reports/sarif.js";
import { renderTerminal } from "./reports/terminal.js";
import { VERSION } from "./version.js";

type Command = "lint" | "init" | "pack" | "report";
interface Cli { command: Command; target: string; name?: string; json:boolean; html:boolean; sarif:boolean; out?:string; noColor:boolean; help:boolean; version:boolean; errors:string[]; }

const USAGE = `SkillForge v${VERSION}

Usage:
  skillforge lint [path]        Validate skills
  skillforge init <dir>         Scaffold a SKILL.md
  skillforge pack [path]        Emit a skill bundle manifest
  skillforge report [path]      HTML report

Options:
  --json      JSON output
  --html      HTML output
  --sarif     SARIF output
  --out <f>   Write output to file
  --no-color  Disable color
  --help      Show help
  --version   Show version
`;

function parse(argv: string[]): Cli {
  const cli: Cli = { command: "lint", target: ".", json:false, html:false, sarif:false, noColor:false, help:false, version:false, errors:[] };
  let cmdSet = false;
  for (let i=0;i<argv.length;i++) {
    const a = argv[i]; if(!a) continue;
    if (a==="--help"||a==="-h") { cli.help=true; continue; }
    if (a==="--version"||a==="-v") { cli.version=true; continue; }
    if (a==="--json") { cli.json=true; continue; }
    if (a==="--html") { cli.html=true; continue; }
    if (a==="--sarif") { cli.sarif=true; continue; }
    if (a==="--no-color") { cli.noColor=true; continue; }
    if (a==="--out") { const v=argv[++i]; if(!v) cli.errors.push("--out requires a value"); else cli.out=v; continue; }
    if (a.startsWith("--")) { cli.errors.push(`Unknown option: ${a}`); continue; }
    if (!cmdSet) {
      if (["lint","init","pack","report"].includes(a)) { cli.command = a as Command; cmdSet=true; } else { cli.errors.push(`Unknown command: ${a}`); }
      continue;
    }
    if (cli.target === ".") { cli.target = a; continue; }
    cli.errors.push(`Unexpected argument: ${a}`);
  }
  return cli;
}

function main(): void {
  const cli = parse(process.argv.slice(2));
  if (cli.version) { process.stdout.write(`${VERSION}\n`); return; }
  if (cli.help) { process.stdout.write(USAGE); return; }
  if (cli.errors.length) { process.stderr.write(`${cli.errors.join("\n")}\n\n${USAGE}`); process.exitCode=2; return; }

  if (cli.command === "init") {
    const dir = path.resolve(cli.target);
    mkdirSync(dir, { recursive: true });
    const file = path.join(dir, "SKILL.md");
    if (existsSync(file)) { process.stderr.write(`skillforge: ${file} already exists\n`); process.exitCode=2; return; }
    const name = path.basename(dir).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") || "my-skill";
    writeFileSync(file, initSkill(dir, name), "utf8");
    process.stdout.write(`${file}\n`);
    return;
  }

  const result = scan(cli.target);
  const noColor = cli.noColor || Boolean(cli.out);
  if (cli.command === "pack") {
    const manifest = { version: result.version, root: result.root, skills: result.skills, score: result.score, counts: result.counts };
    writeOutput(renderJson(manifest), cli.out); 
    if (result.counts.critical > 0 || result.counts.high > 0) process.exitCode = 1;
    return;
  }
  const content = cli.json ? renderJson(result)
    : cli.sarif ? renderSarif(result)
    : (cli.html || cli.command === "report") ? renderHtml(result)
    : renderTerminal(result, noColor);
  writeOutput(content, cli.out);
  if (result.counts.critical > 0 || result.counts.high > 0) process.exitCode = 1;
}

try { main(); } catch (error) { const msg = error instanceof Error ? error.message : String(error); process.stderr.write(`skillforge: ${msg}\n`); process.exitCode=2; }
