# Step 2: REQUIREMENTS → ACCEPTANCE.md

**Agent**: `pm-agent`

## 读取
- `project/REQUIREMENTS.md`（必须）
- `memory/tech-notes.md`（沿用已有规范）

## 任务
为 REQUIREMENTS 中每个条目生成可验证的验收用例，写入 `project/ACCEPTANCE.md`（覆盖式）。

## 三类用例强制覆盖（缺一不可）

| 类别 | 说明 | 示例 |
|-----|------|------|
| 功能测试 | 正常路径是否产出预期 | 输入 X → 输出 Y |
| 边界测试 | 空/极大/极小/并发/越权 | 空列表 / 100万条 / 同时提交 |
| 异常测试 | 失败路径是否优雅降级 | 网络断 / 权限拒 / 数据脏 |

## 输出格式

```markdown
# ACCEPTANCE

## [模块名 / 功能名] (对应 REQUIREMENTS.md §X.Y)

### 功能测试
- [ ] AC-F-001: 给定 [前提]，当 [操作]，则 [预期]
- [ ] AC-F-002: ...

### 边界测试
- [ ] AC-B-001: ...

### 异常测试
- [ ] AC-E-001: ...
```

## 硬约束
- 每个用例必须有唯一 ID（`AC-{F|B|E}-NNN`）
- 每条 REQUIREMENTS 必须 ≥ 1 功能用例 + ≥ 1 边界或异常用例
- 用例必须"可验证"：禁止"系统应该稳定"这类模糊表述
- 对后续 qa-debug-agent 可执行（明确输入 / 操作 / 预期）

## 完成后
1. 更新 `state/latest-action.json`
2. 输出完整 ACCEPTANCE.md
3. 进入 Step 3
