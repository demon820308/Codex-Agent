# CHECKPOINTS

系统在 5 个关键阶段 + Recovery 阶段自动生成快照：

| 阶段 | 目录 | 触发时机 |
|-----|------|---------|
| 需求 | `01-requirements/` | REQUIREMENTS + ACCEPTANCE 首次生成后 |
| 架构 | `02-architecture/` | chief-architect 首次输出分派计划后 |
| 开发 | `03-development/` | 所有 Sprint P0 任务 Execute 完成后 |
| 集成 | `04-integration/` | integration-agent 端到端连通后 |
| 发布 | `05-release/` | QA 全通过 + verification-report 生成后 |
| Recovery | `recovery-attempt-{1,2,3}/` | Recovery Loop 每次重试前 |

每个 checkpoint 目录至少包含：

```
<name>/
  snapshot.json          # 快照元数据（时间戳、指标）
  REQUIREMENTS.md        # 当时副本
  ACCEPTANCE.md
  TASKS.md
  memory/                # 当时副本
  state/                 # 当时副本
```

生成方式：由对应 Step 的 Agent 在 prompt 驱动下自动复制文件到对应子目录（`prompts/00-bootstrap.md` 中已声明每个 checkpoint 的触发点）。无需任何脚本。
