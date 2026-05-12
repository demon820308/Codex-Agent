# AI Dev OS for Codex

> 一个为 Codex 量身打造的**多 Agent 自动开发工作流模板**。
> 你写 PRD，系统跑 16 步，产出可运行代码 + 测试报告。

---

## 💡 这是什么

把 Codex 从"辅助工具"升级为"自动开发团队"：

```
你写 project/PRD.md
        │
        ▼  粘贴 prompts/00-bootstrap.md 到 Codex
        
PRD → 解析需求 → 验收标准 → 任务拆解
    → 分派 8 个 Agent 并行/串行开发
    → 代码审查 → QA 测试
    → 失败自愈（Recovery Loop，≤ 3 次）
    → 验证报告 → 长期记忆更新
```

**没有脚本，没有 CLI，没有 Docker。** 所有驱动力来自粘贴到 Codex 对话框的 Prompt 文件。

---

## 🚀 30 秒快速开始

1. **复制模板** — 把本目录复制到你的项目中

   ```powershell
   # Windows
   xcopy /E /I codex-dev-os C:\MyProject\codex-dev-os
   # macOS / Linux
   cp -r codex-dev-os /path/to/MyProject/
   ```

2. **写需求** — 打开 `project/PRD.md`，按模板填写产品需求

3. **启动系统** — 在 Codex 中打开项目目录，把 `prompts/00-bootstrap.md` **整段复制粘贴**到对话框，回车

> 中途想单独跑某一步？直接粘贴 `prompts/01` ~ `prompts/08` 中对应的文件，所有 Prompt 都**自包含**。

---

## 🗂 目录结构

```
codex-dev-os/
├── .codex/agents/       # 8 个 Agent TOML 定义
├── docs/                # 架构文档（AGENTS / WORKFLOW / PIPELINE / LOOPS / PROMPTS）
├── prompts/             # 00~08 可直接粘贴的启动词
├── project/             # 用户输入 + 流水线产物（PRD → REQ → ACC → TASKS）
├── state/               # 运行时状态 JSON（task-board / agent-status / latest-action / blockers）
├── memory/              # 长期记忆 Markdown（跨会话持久）
├── checkpoints/         # 5 阶段快照（可回滚）
├── reports/             # 5 份报告（架构 / 代码 / QA / 安全 / 验证）
├── LOOP.md              # ECC 主循环说明
└── README.md            # 本文件
```

---

## 🤖 8 个 Agent

| 层级 | Agent | 职责 | TOML |
|-----|-------|------|------|
| 管理 | `pm-agent` | 解析 PRD、生成 REQ/ACC/TASKS、维护任务板 | `.codex/agents/pm-agent.toml` |
| 管理 | `chief-architect` | 架构设计、任务分派、一致性守卫（禁止自己写代码） | `.codex/agents/chief-architect.toml` |
| 执行 | `frontend-agent` | UI 组件、路由、前端状态管理 | `.codex/agents/frontend-agent.toml` |
| 执行 | `backend-agent` | API、数据库、业务逻辑 | `.codex/agents/backend-agent.toml` |
| 执行 | `integration-agent` | 端到端联调、配置、部署编排 | `.codex/agents/integration-agent.toml` |
| 执行 | `reviewer-agent` | 代码审查（可维护性 / 安全 / 规范） | `.codex/agents/reviewer-agent.toml` |
| 执行 | `qa-debug-agent` | 测试设计、Debug、驱动 Recovery Loop | `.codex/agents/qa-debug-agent.toml` |
| 支持 | `context-scanner` | 上下文压缩，防 Codex 过载 | `.codex/agents/data-engineer.toml` |

详见 `docs/AGENTS.md`。

---

## 🔁 ECC 主循环 · 16 步

```
Plan     Step 1-6   pm-agent 解析需求 → chief-architect 分派
Execute  Step 7-10  exec agents 实现 → integration-agent 联调
Verify   Step 11-12 reviewer-agent 审查 → qa-debug-agent 测试
Fix      Step 13    Recovery Loop（QA 失败时，≤ 3 次）
Release  Step 14-15 verification-report → Checkpoint 05-release
Reflect  Step 16    全员更新 memory/*
```

| Step | Agent | 产出文件 |
|------|-------|---------|
| 1 | `pm-agent` | `project/REQUIREMENTS.md` |
| 2 | `pm-agent` | `project/ACCEPTANCE.md` |
| 3 | `pm-agent` | `project/TASKS.md` + `state/task-board.json` |
| 4 | — | Checkpoint `01-requirements/` |
| 5 | `chief-architect` | 分派计划（内存） |
| 6 | — | Checkpoint `02-architecture/` |
| 7 | exec agents | 代码文件 |
| 8 | — | Checkpoint `03-development/` |
| 9 | `integration-agent` | 端到端联通 |
| 10 | — | Checkpoint `04-integration/` |
| 11 | `reviewer-agent` | `reports/code-review.md` |
| 12 | `qa-debug-agent` | `reports/qa-report.md` |
| 13 | `qa-debug` + exec | Recovery（≤ 3 次循环） |
| 14 | `chief-architect` | `reports/verification-report.md` |
| 15 | — | Checkpoint `05-release/` |
| 16 | 全员 | `memory/*.md` 全量更新 |

---

## 📂 Prompt 文件索引

| 文件 | 触发时机 | 执行 Agent |
|------|---------|-----------|
| `00-bootstrap.md` | 项目启动，一键跑全流程 | 全员编排器 |
| `01-prd-parse.md` | 有新 PRD 或 PRD 更新时 | `pm-agent` |
| `02-acceptance.md` | REQUIREMENTS 就绪后 | `pm-agent` |
| `03-task-split.md` | ACCEPTANCE 就绪后 | `pm-agent` |
| `04-dispatch.md` | TASKS 就绪后，或 Recovery 后重新分派 | `chief-architect` |
| `05-review.md` | 代码实现完成后 | `reviewer-agent` |
| `06-qa.md` | Review 通过后 | `qa-debug-agent` |
| `07-recovery.md` | QA 失败后（≤ 3 次） | `qa-debug` + exec |
| `08-memory-update.md` | 每轮结束 / 上下文过载时 | 全员 |

---

## 🧠 记忆系统

`memory/` 目录是跨会话的"持久大脑"，任何时候开新 Codex 会话贴 `00-bootstrap.md`，系统都会先读取这里的历史，然后从断点续上。

| 文件 | 写入时机 | 内容 |
|------|---------|------|
| `decisions.md` | 有架构决策时 | 技术选型、架构方向 |
| `issues.md` | 遇到问题时 | Bug 记录与根因分析 |
| `progress.md` | 每步结束 | 当前完成情况 |
| `tech-notes.md` | 约定技术规范时 | 代码风格、API 规范 |
| `changelog.md` | 每步结束 | 变更历史 |

---

## 🗃 检查点（Checkpoints）

系统在 5 个关键节点各保存一份快照：

```
checkpoints/
├── 01-requirements/   PRD 解析完成（Step 4）
├── 02-architecture/   分派计划确认（Step 6）
├── 03-development/    代码实现完成（Step 8）
├── 04-integration/    集成联调完成（Step 10）
└── 05-release/        最终验证通过（Step 15）
```

**回滚方法**：切换到对应 Checkpoint 目录，把里面的 `state/`、`project/` 文件覆盖当前目录，然后从对应 Prompt 步骤重新开始。

---

## 🛡 安全守卫

- **Recovery 上限**：最多 3 次，超限强制 STOP，等待人类介入
- **无限循环检测**：连续 2 次修复方案高度雷同 → 立即 STOP
- **强分权**：`chief-architect` 分派但不写实现；exec agents 实现但不改架构
- **并发保护**：多 Agent 不允许同时修改同一文件的同一区域
- **不失忆**：所有决策写入 `memory/`，新会话贴 bootstrap 即可续上

---

## 🧩 扩展指南

### 新增 Agent

1. 在 `.codex/agents/` 新建 `<name>.toml`，参考现有 TOML 格式
2. 在 `docs/AGENTS.md` 更新角色表
3. 在相关 Prompt 文件中引用新 Agent

### 修改 Prompt 逻辑

直接编辑 `prompts/` 下的对应文件。`00-bootstrap.md` 是总编排入口，其他文件可独立运行。

### 自定义技术规范

编辑 `memory/tech-notes.md`，写入你的项目专属技术约定（语言版本、代码风格、命名规范等），所有 Agent 在执行前都会读取此文件。

---

## 📖 进阶阅读

| 想了解 | 文档 |
|-------|------|
| Agent 协作规则与交付标准 | `docs/AGENTS.md` |
| ECC 主循环每步细节 | `docs/WORKFLOW.md` |
| PRD → 代码 流水线规范 | `docs/PIPELINE.md` |
| Review / QA / Recovery 子循环 | `docs/LOOPS.md` |
| 所有 Prompt 的说明索引 | `docs/PROMPTS.md` |

---

## 📝 License

MIT
