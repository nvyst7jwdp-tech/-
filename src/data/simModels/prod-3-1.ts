import type { SimLine, SimModel, SimPlan } from "../simTypes";

// U-POWER（prod-3-1）。USENでんき 低圧（8エリア）は料金表［低圧］2026年11月1日改定と重要事項説明書、
// 東京電力エリアは U-POWER 低圧法人の電気料金種別定義書（2026年11月1日）で 2026-12-15 に確かめた税込の単価。
const D = "2026-12-15";

/** USENでんき 低圧：電灯プラン（基本料金は1kWあたり）＋動力プラン（その他季の単価） */
function usen(id: string, name: string, src: string, basic: number, upTo: number, low: number, high: number, pBasic: number, pKwh: number): SimPlan {
  const lines: SimLine[] = [
    { kind: "per", label: "電灯の基本料金", input: "kw", yen: basic, sourceIds: [src] },
    { kind: "tiered", label: "電灯の電力量料金", input: "kwh", tiers: [{ upTo, yen: low }, { upTo: null, yen: high }], sourceIds: [src] },
    { kind: "per", label: "電灯のその他調整額", input: "kwh", yen: 3.8, sourceIds: ["jusetsu"] },
    { kind: "per", label: "電灯の再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
    { kind: "per", label: "動力の基本料金", input: "pkw", yen: pBasic, sourceIds: [src] },
    { kind: "per", label: "動力の電力量料金（その他季）", input: "pkwh", yen: pKwh, sourceIds: [src] },
    { kind: "per", label: "動力のその他調整額", input: "pkwh", yen: 3.8, sourceIds: ["jusetsu"] },
    { kind: "per", label: "動力の再エネ賦課金", input: "pkwh", yen: 4.18, sourceIds: ["levy"] },
  ];
  return {
    id,
    name: `${name}（USENでんき 低圧）`,
    note: `電灯は${upTo}kWhまでと、それをこえる分で単価が変わる`,
    lines,
    initial: [{ label: "初回事務手数料", yen: 3850, note: "プランを初めて使うときだけ", sourceIds: ["jusetsu"] }],
  };
}

export const MODEL: SimModel = {
  productId: "prod-3-1",
  currentLabel: "今の月の電気代（電灯と動力の合計）",
  currentDefault: 40000,
  currentHelp:
    "今の検針票の電灯と動力の請求額の合計（税込）から、燃料費調整額（市場価格調整額などがあればそれも）を引いた額を入れる。国の値引き（電気・ガス料金支援）があった月は、値引きの前の額にする",
  planLabel: "エリア・契約",
  plans: [
    usen("hokkaido", "北海道", "fee", 575.3, 280, 37.03, 40.67, 1624.68, 26.84),
    usen("tohoku", "東北", "fee", 422.4, 300, 34.53, 39.73, 1352.16, 27.17),
    usen("chubu", "中部", "fee", 489.01, 300, 23.96, 26.32, 1274.19, 15.63),
    usen("hokuriku", "北陸", "fee", 302.5, 300, 29.69, 32.21, 1147.83, 20.76),
    usen("kansai", "関西", "fee", 490.88, 300, 24.03, 23.63, 1116.2, 13.31),
    usen("chugoku", "中国", "fee", 644.22, 300, 34.14, 37.34, 1147.96, 26.07),
    usen("shikoku", "四国", "fee", 677.6, 300, 31.2, 35.25, 1233.44, 25.12),
    usen("kyushu", "九州", "fee", 487.23, 300, 21.46, 23.84, 1131.36, 15.6),
    {
      id: "tokyo-houjin",
      name: "東京（U-POWER 低圧法人）",
      note: "USENでんき 低圧は東京電力エリアが対象外のため、U-POWER の法人向けの電灯プラン（アンペア・kVA・kW 契約）と動力プラン。法人か、事業のために使う個人事業主だけ",
      lines: [
        { kind: "per", label: "電灯の基本料金", input: "kw", yen: 361.03, sourceIds: ["teigi"] },
        { kind: "tiered", label: "電灯の電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 29.8 }, { upTo: 300, yen: 36.4 }, { upTo: null, yen: 40.49 }], sourceIds: ["teigi"] },
        { kind: "per", label: "電灯のその他調整額", input: "kw", yen: 163, sourceIds: ["teigi"] },
        { kind: "per", label: "電灯の再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
        { kind: "per", label: "動力の基本料金", input: "pkw", yen: 1156.66, sourceIds: ["teigi"] },
        { kind: "per", label: "動力の電力量料金（その他季）", input: "pkwh", yen: 25.57, sourceIds: ["teigi"] },
        { kind: "per", label: "動力のその他調整額", input: "pkw", yen: 163, sourceIds: ["teigi"] },
        { kind: "per", label: "動力の再エネ賦課金", input: "pkwh", yen: 4.18, sourceIds: ["levy"] },
      ],
      initial: [{ label: "事務手数料などの初期費用", yen: 0, note: "公式のよくある質問で「発生しない」", sourceIds: ["faq"] }],
    },
  ],
  inputs: [
    { id: "kwh", label: "電灯の月の使用量", unit: "kWh", default: 1000, min: 0, max: 10000, step: 10, help: "検針票の電灯（照明・コンセント）の「ご使用量」" },
    {
      id: "kw",
      label: "電灯の契約の大きさ",
      unit: "kW",
      default: 10,
      min: 0,
      max: 50,
      step: 0.5,
      help: "USENでんきの電灯プランは、30分ごとの使用量のいちばん大きい値の2倍（その月と前の11か月で大きいほう）。東京の法人プランはアンペア契約なら10Aを1、kVA契約なら1kVAを1として入れる",
    },
    { id: "pkw", label: "動力の契約電力", unit: "kW", default: 0, min: 0, max: 49, step: 1, help: "動力（三相200V）の契約がなければ0のまま" },
    { id: "pkwh", label: "動力の月の使用量", unit: "kWh", default: 0, min: 0, max: 20000, step: 10, help: "検針票の動力の「ご使用量」。動力の契約がなければ0のまま" },
  ],
  assumptions: [
    "単価はどれも税込。USENでんきは料金表［低圧］2026年11月1日改定、東京の法人プランは電気料金種別定義書【低圧法人】2026年11月1日の金額（2026-12-15 に確かめた）",
    "動力の電力量料金は「その他季」（10月〜6月）の単価で計算している。夏季（7月1日〜9月30日）は単価が少し高い（北海道は同じ）",
    "USENでんきのその他調整額は1kWhあたり3円80銭、東京の法人プランは契約1kWあたり163円（どちらも税込・会社が毎月見直すことがある）",
    "再エネ賦課金は国が決める2026年度の単価（1kWhあたり4.18円・2026年5月分〜2027年4月分）。今の電力会社でも同じ額がかかる",
    "基本料金と電力量料金の合計が最低月額料金（USENでんき）より少ない月や、まったく使わない月（基本料金が半額）は計算が違う",
    "USENでんき 低圧の契約期間は1年。U-POWER 法人プランは3年で、満了月とその翌月以外の解約は違約金9,800円（不課税）",
  ],
  excluded: [
    "燃料費調整額・市場価格調整額（USENでんき）と市場調整額（東京の法人プラン）は、燃料や電気の市場の値段で毎月変わり上限もないので入れていない",
    "国の値引き（電気・ガス料金支援）は期間が限られ、どの電力会社でも同じように引かれるので入れていない",
    "非化石証書費（法人プランの GREEN を選んだとき）は入れていない",
    "高圧の契約は見積もりで決まるので入れていない",
    "払い込みの手数料・工事費負担金など、お店ごとに違うものは入れていない",
  ],
  sources: [
    { id: "fee", label: "U-POWER 料金表［低圧］2026年11月1日改定（公式PDF）", url: "https://u-power.jp/files/20261101_L21_v2.0.pdf", checkedDate: D },
    { id: "jusetsu", label: "重要事項説明書［USENでんき 低圧］2026年11月1日実施（公式PDF）", url: "https://u-power.jp/files/20261101_L20_v2.1.pdf", checkedDate: D },
    { id: "teigi", label: "電気料金種別定義書【低圧法人】2026年11月1日（U-POWER 公式PDF）", url: "https://u-power.jp/files/20261101_L12_v2.3.pdf", checkedDate: D },
    { id: "faq", label: "U-POWER よくあるご質問（公式）", url: "https://u-power.jp/faq/", checkedDate: D },
    { id: "levy", label: "経済産業省 2026年度の再生可能エネルギー発電促進賦課金単価（公式発表）", url: "https://www.meti.go.jp/press/2025/03/20260319004/20260319004.html", checkedDate: D },
  ],
};
