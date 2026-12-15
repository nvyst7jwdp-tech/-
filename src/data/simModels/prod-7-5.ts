import type { SimModel } from "../simTypes";

// ドコモでんき（prod-7-5）。エリアごとの重要事項説明書（2026年12月1日版）の料金表（ドコモでんき Basic・税込）を 2026-12-15 に確かめた。
// 再エネ賦課金の単価 4.18円/kWh は、同じ重要事項説明書の計算例でも確かめた。
const D = "2026-12-15";

export const MODEL: SimModel = {
  productId: "prod-7-5",
  currentLabel: "今の月の電気代",
  currentDefault: 17000,
  currentHelp: "今の検針票の請求額（税込）から、燃料費調整額を引いた額を入れる。国の値引き（電気・ガス料金支援）があった月は、値引きの前の額にする",
  planLabel: "エリア・契約",
  plans: [
    {
      id: "hokkaido",
      name: "北海道（Mプラン・Lプラン）",
      lines: [
        { kind: "per", label: "基本料金", input: "size", yen: 572.1, sourceIds: ["hokkaido"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 35.77 }, { upTo: 280, yen: 42.06 }, { upTo: null, yen: 45.78 }], sourceIds: ["hokkaido"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["hokkaido"] },
      ],
    },
    {
      id: "tohoku",
      name: "東北（Mプラン・Lプラン）",
      lines: [
        { kind: "per", label: "基本料金", input: "size", yen: 410.71, sourceIds: ["tohoku"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 31.01 }, { upTo: 300, yen: 37.76 }, { upTo: null, yen: 41.71 }], sourceIds: ["tohoku"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["tohoku"] },
      ],
    },
    {
      id: "kanto",
      name: "東京（Mプラン・Lプラン）",
      lines: [
        { kind: "per", label: "基本料金", input: "size", yen: 392.06, sourceIds: ["kanto"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 29.85 }, { upTo: 300, yen: 36.45 }, { upTo: null, yen: 40.54 }], sourceIds: ["kanto"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["kanto"] },
      ],
    },
    {
      id: "chubu",
      name: "中部（Mプラン・Lプラン）",
      lines: [
        { kind: "per", label: "基本料金", input: "size", yen: 447.92, sourceIds: ["chubu"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 21.25 }, { upTo: 300, yen: 25.73 }, { upTo: null, yen: 28.68 }], sourceIds: ["chubu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["chubu"] },
      ],
    },
    {
      id: "hokuriku",
      name: "北陸（Mプラン・Lプラン）",
      lines: [
        { kind: "per", label: "基本料金", input: "size", yen: 302.5, sourceIds: ["hokuriku"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 30.86 }, { upTo: 300, yen: 34.75 }, { upTo: null, yen: 36.46 }], sourceIds: ["hokuriku"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["hokuriku"] },
      ],
    },
    {
      id: "kansai-m",
      name: "関西（Mプラン）",
      note: "基本料金ではなく最低料金（最初の15kWhまで）。契約の大きさは使わない",
      lines: [
        { kind: "fixed", label: "最低料金（最初の15kWhまで）", yen: 763.81, sourceIds: ["kansai"] },
        { kind: "tiered", label: "電力量料金（15kWhをこえた分）", input: "kwh", tiers: [{ upTo: 15, yen: 0 }, { upTo: 120, yen: 20.89 }, { upTo: 300, yen: 26.29 }, { upTo: null, yen: 29.27 }], sourceIds: ["kansai"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["kansai"] },
      ],
    },
    {
      id: "kansai-l",
      name: "関西（Lプラン・6kVA以上）",
      lines: [
        { kind: "per", label: "基本料金", input: "size", yen: 497.82, sourceIds: ["kansai"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 18.49 }, { upTo: 300, yen: 21.7 }, { upTo: null, yen: 24.2 }], sourceIds: ["kansai"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["kansai"] },
      ],
    },
    {
      id: "chugoku-m",
      name: "中国（Mプラン）",
      note: "基本料金ではなく最低料金（最初の15kWhまで）。契約の大きさは使わない",
      lines: [
        { kind: "fixed", label: "最低料金（最初の15kWhまで）", yen: 983.37, sourceIds: ["chugoku"] },
        { kind: "tiered", label: "電力量料金（15kWhをこえた分）", input: "kwh", tiers: [{ upTo: 15, yen: 0 }, { upTo: 120, yen: 33.32 }, { upTo: 300, yen: 40 }, { upTo: null, yen: 42.12 }], sourceIds: ["chugoku"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["chugoku"] },
      ],
    },
    {
      id: "chugoku-l",
      name: "中国（Lプラン・6kVA以上）",
      lines: [
        { kind: "per", label: "基本料金", input: "size", yen: 476.18, sourceIds: ["chugoku"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 30.63 }, { upTo: 300, yen: 36.72 }, { upTo: null, yen: 38.59 }], sourceIds: ["chugoku"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["chugoku"] },
      ],
    },
    {
      id: "shikoku-m",
      name: "四国（Mプラン）",
      note: "基本料金ではなく最低料金（最初の11kWhまで）。契約の大きさは使わない",
      lines: [
        { kind: "fixed", label: "最低料金（最初の11kWhまで）", yen: 953.13, sourceIds: ["shikoku"] },
        { kind: "tiered", label: "電力量料金（11kWhをこえた分）", input: "kwh", tiers: [{ upTo: 11, yen: 0 }, { upTo: 120, yen: 31.42 }, { upTo: 300, yen: 38.04 }, { upTo: null, yen: 41.55 }], sourceIds: ["shikoku"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["shikoku"] },
      ],
    },
    {
      id: "shikoku-l",
      name: "四国（Lプラン・6kVA以上）",
      lines: [
        { kind: "per", label: "基本料金", input: "size", yen: 444.88, sourceIds: ["shikoku"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 28.02 }, { upTo: 300, yen: 33.55 }, { upTo: null, yen: 36.47 }], sourceIds: ["shikoku"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["shikoku"] },
      ],
    },
    {
      id: "kyushu",
      name: "九州（Mプラン・Lプラン）",
      lines: [
        { kind: "per", label: "基本料金", input: "size", yen: 441.69, sourceIds: ["kyushu"] },
        { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 18.33 }, { upTo: 300, yen: 23.93 }, { upTo: null, yen: 26.93 }], sourceIds: ["kyushu"] },
        { kind: "per", label: "再エネ賦課金", input: "kwh", yen: 4.18, sourceIds: ["kyushu"] },
      ],
    },
  ],
  inputs: [
    { id: "kwh", label: "月の使用量", unit: "kWh", default: 400, min: 0, max: 5000, step: 10, help: "検針票の「ご使用量」" },
    {
      id: "size",
      label: "契約の大きさ",
      unit: "（10A・kVA）",
      default: 4,
      min: 1,
      max: 49,
      step: 0.5,
      help: "Mプラン（アンペアの契約）は10Aを1として入れる（40Aなら4、15Aなら1.5）。Lプラン（kVA の契約）はその数（6〜49）",
    },
  ],
  assumptions: [
    "ドコモでんき Basic の単価（税込）で計算している。Green は基本料金（または最低料金・最低月額料金）に月500円（税込）を足したプラン",
    "Mプランは従量電灯B相当（10A〜60A）、Lプランは従量電灯C相当（6kVA以上50kVA未満）。関西・中国・四国のMプランは基本料金ではなく最低料金の形",
    "再エネ賦課金は国が決める2026年度の単価（1kWhあたり4.18円・2026年5月分〜2027年4月分）。今の電力会社でも同じ額がかかる",
    "基本料金と電力量料金の合計が最低月額料金より少ない月や、まったく使わない月（基本料金が半額）は計算が違う",
    "重要事項説明書・約款には始めるときの事務手数料の定めがない。契約期間の定めもない",
  ],
  excluded: [
    "燃料費等調整額は燃料の値段で毎月変わるので入れていない。2027年1月検針分からは電力市場連動単価も加わる（上限はない）",
    "国の値引き（電気・ガス料金支援）は期間が限られ、どの電力会社でも同じように引かれるので入れていない",
    "dポイントの還元（契約の状態やdカードで率が変わる）と、ドコモの携帯のセット割は入れていない",
    "払込票などで払うときの手数料は入れていない",
  ],
  sources: [
    { id: "hokkaido", label: "ドコモでんき ご契約に関する重要事項説明書 北海道電力エリア 2026年12月1日版（公式PDF）", url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_hokkaido_2026_1201.pdf", checkedDate: D },
    { id: "tohoku", label: "ドコモでんき ご契約に関する重要事項説明書 東北電力エリア 2026年12月1日版（公式PDF）", url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_tohoku_2026_1201.pdf", checkedDate: D },
    { id: "kanto", label: "ドコモでんき ご契約に関する重要事項説明書 東京電力エリア 2026年12月1日版（公式PDF）", url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_kanto_2026_1201.pdf", checkedDate: D },
    { id: "chubu", label: "ドコモでんき ご契約に関する重要事項説明書 中部電力エリア 2026年12月1日版（公式PDF）", url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_chubu_2026_1201.pdf", checkedDate: D },
    { id: "hokuriku", label: "ドコモでんき ご契約に関する重要事項説明書 北陸電力エリア 2026年12月1日版（公式PDF）", url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_hokuriku_2026_1201.pdf", checkedDate: D },
    { id: "kansai", label: "ドコモでんき ご契約に関する重要事項説明書 関西電力エリア 2026年12月1日版（公式PDF）", url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_kansai_2026_1201.pdf", checkedDate: D },
    { id: "chugoku", label: "ドコモでんき ご契約に関する重要事項説明書 中国電力エリア 2026年12月1日版（公式PDF）", url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_chugoku_2026_1201.pdf", checkedDate: D },
    { id: "shikoku", label: "ドコモでんき ご契約に関する重要事項説明書 四国電力エリア 2026年12月1日版（公式PDF）", url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_shikoku_2026_1201.pdf", checkedDate: D },
    { id: "kyushu", label: "ドコモでんき ご契約に関する重要事項説明書 九州電力エリア 2026年12月1日版（公式PDF）", url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_kyushu_2026_1201.pdf", checkedDate: D },
  ],
};
