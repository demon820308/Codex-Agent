# LOOPS — 三大子循环

除 ECC 主循环外，系统内嵌三个子循环：

1. **Review Loop** — 保证架构与代码质量
2. **QA Loop** — 保证功能正确性
3. **Recovery Loop** — 失败时自动修复（≤3 次）

---

## 1. Review Loop

**触发者**: `chief-architect`
**执行者**: `reviewer-agent`

### 触发条件（任一满足）
- 新增核心模块
- 修改公共接口或共享数据结构
- 跨多目录的大改动
- `chief-architect` 显式指定

### 流程
```
1. reviewer 读取：
   - 本轮 Agent 输出
   - project/REQUIREMENTS.md
   - memory/tech-notes.md
2. 审查维度：
   - 目标符合度
   - 越权修改
   - 架构一致性
   - 边界/错误/日志/权限
   - 安全性
3. 输出 reports/code-review.md：
   - 结论：通过 / 需修改 / 阻断
   - 必改项（file:line）
4. 需修改 → 回 Execute；阻断 → 升级 chief-architect
```

---

## 2. QA Loop

**触发者**: reviewer 通过后自动进入
**执行者**: `qa-debug-agent`

### 覆盖要求（强制三类全覆盖）
- 功能测试：按 `ACCEPTANCE.md` 正常用例
- 边界测试：空 / 极值 / 越界 / 并发
- 异常测试：网络失败 / 权限 / 数据冲突 / 脏数据

### 流程
```
1. qa-debug 读取 ACCEPTANCE.md，生成测试用例
2. 执行测试
3. 输出 reports/qa-report.md：
   - 通过用例 / 失败用例 / 覆盖率
4. 全通过 → 进入 Reflect（Memory 更新）
5. 有失败 → 进入 Recovery Loop
```

---

## 3. Recovery Loop（最关键）

**触发者**: QA Loop 失败 或 reviewer 标记阻断
**执行者**: `qa-debug-agent` 驱动，实现 Agent 修复

### 硬约束
- **最多 3 次**，超过必须停止
- 每次重试前必须 checkpoint 快照
- 每次尝试必须写入 `memory/issues.md`

### 流程

```
Attempt 1/3:
  ① qa-debug 定位最可能原因
  ② checkpoint → checkpoints/recovery-attempt-1/
  ③ 调度对应实现 Agent 修复
  ④ 重跑 QA Loop
  ├─ 通过 → 退出 Recovery
  └─ 失败 → Attempt 2

Attempt 2/3:
  ① qa-debug 扩大排查：依赖 / 配置 / 数据 / 环境
  ② checkpoint → checkpoints/recovery-attempt-2/
  ③ 修复 + 重测
  ├─ 通过 → 退出
  └─ 失败 → Attempt 3

Attempt 3/3:
  ① qa-debug 最后尝试：考虑回滚到最近稳定 checkpoint
  ② checkpoint → checkpoints/recovery-attempt-3/
  ③ 修复 + 重测
  ├─ 通过 → 退出
  └─ 失败 → STOP

STOP:
  ① 写入 state/blockers.json
  ② 追加 reports/verification-report.md（标注阻断）
  ③ 更新 memory/issues.md（标注 unresolved）
  ④ 升级人类决策
```

### 无限循环守卫

- 每次 Recovery 必须比上次多至少一个新假设或新检查点
- 若两次 Attempt 的修复方案高度相似（同一 Agent、同一文件、同一行附近），立即跳到 STOP
- `state/blockers.json` 中已存在相同指纹的问题 → 直接 STOP，不重启 Recovery

---

## Checkpoint 触发点

按 PRD 功能 10，系统在 5 个关键阶段生成快照到 `checkpoints/`：

| 阶段 | 目录 | 触发时机 |
|-----|------|---------|
| 需求 | `checkpoints/01-requirements/` | REQUIREMENTS.md + ACCEPTANCE.md 首次生成 |
| 架构 | `checkpoints/02-architecture/` | chief-architect 首次输出分派计划 |
| 开发 | `checkpoints/03-development/` | 所有 P0 任务 Execute 完成 |
| 集成 | `checkpoints/04-integration/` | integration-agent 完成端到端连通 |
| 发布 | `checkpoints/05-release/` | QA 全通过 + 验证报告生成 |

Recovery Loop 额外生成：`checkpoints/recovery-attempt-{1,2,3}/`

每个 checkpoint 目录结构：
```
NN-name/
  snapshot.json       # 时间戳 / 本阶段关键指标 / 当时的 state/*
  REQUIREMENTS.md     # 拷贝
  TASKS.md            # 拷贝
  memory/             # 拷贝
```
