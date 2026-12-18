import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { gurupoServiceWorker } from "./scripts/serviceWorker/plugin.mjs";

export default defineConfig({
  plugins: [react(), tailwindcss(), gurupoServiceWorker()],
  build: {
    rollupOptions: {
      output: {
        // めったに変わらない部品（Firebase・React）を別のファイルにする。
        // アプリを更新しても、端末はこの2つを読み直さずに済む（更新のあとも早く開くため）
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (/node_modules\/(@firebase|firebase)\//.test(id)) return "vendor-firebase";
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return "vendor-react";
          return undefined;
        },
      },
    },
  },
});
