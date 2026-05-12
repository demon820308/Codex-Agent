# Step 5: 代码审查

**Agent**: `reviewer-agent`

## 读取
- 本轮 exec Agent 输出（改动文件）
- `project/REQUIREMENTS.md`、`project/ACCEPTANCE.md`
- `memory/tech-notes.md`（命名 / 接口 / 响应规范）
- `memory/decisions.md`

## 审查维度（每项都打分：✅ / ⚠️ / ❌）

1. **目标符合度** — 是否满足对应 TASK 的 Acceptance (AC-ID)
2. **越权修改** — 是否只动了分派计划允许的文件
3. **架构一致性** — 命名 / 目录 / 接口契约 / 响应结构 / 错误码
4. **完备性** — 边界条件 / 空状态 / 错误处理 / 日志点 / 输入校验 / 权限
5. **安全** — SQL 注入 / XSS / 鉴权绕过 / 秘钥硬编码 / 依赖 CVE
6. **可测性** — 是否便于 qa-debug 编写用例

## 输出：reports/code-review.md（追加模式，不覆盖历史）

```markdown
## Review @ [ISO-8601] Round N

### 审查范围
- Tasks: [T-001, T-002]
- Files: [...]

### 总体结论
- ✅ 通过 / ⚠️ 需修改 / ❌ 阻断

### 维度评分
| 维度 | 评分 | 备注 |
|-----|------|------|
| 目标符合度 | ✅ | |
| 越权修改   | ⚠️  | src/db/session.ts 超出授权范围 |
| 架构一致性 | ✅ | |
| 完备性     | ❌ | 缺失 401/403 处理 |
| 安全       | ⚠️  | JWT 密钥写在代码里 |
| 可测性     | ✅ | |

### Critical (必改，阻断合并)
- [C1] `src/api/user.ts:42` 缺少鉴权中间件
- [C2] `src/service/user.ts:80` JWT 密钥硬编码，改用环境变量

### Major (必改)
- [M1] ...

### Minor (可选)
- [m1] ...

### 下一步建议
- 需修改 → 回 Step 4（陷入 T-001, T-002 的修复循环）
- 阻断 → 升级 chief-architect 决策（改 REQUIREMENTS 或拆分任务）
- 通过 → 进入 Step 6 (qa-debug)
```

## 硬约束
- 禁止直接重写代码，只输出问题清单
- 必改项必须定位到 file:line
- 每条问题必须给"最小修正建议"
- 更新 `state/latest-action.json`

## 完成后
- 通过 → Step 6
- 需修改 → 回 Step 4（仅修复范围），最多重复 2 次后强制升级
- 阻断 → chief-architect 介入
