import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  root: at("."),
  cacheDir: at("../../node_modules/.vite-harness"),
  plugins: [tailwindcss()],
  resolve: {
    alias: [
      { find: "@/integrations/supabase/client", replacement: at("./supabase.ts") },
      { find: "@", replacement: at("../../src") },
    ],
  },
  optimizeDeps: { include: ["@dnd-kit/dom", "@dnd-kit/dom/sortable"] },
  server: { fs: { allow: [at("../..")] } },
});
