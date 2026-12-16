// 削除の取り消しの確かめ（6秒待つ・元に戻す・すぐ削除・失敗したら戻す）
import { UNDO_DELETE_MS, createDeleteQueue } from "../src/lib/pendingDelete.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};

// 時計を手で進める
let now = 0;
let seq = 0;
const pending = new Map<number, { at: number; fn: () => void }>();
const timers = {
  set: (fn: () => void, ms: number) => {
    const id = ++seq;
    pending.set(id, { at: now + ms, fn });
    return id;
  },
  clear: (id: unknown) => void pending.delete(id as number),
};
const advance = async (ms: number) => {
  now += ms;
  for (const [id, t] of [...pending]) {
    if (t.at <= now) {
      pending.delete(id);
      t.fn();
    }
  }
  await new Promise((r) => setTimeout(r, 0));
};

check(UNDO_DELETE_MS === 6000, "待ち時間は6秒");

const log: string[] = [];
const q = createDeleteQueue(timers);
const job = (key: string, fail = false) => ({
  key,
  run: async () => {
    if (fail) throw new Error("x");
    log.push(`削除:${key}`);
  },
  restore: () => log.push(`戻す:${key}`),
  onError: () => log.push(`失敗:${key}`),
});

q.schedule(job("a"));
await advance(5999);
check(log.length === 0 && q.has("a"), "6秒たつまでは削除しない");
await advance(1);
check(log.join() === "削除:a" && !q.has("a"), "6秒で削除する");

log.length = 0;
q.schedule(job("b"));
await advance(3000);
check(q.undo("b") && log.join() === "戻す:b", "元に戻すと削除せずに戻す");
await advance(10000);
check(log.join() === "戻す:b", "戻したあとは削除しない");
check(!q.undo("b"), "2回目の元に戻すは何もしない");

log.length = 0;
q.schedule(job("c"));
q.schedule(job("d"));
await q.flushAll();
check(log.includes("削除:c") && log.includes("削除:d") && q.size === 0, "閉じる・切り替えではすぐ全部削除");
await advance(10000);
check(log.length === 2, "すぐ削除したものはあとで二重に削除しない");

log.length = 0;
q.schedule(job("e", true));
await advance(6000);
check(log.join() === "戻す:e,失敗:e", "削除に失敗したら画面に戻して知らせる");

log.length = 0;
q.schedule(job("f"));
q.schedule(job("f"));
await new Promise((r) => setTimeout(r, 0));
check(log.join() === "削除:f" && q.has("f"), "同じものを待たせ直すと先のものはすぐ削除");


// 続けて削除したものは、最後の削除から6秒待ち、全部まとめて戻せる
{
  const g: string[] = [];
  const q2 = createDeleteQueue(timers);
  const gj = (key: string) => ({ key, group: "store", payload: key, run: async () => void g.push(`削除:${key}`) });
  const offA = q2.registerRestorer("store", (p) => g.push(`戻すA:${String(p)}`));
  q2.schedule(gj("x"));
  await advance(4000);
  q2.schedule(gj("y"));
  await advance(4000);
  check(g.length === 0 && q2.groupSize("store") === 2, "続けて削除すると前のものも待ち直す");
  check(q2.undoGroup("store") === 2 && g.join() === "戻すA:x,戻すA:y", "元に戻すで全部戻る");
  // タブを切り替えて画面を開き直しても、新しい画面の戻し方で戻る
  q2.schedule(gj("z"));
  offA();
  const offB = q2.registerRestorer("store", (p) => g.push(`戻すB:${String(p)}`));
  await advance(5000);
  q2.extendGroup("store");
  await advance(5000);
  check(q2.has("z"), "開き直して待ちを延ばすと、まだ削除しない");
  q2.undoGroup("store");
  check(g.at(-1) === "戻すB:z", "開き直した画面で戻せる");
  offB();
  q2.schedule(gj("w"));
  await advance(6000);
  check(g.at(-1) === "削除:w" && q2.groupSize("store") === 0, "画面がなくても6秒で削除する");
}

console.log(`削除の取り消し: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);
