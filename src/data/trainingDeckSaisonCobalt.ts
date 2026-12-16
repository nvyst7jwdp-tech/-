// クレジットカード（セゾン／コバルト）（prod-6-3）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// セゾンコバルト・ビジネス・アメリカン・エキスプレス・カード。数字はクレディセゾンの公式ページで 2026-12-14 に確かめたもの。
// 金融商品なので「必ず審査に通る」などの言い切りは書かない。
import type { TrainingDeck } from "./trainingDeckTypes";
import { SZ_APPLY_POINTS, SZ_APPLY_STEPS, SZ_COMMON_DONTS, SZ_COMMON_PREP, SZ_D, SZ_PAY_CYCLE, SZ_SOURCES, szLineupTable } from "./trainingDeckSaisonCommon.ts";

export const SAISON_COBALT_DECK: TrainingDeck = {
  productId: "prod-6-3",
  sources: SZ_SOURCES,
  summary: [
    "年会費==無料==のビジネスカード。追加カードも無料で最大9枚。決算書・登記簿は提出不要。",
    "ヤフービジネスサービス・クラウドワークス・アマゾン ウェブ サービスなど特定の加盟店でポイント==4倍（最大2%）==。",
    "旅行の保険・空港ラウンジ・JALマイルはない。特典を使いたい人にはプラチナ・ビジネスを案内する。",
  ],
  toConfirm: [
    "入会特典（Amazonギフトカード最大8,000円分）は公式に「2026年11月2日現在の情報」とあり、終わる日は書かれていない。行く前に公式ページで続いているか確かめる",
    "ポイント4倍の加盟店（公式の申込ページに10社。変わることがあるので行く前に一覧を確かめる）",
    "確認の電話から審査結果までの日数（公式は「数日いただく場合がある」とだけ書き、日数の記載なし）",
  ],
  checklist: [
    { id: "overview", label: "このカードを「年会費0円・決算書なしのビジネスカード」と一言で言える", chapterId: "sc-overview" },
    { id: "fit", label: "特典がいらない人か（旅行・マイル重視ならプラチナ・ビジネス）を確かめた", chapterId: "sc-fit" },
    { id: "price", label: "年会費・追加カードが無料で、入会特典の条件を説明できる", chapterId: "sc-cost" },
    { id: "flow", label: "申込の4つの手順と、確認の電話・受け取りに要る書類を案内した", chapterId: "sc-apply" },
    { id: "cautions", label: "「必ず審査に通る」「保険もついている」などを言わなかった", chapterId: "sc-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "sc-objections" },
  ],
  chapters: [
    // ===== 1 概要 =====
    {
      id: "sc-overview",
      audience: "both",
      kind: "overview",
      title: "セゾンコバルト・ビジネス・アメックスをひと目で",
      shortLabel: "概要",
      conclusion: "年会費無料・決算書なしで持てるビジネスカード。経費と生活費を分け、ネットのビジネスサービスでポイントが貯まる",
      keep: { kinds: ["overview"] },
      blocks: [
        {
          type: "kpis",
          items: [
            { value: "0", unit: "円", label: "本会員・追加カードの年会費", note: "追加カードは最大9枚", sourceIds: ["sz-cob"] },
            { value: "4", unit: "倍", label: "特定の加盟店のポイント", note: "最大2%還元（1,000円ごとに4ポイント）", sourceIds: ["sz-cob"] },
            { value: "56", unit: "日", label: "使ってから支払いまで（最大）", note: "毎月10日締め・翌月4日払い", sourceIds: ["sz-cob", "sz-biz"] },
          ],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんなカード？",
              items: [
                "クレディセゾンが出す、年会費無料のアメックスのビジネスカード",
                "申し込めるのは個人事業主またはフリーランス、経営者の方（高校生を除く）",
                "個人として契約するカード。決算書・法人の登記簿は要らず、代表者名併記の法人口座も設定できる",
                "公式の利用シーンでは「開業前でも気軽に申し込め」る、はじめてのビジネスカード向けと案内している",
                "旅行傷害保険・ショッピング安心保険・国内空港ラウンジはなく、SAISON MILE CLUB にも登録できない",
              ],
              sourceIds: ["sz-cob", "sz-cob-life"],
            },
          ],
          right: [
            {
              type: "cards",
              title: "3つの柱",
              items: [
                { icon: "yen", title: "ずっと0円", body: "本会員も追加カード（最大9枚）も年会費無料", sourceIds: ["sz-cob"] },
                { icon: "doc", title: "経費を分ける", body: "経費の支払いをまとめ、明細を経費の記録にできる", sourceIds: ["sz-cob", "sz-biz"] },
                { icon: "chart", title: "ネットの支払いで4倍", body: "特定のビジネス向けのサービスでポイント最大2%", sourceIds: ["sz-cob"] },
              ],
            },
          ],
        },
      ],
    },

    // ===== 2 お店：経費の流れ =====
    {
      id: "sc-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "経費をこのカードに分けると、こう変わる",
      shortLabel: "経費の流れ",
      conclusion: "経費だけをこのカードで払えば、明細がそのまま経費の記録になり、支払いは毎月まとめて翌月4日",
      blocks: [
        {
          type: "stepsPair",
          left: {
            title: "今まで（個人のカード・現金がまざる）",
            steps: [
              "経費も生活費も同じカードや現金で払う",
              "スタッフが立て替えて、あとで精算する",
              "確定申告の前に、明細から経費を選び出す",
            ],
          },
          right: {
            title: "このカードを経費専用にすると",
            steps: [
              "経費はこのカードで払う（スタッフは無料の追加カード）",
              "明細を Netアンサーで24時間見られる",
              "会計ソフトに利用履歴を取り込める",
              "毎月10日締め・翌月4日にまとめて引き落とし",
            ],
          },
          sourceIds: ["sz-biz", "sz-cob"],
        },
        SZ_PAY_CYCLE,
        {
          type: "cards",
          title: "ビジネスカードでできること（公式より）",
          items: [
            { icon: "doc", title: "経費と生活費を分ける", body: "明細が分かれるので、経費処理の時間を減らせる", sourceIds: ["sz-biz"] },
            { icon: "users", title: "スタッフ用カード", body: "本会員とほぼ同じ機能の追加カードを9枚まで無料で", sourceIds: ["sz-cob"] },
            { icon: "chart", title: "増枠・一時増枠", body: "法人税の支払い・海外出張・冠婚葬祭・高額な医療費などで枠の引き上げを申し込める（審査あり）", sourceIds: ["sz-cob"] },
            { icon: "store", title: "法人口座も選べる", body: "個人名義か法人名義（代表者名併記）の口座から引き落とし", sourceIds: ["sz-cob", "sz-biz"] },
            { icon: "doc", title: "確定申告が楽に", body: "会計ソフトと連携すると、利用明細が反映される", sourceIds: ["sz-biz"] },
            { icon: "tablet", title: "タッチ決済・スマホ決済", body: "タッチ決済・Apple Pay・QUICPay（1回2万円税込まで）が使える", sourceIds: ["sz-cob"] },
          ],
        },
      ],
    },

    // ===== 3 費用 =====
    {
      id: "sc-cost",
      audience: "store",
      kind: "plans",
      title: "かかる費用と入会特典",
      shortLabel: "費用・特典",
      conclusion: "年会費は本会員も追加カードも無料。かかるのは、使う人だけのリボ・分割・借入の手数料",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "年会費の一覧",
          columns: ["項目", "金額", "補足"],
          rows: [
            { head: "本会員", cells: [{ text: "無料", tone: "good" }, "年会費の条件は公式ページに書かれていない（毎年無料）"] },
            { head: "追加カード", cells: [{ text: "無料", tone: "good" }, "最大9枚。本会員とほぼ同じ機能とサービス"] },
            { head: "ETCカード", cells: [{ text: "年会費無料", tone: "good" }, "最大5枚。申込と同時に、届いたあとは Netアンサーから申し込める（年会費無料は公式のETCカードのページ）"] },
            { head: "SAISON MILE CLUB", cells: [{ text: "登録できない", tone: "muted" }, "JALマイルを貯めたいならプラチナ・ビジネス"] },
            { head: "リボ払いの手数料", cells: ["実質年率18.0%", "使う人だけ"] },
          ],
          checked: [{ label: "クレディセゾン", date: SZ_D }],
          sourceIds: ["sz-cob", "sz-biz", "sz-etc"],
          latestNotice: true,
        },
        {
          type: "table",
          title: "新規入会特典（Amazonギフトカード最大8,000円分）",
          lead: "公式ページの内容は2026年11月2日時点。予告なく変わる・終わる場合がある",
          columns: ["特典", "条件", "もらえる分"],
          rows: [
            { head: "特典1", cells: ["入会月から翌々月末までに5万円（税込）以上使う", "5,000円分"] },
            { head: "特典2", cells: ["5万円以上使う＋キャッシングを1回以上使う", "1,500円分"] },
            { head: "特典3", cells: ["5万円以上使う＋追加カードを発行する", "1,500円分"] },
          ],
          checked: [{ label: "クレディセゾン", date: SZ_D }],
          sourceIds: ["sz-cob"],
          latestNotice: true,
          notes: [
            "公式ページから申し込んだときだけ。エントリーは要らない。追加カードの利用分も合算される",
            "入会日の4か月後の15日までに届き、引き換えの期限は入会日の5か月後の月末。Netアンサーの登録とセゾンPortal アプリが要る",
            "リボ・分割の手数料と年会費は、使った金額に入らない。審査で通らなかったときは対象外",
            "キャッシングは借入なので、特典のためにすすめない",
          ],
        },
        {
          type: "table",
          title: "資金繰りのサービス（使う人だけ）",
          columns: ["サービス", "内容"],
          rows: [
            { head: "セゾンビジネスサポートローン", cells: ["最大950万円のご融資枠・金利4.3%〜13.0%。融資枠の上限は年収の3分の1以内。利用可能枠110万円以上の人が対象"] },
            { head: "ローンの日数", cells: ["申込から融資まで1週間〜10日ほど。審査結果の連絡後、原則2営業日以内に振込"] },
          ],
          checked: [{ label: "クレディセゾン", date: SZ_D }],
          sourceIds: ["sz-cob", "sz-biz"],
          latestNotice: true,
          notes: ["借入はお客さんから聞かれたときに事実だけ伝える。営業からすすめない"],
        },
      ],
    },

    // ===== 4 向いているお店 =====
    {
      id: "sc-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "向いているお店・申し込める人",
      shortLabel: "向いているお店",
      conclusion: "年会費をかけずに経費を分けたい人に向く。旅行の特典やマイルを求めるならプラチナ・ビジネス",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いているお店・人",
          items: [
            { icon: "yen", title: "固定費を増やしたくない", body: "年会費0円なので、持っているだけで費用はかからない", sourceIds: ["sz-cob"] },
            { icon: "doc", title: "開業したて・フリーランス", body: "決算書・登記簿なしで申し込める。開業前でも申し込めると案内されている", sourceIds: ["sz-cob", "sz-cob-life"] },
            { icon: "users", title: "スタッフにカードを配りたい", body: "追加カードも無料で最大9枚", sourceIds: ["sz-cob"] },
            { icon: "chart", title: "ネットのサービス代が多い", body: "ヤフービジネスサービス・クラウドワークス・アマゾン ウェブ サービスなどでポイント4倍", sourceIds: ["sz-cob"] },
          ],
        },
        {
          type: "cards",
          title: "ほかのカードがよいかもしれない人",
          tone: "caution",
          items: [
            { icon: "map", title: "出張・旅行が多い", body: "旅行の保険・空港ラウンジ・コンシェルジュはない。プラチナ・ビジネスを案内", sourceIds: ["sz-cob", "sz-pb"] },
            { icon: "x", title: "JALマイルを貯めたい", body: "SAISON MILE CLUB に登録できない", sourceIds: ["sz-cob"] },
            { icon: "users", title: "会社員だけの人・高校生", body: "入会資格は個人事業主・フリーランス・経営者（高校生を除く）", sourceIds: ["sz-cob"] },
          ],
        },
        {
          type: "points",
          title: "申込で知っておくこと",
          items: [
            "名義と審査は個人。決算書・法人の登記簿の提出は要らない",
            "法人口座にしたいときは、カードの台紙に同封の口座振替依頼書を返送する（代表者名併記の口座）",
            "法人口座の設定はネット申込ではできない。ネットで同時に登録できるのは個人名義の口座",
            "ETCカードは申込のときに一緒に申し込める",
          ],
          sourceIds: ["sz-cob", "sz-biz"],
        },
      ],
    },

    // ===== 5 申込 =====
    {
      id: "sc-apply",
      audience: "store",
      kind: "flow",
      title: "申込からカードが届くまで",
      shortLabel: "申込〜到着",
      conclusion: "ネットで24時間申し込め、審査結果のメールのあと最短3営業日で発送。審査の結果は約束しない",
      keep: { kinds: ["flow"] },
      blocks: [SZ_APPLY_STEPS, SZ_APPLY_POINTS],
    },

    // ===== 6 ポイント・特典 =====
    {
      id: "sc-benefits",
      audience: "both",
      kind: "plan_compare",
      title: "ポイントの貯まり方とビジネスの特典",
      shortLabel: "ポイント・特典",
      conclusion: "ふだんは1,000円で1ポイント。特定のビジネスサービスは4倍、海外は2倍。特典はビジネス向けにしぼられている",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        {
          type: "table",
          title: "永久不滅ポイントの貯まり方",
          columns: ["使い方", "貯まり方", "補足"],
          rows: [
            { head: "ふだんの利用", cells: ["1,000円（税込）で1ポイント", "1ポイント＝最大5円相当（交換先で5円未満のこともある）"] },
            { head: "海外での利用", cells: ["通常の2倍（1,000円で2ポイント）", "—"] },
            { head: "特定の加盟店", cells: [{ text: "通常の4倍（1,000円で4ポイント・最大2%）", tone: "good" }, "公式の一覧の10社：アマゾン ウェブ サービス・エックスサーバー・お名前.com・かんたんクラウド・クラウドワークス・cybozu.com・さくらインターネット・マネーフォワード・モノタロウ・ヤフービジネスサービス"] },
            { head: "セゾンポイントモール経由", cells: ["ネットの買い物で最大30倍", "ほかのポイント倍増とは重ならない"] },
          ],
          checked: [{ label: "クレディセゾン", date: SZ_D }],
          sourceIds: ["sz-cob", "sz-points", "sz-cob-pro"],
          latestNotice: true,
          notes: [
            "4倍の加盟店の一覧は公式の申込ページ（50音順）。変わることがあるので、行く前に確かめる",
            "ほかのカードで SAISON MILE CLUB に入っている人は、4倍のサービスの対象外",
            "一部の加盟店の4倍の分は、ふつうのポイントとは別に付くことがある",
            "キャッシング・カード再発行手数料・Edy や nanaco へのチャージにはポイントが付かない",
          ],
        },
        {
          type: "table",
          title: "ビジネスに役立つ特典（抜き出し）",
          columns: ["分野", "内容"],
          rows: [
            { head: "ホームページ", cells: ["レンタルサーバー「エックスサーバー」の優待：個人向けプラン（スタンダード・プレミアム・ビジネス）の初回の支払いから3,300円（税込）引き。支払いはポイント4倍の対象でもある"] },
            { head: "会計", cells: ["会計・給与のクラウドサービス「かんたんクラウド」が2か月無料"] },
            { head: "経費の優待", cells: ["ビジネス・アドバンテージ：航空輸送・貸し会議室・ビジネス雑誌の年間購読などの割引"] },
            { head: "通信", cells: ["法人向けモバイルWi-Fiを特別価格で"] },
            { head: "補助金", cells: ["補助金・助成金のコンサルティングの優待"] },
            { head: "移動", cells: ["JR東海エクスプレス予約（プラスEX会員）・国内レンタカーの優待・パッケージツアーの予約電話"] },
            { head: "そのほか", cells: ["オンライン・プロテクション（ネットの不正使用の補償）・450以上の期間限定特典・最大30%キャッシュバックのプログラム・星野リゾートの会員限定価格"] },
          ],
          checked: [{ label: "クレディセゾン", date: SZ_D }],
          sourceIds: ["sz-cob", "sz-cob-life", "sz-cob-pro"],
          latestNotice: true,
          notes: ["優待の中身は変わることがある。使う前に公式ページで確かめてもらう"],
        },
        {
          type: "points",
          title: "ポイントの使い道",
          items: [
            "月々の支払いにあてる：「ポイントdeお買物サービス」で200ポイント＝900円分",
            "STOREE SAISON で8,000以上の品物と交換",
            "UCギフトカード・Amazonギフトカードなどのギフト券に交換",
            "同じ名義のセゾンカードのポイントは自動で合算される",
          ],
          sourceIds: ["sz-points"],
        },
      ],
    },

    // ===== 7 比較 =====
    {
      id: "sc-compare",
      audience: "both",
      kind: "comparison",
      title: "セゾンの3枚と比べる",
      shortLabel: "3枚の比較",
      conclusion: "年会費0円で経費を分けるならこのカード。旅行の特典・マイル・保険がほしいならプラチナ・ビジネス",
      keep: { kinds: ["comparison"] },
      blocks: [
        szLineupTable(3),
        {
          type: "table",
          title: "コバルト・ビジネスにないもの（先に伝える）",
          columns: ["特典", "コバルト・ビジネス", "ほしいなら"],
          rows: [
            { head: "旅行傷害保険（海外・国内）", cells: [{ text: "なし", tone: "muted" }, "プラチナ・ビジネス（海外 最高1億円）"] },
            { head: "ショッピング安心保険", cells: [{ text: "なし", tone: "muted" }, "プラチナ・ビジネス（年間最高300万円）"] },
            { head: "国内空港ラウンジ", cells: [{ text: "なし", tone: "muted" }, "プラチナ・ビジネス（無料）"] },
            { head: "JALマイル", cells: [{ text: "登録できない", tone: "muted" }, "プラチナ・ビジネス（最大1.125%）"] },
          ],
          checked: [{ label: "クレディセゾン", date: SZ_D }],
          sourceIds: ["sz-cob", "sz-pb"],
          latestNotice: true,
        },
        {
          type: "note",
          tone: "info",
          body: "他社の年会費無料のビジネスカードとは、公式で確かめた数字がないので比べない。「どれが得か」ではなく、年会費0円で経費を分けられることと、使うサービスで4倍になるかで話す。",
        },
      ],
    },

    // ===== 8 強み =====
    {
      id: "sc-strengths",
      audience: "both",
      kind: "strengths",
      title: "このカードの強み",
      shortLabel: "強み",
      conclusion: "持つ費用が0円で、書類が少なく、スタッフにも無料で配れて、ネットのビジネスサービスでポイントが貯まる",
      blocks: [
        {
          type: "strengths",
          items: [
            {
              what: "年会費が無料",
              why: "本会員も追加カードも年会費無料。持っているだけで費用がかからない",
              pitch: "「年会費はかかりません。経費用の1枚として持てます」",
              evidence: "カード基本情報「年会費 無料」「追加カード 無料」",
              sourceIds: ["sz-cob"],
            },
            {
              what: "決算書・登記簿がなくても申し込める",
              why: "個人として審査するので、決算書や法人の登記簿は要らない",
              pitch: "「開業したばかりでも申し込めます。審査はカード会社が行います」",
              evidence: "カードの特長「登記簿がなくても個人与信で審査ができる」",
              sourceIds: ["sz-cob"],
            },
            {
              what: "スタッフ用のカードも無料",
              why: "本会員とほぼ同じ機能の追加カードを最大9枚、無料で作れる。立て替え精算をなくせる",
              pitch: "「スタッフさん用のカードも無料で作れます」",
              evidence: "よくある質問「社員用のカードは作れますか？」",
              sourceIds: ["sz-cob"],
            },
            {
              what: "ネットのビジネスサービスで4倍",
              why: "ヤフービジネスサービス・クラウドワークス・アマゾン ウェブ サービスなどで最大2%還元",
              pitch: "「ネットのサービス代の支払いで、ポイントが4倍になります」",
              evidence: "カードの特長「ビジネスに役立つウェブサービスご利用で最大2％還元」",
              sourceIds: ["sz-cob"],
            },
          ],
        },
      ],
    },

    // ===== 9 商談の流れ =====
    {
      id: "sc-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "経費と生活費がまざっていないかを聞き、年会費0円で分けられることを伝える。ないものも先に言う",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "最初の一言", body: "経費の払い方の話をしてよいか許可をもらう", say: "「お店の経費とご自分のお支払い、同じカードで払っていませんか？」" },
            { title: "悩みを聞く", body: "確定申告の仕分け、スタッフの立て替え、ネットのサービス代", say: "「スタッフさんが立て替えることはありますか？」" },
            { title: "提案", body: "年会費0円で経費専用にできる。追加カードも無料", say: "「年会費0円のビジネスカードを経費専用にすると、明細がそのまま経費の記録になります」" },
            { title: "ないものも言う", body: "保険・ラウンジ・マイルはない。ほしければプラチナ・ビジネス", say: "「旅行の保険はついていません。出張が多いならこちらのカードもあります」" },
            { title: "申込", body: "審査があること、確認の電話、受け取りの書類を伝え、本人に入力してもらう", say: "「入力はご本人にお願いしています。結果はメールで届きます」" },
          ],
        },
      ],
    },

    // ===== 10 場面ごとの一言 =====
    {
      id: "sc-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "「0円で経費を分ける」を軸に、お店の言葉で短く",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "開業したばかり", line: "「決算書がなくても申し込める、年会費0円のビジネスカードです」", point: "審査の結果は約束しない" },
            { scene: "確定申告が大変そう", line: "「経費だけこのカードで払えば、明細がそのまま経費の記録になります」", point: "税務の判断はしない" },
            { scene: "ネット通販・サーバー代が多い", line: "「ヤフーのビジネスサービスやAWSなどの支払いは、ポイントが4倍です」", point: "対象は公式の一覧で確かめてもらう" },
            { scene: "スタッフが多い", line: "「スタッフさん用のカードも無料で9枚まで作れます」", point: "利用分は本会員の請求にまとまる" },
            { scene: "出張が多いと分かった", line: "「旅行の保険がついたプラチナ・ビジネスもあります。違いを表で見ましょう」", point: "合う方を一緒に選ぶ" },
            { scene: "締め", line: "「年会費がかからないので、経費用の1枚として持っておくのもありです」", point: "急がせない" },
          ],
        },
      ],
    },

    // ===== 11 断り文句 =====
    {
      id: "sc-objections",
      audience: "sales",
      kind: "objections",
      title: "断り文句と返し方",
      shortLabel: "断り文句",
      conclusion: "否定せず、公式の事実で返す。ないものはないと正直に言う",
      keep: { kinds: ["objections"] },
      blocks: [
        {
          type: "objections",
          items: [
            {
              say: "個人のカードで困っていません。",
              answer: "今のカードはそのままで大丈夫です。年会費0円なので、経費だけをこちらで払うと、確定申告のときに明細から選び出す手間が減ります。",
              check: "確定申告の手間を聞く",
              sourceIds: ["sz-cob", "sz-biz"],
            },
            {
              say: "本当にずっと年会費無料？",
              answer: "公式ページでは、本会員も追加カードも「年会費 無料」と書かれています。年会費の条件の記載はありません。",
              check: "ETCカードも年会費無料（最大5枚）",
              sourceIds: ["sz-cob", "sz-etc"],
            },
            {
              say: "決算書がないと無理でしょう？",
              answer: "このカードは個人として審査するので、決算書・法人の登記簿は要りません。結果はカード会社が決めます。",
              check: "「必ず通る」と言わない",
              sourceIds: ["sz-cob"],
            },
            {
              say: "旅行の保険はついていますか？",
              answer: "このカードには旅行傷害保険・空港ラウンジはついていません。出張が多いなら、保険やラウンジのついたプラチナ・ビジネスもあります。",
              check: "ないものを「ある」と言わない",
              sourceIds: ["sz-cob", "sz-pb"],
            },
            {
              say: "マイルを貯めたいんだけど。",
              answer: "このカードは SAISON MILE CLUB に登録できません。JALマイルならプラチナ・ビジネス（最大1.125%）が合います。",
              check: "年会費33,000円（税込）も伝える",
              sourceIds: ["sz-cob", "sz-pb"],
            },
            {
              say: "会社の口座から落としたい。",
              answer: "代表者名併記の法人口座を設定できます。カードと一緒に届く口座振替依頼書を返送する形です。",
              check: "ネット申込では法人口座を登録できない",
              sourceIds: ["sz-cob", "sz-biz"],
            },
            {
              say: "限度額が低いと困る。",
              answer: "限度額は審査で決まるので、私からはお約束できません。法人税の支払いなどで一時的に枠を上げる申込もできます（審査あり）。",
              check: "金額を言わない",
              sourceIds: ["sz-cob"],
            },
          ],
        },
      ],
    },

    // ===== 12 言ってはいけない =====
    {
      id: "sc-donts",
      audience: "sales",
      kind: "donts",
      title: "聞いてはいけない・言ってはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "審査・限度額を言い切らない。ない特典をあるように言わない",
      blocks: [
        {
          type: "donts",
          items: [
            ...SZ_COMMON_DONTS,
            {
              text: "「保険もラウンジもついています」",
              why: "コバルト・ビジネスには旅行傷害保険・ショッピング安心保険・空港ラウンジはない",
              instead: "「保険はついていません。ほしければプラチナ・ビジネスです」",
            },
            {
              text: "「どこで使ってもポイント4倍です」",
              why: "4倍は特定の加盟店だけ。ふだんは1,000円で1ポイント",
              instead: "「ヤフービジネスサービスなど、決まったサービスで4倍です」",
            },
            {
              text: "「ネットのサービスなら、どこでもポイント4倍です」",
              why: "4倍は公式の一覧に載っている10社だけ（AWS・エックスサーバー・お名前.com・モノタロウ など）",
              instead: "「公式の一覧に載っているサービスで4倍です。お使いのサービスが入っているか一緒に見ましょう」",
            },
          ],
        },
      ],
    },

    // ===== 13 商談前の確認 =====
    {
      id: "sc-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "経費の払い方・ほしい特典・申込の条件・最新の特典を確かめる",
      blocks: [
        {
          type: "checklist",
          groups: [
            {
              title: "お店の様子を聞く",
              items: [
                "経費と生活費を同じカード・現金で払っていないか",
                "スタッフの立て替えがあるか（追加カードの枚数）",
                "ネットのビジネスサービス（ヤフー・クラウドワークス・AWS など）の支払いがあるか",
                "出張・旅行が多いか、マイルがほしいか（ならプラチナ・ビジネス）",
              ],
            },
            {
              title: "申込の条件",
              items: ["個人事業主・フリーランス・経営者か（高校生を除く）", "本人確認の書類（写真付き）", "法人口座にするなら代表者名併記の口座か"],
            },
            ...SZ_COMMON_PREP.map((g) =>
              g.title === "行く前に公式で最新を確認"
                ? { ...g, items: ["年会費が今も無料か", "入会特典（キャンペーン）の中身と期間", "ポイント4倍の対象の加盟店"] }
                : g,
            ),
          ],
        },
      ],
    },
  ],
};
