import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "LPガスはボンベで届け、会社ごとに料金を決める。2025年4月から料金は基本・従量・設備の3つに分けて示すルール。",
  groups: [
    {
      title: "しくみ・仕様",
      rows: [
        { label: "届け方", value: "原料のLPG（液化石油ガス）をボンベに詰めて届ける", sourceIds: ["gas"] },
        { label: "会社の数", value: "都市ガスが普及している地域以外で、LPガスの会社は約2万社（2018年の記事時点）", sourceIds: ["gas"] },
        { label: "法律", value: "液化石油ガスの保安の確保及び取引の適正化に関する法律（液石法）", sourceIds: ["kyushu"] },
        { label: "よさ（国の説明）", value: "持ち運びしやすい分散型のエネルギーで、災害に強い", sourceIds: ["kyushu"] },
      ],
    },
    {
      title: "制度・決まり（2024〜2025年の改正）",
      rows: [
        { label: "改正省令の公布", value: "2024年4月2日（液石法施行規則の一部を改正する省令）", sourceIds: ["kyushu"] },
        { label: "過大な営業行為の制限", value: "2024年7月2日施行。正常な商慣習を超えた利益供与を禁止", sourceIds: ["kyushu"] },
        { label: "切りかえを妨げる契約", value: "会社の切りかえを制限するような「条件付き契約」の締結などを禁止", sourceIds: ["lp"] },
        { label: "三部料金制の徹底", value: "2025年4月2日施行。基本料金・従量料金・設備料金に分ける", sourceIds: ["kyushu"] },
        { label: "関係ない設備費の上乗せ禁止", value: "エアコン・Wi-FiなどLPガスと関係ない設備の費用をLPガス料金に入れてはいけない", sourceIds: ["kyushu", "lp"] },
        { label: "賃貸住宅向け", value: "ガス器具などの消費設備の費用も料金に入れることを禁止（設備料金は「該当なし」と書く）。施行後の新しい契約から", sourceIds: ["lp"] },
        { label: "料金の事前の情報提供", value: "2024年7月2日施行。入居希望者へ、オーナー・管理会社などを通じて料金を事前に示す努力義務", sourceIds: ["kyushu"] },
        { label: "違反したとき", value: "立ち入り検査。違反があれば登録の取り消しや罰金などの対象", sourceIds: ["lp"] },
        { label: "通報の窓口", value: "資源エネルギー庁のホームページに匿名でも送れる通報フォームがある", sourceIds: ["kyushu", "lp"] },
      ],
    },
    {
      title: "契約・解約",
      rows: [
        { label: "昔からの商慣行", value: "賃貸住宅でのモノの無償貸与（費用が入居者のガス料金に上乗せ）や、一軒家の「貸付配管」（ガス会社が配管の持ち主のまま供給）があり、会社を変えにくくしている", sourceIds: ["lp"] },
      ],
    },
  ],
  notes: [
    { text: "国は、LPガス会社が自分で改正ルールを守ると宣言する「商慣行見直しに向けた取り組み宣言」を集めて公表する方向を示している。", sourceIds: ["lp"] },
  ],
  toConfirm: [
    "お店の今の料金表（基本・従量・設備の内訳）。会社ごとに料金を決めているので、お店ごとに違う。",
    "ボンベ・配管・給湯器などの持ち主と、解約したときの精算の有無（契約ごとに違い、公式の一般的な記載なし）。",
    "テナントの場合、ガス会社を大家さん・管理会社が決めていないか（建物ごとに違う）。",
    "契約時に渡される書面の中身（料金の決め方・解約の条件。会社ごとに違う）。",
    "切りかえ先の会社が地域に配送・保安の体制を持っているか（会社ごとに違う）。",
  ],
  sources: [
    { id: "gas", label: "実施から1年、何が変わった？ガス改革の要点と見えてきた変化（資源エネルギー庁）", url: "https://www.enecho.meti.go.jp/about/special/tokushu/denryokugaskaikaku/gaskaikaku.html", checkedDate: "2026-12-15" },
    { id: "lp", label: "LPガスの契約を透明化！法制度改正の中身とは？（資源エネルギー庁）", url: "https://www.enecho.meti.go.jp/about/special/johoteikyo/lpgas_business_practice_02.html", checkedDate: "2026-12-15" },
    { id: "kyushu", label: "LPガスの取引の適正化（九州経済産業局）", url: "https://www.kyushu.meti.go.jp/seisaku/sekiyu/torihikitekisei.html", checkedDate: "2026-12-15" },
  ],
};
