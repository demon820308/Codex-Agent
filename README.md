# Codex Agent Dev OS

> **把 Codex 从"辅助工具"升级为"自动开发团队"。**
> 你写 PRD，系统跑 16 步，产出可运行代码 + 测试报告。

**状态**: v0.1.0 | **平台**: Windows | **许可证**: MIT

---

## 🚀 快速开始

### 方式一：纯 Codex（推荐）

1. 克隆模板：`git clone https://github.com/demon820308/Codex-Agent.git`
2. 复制 `codex-dev-os/` 到你的项目目录
3. 在 Codex 粘贴 `codex-dev-os/prompts/00-bootstrap.md`
4. 系统自动启动 8 Agent 并行开发

### 方式二：桌面 GUI

```powershell
cd codex-dev-os-gui
pnpm install
pnpm tauri:dev
```

---

## 📂 仓库结构

```
Codex-Agent/
├── codex-dev-os/         # ⭐ 主模板（修改只在这里）
├── codex-dev-os-gui/      # Tauri 桌面应用
├── CODEX-project-template/  # (已弃用)
└── Project/              # (已弃用)
```

**核心文件**:
- `AGENTS.md` - 8 个 Agent 角色定义
- `LOOP.md` - ECC 主循环（16 步）
- `prompts/` - 9 个可直接粘贴的 Prompt

---

## 🏗 系统架构

```
PRD.md → 解析 → 验收标准 → 任务拆解 → Agent 分派
                                       ↓
                              ┌──────┴──────┐
                              ↓             ↓
                        Review Loop    QA Loop
                              ↓             ↓
                         Recovery ←───────┘
                              ↓
                        验证报告 → 记忆更新
```

**特性**:
- 8 个专业化 Agent（PM、架构师、前端、后端、QA 等）
- Recovery Loop 自动修复（≤ 3 次）
- 跨会话记忆持久化
- 文件系统驱动的状态机

---

## 📦 技术栈

| 组件 | 技术 |
|------|------|
| GUI | Tauri 2.x + React 18 + TypeScript |
| 后端 | Rust |
| 样式 | Tailwind CSS |
| Agent | Codex 原生配置 |

---

## 📖 文档

- [主 README](codex-dev-os/README.md) - 模板详情
- [ECC 循环说明](codex-dev-os/LOOP.md) - 16 步蓝图
- [Agent 定义](codex-dev-os/docs/AGENTS.md) - 8 个角色

---

## 🤝 贡献

欢迎提交 Issue 和 PR！

---

MIT © 2025
