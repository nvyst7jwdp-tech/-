import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "お店の電気は「電灯（従量電灯）」と「動力（低圧電力）」、大きな店は「高圧」。契約の種類で料金のしくみが違う。",
  groups: [
    {
      title: "契約の種類（九州電力の例）",
      rows: [
        { label: "従量電灯B", value: "契約電流10A以上60A以下。使った量が増えるほど1kWhの単価が上がる3段階", sourceIds: ["kyb"] },
        { label: "従量電灯C", value: "契約容量6kVA以上50kVA未満の電灯の契約。基本料金は1kVAごと", sourceIds: ["kyc", "kytd"] },
        { label: "低圧電力（動力）", value: "動力を使うお客さま向け。契約電力が原則50kW未満。電力量料金は夏季とその他季で違う", sourceIds: ["kypow", "kytd"] },
        { label: "高圧（業務用電力）", value: "高圧または特別高圧で受電し、契約電力が50kW以上が原則。標準の電圧は6,000V（50kW以上）", sourceIds: ["kyhv"] },
      ],
    },
    {
      title: "料金・手数料（九州電力・2026年11月1日からの単価・税込）",
      rows: [
        { label: "従量電灯B 基本料金", value: "30Aで1,325.07円、50Aで2,208.45円、60Aで2,650.14円（1契約・月）", sourceIds: ["kyb"] },
        { label: "従量電灯B 電力量料金", value: "最初の120kWhまで18.33円、121〜300kWh 23.93円、301kWh〜 26.93円（1kWh）", sourceIds: ["kyb"] },
        { label: "従量電灯C 基本料金", value: "1kVAにつき441.69円。電力量料金は従量電灯Bと同じ3段階", sourceIds: ["kyc"] },
        { label: "低圧電力 基本料金", value: "1kWにつき1,164.92円", sourceIds: ["kypow"] },
        { label: "低圧電力 電力量料金", value: "夏季（7月1日〜9月30日）17.38円、その他季（10月1日〜翌6月30日）15.69円（1kWh）", sourceIds: ["kypow"] },
        { label: "業務用電力A（高圧6,000V）", value: "基本料金 1kWにつき2,343.19円、電力量料金 夏季16.98円・その他季16.05円（2026年11月1日時点）", sourceIds: ["kyhv"] },
        { label: "単価の見直し", value: "託送料金の見直しを反映し、2026年11月1日使用分から新単価（九州電力の示した例：従量電灯B 30A・250kWhで月の支払い6,876円→7,243円。燃料費調整・国の支援の値引き・再エネ賦課金などを含む）", sourceIds: ["kynew"] },
      ],
    },
    {
      title: "しくみ・仕様",
      rows: [
        { label: "料金の組み立て", value: "基本料金＋電力量料金に、燃料費等調整（高圧は市場価格調整も）と再エネ賦課金が加わる", sourceIds: ["kyhv", "fuka"] },
        { label: "低圧電力の力率", value: "力率85％を上回ると基本料金を5％割引、下回ると5％割増", sourceIds: ["kypow"] },
        { label: "使わなかった月", value: "使用量0kWhの月は基本料金が半額（従量電灯C・低圧電力）", sourceIds: ["kyc", "kypow"] },
        { label: "口座振替割引", value: "口座振替で毎月55円割引（九州電力）", sourceIds: ["kyb"] },
        { label: "高圧の市場価格調整", value: "九州電力の高圧標準メニューは市場価格の変動を料金に反映。プラス側に上限なし", sourceIds: ["kyhv"] },
        { label: "再エネ賦課金（2026年度）", value: "1kWhあたり4.18円（2026年5月検針分〜2027年4月検針分）", sourceIds: ["fuka"] },
      ],
    },
    {
      title: "契約・解約（高圧の例）",
      rows: [
        { label: "契約期間", value: "契約開始から1年。満了の1か月前までに申し出がなければ1年ずつ延長（九州電力の高圧）", sourceIds: ["kyhv"] },
        { label: "契約電力の決め方", value: "500kW未満は実際の最大需要で決める（実量制）", sourceIds: ["kyhv"] },
      ],
    },
  ],
  notes: [
    { text: "単価は地域の電力会社ごと・時期ごとに違う。ここは九州電力の公式の単価を例に載せた。", sourceIds: ["kyb", "kypow"] },
  ],
  toConfirm: [
    "お店の地域の電力会社の単価（地域ごとに違う。九州以外は各社の公式で確かめる）。",
    "お店の検針票が電灯・動力の何枚か、契約の種類・契約電力（お店ごとに違う）。",
    "低圧と高圧の境目にあるお店の扱い（契約電力の決め方は設備と使い方で決まり、送配電会社・電力会社との協議による）。",
    "燃料費等調整単価（毎月変わる）。",
  ],
  sources: [
    { id: "kyb", label: "従量電灯B（九州電力）", url: "https://customer.kyuden.co.jp/ja/electricity/home-plan/jyuryo-b.html", checkedDate: "2026-12-15" },
    { id: "kyc", label: "従量電灯C（九州電力）", url: "https://customer.kyuden.co.jp/ja/electricity/office-plan/jyuryo-c.html", checkedDate: "2026-12-15" },
    { id: "kypow", label: "低圧電力（九州電力）", url: "https://customer.kyuden.co.jp/ja/electricity/office-plan/power.html", checkedDate: "2026-12-15" },
    { id: "kytd", label: "料金メニューの概要（低圧供給）（九州電力送配電）", url: "https://www.kyuden.co.jp/td/service/general/user/menu/outline.html", checkedDate: "2026-12-15" },
    { id: "kyhv", label: "電気のご案内（高圧・2026年11月1日）（九州電力）", url: "https://www.kyuden.co.jp/library/pdf/business/agreement-download/denkinogoannnai261101.pdf", checkedDate: "2026-12-15" },
    { id: "kynew", label: "託送料金見直しを反映した新たな電気料金単価（九州電力・2026年9月28日）", url: "https://www.kyuden.co.jp/var/rev0/0923/5550/9d5isJPR.pdf", checkedDate: "2026-12-15" },
    { id: "fuka", label: "2026年度の賦課金単価の設定（経済産業省）", url: "https://www.meti.go.jp/press/2025/03/20260319004/20260319004.html", checkedDate: "2026-12-15" },
  ],
};
