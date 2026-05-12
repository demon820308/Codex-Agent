# PROMPTS 索引

完整可复制的启动词在 `prompts/` 目录，按执行顺序编号：

| 编号 | 文件 | 用途 | 调用 Agent |
|-----|------|------|-----------|
| 00 | `prompts/00-bootstrap.md` | 一键启动：读 PRD 跑完整流程 | 全部 |
| 01 | `prompts/01-prd-parse.md` | PRD → REQUIREMENTS | pm-agent |
| 02 | `prompts/02-acceptance.md` | REQUIREMENTS → ACCEPTANCE | pm-agent |
| 03 | `prompts/03-task-split.md` | ACCEPTANCE → TASKS | pm-agent |
| 04 | `prompts/04-dispatch.md` | TASKS → 分派 → 执行 | chief + exec |
| 05 | `prompts/05-review.md` | 代码审查 | reviewer-agent |
| 06 | `prompts/06-qa.md` | 功能测试 | qa-debug-agent |
| 07 | `prompts/07-recovery.md` | 失败修复 ≤3次 | qa-debug + exec |
| 08 | `prompts/08-memory-update.md` | 更新长期记忆 | 全部 |

---

## 最小使用路径

1. 把你的 PRD 写入 `project/PRD.md`
2. 复制 `prompts/00-bootstrap.md` 到 Codex，回车
3. 系统自动跑完 01~08，你只在 STOP 时介入

---

## 手动单步调用

如果你只想跑某一步，直接复制对应编号的 prompt。每个 prompt 都是自包含的：会声明读什么、写什么、输出格式。
