use serde::Serialize;
use std::path::{Path, PathBuf};
use tauri::{AppHandle, Manager};

#[derive(Serialize)]
pub struct VerifyItem {
    pub category: String,
    pub rel_path: String,
    pub exists: bool,
    pub required: bool,
}

#[derive(Serialize)]
pub struct VerifyResult {
    pub root: String,
    pub items: Vec<VerifyItem>,
    pub total_required: usize,
    pub found_required: usize,
    pub ok: bool,
}

// 妯℃澘蹇呭埄鏂囦欢娓呭崟锛堜笌 codex-dev-os 瀹為檯缁撴瀯涓€涓瀇瀵瑰簲锛?
pub fn required_files() -> Vec<(&'static str, &'static str)> {
    vec![
        // agents (8)
        ("agents", ".codex/agents/pm-agent.toml"),
        ("agents", ".codex/agents/chief-architect.toml"),
        ("agents", ".codex/agents/frontend-agent.toml"),
        ("agents", ".codex/agents/backend-agent.toml"),
        ("agents", ".codex/agents/integration-agent.toml"),
        ("agents", ".codex/agents/reviewer-agent.toml"),
        ("agents", ".codex/agents/qa-debug-agent.toml"),
        ("agents", ".codex/agents/context-scanner.toml"),
        // docs (5)
        ("docs", "docs/AGENTS.md"),
        ("docs", "docs/WORKFLOW.md"),
        ("docs", "docs/PIPELINE.md"),
        ("docs", "docs/LOOPS.md"),
        ("docs", "docs/PROMPTS.md"),
        // prompts (9)
        ("prompts", "prompts/00-bootstrap.md"),
        ("prompts", "prompts/01-prd-parse.md"),
        ("prompts", "prompts/02-acceptance.md"),
        ("prompts", "prompts/03-task-split.md"),
        ("prompts", "prompts/04-dispatch.md"),
        ("prompts", "prompts/05-review.md"),
        ("prompts", "prompts/06-qa.md"),
        ("prompts", "prompts/07-recovery.md"),
        ("prompts", "prompts/08-memory-update.md"),
        // project (4)
        ("project", "project/PRD.md"),
        ("project", "project/REQUIREMENTS.md"),
        ("project", "project/ACCEPTANCE.md"),
        ("project", "project/TASKS.md"),
        // state (4)
        ("state", "state/task-board.json"),
        ("state", "state/agent-status.json"),
        ("state", "state/latest-action.json"),
        ("state", "state/blockers.json"),
        // memory (5)
        ("memory", "memory/decisions.md"),
        ("memory", "memory/issues.md"),
        ("memory", "memory/progress.md"),
        ("memory", "memory/tech-notes.md"),
        ("memory", "memory/changelog.md"),
        // reports (5)
        ("reports", "reports/architecture-review.md"),
        ("reports", "reports/code-review.md"),
        ("reports", "reports/qa-report.md"),
        ("reports", "reports/security-report.md"),
        ("reports", "reports/verification-report.md"),
        // root (3)
        ("root", "LOOP.md"),
        ("root", "README.md"),
        ("root", ".gitignore"),
    ]
}

/// 瑙ｆ瀽鍐呭祵妯℃澘鏍圭洰褰曪細
/// - dev 妯″紡锛歴rc-tauri/resources/template
/// - build 妯″紡锛?resource_dir>/template锛堢敱 tauri.conf.json 閲岀殑 resources 澹版槑鎷疯礉锛?
pub fn resolve_template_root(app: &AppHandle) -> Result<PathBuf, String> {
    let resource_dir = app
        .path()
        .resource_dir()
        .map_err(|e| format!("鏃犳硶瑙ｆ瀽 resource_dir: {}", e))?;

    // 鎵撳寘鍚庯細<resource_dir>/template
    let packaged = resource_dir.join("template");
    if packaged.is_dir() {
        return Ok(packaged);
    }

    // dev 妯″紡锛?resource_dir>/resources/template
    let dev = resource_dir.join("resources").join("template");
    if dev.is_dir() {
        return Ok(dev);
    }

    // 鍏滃簳锛氫粠鍙巤璧栬溅鏂囦欢鍚戜笂鎵惧垏src-tauri/resources/template锛坈argo run 鎯呮櫙锛?
    if let Ok(exe) = std::env::current_exe() {
        let mut cur = exe.as_path();
        while let Some(parent) = cur.parent() {
            let candidate = parent.join("src-tauri").join("resources").join("template");
            if candidate.is_dir() {
                return Ok(candidate);
            }
            let sibling = parent.join("resources").join("template");
            if sibling.is_dir() {
                return Ok(sibling);
            }
            cur = parent;
        }
    }

    Err(format!(
        "鏈兘鎵惧埌鍐呭祵妯℃澘鐩綍銆傚凡灏濊瘯: {:?}, {:?}",
        packaged, dev
    ))
}

#[tauri::command]
pub fn verify_template(app: AppHandle) -> Result<VerifyResult, String> {
    let root = resolve_template_root(&app)?;
    let root_str = root.to_string_lossy().to_string();

    let required = required_files();
    let total_required = required.len();
    let mut items = Vec::with_capacity(total_required);
    let mut found_required = 0usize;

    for (cat, rel) in required {
        let full = root.join(rel);
        let exists = Path::new(&full).exists();
        if exists {
            found_required += 1;
        }
        items.push(VerifyItem {
            category: cat.to_string(),
            rel_path: rel.to_string(),
            exists,
            required: true,
        });
    }

    Ok(VerifyResult {
        root: root_str,
        items,
        total_required,
        found_required,
        ok: found_required == total_required,
    })
}

// ========== 单元测试 ==========

#[cfg(test)]
mod tests {
    use super::*;

    // ========== required_files() 测试 ==========

    #[test]
    fn test_required_files_returns_vec() {
        let files = required_files();
        assert!(!files.is_empty(), "required_files should not be empty");
    }

    #[test]
    fn test_required_files_count() {
        let files = required_files();
        assert_eq!(files.len(), 43, "expected 43 required files");
    }

    #[test]
    fn test_required_files_all_tuples() {
        let files = required_files();
        for (cat, path) in files {
            assert!(!cat.is_empty(), "category should not be empty");
            assert!(!path.is_empty(), "path should not be empty");
            // 验证路径为相对路径（不以 / 开头）
            assert!(
                !path.starts_with('/'),
                "path should not start with /: {}",
                path
            );
        }
    }

    #[test]
    fn test_required_files_categories() {
        let files = required_files();
        let categories: Vec<&str> = files.iter().map(|(c, _)| *c).collect();

        let expected_categories = vec![
            "agents", "docs", "prompts", "project",
            "state", "memory", "reports", "root"
        ];

        for expected in expected_categories {
            assert!(
                categories.contains(&expected),
                "missing category: {}",
                expected
            );
        }
    }

    #[test]
    fn test_required_files_category_counts() {
        let files = required_files();

        let agents: Vec<_> = files.iter().filter(|(c, _)| *c == "agents").collect();
        let docs: Vec<_> = files.iter().filter(|(c, _)| *c == "docs").collect();
        let prompts: Vec<_> = files.iter().filter(|(c, _)| *c == "prompts").collect();
        let project: Vec<_> = files.iter().filter(|(c, _)| *c == "project").collect();
        let state: Vec<_> = files.iter().filter(|(c, _)| *c == "state").collect();
        let memory: Vec<_> = files.iter().filter(|(c, _)| *c == "memory").collect();
        let reports: Vec<_> = files.iter().filter(|(c, _)| *c == "reports").collect();
        let root: Vec<_> = files.iter().filter(|(c, _)| *c == "root").collect();

        assert_eq!(agents.len(), 8, "agents should have 8 files");
        assert_eq!(docs.len(), 5, "docs should have 5 files");
        assert_eq!(prompts.len(), 9, "prompts should have 9 files");
        assert_eq!(project.len(), 4, "project should have 4 files");
        assert_eq!(state.len(), 4, "state should have 4 files");
        assert_eq!(memory.len(), 5, "memory should have 5 files");
        assert_eq!(reports.len(), 5, "reports should have 5 files");
        assert_eq!(root.len(), 3, "root should have 3 files");
    }

    #[test]
    fn test_required_files_agents_paths() {
        let files = required_files();
        let agents: Vec<_> = files.iter()
            .filter(|(c, _)| *c == "agents")
            .map(|(_, p)| *p)
            .collect();

        let expected = vec![
            ".codex/agents/pm-agent.toml",
            ".codex/agents/chief-architect.toml",
            ".codex/agents/frontend-agent.toml",
            ".codex/agents/backend-agent.toml",
            ".codex/agents/integration-agent.toml",
            ".codex/agents/reviewer-agent.toml",
            ".codex/agents/qa-debug-agent.toml",
            ".codex/agents/context-scanner.toml",
        ];

        for exp in expected {
            assert!(
                agents.contains(&exp),
                "missing agent file: {}",
                exp
            );
        }
    }

    #[test]
    fn test_required_files_docs_paths() {
        let files = required_files();
        let docs: Vec<_> = files.iter()
            .filter(|(c, _)| *c == "docs")
            .map(|(_, p)| *p)
            .collect();

        let expected = vec![
            "docs/AGENTS.md",
            "docs/WORKFLOW.md",
            "docs/PIPELINE.md",
            "docs/LOOPS.md",
            "docs/PROMPTS.md",
        ];

        assert_eq!(docs, expected);
    }

    #[test]
    fn test_required_files_prompts_paths() {
        let files = required_files();
        let prompts: Vec<_> = files.iter()
            .filter(|(c, _)| *c == "prompts")
            .map(|(_, p)| *p)
            .collect();

        let expected = vec![
            "prompts/00-bootstrap.md",
            "prompts/01-prd-parse.md",
            "prompts/02-acceptance.md",
            "prompts/03-task-split.md",
            "prompts/04-dispatch.md",
            "prompts/05-review.md",
            "prompts/06-qa.md",
            "prompts/07-recovery.md",
            "prompts/08-memory-update.md",
        ];

        assert_eq!(prompts, expected);
    }

    #[test]
    fn test_required_files_project_paths() {
        let files = required_files();
        let project: Vec<_> = files.iter()
            .filter(|(c, _)| *c == "project")
            .map(|(_, p)| *p)
            .collect();

        let expected = vec![
            "project/PRD.md",
            "project/REQUIREMENTS.md",
            "project/ACCEPTANCE.md",
            "project/TASKS.md",
        ];

        assert_eq!(project, expected);
    }

    #[test]
    fn test_required_files_state_paths() {
        let files = required_files();
        let state: Vec<_> = files.iter()
            .filter(|(c, _)| *c == "state")
            .map(|(_, p)| *p)
            .collect();

        let expected = vec![
            "state/task-board.json",
            "state/agent-status.json",
            "state/latest-action.json",
            "state/blockers.json",
        ];

        assert_eq!(state, expected);
    }

    #[test]
    fn test_required_files_memory_paths() {
        let files = required_files();
        let memory: Vec<_> = files.iter()
            .filter(|(c, _)| *c == "memory")
            .map(|(_, p)| *p)
            .collect();

        let expected = vec![
            "memory/decisions.md",
            "memory/issues.md",
            "memory/progress.md",
            "memory/tech-notes.md",
            "memory/changelog.md",
        ];

        assert_eq!(memory, expected);
    }

    #[test]
    fn test_required_files_reports_paths() {
        let files = required_files();
        let reports: Vec<_> = files.iter()
            .filter(|(c, _)| *c == "reports")
            .map(|(_, p)| *p)
            .collect();

        let expected = vec![
            "reports/architecture-review.md",
            "reports/code-review.md",
            "reports/qa-report.md",
            "reports/security-report.md",
            "reports/verification-report.md",
        ];

        assert_eq!(reports, expected);
    }

    #[test]
    fn test_required_files_root_paths() {
        let files = required_files();
        let root: Vec<_> = files.iter()
            .filter(|(c, _)| *c == "root")
            .map(|(_, p)| *p)
            .collect();

        let expected = vec![
            "LOOP.md",
            "README.md",
            ".gitignore",
        ];

        assert_eq!(root, expected);
    }

    // ========== VerifyItem 测试 ==========

    #[test]
    fn test_verify_item_creation() {
        let item = VerifyItem {
            category: "docs".to_string(),
            rel_path: "docs/AGENTS.md".to_string(),
            exists: true,
            required: true,
        };

        assert_eq!(item.category, "docs");
        assert_eq!(item.rel_path, "docs/AGENTS.md");
        assert!(item.exists);
        assert!(item.required);
    }

    #[test]
    fn test_verify_item_serialize() {
        let item = VerifyItem {
            category: "test".to_string(),
            rel_path: "test.md".to_string(),
            exists: false,
            required: true,
        };

        let json = serde_json::to_string(&item).unwrap();
        assert!(json.contains("\"category\":\"test\""));
        assert!(json.contains("\"rel_path\":\"test.md\""));
        assert!(json.contains("\"exists\":false"));
        assert!(json.contains("\"required\":true"));
    }

    // ========== VerifyResult 测试 ==========

    #[test]
    fn test_verify_result_creation() {
        let items = vec![
            VerifyItem {
                category: "root".to_string(),
                rel_path: "README.md".to_string(),
                exists: true,
                required: true,
            },
        ];

        let result = VerifyResult {
            root: "/path/to/template".to_string(),
            items,
            total_required: 1,
            found_required: 1,
            ok: true,
        };

        assert_eq!(result.root, "/path/to/template");
        assert_eq!(result.total_required, 1);
        assert_eq!(result.found_required, 1);
        assert!(result.ok);
    }

    #[test]
    fn test_verify_result_ok_when_all_found() {
        let result = VerifyResult {
            root: "/test".to_string(),
            items: vec![],
            total_required: 5,
            found_required: 5,
            ok: true,
        };

        assert!(result.ok);
        assert_eq!(result.total_required, result.found_required);
    }

    #[test]
    fn test_verify_result_not_ok_when_missing() {
        let result = VerifyResult {
            root: "/test".to_string(),
            items: vec![],
            total_required: 5,
            found_required: 3,
            ok: false,
        };

        assert!(!result.ok);
        assert_ne!(result.total_required, result.found_required);
    }

    #[test]
    fn test_verify_result_serialize() {
        let result = VerifyResult {
            root: "/template".to_string(),
            items: vec![
                VerifyItem {
                    category: "docs".to_string(),
                    rel_path: "docs/AGENTS.md".to_string(),
                    exists: true,
                    required: true,
                },
            ],
            total_required: 43,
            found_required: 42,
            ok: false,
        };

        let json = serde_json::to_string(&result).unwrap();
        assert!(json.contains("\"root\":\"/template\""));
        assert!(json.contains("\"total_required\":43"));
        assert!(json.contains("\"found_required\":42"));
        assert!(json.contains("\"ok\":false"));
    }

    // ========== 路径验证逻辑测试 ==========

    #[test]
    fn test_path_join_logic() {
        // 测试 Path::join 行为（Windows 可能使用 \ 作为分隔符）
        let root = Path::new("C:/template");
        let rel = ".codex/agents/pm-agent.toml";
        let full = root.join(rel);

        // 验证路径包含根目录和相对路径
        let full_str = full.to_string_lossy();
        assert!(full_str.contains("C:"));
        assert!(full_str.contains("template"));
        assert!(full_str.contains("pm-agent.toml"));
    }

    #[test]
    fn test_path_exists_check() {
        let phantom = Path::new("C:/phantom/path/does/not/exist/file.toml");
        assert!(!phantom.exists());

        let verify_file = Path::new("verify.rs");
        assert!(verify_file.to_str().is_some());
    }

    #[test]
    fn test_rel_path_format() {
        let files = required_files();

        for (_, path) in files {
            // 验证路径为相对路径（不以 / 开头）
            assert!(
                !path.starts_with('/'),
                "path should not start with /: {}",
                path
            );
        }
    }

    #[test]
    fn test_rel_path_no_trailing_slash() {
        let files = required_files();

        for (_, path) in files {
            assert!(
                !path.ends_with('/'),
                "path should not end with /: {}",
                path
            );
        }
    }

    // ========== 边界条件测试 ==========

    #[test]
    fn test_required_files_no_duplicates() {
        let files = required_files();
        let paths: Vec<&str> = files.iter().map(|(_, p)| *p).collect();
        let unique: std::collections::HashSet<_> = paths.iter().collect();

        assert_eq!(
            paths.len(),
            unique.len(),
            "found duplicate paths in required_files"
        );
    }

    #[test]
    fn test_verify_result_empty_items() {
        let result = VerifyResult {
            root: "/empty".to_string(),
            items: vec![],
            total_required: 0,
            found_required: 0,
            ok: true,
        };

        assert!(result.ok);
        assert!(result.items.is_empty());
    }

    #[test]
    fn test_verify_item_exact_count_in_result() {
        let files = required_files();
        let result_items: Vec<VerifyItem> = files
            .iter()
            .map(|(cat, rel)| VerifyItem {
                category: cat.to_string(),
                rel_path: rel.to_string(),
                exists: false,
                required: true,
            })
            .collect();

        let result = VerifyResult {
            root: "/test".to_string(),
            items: result_items,
            total_required: files.len(),
            found_required: 0,
            ok: false,
        };

        assert_eq!(result.items.len(), result.total_required);
    }
}
