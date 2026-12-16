// USEN PAY（prod-3-4）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// 数字はすべて USEN の公式ページ（USEN PAY・料金・導入の流れ・よくある質問・スペック・USEN PAY+）で 2026-12-14 に確かめたもの。
// 他社（Airペイ・Square・STORES 決済など）の公式ページはこの作業では開けなかったので、数字は書かず「確かめること」だけを並べる。
import type { TrainingDeck } from "./trainingDeckTypes";

const D = "2026-12-14";

export const USEN_PAY_DECK: TrainingDeck = {
  productId: "prod-3-4",
  sources: [
    { id: "up-top", label: "USEN PAY サービス紹介（公式）", url: "https://usen.com/service/payment/u-pay/", checkedDate: D },
    { id: "up-price", label: "USEN PAY シリーズ 料金（公式）", url: "https://usen.com/service/payment/price/", checkedDate: D },
    { id: "up-flow", label: "USEN PAY 導入・審査の流れ（公式）", url: "https://usen.com/service/payment/flow/", checkedDate: D },
    { id: "up-faq", label: "USEN PAY よくある質問（公式）", url: "https://usen.com/service/payment/faq/", checkedDate: D },
    { id: "up-spec", label: "USEN PAY 決済種類・スペック（公式）", url: "https://usen.com/service/payment/spec/", checkedDate: D },
    { id: "up-plus", label: "USEN PAY+ サービス紹介（公式）", url: "https://usen.com/service/payment/u-pay/plus.html", checkedDate: D },
    { id: "up-kiyaku", label: "USEN PAYシリーズ加盟店規約（2026年11月16日改訂）", url: "https://usen.com/service/payment/agreement/pdf/upaykameitenkiyaku.pdf", checkedDate: "2026-12-15" },
    { id: "up-plus-terms", label: "USEN PAY+（レジ機能）利用規約（2026年6月版）", url: "https://usen.com/service/payment/agreement/pdf/usenpayplus_terms.pdf", checkedDate: "2026-12-15" },
    { id: "up-next-terms", label: "USEN PAY 翌日入金サービス利用規約", url: "https://usen.com/service/payment/agreement/pdf/usen_term_0720.pdf", checkedDate: "2026-12-15" },
  ],
  summary: [
    "カード・電子マネー・コード決済の==約70種==を1台で受けられ、端末はレンタルで0円。",
    "月額利用料は==決済額で変わる==（月50万円以上で0円、少ない月は1,980円・3,980円。納品月を含む3か月目までは0円）。",
    "手数料・審査・入金は商談の前に==公式ページで最新==を確かめ、分からないことは「確認してお返事します」。",
  ],
  toConfirm: [
    "翌日入金サービスの上乗せ料率（2026年11月1日から有料。料金ページ・よくある質問・翌日入金サービス利用規約のどれにも率は書かれていない＝公式に記載なし）",
    "USEN PAY+ の初期費用の内訳（料金ページは「30,000円〜」だけで、販売・レンタルの別は公式に記載なし）",
    "中小企業特別料率の具体的な率（料金ページの画像にも率は書かれていない＝公式に記載なし）と、今も受け付けているか（予告なく変更・終了あり）",
    "電子マネーの審査が今どのくらいかかっているか（公式は「約2か月」、混みぐあいでさらに延びることあり）",
    "Airペイ・Square・STORES 決済など他社の手数料・入金・費用（今回は公式ページを確かめられなかった）",
  ],
  checklist: [
    { id: "overview", label: "USEN PAY を「約70種を1台で、端末0円、手数料は払い方ごと」と一言で言える", chapterId: "up-overview" },
    { id: "fit", label: "お店の業種・申込の条件・Wi-Fi の有無を確かめ、合うかを判断した", chapterId: "up-fit" },
    { id: "price", label: "手数料の表と、月額利用料が決済額で変わる条件を説明できる", chapterId: "up-cost" },
    { id: "flow", label: "申込から使い始めるまでの手順・審査の日数・準備する書類を案内した", chapterId: "up-apply" },
    { id: "cautions", label: "言ってはいけないこと（一番安い・すぐ使える・月額ずっと0円 など）を避けた", chapterId: "up-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "up-objections" },
  ],
  chapters: [
    // ===== 1 概要（どちらにも） =====
    {
      id: "up-overview",
      audience: "both",
      kind: "overview",
      title: "USEN PAY をひと目で",
      shortLabel: "概要",
      conclusion: "カード・電子マネー・コード決済の約70種を1台で受けられる、USEN のキャッシュレス決済端末",
      keep: { kinds: ["overview"] },
      blocks: [
        {
          type: "kpis",
          items: [
            { value: "約70", unit: "種", label: "1台で受けられる決済ブランド", note: "カード・電子マネー・コード決済の合計", sourceIds: ["up-price", "up-plus"] },
            { value: "2.99", unit: "%", label: "Visa・Mastercard の決済手数料率", note: "ほかのカードは3.24%。適用には条件あり", sourceIds: ["up-price", "up-faq"] },
            { value: "0", unit: "円", label: "端末代（レンタル）・初期費用", note: "月額利用料は決済額で変わる", sourceIds: ["up-top", "up-price"] },
          ],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんなサービス？",
              items: [
                "USEN が出している、お店向けのキャッシュレス決済端末（機械はレンタル）",
                "クレジットカード（タッチ決済も）・交通系などの電子マネー・PayPay などのコード決済を、1台でまとめて受けられる",
                "レシートを出すプリンタが端末に入っていて、ほかの機械を足さなくてよい",
                "お店で用意するのは Wi-Fi だけ。設置や審査の書類の確認も USEN が手伝う",
                "USEN のレジ（USENレジTAB FOOD）とつなぐと、レジで入れた金額がそのまま端末に送られる",
              ],
              sourceIds: ["up-top", "up-spec", "up-faq"],
            },
          ],
          right: [
            {
              type: "cards",
              title: "使える払い方",
              items: [
                { icon: "yen", title: "クレジットカード", body: "Visa・Mastercard・JCB・American Express・Diners Club・Discover。分割・リボ・ボーナス払いにも対応（業種による）", sourceIds: ["up-spec", "up-faq"] },
                { icon: "phone", title: "タッチ決済", body: "タッチ決済のマークがあるカードや、Apple Pay・Google Pay のスマホをかざすだけ。暗証番号やサインがいらない", sourceIds: ["up-spec"] },
                { icon: "check", title: "電子マネー", body: "交通系・QUICPay・iD・nanaco・WAON・楽天Edy など。PiTaPa は使えない", sourceIds: ["up-price", "up-spec"] },
                { icon: "menu", title: "コード決済", body: "国内のコード決済と、訪日のお客さんが使う Alipay+・WeChat Pay。読み取ると種類を自動で見分ける", sourceIds: ["up-faq", "up-price"] },
              ],
            },
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "使えないもの：銀行のキャッシュカードと一体の J-Debit、Visa ギフトカード、PiTaPa。お客さんに聞かれたら正直に伝える。",
          sourceIds: ["up-spec", "up-top"],
        },
      ],
    },

    // ===== 2 お店：会計から入金まで =====
    {
      id: "up-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "会計してから、売上を受け取るまで",
      shortLabel: "会計〜入金",
      conclusion: "金額を入れて、カードやスマホを読ませるだけ。入金はカードが月2回、電子マネー・コードが月1回",
      blocks: [
        {
          type: "steps",
          title: "会計の流れ（1回のお会計）",
          steps: [
            { title: "金額を入れる", body: "端末の画面で金額を入れる。USENレジTAB FOOD とつないでいれば、レジの金額がそのまま送られて打ち間違いがない" },
            { title: "払い方に合わせて読む", body: "カードは差す・こする・かざす、電子マネーはタッチ、コード決済は読み取る（種類は自動で見分ける）" },
            { title: "レシートを渡す", body: "端末に入っているプリンタからそのまま出す（用紙の幅は58mm）" },
            { title: "売上は自動で記録", body: "カード情報はお店に残らず、送るデータは暗号化される（PCI DSS に準拠）" },
          ],
          sourceIds: ["up-top", "up-spec", "up-faq"],
        },
        {
          type: "table",
          title: "入金のタイミング（ふつうの場合）",
          columns: ["払い方", "対象の売上", "振り込まれる日"],
          rows: [
            { head: "カード決済", cells: ["1日〜15日", "その月の末日"] },
            { head: "カード決済", cells: ["16日〜月末", "翌月15日"] },
            { head: "電子マネー・コード決済", cells: ["1日〜月末", "翌月末"] },
            { head: "振込日が休みの日", cells: ["—", "月末払いは前の営業日、15日払いは次の営業日"] },
            { head: "振込手数料", cells: ["1回ごと", "みずほ銀行・ドコモSMTBネット銀行は無料、ほかは180円（税別）"] },
          ],
          checked: [{ label: "USEN", date: D }],
          sourceIds: ["up-faq", "up-price"],
          latestNotice: true,
          notes: ["振り込まれるのは、決済額から手数料と消費税を引いた金額", "振込先は国内の銀行・信用金庫（ネット銀行・ゆうちょ銀行もよい）"],
        },
        {
          type: "points",
          title: "翌日入金サービス（申込が必要）",
          items: [
            "カード決済と交通系電子マネーの売上を、決済の次の日に振り込む（土日祝も振り込む）",
            "申し込めるのは飲食業（一部対象外あり）と不動産業だけ",
            "振込先はドコモSMTBネット銀行（USEN支店・法人第一支店または新しく開く口座）だけ。今の口座は使えない",
            "交通系以外の電子マネー（iD・nanaco・WAON・QUICPay・楽天Edy）とコード決済は対象外で、月1回のまま",
            "2026年11月1日から有料。カード決済の手数料率に、USEN が別に決める率が上乗せされる（率は要確認・公式に記載なし）",
            "翌日入金サービスだけやめるときは、USEN 所定の解約申込書を出す。書いた解約日で終わる",
            "使うと、ボーナス一括払いと JCB の2回払いが使えなくなる",
          ],
          sourceIds: ["up-price", "up-faq", "up-next-terms"],
        },
      ],
    },

    // ===== 3 お店：費用の一覧 =====
    {
      id: "up-cost",
      audience: "store",
      kind: "plans",
      title: "かかる費用と手数料",
      shortLabel: "費用の一覧",
      conclusion: "端末代・初期費用は0円。かかるのは払い方ごとの手数料と、決済額が少ない月の月額利用料",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "決まった費用（USEN PAY）",
          columns: ["項目", "金額", "ひとこと"],
          rows: [
            { head: "端末代", cells: [{ text: "0円（レンタル）", tone: "good" }, "故障したら無償交換（わざと・不注意で壊したときは対象外）"] },
            { head: "初期費用", cells: [{ text: "0円／台", tone: "good" }, "適用には条件あり"] },
            { head: "月額利用料", cells: ["0円・1,980円・3,980円（税抜）", "その月の決済額で決まる（下の表）。端末1台ごとにかかる"] },
            { head: "振込手数料", cells: ["無料／180円（税別）", "みずほ銀行・ドコモSMTBネット銀行は無料"] },
            { head: "出張修理", cells: [{ text: "無料", tone: "good" }, "日本全国。USEN でレンタルした機器だけ"] },
            { head: "契約期間", cells: ["2年（自動で2年ずつ更新）", "やめるときは、やめたい月の1か月前までに書面で知らせる。月の末で終わる"] },
            { head: "解約の費用", cells: [{ text: "0円（2025年9月1日以降の申込）", tone: "good" }, "それより前の申込は、2年の間の解約で残りの月数×1,980円（税別）"] },
            { head: "端末を返せないとき", cells: ["65,000円（税別）", "2年の間の解約で、こわした・なくした端末（A920・A920MAX）の修理交換費用"] },
          ],
          highlightCol: 1,
          checked: [{ label: "USEN", date: D }, { label: "USEN PAYシリーズ加盟店規約", date: "2026-12-15" }],
          sourceIds: ["up-price", "up-flow", "up-top", "up-kiyaku"],
          latestNotice: true,
        },
        {
          type: "table",
          title: "月額利用料が決まる条件（USEN PAY）",
          lead: "カード・電子マネー・コード決済を合わせた、その月の決済額で決まる",
          columns: ["その月の決済額", "月額利用料（税抜）"],
          rows: [
            { head: "50万円以上", cells: [{ text: "0円", tone: "good" }] },
            { head: "10万円〜50万円未満", cells: ["1,980円"] },
            { head: "10万円未満", cells: ["3,980円"] },
            { head: "納品月を含む3か月目まで", cells: [{ text: "決済額に関係なく0円", tone: "good" }] },
          ],
          checked: [{ label: "USEN", date: D }],
          sourceIds: ["up-price"],
          latestNotice: true,
          notes: ["「月額0円」とだけ言わず、決済額が少ない月はかかることを必ず伝える"],
        },
        {
          type: "table",
          title: "決済手数料率（USEN PAY・USEN PAY+）",
          lead: "手数料の課税部分には、別に消費税がかかる",
          columns: ["払い方", "ブランド", "手数料率"],
          rows: [
            { head: "カード", cells: ["Visa・Mastercard", { text: "2.99%", tone: "good" }] },
            { head: "カード", cells: ["JCB・American Express・Diners・Discover", "3.24%"] },
            { head: "カード（医療機関）", cells: ["審査で医療機関と認められたお店", "1.9%〜"] },
            { head: "電子マネー", cells: ["交通系・QUICPay", "3.24%"] },
            { head: "電子マネー", cells: ["そのほか（iD・nanaco・WAON・楽天Edy など）", "3.74%"] },
            { head: "コード決済", cells: ["国内のコード決済", "3.24%"] },
            { head: "コード決済", cells: ["Alipay+・WeChat Pay", "3.0%"] },
          ],
          checked: [{ label: "USEN", date: D }],
          sourceIds: ["up-faq", "up-price"],
          latestNotice: true,
          notes: ["適用には条件がある（業種・審査で決まる）", "翌日入金サービスを使うと、カード決済の率に上乗せがある（率は要確認・公式に記載なし）"],
        },
      ],
    },

    // ===== 4 お店：向いているお店 =====
    {
      id: "up-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "向いているお店・申込の条件",
      shortLabel: "向いているお店",
      conclusion: "払い方を増やしたい・端末をまとめたいお店に向く。店舗を構えていることなど申込の条件がある",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いているお店",
          items: [
            { icon: "yen", title: "現金だけ・一部だけ", body: "「カードは使えますか」と聞かれて断っているお店。約70種をまとめて受けられる" },
            { icon: "tablet", title: "端末がばらばら", body: "カード用・QR用と機械が分かれているお店。1台にまとめてレジまわりをすっきりさせる" },
            { icon: "users", title: "訪日のお客さんが来る", body: "Alipay+・WeChat Pay を手数料3.0%で受けられる" },
            { icon: "store", title: "USEN のサービスを使っている", body: "USENレジ・BGM・回線と窓口をまとめられる。レジとつなぐと打ち間違いが減る" },
            { icon: "shield", title: "医療機関", body: "審査で認められると、カードの手数料率が1.9%〜になる" },
            { icon: "check", title: "月の決済額が50万円以上", body: "月額利用料が0円になる条件に届きやすい" },
          ],
        },
        {
          type: "cards",
          title: "合わないかもしれないお店",
          tone: "caution",
          items: [
            { icon: "map", title: "Wi-Fi がない", body: "USEN PAY は Wi-Fi でつなぐ端末。回線がなければ、先に用意が必要" },
            { icon: "chart", title: "キャッシュレスが月10万円未満", body: "月額利用料3,980円（税抜）がかかる月が続くかもしれない（最初の3か月目までは0円）" },
            { icon: "bike", title: "移動販売・デリバリーで電子マネー", body: "移動販売・デリバリーでは電子マネーだけ使えない（ほかの払い方は使える）" },
            { icon: "x", title: "回数券・コースの前払いがある", body: "回数券やコースメニュー（期間・回数）を扱うお店は申し込めない" },
          ],
        },
        {
          type: "points",
          title: "申込の条件（よくある質問より）",
          items: [
            "お客さんが自由に来られる店舗を構えていること",
            "訪問販売・電話勧誘販売・連鎖販売取引・業務提携誘引販売などを扱っていないこと",
            "風俗・賭博でないこと",
            "回数券やコースメニュー（期間・回数）を扱っていないこと",
            "1台を複数の店舗で使うことはできない（店舗ごとに申込と審査）",
            "審査の基準・申し込める業種は公開されていない",
          ],
          sourceIds: ["up-faq"],
        },
      ],
    },

    // ===== 5 お店：申込から使い始めるまで =====
    {
      id: "up-apply",
      audience: "store",
      kind: "flow",
      title: "申込から使い始めるまで",
      shortLabel: "申込〜開始",
      conclusion: "最短10営業日で使い始められる。電子マネーはカードの審査のあと約2か月かかる",
      keep: { kinds: ["flow"] },
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "問い合わせ・商談", body: "フォームから問い合わせると、当日か次の営業日に担当から連絡。手数料・料金・入金の流れの説明と、導入後の試算", who: "お店・USEN", days: "当日〜翌営業日" },
            { title: "契約", body: "契約の中身を確かめて結ぶ。審査の書類づくりを担当が手伝う", who: "お店・USEN" },
            { title: "審査", body: "書類を出し、カード会社などの審査。ブランドは選ばなくてよく、使える全ブランドを審査し、通ったものだけ使える", who: "カード会社など", days: "最短10営業日（カードは通常1〜2週間）" },
            { title: "納品・設定", body: "審査が終わると担当から納品日の連絡。初期設定が終われば、その日から決済できる", who: "USEN", days: "審査のあと" },
            { title: "電子マネーを足す", body: "電子マネーの審査はカードの審査が終わってから。終わると電子マネーが使えるようになる", who: "USEN", days: "カード審査のあと約2か月" },
          ],
          note: "日数はあくまで目安で、納品日を約束するものではないと公式にある。コード決済の審査は最短2週間。混んでいるとさらに延びることがある",
          sourceIds: ["up-flow", "up-faq", "up-top"],
        },
        {
          type: "points",
          title: "準備するもの（全員）",
          items: [
            "店名・店舗の住所・業種がわかる書類（営業許可証、営業許可証のコピー、お店のホームページ、チラシ、メニュー表などを組み合わせてよい）",
            "個人のお店は、顔写真つきの本人確認書類のコピー（運転免許証・パスポート・住民基本台帳カードのどれか）",
            "法人は本人確認書類はいらない（国税庁の法人番号で確かめる）",
            "売上の振込先の口座（通帳どおりの名義で書く。名義のまちがいが多い）",
            "お店の電話番号（売上票に印字され、地図にも出るので、出したくない携帯番号は書かない）",
            "Wi-Fi（端末をつなぐため）",
          ],
          sourceIds: ["up-flow", "up-faq"],
        },
        {
          type: "table",
          title: "業種によって足す書類（主なもの）",
          columns: ["業種", "足す書類"],
          rows: [
            { head: "飲食店", cells: ["食品衛生責任者／食品衛生法に基づく営業許可証（ふぐを出すならふぐ調理師免許）"] },
            { head: "お酒の販売", cells: ["酒類販売の許可（ない場合は条件の通知書）"] },
            { head: "美容院・理容室・まつげエクステ", cells: ["美容所の登録書"] },
            { head: "マッサージ・はり・きゅう", cells: ["あん摩マッサージ指圧師・はり師・きゅう師の免許証"] },
            { head: "接骨院・整骨院", cells: ["柔道整復師の免許証、施術所の開設届出済証明書"] },
            { head: "中古品の販売", cells: ["古物商許可証"] },
            { head: "病院・診療所", cells: ["医師免許"] },
            { head: "クリーニング店", cells: ["クリーニング所の検査確認済証"] },
          ],
          checked: [{ label: "USEN", date: D }],
          sourceIds: ["up-flow"],
          notes: ["ほかの業種（宿泊・タクシー・動物病院など）も公式ページに一覧がある", "オープン前で、お店があることを示す書類がないと申し込めない"],
        },
      ],
    },

    // ===== 6 プラン・費用の比較（どちらにも） =====
    {
      id: "up-plans",
      audience: "both",
      kind: "plan_compare",
      title: "USEN PAY シリーズと費用を比べる",
      shortLabel: "シリーズ・費用の比較",
      conclusion: "いちばん広く受けたいなら USEN PAY、現金もまとめたいなら USEN PAY+、手持ちの iPhone・iPad で始めるなら ENTRY",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        {
          type: "table",
          title: "USEN PAY シリーズ4つ",
          columns: ["項目", "USEN PAY", "USEN PAY+", "USEN PAY ENTRY", "USEN PAY QR"],
          rows: [
            { head: "どんなもの", cells: ["レジ機能なしの決済端末", "簡単なレジ機能つきの決済端末（現金も管理）", "スマホ・タブレットとつなぐ小さなカード読み取り機", "コード決済だけのアプリ"] },
            { head: "受けられる払い方", cells: ["カード・電子マネー・コード", "現金・カード・電子マネー・コード", "カード・電子マネー（QRと一緒に申し込めばコードも）", "コード決済"] },
            { head: "月額利用料", cells: ["0円（条件あり。少ない月は1,980円・3,980円）", "販売プラン2,980円／レンタルプラン5,980円（1台ごと）", "0円（カード・電子マネーで月10万円以上。届かない月は980円）", "なし（決済手数料だけ）"] },
            { head: "初期費用", cells: ["0円／台", "30,000円〜（販売・レンタルの内訳は要確認・公式に記載なし）", "0円／契約（条件あり）", "0円／契約"] },
            { head: "契約期間・解約", cells: ["2年（自動更新）。2025年9月1日以降の申込は解約違約金なし", "24か月（自動更新）。初回の24か月の間の解約は残りの月数分の月額利用料", "2年（自動更新）。2025年9月1日以降の申込は解約違約金なし", { text: "—", tone: "muted" }] },
            { head: "カードの手数料", cells: ["Visa・Mastercard 2.99%／ほか3.24%", "Visa・Mastercard 2.99%／ほか3.24%", "3.24%", { text: "—", tone: "muted" }] },
            { head: "そのほかに要るもの", cells: ["Wi-Fi", "Wi-Fi", "iPhone・iPad（手持ちでよい）か USEN の Android 端末、レシートプリンタ19,500円（税別）", "iPhone・iPad か USEN の Android 端末"] },
          ],
          highlightCol: 1,
          checked: [{ label: "USEN", date: D }, { label: "加盟店規約・USEN PAY+ 利用規約", date: "2026-12-15" }],
          sourceIds: ["up-price", "up-plus", "up-spec", "up-kiyaku", "up-plus-terms"],
          latestNotice: true,
          notes: [
            "月額・手数料は税抜。手数料の課税部分には別に消費税",
            "ENTRY・QR の USEN 専用 Android 端末は、USEN のほかの商材を契約していれば無償、なければ22,000円（税別）",
            "USEN PAY+ に店舗BGM機能つきのカスタマーディスプレイを付けるプランは月4,000円〜",
            "USEN PAY+ のカスタマーディスプレイは月500円のオプション。USEN MUSIC 用のタブレットのアプリを切り替えて使うときは切替事務手数料3,000円（税別）",
            "USEN PAY+ は契約事務手数料3,000円・機器交換手数料30,000円（税別）",
          ],
        },
        {
          type: "table",
          title: "新しく申し込むお店向けの「中小企業特別料率」",
          lead: "USEN PAY か USEN PAY+ を新しく申し込むお店だけ。ブランドごとに審査があり、予告なく変更・終了することがある",
          columns: ["項目", "内容"],
          rows: [
            { head: "対象のカード", cells: ["Visa・Mastercard・JCB・American Express・Diners Club・Discover"] },
            { head: "特別料率の率", cells: [{ text: "要確認（公式に記載なし）", tone: "check" }] },
            { head: "条件", cells: ["上場企業や企業グループに入っていない／中小企業庁の中小企業者の定義に合う／年間のキャッシュレス決済が税込3,000万円未満"] },
            { head: "対象外の業種", cells: ["百貨店・総合スーパー、宿泊施設、保険・不動産、旅行代理店・チケット販売・バス・タクシー"] },
            { head: "対象外のサービス", cells: ["USEN PAY ENTRY・USEN PAY QR"] },
            { head: "条件から外れたら", cells: ["再審査のうえ、ふつうの率に戻る"] },
          ],
          checked: [{ label: "USEN", date: D }],
          sourceIds: ["up-price"],
          latestNotice: true,
        },
        {
          type: "simulation",
          sim: {
            title: "月のキャッシュレス決済額ごとの手数料の試算（USEN PAY）",
            salesLevels: [100000, 300000, 500000, 1000000],
            taxRate: 0.1,
            cashlessRatio: 1,
            plans: [
              { name: "全部 Visa・Mastercard", fees: [{ label: "カード決済手数料（2.99%）", rate: 0.0299, base: "cashless" }], fixed: [] },
              { name: "全部 JCB・アメックス・交通系など", fees: [{ label: "決済手数料（3.24%）", rate: 0.0324, base: "cashless" }], fixed: [] },
              {
                name: "全部 そのほかの電子マネー",
                fees: [{ label: "電子マネー決済手数料（3.74%）", rate: 0.0374, base: "cashless" }],
                fixed: [],
                note: "実際は払い方がまざるので、この3つの間に入ることが多い",
              },
            ],
            assumptions: [
              "ここでの「売上」は、USEN PAY で受けたキャッシュレス決済の合計（税込）。現金の売上は入れていない",
              "手数料率は公式の料金表どおり（適用には条件あり）。手数料の課税部分にかかる消費税は入れていない",
              "月額利用料は入れていない。決済額が50万円以上の月は0円、10万〜50万円未満は1,980円、10万円未満は3,980円（税抜）。納品月を含む3か月目までは0円",
              "振込手数料（みずほ銀行・ドコモSMTBネット銀行以外は1回180円・税別）と、翌日入金サービスの上乗せは入れていない",
            ],
            sourceIds: ["up-price", "up-faq"],
          },
        },
      ],
    },

    // ===== 7 他のサービスとの比較（どちらにも） =====
    {
      id: "up-compare",
      audience: "both",
      kind: "comparison",
      title: "他の決済サービスと比べるときの見かた",
      shortLabel: "他社との比較",
      conclusion: "他社の数字は公式で確かめてから。手数料だけでなく、月額・入金・端末・窓口をそろえて比べる",
      keep: { kinds: ["comparison"] },
      blocks: [
        {
          type: "table",
          title: "USEN PAY と、他社で確かめること",
          lead: "Airペイ・Square・STORES 決済などと比べるときは、右の列を他社の公式ページで調べて埋める",
          columns: ["見るところ", "USEN PAY（公式で確認済み）", "他社で確かめること"],
          rows: [
            { head: "受けられるブランドの数", cells: ["約70種（カード・電子マネー・コード）", { text: "要確認：使いたいブランドが入っているか", tone: "check" }] },
            { head: "カードの手数料", cells: ["Visa・Mastercard 2.99%／ほか3.24%", { text: "要確認：ブランドごとの率", tone: "check" }] },
            { head: "電子マネーの手数料", cells: ["交通系・QUICPay 3.24%／ほか3.74%", { text: "要確認", tone: "check" }] },
            { head: "月額の費用", cells: ["決済額で0円・1,980円・3,980円（税抜）", { text: "要確認：0円の条件があるか", tone: "check" }] },
            { head: "端末", cells: ["レンタル0円・プリンタ内蔵・Wi-Fi 接続", { text: "要確認：買うのか借りるのか、手持ちのスマホを使うのか", tone: "check" }] },
            { head: "入金", cells: ["カード月2回・電子マネーとコード月1回。翌日入金は飲食業・不動産業だけ（有料）", { text: "要確認：回数・振込手数料", tone: "check" }] },
            { head: "故障・サポート", cells: ["故障は無償交換・出張修理無料・24時間電話受付（22時〜翌9時は受付のみ）", { text: "要確認：交換の方法・窓口の時間", tone: "check" }] },
            { head: "レジとのつながり", cells: ["USENレジTAB FOOD と金額が連動", { text: "要確認：今のレジとつながるか", tone: "check" }] },
          ],
          highlightCol: 1,
          checked: [{ label: "USEN", date: D }],
          sourceIds: ["up-price", "up-faq", "up-top", "up-flow"],
          latestNotice: true,
          notes: ["他社の公式ページはこの資料を作るときに開けなかったので、数字を入れていない。商談の前に必ず調べる"],
        },
        {
          type: "cards",
          title: "比べるときに USEN PAY が話しやすいところ",
          items: [
            { icon: "store", title: "窓口が USEN ひとつ", body: "BGM・回線・レジなど USEN のサービスと相談先・請求をまとめやすい", sourceIds: ["up-price"] },
            { icon: "shield", title: "壊れたときの安心", body: "レンタルなので故障は無償交換。全国約140か所の拠点から駆けつける", sourceIds: ["up-flow"] },
            { icon: "users", title: "訪日のお客さん", body: "Alipay+・WeChat Pay を3.0%で受けられる", sourceIds: ["up-price"] },
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "比べるときは「どこが安いか」を言い切らず、お店の払い方の割合と月の決済額で、手元に残る金額と手間を一緒に見る。",
        },
      ],
    },

    // ===== 8 強み（どちらにも） =====
    {
      id: "up-strengths",
      audience: "both",
      kind: "strengths",
      title: "USEN PAY の強み",
      shortLabel: "強み",
      conclusion: "1台で約70種、端末0円、壊れても無償交換、USEN の窓口でまとめて相談できる",
      blocks: [
        {
          type: "strengths",
          items: [
            {
              what: "1台で約70種の払い方",
              why: "カード・電子マネー・コード決済を1台で受けられ、払い方ごとに機械を分けなくてよい",
              pitch: "「お客さんがどの払い方でも、この1台で受けられます」",
              evidence: "料金ページ「約70種の決済ブランドに対応」、スペックのページ（対応ブランド）",
              sourceIds: ["up-price", "up-spec"],
            },
            {
              what: "端末代・初期費用0円",
              why: "端末はレンタルで0円。最初にまとまったお金を出さずに始められる",
              pitch: "「端末を買う必要はありません。レンタルで0円です」",
              evidence: "サービス紹介「端末代0円」、料金ページ「初期費用0円／台」（条件あり）",
              sourceIds: ["up-top", "up-price"],
            },
            {
              what: "Visa・Mastercard は2.99%",
              why: "お客さんの多いブランドの手数料率が2.99%。医療機関は1.9%〜、訪日向けコード決済は3.0%",
              pitch: "「よく使われる Visa と Mastercard は2.99%です。お店の割合で試算してみましょう」",
              evidence: "料金ページ・よくある質問の手数料率（適用には条件あり）",
              sourceIds: ["up-price", "up-faq"],
            },
            {
              what: "壊れたときの安心",
              why: "故意・過失でない故障は無償交換、全国の出張修理も無料。電話は24時間受付",
              pitch: "「壊れても交換は無料です。夜でも電話で受け付けてくれます」",
              evidence: "導入の流れのページ（無償交換・出張修理・24時間受付。22時〜翌9時は受付のみ）",
              sourceIds: ["up-flow", "up-top"],
            },
            {
              what: "USEN のレジ・サービスとつながる",
              why: "USENレジTAB FOOD と金額が連動して打ち間違いが減る。BGM・回線などと窓口をまとめられる",
              pitch: "「USEN のレジと一緒なら、金額を二度打たなくてすみます」",
              evidence: "よくある質問（USENレジTAB FOOD と連携）、サービス紹介",
              sourceIds: ["up-faq", "up-top"],
            },
          ],
        },
      ],
    },

    // ===== 9 営業：商談の流れ =====
    {
      id: "up-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "今の払い方と決済額を先に聞き、手数料と月額の条件を表で見せてから申込へ",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "最初の一言", body: "カードや QR が使えるかを聞き、話してよいかの許可をもらう", say: "「お会計でカードや QR って使えますか？1台で全部受けられる端末のお話を3分だけさせてください」" },
            { title: "今を聞く", body: "今の端末・払い方の割合・月のキャッシュレス決済額・Wi-Fi の有無・USEN のサービスを使っているか", say: "「月にカードや電子マネーでのお支払いは、だいたいどのくらいありますか？」" },
            { title: "合うシリーズを選ぶ", body: "広く受けたいなら USEN PAY、現金もまとめたいなら USEN PAY+、手持ちの iPhone で小さく始めるなら ENTRY", say: "「現金の管理も一緒にしたいなら、レジ機能つきの USEN PAY+ もあります」" },
            { title: "費用を見せる", body: "手数料の表・月額の条件・試算を見せる。決済額が少ない月の月額も必ず言う", say: "「月の決済が50万円以上なら月額は0円、少ない月は1,980円か3,980円です」" },
            { title: "審査と日数", body: "書類・審査の日数（最短10営業日、電子マネーは約2か月あと）を先に伝える", say: "「カードは早ければ2週間ほど、電子マネーはそのあと2か月ほどで使えるようになります」" },
            { title: "申込", body: "書類を一緒に確かめ、そろうものから申込へ", say: "「営業許可証とメニュー表があれば、今日このまま手続きを進められます」" },
          ],
        },
      ],
    },

    // ===== 10 営業：場面ごとの一言 =====
    {
      id: "up-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "短く、お店の言葉で。率と月額は公式の表を見せながら言う",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "忙しそうなとき", line: "「お忙しいところすみません。料金表だけ置いて、落ち着いた時間にまた伺います」", point: "ピークの時間は避けて出直す" },
            { scene: "現金だけのお店", line: "「カードが使えるか聞かれて、お断りすることはありますか？」", point: "困っている場面を先に聞く。押しつけない" },
            { scene: "QR だけ入れているお店", line: "「今の QR はそのままに、カードや交通系もこの1台で受けられます」", point: "今の仕組みを否定しない" },
            { scene: "手数料を聞かれた", line: "「Visa・Mastercard は2.99%、ほかのカードと交通系は3.24%です。表で全部お見せしますね」", point: "表を見せ、条件と最新は公式でと添える" },
            { scene: "月額を聞かれた", line: "「月の決済が50万円以上なら0円です。少ない月はかかるので、お店の数字で見てみましょう」", point: "「ずっと0円」とは言わない" },
            { scene: "訪日のお客さんが多い", line: "「Alipay+ と WeChat Pay も3.0%で受けられます」", point: "使えないブランド（J-Debit・PiTaPa など）も正直に" },
            { scene: "USEN のサービスを使っている", line: "「BGM と同じ USEN の窓口で相談できます。USEN のレジとつなぐと金額を二度打たずにすみます」", point: "レジ連携は USENレジTAB FOOD" },
            { scene: "締め", line: "「書類は店名・住所・業種がわかるものだけです。今日そろうものから一緒に確かめましょう」", point: "書類の確認リストを一緒に見る" },
          ],
        },
      ],
    },

    // ===== 11 営業：断り文句と返し方 =====
    {
      id: "up-objections",
      audience: "sales",
      kind: "objections",
      title: "断り文句と返し方",
      shortLabel: "断り文句",
      conclusion: "否定せずに受け止め、公式の事実で返す。分からないことはその場で約束しない",
      keep: { kinds: ["objections"] },
      blocks: [
        {
          type: "objections",
          items: [
            {
              say: "手数料を取られるなら、現金のほうが得でしょう？",
              answer: "現金だけだと、カードや QR で払いたいお客さんを逃すことがあります。手数料は払い方ごとに決まっていて、Visa・Mastercard は2.99%です。月の決済額で試算して、手元に残る額で考えましょう。",
              check: "カードで払いたいと言われた回数・客単価",
              sourceIds: ["up-price"],
            },
            {
              say: "月額がかかるんでしょう？",
              answer: "月の決済額が50万円以上なら0円です。10万〜50万円未満は1,980円、10万円未満は3,980円（税抜）で、納品月を含む3か月目までは0円です。",
              check: "今のキャッシュレスの月の決済額",
              sourceIds: ["up-price"],
            },
            {
              say: "もう別の決済端末を使っているので。",
              answer: "今の手数料・月額・入金の回数と並べて比べてみませんか。USEN のレジや BGM を使っているなら、窓口をまとめられます。",
              check: "今の明細（手数料率の書いてあるもの）を見せてもらえる範囲で",
              sourceIds: ["up-price", "up-top"],
            },
            {
              say: "入金が遅いと困る。",
              answer: "カードは月2回（15日締め月末払い・月末締め翌月15日払い）です。飲食業なら、カードと交通系を次の日に振り込む翌日入金サービスもあります（有料・振込先はドコモSMTBネット銀行だけ）。",
              check: "業種が飲食業か。上乗せの率は要確認（公式に記載なし）",
              sourceIds: ["up-faq", "up-price"],
            },
            {
              say: "機械が苦手なスタッフでも使える？",
              answer: "画面を押して、カードやスマホを読ませるだけです。分からないときは24時間電話で受け付けていて、必要ならエンジニアが伺います。",
              check: "22時〜翌9時は受付だけ",
              sourceIds: ["up-flow", "up-plus"],
            },
            {
              say: "壊れたら修理代がかかるでしょう？",
              answer: "レンタルなので、わざと・不注意で壊したとき以外は無償で交換します。全国の出張修理も無料です。",
              check: "USEN でレンタルした機器だけが対象",
              sourceIds: ["up-flow"],
            },
            {
              say: "審査とか面倒くさい。",
              answer: "店名・住所・業種がわかる書類があれば審査できます。書類の確認は担当が対面や電話で手伝います。法人なら本人確認書類もいりません。",
              check: "業種によって足す書類がある",
              sourceIds: ["up-flow", "up-faq"],
            },
            {
              say: "すぐ使いたいんだけど。",
              answer: "最短10営業日で使い始められます。ただ電子マネーはカードの審査が終わってから約2か月かかり、混んでいるとさらに延びることがあります。",
              check: "使いたい日を聞き、間に合わない場合は正直に言う",
              sourceIds: ["up-flow", "up-faq"],
            },
            {
              say: "オープン前だから、今は無理だよね？",
              answer: "お店があることを示す書類（営業許可証など）がそろえば申し込めます。そろった日にすぐ動けるよう、先に書類の一覧をお渡しします。",
              check: "オープン予定日と書類がそろう日",
              sourceIds: ["up-faq"],
            },
          ],
        },
      ],
    },

    // ===== 12 営業：言ってはいけないこと =====
    {
      id: "up-donts",
      audience: "sales",
      kind: "donts",
      title: "聞いてはいけない・言ってはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "根拠のない言い切りと、条件を落とした説明はしない",
      blocks: [
        {
          type: "donts",
          items: [
            { text: "「業界最安です」「一番安い」", why: "他社と同じ条件で比べた根拠を示せない。公式の言い方も「水準」にとどまる", instead: "「Visa・Mastercard は2.99%です」と率そのものを見せる" },
            { text: "「月額はずっと0円です」", why: "決済額が50万円未満の月は1,980円・3,980円（税抜）かかる", instead: "条件と、最初の3か月目までは0円であることをセットで言う" },
            { text: "「来週から全部使えます」", why: "審査は最短10営業日。電子マネーはさらに約2か月かかる", instead: "「カードは早ければ2週間ほど、電子マネーはそのあと約2か月です」" },
            { text: "「どのカードでも使えます」", why: "J-Debit・Visa ギフトカード・PiTaPa は使えない", instead: "「約70種に対応しています。使えないものもこちらにあります」" },
            { text: "「審査は必ず通ります」", why: "審査の基準は公開されておらず、通ったブランドだけ使える", instead: "「書類をそろえて申し込み、通ったブランドから使えます」" },
            { text: "「翌日入金はどのお店でも使えます」", why: "飲食業（一部対象外あり）と不動産業だけで、有料", instead: "業種を確かめ、上乗せがあることも伝える" },
            { text: "他社の明細をむりやり見せてもらう", why: "お店の取引の中身を無理に聞き出さない", instead: "お店が見せてくれる範囲で比べる" },
          ],
        },
      ],
    },

    // ===== 13 営業：商談前の確認リスト =====
    {
      id: "up-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "お店の決済の今・書類・Wi-Fi を、行く前と商談中に確かめる",
      blocks: [
        {
          type: "checklist",
          groups: [
            {
              title: "お店の今",
              items: [
                "今の決済端末と、受けている払い方",
                "月のキャッシュレス決済額（50万円以上か、10万円未満か）",
                "払い方の割合（Visa・Mastercard が多いか、電子マネーが多いか）",
                "訪日のお客さんの多さ",
                "USEN のレジ・BGM・回線を使っているか",
              ],
            },
            {
              title: "申込の条件",
              items: [
                "店舗を構えているか（移動販売なら電子マネーは使えない）",
                "回数券・コースの前払いを扱っていないか",
                "業種（飲食業なら翌日入金も選べる。医療機関なら医療の料率の審査）",
                "1台を複数店舗で使おうとしていないか",
              ],
            },
            {
              title: "書類と設備",
              items: [
                "店名・住所・業種がわかる書類（営業許可証・メニュー表など）",
                "業種によって足す書類",
                "個人なら顔写真つきの本人確認書類",
                "振込先の口座（名義を通帳で確かめる）",
                "Wi-Fi があるか・端末の置き場所と電源",
              ],
            },
            {
              title: "行く前に公式で最新を確認",
              items: ["手数料率", "月額利用料の条件", "中小企業特別料率が続いているか", "翌日入金サービスの上乗せ"],
            },
          ],
        },
      ],
    },
  ],
};
