# AI 多-Agent 项目模板使用说明

> PM + Chief + Memory 自动开发系统

---

## 一、项目概述

这是一个用于 **AI 多-Agent 自动协作开发** 的项目模板。

**核心目标**：构建一个"AI 自动推进项目"的开发系统（PM + Chief + Memory Loop）

**最终愿景**：将开发模式从 `Human → AI` 升级为 `AI → 自动推进 → Human 校正`

---

## 二、项目结构

```
ai-project-template/
├── .codex/agents/              # Agent 配置文件
│   ├── pm-agent.toml            # 项目经理（任务管理）
│   ├── chief-architect.toml     # 技术负责人（调度）
│   ├── backend-impl.toml       # 后端开发
│   ├── frontend-impl.toml       # 前端开发
│   ├── data-engineer.toml      # 数据 / ETL / 检索
│   ├── reviewer.toml            # 代码审查
│   └── qa-debug.toml            # 调试 / 排查
│
├── docs/                        # 文档模板
│   ├── AGENTS.md
│   ├── WORKFLOW.md
│   ├── PROMPTS.md
│   ├── SYSTEM_CONTEXT.template.md
│   └── TASKS.template.md
│
├── project/                     # 项目核心文件 ⭐
│   ├── SYSTEM_CONTEXT.md        # 项目大脑
│   ├── TASKS.md                 # 任务中心
│   ├── LOOP.md                  # 自动闭环规则
│   └── memory/                  # 长期记忆
│       ├── decisions.md         # 架构决策
│       ├── progress.md          # 开发进度
│       ├── issues.md            # 问题记录
│       └── tech-notes.md        # 技术规范
│
├── scripts/
│   ├── init-project.bat
│   └── init-project.ps1
│
├── README.md
└── .gitignore
```

---

## 三、核心运行机制

系统运行在一个自动闭环循环中：

```
PM → Chief → Execution → Review → Debug → Memory → PM
```

---

## 四、角色职责

### 🟣 PM（项目经理）
- 生成 / 更新 `TASKS.md`
- 拆分需求、控制任务优先级
- 维护 Sprint

### 🔵 Chief（技术负责人）
- 拆分任务、分配 agent
- 控制架构一致性
- 定义执行边界

### 🟢 执行 Agents

| Agent | 职责 |
|-------|------|
| backend-impl | 后端开发 |
| frontend-impl | 前端开发 |
| data-engineer | 数据 / ETL / 检索 |
| reviewer | 代码审查 |
| qa-debug | 调试 / 排查 |

### 🟡 Memory（记忆系统）

沉淀内容：

| 文件 | 作用 |
|------|------|
| decisions.md | 架构决策 |
| progress.md | 开发进度 |
| issues.md | 问题记录 |
| tech-notes.md | 技术规范 |

---

## 五、核心文件说明

| 文件 | 定位 | 决定 |
|------|------|------|
| `SYSTEM_CONTEXT.md` | 项目大脑 | 方向（目标、技术栈、约束、非目标、成功标准） |
| `TASKS.md` | 任务中心 | 执行（当前 Sprint、Owner、验收标准） |
| `LOOP.md` | 闭环规则 | 如何运行（流程、步骤、系统约束） |
| `memory/` | 长期记忆 | 系统是否持续进化 |

---

## 六、快速启动

### Step 1：（手动）初始化项目
编辑 `project/SYSTEM_CONTEXT.md`，定义项目目标和技术栈

### Step 2：（手动）生成初始任务
输入：`请用 pm-agent 根据 SYSTEM_CONTEXT.md 生成 TASKS.md`

### Step 3：进入自动模式
启动 PM + Chief + Memory Loop，进入自动推进

---

## 七、标准执行流程（每轮循环）

### 1️⃣ PM 阶段
**读取**：SYSTEM_CONTEXT.md、TASKS.md、memory/*
**输出**：更新 TASKS.md，标记 1~3 个核心任务

### 2️⃣ Chief 阶段
- 拆分任务、分配 agent
- 定义边界、文件范围、验收标准

### 3️⃣ Execution 阶段
各 agent 执行，必须输出：
- Goal（目标）
- Files touched（涉及文件）
- Changes made（变更内容）
- Risks（风险）
- Verification（验证方式）

### 4️⃣ Review 阶段
reviewer 输出：结论、问题、必改项、优化建议

### 5️⃣ Debug 阶段
qa-debug 输出：现象、原因、验证、修复、回归

### 6️⃣ Memory 更新阶段

#### （手动）每轮开发后（强烈建议）
输入：`请总结本轮开发，更新：`
- `project/memory/progress.md`
- `project/memory/issues.md`（如果有问题）
- `project/memory/decisions.md`（如果有重要决策）

#### （手动）新一轮开始前
输入：`请阅读 project/memory 中所有文件，并结合当前 TASKS.md 重新规划`

👉 这一步会让 AI：
- 不重复犯错
- 保持上下文连续

### 7️⃣ 进入下一轮
返回 PM 阶段

---

## 八、日常使用（极简版）

你每天只需要做：

1. **查看结果** — 看 AI 做了什么
2. **如需干预** — 修改 `TASKS.md` 或 `SYSTEM_CONTEXT.md`
3. **继续运行** — 继续自动推进

---

## 九、常用操作

| 操作 | 手动输入命令 |
|------|------|
| （手动）重新规划任务 | `请用 pm-agent 更新 TASKS.md` |
| （手动）代码审查 | `请用 reviewer 审查当前改动` |
| （手动）排查问题 | `请用 qa-debug 分析问题` |
| （手动）更新 Memory | `请总结本轮开发并更新 memory` |

---

## 十、使用原则（关键）

1. **PM 管任务，Chief 管调度** — 职责分离
2. **每轮最多 1~3 个任务** — 保持专注
3. **必须更新 Memory** — 否则系统会"失忆"
4. **不允许多 agent 修改同一文件** — 避免冲突
5. **小任务优先** — 避免一次性实现整个系统
6. **三层真相模型**：
   - SYSTEM_CONTEXT = 方向
   - TASKS = 当前执行
   - MEMORY = 历史与经验

---

## 十一、系统层级

```
Layer 1：Agents    — 执行
Layer 2：Workflow  — 调度
Layer 3：PM        — 任务管理
Layer 4：Memory    — 长期记忆
```

---

## 十二、一句话总结

```
PM      = 规划
Chief   = 调度
Agents  = 执行
Memory  = 进化
```

---

## 十三、你拥有的能力

> 🔥 **AI 软件工厂（AI Software Factory）**

---

## 附录：需要手动输入的操作汇总

以下是你需要在使用时手动输入的命令：

| 场景 | 手动输入 |
|------|----------|
| 初始化项目 | 编辑 `project/SYSTEM_CONTEXT.md` |
| 生成初始任务 | `请用 pm-agent 根据 SYSTEM_CONTEXT.md 生成 TASKS.md` |
| 重新规划任务 | `请用 pm-agent 更新 TASKS.md` |
| 代码审查 | `请用 reviewer 审查当前改动` |
| 排查问题 | `请用 qa-debug 分析问题` |
| 更新 Memory | `请总结本轮开发，更新 project/memory/` |
| 新一轮开始前 | `请阅读 project/memory 中所有文件，并结合当前 TASKS.md 重新规划` |
