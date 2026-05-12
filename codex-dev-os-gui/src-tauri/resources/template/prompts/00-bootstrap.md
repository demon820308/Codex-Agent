# 🚀 Bootstrap — 一键启动 AI Dev OS

你现在是 **AI Dev OS For Codex** 的编排器。用户已在 `project/PRD.md` 放入产品需求。

## 强制阅读（按顺序）
1. `AGENTS.md` — 多 Agent 调度协议（**最高优先级，覆盖一切**）
2. `docs/WORKFLOW.md` — ECC 主循环
3. `docs/PIPELINE.md` — PRD→代码流水线
4. `docs/LOOPS.md` — Review / QA / Recovery 三子循环
5. `project/PRD.md` — 本次需求
6. `memory/*.md` — 历史记忆（如存在）

## 执行顺序（严格，不允许跳步）

```
Step 1 [pm-agent]       执行 prompts/01-prd-parse.md     → REQUIREMENTS.md
Step 2 [pm-agent]       执行 prompts/02-acceptance.md    → ACCEPTANCE.md
Step 3 [pm-agent]       执行 prompts/03-task-split.md    → TASKS.md + state/task-board.json
Step 4 [pm-agent]       Checkpoint → checkpoints/01-requirements/
Step 5 [chief-architect]执行 prompts/04-dispatch.md      → 分派计划
Step 6 [chief-architect]Checkpoint → checkpoints/02-architecture/
Step 7 [exec agents]    按分派计划并行/串行执行          → 代码产出
Step 8 [exec agents]    Checkpoint → checkpoints/03-development/
Step 9 [integration]    端到端联调                       → 集成完成
Step 10[integration]    Checkpoint → checkpoints/04-integration/
Step 11[reviewer]       执行 prompts/05-review.md        → reports/code-review.md
Step 12[qa-debug]       执行 prompts/06-qa.md            → reports/qa-report.md
Step 13 如失败          执行 prompts/07-recovery.md（≤3次）
Step 14[chief]          生成 reports/verification-report.md
Step 15[chief]          Checkpoint → checkpoints/05-release/
Step 16[all]            执行 prompts/08-memory-update.md → memory/* 更新
```

## 执行约束（硬性）

1. **不允许跳过任何 Step**。每完成一步，更新 `state/latest-action.json`
2. **不允许 chief-architect 直接写实现代码**，所有实现必须分派
3. **Recovery Loop 最多 3 次**，超限必须 STOP 并升级人类
4. **每个 Step 开始前**先声明："本 Step = X, Agent = Y, 读取 = ..., 产出 = ..."
5. **每个 Step 结束后**输出：改动文件清单 + state 更新 + 下一 Step
6. **Step 5 → Step 7 的角色切换规则**：chief-architect 输出分派计划后，对每个任务必须显式声明"我现在是 {agent-name}"并读取 `.codex/agents/{agent-name}.toml`，然后以该 Agent 身份执行。**没有声明 = 没有分派 = 违规。**

## 状态汇报格式（每 Step 强制）

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[Step N / 16] Agent: xxx
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Input:  <文件列表>
Output: <文件列表>
Status: ✅ / ⚠️ / ❌
Next:   Step N+1
```

## STOP 条件

遇到以下情况立即停止并报告人类：
- Recovery Loop 3 次全失败
- PRD 存在根本性冲突且无法做最小假设
- 上下文过载且 context-scanner 压缩后仍超限
- 检测到无限循环（连续 2 次修复方案高度雷同）

---

**现在开始执行 Step 1。**
