import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
const s = "/home/user/-/scripts/stubs/botmeet/";
export default defineConfig({ plugins: [react(), tailwindcss()], resolve: { alias: { "firebase/app": s+"firebase-app.js", "firebase/auth": s+"firebase-auth.js", "firebase/firestore": s+"firebase-firestore.js", "firebase/storage": s+"firebase-storage.js" } } });
