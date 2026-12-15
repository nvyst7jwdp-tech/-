import type { SimModel } from "../simTypes";

// エネパル／動力：一律（prod-7-4）。エネパル「パルパワー」の動力スタンダードの単価（各エリアの公式の料金ページ）と、
// 約款別冊の安定供給維持費を 2026-12-15 に確かめた税込の金額。
const D = "2026-12-15";

export const MODEL: SimModel = {
  productId: "prod-7-4",
  currentLabel: "今の月の動力の電気代",
  currentDefault: 28000,
  currentHelp: "今の検針票の動力（三相200V・業務用エアコンや冷蔵庫）の請求額（税込）から、燃料費調整額を引いた額を入れる。国の値引き（電気・ガス料金支援）があった月は、値引きの前の額にする。電灯の契約は入れない",
  planLabel: "エリア",
  plans: [
    {
      id: "hokkaido",
      name: "北海道",
      lines: [
        { kind: "per", label: "基本料金", input: "kw", yen: 1248.39, sourceIds: ["hokkaido"] },
        { kind: "per", label: "電力量料金（季節で同じ）", input: "kwh", yen: 17.68, sourceIds: ["hokkaido"] },
        { kind: "per", label: "安定供給維持費", input: "kw", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "tohoku",
      name: "東北",
      lines: [
        { kind: "per", label: "基本料金", input: "kw", yen: 1227.05, sourceIds: ["tohoku"] },
        { kind: "per", label: "電力量料金（その他季）", input: "kwh", yen: 14.5, sourceIds: ["tohoku"] },
        { kind: "per", label: "安定供給維持費", input: "kw", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "kanto",
      name: "関東",
      lines: [
        { kind: "per", label: "基本料金", input: "kw", yen: 1088.34, sourceIds: ["kanto"] },
        { kind: "per", label: "電力量料金（その他季）", input: "kwh", yen: 15.8, sourceIds: ["kanto"] },
        { kind: "per", label: "安定供給維持費", input: "kw", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "chubu",
      name: "中部",
      lines: [
        { kind: "per", label: "基本料金", input: "kw", yen: 1109.68, sourceIds: ["chubu"] },
        { kind: "per", label: "電力量料金（その他季）", input: "kwh", yen: 15.49, sourceIds: ["chubu"] },
        { kind: "per", label: "安定供給維持費", input: "kw", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "hokuriku",
      name: "北陸",
      lines: [
        { kind: "per", label: "基本料金", input: "kw", yen: 1131.02, sourceIds: ["hokuriku"] },
        { kind: "per", label: "電力量料金（その他季）", input: "kwh", yen: 11.1, sourceIds: ["hokuriku"] },
        { kind: "per", label: "安定供給維持費", input: "kw", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "kansai",
      name: "関西",
      lines: [
        { kind: "per", label: "基本料金", input: "kw", yen: 1056.44, sourceIds: ["kansai"] },
        { kind: "per", label: "電力量料金（その他季）", input: "kwh", yen: 12.95, sourceIds: ["kansai"] },
        { kind: "per", label: "安定供給維持費", input: "kw", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "chugoku",
      name: "中国",
      lines: [
        { kind: "per", label: "基本料金", input: "kw", yen: 1077.67, sourceIds: ["chugoku"] },
        { kind: "per", label: "電力量料金（その他季）", input: "kwh", yen: 13.75, sourceIds: ["chugoku"] },
        { kind: "per", label: "安定供給維持費", input: "kw", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "shikoku",
      name: "四国",
      lines: [
        { kind: "per", label: "基本料金", input: "kw", yen: 1083.01, sourceIds: ["shikoku"] },
        { kind: "per", label: "電力量料金（その他季）", input: "kwh", yen: 14.36, sourceIds: ["shikoku"] },
        { kind: "per", label: "安定供給維持費", input: "kw", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "kyushu",
      name: "九州",
      lines: [
        { kind: "per", label: "基本料金", input: "kw", yen: 981.64, sourceIds: ["kyusyu"] },
        { kind: "per", label: "電力量料金（その他季）", input: "kwh", yen: 15.43, sourceIds: ["kyusyu"] },
        { kind: "per", label: "安定供給維持費", input: "kw", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
  ],
  inputs: [
    { id: "kw", label: "契約電力", unit: "kW", default: 10, min: 0.5, max: 49, step: 0.5, help: "検針票の動力の契約電力。切り替えのときは今の契約電力をそのまま使う" },
    { id: "kwh", label: "月の使用量", unit: "kWh", default: 800, min: 0, max: 20000, step: 10, help: "検針票の動力の「ご使用量」" },
  ],
  assumptions: [
    "エネパル「パルパワー」の動力スタンダードの単価（税込）で計算している。各エリアの公式の料金ページで 2026-12-15 に確かめた。動力プレミアムも同じ単価",
    "「動力：一律」は社内の区分名。電力量料金は「その他季」（夏季以外）の単価で計算している。夏季（7月1日〜9月30日）は単価が高い（北海道は季節で同じ）",
    "力率は85%として計算している（85%を上回ると基本料金5%割引、下回ると5%割増）。使用量が0kWhの月は基本料金が半額",
    "安定供給維持費は2026年4月の検針日以降の金額（1kWあたり110円・税抜＝121円・税込）。会社が毎月見直すことがある",
    "再エネ賦課金は国が決める2026年度の単価（1kWhあたり4.18円・2026年5月分〜2027年4月分）。今の電力会社でも同じ額がかかる",
    "動力スタンダードは3年契約（更新月以外の解約は解約事務手数料3,850円と契約解除料9,800円）。動力ベーシックは1年契約で解除料がないかわりに、1kWあたりの基本料金が高く、初回事務手数料3,850円（税込）がかかる",
  ],
  excluded: [
    "電源調達調整費（燃料費調整額・調達調整費・託送料金の改定分）は、電気の市場の値段などで毎月変わるので入れていない",
    "国の値引き（電気・ガス料金支援）は期間が限られ、どの電力会社でも同じように引かれるので入れていない",
    "動力プレミアムの基本料金の値引き（1〜6か月目に1kWあたり100円）は期間が限られるので入れていない",
    "電灯の契約・明細の郵送料・払い込みの手数料は入れていない",
  ],
  sources: [
    { id: "hokkaido", label: "エネパル 北海道エリア 料金（公式）", url: "https://enepal.co.jp/palpower-energy/area-price/hokkaido/", checkedDate: D },
    { id: "tohoku", label: "エネパル 東北エリア 料金（公式）", url: "https://enepal.co.jp/palpower-energy/area-price/tohoku/", checkedDate: D },
    { id: "kanto", label: "エネパル 関東エリア 料金（公式）", url: "https://enepal.co.jp/palpower-energy/area-price/kanto/", checkedDate: D },
    { id: "chubu", label: "エネパル 中部エリア 料金（公式）", url: "https://enepal.co.jp/palpower-energy/area-price/chubu/", checkedDate: D },
    { id: "hokuriku", label: "エネパル 北陸エリア 料金（公式）", url: "https://enepal.co.jp/palpower-energy/area-price/hokuriku/", checkedDate: D },
    { id: "kansai", label: "エネパル 関西エリア 料金（公式）", url: "https://enepal.co.jp/palpower-energy/area-price/kansai/", checkedDate: D },
    { id: "chugoku", label: "エネパル 中国エリア 料金（公式）", url: "https://enepal.co.jp/palpower-energy/area-price/chugoku/", checkedDate: D },
    { id: "shikoku", label: "エネパル 四国エリア 料金（公式）", url: "https://enepal.co.jp/palpower-energy/area-price/shikoku/", checkedDate: D },
    { id: "kyusyu", label: "エネパル 九州エリア 料金（公式）", url: "https://enepal.co.jp/palpower-energy/area-price/kyusyu/", checkedDate: D },
    { id: "bessatsu", label: "エネパル 電気供給約款別冊 2026年12月1日改定版（安定供給維持費・公式PDF）", url: "https://enepal.co.jp/wp/wp-content/uploads/2026/11/enepal_yakkan_bessatsu_20261201-1.pdf", checkedDate: D },
    { id: "levy", label: "経済産業省 2026年度の再生可能エネルギー発電促進賦課金単価（公式発表）", url: "https://www.meti.go.jp/press/2025/03/20260319004/20260319004.html", checkedDate: D },
  ],
};
