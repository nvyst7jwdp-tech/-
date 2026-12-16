import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { gurupoServiceWorker } from "./scripts/serviceWorker/plugin.mjs";

export default defineConfig({
  plugins: [react(), tailwindcss(), gurupoServiceWorker()],
});
