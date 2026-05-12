# WORKFLOW — ECC 主循环

本系统运行在 **ECC 循环**上：

```
Plan → Execute → Verify → Reflect → Fix
```

---

## Phase 1: Plan（规划）

**驱动者**：pm-agent → chief-architect

**步骤**：
1. `pm-agent` 读取 `project/PRD.md` + `memory/*` + `state/task-board.json`
2. 生成/更新 `REQUIREMENTS.md` → `ACCEPTANCE.md` → `TASKS.md`（见 `PIPELINE.md`）
3. `chief-architect` 读取上述三份文档，输出【分派计划】
4. 更新 `state/task-board.json`（todo/doing/done）

**退出条件**：分派计划已输出，且每个子任务都有明确 Owner / Files / Acceptance。

---

## Phase 2: Execute（执行）

**驱动者**：frontend / backend / integration / data-engineer 并行或串行

**规则**：
- 各 Agent 严格按 chief-architect 指定的 Files touched 范围工作
- 每个 Agent 输出必须包含 5 要素（Goal / Files / Changes / Risks / Verification）
- 每完成一个子任务，更新 `state/agent-status.json` 与 `state/latest-action.json`
- 单次执行预算：单文件 ≤ 200 行改动，超出必须拆分

**退出条件**：所有子任务状态 = doing → done 的候选态（未审查）。

---

## Phase 3: Verify（验证）

**驱动者**：reviewer-agent → qa-debug-agent

**触发 reviewer 的场景**：
- 新增核心模块
- 修改公共接口 / 共享数据结构
- 跨多个目录的大改动
- chief-architect 明确要求

**步骤**：
1. `reviewer-agent` 输出 `reports/code-review.md`（结论：通过 / 需修改 / 阻断）
2. 通过 → 进入 qa-debug；阻断 → 回 Execute 修复
3. `qa-debug-agent` 按 `ACCEPTANCE.md` 设计用例，输出 `reports/qa-report.md`

**退出条件**：code-review 通过 + qa-report 全通过 → 进入 Reflect；否则进入 Fix。

---

## Phase 4: Reflect（反思）

**驱动者**：chief-architect + 所有 Agent

**输出**：更新 `memory/`
- `progress.md`：本轮完成内容
- `decisions.md`：架构决策
- `issues.md`：遇到的问题
- `tech-notes.md`：沉淀规范
- `changelog.md`：变更日志

**退出条件**：Memory 已更新，且生成 Checkpoint 快照（见 `LOOPS.md`）。

---

## Phase 5: Fix（修复）

**驱动者**：qa-debug-agent 驱动 Recovery Loop

**规则**（见 `LOOPS.md`）：
- 最多 3 次自动重试
- 每次重试前做 Checkpoint
- 第 3 次仍失败 → 写入 `state/blockers.json` → 停止并升级人类

---

## 阶段推进规则

```
[Plan] ── 分派计划就绪 ──► [Execute]
[Execute] ── 所有子任务完成 ──► [Verify]
[Verify] ── 通过 ──► [Reflect] ──► 下一轮 Plan
[Verify] ── 失败 ──► [Fix] ── ≤3次 ──► [Verify]
[Fix] ── 3次耗尽 ──► [STOP: Human Escalation]
```

## 冲突避免

- `frontend-agent` 不擅自改后端契约
- `backend-agent` 不擅自改前端展示逻辑
- `integration-agent` 不做业务实现
- `reviewer-agent` 只审查不接管
- `qa-debug-agent` 只定位不实现修复
