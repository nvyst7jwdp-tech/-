import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "地域の大手電力は10社。自由化後も規制料金（経過措置料金）が全国で残り、自由料金と並んで選べる。",
  groups: [
    {
      title: "使える条件・対象",
      rows: [
        { label: "会社の数", value: "従来の電力会社（一般電気事業者）は10社", sourceIds: ["gas"] },
        { label: "自由化前", value: "家庭や商店向けの電気は各地域の電力会社が供給し、料金は法律で決めた方法で決めていた", sourceIds: ["what"] },
        { label: "規制料金（経過措置料金）", value: "全国すべての地域で、自由料金とともに残っている", sourceIds: ["egc"] },
        { label: "規制料金の決め方", value: "大手電力が原価に利潤を加えて算定し、約款（特定小売供給約款）について経済産業大臣の認可を受ける", sourceIds: ["egc"] },
        { label: "値上げの例", value: "2022年11月〜2023年1月に大手電力7社が規制料金の値上げを申請した", sourceIds: ["egc"] },
      ],
    },
    {
      title: "料金・手数料（九州電力の例・2026年11月1日からの単価・税込）",
      rows: [
        { label: "従量電灯B 基本料金", value: "30Aで1,325.07円（1契約・月）", sourceIds: ["kyb"] },
        { label: "従量電灯B 電力量料金", value: "最初の120kWhまで18.33円、121〜300kWh 23.93円、301kWh〜 26.93円", sourceIds: ["kyb"] },
        { label: "低圧電力（動力）", value: "基本料金 1kWにつき1,164.92円。電力量料金 夏季17.38円・その他季15.69円（1kWh）", sourceIds: ["kypow"] },
        { label: "口座振替割引", value: "毎月55円", sourceIds: ["kyb"] },
        { label: "2026年11月の見直し", value: "託送料金の見直しを反映し、規制料金は新単価の約款を経済産業大臣に届け出た。自由料金も見直し", sourceIds: ["kynew"] },
      ],
    },
    {
      title: "しくみ・仕様",
      rows: [
        { label: "燃料費調整（規制料金）", value: "財務省の貿易統計の燃料輸入価格をもとに毎月反映。上限は基準燃料価格の1.5倍", sourceIds: ["egc"] },
        { label: "反映の時間差", value: "各月の3〜5か月前の価格を使うため、燃料価格の動きは遅れて料金に出る", sourceIds: ["egc"] },
        { label: "停電・電気の質", value: "どの会社から買っても同じ。今ある送配電網を使う", sourceIds: ["faq"] },
        { label: "新電力との関係", value: "大手電力が携帯会社などと組んで電気を売る例もある（例：auでんきは東京エリアでは東京電力エナジーパートナーが小売電気事業者）", sourceIds: ["auplan"] },
      ],
    },
    {
      title: "契約・解約",
      rows: [
        { label: "大手電力の中でのプラン変更", value: "大手電力を使い続けて規制料金から自由料金へ変えた件数は、2017年6月時点で約289万件", sourceIds: ["jiyuka"] },
        { label: "元に戻すとき", value: "切りかえたあと元の電力会社に戻っても、以前のプランに入り直せなかった例を国が紹介している", sourceIds: ["kirikae"] },
        { label: "今の契約の解約金", value: "料金プランによっては解約金がかかることがある", sourceIds: ["faq"] },
      ],
    },
  ],
  toConfirm: [
    "お店の地域の大手電力の単価（10社で違う。ここは九州電力を例にした）。",
    "お店が規制料金か自由料金のどちらのプランか（検針票のプラン名で確かめる。お店ごとに違う）。",
    "大手電力の自由料金プランの契約期間・解約金（プランごとに違う）。",
  ],
  sources: [
    { id: "gas", label: "実施から1年、何が変わった？ガス改革の要点と見えてきた変化（資源エネルギー庁）", url: "https://www.enecho.meti.go.jp/about/special/tokushu/denryokugaskaikaku/gaskaikaku.html", checkedDate: "2026-12-15" },
    { id: "what", label: "電力の小売全面自由化って何？（資源エネルギー庁）", url: "https://www.enecho.meti.go.jp/category/electricity_and_gas/electric/electricity_liberalization/what/", checkedDate: "2026-12-15" },
    { id: "faq", label: "電力小売全面自由化 よくある質問（資源エネルギー庁）", url: "https://www.enecho.meti.go.jp/category/electricity_and_gas/electric/electricity_liberalization/faq/", checkedDate: "2026-12-15" },
    { id: "jiyuka", label: "電力小売全面自由化で、何が変わったのか？（資源エネルギー庁）", url: "https://www.enecho.meti.go.jp/about/special/tokushu/denryokugaskaikaku/denryokujiyuka.html", checkedDate: "2026-12-15" },
    { id: "kirikae", label: "電力・ガス自由化 切替え契約時は、ココに注意！（資源エネルギー庁）", url: "https://www.enecho.meti.go.jp/about/special/johoteikyo/kirikaekeiyaku.html", checkedDate: "2026-12-15" },
    { id: "egc", label: "規制料金の改定と調達効率化への取組（電力・ガス取引監視等委員会）", url: "https://www.egc.meti.go.jp/info/kouri_ryokin/index.html", checkedDate: "2026-12-15" },
    { id: "kyb", label: "従量電灯B（九州電力）", url: "https://customer.kyuden.co.jp/ja/electricity/home-plan/jyuryo-b.html", checkedDate: "2026-12-15" },
    { id: "kypow", label: "低圧電力（九州電力）", url: "https://customer.kyuden.co.jp/ja/electricity/office-plan/power.html", checkedDate: "2026-12-15" },
    { id: "kynew", label: "託送料金見直しを反映した新たな電気料金単価（九州電力・2026年9月28日）", url: "https://www.kyuden.co.jp/var/rev0/0923/5550/9d5isJPR.pdf", checkedDate: "2026-12-15" },
    { id: "auplan", label: "auでんき 料金表（au）", url: "https://www.au.com/energy/denki/merit/plan/", checkedDate: "2026-12-15" },
  ],
};
