#!/usr/bin/env node
/**
 * 同步 ../codex-dev-os  →  src-tauri/resources/template
 *
 * 用法:
 *   pnpm sync:template
 *
 * 每次修改 ../codex-dev-os 模板后，在打包或 dev 前跑一次。
 */
import { cpSync, rmSync, existsSync, statSync, readdirSync } from "node:fs";
import { resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const guiRoot = resolve(__dirname, "..");
const src = resolve(guiRoot, "..", "codex-dev-os");
const dst = resolve(guiRoot, "src-tauri", "resources", "template");

// 安全检查
if (!existsSync(src) || !statSync(src).isDirectory()) {
  console.error(`❌ 源目录不存在: ${src}`);
  process.exit(1);
}
if (!existsSync(resolve(src, ".codex", "agents"))) {
  console.error(
    `❌ 源目录结构不对（缺少 .codex/agents/）: ${src}\n   你选的可能不是 codex-dev-os 模板根目录。`
  );
  process.exit(1);
}

console.log(`📦 同步模板`);
console.log(`   源:  ${src}`);
console.log(`   目标: ${dst}`);

// 清理旧内容
if (existsSync(dst)) {
  rmSync(dst, { recursive: true, force: true });
  console.log(`   ✓ 已清理旧目录`);
}

// 拷贝，过滤无关目录
const SKIP = new Set([
  "node_modules",
  ".git",
  "target",
  "dist",
  "build",
  ".vite",
]);

cpSync(src, dst, {
  recursive: true,
  filter: (source) => {
    const rel = relative(src, source);
    for (const seg of rel.split(/[\\/]/)) {
      if (SKIP.has(seg)) return false;
    }
    return true;
  },
});

// 统计
let fileCount = 0;
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = resolve(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) walk(p);
    else fileCount++;
  }
})(dst);

console.log(`   ✓ 完成: 共同步 ${fileCount} 个文件`);
console.log(`\n💡 现在可以运行 pnpm tauri:dev 或 pnpm tauri:build`);
