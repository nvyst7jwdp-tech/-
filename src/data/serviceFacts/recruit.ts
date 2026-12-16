import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "求人サイトは無料掲載＋クリック課金が多い。求人票は法律で決まった労働条件を書き、最低賃金を守る。",
  groups: [
    {
      title: "求人サイトの費用の形（公式）",
      rows: [
        { label: "Indeed", value: "掲載・企業ページ・採用管理は無料。有料のスポンサー求人はクリック課金で、日額予算で決める", sourceIds: ["in-hire", "in-price"] },
        { label: "タウンワーク", value: "Indeed PLUS の連携サイト。有料広告はクリック課金で3,000円から（税込・税抜の記載なし）", sourceIds: ["tw-price"] },
        { label: "求人ボックス", value: "採用ボードで無料掲載。有料オプションはクリック課金で1日500円から（税込・税抜の記載なし）", sourceIds: ["kb-paid"] },
        { label: "クリック課金とは", value: "求人が表示されただけではかからず、求職者がクリックしたときに費用がかかる", sourceIds: ["in-price", "kb-paid"] },
        { label: "タウンワークの運営", value: "2025年4月1日から提供会社がリクルートから Indeed Japan に変わった", sourceIds: ["rc-change"] },
      ],
    },
    {
      title: "制度・決まり（求人票に書くこと）",
      rows: [
        { label: "書かなければならない主な労働条件", value: "業務内容・契約期間・試用期間・就業場所・就業時間・休憩・休日・時間外労働・賃金・加入保険・受動喫煙防止措置・募集者の名前", sourceIds: ["mhlw-meiji"] },
        { label: "2024年4月1日から足されたこと", value: "①仕事の内容の変更の範囲 ②就業場所の変更の範囲 ③有期契約を更新するときの基準（通算期間や更新回数の上限を含む）", sourceIds: ["mhlw-meiji"] },
        { label: "「変更の範囲」とは", value: "雇い入れた直後だけでなく、将来の配置転換などの見込みも含めた範囲", sourceIds: ["mhlw-meiji"] },
        { label: "固定残業代を使うとき", value: "基本給・固定の手当（何時間分でいくらか）・それをこえた分は追加で払うこと、を分けて書く", sourceIds: ["mhlw-meiji"] },
        { label: "広告の情報", value: "掲載した時点を書くなど、正確で新しい内容に保つ義務がある", sourceIds: ["mhlw-meiji"] },
      ],
    },
    {
      title: "制度・決まり（最低賃金）",
      rows: [
        { label: "令和8年度の全国加重平均", value: "1,177円（前年度1,121円から56円上げ）", sourceIds: ["mhlw-mw"] },
        { label: "発効の時期", value: "2026年10月1日から12月2日の間に都道府県ごとに順に", sourceIds: ["mhlw-mw"] },
        { label: "最高と最低", value: "最高1,280円・最低1,085円", sourceIds: ["mhlw-mw"] },
        { label: "例：東京都", value: "1,280円（2026年10月1日から。それまでは1,226円）", sourceIds: ["mhlw-mwlist"] },
        { label: "例：北海道", value: "1,131円（2026年10月1日から。それまでは1,075円）", sourceIds: ["mhlw-mwlist"] },
        { label: "問い合わせ先", value: "各都道府県労働局か、近くの労働基準監督署", sourceIds: ["mhlw-mwlist"] },
      ],
    },
  ],
  toConfirm: [
    "お店の都道府県の最低賃金と発効日：都道府県ごとに違うため、厚生労働省の一覧で確かめる。",
    "1クリックの値段：どのサイトも固定の価格表がなく公式に記載なし。",
    "バイトルなど掲載課金型の料金：今回は公式の料金表を開けず確かめられなかった。",
  ],
  sources: [
    { id: "in-hire", label: "Indeed 求人掲載（公式）", url: "https://jp.indeed.com/hire", checkedDate: "2026-12-15" },
    { id: "in-price", label: "Indeed 料金・有料オプションでの掲載について（公式）", url: "https://jp.indeed.com/%E6%B1%82%E4%BA%BA%E5%BA%83%E5%91%8A/%E4%BE%A1%E6%A0%BC", checkedDate: "2026-12-15" },
    { id: "tw-price", label: "タウンワーク 料金の仕組み（公式）", url: "https://townwork.net/assets/twc/jobpost/price/index.html", checkedDate: "2026-12-15" },
    { id: "kb-paid", label: "求人ボックス 有料求人掲載（公式）", url: "https://xn--pckua2a7gp15o89zb.com/%E6%9C%89%E6%96%99%E6%B1%82%E4%BA%BA%E6%8E%B2%E8%BC%89", checkedDate: "2026-12-15" },
    { id: "rc-change", label: "2025年4月1日より提供会社が変更となるサービス（リクルート・公式）", url: "https://www.recruit.co.jp/privacy/notice/250303_list/", checkedDate: "2026-12-15" },
    { id: "mhlw-meiji", label: "2024年4月から求職者への労働条件明示のルールが変わります（厚生労働省）", url: "https://www.mhlw.go.jp/content/001114166.pdf", checkedDate: "2026-12-15" },
    { id: "mhlw-mw", label: "全ての都道府県で地域別最低賃金の改定額が答申されました（厚生労働省・令和8年度）", url: "https://www.mhlw.go.jp/stf/newpage_75950.html", checkedDate: "2026-12-15" },
    { id: "mhlw-mwlist", label: "地域別最低賃金 全国一覧（厚生労働省 最低賃金制度）", url: "https://saiteichingin.mhlw.go.jp/table/page_list_nationallist.php/point/chingin/enq/check/check/table/page_list_nationallist.html", checkedDate: "2026-12-15" },
  ],
};
