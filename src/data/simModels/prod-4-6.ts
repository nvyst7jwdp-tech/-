import type { SimInitial, SimLine, SimModel } from "../simTypes";

// BBIQ（T）取次。金額は BBIQ（QTnet）の公式の料金ページ・キャンペーンページなどで 2026-12-15 に確かめたもの。
const D = "2026-12-15";

const MOBILE: SimLine[] = [
  { kind: "discount", label: "auスマートバリュー", yen: 1100, optional: true, condition: "対象の au スマホのプランとセット（1回線あたり。プランにより額が違う）。BBIQ のネット＋電話（BBIQ光電話）のセットが条件で、割引は au の携帯の請求から引かれる", sourceIds: ["smartvalue"] },
  { kind: "discount", label: "UQ mobile 自宅セット割", yen: 1100, optional: true, condition: "UQ mobile のトクトクプラン2などとセット（1回線あたり。くりこしプランは638円・858円）。BBIQ のネット＋電話のセットと申し込みが条件で、割引は UQ mobile の請求から引かれる", sourceIds: ["uq"] },
  { kind: "discount", label: "BBIQ×QTモバイル セット割", yen: 220, optional: true, condition: "QTモバイルの「データ＋通話」コースとセット（2GB は110円）。割引は QTモバイルの請求から引かれる", sourceIds: ["qt"] },
];

const HOME_DISCOUNTS: SimLine[] = [
  { kind: "discount", label: "BBIQつづけて割", yen: 550, optional: true, condition: "36か月ごとの自動更新の契約に入る（ホームタイプ）。更新の期間以外にやめると途中解約料がかかる", sourceIds: ["price", "tsuzukete"] },
  { kind: "discount", label: "九電グループまとめてあんしん割", yen: 330, optional: true, condition: "九州電力の電気の契約と同じ姓・同じ住所で申し込む（ホームタイプは最大330円）。一部のタイプ・電気のプランは対象外", sourceIds: ["price"] },
  ...MOBILE,
];

const MANSION_DISCOUNTS: SimLine[] = [
  { kind: "discount", label: "九電グループまとめてあんしん割", yen: 110, optional: true, condition: "九州電力の電気の契約と同じ姓・同じ住所で申し込む（マンションタイプは110円）。一部のタイプ・電気のプランは対象外", sourceIds: ["price"] },
  ...MOBILE,
];

const INITIAL: SimInitial[] = [
  { label: "契約事務手数料", yen: 880, sourceIds: ["price"] },
  { label: "標準工事費", yen: 43560, note: "分割払い（1,815円×24回。つづけて割に入ると1,210円×36回）。マンションの棟内LAN方式は請求なし", sourceIds: ["price"] },
];

export const MODEL: SimModel = {
  productId: "prod-4-6",
  currentLabel: "今の月のネット代（回線＋プロバイダ）",
  currentDefault: 6500,
  currentHelp: "今の請求書の、回線とプロバイダの月の合計（税込）。電話・テレビ・オプション・機器のレンタル・携帯の割引は入れない",
  planLabel: "住まいの形と速さ",
  plans: [
    { id: "home-1g", name: "ホーム（戸建て）1ギガ", note: "九州7県。13か月目以降の通常料金（プロバイダ料込み）", lines: [{ kind: "fixed", label: "月額料金（プロバイダ料込み）", yen: 6380, sourceIds: ["start"] }, ...HOME_DISCOUNTS], initial: INITIAL },
    { id: "home-6g", name: "ホーム（戸建て）6ギガ", note: "福岡・長崎・宮崎・熊本県御船町の一部。13か月目以降の通常料金", lines: [{ kind: "fixed", label: "月額料金（プロバイダ料込み）", yen: 7150, sourceIds: ["start"] }, ...HOME_DISCOUNTS], initial: INITIAL },
    { id: "home-10g", name: "ホーム（戸建て）10ギガ", note: "福岡・長崎・宮崎・熊本県御船町の一部。13か月目以降の通常料金", lines: [{ kind: "fixed", label: "月額料金（プロバイダ料込み）", yen: 7370, sourceIds: ["start"] }, ...HOME_DISCOUNTS], initial: INITIAL },
    { id: "mansion-1g-low", name: "マンション 1ギガ（加入戸数が多く月額が下がる建物）", note: "同じ建物の加入戸数で月額が変わる。公式の幅の下の額（13か月目以降）", lines: [{ kind: "fixed", label: "月額料金（プロバイダ料込み）", yen: 4510, sourceIds: ["start"] }, ...MANSION_DISCOUNTS], initial: INITIAL },
    { id: "mansion-1g-high", name: "マンション 1ギガ（加入戸数が少ない建物）", note: "同じ建物の加入戸数で月額が変わる。公式の幅の上の額（13か月目以降）", lines: [{ kind: "fixed", label: "月額料金（プロバイダ料込み）", yen: 6380, sourceIds: ["start"] }, ...MANSION_DISCOUNTS], initial: INITIAL },
  ],
  inputs: [],
  assumptions: ["月額は13か月目以降の通常料金（プロバイダ料込み）。1年目だけの割引（開通月0円、ギガスタート割 ホーム1,430円・マンション1,100円×11か月）は入れていない。", "Web・電話申込限定の月額料金割引キャンペーン（1,100円/月）は2027年1月28日までの申し込みが対象（公式）。1年目だけの割引なので入れていない。", "標準工事費相当割：標準工事費の分割の額と同じ額を月額から引く。終わる日は公式に書かれていない（2026-12-15確認）。過去6か月以内に BBIQ を使っていた世帯などは対象外。", "マンションの月額は同じ建物の加入戸数で変わる（1ギガは4,510〜6,380円）。建物の額は公式で確かめる。", "取次での申し込み。Web・電話申込限定の割引と標準工事費相当割は、BBIQ 公式サイト・QTnet の窓口からの手続きが対象と公式に書かれているので、取次で使えるかは公式で確かめる。"],
  excluded: ["BBIQ光電話・テレビ・オプションは入れていない（今の料金からも外して比べる）。", "マンションの6ギガ・10ギガ（加入戸数で5,280〜7,150円・5,500〜7,370円）は、建物ごとに額が違うのでプランに入れていない。", "法人向けのプラスタイプ・オフィスタイプは別の料金なので入れていない。", "土日祝の工事の追加料金（3,300円）や標準ではない追加の工事費は入れていない。"],
  sources: [
    { id: "price", label: "BBIQ 料金・初期費用・割引（公式）", url: "https://www.bbiq.jp/hikari/internet/price/", checkedDate: D },
    { id: "start", label: "BBIQ キャンペーン・通常料金（公式）", url: "https://www.bbiq.jp/hikari/recommend/start/", checkedDate: D },
    { id: "tsuzukete", label: "BBIQつづけて割（公式）", url: "https://www.bbiq.jp/hikari/recommend/tsuzuketewari/", checkedDate: D },
    { id: "smartvalue", label: "auスマートバリュー（au 公式。対象の回線に BBIQ）", url: "https://www.au.com/mobile/charge/charge-discount/smartvalue/", checkedDate: D },
    { id: "uq", label: "UQ mobile 自宅セット割（UQ 公式。対象の回線に BBIQ）", url: "https://www.uqwimax.jp/mobile/newplan/setwari/jitaku/", checkedDate: D },
    { id: "qt", label: "QTモバイル 料金・BBIQセット割（公式）", url: "https://mobile.bbiq.jp/promo00/", checkedDate: D },
  ],
};
