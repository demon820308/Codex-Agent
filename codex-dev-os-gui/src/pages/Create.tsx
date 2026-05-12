import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, FolderOpen, Rocket } from "lucide-react";
import { listen } from "@tauri-apps/api/event";
import { useAppStore } from "../store";
import { copyTemplate, pickDirectory } from "../api";
import type { CopyProgress } from "../types";

export default function Create() {
  const nav = useNavigate();
  const { verifyResult, setProjectPath } = useAppStore();
  const [target, setTarget] = useState<string | null>(null);
  const [progress, setProgress] = useState<CopyProgress | null>(null);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unlisten = listen<CopyProgress>("copy_progress", (e) => {
      setProgress(e.payload);
    });
    return () => {
      void unlisten.then((fn) => fn());
    };
  }, []);

  async function pickTarget() {
    const p = await pickDirectory("选择目标目录（必须为空或不存在）");
    if (p) setTarget(p);
  }

  async function doCopy() {
    if (!target) return;
    setRunning(true);
    setError(null);
    setDone(false);
    try {
      await copyTemplate(target);
      setDone(true);
    } catch (e: unknown) {
      setError(String(e));
    } finally {
      setRunning(false);
    }
  }

  function openDashboard() {
    if (target) {
      setProjectPath(target);
      nav("/dashboard");
    }
  }

  const canCopy = !!target && !running && verifyResult?.ok === true;

  return (
    <div className="h-full flex flex-col">
      <header className="px-8 py-4 bg-white border-b border-slate-200 flex items-center gap-3">
        <button
          onClick={() => nav("/verify")}
          className="p-2 rounded hover:bg-slate-100"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-lg font-semibold text-slate-800">创建新项目</h1>
      </header>

      <main className="flex-1 overflow-auto p-6 max-w-3xl mx-auto w-full">
        <div className="bg-white border border-slate-200 rounded-lg p-5 mb-5 space-y-4">
          <Row label="模板来源" value={verifyResult?.root || "内嵌于程序"} />
          <Row
            label="校验状态"
            value={
              verifyResult?.ok
                ? `✅ 完整（${verifyResult.found_required}/${verifyResult.total_required}）`
                : "❌ 请先回到上一步校验"
            }
          />
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 mb-5">
          <div className="text-sm font-medium text-slate-700 mb-3">
            目标目录
          </div>
          <div className="flex gap-2">
            <div className="flex-1 font-mono text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded break-all min-h-[40px]">
              {target || <span className="text-slate-400">（未选择）</span>}
            </div>
            <button
              onClick={pickTarget}
              disabled={running}
              className="px-3 py-2 text-sm border border-slate-300 rounded hover:bg-slate-50 flex items-center gap-1 disabled:opacity-50"
            >
              <FolderOpen className="w-4 h-4" />
              选择
            </button>
          </div>
          <div className="text-xs text-slate-400 mt-2">
            目录必须不存在或为空；已有内容将被拒绝以免覆盖。
          </div>
        </div>

        {progress && running && (
          <div className="bg-white border border-slate-200 rounded-lg p-5 mb-5">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-600">
                正在复制 {progress.copied} / {progress.total}
              </span>
              <span className="text-slate-400 tabular-nums">
                {progress.total > 0
                  ? Math.round((progress.copied / progress.total) * 100)
                  : 0}
                %
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded overflow-hidden">
              <div
                className="h-full bg-brand-500 transition-all"
                style={{
                  width: `${
                    progress.total > 0
                      ? (progress.copied / progress.total) * 100
                      : 0
                  }%`,
                }}
              />
            </div>
            <div className="text-xs text-slate-400 mt-2 font-mono truncate">
              {progress.current}
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded p-3 text-sm mb-5">
            {error}
          </div>
        )}

        {done && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-5 mb-5">
            <div className="flex items-center gap-2 text-emerald-700 font-semibold mb-2">
              <Rocket className="w-5 h-5" />
              项目已创建！
            </div>
            <div className="text-sm text-slate-700 space-y-1">
              <div>下一步：</div>
              <ol className="list-decimal ml-5 space-y-1">
                <li>
                  编辑 <code className="bg-white px-1 rounded">project/PRD.md</code> 写入需求
                </li>
                <li>
                  在 Codex 里打开该目录，粘贴 <code className="bg-white px-1 rounded">prompts/00-bootstrap.md</code> 启动
                </li>
                <li>随时回到本程序点『打开仪表盘』查看进度</li>
              </ol>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button
            onClick={() => nav("/verify")}
            className="px-4 py-2 text-sm border border-slate-300 rounded hover:bg-slate-50"
            disabled={running}
          >
            返回
          </button>
          {done ? (
            <button
              onClick={openDashboard}
              className="px-4 py-2 text-sm bg-brand-600 text-white rounded hover:bg-brand-700"
            >
              打开仪表盘 →
            </button>
          ) : (
            <button
              onClick={doCopy}
              disabled={!canCopy}
              className="px-4 py-2 text-sm bg-brand-600 text-white rounded hover:bg-brand-700 disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              {running ? "复制中…" : "开始创建"}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex items-start gap-4 text-sm">
      <div className="w-24 text-slate-500 flex-shrink-0">{label}</div>
      <div className="font-mono text-slate-700 break-all flex-1">
        {value || <span className="text-slate-400">—</span>}
      </div>
    </div>
  );
}
