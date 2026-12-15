import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "都市ガスは2017年4月から買う会社を選べる。ガス管と保安は今までどおり地域の導管会社が担う。",
  groups: [
    {
      title: "制度・決まり",
      rows: [
        { label: "全面自由化", value: "2017年4月。登録を受けた会社なら都市ガスの小売に参入できる", sourceIds: ["gas"] },
        { label: "会社の分かれ方", value: "「ガス小売事業者」「一般ガス導管事業者」「ガス製造事業者」の3つ", sourceIds: ["gas"] },
        { label: "大手3社の導管", value: "東京ガス・大阪ガス・東邦ガスは、導管事業と小売・製造の兼業を原則禁止（法的分離）", sourceIds: ["gas"] },
        { label: "規制料金", value: "料金規制は原則なくなったが、競争が不十分な地域は経過措置として規制料金メニューを義務づけ", sourceIds: ["gas"] },
        { label: "代理・取次の会社", value: "小売の登録がない会社も、契約の媒介・取次・代理はできる", sourceIds: ["gas"] },
        { label: "会社の確認", value: "登録ガス小売事業者の一覧で確認できる（電話：03-3501-3506）", sourceIds: ["kirikae"] },
      ],
    },
    {
      title: "しくみ・仕様",
      rows: [
        { label: "届け方", value: "導管（ガス管）で届ける。原料はLNGを気化したもの", sourceIds: ["gas"] },
        { label: "導管の広さ", value: "都市部を中心に国土面積の6％弱（2018年の記事時点）", sourceIds: ["gas"] },
        { label: "保安", value: "導管や設備の点検・保安は、ガス導管事業者に法律上の義務がある", sourceIds: ["gas"] },
        { label: "定期保安点検（東京ガスの例）", value: "4年に1回以上（2年に1回の場合も）。立ち会いが必要で10〜15分。費用は無料", sourceIds: ["tg"] },
        { label: "ほかの小売会社と契約した場合（東京ガスの例）", value: "その会社が東京ガスに委託していれば、東京ガスの消費機器調査の対象", sourceIds: ["tg"] },
        { label: "ガス漏れ検査", value: "ガス導管事業者が、ガス事業法などにもとづき4年に1回以上行う（東京ガスネットワーク）", sourceIds: ["tgnw"] },
      ],
    },
    {
      title: "契約・解約",
      rows: [
        { label: "書面での説明", value: "契約時に料金など重要事項を書面で説明する義務がある（原則）", sourceIds: ["kirikae"] },
        { label: "クーリング・オフ", value: "訪問販売・電話勧誘販売は8日以内なら解除できる", sourceIds: ["kirikae"] },
        { label: "よくある悪い勧誘", value: "「この地域のガスは弊社が担当になった」と言って変更させようとする例。会社は自分で選ぶもの", sourceIds: ["kirikae"] },
        { label: "新しいサービス", value: "料金割引、ポイント、電気や通信とのセット、見守りや水回りのトラブル対応など", sourceIds: ["gas"] },
      ],
    },
  ],
  toConfirm: [
    "お店の営業用の契約でクーリング・オフが使えるか（特定商取引法は「営業のために」結ぶ契約を対象外としており、取引の中身で判断される）。",
    "お店の地域の都市ガス会社と、切りかえ先の業務用の料金（会社・メニューごとに違う。業務用の単価は各社で確かめる）。",
    "お店の厨房機器の使い方とガスの使用量（検針票で。お店ごとに違う）。",
    "地域の規制料金（経過措置）が残っているか（ガス会社ごとに解除が進んでいる）。",
  ],
  sources: [
    { id: "gas", label: "実施から1年、何が変わった？ガス改革の要点と見えてきた変化（資源エネルギー庁）", url: "https://www.enecho.meti.go.jp/about/special/tokushu/denryokugaskaikaku/gaskaikaku.html", checkedDate: "2026-12-15" },
    { id: "kirikae", label: "電力・ガス自由化 切替え契約時は、ココに注意！（資源エネルギー庁）", url: "https://www.enecho.meti.go.jp/about/special/johoteikyo/kirikaekeiyaku.html", checkedDate: "2026-12-15" },
    { id: "tg", label: "ガス設備定期保安点検（東京ガス）", url: "https://home.tokyo-gas.co.jp/gas_power/plan/agreement/gas_periodic_inspection.html", checkedDate: "2026-12-15" },
    { id: "tgnw", label: "「ガス設備定期保安点検」とは（東京ガスネットワーク よくある質問）", url: "https://support.tokyo-gas.co.jp/faq/show/2134?category_id=1010&site_domain=nw", checkedDate: "2026-12-15" },
  ],
};
