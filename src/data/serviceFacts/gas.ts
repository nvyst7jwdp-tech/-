import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "都市ガスは2017年4月から会社を選べる。LPガスは別の法律で、2024〜2025年に料金の見せ方のルールが強まった。",
  groups: [
    {
      title: "制度・決まり（都市ガス）",
      rows: [
        { label: "全面自由化", value: "2017年4月に都市ガスの小売全面自由化。改正ガス事業法が施行された", sourceIds: ["gas"] },
        { label: "それまで", value: "大口向けは1995年から部分自由化されていた", sourceIds: ["gas"] },
        { label: "会社の分かれ方", value: "旧「一般ガス事業者」は「ガス小売事業者」「一般ガス導管事業者」「ガス製造事業者」に分かれた", sourceIds: ["gas"] },
        { label: "料金の規制", value: "小売料金の規制は原則なくなった。競争が不十分な地域は経過措置として規制料金メニューの提供を義務づけ", sourceIds: ["gas"] },
        { label: "ガス導管", value: "導管は地域独占と料金規制を続ける。導管・設備の点検や保安の義務はガス導管事業者にある", sourceIds: ["gas"] },
      ],
    },
    {
      title: "しくみ・仕様",
      rows: [
        { label: "都市ガス", value: "導管（ガス管）で届ける。原料のLNGを気化して導管に流す", sourceIds: ["gas"] },
        { label: "LPガス（プロパン）", value: "LPGをボンベに詰めて届ける", sourceIds: ["gas"] },
        { label: "導管のある所", value: "ガス導管は都市部を中心に国土面積の6％弱。都市ガスの普及率は全国で約50％程度（2018年の記事時点）", sourceIds: ["gas"] },
        { label: "会社の数", value: "一般ガス事業者は全国で200社以上、LPガスの会社は約2万社（2018年の記事時点）", sourceIds: ["gas"] },
        { label: "定期保安点検（東京ガスの例）", value: "ガス事業法などにもとづき4年に1回以上。点検費用は無料", sourceIds: ["tg"] },
      ],
    },
    {
      title: "制度・決まり（LPガス）",
      rows: [
        { label: "法律", value: "液化石油ガスの保安の確保及び取引の適正化に関する法律（液石法）。施行規則の改正省令が2024年4月2日に公布", sourceIds: ["kyushu"] },
        { label: "過大な営業行為の制限", value: "2024年7月2日施行。正常な商慣習を超えた利益供与や、会社の切りかえを制限する条件付き契約を禁止", sourceIds: ["kyushu", "lp"] },
        { label: "三部料金制の徹底", value: "2025年4月2日施行。基本料金・従量料金・設備料金に分けて示す。エアコン・Wi-FiなどLPガスと関係ない設備の費用をガス料金に入れることを禁止", sourceIds: ["kyushu", "lp"] },
        { label: "料金の情報提供", value: "2024年7月2日施行。賃貸の入居希望者へ、オーナー・管理会社などを通じて料金を事前に示す努力義務", sourceIds: ["kyushu"] },
        { label: "違反したとき", value: "立ち入り検査のうえ、登録の取り消しや罰金などの対象になる", sourceIds: ["lp"] },
      ],
    },
    {
      title: "契約・解約",
      rows: [
        { label: "書面での説明", value: "電気・ガスの小売業者は、契約時に料金など重要事項を書面で渡して説明する義務がある（原則）", sourceIds: ["kirikae"] },
        { label: "訪問・電話の勧誘", value: "8日以内ならクーリング・オフできる", sourceIds: ["kirikae"] },
        { label: "登録ガス小売事業者の確認", value: "国の一覧で確認できる。電話の確認先は03-3501-3506", sourceIds: ["kirikae"] },
      ],
    },
  ],
  notes: [
    { text: "LPガスの貸付配管・無償貸与など昔からの商慣行が、料金の不透明さや会社の変えにくさにつながっていると国は説明している。", sourceIds: ["lp"] },
  ],
  toConfirm: [
    "お店の営業用の契約でクーリング・オフが使えるか（特定商取引法は「営業のために」結ぶ契約を対象外としており、取引の中身で判断される）。",
    "お店が都市ガスかLPガスか（建物ごとに違う）。",
    "LPガスの設備（ボンベ・配管・給湯器など）の持ち主と、今の契約の残り（契約ごとに違い、公式の一般的な記載なし）。",
    "お店の地域で規制料金（経過措置）が残っているか（ガス会社ごとに解除が進んでいる）。",
  ],
  sources: [
    { id: "gas", label: "実施から1年、何が変わった？ガス改革の要点と見えてきた変化（資源エネルギー庁）", url: "https://www.enecho.meti.go.jp/about/special/tokushu/denryokugaskaikaku/gaskaikaku.html", checkedDate: "2026-12-15" },
    { id: "lp", label: "LPガスの契約を透明化！法制度改正の中身とは？（資源エネルギー庁）", url: "https://www.enecho.meti.go.jp/about/special/johoteikyo/lpgas_business_practice_02.html", checkedDate: "2026-12-15" },
    { id: "kyushu", label: "LPガスの取引の適正化（九州経済産業局）", url: "https://www.kyushu.meti.go.jp/seisaku/sekiyu/torihikitekisei.html", checkedDate: "2026-12-15" },
    { id: "kirikae", label: "電力・ガス自由化 切替え契約時は、ココに注意！（資源エネルギー庁）", url: "https://www.enecho.meti.go.jp/about/special/johoteikyo/kirikaekeiyaku.html", checkedDate: "2026-12-15" },
    { id: "tg", label: "ガス設備定期保安点検（東京ガス）", url: "https://home.tokyo-gas.co.jp/gas_power/plan/agreement/gas_periodic_inspection.html", checkedDate: "2026-12-15" },
  ],
};
