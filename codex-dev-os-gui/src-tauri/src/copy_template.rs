use serde::Serialize;
use std::fs;
use std::path::{Path, PathBuf};
use tauri::{AppHandle, Emitter};
use walkdir::WalkDir;

use crate::verify::resolve_template_root;

#[derive(Serialize, Clone)]
pub struct CopyProgress {
    pub copied: usize,
    pub total: usize,
    pub current: String,
}

#[derive(Serialize)]
pub struct CopyResult {
    pub copied_count: usize,
    pub files: Vec<String>,
}

// 复制时跳过的目录（避免拷贝 node_modules / git 对象等）
fn should_skip(rel: &Path) -> bool {
    for comp in rel.components() {
        let s = comp.as_os_str().to_string_lossy();
        if matches!(
            s.as_ref(),
            "node_modules" | ".git" | "target" | "dist" | "build" | ".vite"
        ) {
            return true;
        }
    }
    false
}

#[tauri::command]
pub async fn copy_template(
    app: AppHandle,
    dst: String,
) -> Result<CopyResult, String> {
    let src_root = resolve_template_root(&app)?;
    let dst_root = PathBuf::from(&dst);

    if !src_root.is_dir() {
        return Err(format!("内嵌模板目录无效: {:?}", src_root));
    }

    // 目标目录规则：允许不存在或为空
    if dst_root.exists() {
        let mut entries = fs::read_dir(&dst_root).map_err(|e| e.to_string())?;
        if entries.next().is_some() {
            return Err(format!("目标目录非空，拒绝覆盖: {}", dst));
        }
    } else {
        fs::create_dir_all(&dst_root).map_err(|e| e.to_string())?;
    }

    // 先扫描得到总数，便于进度显示
    let candidates: Vec<_> = WalkDir::new(&src_root)
        .into_iter()
        .filter_map(|e| e.ok())
        .filter(|e| {
            let rel = e.path().strip_prefix(&src_root).unwrap_or(e.path());
            !should_skip(rel)
        })
        .collect();

    let total = candidates.iter().filter(|e| e.file_type().is_file()).count();

    let mut copied_count = 0usize;
    let mut files = Vec::new();

    for entry in candidates {
        let path = entry.path();
        let rel = path.strip_prefix(&src_root).map_err(|e| e.to_string())?;
        if rel.as_os_str().is_empty() {
            continue;
        }
        let target = dst_root.join(rel);

        if entry.file_type().is_dir() {
            fs::create_dir_all(&target).map_err(|e| e.to_string())?;
        } else if entry.file_type().is_file() {
            if let Some(parent) = target.parent() {
                fs::create_dir_all(parent).map_err(|e| e.to_string())?;
            }
            fs::copy(path, &target).map_err(|e| e.to_string())?;
            copied_count += 1;
            files.push(rel.to_string_lossy().to_string());

            let _ = app.emit(
                "copy_progress",
                CopyProgress {
                    copied: copied_count,
                    total,
                    current: rel.to_string_lossy().to_string(),
                },
            );
        }
    }

    Ok(CopyResult {
        copied_count,
        files,
    })
}
