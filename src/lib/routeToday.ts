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

/** 今日の回る順番の、回り終えた（済）お店と1軒にいる時間（その日のうちだけ端末に覚える） */
const extraKey = (uid: string) => `gurupo_route_today_extra_v1:${uid}`;

export function loadRouteExtra(uid: string): { done: string[]; stay: number; touched: boolean } {
  try {
    const raw = localStorage.getItem(extraKey(uid));
    const v = raw ? (JSON.parse(raw) as { date?: string; done?: unknown; stay?: unknown }) : null;
    const stay = typeof v?.stay === "number" && v.stay > 0 ? v.stay : 30;
    if (!v || v.date !== todayKey()) return { done: [], stay, touched: false };
    const done = Array.isArray(v.done) ? v.done.filter((x): x is string => typeof x === "string") : [];
    return { done, stay, touched: true };
  } catch {
    return { done: [], stay: 30, touched: false };
  }
}

export function saveRouteExtra(uid: string, done: string[], stay: number): void {
  try {
    localStorage.setItem(extraKey(uid), JSON.stringify({ date: todayKey(), done, stay }));
  } catch {
    // 端末に残せなくても動きは変えない
  }
}

/** 今日すでに選んだことがあるか（予定のお店を最初から選んでおくのは、まだ一度も選んでいない日だけ） */
export function hasRouteToday(uid: string): boolean {
  try {
    const raw = localStorage.getItem(`gurupo_route_today_v1:${uid}`);
    if (!raw) return false;
    return (JSON.parse(raw) as { date?: string }).date === todayKey();
  } catch {
    return false;
  }
}

export function todayDateKey(): string {
  return todayKey();
}
