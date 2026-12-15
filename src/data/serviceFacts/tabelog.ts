import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "店舗会員は無料。有料の食べログPRは月1万円〜（税抜）、ネット予約は来店人数ごとの料金だけ。",
  groups: [
    {
      title: "料金・手数料",
      rows: [
        { label: "店舗会員（ページの編集）", value: "無料。営業時間・メニュー・コースなどを編集でき、ユーザーによる店舗情報の編集を止めることもできる", sourceIds: ["reg"] },
        { label: "食べログPR ライト", value: "月額固定費 10,000円（税抜）。表現力アップ（会員店舗ページ）", sourceIds: ["pr"] },
        { label: "食べログPR ベーシック", value: "月額固定費 25,000円（税抜）。ライトの内容＋標準検索で優先表示・近隣店ページバナー", sourceIds: ["pr"] },
        { label: "食べログPR プレミアム5", value: "月額固定費 50,000円（税抜）。ベーシックの内容＋トップページバナー・ゴールデンタイム強化（週7枠）・サポートサービス", sourceIds: ["pr"] },
        { label: "食べログPR プレミアム10", value: "月額固定費 100,000円（税抜）。プレミアム5の内容で、ゴールデンタイム強化が週14枠", sourceIds: ["pr"] },
        { label: "ネット予約の固定費・導入費", value: "0円", sourceIds: ["net"] },
        { label: "ネット予約の人数ごとの料金", value: "ディナー 200円×ネット予約人数、ランチ 100円×ネット予約人数（税抜）", sourceIds: ["net"] },
        { label: "ランチ・ディナーの分け方", value: "予約の時間帯で分ける。ランチ 6:00〜15:59、ディナー 16:00〜翌5:59", sourceIds: ["net"] },
        { label: "来なかった人の料金", value: "かからない（ネット予約をして実際に来店した人数が対象）", sourceIds: ["net"] },
        { label: "自社サイト・SNSからの予約", value: "専用のリンクから受けたネット予約は、人数ごとの料金がかからない（従量料金無料）", sourceIds: ["net"] },
      ],
    },
    {
      title: "契約・解約",
      rows: [
        { label: "食べログPRの期間", value: "6か月または12か月。期間中の途中解約はできない（決められたプランの切り替えだけ例外）", sourceIds: ["special"] },
        { label: "食べログPRの更新", value: "決められた期間中に継続停止の手続きをしないと、同じ長さ（6か月または12か月）で自動で延長される", sourceIds: ["special"] },
        { label: "食べログPRの日割り", value: "日割り・月割りはしない", sourceIds: ["special"] },
        { label: "同じお店で複数プラン", value: "申し込めない", sourceIds: ["special"] },
        { label: "ネット予約の利用・解約", value: "1か月単位", sourceIds: ["net"] },
        { label: "ネット予約とPRの関係", value: "ネット予約だけなら、有料のPRサービスへの登録はいらない", sourceIds: ["net"] },
      ],
    },
    {
      title: "始め方・必要なもの",
      rows: [
        { label: "店舗会員の前提", value: "お店の情報が食べログにすでに載っていること（店名・電話番号で検索して確かめる）", sourceIds: ["entry"] },
        { label: "必要なもの", value: "営業許可証の画像", sourceIds: ["entry"] },
        { label: "登録の流れ", value: "申込フォーム → 食べログの審査（お店の電話番号に電話がある）→ 本登録用メールから初回ログイン", sourceIds: ["entry"] },
        { label: "まとめて登録", value: "5店舗以上をまとめて登録するときは問い合わせから", sourceIds: ["entry"] },
        { label: "ネット予約の始め方", value: "問い合わせ → 契約 → 初期設定。始める前はスタッフが電話で設定を手伝い、使い始めてからも専用の電話窓口が無料で対応", sourceIds: ["net"] },
      ],
    },
    {
      title: "しくみ・仕様",
      rows: [
        { label: "点数と有料サービス", value: "有料サービスを使っているかどうかは、点数やランキングに影響しない", sourceIds: ["pr", "policy"] },
        { label: "点数の出し方", value: "ユーザーの評価・口コミをもとに出す。単純な平均ではなく、食べ歩きの経験が多い人の影響を大きくする考え方", sourceIds: ["policy"] },
        { label: "口コミへの返信", value: "お礼・補足・改善の報告・事実と違う情報の訂正だけ載せられる。食べログが先に確かめて同意したものに限る", sourceIds: ["rules"] },
        { label: "優先表示", value: "PR（ベーシック以上）は標準検索で優先表示。同じ順位の中の並びは食べログの基準で変わり、特定の順位は保証されない", sourceIds: ["special"] },
        { label: "効果", value: "集客効果を約束・保証するサービスではない（特記事項）", sourceIds: ["special"] },
        { label: "予約台帳", value: "ネット予約を使うと、オンライン予約台帳「食べログノート」を無料で使える（電話予約・ウォークインもまとめられる）", sourceIds: ["net"] },
        { label: "キャンセル料", value: "食べログノートの操作でキャンセル料を請求できる（別の規約への同意が必要。回収はお店が行う）", sourceIds: ["net"] },
        { label: "海外からの予約", value: "ネット予約の契約だけで、店舗情報の自動翻訳や海外の提携メディア（美団/大衆点評・OpenRice など）との連携が無料で始まる", sourceIds: ["net"] },
      ],
    },
    {
      title: "規模（公式の数字）",
      rows: [
        { label: "月間利用者数", value: "約9,319万人（2026年9月時点。ブラウザ単位で数えたもの）", sourceIds: ["pr"] },
        { label: "掲載店舗数", value: "90万店舗（2026年9月時点）", sourceIds: ["pr"] },
        { label: "ネット予約の契約店舗", value: "75,000店舗以上（2024年6月時点）", sourceIds: ["net"] },
      ],
    },
  ],
  notes: [
    { text: "店舗会員の規約では、虚偽の情報の登録や、消費者の判断をあやまらせるおそれのある行為が禁止されている。", sourceIds: ["rules"] },
    { text: "食べログは、ランキングや口コミを不正に操作する提案をする業者（やらせ業者）の通報窓口を置いている。", sourceIds: ["policy"] },
  ],
  toConfirm: [
    "店舗ページそのものを消せるか：店舗会員の規約に、お店の申し出で店舗ページを消す決まりは書かれていない（公式に記載なし）。",
    "食べログPRの支払い方法・申込みの細かい条件：料金表のほかは資料ダウンロード・問い合わせでの案内（公式ページに記載なし）。",
    "キャンペーンや代理店経由の条件：代理店ごとに違うので、見積と契約書で確かめる。",
  ],
  sources: [
    { id: "pr", label: "食べログPRのご案内（食べログ公式・店舗向け）", url: "https://owner.tabelog.com/home/pr/", checkedDate: "2026-12-15" },
    { id: "net", label: "食べログネット予約（食べログ公式・店舗向け）", url: "https://owner.tabelog.com/home/net_reservation/", checkedDate: "2026-12-15" },
    { id: "special", label: "食べログPRサービスに関する特記事項", url: "https://tabelog.com/help/special_instructions_for_pr_service/", checkedDate: "2026-12-15" },
    { id: "rules", label: "食べログ店舗会員規約", url: "https://tabelog.com/help/owner_rules/", checkedDate: "2026-12-15" },
    { id: "entry", label: "店舗会員（無料）登録案内", url: "https://owner.tabelog.com/owner_info/entry_flow", checkedDate: "2026-12-15" },
    { id: "reg", label: "食べログ店舗会員登録（無料）", url: "https://owner.tabelog.com/home/registration/", checkedDate: "2026-12-15" },
    { id: "policy", label: "口コミ・ランキングに対する取り組み（食べログ）", url: "https://tabelog.com/help/policy/", checkedDate: "2026-12-15" },
  ],
};
