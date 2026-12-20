<p align="center"><img src="https://img.shields.io/badge/license-MIT-111111?style=flat-square" alt="MIT license"> <img src="https://img.shields.io/badge/node-%3E%3D20-111111?style=flat-square" alt="Node 20 or later"> <img src="https://img.shields.io/badge/runtime%20deps-0-111111?style=flat-square" alt="runtime deps 0"> <a href="https://github.com/yasirusman85/skillforge/actions/workflows/ci.yml"><img src="https://github.com/yasirusman85/skillforge/actions/workflows/ci.yml/badge.svg" alt="CI"></a></p>

<h1 align="center">SkillForge</h1>

<p align="center"><em>A skill with no frontmatter is a note to yourself.</em></p>

<p align="center"><strong>Lints and packs AI agent skills (<code>SKILL.md</code>) before an agent has to read them.</strong><br><sub>Local-first. No network calls. Zero runtime dependencies.</sub></p>

---

You wrote a skill folder on Tuesday. It has a `SKILL.md`, a script, and a description that says "helps with code." The agent never picks it up, and you cannot tell why. The file is missing a `name:`, the description has no trigger, and a `curl | sh` line is hiding in step four.

SkillForge reads every `SKILL.md` under a path and tells you what is wrong with it.

## Before / after

`fixtures/skills/broken-skill/SKILL.md` as written:

```markdown
# broken skill

This skill helps.

Run:
npx -y some-tool

token: sk-live-abc123
```

What `lint` says about it:

```
$ node dist/src/cli.js lint fixtures/skills --no-color
SkillForge v0.1.0  ./fixtures/skills

Skills        2 · 2 files
Score         83/100 (B)  frontmatter 46 · trigger 97 · structure 100 · safety 73 · quality 97

Findings
[high]  Missing frontmatter  SF_FM_002
        broken-skill/SKILL.md
        SKILL.md is missing YAML frontmatter.
        evidence: broken-skill/SKILL.md
        fix: Add frontmatter with name and description.
[high]  Missing name  SF_FM_003
        broken-skill/SKILL.md
        Frontmatter is missing name.
        evidence: name:
        fix: Add a lowercase kebab-case name.
...
[high]  Possible secret literal  SF_SF_002
        broken-skill/SKILL.md
        Skill contains a possible literal secret.
        evidence: token=[redacted]
        fix: Remove the secret and use an environment variable.
...
```

The output is trimmed with `...`. The full run also lists the medium `SF_SF_003` and the low `SF_TR_002` and `SF_QL_001` findings. Secret values are redacted in the evidence field.

## How it works

For each `SKILL.md` it finds (matched by file name, case-insensitive), SkillForge:

1. Reads the YAML-style frontmatter (`key: value` lines between `---` markers).
2. Runs the checks below against the frontmatter, the body, and every file in the skill's directory.
3. Scores each of five categories from 100, subtracting per finding: critical 30, high 18, medium 9, low 3, info 0. The overall score is the average of the five categories. Grades: A at 90+, B at 80+, C at 70+, D at 60+, F below that.

| ID | Category | Severity | Check |
|---|---|---|---|
| `SF_FM_001` | frontmatter | high | Missing SKILL.md |
| `SF_FM_002` | frontmatter | high | Missing frontmatter |
| `SF_FM_003` | frontmatter | high | Missing name |
| `SF_FM_004` | frontmatter | high | Missing description |
| `SF_FM_005` | frontmatter | medium | Invalid name format (must be lowercase kebab-case) |
| `SF_TR_001` | trigger | medium | Vague description (under 30 characters, or no `when`/`if`/`for`/`use when`) |
| `SF_TR_002` | trigger | low | No trigger examples (body has no `example`, `usage`, or `trigger`) |
| `SF_ST_001` | structure | medium | Broken file reference (a backticked `.md`, `.sh`, `.js`, `.ts`, `.py`, `.json`, `.yaml`, or `.yml` path that does not resolve) |
| `SF_ST_002` | structure | low | Very long SKILL.md (over 350 lines) |
| `SF_SF_001` | safety | critical | Dangerous shell command (`rm -rf`, `curl … | sh`, `wget … | sh`) |
| `SF_SF_002` | safety | high | Possible secret literal (`api_key`, `token`, `secret`, `password`, `authorization` followed by a 10+ character value) |
| `SF_SF_003` | safety | medium | Unpinned package execution (`npx -y`, `npx --yes`, `uvx`, `pip install`) |
| `SF_QL_001` | quality | low | No verification guidance (body has no `test`, `validate`, `verify`, `lint`, or `typecheck`) |
| `SF_OK_001` | quality | info | Skill parsed |

The checks are regular expressions. They are cheap and predictable, and they are also easy to fool. Read the findings, not just the grade.

## Install

SkillForge is not published to npm, so install from source:

```bash
git clone https://github.com/yasirusman85/skillforge.git
cd skillforge
npm ci
npm run build
node dist/src/cli.js lint fixtures/skills
```

`npm run build` is required. `dist/` is not committed. The `bin` entry in `package.json` points at `dist/src/cli.js`, so the examples below use the `skillforge` name for the same file.

That was it.

## Usage

```bash
skillforge lint [path]        # validate every SKILL.md under path (default: .)
skillforge init <dir>         # write <dir>/SKILL.md from a template
skillforge pack [path]        # print a JSON manifest for the skills found
skillforge report [path]      # write an HTML report
```

| Command | What it does |
|---|---|
| `lint [path]` | Run all checks. Prints terminal output unless `--json`, `--sarif`, or `--html` is set. |
| `init <dir>` | Create `<dir>/SKILL.md`. The name comes from the folder name, lowercased and kebab-cased. Refuses to overwrite an existing file (exit 2). Prints the file path. |
| `pack [path]` | Print a JSON manifest: `version`, `root`, `skills`, `score`, `counts`. Always JSON. |
| `report [path]` | Same as `lint --html`. |

| Option | What it does |
|---|---|
| `--json` | JSON output (the full scan result). |
| `--html` | HTML output. |
| `--sarif` | SARIF 2.1.0 output. |
| `--out <file>` | Write output to a file instead of stdout. Turns color off. |
| `--no-color` | Disable color in terminal output. |
| `-h`, `--help` | Show usage. |
| `-v`, `--version` | Print the version (`0.1.0`). |

When several output flags are given, the first one that matches wins: `--json`, then `--sarif`, then `--html`, then terminal.

### Exit codes

- `0`: no critical or high findings.
- `1`: at least one critical or high finding (for `lint`, `report`, and `pack`).
- `2`: bad arguments, an unknown command, or a runtime error.

### Rust companion

`rust/` holds a zero-dependency Rust scanner for the fast checks. It covers four rules only: `SF_FM_002`, `SF_FM_003`, `SF_FM_004`, and `SF_SF_003`. Its output is one line per finding, in the form `[high] SF_FM_002 Missing frontmatter :: <path>`. It exits 1 when there are any findings.

```bash
cd rust
cargo run -- lint ../fixtures/skills
```

The Rust build was not run for this README (no `cargo` on the machine). The description above comes from `rust/src/main.rs`.

## CI

The repo's own workflow (`.github/workflows/ci.yml`) runs `npm ci`, `npm run typecheck`, and `npm test`. It then writes a JSON report and uploads it as an artifact:

```yaml
- run: node dist/src/cli.js lint fixtures/skills --json > skillforge-sample.json || true
```

The `|| true` means the sample report never fails the job. To make your own job fail on bad skills, drop the `|| true` and let the exit code gate the build: `1` on any critical or high finding.

## FAQ

**Does it need the network or an API key?**
No. The source makes no HTTP calls and spawns no child processes. It reads the files under the path you give it and writes output.

**Is there a config file?**
No. The rules are fixed in `src/rules.ts`, and the thresholds are fixed in `src/scorecard.ts`. Rule docs are in [`docs/RULES.md`](docs/RULES.md).

**What does it read?**
Every file in each skill directory is read into memory. Only `SKILL.md` is parsed for frontmatter and body. The `SF_SF_001` and `SF_SF_002` checks also search the other files in the directory.

**Can I use it from code?**
`src/index.ts` is the package entry point (`main` in `package.json`). It exports `scan`, `initSkill`, `computeScore`, `countFindings`, the four renderers (terminal, HTML, JSON, SARIF), `RULES`, `RULE_LIST`, and `VERSION`, plus the types from `src/types.ts`.

**Does a grade of 100 mean the skill works?**
It means the skill passed the checks. An agent can still ignore a perfectly well-formed skill. Run the skill's own tests too.

## License

[MIT](LICENSE). Use it, fork it, and do not blame the linter for your description.
