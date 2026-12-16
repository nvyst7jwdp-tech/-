// データの書き出し（CSV）の確かめ：カンマ・改行・引用符・式の頭・BOM・並び
import { CSV_BOM, csvCell, csvFileName, customerCsv, nextContactByStore, toCsv, visitCsv } from "../src/lib/csvExport.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};

check(csvCell("焼肉たろう") === "焼肉たろう", "ふつうの文字はそのまま");
check(csvCell("東京都, 新宿区") === '"東京都, 新宿区"', "カンマは囲む");
check(csvCell("1行目\n2行目") === '"1行目\n2行目"', "改行は囲む");
check(csvCell("a\r\nb") === '"a\r\nb"', "CRLFも囲む");
check(csvCell('店名"本店"') === '"店名""本店"""', "引用符は二重にして囲む");
check(csvCell("=SUM(A1)") === "'=SUM(A1)", "= で始まると ' を付ける");
check(csvCell("+81") === "'+81" && csvCell("-1") === "'-1" && csvCell("@x") === "'@x", "+ - @ も ' を付ける");
check(csvCell('=HYPERLINK("x","y")') === `"'=HYPERLINK(""x"",""y"")"`, "式の頭と引用符の両方");
check(csvCell("a=b") === "a=b", "途中の = はそのまま");
check(csvCell(undefined) === "" && csvCell(null) === "" && csvCell(3) === "3", "空と数");

const csv = toCsv(["a", "b"], [["1", "2,3"]]);
check(csv.startsWith(CSV_BOM) && csv === `${CSV_BOM}a,b\r\n1,"2,3"\r\n`, "BOM と CRLF");

const logs = [
  { storeId: "s1", storeName: "A", ownerName: "山田", date: "2026-12-01", result: "不在", nextDate: "2026-12-03", createdAt: "1" },
  { storeId: "s1", storeName: "A", ownerName: "山田", date: "2026-12-10", result: "断られた", reason: "費用が気になる", createdAt: "2" },
  { storeId: "s2", storeName: "B", ownerName: "佐藤", date: "2026-12-05", result: "また来て", nextDate: "2026-12-12", createdAt: "3" },
];
const next = nextContactByStore(logs);
check(!next.has("s1") && next.get("s2") === "2026-12-12", "次の連絡の日は一番新しい結果から");

const c = customerCsv(
  [
    { id: "s2", name: "B", address: "大阪", status: "対応中", ownerName: "佐藤", contractProducts: [] },
    { id: "s1", name: "A", address: "東京, 渋谷", genre: "焼肉", status: "契約済み", ownerName: "山田", interviewerName: "鈴木", contractProducts: ["p1", "p2"] },
  ],
  logs,
  (id) => ({ p1: "出前館", p2: "Airペイ" })[id] ?? id,
);
const lines = c.slice(1).split("\r\n");
check(lines[0] === "店名,住所,ジャンル,ステータス,担当,契約商材,次の連絡の日", "顧客の見出し");
check(lines[1] === 'A,"東京, 渋谷",焼肉,契約済み,鈴木,出前館・Airペイ,', "顧客の行（担当は取材担当を先に）");
check(lines[2] === "B,大阪,,対応中,佐藤,,2026-12-12", "顧客の行（次の連絡の日）");
check(!/メモ|電話/.test(c), "メモ・電話は出さない");

const v = visitCsv(logs).slice(1).split("\r\n");
check(v[0] === "日付,店名,担当,結果,理由,次の連絡の日", "訪問の見出し");
check(v[1] === "2026-12-10,A,山田,断られた,費用が気になる," && v[3] === "2026-12-01,A,山田,不在,,2026-12-03", "新しい順");

check(csvFileName("顧客", "2026-12-16") === "gurupo_customers_2026-12-16.csv" && csvFileName("訪問の結果", "2026-12-16") === "gurupo_visits_2026-12-16.csv", "ファイル名は英数字");

console.log(`データの書き出し: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);
