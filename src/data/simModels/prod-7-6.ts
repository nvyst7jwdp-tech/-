import type { SimModel } from "../simTypes";

// アルカナエナジーおうち電気（prod-7-6）。「ご契約に関わる重要事項（低圧）2026年10月10日版」の別表第2表と公式サイトの料金プランを
// 2026-12-15 に確かめた税込の金額。
const D = "2026-12-15";

export const MODEL: SimModel = {
  productId: "prod-7-6",
  currentLabel: "今の月の電気代",
  currentDefault: 14000,
  currentHelp: "今の検針票の請求額（税込）をそのまま入れる。燃料費調整額は引かない（アルカナの調達調整額と比べるため）。国の値引き（電気・ガス料金支援）があった月は、値引きの前の額にする",
  planLabel: "エリア",
  plans: [
    {
      id: "hokkaido",
      name: "北海道",
      lines: [
        { kind: "fixed", label: "基本料金", yen: 0, sourceIds: ["imp"] },
        { kind: "per", label: "電力量料金", input: "kwh", yen: 35.05, sourceIds: ["imp", "top"] },
        { kind: "per", label: "調達調整額（2027年1月分の単価）", input: "kwh", yen: 11.33, sourceIds: ["adj"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
      initial: [{ label: "初回事務手数料", yen: 3300, note: "契約が成り立ったとき1回", sourceIds: ["imp"] }],
    },
    {
      id: "tohoku",
      name: "東北",
      lines: [
        { kind: "fixed", label: "基本料金", yen: 0, sourceIds: ["imp"] },
        { kind: "per", label: "電力量料金", input: "kwh", yen: 31.95, sourceIds: ["imp", "top"] },
        { kind: "per", label: "調達調整額（2027年1月分の単価）", input: "kwh", yen: 14.86, sourceIds: ["adj"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
      initial: [{ label: "初回事務手数料", yen: 3300, note: "契約が成り立ったとき1回", sourceIds: ["imp"] }],
    },
    {
      id: "tokyo",
      name: "東京",
      lines: [
        { kind: "fixed", label: "基本料金", yen: 0, sourceIds: ["imp"] },
        { kind: "per", label: "電力量料金", input: "kwh", yen: 29.8, sourceIds: ["imp", "top"] },
        { kind: "per", label: "調達調整額（2027年1月分の単価）", input: "kwh", yen: 20.34, sourceIds: ["adj"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
      initial: [{ label: "初回事務手数料", yen: 3300, note: "契約が成り立ったとき1回", sourceIds: ["imp"] }],
    },
    {
      id: "chubu",
      name: "中部",
      lines: [
        { kind: "fixed", label: "基本料金", yen: 0, sourceIds: ["imp"] },
        { kind: "per", label: "電力量料金", input: "kwh", yen: 28.55, sourceIds: ["imp", "top"] },
        { kind: "per", label: "調達調整額（2027年1月分の単価）", input: "kwh", yen: 20.87, sourceIds: ["adj"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
      initial: [{ label: "初回事務手数料", yen: 3300, note: "契約が成り立ったとき1回", sourceIds: ["imp"] }],
    },
    {
      id: "hokuriku",
      name: "北陸",
      lines: [
        { kind: "fixed", label: "基本料金", yen: 0, sourceIds: ["imp"] },
        { kind: "per", label: "電力量料金", input: "kwh", yen: 26.95, sourceIds: ["imp", "top"] },
        { kind: "per", label: "調達調整額（2027年1月分の単価）", input: "kwh", yen: 14.54, sourceIds: ["adj"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
      initial: [{ label: "初回事務手数料", yen: 3300, note: "契約が成り立ったとき1回", sourceIds: ["imp"] }],
    },
    {
      id: "kansai",
      name: "関西",
      lines: [
        { kind: "fixed", label: "基本料金", yen: 0, sourceIds: ["imp"] },
        { kind: "per", label: "電力量料金", input: "kwh", yen: 25.45, sourceIds: ["imp", "top"] },
        { kind: "per", label: "調達調整額（2027年1月分の単価）", input: "kwh", yen: 14.16, sourceIds: ["adj"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
      initial: [{ label: "初回事務手数料", yen: 3300, note: "契約が成り立ったとき1回", sourceIds: ["imp"] }],
    },
    {
      id: "chugoku",
      name: "中国",
      lines: [
        { kind: "fixed", label: "基本料金", yen: 0, sourceIds: ["imp"] },
        { kind: "per", label: "電力量料金", input: "kwh", yen: 28.05, sourceIds: ["imp", "top"] },
        { kind: "per", label: "調達調整額（2027年1月分の単価）", input: "kwh", yen: 11.0, sourceIds: ["adj"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
      initial: [{ label: "初回事務手数料", yen: 3300, note: "契約が成り立ったとき1回", sourceIds: ["imp"] }],
    },
    {
      id: "shikoku",
      name: "四国",
      lines: [
        { kind: "fixed", label: "基本料金", yen: 0, sourceIds: ["imp"] },
        { kind: "per", label: "電力量料金", input: "kwh", yen: 29.65, sourceIds: ["imp", "top"] },
        { kind: "per", label: "調達調整額（2027年1月分の単価）", input: "kwh", yen: 8.41, sourceIds: ["adj"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
      initial: [{ label: "初回事務手数料", yen: 3300, note: "契約が成り立ったとき1回", sourceIds: ["imp"] }],
    },
    {
      id: "kyushu",
      name: "九州",
      lines: [
        { kind: "fixed", label: "基本料金", yen: 0, sourceIds: ["imp"] },
        { kind: "per", label: "電力量料金", input: "kwh", yen: 29.05, sourceIds: ["imp", "top"] },
        { kind: "per", label: "調達調整額（2027年1月分の単価）", input: "kwh", yen: 10.72, sourceIds: ["adj"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
      initial: [{ label: "初回事務手数料", yen: 3300, note: "契約が成り立ったとき1回", sourceIds: ["imp"] }],
    },
  ],
  inputs: [{ id: "kwh", label: "月の使用量", unit: "kWh", default: 400, min: 0, max: 5000, step: 10, help: "検針票の「ご使用量」" }],
  assumptions: [
    "アルカナおうちでんきの単価（税込）で計算している。基本料金は全エリア0円で、電力量料金は1つの単価だけ",
    "調達調整額は公式ページの2027年1月分の単価（低圧・補助金適用前）を使った。市場の値段で毎月変わり、上限もない（市場の値段が下がれば引かれる）。今の電力会社の燃料費調整額にあたるので、今の料金も燃料費調整額を含めた額で比べる。商談の日に公式ページで最新の月の単価を確かめる",
    "再エネ賦課金は国が決める2026年度の単価（1kWhあたり4.18円・2026年5月分〜2027年4月分）。今の電力会社でも同じ額がかかる",
    "基本料金・電力量料金・調達調整額の合計が月500円（税込）に届かない月は、最低利用料金500円＋再エネ賦課金",
    "契約は1年の自動更新。供給開始から1年以内にお客さまの都合でやめると解約手数料22,000円（税込）",
  ],
  excluded: [
    "国の値引き（調達調整額の補助金。低圧は2027年1月分1.0円・2月分と3月分4.5円／1kWh）はどの電力会社でも同じように引かれるので入れていない",
    "コンビニ等支払手数料（1請求330円・税込）・再請求事務手数料は入れていない",
  ],
  sources: [
    { id: "adj", label: "アルカナエナジー 調達調整額（公式・2027年1月分）", url: "https://arcana-energy.co.jp/fuel-cost-adjustment", checkedDate: D },
    { id: "imp", label: "アルカナエナジー ご契約に関わる重要事項（低圧）2026年10月10日版（公式PDF）", url: "https://arcana-energy.co.jp/contract/ArcanaEnergy_ImportantInfo_Before_20261010_ja.pdf", checkedDate: D },
    { id: "top", label: "アルカナエナジー 公式サイト（料金プラン）", url: "https://arcana-energy.co.jp/", checkedDate: D },
    { id: "levy", label: "経済産業省 2026年度の再生可能エネルギー発電促進賦課金単価（公式発表）", url: "https://www.meti.go.jp/press/2025/03/20260319004/20260319004.html", checkedDate: D },
  ],
};
