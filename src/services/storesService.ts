import { normalizeTerms, type ContractTerm } from "../lib/contractTerms";
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  runTransaction,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { invalidateStoresCache, loadAllStoreDocs } from "./storesCache";
import { loadUserNames, nameFor } from "./userNameDirectory";
import type { UserProfile } from "../types/gurupo";
import type { CustomerStatus } from "../components/CustomerMap";
import { normalizeEventDate, normalizeEventTime } from "../lib/dateNormalize";
import { normalizeProductNameList } from "../data/productMaster";
import { canCopyForStatus, isHandlingActive } from "../lib/contactHandling";
import { MEMO_MAX_COUNT, MEMO_MAX_LENGTH, newMemoId, normalizeMemos, type StoreMemo } from "../lib/storeMemo";
import { ensureOnline } from "../lib/network";
import { TEST_CUSTOMER_MARKER, TEST_CUSTOMER_NAME } from "../lib/testStore";
import { buildStatusHistoryEntry, normalizeStatusHistory, type StatusHistoryEntry, type StatusSnapshot } from "../lib/statusHistory";

export interface StoreRecord {
  id: string;
  name: string;
  address: string;
  phone: string;
  status: CustomerStatus;
  situation: string;
  lat: number | null;
  lng: number | null;
  placeId?: string;
  genre?: string;
  /** genre を店名や AI から推し量って自動で入れたとき true */
  genreInferred?: boolean;
  ownerUid: string;
  ownerName: string;
  appointmentDate?: string;
  appointmentTime?: string;
  interviewerUid?: string;
  interviewerName?: string;
  contractDate?: string;
  lastInterviewDate?: string;
  lastInterviewOutcome?: string;
  isFollowUp?: boolean;
  contractProducts?: string[];
  /** 更新・縛りの終わり（うちの契約・よその契約。月で残す） */
  contractTerms?: ContractTerm[];
  /** ステータス・アポの日時・担当の変更履歴（新しい順。足すだけ） */
  statusHistory?: StatusHistoryEntry[];
  /** 利用者が書いたメモ（追記式・新しい順）。situation はシステムの自動文用。 */
  memos: StoreMemo[];
  /** 取材タブの動作確認用のテスト顧客なら true */
  isTest?: boolean;
  /** 対応中にした人の uid（コピー操作で設定。status 自体は書き換えない） */
  handlingUid?: string;
  /** 対応中にした人の名前 */
  handlingName?: string;
  /** 対応中にした日時（ISO文字列） */
  handlingStartedAt?: string;
  createdAt: string;
}

export function normalizeStoreStatus(raw: unknown): CustomerStatus {
  const s = String(raw ?? "").trim();
  if (
    s === "キック" ||
    s === "対応中" ||
    s === "アポ獲得" ||
    s === "掲載のみ" ||
    s === "再訪問" ||
    s === "失注" ||
    s === "契約済み"
  ) {
    return s;
  }
  if (s === "再対応") return "再訪問";
  if (s === "商談中" || s === "申込手続き") return "アポ獲得";
  return "キック";
}

export interface TeamMemberOption {
  uid: string;
  name: string;
}

export async function fetchTeamMembers(profile: UserProfile): Promise<TeamMemberOption[]> {
  const map = new Map<string, string>();
  if (profile.uid && profile.name) {
    map.set(profile.uid, profile.name);
  }
  if (db) {
    try {
      const snap = await getDocs(collection(db, "users"));
      snap.docs.forEach((d) => {
        const data = d.data();
        const name = String(data.name ?? "").trim();
        const active = data.active !== false;
        const approved = data.approved !== false;
        if (name && active && approved) {
          map.set(d.id, name);
        }
      });
    } catch {
      // 権限不足時は自分のみフォールバック
    }
  }
  return Array.from(map.entries())
    .map(([uid, name]) => ({ uid, name }))
    .sort((a, b) => (a.uid === profile.uid ? -1 : b.uid === profile.uid ? 1 : a.name.localeCompare(b.name, "ja")));
}

export async function fetchUserNameMap(profile: UserProfile): Promise<Map<string, string>> {
  const members = await fetchTeamMembers(profile);
  return new Map(members.map((m) => [m.uid, m.name]));
}

export async function geocodeAddress(
  address: string,
  apiKey: string
): Promise<{ lat: number; lng: number } | null> {
  if (!address.trim() || !apiKey.trim()) return null;
  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
      address.trim()
    )}&key=${encodeURIComponent(apiKey.trim())}&language=ja`;
    const res = await fetch(url);
    const data = (await res.json()) as {
      status?: string;
      results?: { geometry?: { location?: { lat: number; lng: number } } }[];
    };
    const loc = data.results?.[0]?.geometry?.location;
    if (data.status === "OK" && loc) {
      return { lat: loc.lat, lng: loc.lng };
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchStores(profile: UserProfile): Promise<StoreRecord[]> {
  if (!db) return [];
  let docsList;
  try {
    // メンバーもチーム全体の顧客を閲覧可能
    docsList = await loadAllStoreDocs();
  } catch {
    const [ownSnap, intSnap] = await Promise.all([
      getDocs(query(collection(db, "stores"), where("ownerUid", "==", profile.uid))),
      getDocs(query(collection(db, "stores"), where("interviewerUid", "==", profile.uid))),
    ]);
    const map = new Map<string, (typeof ownSnap.docs)[number]>();
    ownSnap.docs.forEach((d) => map.set(d.id, d));
    intSnap.docs.forEach((d) => map.set(d.id, d));
    docsList = Array.from(map.values());
  }
  // 担当の名前は、記録に残っている名前ではなく今の名前で出す（記録は書き換えない）
  const names = await loadUserNames();
  return docsList
    .map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name ?? ""),
        address: String(data.address ?? ""),
        phone: String(data.phone ?? ""),
        status: normalizeStoreStatus(data.status),
        situation: String(data.situation ?? ""),
        lat: typeof data.lat === "number" ? data.lat : null,
        lng: typeof data.lng === "number" ? data.lng : null,
        placeId: typeof data.placeId === "string" ? data.placeId : undefined,
        genre: typeof data.genre === "string" ? data.genre : "",
        genreInferred: data.genreInferred === true,
        ownerUid: String(data.ownerUid ?? ""),
        ownerName: nameFor(names, data.ownerUid, String(data.ownerName ?? "")),
        appointmentDate: normalizeEventDate(data.appointmentDate),
        appointmentTime: normalizeEventTime(data.appointmentTime),
        interviewerUid:
          typeof data.interviewerUid === "string" ? data.interviewerUid : "",
        interviewerName:
          typeof data.interviewerName === "string" && data.interviewerName
            ? nameFor(names, data.interviewerUid, data.interviewerName)
            : "",
        contractDate:
          typeof data.contractDate === "string" ? normalizeEventDate(data.contractDate) : "",
        lastInterviewDate:
          typeof data.lastInterviewDate === "string" ? normalizeEventDate(data.lastInterviewDate) : "",
        lastInterviewOutcome:
          typeof data.lastInterviewOutcome === "string" ? data.lastInterviewOutcome : "",
        isFollowUp: data.isFollowUp === true || data.lastInterviewOutcome === "再対応",
        contractProducts: Array.isArray(data.contractProducts)
          ? normalizeProductNameList(data.contractProducts.map(String))
          : [],
        contractTerms: normalizeTerms(data.contractTerms),
        statusHistory: normalizeStatusHistory(data.statusHistory),
        memos: normalizeMemos(data.memos),
        isTest: data.isTest === true,
        handlingUid: typeof data.handlingUid === "string" ? data.handlingUid : undefined,
        handlingName:
          typeof data.handlingName === "string" ? nameFor(names, data.handlingUid, data.handlingName) : undefined,
        handlingStartedAt:
          typeof data.handlingStartedAt === "string" ? data.handlingStartedAt : undefined,
        createdAt: String(data.createdAt ?? ""),
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createStore(
  profile: UserProfile,
  input: {
    name: string;
    address: string;
    phone: string;
    situation: string;
    status: CustomerStatus;
    lat?: number | null;
    lng?: number | null;
    placeId?: string;
    genre?: string;
    appointmentDate?: string;
    appointmentTime?: string;
    interviewerUid?: string;
    interviewerName?: string;
    contractDate?: string;
    /** 登録時のメモ（任意）。あれば memos の1件目になる。situation には入れない。 */
    memo?: string;
    /** 取材タブの動作確認用のテスト顧客なら true */
    isTest?: boolean;
  },
  mapsApiKey: string
): Promise<StoreRecord> {
  ensureOnline();
  if (!db) throw new Error("データベースに接続できません。");
  let lat = input.lat ?? null;
  let lng = input.lng ?? null;
  if (lat === null || lng === null) {
    const coords = await geocodeAddress(input.address, mapsApiKey);
    lat = coords?.lat ?? null;
    lng = coords?.lng ?? null;
  }
  const createdAt = new Date().toISOString();
  const memoText = (input.memo ?? "").trim().slice(0, MEMO_MAX_LENGTH);
  const memos: StoreMemo[] = memoText
    ? [{ id: newMemoId(), text: memoText, authorUid: profile.uid, authorName: profile.name, createdAt }]
    : [];
  const payload = {
    name: input.name.trim(),
    address: input.address.trim(),
    phone: input.phone.trim(),
    situation: input.situation.trim(),
    status: input.status,
    lat,
    lng,
    placeId: input.placeId ?? "",
    genre: input.genre ?? "",
    ownerUid: profile.uid,
    ownerName: profile.name,
    appointmentDate:
      input.status === "アポ獲得" ? input.appointmentDate ?? "" : "",
    appointmentTime:
      input.status === "アポ獲得" ? input.appointmentTime ?? "" : "",
    interviewerUid:
      input.status === "アポ獲得" ? input.interviewerUid ?? profile.uid : "",
    interviewerName:
      input.status === "アポ獲得" ? input.interviewerName ?? profile.name : "",
    contractDate:
      input.status === "契約済み" ? input.contractDate ?? "" : "",
    memos,
    createdAt,
    ...(input.isTest ? { isTest: true as const } : {}),
  };
  const docRef = await addDoc(collection(db, "stores"), payload);
  invalidateStoresCache();
  return { id: docRef.id, ...payload };
}

/** 本番反映確認用の目印: gurupo-testcust */
export { TEST_CUSTOMER_MARKER, TEST_CUSTOMER_NAME } from "../lib/testStore";

export type CreateTestCustomerResult =
  | { created: true; store: StoreRecord }
  | { created: false; reason: "already_exists" };

/**
 * 管理者向け。取材タブの動作確認用のテスト顧客を1件作る。
 * 同名が既にあれば作らない。既存の createStore と同じ形で stores に書く。
 */
export async function createTestCustomerStore(
  profile: UserProfile
): Promise<CreateTestCustomerResult> {
  if (!db) throw new Error("データベースに接続できません。");
  if (profile.role !== "admin") {
    throw new Error("テスト顧客を作れるのは管理者だけです。");
  }
  const existing = await getDocs(
    query(collection(db, "stores"), where("name", "==", TEST_CUSTOMER_NAME))
  );
  if (!existing.empty) {
    return { created: false, reason: "already_exists" };
  }
  const store = await createStore(
    profile,
    {
      name: TEST_CUSTOMER_NAME,
      address: "大阪府大阪市北区梅田3丁目1-1",
      phone: "",
      situation: "テスト顧客として「キック」で登録（居酒屋）",
      status: "キック",
      lat: 34.702485,
      lng: 135.495951,
      placeId: TEST_CUSTOMER_MARKER,
      genre: "居酒屋",
      memo: "取材タブの動作確認用のテスト顧客です。実在しません。",
      isTest: true,
    },
    ""
  );
  return { created: true, store };
}

/** 中身を表さないジャンル（未設定として扱う） */
const UNSET_GENRES = new Set(["", "その他", "すべて", "飲食店", "レストラン"]);

/**
 * ジャンルが未設定の店に、推し量ったジャンルを入れる（genre と genreInferred だけを書く）。
 * 書く直前に読み直し、だれかがジャンルを入れていたら何もしない。書いたら true。
 */
export async function saveInferredStoreGenre(storeId: string, genre: string): Promise<boolean> {
  if (!db) return false;
  const value = genre.trim();
  if (!value || UNSET_GENRES.has(value)) return false;
  const ref = doc(db, "stores", storeId);
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) return false;
    const current = typeof snap.data().genre === "string" ? String(snap.data().genre).trim() : "";
    if (!UNSET_GENRES.has(current)) return false;
    tx.update(ref, { genre: value, genreInferred: true });
    return true;
  }).finally(invalidateStoresCache);
}

export async function updateStoreStatus(
  storeId: string,
  patch: {
    status: CustomerStatus;
    appointmentDate?: string;
    appointmentTime?: string;
    interviewerUid?: string;
    interviewerName?: string;
    contractDate?: string;
    contractProducts?: string[];
  },
  /** 変更履歴に残す（変える前・変えた人・理由）。変わった所があるときだけ、同じ書き込みで1件足す */
  history?: { before: Partial<StatusSnapshot>; by: { uid: string; name: string }; reason?: string }
): Promise<StatusHistoryEntry | null> {
  ensureOnline();
  if (!db) throw new Error("データベースに接続できません。");
  const appt = patch.status === "アポ獲得";
  const entry = history
    ? buildStatusHistoryEntry({
        before: history.before,
        after: {
          status: patch.status,
          appointmentDate: appt ? patch.appointmentDate ?? "" : "",
          appointmentTime: appt ? patch.appointmentTime ?? "" : "",
          interviewerName: appt ? patch.interviewerName ?? "" : "",
        },
        by: history.by,
        reason: history.reason,
        at: new Date().toISOString(),
      })
    : null;
  await updateDoc(doc(db, "stores", storeId), {
    ...(entry ? { statusHistory: arrayUnion(entry) } : {}),
    status: patch.status,
    appointmentDate:
      patch.status === "アポ獲得" ? patch.appointmentDate ?? "" : "",
    appointmentTime:
      patch.status === "アポ獲得" ? patch.appointmentTime ?? "" : "",
    interviewerUid:
      patch.status === "アポ獲得" ? patch.interviewerUid ?? "" : "",
    interviewerName:
      patch.status === "アポ獲得" ? patch.interviewerName ?? "" : "",
    contractDate:
      patch.status === "契約済み" ? patch.contractDate ?? "" : "",
    ...(patch.contractProducts !== undefined ? { contractProducts: patch.contractProducts } : {}),
  });
  invalidateStoresCache();
  return entry;
}

/**
 * 更新・縛りの終わりを保存する（お店の contractTerms だけを書く）。
 * 書けるのは今のルールでお店を更新できる人（リーダー・登録した人・取材担当）。
 */
export async function saveStoreContractTerms(storeId: string, terms: ContractTerm[]): Promise<void> {
  ensureOnline();
  if (!db) throw new Error("データベースに接続できません。");
  await updateDoc(doc(db, "stores", storeId), {
    contractTerms: terms.map((t) => ({
      id: t.id,
      kind: t.kind,
      product: t.product,
      company: t.company ?? "",
      endMonth: t.endMonth,
      note: t.note ?? "",
      byUid: t.byUid,
      byName: t.byName,
      createdAt: t.createdAt,
    })),
  });
  invalidateStoresCache();
}

export type ClaimStoreHandlingResult =
  | { ok: true; handlingStartedAt: string }
  | { ok: false; reason: "status" }
  | { ok: false; reason: "locked"; handlingName: string; handlingStartedAt: string };

/**
 * コピーした人を「対応中」として記録する（登録済み顧客のみ）。
 * status / ownerUid は変更しない。他人が有効な対応中の場合は書き込まない。
 */
export async function claimStoreHandling(
  profile: Pick<UserProfile, "uid" | "name">,
  storeId: string
): Promise<ClaimStoreHandlingResult> {
  const firestore = db;
  if (!firestore) throw new Error("データベースに接続できません。");
  const ref = doc(firestore, "stores", storeId);
  return runTransaction(firestore, async (tx): Promise<ClaimStoreHandlingResult> => {
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error("店舗が見つかりません。");
    const data = snap.data();
    const status = normalizeStoreStatus(data.status);
    if (!canCopyForStatus(status)) return { ok: false, reason: "status" };
    const handlingUid = typeof data.handlingUid === "string" ? data.handlingUid : undefined;
    const handlingName = typeof data.handlingName === "string" ? data.handlingName : undefined;
    const handlingStartedAt =
      typeof data.handlingStartedAt === "string" ? data.handlingStartedAt : undefined;
    if (isHandlingActive({ handlingUid, handlingStartedAt }) && handlingUid !== profile.uid) {
      return {
        ok: false,
        reason: "locked",
        handlingName: handlingName || "他のメンバー",
        handlingStartedAt: handlingStartedAt ?? "",
      };
    }
    const startedAt = new Date().toISOString();
    tx.update(ref, {
      handlingUid: profile.uid,
      handlingName: profile.name,
      handlingStartedAt: startedAt,
    });
    return { ok: true, handlingStartedAt: startedAt };
  }).finally(invalidateStoresCache);
}

/** メモを1件追記する。arrayUnion なので、取材完了やステータス変更と重なっても他の項目やメモを消さない。 */
export async function appendStoreMemo(
  profile: UserProfile,
  storeId: string,
  rawText: string,
  currentCount: number
): Promise<StoreMemo> {
  ensureOnline();
  if (!db) throw new Error("データベースに接続できません。");
  const text = rawText.trim();
  if (!text) throw new Error("メモが空です。");
  if (text.length > MEMO_MAX_LENGTH) throw new Error(`メモは${MEMO_MAX_LENGTH}文字までです。`);
  if (currentCount >= MEMO_MAX_COUNT) throw new Error(`この店舗のメモは${MEMO_MAX_COUNT}件までです。`);
  const memo: StoreMemo = {
    id: newMemoId(),
    text,
    authorUid: profile.uid,
    authorName: profile.name,
    createdAt: new Date().toISOString(),
  };
  await updateDoc(doc(db, "stores", storeId), { memos: arrayUnion(memo) });
  invalidateStoresCache();
  return memo;
}

/** メモを1件消す。保存されている通りの内容を渡す（arrayRemove は内容の完全一致で消す）。 */
export async function deleteStoreMemo(storeId: string, memo: StoreMemo): Promise<void> {
  ensureOnline();
  if (!db) throw new Error("データベースに接続できません。");
  await updateDoc(doc(db, "stores", storeId), { memos: arrayRemove(memo) });
  invalidateStoresCache();
}

export async function deleteStore(storeId: string): Promise<void> {
  ensureOnline();
  if (!db) throw new Error("データベースに接続できません。");
  await deleteDoc(doc(db, "stores", storeId));
  invalidateStoresCache();
}

export function parseJapaneseAddress(address: string): {
  prefecture: string;
  city: string;
} {
  const clean = address.replace(/^〒?\d{3}-?\d{4}\s*/, "").trim();
  const prefMatch = clean.match(/^(東京都|北海道|(?:京都|大阪)府|.{2,3}県)/);
  const prefecture = prefMatch ? prefMatch[1] : "";
  const rest = prefecture ? clean.slice(prefecture.length).trim() : clean;
  const cityMatch = rest.match(
    /^([^\s\d丁目番地号]+?(?:市[^\s\d丁目番地号]+?区|郡[^\s\d丁目番地号]+?[町村]|[市区町村]))/
  );
  const city = cityMatch ? cityMatch[1] : "";
  return { prefecture, city };
}
