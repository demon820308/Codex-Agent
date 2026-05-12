# AI Dev OS for Codex

> **把 Codex 从"辅助工具"升级为"自动开发团队"。**
> 你写 PRD，系统跑 16 步，产出可运行代码 + 测试报告。

<p align="center">
  <img src="https://img.shields.io/badge/version-0.1.0-blue" alt="version"/>
  <img src="https://img.shields.io/badge/platform-Windows-0078D4?logo=windows" alt="platform"/>
  <img src="https://img.shields.io/badge/Tauri-2.x-FFC131?logo=tauri" alt="tauri"/>
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react" alt="react"/>
  <img src="https://img.shields.io/badge/Rust-1.77+-CE422B?logo=rust" alt="rust"/>
  <img src="https://img.shields.io/badge/license-MIT-green" alt="license"/>
</p>

---

## 目录

- [这是什么](#-这是什么)
- [核心理念](#-核心理念)
- [仓库结构](#-仓库结构)
- [系统架构](#-系统架构)
- [8 个 Agent](#-8-个-agent)
- [ECC 主循环 · 16 步蓝图](#-ecc-主循环--16-步蓝图)
- [PRD 模板](#-prd-模板)
- [快速开始 — 纯 Codex 方式](#-快速开始--纯-codex-方式)
- [快速开始 — 桌面 GUI 方式](#-快速开始--桌面-gui-方式)
- [完整目录树](#-完整目录树)
- [开发指南](#-开发指南)
- [打包发布](#-打包发布)
- [常见问题](#-常见问题)
- [贡献指南](#-贡献指南)
- [License](#-license)

---

## 💡 这是什么

**AI Dev OS for Codex** 是一套**文件系统驱动**的多 Agent 自动开发工作流模板，专为 [Codex](https://openai.com/codex) 设计。

```
你只做一件事：写 project/PRD.md

系统自动做剩下的事：
 PRD → 解析需求 → 生成验收标准 → 拆解任务
     → 分派 8 个 Agent 并行/串行开发
     → 代码审查 → QA 测试
     → 失败自愈（Recovery Loop，≤ 3 次）
     → 验证报告 → 长期记忆更新
```

**没有脚本、没有 CLI、没有 Docker。** 所有驱动力来自粘贴到 Codex 对话框的 Prompt。

---

## 🧠 核心理念

| 原则 | 说明 |
|------|------|
| **Prompt-only 驱动** | 全部逻辑封装在 `prompts/*.md`，粘贴即执行，无外部依赖 |
| **文件系统即状态机** | `state/`、`memory/`、`checkpoints/` 是系统的唯一真相来源 |
| **强分权** | `chief-architect` 只分派，不写代码；实现只由 exec Agents 完成 |
| **可回溯** | 5 个阶段各有 Checkpoint，随时可回滚 |
| **不失忆** | `memory/` 跨会话持久化，新 Codex 会话贴 bootstrap 立即续上 |
| **安全守卫** | Recovery ≤ 3 次、无限循环检测、强制 STOP 并升级人类 |

---

## 📂 仓库结构

```
Codex Agent/
├── codex-dev-os/        ⭐ 主产品 — 多 Agent 工作流模板（Source of Truth）
├── codex-dev-os-gui/    ⭐ 配套工具 — Tauri 桌面 GUI（内嵌模板副本）
├── Project/             📜 历史参考 — 最初 PRD 与项目简介（不再更新）
└── CODEX-project-template/ 📜 历史参考 — 早期草稿（不再更新）
```

**铁律**：模板改动**只改 `codex-dev-os/`**。GUI 的内嵌副本由 `pnpm sync:template` 自动同步。

---

## 🏗 系统架构

```
┌─────────────────────────────────────────────────────────────┐
│                        用户 (Human)                         │
│  写 project/PRD.md  →  粘贴 prompts/00-bootstrap.md 到 Codex│
└───────────────────────────┬─────────────────────────────────┘
                            │  Bootstrap Prompt
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    ECC 主循环 (16 Steps)                     │
│                                                             │
│   ┌─────────┐   ┌──────────────┐   ┌────────────────────┐  │
│   │  PLAN   │──▶│   EXECUTE    │──▶│      VERIFY        │  │
│   │Step 1-6 │   │  Step 7-10   │   │    Step 11-12      │  │
│   └─────────┘   └──────────────┘   └────────┬───────────┘  │
│        ▲                                     │ 失败         │
│        │                          ┌──────────▼──────────┐  │
│        │                          │   Recovery Loop     │  │
│        │                          │     ≤ 3 次          │  │
│        │                          └──────────┬──────────┘  │
│        │                                     │             │
│   ┌────┴─────────────────────────────────────▼──────────┐  │
│   │             REFLECT (Step 16)                       │  │
│   │          memory/* 全量更新                           │  │
│   └─────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
         ┌──────────────────┼──────────────────┐
         ▼                  ▼                  ▼
   project/ 产物       state/ 状态          memory/ 记忆
   reports/ 报告    checkpoints/ 快照     (跨会话持久)
```

### 数据流 (PRD → 代码)

```
project/PRD.md
   │
   │ pm-agent (prompts/01)
   ▼
project/REQUIREMENTS.md
   │
   │ pm-agent (prompts/02)
   ▼
project/ACCEPTANCE.md
   │
   │ pm-agent (prompts/03)
   ▼
project/TASKS.md  +  state/task-board.json
   │
   │ chief-architect (prompts/04) → 分派计划
   ├── frontend-agent  → UI 代码
   ├── backend-agent   → API / 数据库
   └── integration-agent → 联调
   │
   │ reviewer-agent (prompts/05)
   ▼
reports/code-review.md
   │
   │ qa-debug-agent (prompts/06)
   ▼
reports/qa-report.md  ──[失败]──▶  Recovery Loop (prompts/07)
   │
   │ chief-architect (prompts/04 反馈阶段)
   ▼
reports/verification-report.md  +  Checkpoint 05-release
   │
   │ 全员 (prompts/08)
   ▼
memory/ 全量更新（decisions / issues / progress / changelog）
```

---

## 🤖 8 个 Agent

| 层级 | Agent | 核心职责 | 配置文件 |
|------|-------|---------|---------|
| **管理层** | `pm-agent` | 解析 PRD、生成 REQ/ACC/TASKS、维护任务板 | `.codex/agents/pm-agent.toml` |
| **管理层** | `chief-architect` | 架构设计、任务分派、一致性守卫（禁止自己写实现） | `.codex/agents/chief-architect.toml` |
| **执行层** | `frontend-agent` | 前端 UI 实现（组件、路由、状态管理） | `.codex/agents/frontend-agent.toml` |
| **执行层** | `backend-agent` | 后端 API、数据库、业务逻辑 | `.codex/agents/backend-agent.toml` |
| **执行层** | `integration-agent` | 端到端联调、配置、部署编排 | `.codex/agents/integration-agent.toml` |
| **执行层** | `reviewer-agent` | 代码审查（可维护性 / 安全 / 规范） | `.codex/agents/reviewer-agent.toml` |
| **执行层** | `qa-debug-agent` | 测试设计、Debug、驱动 Recovery Loop | `.codex/agents/qa-debug-agent.toml` |
| **支持层** | `context-scanner` | 上下文压缩，防止 Codex 过载 | `.codex/agents/data-engineer.toml` |

> Agent TOML 定义了每个角色的 `system_prompt`、`allowed_tools`、`output_format` 等，由 Codex 在执行对应步骤时加载。

---

## 🔁 ECC 主循环 · 16 步蓝图

> **Plan → Execute → Verify → Reflect → Fix**

| Step | Agent | 输入 | 产出 |
|------|-------|------|------|
| 1 | `pm-agent` | `project/PRD.md` | `project/REQUIREMENTS.md` |
| 2 | `pm-agent` | REQUIREMENTS | `project/ACCEPTANCE.md` |
| 3 | `pm-agent` | ACCEPTANCE | `project/TASKS.md` + `state/task-board.json` |
| 4 | — | — | **Checkpoint** `01-requirements/` |
| 5 | `chief-architect` | TASKS | 分派计划（内存输出） |
| 6 | — | — | **Checkpoint** `02-architecture/` |
| 7 | exec agents | 分派计划 | 代码文件 |
| 8 | — | — | **Checkpoint** `03-development/` |
| 9 | `integration-agent` | 代码 | 端到端联通 |
| 10 | — | — | **Checkpoint** `04-integration/` |
| 11 | `reviewer-agent` | 代码 | `reports/code-review.md` |
| 12 | `qa-debug-agent` | 代码 | `reports/qa-report.md` |
| 13 | `qa-debug` + exec | QA 报告 | Recovery（≤ 3 次循环） |
| 14 | `chief-architect` | 所有报告 | `reports/verification-report.md` |
| 15 | — | — | **Checkpoint** `05-release/` |
| 16 | 全员 | 全轮产出 | `memory/*.md` 全量更新 |

### 三个子循环

```
Review Loop   reviewer-agent 发现问题 → exec 修复 → 重新审查（≤ 3 次）
QA Loop       qa-debug 测试失败      → exec 修复 → 重新测试（≤ 3 次）
Recovery Loop QA 连续失败            → 分析根因 → 修复 → 验证 （≤ 3 次；超限 STOP）
```

### 硬性约束（内置于所有 Prompt）

- ❌ 禁止跳过 Review / QA 步骤
- ❌ 禁止 `chief-architect` 直接写实现代码
- ❌ Recovery 超过 3 次必须 STOP 并报告人类
- ❌ 多 Agent 禁止同时修改同一文件同一区域
- ✅ 每步必须更新 `state/latest-action.json`
- ✅ 每轮必须更新 `memory/progress.md` + `memory/changelog.md`

---

## 📋 PRD 模板

在 `project/PRD.md` 中按以下结构填写你的需求：

```markdown
# PRD

## 一、产品目标
[一句话描述你要建什么]

## 二、核心功能
### 功能 1: [名称]
- 描述:
- 用户操作:
- 系统行为:

### 功能 2: ...

## 三、系统执行流程
### 主流程
1. 用户...
2. 系统...

## 四、页面 / 接口
- [页面名]: [路径] 包含哪些元素
- [接口名]: [METHOD /path] 参数 / 返回

## 五、数据结构
- [实体名]: 字段 / 类型 / 约束

## 六、边界情况
- 情况 1: 系统行为
- 情况 2: ...

## 七、成功标准
- 标准 1（可量化）
- 标准 2

## 八、非功能要求
- 可扩展性 / 稳定性 / 可观测性 / 安全性

## 九、版本规划
- v1.0: MVP 功能
- v2.0: 扩展功能
```

> **PRD 不需要完美**。`pm-agent` 会在 `REQUIREMENTS.md` 第 6 节列出所有"假设与未决"，系统会继续推进。

---

## 🚀 快速开始 — 纯 Codex 方式

**完全不需要安装任何工具，只需要 Codex。**

### 第一步：复制模板

把 `codex-dev-os/` 整个文件夹复制到你的新项目目录：

```powershell
# Windows
xcopy /E /I "path\to\codex-dev-os" "C:\MyProject\codex-dev-os"

# macOS / Linux
cp -r codex-dev-os /path/to/MyProject/
```

或者直接在 GitHub 上 fork 本仓库，然后把 `codex-dev-os/` 作为你项目的一部分。

### 第二步：写需求

打开 `project/PRD.md`，用上方模板填写你的产品需求。

### 第三步：启动系统

1. 在 Codex 中**打开你的项目目录**（设为 working directory）
2. 打开文件 `prompts/00-bootstrap.md`
3. **全选 → 复制 → 粘贴**到 Codex 对话框 → 回车

Codex 会自动接管，逐步执行 16 步流程。你可以随时观察 `state/latest-action.json` 了解当前进度。

### 中途想单步执行？

9 个 Prompt 文件都是**自包含的**，可以单独粘贴：

| 文件 | 功能 |
|------|------|
| `prompts/00-bootstrap.md` | 完整 16 步一键启动 |
| `prompts/01-prd-parse.md` | 仅解析 PRD → REQUIREMENTS |
| `prompts/02-acceptance.md` | 仅生成验收标准 |
| `prompts/03-task-split.md` | 仅拆解任务 |
| `prompts/04-dispatch.md` | 仅分派任务给 exec Agents |
| `prompts/05-review.md` | 仅执行代码审查 |
| `prompts/06-qa.md` | 仅执行 QA 测试 |
| `prompts/07-recovery.md` | 仅执行 Recovery Loop |
| `prompts/08-memory-update.md` | 仅更新长期记忆 |

---

## 🖥 快速开始 — 桌面 GUI 方式

GUI 提供：**模板校验 → 一键创建项目 → 只读仪表盘（6 Tab）**

### 方式 A：直接安装（推荐）

下载 [Releases](../../releases) 页面的安装包：

| 文件 | 说明 |
|------|------|
| `Codex Dev OS_x.x.x_x64_en-US.msi` | Windows MSI 标准安装包（~2 MB） |
| `Codex Dev OS_x.x.x_x64-setup.exe` | NSIS 单文件安装器（~1.4 MB） |

双击安装，无需 Node / Rust / Python 任何环境。

### 方式 B：从源码运行（开发者）

**环境要求**

| 工具 | 版本 | 安装 |
|------|------|------|
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| pnpm | 9+ | `npm i -g pnpm` |
| Rust | 1.77+ | [rustup.rs](https://rustup.rs) |

```powershell
cd codex-dev-os-gui

# 安装依赖
pnpm install

# 开发模式启动（首次编译 Rust 约 3-5 分钟）
pnpm tauri:dev
```

### GUI 功能一览

```
首页
 ├── 校验内嵌模板    → 检查 40+ 必备文件完整性
 ├── 创建新项目      → 选择目标目录，递归复制模板
 └── 打开仪表盘      → 选择已有 codex-dev-os 项目目录

仪表盘（6 Tab）
 ├── Overview   — PRD / REQUIREMENTS 预览 + 任务进度环形图
 ├── Tasks      — TASKS.md 全文 + task-board.json 状态矩阵
 ├── Reports    — 5 份报告（架构/代码/QA/安全/验证）
 ├── Checkpoints— 5 阶段快照列表 + git_head / 时间戳
 ├── Memory     — decisions / issues / progress / tech-notes / changelog
 └── Agents     — 8 个 Agent 实时状态（state/agent-status.json）
```

---

## 🗂 完整目录树

```
Codex Agent/
│
├── codex-dev-os/                    # 多 Agent 工作流模板（主产品）
│   ├── .codex/agents/               # 8 个 Agent TOML 配置
│   │   ├── pm-agent.toml
│   │   ├── chief-architect.toml
│   │   ├── frontend-agent.toml
│   │   ├── backend-agent.toml
│   │   ├── integration-agent.toml
│   │   ├── reviewer-agent.toml
│   │   ├── qa-debug-agent.toml
│   │   └── data-engineer.toml       # context-scanner 角色
│   ├── docs/                        # 架构文档
│   │   ├── AGENTS.md                # 团队角色与协作规则
│   │   ├── WORKFLOW.md              # ECC 主循环详细说明
│   │   ├── PIPELINE.md              # PRD→代码 流水线规范
│   │   ├── LOOPS.md                 # Review/QA/Recovery 子循环
│   │   └── PROMPTS.md               # prompts/ 索引说明
│   ├── prompts/                     # 9 个可直接粘贴的启动词
│   │   ├── 00-bootstrap.md          # ⭐ 一键启动全流程
│   │   ├── 01-prd-parse.md
│   │   ├── 02-acceptance.md
│   │   ├── 03-task-split.md
│   │   ├── 04-dispatch.md
│   │   ├── 05-review.md
│   │   ├── 06-qa.md
│   │   ├── 07-recovery.md
│   │   └── 08-memory-update.md
│   ├── project/                     # 用户输入 + 流水线产物
│   │   ├── PRD.md                   # ✏️ 你在这里写需求
│   │   ├── REQUIREMENTS.md          # pm-agent 自动生成
│   │   ├── ACCEPTANCE.md            # pm-agent 自动生成
│   │   └── TASKS.md                 # pm-agent 自动生成
│   ├── state/                       # 运行时状态（JSON）
│   │   ├── task-board.json
│   │   ├── agent-status.json
│   │   ├── latest-action.json
│   │   └── blockers.json
│   ├── memory/                      # 长期记忆（跨会话持久）
│   │   ├── decisions.md
│   │   ├── issues.md
│   │   ├── progress.md
│   │   ├── tech-notes.md
│   │   └── changelog.md
│   ├── checkpoints/                 # 5 阶段快照（可回滚）
│   ├── reports/                     # 5 份报告
│   │   ├── architecture-review.md
│   │   ├── code-review.md
│   │   ├── qa-report.md
│   │   ├── security-report.md
│   │   └── verification-report.md
│   └── LOOP.md                      # ECC 主循环入口文档
│
├── codex-dev-os-gui/                # Tauri 桌面 GUI
│   ├── src/                         # React + TypeScript 前端
│   │   ├── pages/
│   │   │   ├── Home.tsx
│   │   │   ├── Verify.tsx
│   │   │   ├── Create.tsx
│   │   │   └── Dashboard.tsx        # 6 Tab 仪表盘
│   │   ├── components/
│   │   │   ├── MarkdownView.tsx
│   │   │   └── DonutChart.tsx
│   │   ├── api.ts                   # Tauri invoke 封装
│   │   ├── store.ts                 # Zustand 状态管理
│   │   └── types.ts                 # TypeScript 类型定义
│   ├── src-tauri/                   # Rust 后端
│   │   ├── src/
│   │   │   ├── verify.rs            # 命令：verify_template
│   │   │   ├── copy_template.rs     # 命令：copy_template
│   │   │   └── loader.rs            # 命令：load_project
│   │   ├── resources/template/      # ← 内嵌的 codex-dev-os 副本（自动同步）
│   │   └── tauri.conf.json
│   └── scripts/
│       └── sync-template.js         # 同步脚本（pnpm sync:template）
│
├── README.md                        # 本文件
└── logo.png
```

---

## 🛠 开发指南

### 修改 Agent 行为

编辑 `codex-dev-os/.codex/agents/<agent-name>.toml`：

```toml
[agent]
name = "pm-agent"
role = "Product Manager"

[system_prompt]
content = """
你的职责是...（在这里修改 Agent 的行为规则）
"""

[constraints]
# 限制与权限
```

修改后，下次 `pnpm tauri:dev` 或 `pnpm tauri:build` 会自动同步进 GUI。

### 修改 Prompt

编辑 `codex-dev-os/prompts/` 下的对应文件。注意 `00-bootstrap.md` 引用了所有其他 Prompt，保持格式一致。

### 新增 Agent

1. 在 `codex-dev-os/.codex/agents/` 新建 `<name>.toml`
2. 在 `codex-dev-os/docs/AGENTS.md` 更新角色表
3. 在相关 Prompt 文件中引用新 Agent

### 修改 GUI 的校验清单

编辑 `codex-dev-os-gui/src-tauri/src/verify.rs` 中的 `required_files()` 函数：

```rust
fn required_files() -> Vec<&'static str> {
    vec![
        "project/PRD.md",
        "project/TASKS.md",
        // 在这里添加新的必备文件
    ]
}
```

### 新增 Dashboard Tab

在 `codex-dev-os-gui/src/pages/Dashboard.tsx` 的 `TABS` 数组追加：

```typescript
const TABS = [
  // ...现有 tabs
  { id: "custom", label: "自定义" },
];
// 再加对应的渲染函数
```

---

## 📦 打包发布

```powershell
cd codex-dev-os-gui

# （首次）生成图标（需要一张 1024×1024 PNG）
pnpm tauri icon path\to\your-icon.png

# 打包（pretauri:build 钩子会自动同步模板）
pnpm tauri:build
```

**产物位置**

```
src-tauri/target/release/bundle/
├── msi/Codex Dev OS_0.1.0_x64_en-US.msi   # ~2 MB，标准 Windows 安装包
└── nsis/Codex Dev OS_0.1.0_x64-setup.exe  # ~1.4 MB，NSIS 单文件安装器
```

> **体积说明**：Tauri 依赖系统自带的 WebView2（Windows 10/11 内置），无需捆绑浏览器引擎，因此包体远小于 Electron（通常 150+ MB）。

---

## ❓ 常见问题

**Q: 系统支持哪些 AI 模型？**
A: 任何能执行 Codex 风格对话的模型均可。经测试在 GPT-4 / o3 上效果最佳。

**Q: 如果 Codex 上下文窗口满了怎么办？**
A: 粘贴 `prompts/08-memory-update.md` 让 `context-scanner` 压缩历史，然后在新会话贴 `00-bootstrap.md`，系统会从 `memory/` 读取历史并续上。

**Q: Recovery Loop 失败了 3 次怎么办？**
A: 系统会强制 STOP 并输出分析报告。你需要：①查看 `reports/qa-report.md` 了解根因；②修改 `project/PRD.md` 降低需求复杂度，或 ③修改 `memory/decisions.md` 调整架构方向，然后从 Checkpoint 回滚重跑。

**Q: GUI 显示"校验失败"但我确定路径是对的？**
A: 确认你选的是 `codex-dev-os/` 本身，不是其父目录。GUI 会比对 40+ 文件相对路径，父目录不包含这些文件。

**Q: `pnpm tauri:dev` 第一次运行很慢？**
A: Rust 首次编译需要 3–10 分钟（取决于机器），后续增量编译 < 30 秒。

**Q: cargo / pnpm 下载很慢？**
A: 配置国内镜像：
```powershell
# pnpm
pnpm config set registry https://registry.npmmirror.com

# Rust
# 在 %USERPROFILE%\.cargo\config.toml 添加：
# [source.crates-io]
# replace-with = "rsproxy"
# [source.rsproxy]
# registry = "https://rsproxy.cn/crates.io-index"
```

---

## 🤝 贡献指南

1. Fork 本仓库
2. 在 `codex-dev-os/` 修改模板内容（Agent TOML / Prompt / 文档）
3. 提交 PR，描述你改动的 Agent 行为或 Prompt 逻辑
4. 所有 PR 需要包含：改动说明 + 对应 Prompt 的测试结果截图

> **注意**：不要直接提交 `codex-dev-os-gui/src-tauri/resources/template/` 里的文件，那是自动同步的副本。

---

## 📚 子项目文档

| 文档 | 内容 |
|------|------|
| [`codex-dev-os/README.md`](./codex-dev-os/README.md) | 模板总览与 30 秒快速开始 |
| [`codex-dev-os/LOOP.md`](./codex-dev-os/LOOP.md) | ECC 主循环详细图解与硬规则 |
| [`codex-dev-os/docs/AGENTS.md`](./codex-dev-os/docs/AGENTS.md) | 8 个 Agent 协作规则与交付标准 |
| [`codex-dev-os/docs/WORKFLOW.md`](./codex-dev-os/docs/WORKFLOW.md) | ECC 主循环每步细节 |
| [`codex-dev-os/docs/PIPELINE.md`](./codex-dev-os/docs/PIPELINE.md) | PRD→代码 流水线阶段规范 |
| [`codex-dev-os/docs/LOOPS.md`](./codex-dev-os/docs/LOOPS.md) | Review / QA / Recovery 子循环 |
| [`codex-dev-os/prompts/`](./codex-dev-os/prompts/) | 9 个可直接使用的 Prompt 文件 |
| [`codex-dev-os-gui/README.md`](./codex-dev-os-gui/README.md) | GUI 开发、打包与常见问题 |

---

## 📝 License

MIT © 2025

---

<p align="center">
  如果这个项目对你有帮助，欢迎 ⭐ Star 支持一下！
</p>
