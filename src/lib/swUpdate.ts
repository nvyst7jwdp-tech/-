/**
 * service worker（public ではなくビルドで作る /sw.js）を登録し、新しい版の用意ができたことを画面に知らせる。
 * - 新しい版は自分からは切り替えない。画面の「更新する」が押されたときだけ切り替えて読み直す。
 * - 画面に戻ってきたとき・30分ごとに新しい版がないか確かめる。
 * - 別のタブで「更新する」が押されてこの画面の裏が切り替わったときも、勝手には読み直さず知らせだけ出す。
 */
type Listener = () => void;

const CHECK_INTERVAL_MS = 30 * 60 * 1000;

let waiting: ServiceWorker | null = null;
let switchedElsewhere = false;
let userAsked = false;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((fn) => fn());
}

export function subscribeUpdate(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function hasUpdate(): boolean {
  return waiting !== null || switchedElsewhere;
}

/** 「更新する」を押したとき */
export function applyUpdate(): void {
  userAsked = true;
  if (waiting) {
    waiting.postMessage({ type: "SKIP_WAITING" });
    return;
  }
  window.location.reload();
}

export function registerServiceWorker(): void {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  const sw = navigator.serviceWorker;
  // はじめて入れたときの切り替わり（まだ何も動いていなかった）は知らせない
  let hadController = Boolean(sw.controller);

  sw.addEventListener("controllerchange", () => {
    if (userAsked) {
      window.location.reload();
      return;
    }
    if (!hadController) {
      hadController = true;
      return;
    }
    waiting = null;
    switchedElsewhere = true;
    emit();
  });

  const start = async () => {
    let reg: ServiceWorkerRegistration;
    try {
      reg = await sw.register("/sw.js");
    } catch {
      return;
    }
    const track = (worker: ServiceWorker | null) => {
      if (!worker) return;
      const check = () => {
        if (worker.state === "installed" && sw.controller) {
          waiting = reg.waiting ?? worker;
          emit();
        }
      };
      check();
      worker.addEventListener("statechange", check);
    };
    track(reg.waiting);
    track(reg.installing);
    reg.addEventListener("updatefound", () => track(reg.installing));

    const lookForUpdate = () => {
      if (navigator.onLine === false) return;
      reg.update().catch(() => {});
    };
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") lookForUpdate();
    });
    window.setInterval(lookForUpdate, CHECK_INTERVAL_MS);
  };

  if (document.readyState === "complete") void start();
  else window.addEventListener("load", () => void start(), { once: true });
}
