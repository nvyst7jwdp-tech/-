// ドコモSMTBネット銀行（prod-10-5）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// 数字はすべてドコモSMTBネット銀行の公式サイト（法人のお客さま・手数料・口座開設の流れ など）と
// dカード公式の「ドコモの銀行引落特典」のページで 2026-12-14 に確かめたもの。
// ほかの銀行の手数料・開設日数は公式を確かめていないので「要確認」とする。
import type { TrainingDeck } from "./trainingDeckTypes";

const D = "2026-12-14";

export const DOCOMO_SMTB_BANK_DECK: TrainingDeck = {
  productId: "prod-10-5",
  sources: [
    { id: "smtb-hojin", label: "ドコモSMTBネット銀行 法人のお客さま（公式）", url: "https://www.netbk.co.jp/contents/hojin/", checkedDate: D },
    { id: "smtb-charge", label: "ドコモSMTBネット銀行 法人 手数料・金利（公式）", url: "https://www.netbk.co.jp/contents/hojin/charge/", checkedDate: D },
    { id: "smtb-acct", label: "ドコモSMTBネット銀行 法人 お申込みから取引開始までの流れ（公式）", url: "https://www.netbk.co.jp/contents/account/hojin/", checkedDate: D },
    { id: "smtb-jigyou", label: "ドコモSMTBネット銀行 事業内容確認資料について（公式）", url: "https://www.netbk.co.jp/contents/account/jigyou-kakunin.html", checkedDate: D },
    { id: "smtb-program", label: "ドコモSMTBネット銀行 法人 優遇プログラム（公式）", url: "https://www.netbk.co.jp/contents/hojin/program/", checkedDate: D },
    { id: "smtb-card", label: "ドコモSMTBネット銀行 法人 デビットカード（公式）", url: "https://www.netbk.co.jp/contents/hojin/card/", checkedDate: D },
    { id: "smtb-lending", label: "ドコモSMTBネット銀行 事業性融資dayta（公式）", url: "https://www.netbk.co.jp/contents/hojin/lending/", checkedDate: D },
    { id: "smtb-kouko", label: "ドコモSMTBネット銀行 日本政策金融公庫の融資金返済の口座振替（公式）", url: "https://www.netbk.co.jp/contents/hojin/kouko_koufuri/", checkedDate: D },
    { id: "smtb-virtual", label: "ドコモSMTBネット銀行 振込入金専用口座（公式）", url: "https://www.netbk.co.jp/contents/hojin/virtual-account/", checkedDate: D },
    { id: "smtb-launch", label: "ドコモSMTBネット銀行×freee 会社設立（公式）", url: "https://www.netbk.co.jp/contents/hojin/launch/", checkedDate: D },
    { id: "smtb-cp-hojin", label: "ドコモSMTBネット銀行「法人さま向け円定期預金２ヵ月もので短期運用キャンペーン」実施のお知らせ（公式・2026年11月2日）", url: "https://www.netbk.co.jp/contents/company/press/2026/1102_006556.html", checkedDate: "2026-12-15" },
    { id: "smtb-acc-cond", label: "ドコモSMTBネット銀行 アプリで口座開設（申込の条件・公式）", url: "https://www.netbk.co.jp/contents/account-2/", checkedDate: "2026-12-15" },
    { id: "smtb-faq-name", label: "ドコモSMTBネット銀行 よくあるご質問：〔銀行名変更〕他行から振込する場合、銀行名はどうすればよいですか？（公式）", url: "https://help.netbk.co.jp/faq_detail.html?id=7676", checkedDate: "2026-12-15" },
    { id: "smtb-faq-hojin-ng", label: "ドコモSMTBネット銀行 よくあるご質問：〔法人口座〕開設できない会社や団体はありますか？（公式）", url: "https://help.netbk.co.jp/faq_detail.html?id=776", checkedDate: "2026-12-15" },
    { id: "smtb-top", label: "ドコモSMTBネット銀行 公式サイト（個人のお客さま）", url: "https://www.netbk.co.jp/contents/", checkedDate: D },
    { id: "smtb-docomo", label: "ドコモSMTBネット銀行 ドコモサービス利用特典（公式）", url: "https://www.netbk.co.jp/contents/lineup/docomo-benefits/", checkedDate: D },
    { id: "smtb-dacc", label: "ドコモSMTBネット銀行 dアカウント連携について（公式）", url: "https://www.netbk.co.jp/contents/lineup/daccount/", checkedDate: D },
    { id: "dcard-bank", label: "dカード ドコモの銀行引落特典（公式）", url: "https://dcard.docomo.ne.jp/st/dneobank_monex_benefits/index.html", checkedDate: D },
  ],
  summary: [
    "2026年8月3日に住信SBIネット銀行から名前が変わったネット銀行。法人口座は==代表者の運転免許証だけ==でオンライン申込でき、==最短翌日==から使える。",
    "他行宛振込は1件==100円==（税込）、口座維持手数料・ネットバンキング利用料は0円。審査があり、事業内容が分かる資料を求められることがある。",
    "個人口座は「ドコモの銀行」として、dアカウント連携と dカード引落でdポイントの特典がある（法人口座は対象外）。",
  ],
  toConfirm: [
    "法人の円定期預金キャンペーンの最新（2026年12月27日までの「2ヵ月もので短期運用キャンペーン」は法人だけが対象。そのあとは公式のお知らせで見る）",
    "このポータル経由で紹介するときの条件・特典（公式ページに書かれていない）",
    "メガバンクなど他の銀行の法人口座の手数料・開設日数（各銀行の公式を確かめていない）",
  ],
  checklist: [
    { id: "overview", label: "「住信SBIネット銀行が名前を変えた銀行。法人口座は免許証だけで最短翌日」と一言で言える", chapterId: "smtb-overview" },
    { id: "fit", label: "法人か個人か、免許証・スマホ・事業内容の資料があるかを確かめた", chapterId: "smtb-fit" },
    { id: "price", label: "振込手数料100円・維持費0円など、主な手数料を表で説明できる", chapterId: "smtb-cost" },
    { id: "flow", label: "オンライン開設の手順（申込→撮影→審査→初期設定→カード）を案内した", chapterId: "smtb-apply" },
    { id: "cautions", label: "言ってはいけないこと（必ず開設できる・法人もdポイント特典 など）を避けた", chapterId: "smtb-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "smtb-objections" },
  ],
  chapters: [
    // ===== 1 概要（どちらにも） =====
    {
      id: "smtb-overview",
      audience: "both",
      kind: "overview",
      title: "ドコモSMTBネット銀行をひと目で",
      shortLabel: "概要",
      conclusion: "旧・住信SBIネット銀行。法人口座はスマホと免許証で申し込め、振込手数料と維持費を抑えられる",
      keep: { kinds: ["overview"] },
      blocks: [
        {
          type: "kpis",
          items: [
            { value: "100", unit: "円", label: "他行宛振込手数料（1件・税込）", note: "振込金額にかかわらず。当行あては0円", sourceIds: ["smtb-charge"] },
            { value: "最短翌日", label: "法人口座が使えるまで", note: "オンライン申込・審査承認の場合", sourceIds: ["smtb-hojin", "smtb-acct"] },
            { value: "0", unit: "円", label: "口座維持手数料・ネットバンキング利用料", note: "月額基本料0円", sourceIds: ["smtb-hojin"] },
          ],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんな銀行？",
              items: [
                "2026年8月3日に「住信SBIネット銀行」から「ドコモSMTBネット銀行」に名前が変わった（商号：株式会社ドコモSMTBネット銀行）",
                "金融機関コードは0038。個人向けは「ドコモの銀行」という名前で案内している",
                "店頭に行かず、スマホ・パソコンで口座開設から振込まで済む",
                "法人口座は創業直後でも申し込める。必要な書類はオンラインなら代表者の運転免許証だけ",
              ],
              sourceIds: ["smtb-top", "smtb-hojin"],
            },
          ],
          right: [
            {
              type: "points",
              title: "法人口座の6つの特長（公式）",
              items: [
                "振込手数料を抑えられる（他行宛1件100円）",
                "申込から最短翌日に口座が使える",
                "振込・ATM・取引の承認までアプリでできる",
                "口座を開くとデビット付キャッシュカードがつく",
                "口座を使うだけで、条件を満たすと借入の条件が毎月届く（事業性融資dayta）",
                "生体認証・アプリでの取引承認・24時間365日の取引監視",
              ],
              sourceIds: ["smtb-hojin"],
            },
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "他の銀行から振り込んでもらうときは、新しい銀行名「ドコモSMTBネット銀行」を指定する。旧銀行名での振込の受付は2026年10月30日までで、今は旧銀行名で登録した振込先は登録し直す必要がある。振込のカナは「ﾄﾞｺﾓSMTBﾈﾂﾄ」か「ﾄﾞｺﾓｴｽｴﾑﾃｲ-ﾋﾞ-」。",
          sourceIds: ["smtb-top", "smtb-faq-name"],
        },
      ],
    },

    // ===== 2 お店：口座を使う毎日の流れ =====
    {
      id: "smtb-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "お店での使い方（入金から支払いまで）",
      shortLabel: "毎日の使い方",
      conclusion: "売上の入金・仕入れの振込・経費のカード払いを、アプリ1つで見られる",
      blocks: [
        {
          type: "steps",
          title: "お店のお金の流れ",
          steps: [
            { title: "売上が入る", body: "決済サービスや取引先からの入金を法人口座で受ける。取引先ごとに入金用の口座番号を分けることもできる（振込入金専用口座、手数料無料）" },
            { title: "仕入れ・家賃を払う", body: "アプリやパソコンから振込。他行あては1件100円（税込）。給与などまとめての総合振込もある" },
            { title: "経費をカードで払う", body: "デビット付キャッシュカードで、使ったその場で口座から引き落とし。残高の範囲で使える" },
            { title: "税金・保険料", body: "Pay-easy で税金を払える。社会保険料・国民年金保険料の口座振替、日本政策金融公庫の返済の口座振替にも使える" },
          ],
          sourceIds: ["smtb-hojin", "smtb-charge", "smtb-virtual", "smtb-kouko", "smtb-card"],
        },
        {
          type: "cards",
          title: "お店にとってうれしいところ",
          items: [
            { icon: "store", title: "銀行に行かなくてよい", body: "口座開設も振込も来店不要。営業中に窓口へ行く時間がいらない", sourceIds: ["smtb-hojin"] },
            { icon: "tablet", title: "アプリで承認", body: "残高・明細の確認、ほとんどの取引と承認をアプリでできる", sourceIds: ["smtb-hojin"] },
            { icon: "doc", title: "入金の照合がらく", body: "請求先ごとに専用の口座番号を割り当てられる（1口座あたり最大1,000口座）", sourceIds: ["smtb-virtual"] },
            { icon: "shield", title: "不正を防ぐしくみ", body: "生体認証、取引ごとのアプリでの確認、24時間365日の取引監視", sourceIds: ["smtb-hojin"] },
          ],
        },
      ],
    },

    // ===== 3 お店：手数料の一覧 =====
    {
      id: "smtb-cost",
      audience: "store",
      kind: "plans",
      title: "法人口座の手数料の一覧",
      shortLabel: "手数料の一覧",
      conclusion: "決まってかかる費用はなく、振込やATMを使った分だけ。開設した月と翌月は振込が月10回無料",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "主な手数料（法人口座・税込）",
          columns: ["項目", "金額", "補足"],
          rows: [
            { head: "口座維持手数料", cells: [{ text: "0円", tone: "good" }, "月額基本料0円"] },
            { head: "ネットバンキング利用料", cells: [{ text: "0円", tone: "good" }, "—"] },
            { head: "当行あて振込", cells: [{ text: "0円", tone: "good" }, "—"] },
            { head: "他行あて振込", cells: ["1件100円", "振込金額にかかわらず同じ"] },
            { head: "総合振込", cells: ["当行あて無料／他行あて一律145円", "初期登録料・月の基本料金は0円"] },
            { head: "組戻手数料", cells: ["880円", "振込を取り消すとき"] },
            { head: "ATM（預け入れ・引き出し）", cells: ["110円", "ゆうちょ銀行ATMは330円。残高照会は0円"] },
            { head: "証明書", cells: ["Webで見るなら0円", "郵送で頼むと1通880円"] },
            { head: "デビット付キャッシュカード", cells: ["新規開設時0円", "紛失・盗難での再発行は1,100円"] },
          ],
          checked: [{ label: "ドコモSMTBネット銀行", date: D }],
          sourceIds: ["smtb-charge", "smtb-hojin"],
          latestNotice: true,
          notes: ["総合振込の手数料は、毎月15日に前月の分を引き落とす", "提携サービス経由の口座は、使えるサービスや特典が一部違う場合がある"],
        },
        {
          type: "table",
          title: "開設してすぐの特典",
          columns: ["特典", "中身", "期間"],
          rows: [
            { head: "新規口座開設特典", cells: [{ text: "他行あて振込手数料が月10回まで無料", tone: "good" }, "口座開設日の当月と翌月"] },
          ],
          checked: [{ label: "ドコモSMTBネット銀行", date: D }],
          sourceIds: ["smtb-program"],
          notes: ["口座開設日は、申込内容が銀行のシステムに登録された日。開設完了メールが届いた日とは違う場合がある"],
        },
        {
          type: "note",
          tone: "info",
          body: "法人向けの円定期預金キャンペーンは時期ごとにある。2026年12月15日に確かめたものは「2ヵ月もので短期運用キャンペーン」（2026年12月27日のお預入れ手続き完了分まで。法人だけが対象で、個人・個人事業主は対象外。預入額が一定に達すると早く終わることがある）。金利は変わるので、商談の日に公式のお知らせで見る。",
          sourceIds: ["smtb-cp-hojin"],
        },
      ],
    },

    // ===== 4 お店：向いているお店 =====
    {
      id: "smtb-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "向いているお店・申し込める条件",
      shortLabel: "向いているお店",
      conclusion: "法人を作ったばかりのお店、振込が多いお店、窓口に行く時間がないお店に向く",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いているお店",
          items: [
            { icon: "clock", title: "法人を作ったばかり", body: "創業直後でも申し込め、最短翌日から使える", sourceIds: ["smtb-hojin"] },
            { icon: "yen", title: "仕入れ先への振込が多い", body: "他行あて1件100円。維持費も0円", sourceIds: ["smtb-charge"] },
            { icon: "phone", title: "スマホで済ませたい", body: "申込・本人確認・振込・承認までスマホで", sourceIds: ["smtb-hojin", "smtb-acct"] },
            { icon: "chart", title: "運転資金を早く借りたい", body: "条件を満たすと借入条件が毎月届き、最短当日に借りられる（審査あり）", sourceIds: ["smtb-lending"] },
          ],
        },
        {
          type: "cards",
          title: "合わないかもしれないお店",
          tone: "caution",
          items: [
            { icon: "store", title: "窓口で相談したい", body: "店頭の窓口での手続きを前提にしたい場合は合わない" },
            { icon: "x", title: "紙の通帳がほしい", body: "明細はアプリ・Webで見る形", sourceIds: ["smtb-hojin"] },
            { icon: "doc", title: "事業の中身を示す資料がない", body: "事業内容が分かる資料を1点以上求められる。用意できないと審査で止まることがある", sourceIds: ["smtb-jigyou"] },
            { icon: "users", title: "法人口座でdポイントを狙う", body: "ドコモの銀行引落特典は法人口座は対象外", sourceIds: ["dcard-bank"] },
            { icon: "x", title: "屋号の名前で口座がほしい", body: "個人の屋号などを使った名義では口座を作れない（個人口座の申込の条件）", sourceIds: ["smtb-acc-cond"] },
            { icon: "x", title: "法人にしていない個人事業主", body: "法人口座は法人登記のない名義・屋号の名義では開けない（公式のよくある質問）", sourceIds: ["smtb-faq-hojin-ng"] },
          ],
        },
        {
          type: "points",
          title: "オンライン開設の条件",
          items: [
            "法人の代表者が取引担当者になる",
            "代表者の運転免許証と顔を、スマホで撮影する（表・裏・顔写真・動画）",
            "銀行からのメール（netbk.co.jp）を受け取れること。撮影用のURLの有効期限は受け取ってから10日間",
            "審査があり、開設を見合わせる場合もある（理由は教えてもらえない）",
          ],
          sourceIds: ["smtb-hojin", "smtb-acct"],
        },
      ],
    },

    // ===== 5 お店：申込の流れ =====
    {
      id: "smtb-apply",
      audience: "store",
      kind: "flow",
      title: "申込から使い始めるまで",
      shortLabel: "申込〜開始",
      conclusion: "オンラインなら5〜10分の申込と撮影で、審査に通れば最短翌日から使える。カードは4〜5営業日で届く",
      keep: { kinds: ["flow"] },
      blocks: [
        {
          type: "steps",
          title: "オンライン口座開設（おすすめ）",
          steps: [
            { title: "申込", body: "規定に同意し、申込フォームに入力", who: "お店", days: "5〜10分" },
            { title: "撮影", body: "届いたメールのリンクから、代表者の運転免許証の表・裏、顔の写真・動画をスマホで撮る", who: "代表者", days: "その場" },
            { title: "審査", body: "銀行が審査。電話やメールで連絡が来ることがあり、つながらないと見合わせになる場合も", who: "銀行", days: "最短翌日に結果" },
            { title: "初期設定", body: "開設完了メールのあと、アプリ「法人口座 ドコモSMTBネット銀行」にユーザーネームと顔認証でログインし、スマート認証NEOを登録", who: "お店", days: "最短翌日" },
            { title: "カードが届く", body: "デビット付キャッシュカードを、法人の住所に転送不要の簡易書留で送る", who: "銀行", days: "4〜5営業日" },
          ],
          sourceIds: ["smtb-hojin", "smtb-acct"],
        },
        {
          type: "stepsPair",
          left: { title: "オンライン口座開設", steps: ["申込と撮影（5〜10分）", "審査（最短翌日）", "初期設定・利用開始", "カードが届く（4〜5営業日）"] },
          right: { title: "郵送口座開設", steps: ["申込と撮影（5〜10分）", "申込書と書類を郵送", "書類審査（4〜5営業日）", "カード・仮パスワードが届き、初期設定（5営業日）"] },
          sourceIds: ["smtb-hojin", "smtb-acct"],
        },
        {
          type: "points",
          title: "事業内容が分かる資料（求められたとき）",
          items: [
            "会社名（または店舗名・代表者名）と所在地、商品・サービスの具体的な中身、実際に事業をしていることが分かるもの",
            "使えるもの：事業計画書・会社概要説明書、取引の契約書、請求書・発注書・納品書、運営しているECサイト",
            "受け付けられないことが多いもの：定款、法人設立届出書、履歴事項全部証明書、公共料金の請求書、オフィスの賃貸契約書",
            "個人事業主から法人成りした場合は、個人事業主のときの資料でもよい",
            "銀行から届くメールに添付して返信する（8MBを超えるときは分けて送る）",
          ],
          sourceIds: ["smtb-jigyou"],
        },
      ],
    },

    // ===== 6 プラン・費用の比較（どちらにも） =====
    {
      id: "smtb-plans",
      audience: "both",
      kind: "plan_compare",
      title: "カードと特典を比べる",
      shortLabel: "カード・特典の比較",
      conclusion: "法人はデビットカード（0.8%〜1.0%）、店主さん個人は dカード引落特典。対象が違うので分けて話す",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        {
          type: "table",
          title: "法人のデビットカード",
          columns: ["項目", "デビットカード（Mastercard）", "プラチナデビットカード（Mastercard）"],
          rows: [
            { head: "年会費", cells: [{ text: "無料", tone: "good" }, "11,000円（税込）"] },
            { head: "ポイント還元率", cells: ["0.8%", "1.0%"] },
            { head: "使える金額", cells: ["残高の範囲。1回・1日1,000万円まで、1か月3億円までで設定", "同じ"] },
            { head: "ついてくるもの", cells: ["利用ごとのお知らせメール", "旅行保険・モバイル端末の保険・空港ラウンジ"] },
          ],
          checked: [{ label: "ドコモSMTBネット銀行", date: D }],
          sourceIds: ["smtb-card"],
          latestNotice: true,
          notes: ["ポイントは1,000円ごとに。1ポイント1円で現金に交換（500ポイント以上・100ポイント単位）", "利用先によって還元率が違う。Visa のデビットカードもある"],
        },
        {
          type: "table",
          title: "店主さん個人向け：ドコモの銀行引落特典（dカードの決済還元率への上乗せ）",
          lead: "個人口座を dカードの引落口座にし、dアカウント連携などの4つの条件を満たした月が対象",
          columns: ["dカードの種類", "特典を使う最初の1年", "2年目以降・前月の利用50万円以上"],
          rows: [
            { head: "dカード PLATINUM", cells: [{ text: "＋2.0%", tone: "good" }, "＋2.0%"] },
            { head: "dカード GOLD", cells: ["＋1.0%", "＋1.0%"] },
            { head: "dカード GOLD U", cells: ["＋1.0%", "＋1.0%"] },
            { head: "dカード", cells: ["＋0.25%", "＋0.25%"] },
          ],
          checked: [{ label: "dカード", date: D }],
          sourceIds: ["dcard-bank", "smtb-docomo"],
          latestNotice: true,
          notes: [
            "2年目以降は前月の利用額で率が下がる（PLATINUM：20万円以上50万円未満＋0.75%、10万円以上＋0.25%、10万円未満0%。GOLD・GOLD U：＋0.5%・＋0.25%・0%）",
            "対象は街でのd払い・dカードのスマホタッチ決済。上限は月3,000ポイント",
            "対象のカード番号は4363・5344・5365で始まるもの。法人口座・提携サービスの口座は対象外",
          ],
        },
        {
          type: "points",
          title: "個人口座のほかの特典（公式トップより）",
          items: [
            "「アプリでATM」を使うと、セブン銀行・ローソン銀行のATMの入出金が無料（対象支店のみ）",
            "「ことら送金」を使うと、1回10万円までの他行への送金が無料（対応する金融機関のみ）",
            "マネックス証券の条件達成で、さらに決済還元率が最大＋1.5%（上限は月500ポイント）",
            "預金残高などの条件達成で、dカードの年会費を半額または全額相当のdポイントで還元（1人1回）",
          ],
          sourceIds: ["smtb-top", "smtb-docomo"],
        },
      ],
    },

    // ===== 7 他との比較（どちらにも） =====
    {
      id: "smtb-compare",
      audience: "both",
      kind: "comparison",
      title: "ほかの銀行と比べる",
      shortLabel: "他行との比較",
      conclusion: "比べる軸は「開設の早さ・書類・振込手数料・窓口の有無」。他行の数字は公式で確かめてから話す",
      keep: { kinds: ["comparison"] },
      blocks: [
        {
          type: "table",
          title: "法人口座の比べ方",
          columns: ["項目", "ドコモSMTBネット銀行", "窓口のある銀行（メガバンク・信用金庫など）"],
          rows: [
            { head: "申込の方法", cells: ["オンライン（郵送も可）。来店不要", { text: "銀行ごとに違う（各銀行の公式で確かめる）", tone: "check" }] },
            { head: "オンラインの必要書類", cells: [{ text: "代表者の運転免許証だけ（登記簿謄本・印鑑証明書の郵送不要）", tone: "good" }, { text: "銀行ごとに違う（各銀行の公式で確かめる）", tone: "check" }] },
            { head: "使えるまで", cells: [{ text: "最短翌日", tone: "good" }, { text: "銀行ごとに違う（各銀行の公式で確かめる）", tone: "check" }] },
            { head: "他行あて振込", cells: ["1件100円（税込）", { text: "銀行ごとに違う（各銀行の公式で確かめる）", tone: "check" }] },
            { head: "維持費", cells: ["口座維持・ネットバンキングとも0円", { text: "銀行ごとに違う（各銀行の公式で確かめる）", tone: "check" }] },
            { head: "窓口での相談", cells: [{ text: "なし（問い合わせ窓口は平日9時〜17時）", tone: "muted" }, "あり"] },
          ],
          highlightCol: 1,
          checked: [{ label: "ドコモSMTBネット銀行", date: D }],
          sourceIds: ["smtb-hojin", "smtb-acct", "smtb-charge"],
          latestNotice: true,
          notes: ["他の銀行の数字は今回公式を確かめていない。比べるときは、その銀行の公式ページを一緒に開く"],
        },
        {
          type: "note",
          tone: "info",
          body: "「どちらが安いか」を言い切らず、お店の月の振込件数と、窓口が必要かどうかで話す。メインの銀行は残し、振込用に足す使い方もある（公式の導入事例にもある）。",
          sourceIds: ["smtb-hojin"],
        },
      ],
    },

    // ===== 8 強み（どちらにも） =====
    {
      id: "smtb-strengths",
      audience: "both",
      kind: "strengths",
      title: "ドコモSMTBネット銀行の強み",
      shortLabel: "強み",
      conclusion: "早く開けて、毎月の銀行の費用が少なく、お金の管理がアプリで済む",
      blocks: [
        {
          type: "strengths",
          items: [
            {
              what: "早く開ける",
              why: "オンラインなら書類は代表者の運転免許証だけ。登記簿謄本・印鑑証明書の郵送も捺印もいらず、最短翌日に開設",
              pitch: "「免許証とスマホがあれば、早ければ明日から口座が使えます」",
              evidence: "法人のお客さまのページ、取引開始までの流れのページ",
              sourceIds: ["smtb-hojin", "smtb-acct"],
            },
            {
              what: "銀行の費用を抑えられる",
              why: "他行あて振込は1件100円（税込）、当行あては0円。口座維持手数料・ネットバンキング利用料も0円",
              pitch: "「毎月の維持費はかからず、振込は1件100円です」",
              evidence: "手数料・金利のページ",
              sourceIds: ["smtb-charge", "smtb-hojin"],
            },
            {
              what: "アプリで管理できる",
              why: "残高・明細の確認から振込、取引の承認までアプリでできる。デビットカードは使うたびにメールが届く",
              pitch: "「営業の合間に、スマホで振込や残高の確認ができます」",
              evidence: "法人のお客さまのページ、デビットカードのページ",
              sourceIds: ["smtb-hojin", "smtb-card"],
            },
            {
              what: "資金の手当てがしやすい",
              why: "条件を満たすと借入条件（50万円〜3,000万円）が毎月届き、決算書の提出なしで最短当日に借りられる（審査あり・運転資金のみ）",
              pitch: "「口座を使っていると、借りられる条件が毎月届くことがあります」",
              evidence: "事業性融資daytaのページ",
              sourceIds: ["smtb-lending"],
            },
          ],
        },
      ],
    },

    // ===== 9 営業：商談の流れ =====
    {
      id: "smtb-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "法人か個人かを先に分け、法人なら振込の件数、個人なら dカードの種類を聞いてから話す",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "最初の一言", body: "法人を作ったばかりか、銀行の手間に困っていないかを聞く", say: "「法人口座、窓口に行かずにスマホで作れる銀行があるのでご紹介させてください」" },
            { title: "分ける", body: "法人口座の話か、店主さん個人の口座の話か", say: "「お店の法人口座のお話ですか、それともご自身の口座ですか」" },
            { title: "悩みを聞く", body: "法人なら月の振込件数・入金の照合・開設を急ぐか。個人なら dカード・d払いを使うか", say: "「仕入れ先への振込は月に何件くらいありますか」" },
            { title: "表で見せる", body: "手数料の表と開設の手順を見せる。事業内容の資料を求められることも伝える", say: "「維持費は0円、他行への振込は1件100円です。審査で事業の資料をお願いされることがあります」" },
            { title: "申込", body: "免許証・スマホ・メールを確かめ、その場で申込フォームへ", say: "「免許証とスマホがあれば、今10分ほどで申し込めます」" },
          ],
        },
      ],
    },

    // ===== 10 営業：場面ごとの一言 =====
    {
      id: "smtb-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "早さと手数料は表を見せて言う。審査があることは必ず添える",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "法人を作ったばかり", line: "「創業直後でも申し込めます。オンラインなら免許証だけで、最短翌日から使えます」", point: "審査があり、見合わせもあると添える" },
            { scene: "名前を聞いたことがないと言われた", line: "「住信SBIネット銀行が、2026年8月に名前を変えた銀行です」", point: "取引先には、振込先の銀行名を新しい名前で登録し直してもらう" },
            { scene: "振込が多い", line: "「他の銀行への振込は金額に関係なく1件100円です。開設した月と翌月は月10回まで無料です」", point: "総合振込は他行あて145円" },
            { scene: "入金の照合が大変", line: "「取引先ごとに入金用の口座番号を無料で分けられます」", point: "振込入金専用口座" },
            { scene: "店主さん個人の話になった", line: "「dカードの引落口座にすると、d払いの還元率が上がる特典があります。お店の法人口座は対象外です」", point: "法人と個人を混ぜない" },
            { scene: "締め", line: "「免許証とスマホ、メールが受け取れれば、今日このまま申し込めます」", point: "撮影用のURLの期限は10日" },
          ],
        },
      ],
    },

    // ===== 11 営業：断り文句と返し方 =====
    {
      id: "smtb-objections",
      audience: "sales",
      kind: "objections",
      title: "断り文句と返し方",
      shortLabel: "断り文句",
      conclusion: "否定せずに受け止め、公式の手数料と手順で返す。審査の結果は約束しない",
      keep: { kinds: ["objections"] },
      blocks: [
        {
          type: "objections",
          items: [
            {
              say: "もうメインの銀行があるから。",
              answer: "メインの銀行はそのままで、振込用に足して使う方もいます。他行への振込は1件100円、維持費は0円なので、持っておくだけで費用はかかりません。",
              check: "月の振込件数",
              sourceIds: ["smtb-charge", "smtb-hojin"],
            },
            {
              say: "ネット銀行は不安。",
              answer: "生体認証でログインし、取引ごとにアプリで確認してから実行します。24時間365日、不審な取引を見張るしくみもあります。",
              check: "スマホの機種が対応しているか",
              sourceIds: ["smtb-hojin", "smtb-top"],
            },
            {
              say: "登記簿や印鑑証明を取りに行く時間がない。",
              answer: "オンライン開設なら、登記簿謄本・印鑑証明書・本人確認書類の郵送も捺印もいりません。代表者の運転免許証と顔をスマホで撮るだけです。",
              check: "運転免許証があるか（オンラインの書類は免許証だけ）",
              sourceIds: ["smtb-acct"],
            },
            {
              say: "名前が変わったって、別の銀行になったの？",
              answer: "住信SBIネット銀行が2026年8月3日に名前を変えた銀行です。他の銀行から振り込んでもらうときは、新しい名前を指定してもらいます。",
              check: "取引先の振込先登録を新しい名前に変えてもらう",
              sourceIds: ["smtb-top"],
            },
            {
              say: "法人口座でもdポイントがたまるの？",
              answer: "ドコモの銀行引落特典は法人口座は対象外です。法人のデビットカードは、利用額に応じて0.8%（プラチナは1.0%）のポイントが現金に交換できる形でたまります。",
              check: "法人と個人の特典を混ぜない",
              sourceIds: ["dcard-bank", "smtb-card"],
            },
            {
              say: "すぐ借りられるならお金を借りたい。",
              answer: "事業性融資daytaは、法人口座を一定期間使うなどの条件を満たした方に借入条件が届く形です。審査があり、運転資金だけに使えます。事務取扱手数料は契約金額の2.2%（税込）です。",
              check: "「必ず借りられる」とは言わない",
              sourceIds: ["smtb-lending"],
            },
            {
              say: "審査に落ちたら困る。",
              answer: "審査があり、見合わせになる場合もあります。理由は教えてもらえないので、事業の中身が分かる資料（事業計画書や請求書など）を先に用意しておくと安心です。",
              check: "受け付けられない資料（定款など）を避ける",
              sourceIds: ["smtb-acct", "smtb-jigyou"],
            },
            {
              say: "窓口で相談したい。",
              answer: "ネット銀行なので窓口はありません。問い合わせ窓口は平日9時〜17時です。窓口での相談が欠かせないなら、今の銀行と使い分けるのがおすすめです。",
              check: "無理にすすめない",
              sourceIds: ["smtb-hojin"],
            },
          ],
        },
      ],
    },

    // ===== 12 営業：言ってはいけないこと =====
    {
      id: "smtb-donts",
      audience: "sales",
      kind: "donts",
      title: "聞いてはいけない・言ってはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "審査の結果や借入を約束しない。法人と個人の特典を混ぜない",
      blocks: [
        {
          type: "donts",
          items: [
            { text: "「必ず翌日に開けます」「審査は通ります」", why: "最短翌日で、審査があり見合わせもある", instead: "「審査に通れば、最短翌日から使えます」" },
            { text: "「振込はずっと無料です」", why: "他行あては1件100円。無料は当行あてと、開設月・翌月の月10回まで", instead: "「他行あては1件100円、最初の2か月は月10回無料です」" },
            { text: "「法人口座でもdポイントの特典があります」", why: "ドコモの銀行引落特典は法人口座は対象外", instead: "「法人はデビットカードのポイント、個人は dカード引落特典です」" },
            { text: "「融資が受けられます」と約束する", why: "dayta は条件を満たした法人に案内が届き、審査がある", instead: "「条件を満たすと借入の条件が届くことがあります」" },
            { text: "「一番安い銀行です」「No.1の銀行です」", why: "他行と比べた根拠がない", instead: "「手数料はこの表のとおりです」と事実で話す" },
            { text: "暗証番号・パスワード・撮影画面を代わりに入力する", why: "本人確認と口座の安全のため、本人が操作する", instead: "画面の場所を教えるだけにする" },
          ],
        },
      ],
    },

    // ===== 13 営業：商談前の確認リスト =====
    {
      id: "smtb-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "免許証・スマホ・メール・事業の資料の4つがそろうかを確かめてから申込へ",
      blocks: [
        {
          type: "checklist",
          groups: [
            {
              title: "オンライン開設に必要なもの",
              items: [
                "代表者の運転免許証",
                "撮影できるスマートフォン（対応機種か）",
                "netbk.co.jp からのメールを受け取れるメールアドレス",
                "携帯電話番号の登録",
              ],
            },
            {
              title: "審査で求められることがあるもの",
              items: [
                "事業内容が分かる資料1点以上（事業計画書・契約書・請求書・ECサイトなど）",
                "登記上の住所あての郵便を受け取れるか（カードは転送不要の簡易書留）",
              ],
            },
            {
              title: "お客さまに聞くこと",
              items: [
                "法人口座か、店主さん個人の口座か",
                "月の振込件数と、入金の照合の手間",
                "個人なら dカードの種類と番号（4363・5344・5365で始まるか）",
                "窓口での相談が必要か",
              ],
            },
            {
              title: "行く前に公式で最新を確認",
              items: ["手数料・金利のページ", "新規口座開設特典が続いているか", "ドコモの銀行引落特典の条件"],
            },
          ],
        },
      ],
    },
  ],
};
