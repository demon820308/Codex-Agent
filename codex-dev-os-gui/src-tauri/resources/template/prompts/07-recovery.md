# Step 7: Recovery Loop (最大 N 次，由 .codex/config.toml [recovery] max_recovery_attempts 配置)

**主要 Agent**: `qa-debug-agent`（定位）+ 实现 Agent（修复）

## 触发条件
- Step 5 reviewer 标记断点
- Step 6 qa 有失败用例

## 流程（强制）：

```
↖ Attempt N (N ≤ {max_recovery_attempts}) ↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖
1. checkpoint 快照 checkpoints/recovery-attempt-N/
2. qa-debug 给出"新颖新遇错"（必须不同于上轮，相同→立即 STOP）
3. 调度对应实现 Agent 修复（复用 Files 边界）
4. 复读 Step 5 (review) + Step 6 (qa)
5. 结果:
   ✓ 全通过 → 退出 Recovery
   ✗ 仍失败 → Attempt N+1
↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖↖
N == {max_recovery_attempts} 且仍失败 → STOP（见下方）
```

## 每次 Attempt 必须输出

```markdown
## Recovery Attempt N/{max_recovery_attempts} @ [ISO-8601]

### 新颖新遇错
- 与上轮区别: ...（如果与上轮相同→立即 STOP）
### Checkpoint
- 目录: checkpoints/recovery-attempt-N/
- 包含: 代码快照 / REQUIREMENTS / TASKS / state/*

### 定位（qa-debug-agent）- 失败 AC-ID: [AC-E-001]
- 定位 file:line: src/api/user.ts:42
- 分发至: backend-agent
```

### 角色切换 → 修复（每个恢复任务必须执行一次）

```
1. 声明切换: "🔒[角色切换] 我现在是 {agent-name}，修复 {AC-ID} @ {file:line} 🔒"

2. 加载约束:   加载 .codex/agents/{agent-name}.toml 中的 system_prompt 作为当前行为约束

3. 以此 Agent 身份完成修复，输出标签:
   ### [{agent-name}] 修复完成
   #### Files
   #### Changes
   #### Verification

4. 完成后报告：
   "🔒[角色切换] [{agent-name}] 修复完成，更新 state/agent-status.json 🔒"
   切换回 qa-debug-agent 继续
```

> **关键**：没有角色切换报告 = qa-debug-agent 自己实现 = 违规

```markdown
### 复读测试结果（qa-debug-agent）- ✓ 全通过 → 退出 Recovery，进入 Step 14
- ✓ 通过 → 退出 Recovery
- ✗ 失败 → 继续 Attempt N+1 或 STOP
```

## 新增：已尝试方案记录

每次 Attempt 失败后，将以下信息写入 `.codex/recovery-config.json`：

```json
{
  "attempted_solutions": [
    {
      "attempt": 1,
      "ac_id": "AC-E-001",
      "agent": "backend-agent",
      "file_line": "src/api/user.ts:42",
      "approach_tried": "检查空指针",
      "result": "失败",
      "timestamp": "2024-01-15T10:30:00Z"
    }
  ]
}
```

**避免重复**：下一次 Attempt 前，读取 `attempted_solutions`，确保新方案与已尝试方案不同：
- 不同 Agent
- 不同文件
- 不同修复策略

## 无尽循环预警（硬性）

触发以下任一条件立即 STOP：
1. N > {max_recovery_attempts}
2. 新颖新遇错与上轮高度相似（同 Agent + 同文件 + 同行 ≤5）
3. `state/blockers.json` 已存在相同指标的 blocker
4. 连续 2 轮 qa 结果的失败用例集合完全相同

## STOP 流程

```markdown
## ✗ Recovery STOPPED

### 原因
- Recovery 已达上限 {max_recovery_attempts} 次
- 或检测到无效重复尝试

### 已尝试方案汇总
（读取 .codex/recovery-config.json attempted_solutions）

### 升级建议
1. 将 blocker 写入 `state/blockers.json`
2. 通知人类介入
3. 暂停项目直至问题解决

### 快照位置
- checkpoints/recovery-attempt-N/（最后尝试）
```

## 配置读取

Recovery Loop 使用以下配置：
- 配置文件: `.codex/config.toml`
- 尝试历史: `.codex/recovery-config.json`

配置示例：
```toml
[recovery]
max_recovery_attempts = 5  # 可增加到 5 次
```
