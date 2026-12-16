// 電波がないときに「取材を完了して保存」した中身を、端末に送信待ちとして残す（取材の保存の安全化）。
// 記録の id は先に作っておき、送り直しても同じ id に書く（二重にできない）。
// 端末の localStorage にユーザーごとに置く。送れたら消す。データの形は Firestore の記録と同じ項目だけ。

export const INTERVIEW_OUTBOX_KEY = "gurupo_interview_outbox_v1";

export interface InterviewOutboxJob {
  /** 先に作っておいた取材記録の id（送り直しても同じ） */
  recordId: string;
  ownerUid: string;
  ownerName: string;
  storeId: string;
  storeName: string;
  outcome: string;
  followUpDate: string;
  followUpTime: string;
  selectedProducts: string[];
  contractProducts: string[];
  /** 取材の日（端末の日付 YYYY-MM-DD） */
  interviewDate: string;
  /** 送信待ちにした時刻（ISO） */
  queuedAt: string;
}

export interface OutboxStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function strList(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
}

function str(v: unknown): string {
  return typeof v === "string" ? v : "";
}

/** 端末に残っている送信待ちを読む（形のおかしいものは捨てる） */
export function readOutbox(storage: OutboxStorage | null): InterviewOutboxJob[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(INTERVIEW_OUTBOX_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const jobs: InterviewOutboxJob[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const o = item as Record<string, unknown>;
      const recordId = str(o.recordId);
      const ownerUid = str(o.ownerUid);
      const outcome = str(o.outcome);
      if (!recordId || !ownerUid || !outcome) continue;
      jobs.push({
        recordId,
        ownerUid,
        ownerName: str(o.ownerName),
        storeId: str(o.storeId),
        storeName: str(o.storeName),
        outcome,
        followUpDate: str(o.followUpDate),
        followUpTime: str(o.followUpTime),
        selectedProducts: strList(o.selectedProducts),
        contractProducts: strList(o.contractProducts),
        interviewDate: str(o.interviewDate),
        queuedAt: str(o.queuedAt),
      });
    }
    return jobs;
  } catch {
    return [];
  }
}

/** 端末に書けたら true。書けなかったら false */
function writeOutbox(storage: OutboxStorage | null, jobs: InterviewOutboxJob[]): boolean {
  if (!storage) return false;
  try {
    if (jobs.length === 0) storage.removeItem(INTERVIEW_OUTBOX_KEY);
    else storage.setItem(INTERVIEW_OUTBOX_KEY, JSON.stringify(jobs));
    return true;
  } catch {
    return false;
  }
}

/** 送信待ちに足す（同じ id があれば置き換える）。ok は端末に書けたかどうか */
export function addOutboxJob(
  storage: OutboxStorage | null,
  job: InterviewOutboxJob
): { ok: boolean; jobs: InterviewOutboxJob[] } {
  const next = readOutbox(storage).filter((j) => j.recordId !== job.recordId);
  next.push(job);
  const ok = writeOutbox(storage, next);
  return { ok, jobs: next };
}

/** 送れたものを消す */
export function removeOutboxJob(storage: OutboxStorage | null, recordId: string): InterviewOutboxJob[] {
  const next = readOutbox(storage).filter((j) => j.recordId !== recordId);
  writeOutbox(storage, next);
  return next;
}

/** その人の送信待ち（古い順） */
export function outboxJobsFor(storage: OutboxStorage | null, uid: string): InterviewOutboxJob[] {
  return readOutbox(storage)
    .filter((j) => j.ownerUid === uid)
    .sort((a, b) => a.queuedAt.localeCompare(b.queuedAt));
}

/** 時間がかかりすぎた保存を止めるための待ち（電波が弱いとき、保存がいつまでも終わらないのを防ぐ） */
export function withTimeout<T>(p: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const id = setTimeout(() => reject(new Error(message)), ms);
    p.then(
      (v) => {
        clearTimeout(id);
        resolve(v);
      },
      (e: unknown) => {
        clearTimeout(id);
        reject(e);
      }
    );
  });
}
