// 削除の取り消し：画面からはすぐ消し、本当の削除（Firestore）は少し待ってから行う。
// 待っている間に「元に戻す」を押せば、削除せずに画面へ戻す。
// アプリを閉じる・裏に回す・タブを切り替えるときは、待たずにすぐ削除する（flushAll）。

/** 本当の削除までの待ち時間 */
export const UNDO_DELETE_MS = 6000;

export interface PendingDeleteJob {
  /** 同じものを二重に待たせないための名前（例：store:abc） */
  key: string;
  /** 本当の削除 */
  run: () => Promise<void>;
  /** 「元に戻す」や削除に失敗したとき、画面に戻す */
  restore: () => void;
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

  const execute = async (key: string): Promise<void> => {
    const hit = jobs.get(key);
    if (!hit) return;
    jobs.delete(key);
    timers.clear(hit.timer);
    try {
      await hit.job.run();
    } catch (err) {
      hit.job.restore();
      hit.job.onError?.(err);
    }
  };

  return {
    /** 削除を待たせる。同じ key がすでに待っていれば、先のものをすぐ削除してから待たせ直す */
    schedule(job: PendingDeleteJob): void {
      if (jobs.has(job.key)) void execute(job.key);
      const timer = timers.set(() => void execute(job.key), delayMs);
      jobs.set(job.key, { job, timer });
    },
    /** 「元に戻す」。待っていたら削除をやめて画面に戻し true */
    undo(key: string): boolean {
      const hit = jobs.get(key);
      if (!hit) return false;
      jobs.delete(key);
      timers.clear(hit.timer);
      hit.job.restore();
      return true;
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
