# PIPELINE — PRD 驱动流水线

用户只提供 `project/PRD.md`，系统自动生成：

```
PRD.md  →  REQUIREMENTS.md  →  ACCEPTANCE.md  →  TASKS.md  →  代码
  (人)        (pm-agent)         (pm-agent)        (pm-agent)    (chief + exec)
```

---

## 阶段 1: PRD → REQUIREMENTS.md

**驱动 Agent**: `pm-agent`
**Prompt**: `prompts/01-prd-parse.md`

**输入**：`project/PRD.md`

**输出结构** (`project/REQUIREMENTS.md`)：

```markdown
# REQUIREMENTS

## 1. 功能模块
### 1.1 [模块名]
- 描述
- 输入 / 输出
- 依赖

## 2. 用户流程
### 2.1 [流程名]
- 角色
- 步骤
- 异常分支

## 3. 页面 / 接口
### 3.1 [页面或接口名]
- 路径 / 方法
- 参数
- 返回

## 4. 数据结构
### 4.1 [实体名]
- 字段 / 类型 / 约束

## 5. 边界情况
- [情况 1]
- [情况 2]

## 6. 假设与未决
- [PRD 未明确、本系统做出的最小假设]
```

---

## 阶段 2: REQUIREMENTS → ACCEPTANCE.md

**驱动 Agent**: `pm-agent`
**Prompt**: `prompts/02-acceptance.md`

**输出结构** (`project/ACCEPTANCE.md`)：

```markdown
# ACCEPTANCE

## [功能模块名]
### 功能测试
- [ ] 用例 1：[输入] → [预期输出]
- [ ] 用例 2：...

### 边界测试
- [ ] 边界 1：空输入 / 极大值 / 极小值
- [ ] 边界 2：...

### 异常测试
- [ ] 异常 1：网络失败 / 权限不足 / 数据冲突
- [ ] 异常 2：...
```

**硬约束**：每个 REQUIREMENTS 条目必须至少对应 1 个功能用例 + 1 个边界/异常用例。

---

## 阶段 3: ACCEPTANCE → TASKS.md

**驱动 Agent**: `pm-agent`
**Prompt**: `prompts/03-task-split.md`

**输出结构** (`project/TASKS.md`)：

```markdown
# TASKS

## Current Sprint (最多 3 个 P0)

### T-001: [任务名]
- Goal: [目标]
- Owner: backend-agent
- Priority: P0
- Dependencies: [T-000 或 none]
- Status: todo
- Acceptance:
  - 引用 ACCEPTANCE.md 中的 [用例ID]

### T-002: ...

## Backlog (P1 / P2)
...
```

**任务粒度规则**：
- 单任务 ≤ 3 个文件 / ≤ 200 行改动
- 超出必须拆
- 每个任务必须引用 ACCEPTANCE.md 中的具体用例

---

## 阶段 4: TASKS → 代码

**驱动 Agent**: `chief-architect` → exec Agents
**Prompt**: `prompts/04-dispatch.md`

**步骤**：
1. `chief-architect` 输出分派计划
2. 各 exec Agent 执行并产出代码
3. `reviewer-agent` 审查（prompts/05-review.md）
4. `qa-debug-agent` 测试（prompts/06-qa.md）
5. 失败进入 Recovery（prompts/07-recovery.md）
6. Memory 更新（prompts/08-memory-update.md）

---

## 流水线守卫

- **PRD 不完整** → pm-agent 在 REQUIREMENTS.md 第 6 节"假设与未决"列出，继续推进
- **REQUIREMENTS 冲突** → 写入 `memory/issues.md`，由 chief-architect 决策并记入 `memory/decisions.md`
- **TASKS 无法再拆** → 若单任务预估 > 200 行，返回上一步强制拆分
- **上下文过载** → 调度 `context-scanner` 生成 `state/context-snapshot.json`
