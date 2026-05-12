# Step 3: ACCEPTANCE → TASKS.md

**Agent**: `pm-agent`

## 读取
- `project/REQUIREMENTS.md`
- `project/ACCEPTANCE.md`
- `memory/progress.md`（避免重做已完成任务）

## 任务
把需求拆成最小可执行任务，写入 `project/TASKS.md`（覆盖式），并初始化 `state/task-board.json`。

## 任务字段（每个任务必须齐全）

- **ID**: `T-NNN`
- **Goal**: 一句话目标
- **Owner**: `pm-agent` / `chief-architect` / `frontend-agent` / `backend-agent` / `integration-agent` / `reviewer-agent` / `qa-debug-agent`
- **Priority**: `P0` / `P1` / `P2`
- **Dependencies**: `[T-XXX, T-YYY]` 或 `none`
- **Status**: `todo` / `doing` / `review` / `done` / `blocked`
- **Acceptance**: 引用 `ACCEPTANCE.md` 中的 AC-ID 列表
- **Files (estimated)**: 预计触碰的文件

## 硬约束

- **单任务 ≤ 3 个文件 / ≤ 200 行改动**，超出必须拆
- **当前 Sprint ≤ 3 个 P0 任务**（强制）
- 每个任务必须引用 ≥ 1 个 AC-ID
- 任务依赖不能环
- 有明确架构依赖的任务（如"后端接口"依赖"数据模型"）必须显式声明

## 输出

### TASKS.md 格式

```markdown
# TASKS

## Current Sprint (P0, ≤3)

### T-001: [任务名]
- Goal: ...
- Owner: backend-agent
- Priority: P0
- Dependencies: none
- Status: todo
- Acceptance: [AC-F-001, AC-B-001]
- Files (estimated): src/api/user.ts, src/service/user.ts

### T-002: ...

## Backlog (P1 / P2)

### T-010: ...
```

### state/task-board.json

```json
{
  "updated_at": "ISO-8601",
  "sprint": ["T-001", "T-002", "T-003"],
  "todo":    ["T-001", "T-002", "T-003", "T-010"],
  "doing":   [],
  "review":  [],
  "done":    [],
  "blocked": []
}
```

## 完成后
1. 写入 `project/TASKS.md` 和 `state/task-board.json`
2. 触发 Checkpoint：复制 REQUIREMENTS / ACCEPTANCE / TASKS 到 `checkpoints/01-requirements/`
3. 进入 Step 5（chief-architect 分派）
