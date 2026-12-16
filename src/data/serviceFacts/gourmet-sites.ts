import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "料金は「月額の掲載料」と「来店人数ごとの手数料」の組み合わせ。口コミはステマ規制と各サイトの決まりの両方を守る。",
  groups: [
    {
      title: "料金のしくみ（各社公式）",
      rows: [
        { label: "食べログ", value: "店舗会員は無料。食べログPRは月額 10,000円〜100,000円（税抜）の4プラン。ネット予約は固定費0円で、ディナー 200円・ランチ 100円（税抜）×来店人数", sourceIds: ["tabelog-pr", "tabelog-net"] },
        { label: "ホットペッパーグルメ", value: "掲載料無料のネット予約プランは、夕食 ポイント付与料50ポイント＋手数料150円（税抜）、昼 10ポイント＋40円（税抜）を来店人数ぶん。月額の有料プランは見積", sourceIds: ["hotpepper"] },
        { label: "楽天ぐるなび", value: "販促プランはベーシック 33,000円／月・ライト 11,000円／月・スタート 0円／月。スタートのネット予約は ランチ41円・ディナー205円×予約人数（税込・税抜の記載なし）", sourceIds: ["gnavi"] },
        { label: "Retty", value: "無料のお店会員でページを編集できる。ネット予約や上位掲載は有料のお店会員で、料金は相談で案内", sourceIds: ["retty"] },
        { label: "キャンセルの扱い", value: "食べログ・ホットペッパーグルメとも、来店しなかった人数ぶんの人数ごとの料金はかからない（ホットペッパーはお店が管理画面でキャンセル処理をする）", sourceIds: ["tabelog-net", "hotpepper"] },
      ],
    },
    {
      title: "契約の決まり（各社公式）",
      rows: [
        { label: "食べログPR", value: "6か月または12か月。途中解約はできず、手続きをしないと同じ長さで自動延長", sourceIds: ["tabelog-special"] },
        { label: "食べログネット予約", value: "利用・解約は1か月単位", sourceIds: ["tabelog-net"] },
        { label: "ホットペッパーグルメ（ネット予約プラン）", value: "最低契約期間なし。解約費用なし", sourceIds: ["hotpepper"] },
        { label: "楽天ぐるなび", value: "年間契約で自動更新。途中解約の違約金はかからない（公式のよくある質問）", sourceIds: ["gnavi"] },
      ],
    },
    {
      title: "制度・決まり（ステルスマーケティング規制）",
      rows: [
        { label: "いつから", value: "令和5年（2023年）10月1日から、ステルスマーケティング（広告なのに広告と分からないようにすること）は景品表示法違反", sourceIds: ["caa"] },
        { label: "だれが対象", value: "商品・サービスを出している事業者（広告主＝お店）。頼まれて投稿した人（インフルエンサーなど）は原則として対象外", sourceIds: ["caa", "caa-faq"] },
        { label: "違反したとき", value: "消費者庁が「措置命令」（行政処分）を出す。違反のおそれがある段階でも「指導」がある", sourceIds: ["caa-faq"] },
        { label: "口コミの条件に割引（消費者庁Q&A Q6）", value: "内容を指示せず、口コミを書くことを条件に割引するだけなら、ふつうは告示違反にならない。ただし「星5」を付けることを条件にすると「事業者の表示」になり、広告と分かるようにしないと違反", sourceIds: ["caa-faq"] },
        { label: "スタッフの投稿", value: "スタッフが自分のSNSで感想を書くだけで直ちに違反ではない。お店の宣伝として投稿するなら「広告」「PR」などと分かるように書く", sourceIds: ["caa-faq"] },
        { label: "サイトの決まりは別", value: "法律で問題がなくても、サイトの決まりで禁止のことがある（例：Google は口コミと引きかえの割引・無料サービスを禁止）", sourceIds: ["google-policy"] },
      ],
    },
    {
      title: "点数・並び順",
      rows: [
        { label: "食べログの点数", value: "ユーザーの評価・口コミから出す。単純な平均ではない。有料サービスを使っているかは点数に影響しない", sourceIds: ["tabelog-policy", "tabelog-pr"] },
        { label: "食べログの優先表示", value: "食べログPR（ベーシック以上）は標準検索で優先表示。特定の順位は保証されない", sourceIds: ["tabelog-special"] },
        { label: "ホットペッパーの並び順", value: "掲載後にネット予約の設定をやめると、設定しているお店より検索の表示順位が下がる", sourceIds: ["hotpepper"] },
      ],
    },
  ],
  toConfirm: [
    "公正取引委員会の「飲食店ポータルサイトに関する取引実態調査」（2020年）：公正取引委員会のページがこちらからの読み込みを断り（403）、中身を確かめられなかった。",
    "一休.comレストランの手数料：一休のサイトがこちらからの読み込みを断り、確かめられなかった。",
    "各サイトの月額の有料プランの中身：ホットペッパー・Retty は見積の形で、公式に金額の記載なし。",
  ],
  sources: [
    { id: "tabelog-pr", label: "食べログPRのご案内（食べログ公式・店舗向け）", url: "https://owner.tabelog.com/home/pr/", checkedDate: "2026-12-15" },
    { id: "tabelog-net", label: "食べログネット予約（食べログ公式・店舗向け）", url: "https://owner.tabelog.com/home/net_reservation/", checkedDate: "2026-12-15" },
    { id: "tabelog-special", label: "食べログPRサービスに関する特記事項", url: "https://tabelog.com/help/special_instructions_for_pr_service/", checkedDate: "2026-12-15" },
    { id: "tabelog-policy", label: "口コミ・ランキングに対する取り組み（食べログ）", url: "https://tabelog.com/help/policy/", checkedDate: "2026-12-15" },
    { id: "hotpepper", label: "ネット予約プラン（掲載料無料）｜ホットペッパーグルメ（公式）", url: "https://www.hotpepper.jp/lcp_keisai/", checkedDate: "2026-12-15" },
    { id: "gnavi", label: "ぐるなび掲載・ネット予約利用のご案内（ぐるなびPRO 公式）", url: "https://lp.pro.gnavi.co.jp/kamei/", checkedDate: "2026-12-15" },
    { id: "retty", label: "Retty 飲食店の集客サービスのご案内（お店会員・公式）", url: "https://omise.retty.me/", checkedDate: "2026-12-15" },
    { id: "caa", label: "令和5年10月1日からステルスマーケティングは景品表示法違反となります（消費者庁）", url: "https://www.caa.go.jp/policies/policy/representation/fair_labeling/stealth_marketing/", checkedDate: "2026-12-15" },
    { id: "caa-faq", label: "ステルスマーケティングに関するQ&A（消費者庁）", url: "https://www.caa.go.jp/policies/policy/representation/fair_labeling/faq/stealth_marketing/", checkedDate: "2026-12-15" },
    { id: "google-policy", label: "マップユーザーの投稿コンテンツに関するポリシー（Google 公式）", url: "https://support.google.com/contributionpolicy/answer/7400114?hl=ja", checkedDate: "2026-12-15" },
  ],
};
