/* ぐるポ営業ポータルの service worker（ビルドのときに scripts/serviceWorker/plugin.mjs が中身を埋めて dist/sw.js を作る）。
   - 画面（HTML）は電波があればネットから先に読み、だめなら（または NAV_TIMEOUT_MS 待っても返らなければ）端末に残した版を出す。
   - JS・CSS・あとから読む部品・お店のマーク（/brand）・アイコンは、入れたときに端末へ残し、端末から出す。
   - 研修の写真（/training-visuals）と章の絵（/training-chapter-art）は大きいので、一度開いたものだけ端末へ残す。
   - 保存の場所は版ごとに名前を分け（gurupo-app-<版> / gurupo-visuals-<版>）、新しい版に切り替わるとき古いものを消す。
   - 新しい版は自分からは切り替えない。画面の「更新する」が押されたときだけ切り替える（SKIP_WAITING）。
   - /api/ と他のサイト（Firebase・Google・地図など）には手を出さない。 */
const VERSION = "__VERSION__";
const PRECACHE = __PRECACHE__;
const APP_CACHE = "gurupo-app-" + VERSION;
const VISUAL_CACHE = "gurupo-visuals-" + VERSION;
const NAV_TIMEOUT_MS = 8000;
const PARALLEL = 6;

async function copyFromOld(prefix, current, filter) {
  const target = await caches.open(current);
  const names = (await caches.keys()).filter((n) => n.startsWith(prefix) && n !== current);
  const copied = new Set();
  for (const name of names) {
    const old = await caches.open(name);
    for (const req of await old.keys()) {
      const path = new URL(req.url).pathname;
      if (copied.has(path) || !filter(path)) continue;
      const res = await old.match(req);
      if (res) {
        await target.put(req, res);
        copied.add(path);
      }
    }
  }
  return copied;
}

// 転送されて返った中身は、そのまま画面に使うと開けないことがあるので作り直す
async function plain(res) {
  if (!res.redirected) return res;
  const body = await res.blob();
  return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(APP_CACHE);
      // 名前に中身の印が入った /assets/ は、前の版で残したものをそのまま使う（同じ中身を読み直さない）
      const wanted = new Set(PRECACHE);
      const copied = await copyFromOld("gurupo-app-", APP_CACHE, (p) => p.startsWith("/assets/") && wanted.has(p));
      await copyFromOld("gurupo-visuals-", VISUAL_CACHE, () => true);
      const todo = PRECACHE.filter((u) => !copied.has(u));
      let i = 0;
      const worker = async () => {
        while (i < todo.length) {
          const url = todo[i++];
          const res = await fetch(url, { cache: "reload", credentials: "same-origin" });
          if (!res.ok) throw new Error("読み込めません: " + url);
          await cache.put(url, await plain(res));
        }
      };
      await Promise.all(Array.from({ length: PARALLEL }, worker));
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((n) => n.startsWith("gurupo-") && n !== APP_CACHE && n !== VISUAL_CACHE)
          .map((n) => caches.delete(n))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      }
    );
  });
}

async function navigate(request) {
  try {
    return await withTimeout(fetch(request), NAV_TIMEOUT_MS);
  } catch {
    const cache = await caches.open(APP_CACHE);
    const hit = await cache.match("/index.html");
    return hit || Response.error();
  }
}

async function fromVisuals(request) {
  const cache = await caches.open(VISUAL_CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok && res.status === 200) cache.put(request, res.clone()).catch(() => {});
  return res;
}

async function fromApp(request) {
  const cache = await caches.open(APP_CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  return fetch(request);
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname === "/sw.js") return;
  if (request.mode === "navigate") {
    event.respondWith(navigate(request));
    return;
  }
  if (url.pathname.startsWith("/training-visuals/") || url.pathname.startsWith("/training-chapter-art/")) {
    event.respondWith(fromVisuals(request));
    return;
  }
  event.respondWith(fromApp(request));
});
