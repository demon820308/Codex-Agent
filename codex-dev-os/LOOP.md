# LOOP — ECC 主循环入口

```
┌──────────────────────────────────────────────────┐
│          Plan → Execute → Verify → Reflect       │
│                       │                          │
│                       ▼                          │
│                  Fix (≤3 次)                     │
└──────────────────────────────────────────────────┘
```

## 一句话总结

> 用户写 `project/PRD.md`，贴 `prompts/00-bootstrap.md` 到 Codex，系统自己跑完整个开发流程。

## 16 步执行蓝图

见 `prompts/00-bootstrap.md`。总览：

| Step | Agent | 产出 |
|-----|-------|-----|
| 1 | pm-agent | `project/REQUIREMENTS.md` |
| 2 | pm-agent | `project/ACCEPTANCE.md` |
| 3 | pm-agent | `project/TASKS.md` + `state/task-board.json` |
| 4 | — | Checkpoint `01-requirements` |
| 5 | chief-architect | 分派计划 |
| 6 | — | Checkpoint `02-architecture` |
| 7 | exec agents | 代码 |
| 8 | — | Checkpoint `03-development` |
| 9 | integration-agent | 端到端连通 |
| 10 | — | Checkpoint `04-integration` |
| 11 | reviewer-agent | `reports/code-review.md` |
| 12 | qa-debug-agent | `reports/qa-report.md` |
| 13 | qa-debug + exec | Recovery Loop（如失败） |
| 14 | chief-architect | `reports/verification-report.md` |
| 15 | — | Checkpoint `05-release` |
| 16 | all | `memory/*` 更新 |

## 人类的职责

你只做三件事：

1. **定方向** — 编辑 `project/PRD.md`
2. **强制介入** — 编辑 `project/TASKS.md` 或 `memory/decisions.md`
3. **拍板** — Recovery STOP 时决定继续 / 回滚 / 修改需求

## 硬规则

- ❌ 禁止跳过 Review
- ❌ 禁止跳过 QA
- ❌ 禁止 chief-architect 直接写实现
- ❌ 禁止 Recovery 超过 3 次
- ❌ 禁止多 Agent 同改同一文件同一区域
- ✅ 每步必须更新 `state/latest-action.json`
- ✅ 每轮必须更新 `memory/progress.md` 和 `memory/changelog.md`

## 相关文档

- `docs/AGENTS.md` — 团队角色
- `docs/WORKFLOW.md` — ECC 主循环细节
- `docs/PIPELINE.md` — PRD→代码 流水线
- `docs/LOOPS.md` — Review/QA/Recovery 子循环
- `docs/PROMPTS.md` — prompts/ 索引
