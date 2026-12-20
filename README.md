<div align="center">

# SkillForge

### Skills are the new plugins.
### Most of them are broken.

Build, validate, test, and package reusable AI agent skills.

[![CI](https://github.com/yasirusman85/skillforge/actions/workflows/ci.yml/badge.svg)](https://github.com/yasirusman85/skillforge/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-111827.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](package.json)
[![Runtime deps](https://img.shields.io/badge/runtime_deps-0-2ea44f.svg)](package.json)
[![Rust companion](https://img.shields.io/badge/rust-companion-000000.svg)](rust/)

<br/>

`SKILL.md` + `frontmatter` + `scripts` + `tests` = **a skill that actually works**

<sub>Local-first. No API key. No network.</sub>

</div>

---

## Why

Agent skills are easy to write and easy to ship broken:

- missing `name`/`description`
- vague triggers ("helps with code")
- broken script paths
- unsafe shell commands
- no examples, no tests, no contract

SkillForge is a linter + packager for skills.

## Quick start

```bash
npm install
npm run build
node dist/src/cli.js lint fixtures/skills
```

Published-package shape:

```bash
npx skillforge lint ./skills
```

## Commands

```bash
skillforge lint [path]      # validate skills
skillforge init <dir>       # scaffold a skill
skillforge pack <skillDir>  # emit a portable skill bundle manifest
skillforge report [path] --html
```

## What it checks

| Area | Checks |
|---|---|
| Frontmatter | required fields, name format, description quality |
| Triggering | clear "when to use" guidance, actionable description |
| Structure | SKILL.md exists, scripts/references resolve, no empty placeholders |
| Safety | dangerous shell patterns, secret literals, unpinned package installs |
| Quality | examples present, test/validation hint present, size/clarity limits |

## Rust companion

A small zero-dependency Rust scanner lives in [`rust/`](rust/) for fast `SKILL.md` checks:

```bash
cd rust
cargo run -- lint ../fixtures/skills
```

## Development

```bash
npm install
npm run typecheck
npm test
```

## License

MIT
