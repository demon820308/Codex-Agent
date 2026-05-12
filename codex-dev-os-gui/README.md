# Codex Dev OS — GUI

一个 Tauri + React 桌面应用，为 [`codex-dev-os`](../codex-dev-os) 多 Agent 工作流提供：

- **模板完整性校验** — 一键检查 40+ 必备文件是否齐全
- **新建项目** — 选目标目录，递归复制模板，带进度条
- **只读仪表盘** — 概览 / 任务 / 报告 / 快照 / 记忆 / Agent 状态 六个 Tab

---

## 🛠 环境准备（一次性）

需要在你电脑上装好：

| 工具 | 最低版本 | 安装方式 |
|-----|---------|---------|
| Node.js | 18+ | https://nodejs.org/ （推荐 LTS） |
| pnpm | 9+ | `npm install -g pnpm` |
| Rust | 1.77+ | https://rustup.rs/ （下载 rustup-init.exe 双击下一步即可） |
| Windows SDK | — | Windows 10/11 自带，无需操作 |

验证：

```powershell
node -v
pnpm -v
rustc --version
cargo --version
```

---

## 🚀 首次运行（开发模式）

```powershell
cd codex-dev-os-gui

# 1. 安装前端依赖
pnpm install

# 2. 生成应用图标（随便指定一张 1024x1024 的 PNG）
pnpm tauri icon <path-to-your-icon.png>
# 如果暂时没有图标：跳过此步，dev 模式会使用默认图标。但 build 前必须执行。

# 3. 启动开发模式（首次会编译 Rust，约 3-5 分钟）
pnpm tauri:dev
```

窗口弹出后：

1. 点「校验内嵌模板」→ 自动检查内嵌的 40+ 文件（无需手动选目录）
2. 点「创建新项目」→ 选目标目录（必须为空）→ 点「开始创建」
3. 回到首页点「打开仪表盘」→ 选刚才创建的项目目录查看状态

---

## 📦 打包为 .exe / .msi

```powershell
# 注意：打包前必须已生成图标（pnpm tauri icon）
pnpm tauri:build
```

产物路径：

```
src-tauri/target/release/bundle/
├── msi/Codex Dev OS_0.1.0_x64_en-US.msi      # Windows 安装包
└── nsis/Codex Dev OS_0.1.0_x64-setup.exe    # NSIS 单文件安装器
```

包体大小：MSI 约 **2 MB**，NSIS setup.exe 约 **1.4 MB**（Tauri 复用系统内置 WebView2，无需捆绑浏览器引擎）。

---

## 🗂 目录结构

```
codex-dev-os-gui/
├── src/                    # React 前端
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── types.ts
│   ├── api.ts              # Tauri invoke 封装
│   ├── store.ts            # Zustand 状态管理
│   ├── components/
│   │   ├── MarkdownView.tsx
│   │   └── DonutChart.tsx
│   └── pages/
│       ├── Home.tsx        # 首页（3 个入口）
│       ├── Verify.tsx      # 模板校验
│       ├── Create.tsx      # 创建新项目
│       └── Dashboard.tsx   # 仪表盘（6 Tab 内联）
├── src-tauri/              # Rust 后端
│   ├── src/
│   │   ├── main.rs
│   │   ├── lib.rs
│   │   ├── verify.rs       # 命令：verify_template
│   │   ├── copy_template.rs# 命令：copy_template（带进度事件）
│   │   └── loader.rs       # 命令：load_project
│   ├── Cargo.toml
│   ├── tauri.conf.json
│   ├── build.rs
│   └── capabilities/default.json
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tsconfig.node.json
├── tailwind.config.js
└── postcss.config.js
```

---

## 🔧 后端只暴露 3 个命令

| 命令 | 参数 | 作用 |
|-----|------|------|
| `verify_template()` | 无（使用内嵌模板） | 比对 40+ 必备文件，返回存在矩阵 |
| `copy_template(dst)` | 目标目录 | 从内嵌模板递归复制，带 `copy_progress` 事件 |
| `load_project(path)` | 项目目录 | 一次性读取 PRD/REQ/TASKS + state + memory + reports + checkpoints |

**所有命令只做必要的文件操作**：
- `verify_template`：只读
- `copy_template`：写入目标目录（必须为空或不存在）
- `load_project`：完全只读

GUI 从不回写你的项目文件，保证不会误改。

---

## 🧱 开发提示

### 修改 Agent TOML 清单

编辑 `src-tauri/src/verify.rs` 中的 `required_files()` 函数。

### 新增 Tab

在 `src/pages/Dashboard.tsx` 里的 `TABS` 数组加一条，再加一个对应的子组件函数即可。

### 改 UI 颜色

`tailwind.config.js` 里 `brand` 色板换成你喜欢的主色。

---

## 🐛 常见问题

| 症状 | 解决 |
|-----|------|
| `pnpm install` 卡在 esbuild | 换国内源 `pnpm config set registry https://registry.npmmirror.com` |
| `cargo` 首次下载 crate 很慢 | 配置 `~/.cargo/config.toml` 用国内 registry |
| `pnpm tauri:build` 提示缺图标 | 必须先跑 `pnpm tauri icon <1024x1024.png>` |
| 打开 GUI 后选目录弹不出对话框 | 检查 `src-tauri/capabilities/default.json` 里的 `dialog:default` 权限 |
| 校验显示全部缺失 | 内嵌模板可能未同步：在 `codex-dev-os-gui/` 运行 `pnpm sync:template` 后重新 `pnpm tauri:dev` |

---

## 📝 License

MIT
