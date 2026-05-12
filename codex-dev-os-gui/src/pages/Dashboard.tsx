import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home as HomeIcon,
  RefreshCw,
  AlertTriangle,
  FileText,
  ListTodo,
  FileBarChart2,
  History,
  Brain,
  Users,
  FolderOpen,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { useAppStore } from "../store";
import { loadProject, pickDirectory } from "../api";
import type {
  AgentStatusEntry,
  CheckpointInfo,
  ProjectSnapshot,
  TaskBoard,
} from "../types";
import MarkdownView from "../components/MarkdownView";
import DonutChart from "../components/DonutChart";

type TabKey =
  | "overview"
  | "tasks"
  | "reports"
  | "checkpoints"
  | "memory"
  | "agents";

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: "overview", label: "概览", icon: <HomeIcon className="w-4 h-4" /> },
  { key: "tasks", label: "任务", icon: <ListTodo className="w-4 h-4" /> },
  { key: "reports", label: "报告", icon: <FileBarChart2 className="w-4 h-4" /> },
  { key: "checkpoints", label: "快照", icon: <History className="w-4 h-4" /> },
  { key: "memory", label: "记忆", icon: <Brain className="w-4 h-4" /> },
  { key: "agents", label: "Agents", icon: <Users className="w-4 h-4" /> },
];

export default function Dashboard() {
  const nav = useNavigate();
  const { projectPath, setProjectPath, snapshot, setSnapshot } = useAppStore();
  const [tab, setTab] = useState<TabKey>("overview");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refresh(p?: string) {
    const target = p ?? projectPath;
    if (!target) return;
    setLoading(true);
    setError(null);
    try {
      const s = await loadProject(target);
      setSnapshot(s);
    } catch (e: unknown) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (projectPath) void refresh(projectPath);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectPath]);

  async function switchProject() {
    const p = await pickDirectory("选择一个 codex-dev-os 项目目录");
    if (p) {
      setProjectPath(p);
      void refresh(p);
    }
  }

  if (!projectPath || !snapshot) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3 text-slate-500">
        <FolderOpen className="w-10 h-10 text-slate-300" />
        <div>未选择项目</div>
        <button
          onClick={switchProject}
          className="px-3 py-2 text-sm bg-brand-600 text-white rounded hover:bg-brand-700"
        >
          选择项目
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex">
      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <button
            onClick={() => nav("/")}
            className="text-xs text-slate-500 hover:text-brand-600"
          >
            ← 首页
          </button>
          <div
            className="mt-2 text-sm font-semibold text-slate-800 truncate"
            title={projectPath}
          >
            {pathBasename(projectPath)}
          </div>
          <div
            className="text-xs text-slate-400 truncate font-mono"
            title={projectPath}
          >
            {projectPath}
          </div>
        </div>

        <nav className="p-2 flex-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`w-full px-3 py-2 mb-1 rounded text-sm text-left flex items-center gap-2 ${
                tab === t.key
                  ? "bg-brand-50 text-brand-700 font-medium"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-200 space-y-2">
          <button
            onClick={() => refresh()}
            disabled={loading}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded hover:bg-slate-50 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
            {loading ? "刷新中…" : "刷新"}
          </button>
          <button
            onClick={switchProject}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded hover:bg-slate-50"
          >
            切换项目
          </button>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-auto">
        {error && (
          <div className="m-6 bg-red-50 border border-red-200 text-red-700 rounded p-3 text-sm">
            {error}
          </div>
        )}
        <div className="p-6">
          {tab === "overview" && <OverviewTab s={snapshot} />}
          {tab === "tasks" && <TasksTab s={snapshot} />}
          {tab === "reports" && <ReportsTab s={snapshot} />}
          {tab === "checkpoints" && <CheckpointsTab s={snapshot} />}
          {tab === "memory" && <MemoryTab s={snapshot} />}
          {tab === "agents" && <AgentsTab s={snapshot} />}
        </div>
      </main>
    </div>
  );
}

// ────────────────────────────── Overview Tab ──────────────────────────────

function OverviewTab({ s }: { s: ProjectSnapshot }) {
  const board = s.task_board || {};
  const counts = {
    todo: board.todo?.length || 0,
    doing: board.doing?.length || 0,
    review: board.review?.length || 0,
    done: board.done?.length || 0,
    blocked: board.blocked?.length || 0,
  };
  const prdGoal = extractSection(s.prd, "一、产品目标") || extractFirstPara(s.prd);
  const recentProgress = lastSections(s.memory.progress, 3);
  const blockers = s.blockers?.blockers ?? [];
  const la = s.latest_action;

  const donut = [
    { label: "todo", value: counts.todo, color: "#94a3b8" },
    { label: "doing", value: counts.doing, color: "#3b82f6" },
    { label: "review", value: counts.review, color: "#f59e0b" },
    { label: "done", value: counts.done, color: "#10b981" },
    { label: "blocked", value: counts.blocked, color: "#ef4444" },
  ];

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold text-slate-800">项目概览</h2>

      {blockers.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <div className="font-semibold text-red-700 mb-1">
              有 {blockers.length} 个阻断点，需要人工介入
            </div>
            <ul className="space-y-1 text-red-700">
              {blockers.slice(0, 3).map((b, i) => (
                <li key={i} className="font-mono text-xs">
                  {(b.id as string) || `#${i + 1}`} —{" "}
                  {(b.fingerprint as string) || (b.last_error as string) || "（无描述）"}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs text-slate-400 uppercase mb-3">任务进度</div>
          <DonutChart data={donut} />
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 lg:col-span-2">
          <div className="text-xs text-slate-400 uppercase mb-3">当前动作</div>
          {la && la.step != null ? (
            <div className="space-y-2">
              <div className="flex items-baseline gap-3">
                <div className="text-3xl font-bold text-brand-600">
                  Step {la.step}
                </div>
                <div className="text-sm text-slate-500">/ 16</div>
                <StatusBadge status={la.status} />
              </div>
              <div className="text-sm text-slate-700">
                Agent: <span className="font-mono">{la.agent || "—"}</span>
                {la.task_id && (
                  <>
                    {" · "}Task: <span className="font-mono">{la.task_id}</span>
                  </>
                )}
              </div>
              {la.timestamp && (
                <div className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {la.timestamp}
                </div>
              )}
              {la.next_step != null && (
                <div className="text-xs text-slate-500">
                  下一步：Step {la.next_step}
                </div>
              )}
            </div>
          ) : (
            <div className="text-sm text-slate-400 italic">
              系统尚未开始执行（state/latest-action.json 为空）
            </div>
          )}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="text-xs text-slate-400 uppercase mb-2">产品目标</div>
        <div className="md-view">
          {prdGoal ? (
            <MarkdownView content={prdGoal} />
          ) : (
            <span className="text-slate-400 text-sm italic">
              （PRD.md 未填写或未找到『产品目标』一节）
            </span>
          )}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="text-xs text-slate-400 uppercase mb-2">近期进度</div>
        <MarkdownView
          content={recentProgress}
          empty="（memory/progress.md 尚无记录）"
        />
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: "bg-slate-100 text-slate-600",
    running: "bg-blue-100 text-blue-700",
    success: "bg-emerald-100 text-emerald-700",
    failed: "bg-red-100 text-red-700",
    blocked: "bg-orange-100 text-orange-700",
  };
  const cls = map[status] || "bg-slate-100 text-slate-600";
  return (
    <span className={`text-xs px-2 py-0.5 rounded font-medium ${cls}`}>
      {status}
    </span>
  );
}

// ────────────────────────────── Tasks Tab ──────────────────────────────

function TasksTab({ s }: { s: ProjectSnapshot }) {
  const board: TaskBoard = s.task_board || {};
  const cols: { key: keyof TaskBoard; label: string; color: string }[] = [
    { key: "todo", label: "Todo", color: "bg-slate-100 text-slate-700" },
    { key: "doing", label: "Doing", color: "bg-blue-100 text-blue-700" },
    { key: "review", label: "Review", color: "bg-amber-100 text-amber-700" },
    { key: "done", label: "Done", color: "bg-emerald-100 text-emerald-700" },
    { key: "blocked", label: "Blocked", color: "bg-red-100 text-red-700" },
  ];

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold text-slate-800">任务板</h2>

      <div className="grid grid-cols-5 gap-3">
        {cols.map((c) => {
          const ids = (board[c.key] as string[] | undefined) ?? [];
          return (
            <div
              key={c.key as string}
              className="bg-white border border-slate-200 rounded-lg p-3"
            >
              <div
                className={`text-xs font-semibold px-2 py-1 rounded inline-block ${c.color}`}
              >
                {c.label} · {ids.length}
              </div>
              <ul className="mt-3 space-y-1">
                {ids.length === 0 ? (
                  <li className="text-xs text-slate-400 italic">—</li>
                ) : (
                  ids.map((id) => (
                    <li
                      key={id}
                      className="text-xs font-mono bg-slate-50 rounded px-2 py-1"
                    >
                      {id}
                    </li>
                  ))
                )}
              </ul>
            </div>
          );
        })}
      </div>

      {board.sprint && board.sprint.length > 0 && (
        <div className="bg-brand-50 border border-brand-100 rounded-lg p-4">
          <div className="text-xs uppercase text-brand-700 mb-2">
            Current Sprint
          </div>
          <div className="flex gap-2 flex-wrap">
            {board.sprint.map((id) => (
              <code
                key={id}
                className="text-xs bg-white border border-brand-200 text-brand-700 px-2 py-1 rounded"
              >
                {id}
              </code>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="text-xs text-slate-400 uppercase mb-3">
          TASKS.md 原文
        </div>
        <MarkdownView content={s.tasks} empty="（project/TASKS.md 尚无内容）" />
      </div>
    </div>
  );
}

// ────────────────────────────── Reports Tab ──────────────────────────────

const REPORT_TABS = [
  { key: "architecture_review", label: "架构审查" },
  { key: "code_review", label: "代码审查" },
  { key: "qa_report", label: "QA 报告" },
  { key: "security_report", label: "安全报告" },
  { key: "verification_report", label: "验证报告" },
] as const;

function ReportsTab({ s }: { s: ProjectSnapshot }) {
  const [active, setActive] =
    useState<(typeof REPORT_TABS)[number]["key"]>("verification_report");
  const content =
    s.reports[active as keyof typeof s.reports] as string | null;

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold text-slate-800">报告</h2>

      <div className="flex gap-1 border-b border-slate-200">
        {REPORT_TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setActive(t.key)}
            className={`px-3 py-2 text-sm border-b-2 -mb-px ${
              active === t.key
                ? "border-brand-600 text-brand-600 font-medium"
                : "border-transparent text-slate-600 hover:text-slate-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <MarkdownView
          content={content}
          empty="（该报告尚未生成，系统运行到对应阶段后会自动追加）"
        />
      </div>
    </div>
  );
}

// ────────────────────────────── Checkpoints Tab ──────────────────────────────

function CheckpointsTab({ s }: { s: ProjectSnapshot }) {
  const cps = s.checkpoints;
  const [selected, setSelected] = useState<CheckpointInfo | null>(
    cps[0] || null
  );

  if (cps.length === 0) {
    return (
      <div className="space-y-5">
        <h2 className="text-xl font-semibold text-slate-800">快照</h2>
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-slate-400 text-sm">
          尚无快照。系统会在以下时机自动生成：
          <div className="mt-3 space-y-1 text-slate-500">
            <div>1. REQUIREMENTS + ACCEPTANCE 首次生成后</div>
            <div>2. chief-architect 输出分派计划后</div>
            <div>3. Sprint P0 执行完成后</div>
            <div>4. 集成联通后</div>
            <div>5. QA 全通过发布时</div>
            <div>＋ Recovery Loop 每次重试前</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold text-slate-800">
        快照 <span className="text-sm text-slate-400">({cps.length})</span>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cps.map((c) => (
          <button
            key={c.name}
            onClick={() => setSelected(c)}
            className={`text-left bg-white border rounded-lg p-4 hover:border-brand-500 transition ${
              selected?.name === c.name
                ? "border-brand-500 shadow-sm"
                : "border-slate-200"
            }`}
          >
            <div className="font-mono text-sm font-semibold text-slate-800 break-all">
              {c.name}
            </div>
            <div className="text-xs text-slate-400 mt-1">{c.rel_path}</div>
            <div className="mt-3 flex gap-1 flex-wrap">
              {c.has_requirements && (
                <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                  REQ
                </span>
              )}
              {c.has_acceptance && (
                <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                  ACC
                </span>
              )}
              {c.has_tasks && (
                <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                  TASKS
                </span>
              )}
            </div>
            {c.snapshot && typeof c.snapshot === "object" && (
              <div className="text-[11px] text-slate-500 mt-3 space-y-0.5 font-mono">
                {"created_at" in c.snapshot && (
                  <div>🕒 {String(c.snapshot.created_at)}</div>
                )}
                {"git_head" in c.snapshot && c.snapshot.git_head ? (
                  <div className="truncate">
                    # {String(c.snapshot.git_head).slice(0, 12)}
                  </div>
                ) : null}
              </div>
            )}
          </button>
        ))}
      </div>

      {selected && (
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs text-slate-400 uppercase mb-2">
            {selected.name} — snapshot.json
          </div>
          <pre className="bg-slate-900 text-slate-100 text-xs rounded p-3 overflow-x-auto">
            {selected.snapshot
              ? JSON.stringify(selected.snapshot, null, 2)
              : "（无 snapshot.json）"}
          </pre>
        </div>
      )}
    </div>
  );
}

// ────────────────────────────── Memory Tab ──────────────────────────────

const MEM_TABS = [
  { key: "progress", label: "Progress" },
  { key: "changelog", label: "Changelog" },
  { key: "decisions", label: "Decisions" },
  { key: "issues", label: "Issues" },
  { key: "tech_notes", label: "Tech Notes" },
] as const;

function MemoryTab({ s }: { s: ProjectSnapshot }) {
  const [active, setActive] =
    useState<(typeof MEM_TABS)[number]["key"]>("progress");
  const content = s.memory[active as keyof typeof s.memory] as string | null;

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold text-slate-800">
        <Brain className="w-5 h-5 inline -mt-1 mr-1" /> 记忆
      </h2>

      <div className="flex gap-1 border-b border-slate-200">
        {MEM_TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setActive(t.key)}
            className={`px-3 py-2 text-sm border-b-2 -mb-px ${
              active === t.key
                ? "border-brand-600 text-brand-600 font-medium"
                : "border-transparent text-slate-600 hover:text-slate-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <MarkdownView content={content} />
      </div>
    </div>
  );
}

// ────────────────────────────── Agents Tab ──────────────────────────────

function AgentsTab({ s }: { s: ProjectSnapshot }) {
  const agents = s.agent_status?.agents ?? {};
  const entries = Object.entries(agents) as [string, AgentStatusEntry][];

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold text-slate-800">Agent 状态</h2>

      {entries.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-6 text-slate-400 text-sm text-center">
          （state/agent-status.json 尚未初始化）
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-2 text-left">Agent</th>
                <th className="px-4 py-2 text-left">State</th>
                <th className="px-4 py-2 text-left">Current Task</th>
                <th className="px-4 py-2 text-left">Last Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.map(([name, a]) => (
                <tr key={name}>
                  <td className="px-4 py-2 font-mono text-slate-800">{name}</td>
                  <td className="px-4 py-2">
                    <StatusBadge status={a.state} />
                  </td>
                  <td className="px-4 py-2 font-mono text-xs text-slate-600">
                    {a.current_task ?? "—"}
                  </td>
                  <td className="px-4 py-2 text-xs text-slate-500">
                    {a.last_action_at ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {s.agent_status?.updated_at && (
        <div className="text-xs text-slate-400">
          updated_at: {s.agent_status.updated_at}
        </div>
      )}
    </div>
  );
}

// ────────────────────────────── Helpers ──────────────────────────────

function pathBasename(p: string): string {
  const m = p.match(/[^\\/]+$/);
  return m ? m[0] : p;
}

function extractSection(md: string | null, heading: string): string | null {
  if (!md) return null;
  // 匹配 "## 一、产品目标" 这样的标题到下一个同级标题为止
  const lines = md.split(/\r?\n/);
  let start = -1;
  let level = 0;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(#+)\s+(.*)/);
    if (m && m[2].trim().startsWith(heading.trim())) {
      start = i;
      level = m[1].length;
      break;
    }
  }
  if (start < 0) return null;
  const out = [lines[start]];
  for (let i = start + 1; i < lines.length; i++) {
    const m = lines[i].match(/^(#+)\s+/);
    if (m && m[1].length <= level) break;
    out.push(lines[i]);
  }
  return out.join("\n").trim() || null;
}

function extractFirstPara(md: string | null): string | null {
  if (!md) return null;
  const lines = md.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#"));
  return lines.slice(0, 3).join("\n") || null;
}

function lastSections(md: string | null, n: number): string | null {
  if (!md) return null;
  // 切出所有 `## ` 块，取最后 n 个
  const blocks = md.split(/(?=^##\s)/m).filter((b) => b.trim().startsWith("##"));
  if (blocks.length === 0) return null;
  return blocks.slice(-n).join("\n\n").trim();
}

// 兼容未使用的 FileText / CheckCircle2 图标占位（避免 treeshake 警告）
void FileText;
void CheckCircle2;
