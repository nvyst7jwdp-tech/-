// データの書き出し（CSV）。Excel で文字化けしないよう UTF-8 の BOM を付け、改行は CRLF。
// 式として動かないよう、= + - @ で始まるマスは先頭に ' を付ける。メモ・電話番号は書き出さない。

import { isTestStore, isTestStoreRecord, testStoreIdsOf } from "./testStore.ts";

export const CSV_BOM = "﻿";

/** 1マス。式の頭を消し、カンマ・改行・" を含むときは " で囲む（" は "" にする） */
export function csvCell(value: unknown): string {
  let s = value === undefined || value === null ? "" : String(value);
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  if (/[",\r\n]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function toCsv(headers: string[], rows: unknown[][]): string {
  const lines = [headers, ...rows].map((r) => r.map(csvCell).join(","));
  return CSV_BOM + lines.join("\r\n") + "\r\n";
}

export interface StoreLike {
  id: string;
  name: string;
  address: string;
  genre?: string;
  status: string;
  ownerName: string;
  interviewerName?: string;
  contractProducts?: string[];
  /** 動作確認用のテスト店（書き出さない） */
  isTest?: boolean;
  placeId?: string;
}

export interface VisitLike {
  storeId: string;
  storeName: string;
  ownerName: string;
  date: string;
  result: string;
  reason?: string;
  nextDate?: string;
  createdAt: string;
}

const newer = (a: VisitLike, b: VisitLike) => a.date > b.date || (a.date === b.date && a.createdAt > b.createdAt);

/** お店ごとに、一番新しい訪問の結果の次の連絡の日（ホームの「次の連絡」と同じ考え方） */
export function nextContactByStore(logs: VisitLike[]): Map<string, string> {
  const latest = new Map<string, VisitLike>();
  for (const l of logs) {
    if (!l.storeId) continue;
    const cur = latest.get(l.storeId);
    if (!cur || newer(l, cur)) latest.set(l.storeId, l);
  }
  const out = new Map<string, string>();
  latest.forEach((l, id) => {
    if (l.nextDate) out.set(id, l.nextDate);
  });
  return out;
}

export const CUSTOMER_HEADERS = ["店名", "住所", "ジャンル", "ステータス", "担当", "契約商材", "次の連絡の日"];
export const VISIT_HEADERS = ["日付", "店名", "担当", "結果", "理由", "次の連絡の日"];

export function customerCsv(stores: StoreLike[], logs: VisitLike[], productName: (id: string) => string): string {
  const next = nextContactByStore(logs);
  // 動作確認用のテスト店は書き出さない
  const rows = stores
    .filter((s) => !isTestStore(s))
    .sort((a, b) => a.name.localeCompare(b.name, "ja"))
    .map((s) => [
      s.name,
      s.address,
      s.genre ?? "",
      s.status,
      s.interviewerName || s.ownerName,
      (s.contractProducts ?? []).map(productName).join("・"),
      next.get(s.id) ?? "",
    ]);
  return toCsv(CUSTOMER_HEADERS, rows);
}

export function visitCsv(logs: VisitLike[], stores: StoreLike[] = []): string {
  // 動作確認用のテスト店の訪問の結果は書き出さない（店の id か店名で見分ける）
  const testIds = testStoreIdsOf(stores);
  const rows = logs
    .filter((l) => !isTestStoreRecord(l, testIds))
    .sort((a, b) => (newer(a, b) ? -1 : newer(b, a) ? 1 : 0))
    .map((l) => [l.date, l.storeName, l.ownerName, l.result, l.reason ?? "", l.nextDate ?? ""]);
  return toCsv(VISIT_HEADERS, rows);
}

/**
 * ファイル名（例：gurupo_customers_2026-12-16.csv）。
 * 日本語の名前は端末やブラウザによって捨てられ「download」になることがあるため、英数字にする
 */
export function csvFileName(kind: "顧客" | "訪問の結果", today: string): string {
  return `gurupo_${kind === "顧客" ? "customers" : "visits"}_${today}.csv`;
}
