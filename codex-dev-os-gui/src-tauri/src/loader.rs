use serde::Serialize;
use serde_json::Value;
use std::fs;
use std::path::{Path, PathBuf};

#[derive(Serialize)]
pub struct ProjectSnapshot {
    pub root: String,
    pub exists: bool,
    // project/*.md raw content
    pub prd: Option<String>,
    pub requirements: Option<String>,
    pub acceptance: Option<String>,
    pub tasks: Option<String>,
    // state/*.json parsed
    pub task_board: Option<Value>,
    pub agent_status: Option<Value>,
    pub latest_action: Option<Value>,
    pub blockers: Option<Value>,
    // memory/*.md raw
    pub memory: MemoryBundle,
    // reports/*.md raw
    pub reports: ReportsBundle,
    // checkpoints
    pub checkpoints: Vec<CheckpointInfo>,
}

#[derive(Serialize, Default)]
pub struct MemoryBundle {
    pub decisions: Option<String>,
    pub issues: Option<String>,
    pub progress: Option<String>,
    pub tech_notes: Option<String>,
    pub changelog: Option<String>,
}

#[derive(Serialize, Default)]
pub struct ReportsBundle {
    pub architecture_review: Option<String>,
    pub code_review: Option<String>,
    pub qa_report: Option<String>,
    pub security_report: Option<String>,
    pub verification_report: Option<String>,
}

#[derive(Serialize)]
pub struct CheckpointInfo {
    pub name: String,
    pub rel_path: String,
    pub snapshot: Option<Value>,
    pub has_requirements: bool,
    pub has_tasks: bool,
    pub has_acceptance: bool,
}

fn read_file(p: &Path) -> Option<String> {
    fs::read_to_string(p).ok()
}

fn read_json(p: &Path) -> Option<Value> {
    let s = fs::read_to_string(p).ok()?;
    serde_json::from_str(&s).ok()
}

#[tauri::command]
pub fn load_project(path: String) -> Result<ProjectSnapshot, String> {
    let root = PathBuf::from(&path);
    if !root.is_dir() {
        return Ok(ProjectSnapshot {
            root: path,
            exists: false,
            prd: None,
            requirements: None,
            acceptance: None,
            tasks: None,
            task_board: None,
            agent_status: None,
            latest_action: None,
            blockers: None,
            memory: Default::default(),
            reports: Default::default(),
            checkpoints: Vec::new(),
        });
    }

    // project
    let prd = read_file(&root.join("project/PRD.md"));
    let requirements = read_file(&root.join("project/REQUIREMENTS.md"));
    let acceptance = read_file(&root.join("project/ACCEPTANCE.md"));
    let tasks = read_file(&root.join("project/TASKS.md"));

    // state
    let task_board = read_json(&root.join("state/task-board.json"));
    let agent_status = read_json(&root.join("state/agent-status.json"));
    let latest_action = read_json(&root.join("state/latest-action.json"));
    let blockers = read_json(&root.join("state/blockers.json"));

    // memory
    let memory = MemoryBundle {
        decisions: read_file(&root.join("memory/decisions.md")),
        issues: read_file(&root.join("memory/issues.md")),
        progress: read_file(&root.join("memory/progress.md")),
        tech_notes: read_file(&root.join("memory/tech-notes.md")),
        changelog: read_file(&root.join("memory/changelog.md")),
    };

    // reports
    let reports = ReportsBundle {
        architecture_review: read_file(&root.join("reports/architecture-review.md")),
        code_review: read_file(&root.join("reports/code-review.md")),
        qa_report: read_file(&root.join("reports/qa-report.md")),
        security_report: read_file(&root.join("reports/security-report.md")),
        verification_report: read_file(&root.join("reports/verification-report.md")),
    };

    // checkpoints
    let mut checkpoints = Vec::new();
    let cp_root = root.join("checkpoints");
    if cp_root.is_dir() {
        if let Ok(entries) = fs::read_dir(&cp_root) {
            let mut list: Vec<_> = entries.filter_map(|e| e.ok()).collect();
            list.sort_by_key(|e| e.file_name());
            for entry in list {
                let p = entry.path();
                if !p.is_dir() {
                    continue;
                }
                let name = entry.file_name().to_string_lossy().to_string();
                let rel = format!("checkpoints/{}", name);
                let snapshot = read_json(&p.join("snapshot.json"));
                checkpoints.push(CheckpointInfo {
                    name,
                    rel_path: rel,
                    snapshot,
                    has_requirements: p.join("REQUIREMENTS.md").exists(),
                    has_tasks: p.join("TASKS.md").exists(),
                    has_acceptance: p.join("ACCEPTANCE.md").exists(),
                });
            }
        }
    }

    Ok(ProjectSnapshot {
        root: path,
        exists: true,
        prd,
        requirements,
        acceptance,
        tasks,
        task_board,
        agent_status,
        latest_action,
        blockers,
        memory,
        reports,
        checkpoints,
    })
}
