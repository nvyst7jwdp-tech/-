// 削除の取り消し：画面からはすぐ消し、本当の削除（Firestore）は少し待ってから行う。
// 待っている間に「元に戻す」を押せば、削除せずに画面へ戻す。
// 続けて削除したものは同じまとまり（group）にし、最後の削除から6秒待つ。「元に戻す」で全部戻せる。
// タブを切り替えても削除は待ったまま（戻ってきたら「元に戻す」をもう一度出す）。
// アプリを閉じる・裏に回すときは、待たずにすぐ削除する（flushAll）。

/** 本当の削除までの待ち時間 */
export const UNDO_DELETE_MS = 6000;

export interface PendingDeleteJob {
  /** 同じものを二重に待たせないための名前（例：store:abc） */
  key: string;
  /** 本当の削除 */
  run: () => Promise<void>;
  /** 「元に戻す」や削除に失敗したとき、画面に戻す（まとまりに戻し方が登録されていればそちらを使う） */
  restore?: () => void;
  /** まとまりの名前（例：store）。続けて削除したものを一緒に待たせ、一緒に戻す */
  group?: string;
  /** 戻すときに使う中身（まとまりの戻し方に渡す） */
  payload?: unknown;
  /** 削除に失敗したとき（画面には restore で戻してから呼ぶ） */
  onError?: (err: unknown) => void;
}

type Timers = {
  set: (fn: () => void, ms: number) => unknown;
  clear: (id: unknown) => void;
};

const defaultTimers: Timers = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (id) => clearTimeout(id as ReturnType<typeof setTimeout>),
};

export function createDeleteQueue(timers: Timers = defaultTimers, delayMs = UNDO_DELETE_MS) {
  const jobs = new Map<string, { job: PendingDeleteJob; timer: unknown }>();
  // まとまりごとの戻し方（画面が開いている間だけ登録する。タブを切り替えて開き直しても戻せる）
  const restorers = new Map<string, (payload: unknown) => void>();

  const restoreJob = (job: PendingDeleteJob) => {
    const r = job.group ? restorers.get(job.group) : undefined;
    if (r) r(job.payload);
    else job.restore?.();
  };

  const keysOf = (group: string) =>
    [...jobs.entries()].filter(([, v]) => v.job.group === group).map(([k]) => k);

  /** まとまりの待ちを、今から待ち時間いっぱいに延ばす */
  const extend = (group: string) => {
    for (const k of keysOf(group)) {
      const hit = jobs.get(k);
      if (!hit) continue;
      timers.clear(hit.timer);
      hit.timer = timers.set(() => void execute(k), delayMs);
    }
  };

  const execute = async (key: string): Promise<void> => {
    const hit = jobs.get(key);
    if (!hit) return;
    jobs.delete(key);
    timers.clear(hit.timer);
    try {
      await hit.job.run();
    } catch (err) {
      restoreJob(hit.job);
      hit.job.onError?.(err);
    }
  };

  return {
    /** 削除を待たせる。同じ key がすでに待っていれば、先のものをすぐ削除してから待たせ直す */
    schedule(job: PendingDeleteJob): void {
      if (jobs.has(job.key)) void execute(job.key);
      // 同じまとまりで待っているものは、最後の削除から待ち直す（続けて削除しても全部戻せる）
      if (job.group) extend(job.group);
      const timer = timers.set(() => void execute(job.key), delayMs);
      jobs.set(job.key, { job, timer });
    },
    /** 「元に戻す」。待っていたら削除をやめて画面に戻し true */
    undo(key: string): boolean {
      const hit = jobs.get(key);
      if (!hit) return false;
      jobs.delete(key);
      timers.clear(hit.timer);
      restoreJob(hit.job);
      return true;
    },
    /** まとまりを全部「元に戻す」。戻した件数 */
    undoGroup(group: string): number {
      let n = 0;
      for (const k of keysOf(group)) {
        const hit = jobs.get(k);
        if (!hit) continue;
        jobs.delete(k);
        timers.clear(hit.timer);
        restoreJob(hit.job);
        n += 1;
      }
      return n;
    },
    /** まとまりで待っている件数 */
    groupSize(group: string): number {
      return keysOf(group).length;
    },
    /** まとまりの待ちを、今から待ち時間いっぱいに延ばす（画面を開き直して「元に戻す」をもう一度出すとき） */
    extendGroup(group: string): void {
      extend(group);
    },
    /** まとまりの戻し方を登録する（画面が開いている間）。戻り値で外す */
    registerRestorer(group: string, fn: (payload: unknown) => void): () => void {
      restorers.set(group, fn);
      return () => {
        if (restorers.get(group) === fn) restorers.delete(group);
      };
    },
    /** 待っている削除を全部すぐ行う */
    flushAll(): Promise<void> {
      return Promise.all([...jobs.keys()].map((k) => execute(k))).then(() => undefined);
    },
    has(key: string): boolean {
      return jobs.has(key);
    },
    get size(): number {
      return jobs.size;
    },
  };
}

export type DeleteQueue = ReturnType<typeof createDeleteQueue>;

/** アプリ全体で1つの待ち行列。閉じる・裏に回すときにすぐ削除する */
export const deleteQueue = createDeleteQueue();

if (typeof window !== "undefined") {
  const flush = () => void deleteQueue.flushAll();
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush();
  });
}
