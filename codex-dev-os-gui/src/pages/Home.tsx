import { useNavigate } from "react-router-dom";
import { CheckCircle2, FolderPlus, LayoutDashboard } from "lucide-react";
import { useAppStore } from "../store";
import { pickDirectory } from "../api";

export default function Home() {
  const nav = useNavigate();
  const { projectPath, setProjectPath } = useAppStore();

  async function openProject() {
    const p = await pickDirectory("选择一个 codex-dev-os 项目目录");
    if (p) {
      setProjectPath(p);
      nav("/dashboard");
    }
  }

  return (
    <div className="h-full flex flex-col">
      <header className="px-8 py-6 bg-white border-b border-slate-200">
        <h1 className="text-2xl font-bold text-slate-800">Codex Dev OS</h1>
        <p className="text-sm text-slate-500 mt-1">
          为 Codex 量身打造的多 Agent 工作流 · 模板已内置 · 一键校验 / 创建 / 查看进度
        </p>
      </header>

      <main className="flex-1 overflow-auto p-8 max-w-5xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card
            icon={<CheckCircle2 className="w-9 h-9" />}
            title="校验内嵌模板"
            desc="校验程序内置的 codex-dev-os 模板（40+ 文件）完整性"
            onClick={() => nav("/verify")}
            color="text-emerald-600"
          />
          <Card
            icon={<FolderPlus className="w-9 h-9" />}
            title="创建新项目"
            desc="把内置模板一键复制到你指定的目录"
            onClick={() => nav("/verify")}
            color="text-brand-600"
          />
          <Card
            icon={<LayoutDashboard className="w-9 h-9" />}
            title="打开仪表盘"
            desc="查看已有项目的进度、任务、报告、快照"
            onClick={openProject}
            hint={projectPath ? `上次：${shorten(projectPath)}` : undefined}
            color="text-violet-600"
          />
        </div>

        <div className="mt-10 p-5 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 leading-relaxed">
          <div className="font-semibold text-slate-800 mb-2">使用流程</div>
          <ol className="list-decimal ml-5 space-y-1">
            <li>点『校验内嵌模板』确认完整（首次打开建议跑一次）</li>
            <li>点『创建新项目』选目标目录 → 自动复制模板</li>
            <li>编辑新项目里的 <code className="bg-slate-100 px-1 rounded">project/PRD.md</code> 写需求</li>
            <li>在 Codex 里打开该项目目录，粘贴 <code className="bg-slate-100 px-1 rounded">prompts/00-bootstrap.md</code></li>
            <li>随时回到本程序，点『打开仪表盘』查看进度</li>
          </ol>
        </div>
      </main>
    </div>
  );
}

function Card({
  icon,
  title,
  desc,
  onClick,
  hint,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  onClick: () => void;
  hint?: string;
  color: string;
}) {
  return (
    <button
      onClick={onClick}
      className="group bg-white border border-slate-200 rounded-lg p-6 text-left hover:border-brand-500 hover:shadow-md transition"
    >
      <div className={`mb-3 ${color}`}>{icon}</div>
      <div className="text-lg font-semibold text-slate-800 group-hover:text-brand-600">
        {title}
      </div>
      <div className="text-sm text-slate-500 mt-1">{desc}</div>
      {hint && (
        <div className="text-xs text-slate-400 mt-3 truncate" title={hint}>
          {hint}
        </div>
      )}
    </button>
  );
}

function shorten(p: string, max = 40): string {
  if (p.length <= max) return p;
  return "…" + p.slice(-max);
}
