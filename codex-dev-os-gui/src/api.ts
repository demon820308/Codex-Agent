import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import type {
  VerifyResult,
  CopyResult,
  ProjectSnapshot,
} from "./types";

export async function pickDirectory(title = "选择目录"): Promise<string | null> {
  const picked = await open({
    directory: true,
    multiple: false,
    title,
  });
  if (!picked) return null;
  return typeof picked === "string" ? picked : (picked as unknown as string);
}

/** 校验内嵌模板（无参数，模板路径由 Rust 内部解析） */
export function verifyTemplate(): Promise<VerifyResult> {
  return invoke<VerifyResult>("verify_template");
}

/** 把内嵌模板复制到目标目录 */
export function copyTemplate(dst: string): Promise<CopyResult> {
  return invoke<CopyResult>("copy_template", { dst });
}

export function loadProject(path: string): Promise<ProjectSnapshot> {
  return invoke<ProjectSnapshot>("load_project", { path });
}
