import type { CustomerStatus } from "../components/CustomerMap";
import type { StoreRecord } from "../services/storesService";

/** 「対応中」が自動的に解除されるまでの時間（30分） */
export const HANDLING_EXPIRE_MS = 30 * 60 * 1000;

/**
 * 対応中として有効か。status は書き換えず、読み取り時に判定する。
 * 日時が読めない場合は false。
 */
export function isHandlingActive(
  store: Pick<StoreRecord, "handlingUid" | "handlingStartedAt">,
  now: number | Date = Date.now()
): boolean {
  if (!store.handlingUid || !store.handlingStartedAt) return false;
  const started = Date.parse(store.handlingStartedAt);
  if (Number.isNaN(started)) return false;
  const nowMs = typeof now === "number" ? now : now.getTime();
  if (Number.isNaN(nowMs)) return false;
  return nowMs - started < HANDLING_EXPIRE_MS;
}

/** コピーから追客を出すまでの日数 */
export const COPY_FOLLOW_UP_DAYS = 3;

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** 時刻を日本時間の「日」の通し番号にする */
function jstDayIndex(ms: number): number {
  return Math.floor((ms + JST_OFFSET_MS) / DAY_MS);
}

/**
 * コピー（対応中の記録）から3日以上たち、追客が必要か。書き込みはせず読み取り時に判定する。
 * 日付は日本時間で比較。アポ獲得・契約済みなら不要（false）。
 */
export function isCopyFollowUpDue(
  store: Pick<StoreRecord, "handlingUid" | "handlingStartedAt"> & { status?: string },
  now: number | Date = Date.now()
): boolean {
  if (!store.handlingUid || !store.handlingStartedAt) return false;
  if (store.status === "アポ獲得" || store.status === "契約済み") return false;
  const started = Date.parse(store.handlingStartedAt);
  if (Number.isNaN(started)) return false;
  const nowMs = typeof now === "number" ? now : now.getTime();
  if (Number.isNaN(nowMs)) return false;
  return jstDayIndex(nowMs) - jstDayIndex(started) >= COPY_FOLLOW_UP_DAYS;
}

/** コピー（＝対応中にする）操作を許可するステータスか */
export function canCopyForStatus(status: CustomerStatus): boolean {
  // 対応中：コピーで自動登録したお店でも、続けて DM・メールをコピーできるように
  return status === "対応中" || status === "キック" || status === "再訪問" || status === "失注" || status === "掲載のみ";
}

/** 担当者（オーナーまたは取材担当）か */
export function isStoreAssignee(
  store: Pick<StoreRecord, "ownerUid" | "interviewerUid">,
  uid: string
): boolean {
  if (!uid) return false;
  return store.ownerUid === uid || store.interviewerUid === uid;
}

/** 対応中の記録（stores の handling* 3項目） */
export interface HandlingInfo {
  handlingUid?: string;
  handlingName?: string;
  handlingStartedAt?: string;
}

/** 「○○さん対応中」バッジの文言。有効でなければ null（読み取り時判定） */
export function handlingBadgeLabel(
  store: HandlingInfo,
  now: number | Date = Date.now()
): string | null {
  if (!isHandlingActive(store, now)) return null;
  const name = store.handlingName?.trim();
  return name ? `${name}さん対応中` : "メンバーさんが対応中";
}

/** 表示用ステータス。対応中が有効で、コピー対象のステータスのときだけ「対応中」 */
export function getEffectiveStatus(
  store: HandlingInfo & { status: CustomerStatus },
  now: number | Date = Date.now()
): CustomerStatus {
  if (isHandlingActive(store, now) && canCopyForStatus(store.status)) return "対応中";
  return store.status;
}
