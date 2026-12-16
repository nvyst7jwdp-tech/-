import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { registerServiceWorker } from "./lib/swUpdate";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// 電波の弱い所でも開けるよう、本番のビルドだけ service worker を入れる（開発中は入れない）
if (import.meta.env.PROD) registerServiceWorker();
