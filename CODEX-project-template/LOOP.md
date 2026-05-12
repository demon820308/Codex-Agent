# PROJECT LOOP (AUTO MODE)

## Objective
让项目可以在最少人工干预下持续推进。

---

## Loop Steps

### 1. PM 阶段（任务生成）
- 阅读：
  - SYSTEM_CONTEXT.md
  - memory/*
  - 当前 TASKS.md
- 输出：
  - 更新后的 TASKS.md
  - 标记当前 Sprint 重点（最多 3 个）

---

### 2. Chief 阶段（任务拆分与调度）
- 阅读：
  - TASKS.md
  - SYSTEM_CONTEXT.md
  - memory/*
- 输出：
  - 任务拆分
  - agent 分配
  - 执行顺序（并行 / 串行）
  - 验收标准

---

### 3. Execution 阶段（执行）
- 各 agent 按分配执行
- 输出必须符合：
  - Goal
  - Files touched
  - Changes made
  - Risks
  - Verification

---

### 4. Review 阶段（审查）
- reviewer 检查关键改动

---

### 5. Debug 阶段（问题处理）
- qa-debug 定位问题
- 决定是否需要回滚或修复

---

### 6. Memory 更新阶段（关键）
更新：

- progress.md（完成内容）
- issues.md（问题）
- decisions.md（决策）
- tech-notes.md（标准）

---

### 7. Loop Continue
返回 PM 阶段，继续下一轮。

---

## Constraints

- 每一轮最多推进 3 个核心任务
- 不允许同时修改同一文件同一区域
- 必须保证每一步可验证
- 不做超大任务（必须拆分）

---

## Human Role（你）

你只负责：
- 修改 SYSTEM_CONTEXT.md（方向）
- 修改 TASKS.md（强制干预）
- 决定是否接受某轮结果