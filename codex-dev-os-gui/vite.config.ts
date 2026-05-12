import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// @ts-expect-error 运行时由 Node / Tauri CLI 注入
const host = typeof process !== "undefined" ? process.env.TAURI_DEV_HOST : undefined;

export default defineConfig(async () => ({
  plugins: [react()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      ignored: ["**/src-tauri/**"],
    },
  },
}));
