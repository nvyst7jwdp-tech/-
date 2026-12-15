import type { SimModel } from "../simTypes";

// エネパル／従量電灯：〜500KWH以上（prod-7-3）。エネパル「パルパワー」のライトの単価（各エリアの公式の料金ページ）と、
// 約款別冊の安定供給維持費を 2026-12-15 に確かめた税込の金額。
const D = "2026-12-15";

export const MODEL: SimModel = {
  productId: "prod-7-3",
  currentLabel: "今の月の電気代（電灯）",
  currentDefault: 17000,
  currentHelp: "今の検針票の電灯（照明・コンセント）の請求額（税込）から、燃料費調整額を引いた額を入れる。国の値引き（電気・ガス料金支援）があった月は、値引きの前の額にする。動力の契約は入れない",
  planLabel: "エリア・契約",
  plans: [
    {
      id: "hokkaido",
      name: "北海道（従量電灯B・C）",
      lines: [
        { kind: "per", label: "基本料金", input: "kva", yen: 303.49, sourceIds: ["hokkaido"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 23.98 }, { upTo: 280, yen: 30.27 }, { upTo: null, yen: 33.99 }], sourceIds: ["hokkaido"] },
        { kind: "per", label: "安定供給維持費", input: "kva", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "tohoku",
      name: "東北（従量電灯B・C）",
      lines: [
        { kind: "per", label: "基本料金", input: "kva", yen: 293.7, sourceIds: ["tohoku"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 18.58 }, { upTo: 300, yen: 25.33 }, { upTo: null, yen: 29.28 }], sourceIds: ["tohoku"] },
        { kind: "per", label: "安定供給維持費", input: "kva", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "kanto",
      name: "関東（従量電灯B・C）",
      lines: [
        { kind: "per", label: "基本料金", input: "kva", yen: 254.54, sourceIds: ["kanto"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 19.88 }, { upTo: 300, yen: 26.48 }, { upTo: null, yen: 30.57 }], sourceIds: ["kanto"] },
        { kind: "per", label: "安定供給維持費", input: "kva", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "chubu",
      name: "中部（従量電灯B・C）",
      lines: [
        { kind: "per", label: "基本料金", input: "kva", yen: 254.54, sourceIds: ["chubu"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 21.07 }, { upTo: 300, yen: 25.54 }, { upTo: null, yen: 28.49 }], sourceIds: ["chubu"] },
        { kind: "per", label: "安定供給維持費", input: "kva", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "hokuriku",
      name: "北陸（従量電灯B・C）",
      lines: [
        { kind: "per", label: "基本料金", input: "kva", yen: 215.38, sourceIds: ["hokuriku"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 17.85 }, { upTo: 300, yen: 21.74 }, { upTo: null, yen: 23.45 }], sourceIds: ["hokuriku"] },
        { kind: "per", label: "安定供給維持費", input: "kva", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "kansai",
      name: "関西（従量電灯B（6kVA以上））",
      lines: [
        { kind: "per", label: "基本料金", input: "kva", yen: 352.44, sourceIds: ["kansai"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 17.91 }, { upTo: 300, yen: 21.12 }, { upTo: null, yen: 23.63 }], sourceIds: ["kansai"] },
        { kind: "per", label: "安定供給維持費", input: "kva", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "chugoku",
      name: "中国（従量電灯B（6kVA以上））",
      lines: [
        { kind: "per", label: "基本料金", input: "kva", yen: 362.23, sourceIds: ["chugoku"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 18.1 }, { upTo: 300, yen: 24.19 }, { upTo: null, yen: 26.06 }], sourceIds: ["chugoku"] },
        { kind: "per", label: "安定供給維持費", input: "kva", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "shikoku",
      name: "四国（従量電灯B（6kVA以上））",
      lines: [
        { kind: "per", label: "基本料金", input: "kva", yen: 332.86, sourceIds: ["shikoku"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 16.97 }, { upTo: 300, yen: 22.5 }, { upTo: null, yen: 25.42 }], sourceIds: ["shikoku"] },
        { kind: "per", label: "安定供給維持費", input: "kva", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "kyushu",
      name: "九州（従量電灯B・C）",
      lines: [
        { kind: "per", label: "基本料金", input: "kva", yen: 264.33, sourceIds: ["kyusyu"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 17.46 }, { upTo: 300, yen: 23.06 }, { upTo: null, yen: 26.06 }], sourceIds: ["kyusyu"] },
        { kind: "per", label: "安定供給維持費", input: "kva", yen: 121, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "kansai-a",
      name: "関西（従量電灯A・小さな契約）",
      note: "基本料金ではなく最低料金（最初の15kWhまで）。契約の大きさは使わない",
      lines: [
        { kind: "fixed", label: "最低料金（最初の15kWhまで）", yen: 303.5, sourceIds: ["kansai"] },
        { kind: "tiered", label: "電力量料金（15kWhをこえた分）", input: "kwh", tiers: [{ upTo: 15, yen: 0 }, { upTo: 120, yen: 20.31 }, { upTo: 300, yen: 25.71 }, { upTo: null, yen: 28.7 }], sourceIds: ["kansai"] },
        { kind: "fixed", label: "安定供給維持費（1件）", yen: 396, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "chugoku-a",
      name: "中国（従量電灯A・小さな契約）",
      note: "基本料金ではなく最低料金（最初の15kWhまで）。契約の大きさは使わない",
      lines: [
        { kind: "fixed", label: "最低料金（最初の15kWhまで）", yen: 300.26, sourceIds: ["chugoku"] },
        { kind: "tiered", label: "電力量料金（15kWhをこえた分）", input: "kwh", tiers: [{ upTo: 15, yen: 0 }, { upTo: 120, yen: 20.79 }, { upTo: 300, yen: 27.47 }, { upTo: null, yen: 29.59 }], sourceIds: ["chugoku"] },
        { kind: "fixed", label: "安定供給維持費（1件）", yen: 396, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
    {
      id: "shikoku-a",
      name: "四国（従量電灯A・小さな契約）",
      note: "基本料金ではなく最低料金（最初の11kWhまで）。契約の大きさは使わない",
      lines: [
        { kind: "fixed", label: "最低料金（最初の11kWhまで）", yen: 366.15, sourceIds: ["shikoku"] },
        { kind: "tiered", label: "電力量料金（11kWhをこえた分）", input: "kwh", tiers: [{ upTo: 11, yen: 0 }, { upTo: 120, yen: 20.37 }, { upTo: 300, yen: 26.99 }, { upTo: null, yen: 30.5 }], sourceIds: ["shikoku"] },
        { kind: "fixed", label: "安定供給維持費（1件）", yen: 396, sourceIds: ["bessatsu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["levy"] },
      ],
    },
  ],
  inputs: [
    { id: "kwh", label: "月の使用量", unit: "kWh", default: 500, min: 0, max: 10000, step: 10, help: "検針票の電灯の「ご使用量」" },
    {
      id: "kva",
      label: "契約の大きさ",
      unit: "kVA",
      default: 4,
      min: 1,
      max: 49,
      step: 1,
      help: "検針票の契約。kVA の契約はその数（6〜49）、アンペアの契約は10Aを1として入れる（30Aなら3）。関西・中国・四国の従量電灯Bは6以上",
    },
  ],
  assumptions: [
    "エネパル「パルパワー」のライトの単価（税込）で計算している。各エリアの公式の料金ページで 2026-12-15 に確かめた",
    "「従量電灯：〜500KWH以上」は社内の区分名で、エネパルの公式の料金表に使用量ごとのプランはない。地域とプランで単価が決まる",
    "基本料金の安いライトで計算している（プレミアムライトも同じ単価）。スタンダードは基本料金が高く第3段階の単価が安いので、使用量が多い月が多いお店は〜1000KWH以上の試算（スタンダード）とも比べる",
    "安定供給維持費は2026年4月の検針日以降の金額（1kWあたり110円・税抜＝121円・税込。10Aや1kVAを1kWとして数える。従量電灯Aは1件360円・税抜＝396円・税込）。会社が毎月見直すことがある",
    "再エネ賦課金は国が決める2026年度の単価（1kWhあたり4.18円・2026年5月分〜2027年4月分）。今の電力会社でも同じ額がかかる",
    "契約期間は3年（36か月目とその翌月が更新月）。それ以外でやめると解約事務手数料3,850円（税込）と契約解除料9,800円（不課税）。初回事務手数料はない",
  ],
  excluded: [
    "電源調達調整費（燃料費調整額・調達調整費・託送料金の改定分）は、電気の市場の値段などで毎月変わるので入れていない",
    "国の値引き（電気・ガス料金支援）は期間が限られ、どの電力会社でも同じように引かれるので入れていない",
    "名前に「SP」がつくプランのサポートパックの月額（4か月目から4,378円・税込）と、プレミアムの基本料金の無料の期間は入れていない",
    "動力の契約・明細の郵送料・払い込みの手数料は入れていない",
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
