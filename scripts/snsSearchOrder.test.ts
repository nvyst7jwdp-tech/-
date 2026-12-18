import { searchEverywhere, snsQueries } from "../api/_lib/snsSearch.js";

let ng = 0;
let ok = 0;
const check = (l: string, c: boolean, info?: unknown) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", l, info ?? "");
  }
};
const store = { name: "博多一幸舎 総本店", address: "福岡県福岡市博多区博多駅前3丁目" };
const qs = snsQueries(store);
const hit = { handle: "ikkousha_hakata", url: "https://www.instagram.com/ikkousha_hakata/", title: "博多一幸舎 総本店 (@ikkousha_hakata) • Instagram", text: "博多一幸舎 総本店 博多駅前" };
const noop = async () => {};

// 1本目で見つかれば、Instagram の言葉はもう送らず TikTok の言葉だけ送る
{
  const sent: string[] = [];
  const r = await searchEverywhere(store, {
    yahoo: async (q: string) => (sent.push(q), { results: q === qs[0] ? [hit] : [], status: 200 }),
    bing: async () => ({ results: [], status: 200 }),
    sleep: noop,
  });
  check("見つかったら残りは送らない", sent.length === 2 && sent[1].endsWith(" tiktok"), sent);
  check("見つかった結果を返す", r.length === 1 && !(r as any).blocked);
}
// 見つからなければ全部の言葉を1本ずつ送る
{
  const sent: string[] = [];
  await searchEverywhere(store, { yahoo: async (q: string) => (sent.push(q), { results: [], status: 200 }), bing: async () => ({ results: [], status: 200 }), sleep: noop });
  check("見つからなければ全部送る", sent.length === qs.length, sent.length);
}
// 断られたら待って1回だけやり直す。また断られたら Yahoo! はやめる
{
  let n = 0;
  const waits: number[] = [];
  const r = await searchEverywhere(store, {
    yahoo: async () => (n++, { results: [], status: 429 }),
    bing: async () => ({ results: [], status: 200 }),
    sleep: async (ms: number) => void waits.push(ms),
    retryMs: 1500,
  });
  check("断られたら1回だけやり直してやめる", n === 2 && waits.includes(1500), { n, waits });
  check("断られたことを返す", (r as any).blocked === true);
}
// やり直しで答えが来れば続ける
{
  let n = 0;
  const r = await searchEverywhere(store, {
    yahoo: async () => (n++, n === 1 ? { results: [], status: 429 } : { results: n === 2 ? [hit] : [], status: 200 }),
    bing: async () => ({ results: [], status: 200 }),
    sleep: noop,
  });
  check("やり直しで答えが来たら使う", r.length === 1 && !(r as any).blocked, { n, len: r.length });
}
// 同時に送るのは最初の1本（Yahoo! と Bing）だけ
{
  let running = 0;
  let max = 0;
  const slow = async () => {
    running++;
    max = Math.max(max, running);
    await new Promise((r) => setTimeout(r, 5));
    running--;
    return { results: [], status: 200 };
  };
  await searchEverywhere(store, { yahoo: slow, bing: slow, sleep: noop });
  check("同時に送るのは2本まで", max <= 2, max);
}
// Bing の結果も使う
{
  const r = await searchEverywhere(store, { yahoo: async () => ({ results: [], status: 200 }), bing: async () => ({ results: [{ url: hit.url, text: hit.text }], status: 200 }), sleep: noop });
  check("Bing の結果も入る", r.length === 1);
}

console.log(`snsSearchOrder: ${ok} OK、${ng} NG`);
if (ng) process.exit(1);
