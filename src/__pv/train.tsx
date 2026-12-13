import { createRoot } from "react-dom/client";
import "../index.css";
import { TrainingScreen } from "../components/TrainingScreen";
const m = new URLSearchParams(location.search).get("m") ?? "services";
localStorage.setItem("gurupo_training_mode_v1:u1", m);
createRoot(document.getElementById("root")!).render(<div className="gurupo-dots min-h-screen bg-bg p-4"><TrainingScreen uid="u1" /></div>);
