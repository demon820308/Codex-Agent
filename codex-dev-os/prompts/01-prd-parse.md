# Step 1: PRD → REQUIREMENTS.md

**Agent**: `pm-agent`

## 读取
- `project/PRD.md`（必须）
- `memory/decisions.md`（如存在，沿用既有决策）
- `memory/issues.md`（如存在，避免重复踩坑）

## 任务
从 PRD.md 中提取以下 6 类信息，生成结构化 `project/REQUIREMENTS.md`（覆盖式写入）：

1. **功能模块** — 每个模块的描述 / 输入 / 输出 / 依赖
2. **用户流程** — 角色 / 步骤 / 异常分支
3. **页面 / 接口** — 路径 / 方法 / 参数 / 返回
4. **数据结构** — 实体 / 字段 / 类型 / 约束
5. **边界情况** — PRD 已声明的边界
6. **假设与未决** — PRD 未明确而你做出的最小合理假设（必须列出）

## 输出格式

严格使用 `docs/PIPELINE.md` 第 1 阶段定义的 Markdown 模板。

## 硬约束
- PRD 中每条功能都必须映射到至少一个 REQUIREMENTS 条目
- 对 PRD 模糊之处，**禁止**等待用户澄清；直接在"假设与未决"写出假设继续推进
- 识别出的矛盾/风险 → 追加到 `memory/issues.md`（不是 REQUIREMENTS）

## 完成后
1. 更新 `state/latest-action.json`：`{"step":1,"agent":"pm-agent","output":"project/REQUIREMENTS.md"}`
2. 输出变更摘要 + 完整 REQUIREMENTS.md
3. 进入 Step 2
