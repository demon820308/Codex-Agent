# Step 8: Memory 更新（每轮必做）

**执行者**: `chief-architect` 汇总所有 Agent 输出后驱动

## 读取
- 本轮全部 Agent 输出
- `reports/*.md`（本轮新增）
- `state/*.json`

## 必须更新的 5 个文件

### 1. `memory/progress.md`（追加）

```markdown
## [ISO-8601] Round N
- 完成任务: T-001, T-002
- 产出文件: src/api/user.ts, src/pages/login.tsx
- Sprint 状态: 3/3 P0 任务完成
- 下一 Sprint 建议: ...
```

### 2. `memory/decisions.md`（追加，仅当有新决策）

```markdown
## [ISO-8601] Decision: 使用 JWT 而非 Session
- 上下文: T-001 需要无状态认证
- 备选方案: Session(Redis) / JWT / OAuth2
- 选择: JWT
- 原因: 无状态、水平扩展友好、实现简单
- 影响: 需要额外刷新机制
- 相关任务: T-001
```

### 3. `memory/issues.md`（追加所有本轮 issue）

```markdown
## [ISO-8601] Issue: Recovery Attempt 2 定位失败
- 类型: bug / ambiguity / blocker / assumption
- 现象: ...
- 根因: ...
- 解决: ... (或 unresolved + 升级)
- 相关任务: T-003
```

### 4. `memory/tech-notes.md`（追加仅当有新规范）

```markdown
## API Response Standard (v1)
{
  "code": number,    // 0 = success
  "message": string,
  "data": any
}

## 错误码约定
- 1xxx: 业务错误
- 2xxx: 权限错误
- 5xxx: 系统错误
```

### 5. `memory/changelog.md`（追加，每轮必写）

```markdown
## [ISO-8601] Round N
### Added
- T-001: 用户登录 API
- T-002: 登录页面

### Changed
- ...

### Fixed
- Recovery Attempt 1 修复了 AC-E-001

### Deprecated / Removed
- ...
```

## 硬约束
- `progress.md` 和 `changelog.md` **每轮必更新**
- `decisions.md` 和 `tech-notes.md` **仅在有新内容时更新**
- `issues.md` **有问题就更新**
- 所有时间戳用 ISO-8601（`2026-05-03T16:00:00+08:00`）

## Checkpoint
若本轮为 release 轮（QA 全通过 + 所有 Sprint P0 完成）：
- 复制 `memory/` + `project/` + `state/` + `reports/` 全部到 `checkpoints/05-release/`
- 生成 `reports/verification-report.md`：汇总 ACCEPTANCE 覆盖率、通过率、遗留 blocker

## 完成后
- 更新 `state/task-board.json`：done 任务归档
- 清空 `state/agent-status.json` 的 in_progress
- 输出一段"本轮总结"给用户：完成了什么、下一轮建议、遗留风险
- 返回 Step 3（下一 Sprint）或 END（PRD 全部完成）
