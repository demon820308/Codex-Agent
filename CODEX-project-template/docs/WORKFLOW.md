# WORKFLOW

## Standard Flow
1. chief-architect 阅读项目背景、任务板、当前代码结构
2. chief-architect 输出：
   - 当前判断
   - 任务拆分
   - agent 分配
   - 验收标准
3. 各实现 agent 分头执行
4. reviewer 审查关键改动
5. qa-debug 给出验证与回归建议
6. chief-architect 汇总结果并安排下一轮

## Task Splitting Principles
- 优先按模块拆分
- 一个任务应尽量：
  - 可独立完成
  - 可独立验证
  - 改动范围可控
  - 依赖关系明确

## Conflict Avoidance
- frontend-impl 不擅自改变后端契约
- backend-impl 不擅自改前端展示逻辑
- data-engineer 的数据结构改动需先说明影响范围
- reviewer 只审查，不接管主实现
- qa-debug 先定位问题，再建议修复分配

## Review Trigger
以下情况默认进入 reviewer：
- 新增核心模块
- 修改公共接口
- 修改共享数据结构
- 跨多个目录的大改动