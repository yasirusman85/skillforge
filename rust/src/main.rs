use std::env;
use std::fs;
use std::path::{Path, PathBuf};

fn main() {
    let mut args = env::args().skip(1);
    let cmd = args.next().unwrap_or_else(|| "lint".to_string());
    let target = args.next().unwrap_or_else(|| ".".to_string());
    if cmd == "--help" || cmd == "-h" {
        println!("skillforge-rs lint [path]");
        return;
    }
    if cmd != "lint" {
        eprintln!("unknown command: {cmd}");
        std::process::exit(2);
    }
    let root = PathBuf::from(target);
    let mut skills = Vec::new();
    collect_skill_files(&root, &mut skills);
    let mut findings = 0usize;
    for skill in &skills {
        let content = fs::read_to_string(skill).unwrap_or_default();
        let rel = skill.strip_prefix(&root).unwrap_or(skill).to_string_lossy().replace('\\', "/");
        if !content.starts_with("---") {
            println!("[high] SF_FM_002 Missing frontmatter :: {rel}");
            findings += 1;
        }
        if !content.contains("name:") {
            println!("[high] SF_FM_003 Missing name :: {rel}");
            findings += 1;
        }
        if !content.contains("description:") {
            println!("[high] SF_FM_004 Missing description :: {rel}");
            findings += 1;
        }
        if content.contains("npx -y") || content.contains("curl | sh") {
            println!("[medium] SF_SF_003 Unpinned/unsafe command :: {rel}");
            findings += 1;
        }
    }
    println!("skills={} findings={}", skills.len(), findings);
    if findings > 0 { std::process::exit(1); }
}

fn collect_skill_files(dir: &Path, out: &mut Vec<PathBuf>) {
    if dir.is_file() {
        if dir.file_name().and_then(|s| s.to_str()).map(|s| s.eq_ignore_ascii_case("SKILL.md")).unwrap_or(false) {
            out.push(dir.to_path_buf());
        }
        return;
    }
    if let Ok(entries) = fs::read_dir(dir) {
        for entry in entries.flatten() {
            let path = entry.path();
            if path.is_dir() {
                let name = path.file_name().and_then(|s| s.to_str()).unwrap_or("");
                if matches!(name, "node_modules" | ".git" | "dist" | "target") { continue; }
                collect_skill_files(&path, out);
            } else if path.file_name().and_then(|s| s.to_str()).map(|s| s.eq_ignore_ascii_case("SKILL.md")).unwrap_or(false) {
                out.push(path);
            }
        }
    }
}
