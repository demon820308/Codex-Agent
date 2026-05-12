# DECISIONS

> 架构与技术决策记录。每次决定添加一节，不覆盖历史。

<!--
格式示例：
## [ISO-8601] Decision: <标题>
- 上下文：
- 备选方案：
- 选择:
- 原因:
- 影响:
- 相关任务: T-XXX
-->

## [2026-05-12] Decision: Recovery Loop 配置化增强

### 上下文
- Recovery Loop 中 max_recovery_attempts 硬编码为 3
- 没有记录已尝试的修复方案，导致可能重复无效尝试
- 缺乏可配置的灵活性

### 备选方案
1. 在现有 .codex/config.toml 中添加 [recovery] 节
2. 新建独立的 recovery-config.json 存储尝试历史

### 选择
- 同时使用上述两种方案：
  - .codex/config.toml: 存储配置项
  - .codex/recovery-config.json: 存储尝试历史和已尝试方案

### 原因
- 配置与历史分离，避免混淆
- 支持动态调整 Recovery 次数
- 通过记录已尝试方案避免重复无效尝试

### 影响
- prompts/07-recovery.md 支持读取 {max_recovery_attempts} 配置
- qa-debug-agent.toml 使用配置的尝试次数而非硬编码
- 新增 .codex/recovery-config.json 追踪已尝试方案

### 相关文件变更
- .codex/config.toml: 添加 [recovery] max_recovery_attempts = 3
- .codex/recovery-config.json: 新建，存储尝试历史
- prompts/07-recovery.md: 支持动态配置 + 已尝试方案记录
- .codex/agents/qa-debug-agent.toml: 使用 {max_recovery_attempts} 占位符
- memory/decisions.md: 本记录

### 配置示例
```toml
[recovery]
max_recovery_attempts = 5  # 可调整
```
