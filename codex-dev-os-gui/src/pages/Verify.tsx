import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import { useAppStore } from "../store";
import { verifyTemplate } from "../api";
import type { VerifyResult } from "../types";

export default function Verify() {
  const nav = useNavigate();
  const { verifyResult, setVerifyResult } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setLoading(true);
    setError(null);
    try {
      const r = await verifyTemplate();
      setVerifyResult(r);
    } catch (e: unknown) {
      setError(String(e));
      setVerifyResult(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const grouped = useMemo(() => groupByCategory(verifyResult), [verifyResult]);

  return (
    <div className="h-full flex flex-col">
      <header className="px-8 py-4 bg-white border-b border-slate-200 flex items-center gap-3">
        <button
          onClick={() => nav("/")}
          className="p-2 rounded hover:bg-slate-100"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-lg font-semibold text-slate-800">模板校验（内嵌模板）</h1>
        <div className="flex-1" />
        <button
          onClick={run}
          disabled={loading}
          className="p-2 rounded hover:bg-slate-100 disabled:opacity-50"
          title="重新校验"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      </header>

      <main className="flex-1 overflow-auto p-6 max-w-5xl mx-auto w-full">
        <div className="bg-white border border-slate-200 rounded-lg p-5 mb-5">
          <div className="text-xs text-slate-400 mb-1">内嵌模板路径（由程序自动解析）</div>
          <div className="font-mono text-sm text-slate-700 break-all">
            {verifyResult?.root || (loading ? "正在解析…" : "—")}
          </div>

          {verifyResult && (
            <div className="mt-4 flex items-center gap-3">
              <div
                className={`text-sm font-semibold ${
                  verifyResult.ok ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {verifyResult.ok
                  ? "✅ 模板完整"
                  : `❌ 缺失 ${
                      verifyResult.total_required - verifyResult.found_required
                    } 项`}
              </div>
              <div className="text-xs text-slate-500">
                {verifyResult.found_required} / {verifyResult.total_required}
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded p-3 text-sm mb-5">
            {error}
          </div>
        )}

        {verifyResult && (
          <div className="space-y-4">
            {Object.entries(grouped).map(([cat, items]) => (
              <div
                key={cat}
                className="bg-white border border-slate-200 rounded-lg overflow-hidden"
              >
                <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <div className="font-medium text-slate-700">{catLabel(cat)}</div>
                  <div className="text-xs text-slate-500">
                    {items.filter((x) => x.exists).length} / {items.length}
                  </div>
                </div>
                <ul className="divide-y divide-slate-100">
                  {items.map((it) => (
                    <li
                      key={it.rel_path}
                      className="px-4 py-2 flex items-center gap-2 text-sm"
                    >
                      {it.exists ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                      )}
                      <code
                        className={`font-mono text-xs ${
                          it.exists ? "text-slate-700" : "text-red-600"
                        }`}
                      >
                        {it.rel_path}
                      </code>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {verifyResult && (
          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={() => nav("/")}
              className="px-4 py-2 text-sm border border-slate-300 rounded hover:bg-slate-50"
            >
              返回首页
            </button>
            <button
              disabled={!verifyResult.ok}
              onClick={() => nav("/create")}
              className="px-4 py-2 text-sm bg-brand-600 text-white rounded hover:bg-brand-700 disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              下一步：创建项目 →
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

function groupByCategory(r: VerifyResult | null) {
  const m: Record<string, VerifyResult["items"]> = {};
  if (!r) return m;
  for (const it of r.items) {
    (m[it.category] ||= []).push(it);
  }
  return m;
}

function catLabel(c: string): string {
  const map: Record<string, string> = {
    agents: "Agents (.codex/agents/)",
    docs: "Docs (docs/)",
    prompts: "Prompts (prompts/)",
    project: "Project (project/)",
    state: "State (state/)",
    memory: "Memory (memory/)",
    reports: "Reports (reports/)",
    root: "根目录",
  };
  return map[c] || c;
}
