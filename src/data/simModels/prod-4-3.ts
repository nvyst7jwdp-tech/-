import type { SimInitial, SimLine, SimModel } from "../simTypes";

// TCOM光・TNC光 新規（1G）。金額は @T COM（TOKAIコミュニケーションズ）の公式の料金表（2026/08/01時点の PDF）と公式ページで 2026-12-15 に確かめたもの。
const D = "2026-12-15";

const SETS: SimLine[] = [
  { kind: "discount", label: "auスマートバリュー", yen: 1100, optional: true, condition: "対象の au スマホのプランとセット（1回線あたり。プランにより額が違う）。ネット＋電話（@T COMヒカリ電話など）のセットが条件で、割引は au の携帯の請求から引かれる", sourceIds: ["promo"] },
  { kind: "discount", label: "UQ mobile 自宅セット割", yen: 1100, optional: true, condition: "UQ mobile のトクトクプラン2などとセット（1回線あたり。くりこしプランは638円・858円）。@T COMヒカリのネット＋電話のセットと申し込みが条件。UQ の対象の一覧に TNCヒカリの名前はない。割引は UQ mobile の請求から引かれる", sourceIds: ["uq"] },
  { kind: "discount", label: "LIBMO×光セット割", yen: 220, optional: true, condition: "格安SIM の LIBMO とセット（1回線あたり、5回線まで）。割引は LIBMO の請求から引かれる", sourceIds: ["promo"] },
];

const INITIAL: SimInitial[] = [
  { label: "契約事務手数料", yen: 3300, sourceIds: ["ryokin", "promo"] },
  { label: "新規工事費（派遣工事あり・屋内配線を新設する場合）", yen: 22000, note: "一括払い。23回払いは初回1,188円＋946円×22回。屋内配線を新設しないときは11,660円、光回線を再利用するときは18,260円、派遣工事なしは3,300円", sourceIds: ["ryokin", "promo"] },
];

export const MODEL: SimModel = {
  productId: "prod-4-3",
  currentLabel: "今の月のネット代（回線＋プロバイダ）",
  currentDefault: 6000,
  currentHelp: "今の請求書の、回線とプロバイダの月の合計（税込）。電話・テレビ・オプション・機器のレンタル・携帯の割引は入れない",
  planLabel: "住まいの形と契約",
  plans: [
    {
      id: "family-2y",
      name: "ファミリー（戸建て）2年バリューパック",
      note: "24か月ごとの自動更新",
      lines: [{ kind: "fixed", label: "月額料金（回線＋プロバイダ）", yen: 5610, sourceIds: ["ryokin", "tnc"] }, ...SETS],
      initial: INITIAL,
    },
    {
      id: "mansion-2y",
      name: "マンション 2年バリューパック",
      note: "24か月ごとの自動更新",
      lines: [{ kind: "fixed", label: "月額料金（回線＋プロバイダ）", yen: 4180, sourceIds: ["ryokin", "tnc"] }, ...SETS],
      initial: INITIAL,
    },
    {
      id: "family-std",
      name: "ファミリー（戸建て）通常プラン",
      note: "2年バリューパックに入らないときの月額",
      lines: [{ kind: "fixed", label: "月額料金（回線＋プロバイダ）", yen: 7040, sourceIds: ["ryokin", "tnc"] }, ...SETS],
      initial: INITIAL,
    },
    {
      id: "mansion-std",
      name: "マンション 通常プラン",
      note: "2年バリューパックに入らないときの月額",
      lines: [{ kind: "fixed", label: "月額料金（回線＋プロバイダ）", yen: 5500, sourceIds: ["ryokin", "tnc"] }, ...SETS],
      initial: INITIAL,
    },
  ],
  inputs: [],
  assumptions: ["新しく光回線を引く新規の試算。工事費は公式の代表例（屋内配線を新設する場合）。", "基本工事費の割引：新規の基本工事費（最大22,000円）と同じ額を、月額から23回に分けて引く。途中で解約すると工事費の残りを一括で払う。終わる日は公式に書かれていない（2026-12-15確認）。すでに @T COM のプロバイダを使っている人の新規は対象外（公式）。", "2年バリューパックは24か月ごとの自動更新で、更新の期間（24〜26か月目）以外の解約は契約解除料 ファミリー3,300円・マンション2,200円（公式）。", "TNCヒカリ（静岡県内）の月額は @T COMヒカリと同じ額（TNC 公式。この箱からは開けなかったため研修資料の確認日 2026-12-03 の額）。", "TNCヒカリの新規向けの割引の額は公式の重要事項説明書で確かめられていないので入れていない。"],
  excluded: ["@T COMヒカリ電話（550円/月）・テレビ・リモートサポートなどのオプションは入れていない（今の料金からも外して比べる）。", "TLCポイントなどの申し込み特典は、受け取り方や条件で額が変わるので入れていない。", "土日休日・夜間の工事の追加料金は入れていない。"],
  sources: [
    { id: "ryokin", label: "@T COM 料金表（N）2026/08/01時点（公式 PDF）", url: "https://www.t-com.ne.jp/entry/pdf/ryokin.pdf", checkedDate: D },
    { id: "promo", label: "@T COM（アットティーコム）ヒカリ 料金・工事費・セット割（公式）", url: "https://www.t-com.ne.jp/promo/tcomhikari/", checkedDate: D },
    { id: "uq", label: "UQ mobile 自宅セット割（UQ 公式）", url: "https://www.uqwimax.jp/mobile/newplan/setwari/jitaku/", checkedDate: D },
    { id: "tnc", label: "TNCヒカリ 料金（TOKAIコミュニケーションズ 公式。この箱からは開けないため研修資料の確認日）", url: "https://www.tnc.ne.jp/tnchikari/price.html", checkedDate: "2026-12-03" },
  ],
};
