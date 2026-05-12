# AGENTS

本系统由 8 个 Agent 协同工作，分为三层：**管理层 / 执行层 / 支持层**。

---

## 管理层

| Agent | 职责 | 关键输出 |
|-------|------|----------|
| **pm-agent** | 解析 PRD，维护需求与任务 | `project/REQUIREMENTS.md` / `project/TASKS.md` |
| **chief-architect** | 任务拆分、Agent 分派、架构一致性 | 分派计划 / `state/latest-action.json` |

---

## 执行层

| Agent | 职责 | 触碰范围 |
|-------|------|---------|
| **frontend-agent** | 页面 / 组件 / 状态 / API 对接 | 前端源码 |
| **backend-agent** | API / service / data layer | 后端源码 |
| **integration-agent** | 联调 / 配置 / 编排 / 端到端 | config / docker / scripts |
| **reviewer-agent** | 代码审查（只审查不重写） | `reports/code-review.md` |
| **qa-debug-agent** | 测试 + Recovery Loop 驱动 | `reports/qa-report.md` / `memory/issues.md` |

---

## 支持层

| Agent | 职责 |
|-------|------|
| **context-scanner** | 上下文扫描与压缩，防止窗口过载 |

---

## Chief 硬规则（Hard Constraints）

1. `chief-architect` **不得**直接写实现代码，必须分派
2. 所有实现改动必须由对应执行 Agent 完成
3. 每一轮必须输出：**分派计划 → Agent 执行 → 汇总**
4. 禁止多个 Agent 同时修改同一文件同一区域

---

## 统一交付格式

所有 Agent 输出必须包含：

- **Goal** — 本次目标
- **Files touched** — 改了哪些文件
- **Changes made** — 改了什么 + 为什么
- **Risks / Assumptions** — 风险 + 所做假设
- **Verification** — 如何验证

---

## 调度关系图

```
        用户PRD
           │
           ▼
       pm-agent ──────► REQUIREMENTS.md / TASKS.md
           │
           ▼
    chief-architect ──► 分派计划
       ┌───┼───┬──────────┐
       ▼   ▼   ▼          ▼
  frontend backend integration  (并行)
       └───┼───┘          │
           ▼              │
       reviewer ◄─────────┘
           │
           ▼
       qa-debug ──► (失败) ──► Recovery Loop (≤3次)
           │
           ▼
        Memory 更新 ──► 下一轮
```
