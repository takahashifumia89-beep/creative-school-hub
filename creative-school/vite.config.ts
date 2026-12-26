import { build } from "esbuild";
import path from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "frontend-preview-runtime",
      resolveId(id) {
        if (id === "virtual:frontend-runtime") return "\0" + id;
      },
      async load(id) {
        if (id !== "\0virtual:frontend-runtime") return;
        const result = await build({
          stdin: {
            contents:
              'export { default as react } from "react"; export * as reactDom from "react-dom/client"; export * as jsxRuntime from "react/jsx-runtime";',
            resolveDir: process.cwd(),
          },
          bundle: true,
          write: false,
          minify: true,
          format: "iife",
          globalName: "FrontendRuntime",
          define: { "process.env.NODE_ENV": '"production"' },
        });
        return (
          "export default " +
          JSON.stringify(
            result.outputFiles[0].text +
              ';FrontendRuntime["react-dom/client"] = FrontendRuntime.reactDom;FrontendRuntime["react/jsx-runtime"] = FrontendRuntime.jsxRuntime;',
          )
        );
      },
    },
  ],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
    dedupe: ["react", "react-dom"],
  },
  worker: { format: "es" },
  build: { outDir: "dist", emptyOutDir: true },
  server: { port: 5173, proxy: { "/api": "http://127.0.0.1:8787" } },
});
