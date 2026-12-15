import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "ひかり電話は月額550円（税込）から。今の番号はたいてい移せるが工事費がかかる。停電中は110番・119番も使えない。",
  groups: [
    {
      title: "使える条件・対象",
      rows: [
        { label: "使える回線", value: "フレッツ光、または光コラボ事業者がNTT東日本から提供を受けた光回線（コラボ光）と合わせて使う", sourceIds: ["east"] },
        { label: "光回線をやめたとき", value: "フレッツ光・コラボ光が廃止されると、ひかり電話も同時に廃止（NTT西日本）", sourceIds: ["west"] },
        { label: "使えない電話機", value: "G4FAXなど一部の電話機は使えない", sourceIds: ["east"] },
        { label: "かけられない番号", value: "0039などの事業者を指定した発信など、一部かけられない番号がある", sourceIds: ["west", "east"] },
      ],
    },
    {
      title: "料金・手数料（NTT東日本は税込と明記）",
      rows: [
        { label: "基本プランの月額", value: "550円（フレッツ光の月額に上乗せ）", sourceIds: ["east", "west"] },
        { label: "ひかり電話A（エース）", value: "月1,650円。528円分（最大3時間相当）の通話料と、ナンバー・ディスプレイなど6つのオプションを含む（NTT東日本）", sourceIds: ["east"] },
        { label: "固定電話あての通話料", value: "全国一律3分8.8円", sourceIds: ["east", "west"] },
        { label: "携帯電話あての通話料", value: "NTT東日本は60秒17.6円、NTT西日本は1分17.6円（2027年3月31日まで）", sourceIds: ["east", "west"] },
        { label: "2027年4月からの改定", value: "NTT東日本・西日本とも2027年4月1日利用分から通話料などを改定。NTT西日本は固定あて3分9.9円・携帯あて1分19.8円、ホームゲートウェイ利用料が月275円になる", sourceIds: ["west", "kaitei"] },
        { label: "そのほかの負担", value: "1番号ごとに電話ユニバーサルサービス料と電話リレーサービス料、1回線ごとにブロードバンドユニバーサルサービス料がかかる", sourceIds: ["east", "west"] },
        { label: "機器の利用料（NTT東日本）", value: "Wi-Fiを使うときのひかり電話対応機器は月330円。一部のマンションタイプでは別に月495円", sourceIds: ["east"] },
      ],
    },
    {
      title: "番号・工事",
      rows: [
        { label: "番号ポータビリティ", value: "今の固定電話（加入電話・INSネット64・他社の固定電話）の番号を、ひかり電話でも同じ番号で使える。一部使えない番号もある", sourceIds: ["east"] },
        { label: "同番移行工事費", value: "1番号ごとに2,200円（NTT東日本）", sourceIds: ["east"] },
        { label: "工事費の例（NTT東日本）", value: "ひかり電話交換機等工事費3,300円（同番移行2,200円＋基本機能1,100円）、加入電話の利用休止工事費1,100円", sourceIds: ["east"] },
        { label: "ひかり電話で新しく取った番号", value: "NTTの加入電話・INSネットにはそのまま移せない。他社の固定電話には移せる", sourceIds: ["east"] },
        { label: "引っ越し", value: "同じ番号で移れるエリアの中なら、移転先でも同じ番号を使える", sourceIds: ["east"] },
        { label: "加入電話の休止", value: "休止から5年、さらに5年（計10年）申し出がなければ廃止扱い", sourceIds: ["east"] },
      ],
    },
    {
      title: "しくみ・仕様",
      rows: [
        { label: "緊急通報", value: "110番・119番・171番などにつながる", sourceIds: ["east"] },
        { label: "停電のとき", value: "緊急通報を含めて通話できない。UPS（無停電電源装置）などを用意すると一定時間通話できる場合がある", sourceIds: ["east", "west"] },
        { label: "非常通報装置", value: "緊急通報装置をつなぐ回線としては使えない場合がある", sourceIds: ["east"] },
        { label: "機器の設置", value: "開通日までに届くひかり電話対応機器を自分でつなぐ。つなぐだけで自動で設定される", sourceIds: ["east"] },
      ],
    },
  ],
  toConfirm: [
    "お店の番号を最初にどこで取ったか（ひかり電話で新しく取った番号は移せる先が限られる。お店ごとに違う）。",
    "FAX・レジ・警備（非常通報）など電話回線を使う機械がつながるか（機種ごとに違う）。",
    "NTT東日本の2027年4月からの改定後の金額（改定ページに金額の本文記載なし）。",
    "NTT西日本の金額が税込か（ページ本文に税込の明記なし）。",
    "光コラボの会社のひかり電話の料金（会社ごとに違う）。",
  ],
  sources: [
    { id: "east", label: "ひかり電話（NTT東日本 フレッツ公式）", url: "https://flets.com/hikaridenwa/", checkedDate: "2026-12-15" },
    { id: "west", label: "ひかり電話（NTT西日本 フレッツ公式）", url: "https://flets-w.com/hikaridenwa/", checkedDate: "2026-12-15" },
    { id: "kaitei", label: "一部サービスの料金および工事費等の改定（NTT東日本）", url: "https://flets.com/2027kaitei/", checkedDate: "2026-12-15" },
  ],
};
