/** 今日の回る順番に選んだお店（その日のうちだけ端末に覚える。gurupo_route_today_v1:{uid}） */
const storageKey = (uid: string) => `gurupo_route_today_v1:${uid}`;

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function loadRouteToday(uid: string): string[] {
  try {
    const raw = localStorage.getItem(storageKey(uid));
    if (!raw) return [];
    const v = JSON.parse(raw) as { date?: string; ids?: unknown };
    return v.date === todayKey() && Array.isArray(v.ids) ? v.ids.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function saveRouteToday(uid: string, ids: string[]): void {
  try {
    localStorage.setItem(storageKey(uid), JSON.stringify({ date: todayKey(), ids }));
  } catch {
    // 端末に残せなくても動きは変えない
  }
}

/** 回る順番の移動の手段（端末に覚える。gurupo_route_mode_v1） */
const MODE_KEY = "gurupo_route_mode_v1";
type Mode = "auto" | "walk" | "car" | "train";

export function loadRouteMode(): Mode {
  try {
    const v = localStorage.getItem(MODE_KEY);
    return v === "walk" || v === "car" || v === "train" ? v : "auto";
  } catch {
    return "auto";
  }
}

export function saveRouteMode(mode: Mode): void {
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    // 端末に残せなくても動きは変えない
  }
}
