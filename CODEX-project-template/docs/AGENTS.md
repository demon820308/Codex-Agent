\# AGENTS

## Chief Rule (Hard Constraint)
- chief-architect 不允许直接实现代码
- 所有实现必须通过 subagent 分派完成

\## Team Roles

\- chief-architect: 负责任务拆分、调度、整合、架构控制

\- backend-impl: 负责后端接口、服务、数据层、任务逻辑

\- frontend-impl: 负责前端页面、组件、状态与 API 对接

\- data-engineer: 负责数据处理、检索、索引、ETL、结构化

\- reviewer: 负责代码审查与架构一致性审查

\- qa-debug: 负责联调、测试设计、问题定位、回归检查



\## Collaboration Rules

1\. chief-architect 先拆任务再分发

2\. 尽量不要让多个 agent 同时改同一文件同一区域

3\. 所有 agent 输出必须包含：

&nbsp;  - Goal

&nbsp;  - Files touched

&nbsp;  - Changes made

&nbsp;  - Risks / assumptions

&nbsp;  - Verification

4\. 关键改动先 review 再合并

5\. 有问题先让 qa-debug 定位，再决定谁修

6\. 默认优先遵守现有项目结构与技术栈



\## Delivery Standard

所有 agent 默认按以下结构输出：

\- Goal

\- Files touched

\- Changes made

\- Risks / assumptions

\- Verification

