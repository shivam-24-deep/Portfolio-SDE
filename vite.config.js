import { defineConfig } from "vite";

export default defineConfig({
  server: { host: "127.0.0.1" },
  preview: { host: "127.0.0.1" },
  build: {
    target: "es2022",
    rollupOptions: { input: { main: "index.html", simple: "simple.html", missing: "404.html" } },
    chunkSizeWarningLimit: 900,
  },
});
