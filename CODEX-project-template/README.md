# AI Project Template

这是一个用于 Codex / 多-agent 协作开发的项目模板仓库。

## Goals
- 提供一套稳定可复用的 agent 组织结构
- 将“通用协作规则”与“具体项目内容”分离
- 让新项目可以快速进入可执行状态

## Structure
- `.codex/agents/`: agent 定义
- `docs/AGENTS.md`: 团队角色与分工说明
- `docs/WORKFLOW.md`: 标准协作流程
- `docs/PROMPTS.md`: 常用启动与调度提示词
- `project/SYSTEM_CONTEXT.md`: 当前项目背景与边界
- `project/TASKS.md`: 当前项目任务板

## How to Start a New Project
1. 复制本模板仓库
2. 修改 `project/SYSTEM_CONTEXT.md`
3. 修改 `project/TASKS.md`
4. 启动 Codex
5. 使用 `docs/PROMPTS.md` 中的 chief-architect 启动词

## Recommended Usage
- 所有复杂任务先交给 chief-architect 拆分
- 不直接让实现 agent 自行定义全局架构
- 关键改动走 reviewer
- 出现问题先由 qa-debug 定位