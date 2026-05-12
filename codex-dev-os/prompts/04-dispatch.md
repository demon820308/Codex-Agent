# 分派与执行（Bootstrap Steps 5-8）

**主 Agent**: `chief-architect`
**执行 Agent**: `frontend-agent` / `backend-agent` / `integration-agent`

## 读取
- `project/TASKS.md`（sprint 中的 P0 任务）
- `project/ACCEPTANCE.md`
- `memory/tech-notes.md`、`memory/decisions.md`
- `state/task-board.json`、`state/agent-status.json`

---

## Phase A: 分派计划（chief-architect）

**chief-architect 必须且只能输出分派计划**，禁止直接写实现。

### 分派计划格式

```markdown
## 当前判断
- Sprint: [T-001, T-002, T-003]
- 并行可能性: T-001 // T-002；T-003 依赖 T-001
- 主要风险: ...

## 分派表

| Task | Agent | Files touched | Do NOT touch | Parallel? | Acceptance |
|------|-------|---------------|--------------|-----------|------------|
| T-001 | backend-agent | src/api/user.ts, src/db/user.ts | 前端代码 | 与 T-002 并行 | AC-F-001, AC-B-001 |
| T-002 | frontend-agent | src/pages/login.tsx | 后端代码 | 与 T-001 并行 | AC-F-002 |
| T-003 | integration-agent | docker-compose.yml, .env.example | 业务代码 | T-001 完成后 | AC-F-003 |

## 执行顺序
1. 并行启动 T-001 + T-002
2. 等待两者完成 → 启动 T-003
3. 全部完成 → 进入 Step 11 (reviewer)

## 触发器
- T-003 改动涉及公共配置 → 强制 reviewer
- 任何 500 行以上改动 → 强制 reviewer
```

---

## Phase B: 角色切换 → 执行

**这一步是分派真正发生的地方。**

chief-architect 完成分派表后，按执行顺序对每个任务执行以下固定流程：

### 角色切换流程（每个任务必须重复一次）

```
1. 声明切换：
   "━━━ [角色切换] 我现在是 {agent-name}，执行 {T-XXX} ━━━"

2. 读取约束：
   加载 .codex/agents/{agent-name}.toml 中的 system_prompt 作为当前行为约束

3. 以该 Agent 身份执行任务，输出规定格式（见下方）

4. 完成后声明：
   "━━━ [{agent-name}] T-XXX 完成，状态: review ━━━"
   然后切回 chief-architect 继续下一个任务
```

> **关键**：每个任务开头必须有显式的"角色切换"声明。没有声明 = 仍在 chief-architect 身份 = 违反分派规则。

### 各 exec Agent 输出格式

```markdown
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[T-XXX] Agent: {agent-name}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

## Goal
...

## Files touched
- src/api/user.ts (新增)
- src/db/user.ts (修改)

## Changes made
- [file]: 做了什么 + 为什么

## API contract / Component tree / Integration points
(按 Agent 角色填写对应项)

## Risks / Assumptions
...

## Verification
- curl 示例 / 单测命令 / 手动验证步骤

## Task Status
T-XXX → review
```

---

## Phase C: 汇总（chief-architect）

切回 chief-architect 身份后：

- 更新 `state/task-board.json`：将已完成的 task 从 doing → review
- 更新 `state/agent-status.json`：各 Agent 状态置为 idle
- 若全部 review 状态 → 进入 Step 11（reviewer）
- 若有 blocked → 写入 `state/blockers.json`，决定回滚或升级

---

## 硬约束

1. **chief 不得亲自实现任何代码**；违反即本步失败
2. **每个任务必须有显式角色切换声明**，不声明即视为 chief 越权执行
3. 多个 Agent 禁止同时修改同一文件同一函数
4. 超过预算（>200 行/任务）必须中止并回 Step 3 拆分
5. 每个 exec Agent 结束必须更新 `state/agent-status.json`

## 完成后
1. Checkpoint → `checkpoints/02-architecture/`（分派计划） 和 `checkpoints/03-development/`（代码产出）
2. 进入 Step 9（integration，如有）或 Step 11（reviewer）
