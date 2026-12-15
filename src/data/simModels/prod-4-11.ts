import type { SimInitial, SimLine, SimModel } from "../simTypes";

// eo光（トスアップ）。金額は eo光（オプテージ）の公式ページ（戸建て向け eo光ネット）で 2026-12-15 に確かめたもの。
const D = "2026-12-15";

const SETS: SimLine[] = [
  { kind: "discount", label: "auスマートバリュー", yen: 1100, optional: true, condition: "対象の au スマホのプランとセット（1回線あたり。プランにより額が違う）。eo光ネット＋eo光電話の契約が条件で、割引は au の携帯の請求から引かれる", sourceIds: ["au"] },
  { kind: "discount", label: "UQ mobile 自宅セット割", yen: 1100, optional: true, condition: "UQ mobile のトクトクプラン2などとセット（1回線あたり。くりこしプランは638円・858円）。eo光のネット＋電話のセットと申し込みが条件で、割引は UQ mobile の請求から引かれる", sourceIds: ["uq"] },
  { kind: "discount", label: "eo × mineoセット割", yen: 330, optional: true, condition: "mineo とセット（eo のネット1回線に mineo 1回線まで。マイそく スーパーライトは対象外）。申請が必要で、eo のネットの月額から引かれる", sourceIds: ["mineo"] },
];

const INITIAL: SimInitial[] = [
  { label: "契約事務手数料", yen: 3300, sourceIds: ["net"] },
  { label: "標準工事費", yen: 29700, note: "24回の分割払い（2か月目1,249円、3〜25か月目1,237円）", sourceIds: ["net"] },
];

export const MODEL: SimModel = {
  productId: "prod-4-11",
  currentLabel: "今の月のネット代（回線＋プロバイダ）",
  currentDefault: 6000,
  currentHelp: "今の請求書の、回線とプロバイダの月の合計（税込）。電話・テレビ・オプション・機器のレンタル・携帯の割引は入れない",
  planLabel: "速さ（戸建て向け・即割あり）",
  plans: [
    { id: "net-1g", name: "eo光ネット 1ギガコース（即割あり）", note: "戸建て向け（ホームタイプ・メゾンタイプ）。即割は2年間の利用が条件", lines: [{ kind: "fixed", label: "月額料金（プロバイダ込み）", yen: 5500, sourceIds: ["soku"] }, ...SETS], initial: INITIAL },
    { id: "net-5g", name: "eo光ネット 5ギガコース（即割あり）", note: "戸建て向け（ホームタイプ・メゾンタイプ）。即割は2年間の利用が条件", lines: [{ kind: "fixed", label: "月額料金（プロバイダ込み）", yen: 5960, sourceIds: ["soku"] }, ...SETS], initial: INITIAL },
    { id: "net-10g", name: "eo光ネット 10ギガコース（即割あり）", note: "戸建て向け（ホームタイプ・メゾンタイプ）。即割は2年間の利用が条件", lines: [{ kind: "fixed", label: "月額料金（プロバイダ込み）", yen: 6530, sourceIds: ["soku"] }, ...SETS], initial: INITIAL },
  ],
  inputs: [],
  assumptions: ["月額は戸建て向け eo光ネットの「即割」（2年間の利用が条件）ありの額。即割なし（最低利用期間1年）は1ギガで1年目5,610円・2年目5,555円・3年目から5,500円（公式）。", "工事費割引：標準工事費の分割と同じ額を毎月引く（平日の工事だけ）。分割の途中で解約すると残りを一括で払う。終わる日は公式に書かれていない（2026-12-15確認）。", "最低利用期間の中で解約すると所定の解約精算金がかかる（額は公式で確かめる）。", "トスアップ（取次）での申し込み。キャンペーンは取次でも対象と社内で確かめている（研修資料・2026-12-03）。申し込みの前に公式で最新を確かめる。"],
  excluded: ["eo光電話・テレビ・オプションは入れていない（今の料金からも外して比べる）。", "ブロードバンドユニバーサルサービス料（1回線ごとに別にかかる）は額が変わることがあるので入れていない。", "10ギガのキャンペーン（はじめ割・つづく割）・他社違約金補填・長割（3年目から申し込みで割引）は、期間や条件で額が変わるので入れていない。", "eo光シンプルプランは、公式ページの料金の表がどの条件の額か読み取れなかったので入れていない。マンションタイプは料金・特典が違うので入れていない。", "土日祝日の工事の追加料金（3,300円）や、設備に合わせた追加の工事費は入れていない。"],
  sources: [
    { id: "soku", label: "即割について（eo光ネット 戸建て 月額料金表・公式）", url: "https://eonet.jp/share/modal/sokuwari.html", checkedDate: D },
    { id: "net", label: "eo光ネット（戸建て向け）料金・初期費用（公式）", url: "https://eonet.jp/home/service/net/", checkedDate: D },
    { id: "au", label: "eo光 × au「auスマートバリュー」（公式）", url: "https://eonet.jp/service/set/eoxau/", checkedDate: D },
    { id: "uq", label: "UQ mobile 自宅セット割（UQ 公式。対象の回線に eo光）", url: "https://www.uqwimax.jp/mobile/newplan/setwari/jitaku/", checkedDate: D },
    { id: "mineo", label: "eo × mineoセット割（公式）", url: "https://eonet.jp/service/set/eoxmineo/", checkedDate: D },
  ],
};
