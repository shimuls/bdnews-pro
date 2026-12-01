import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const target = process.env.VITE_PROXY_TARGET || "http://127.0.0.1:8080";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    proxy: {
      "/api": { target, changeOrigin: true },
      "/health": { target, changeOrigin: true },
      "/uploads": { target, changeOrigin: true },
      "/images": { target, changeOrigin: true },
    },
  },
  build: {
    outDir: "../public",
    emptyOutDir: false,
    assetsDir: "assets",
  },
});
