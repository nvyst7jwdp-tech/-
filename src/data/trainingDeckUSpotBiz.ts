// U-SPOT biz（prod-3-3）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// 数字は USEN NETWORKS の公式サイト（U-SPOT biz・U-STATION 6・USEN Smart Wi-Fi・USEN光 plus のページ）で 2026-12-14 に確かめたもの。
// 2026-12-15：重要事項説明書（2026年12月15日以降の申込の版・12月14日以前の版）で、改定は親機の基本利用料
// （2,728円→3,278円）、子機増設は1,628円のまま、最低利用期間24か月・解約違約金（法人5,000円／個人は基本利用料1か月分）を確かめた。
import type { TrainingDeck } from "./trainingDeckTypes";

const D = "2026-12-14";

export const USPOT_BIZ_DECK: TrainingDeck = {
  productId: "prod-3-3",
  sources: [
    { id: "us-spot", label: "U-SPOT biz 公式（特徴・料金・流れ・よくある質問）", url: "https://usen-networks.ne.jp/spot/", checkedDate: D },
    { id: "us-usta6", label: "U-STATION 6 公式（料金・最低利用期間）", url: "https://usen-networks.ne.jp/usta6/", checkedDate: D },
    { id: "us-usw", label: "USEN Smart Wi-Fi Powered by eero 公式（料金・ご契約に関して）", url: "https://usen-networks.ne.jp/usw/", checkedDate: D },
    { id: "uh-plus", label: "USEN光 plus 料金プラン（公式）", url: "https://usen-networks.ne.jp/hikariplus/", checkedDate: D },
    { id: "us-js02", label: "U-SPOT biz 重要事項説明書（2026年12月15日以降の申込）", url: "https://usen-networks.co.jp/pdf/U-SPOT_biz02_js.pdf", checkedDate: "2026-12-15" },
    { id: "us-js01", label: "U-SPOT biz 重要事項説明書（2026年12月14日以前の申込）", url: "https://usen-networks.co.jp/pdf/U-SPOT_biz_js.pdf", checkedDate: "2026-12-15" },
    { id: "us-faq-area", label: "USEN NETWORKS よくあるご質問：大きな店舗ですが、1台で大丈夫ですか？（U-SPOT biz・公式）", url: "https://faq.usen-networks.ne.jp/faq_detail.html?id=118&category=18&page=1", checkedDate: "2026-12-15" },
    { id: "us-faq-ip", label: "USEN NETWORKS よくあるご質問：U-SPOT bizは固定IPですか？（公式）", url: "https://faq.usen-networks.ne.jp/faq_detail.html?id=119&category=18&page=1", checkedDate: "2026-12-15" },
    { id: "us-kiyaku02", label: "U-SPOT biz 契約約款（2026年12月15日版）", url: "https://usen-networks.co.jp/pdf/U-SPOT_biz02_kiyaku.pdf", checkedDate: "2026-12-15" },
  ],
  summary: [
    "プロバイダつきのお店・会社向け Wi-Fi。==業務用と来店客用を分けて==、お客さんは登録なしでつながる。",
    "料金は親機 月3,278円（==2026年12月15日以降の申込==。14日以前は2,728円）・子機 月1,628円・設置工事＋設定 22,000円（税込）。",
    "光回線の契約が要る。最低利用期間は==24か月==で、その間の解約は法人5,000円・個人は基本利用料1か月分（重要事項説明書）。",
  ],
  toConfirm: [
    "U-SPOT biz を使うとき、今のプロバイダを解約してよいか（プロバイダ標準搭載と公式にあるが、回線ごとの扱いは公式に記載なし）",
    "子機を何台までつけられるか（公式に記載なし。1台の接続は最大200台・理論値）。親機1台の広さの目安は、公式のよくある質問で「直径20mを推奨、超える広さは子機」と確かめた（2026-12-15）",
    "固定IPか動的IPか（公式のよくある質問は「いいえ。動的IPです。」のあとに「動的IPはご利用いただけません」と続き、文が食い違っている。固定IPが要るお店は申込の前に USEN NETWORKS に確かめる）",
    "ダッシュボードの男女比・平均来店日数の集め方の細かい点（約款では、来店客は USEN NETWORKS が指定するアプリを通じてつなぐとだけある）",
    "申込から設置までの日数（公式に記載なし）",
    "家庭用ルーター・ほかの会社の業務用 Wi-Fi の料金（今回は公式で確かめていない）",
  ],
  checklist: [
    { id: "overview", label: "U-SPOT biz を「業務用と来店客用を分ける、プロバイダつきのお店の Wi-Fi」と一言で言える", chapterId: "us-overview" },
    { id: "fit", label: "光回線があるか・お店の広さ・お客さんの滞在時間を確かめた", chapterId: "us-fit" },
    { id: "price", label: "親機・子機・設置費用と、12月15日からの改定を説明できる", chapterId: "us-plans" },
    { id: "flow", label: "申込から使い始めるまでの4つの手順と、設置場所の準備を案内した", chapterId: "us-apply" },
    { id: "cautions", label: "言ってはいけないこと（200台までずっと速い・絶対に安全 など）を避けた", chapterId: "us-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "us-objections" },
  ],
  chapters: [
    // ===== 1 概要（どちらにも） =====
    {
      id: "us-overview",
      audience: "both",
      kind: "overview",
      title: "U-SPOT biz をひと目で",
      shortLabel: "概要",
      conclusion: "プロバイダつきで、業務用と来店客用のネットワークを分けられる、お店・会社向けのフリー Wi-Fi",
      keep: { kinds: ["overview"] },
      blocks: [
        {
          type: "kpis",
          items: [
            { value: "200", unit: "台", label: "1台あたりの同時接続", note: "理論値。状況によって変わる", sourceIds: ["us-spot"] },
            { value: "5", unit: "か国語", label: "認証画面の言語", note: "日本語・英語・韓国語・簡体中文・繁体中文", sourceIds: ["us-spot"] },
            { value: "140", unit: "か所以上", label: "全国の出張修理の拠点", note: "24時間365日のサポート", sourceIds: ["us-spot"] },
          ],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんなサービス？",
              items: [
                "USEN NETWORKS の、オフィス・店舗向けのフリー Wi-Fi サービス",
                "IPv6 のプロバイダが標準でついていて、光回線の契約があれば使える",
                "Wi-Fi6 に対応。1台で最大200台まで同時につなげる（理論値）",
                "業務用と来店客用のネットワークを完全に分けられる",
                "技術スタッフが設置工事から電波のチェックまで行う",
                "固定IPかどうかは要確認（公式のよくある質問の文が食い違っている）。固定IPが要るお店は申込の前に確かめる",
              ],
              sourceIds: ["us-spot", "us-faq-ip"],
            },
          ],
          right: [
            {
              type: "cards",
              title: "ひとつの機械で2つの Wi-Fi",
              items: [
                { icon: "shield", title: "業務用", body: "レジ・注文の端末・お店のパソコン用。お客さんからはのぞけない", sourceIds: ["us-spot"] },
                { icon: "users", title: "来店客用", body: "メールアドレスや SNS の登録なしで、簡単な認証でつながる", sourceIds: ["us-spot"] },
                { icon: "chart", title: "ダッシュボード", body: "利用者の推移・来店の男女比・平均来店日数をグラフで見られる", sourceIds: ["us-spot"] },
              ],
            },
          ],
        },
      ],
    },

    // ===== 2 お店：お客さんがつながるまで・困ったとき =====
    {
      id: "us-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "お客さんがつながるまで・困ったとき",
      shortLabel: "つながるまで",
      conclusion: "お客さんは認証画面から登録なしでつながる。故障は24時間365日受け付け、ルーターは無償で交換",
      blocks: [
        {
          type: "stepsPair",
          left: {
            title: "来店客がつながるまで",
            steps: [
              "スマホの Wi-Fi の一覧からお店の Wi-Fi を選ぶ",
              "認証画面が出る（日本語・英語・韓国語・簡体中文・繁体中文）",
              "メールアドレスや SNS の登録なしで、簡単な認証",
              "インターネットにつながる。業務用のネットワークには入れない",
            ],
          },
          right: {
            title: "故障・トラブルのとき",
            steps: [
              "24時間365日のサポートに連絡",
              "全国140か所以上の出張修理の拠点から対応",
              "Wi-Fi ルーターは無償交換の保証つき",
              "利用状況はダッシュボードで確かめられる",
            ],
          },
          sourceIds: ["us-spot"],
        },
        {
          type: "steps",
          title: "毎月の支払い",
          steps: [
            { title: "支払い方法を選ぶ", body: "クレジットカードか、掛け払い決済サービス（株式会社ネットプロテクションズが請求）" },
            { title: "掛け払いの払い方", body: "銀行振込・コンビニ振込・口座振替。振込で請求書の郵送を選ぶと275円（税込）がかかる" },
            { title: "明細と多店舗", body: "WEB でも明細を見られる。複数の店の請求書を本社にまとめて送ることもできる（担当に相談）" },
          ],
          sourceIds: ["us-spot"],
        },
        {
          type: "cards",
          title: "お店で使えること",
          items: [
            { icon: "megaphone", title: "外国のお客さんへの案内", body: "認証画面が5か国語。訪日のお客さんにも案内しやすい", sourceIds: ["us-spot"] },
            { icon: "chart", title: "お店の運営の見直し", body: "利用者の推移・男女比・平均来店日数を、運営や集客の見直しに使える", sourceIds: ["us-spot"] },
            { icon: "map", title: "広いお店は子機", body: "子機（増設用のアクセスポイント）を足すと、店の隅まで電波が届く", sourceIds: ["us-spot"] },
          ],
        },
      ],
    },

    // ===== 3 お店：費用の一覧 =====
    {
      id: "us-plans",
      audience: "store",
      kind: "plans",
      title: "かかる費用の一覧",
      shortLabel: "費用の一覧",
      conclusion: "親機 月3,278円（2026年12月15日以降の申込）＋子機の台数分＋最初の設置工事・設定22,000円（税込）。最低利用期間24か月",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "U-SPOT biz の料金（税込）",
          columns: ["項目", "金額", "メモ"],
          rows: [
            { head: "親機（基本利用料）", cells: ["月3,278円", "2026年12月15日以降の申込。プロバイダが標準でつく"] },
            { head: "親機（改定前）", cells: ["月2,728円", "2026年12月14日以前に申し込んだお店"] },
            { head: "子機（1台あたり）", cells: ["月1,628円", "増設用のアクセスポイント。改定はなし"] },
            { head: "設置工事＋設定費用", cells: ["22,000円（最初に1回）", "登録事務手数料＋出張設置工事費。配線や機器が足りないと追加工事（有償）"] },
            { head: "請求書の郵送", cells: ["275円", "掛け払いで銀行振込・コンビニ振込にし、郵送を選んだとき"] },
            { head: "最低利用期間内の解約", cells: ["法人5,000円／個人は基本利用料1か月分", "最低利用期間は始まった月を1か月目として24か月目まで（不課税）"] },
            { head: "機器をなくした・返さない", cells: ["30,000円", "機器損害金（不課税）"] },
          ],
          checked: [{ label: "U-SPOT biz・重要事項説明書", date: "2026-12-15" }],
          sourceIds: ["us-spot", "us-js02", "us-js01"],
          latestNotice: true,
          notes: ["光回線の契約が別に必要（例：USEN光 plus はにねん割でファミリー月4,730円・マンション月3,630円、税込）", "月額は始まった月の翌月からかかる。解約は希望月の前月末までに連絡し、希望月の末で終わる"],
        },
        {
          type: "table",
          title: "お店のネットに毎月かかるもの（組み合わせの例・税込）",
          lead: "U-SPOT biz はプロバイダつき。回線は別の契約になる",
          columns: ["項目", "例", "月額"],
          rows: [
            { head: "光回線", cells: ["USEN光 plus ファミリー（にねん割）", "4,730円"] },
            { head: "光回線", cells: ["USEN光 plus マンション（にねん割）", "3,630円"] },
            { head: "Wi-Fi（親機）", cells: ["U-SPOT biz 親機（2026年12月15日以降の申込）", "3,278円"] },
            { head: "Wi-Fi（子機）", cells: ["U-SPOT biz 子機（1台あたり）", "1,628円"] },
          ],
          checked: [
            { label: "U-SPOT biz", date: "2026-12-15" },
            { label: "USEN光 plus", date: D },
          ],
          sourceIds: ["us-spot", "us-js02", "uh-plus"],
          latestNotice: true,
          notes: ["今の回線とプロバイダを使い続けるか、どれを解約できるかは、お店の契約を見て確かめる"],
        },
      ],
    },

    // ===== 4 お店：向いているお店・条件 =====
    {
      id: "us-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "向いているお店・使うための条件",
      shortLabel: "向いているお店",
      conclusion: "お客さんの滞在が長く、レジや注文の端末もネットにつなぐお店に向く。光回線が前提",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いているお店",
          items: [
            { icon: "tablet", title: "家庭用ルーター1台で全部つないでいる", body: "レジとお客さんのスマホを分けたいお店。業務用と来店客用を完全に分けられる", sourceIds: ["us-spot"] },
            { icon: "clock", title: "滞在時間が長い", body: "カフェ・居酒屋・美容室など「Wi-Fi ありますか？」と聞かれるお店" },
            { icon: "megaphone", title: "外国のお客さんが多い", body: "認証画面が5か国語", sourceIds: ["us-spot"] },
            { icon: "users", title: "人が多く集まる", body: "1台で最大200台（理論値）。広い店は子機を足す", sourceIds: ["us-spot"] },
          ],
        },
        {
          type: "cards",
          title: "合わないかもしれないお店",
          tone: "caution",
          items: [
            { icon: "x", title: "光回線を引けない", body: "U-SPOT biz は光回線の契約が前提", sourceIds: ["us-spot"] },
            { icon: "store", title: "持ち帰りだけ・滞在が数分", body: "来店客用 Wi-Fi の出番が少ない" },
            { icon: "shield", title: "すでに業務用の機器がそろっている", body: "大きな施設で専用の機器・保守を入れているなら、今の契約と比べる" },
          ],
        },
        {
          type: "points",
          title: "使うための条件（公式より）",
          items: [
            "光回線の契約があること（プロバイダは標準でついている）",
            "設置工事・設定は USEN NETWORKS の技術スタッフが行う（設置工事＋設定費用 22,000円・税込）",
            "接続台数の最大200台は理論値で、状況によって変わる",
            "申込は USEN NETWORKS 経由。利用規約・契約約款・重要事項説明書を読んでから申し込む",
          ],
          sourceIds: ["us-spot"],
        },
      ],
    },

    // ===== 5 お店：申込から使い始めるまで =====
    {
      id: "us-apply",
      audience: "store",
      kind: "flow",
      title: "申込から使い始めるまで",
      shortLabel: "申込〜開始",
      conclusion: "申込→電話で説明→設置と設定→利用開始の4つ。設置の場所と電源・LAN を先に決めておく",
      keep: { kinds: ["flow"] },
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "申込", body: "問い合わせフォームか電話で申し込む", who: "お店" },
            { title: "電話で説明", body: "USEN NETWORKS から電話で、必要なことの説明がある", who: "USEN" },
            { title: "機器の設置・設定", body: "技術スタッフが設置工事から電波のチェックまで行う", who: "USEN", days: "要確認" },
            { title: "利用開始", body: "来店客用・業務用の Wi-Fi が使えるようになる", who: "お店" },
          ],
          note: "申込から設置までの日数は公式に書かれていない（要確認）。月額は機器を全部引き渡した日（提供開始日）の翌月からかかる",

          sourceIds: ["us-spot"],
        },
        {
          type: "points",
          title: "準備すること",
          items: [
            "今の光回線の契約（回線の会社・タイプ・速度）",
            "お店の広さ・フロア数・席の配置（公式は親機1台で直径20mを推奨。それを超える広さなら子機を申し込む）",
            "機器を置ける場所と、近くの電源・LAN の口",
            "業務用につなぐ機器（レジ・注文の端末・パソコン・カメラなど）の数",
            "支払い方法（クレジットカードか掛け払い）と、多店舗なら請求書の送り先",
          ],
          sourceIds: ["us-spot", "us-faq-area"],
        },
        {
          type: "note",
          tone: "info",
          body: "契約約款と重要事項説明書は、2026年12月15日以降の申込（親機3,278円）と、12月14日以前の申込（親機2,728円）で版が分かれている。申込の前に新しい版を確かめる。",
          sourceIds: ["us-spot", "us-js02", "us-kiyaku02"],
        },
      ],
    },

    // ===== 6 プラン・費用の比較（どちらにも） =====
    {
      id: "us-plan-compare",
      audience: "both",
      kind: "plan_compare",
      title: "USEN の業務用 Wi-Fi を比べる",
      shortLabel: "Wi-Fi の比較",
      conclusion: "回線があってプロバイダもまとめたいなら U-SPOT biz。回線・プロバイダが別にあるなら U-STATION 6 も比べる",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        {
          type: "table",
          title: "U-SPOT biz・U-STATION 6・USEN Smart Wi-Fi（税込）",
          columns: ["項目", "U-SPOT biz", "U-STATION 6", "USEN Smart Wi-Fi"],
          rows: [
            { head: "月額", cells: ["親機3,278円・子機1,628円", "1台4,070円", "親機2,200円〜・子機1,100円〜"] },
            { head: "最初の費用", cells: ["設置工事＋設定 22,000円", { text: "無料（届いたらコンセントに挿すだけ）", tone: "good" }, "初期設定・設置工事が要るときは別料金"] },
            { head: "同時接続", cells: ["最大200台（理論値）", "100台まで（推奨）", "親機の機種で100台・250台"] },
            { head: "必要な契約", cells: ["光回線（プロバイダは標準搭載）", "回線とプロバイダが別に必要", "USEN光 plus か USEN NET"] },
            { head: "最低利用期間", cells: ["24か月（以内の解約は法人5,000円・個人は基本利用料1か月分）", "24か月（以内の解約は解約事務手数料11,000円）", "24か月（以内の解約は1台10,000円・不課税）"] },
            { head: "業務用と来客用", cells: ["完全に分けられる", "1台で業務用も来訪者用も使える", "複数の SSID で分けられる"] },
          ],
          highlightCol: 1,
          checked: [
            { label: "U-SPOT biz", date: "2026-12-15" },
            { label: "U-STATION 6", date: D },
            { label: "USEN Smart Wi-Fi", date: D },
          ],
          sourceIds: ["us-spot", "us-js02", "us-usta6", "us-usw"],
          latestNotice: true,
          notes: ["U-SPOT biz の親機は2026年12月15日以降の申込で3,278円（14日以前の申込は2,728円）", "USEN Smart Wi-Fi は、USEN光 plus・USEN NET を解約すると同時に解約になる"],
        },
        {
          type: "table",
          title: "どれを選ぶかの目安",
          columns: ["お店の状況", "まず比べるもの", "理由"],
          rows: [
            { head: "光回線があり、プロバイダもまとめたい", cells: ["U-SPOT biz", "プロバイダが標準でつき、光回線があれば使える"] },
            { head: "回線もプロバイダもある・設置費をかけたくない", cells: ["U-STATION 6", "初期費用なし。設定済みの機器が届く"] },
            { head: "USEN光 plus・USEN NET を使っている", cells: ["USEN Smart Wi-Fi", "どちらかの契約が条件。複数の SSID・脅威からの保護など"] },
            { head: "お客さんの接続の様子を見たい", cells: ["U-SPOT biz", "利用者の推移・男女比・平均来店日数をグラフで見られる"] },
          ],
          checked: [{ label: "USEN NETWORKS", date: D }],
          sourceIds: ["us-spot", "us-usta6", "us-usw"],
        },
      ],
    },

    // ===== 7 他との比較（どちらにも） =====
    {
      id: "us-compare",
      audience: "both",
      kind: "comparison",
      title: "家庭用ルーター・ほかの Wi-Fi と比べる",
      shortLabel: "他との比較",
      conclusion: "違いは、業務用と来店客用の分け方・設置と保守・認証画面。他社の料金は公式で確かめてから比べる",
      keep: { kinds: ["comparison"] },
      blocks: [
        {
          type: "table",
          title: "U-SPOT biz・家庭用ルーター・ほかの業務用 Wi-Fi",
          columns: ["項目", "U-SPOT biz", "家庭用ルーター（市販）", "ほかの会社の業務用 Wi-Fi"],
          rows: [
            { head: "業務用と来店客用", cells: ["完全に分けられる", "機種による（ゲスト機能があるかは機種ごとに確かめる）", { text: "要確認（会社ごとに違う）", tone: "check" }] },
            { head: "お客さんの接続", cells: ["登録なしの簡単な認証・5か国語の画面", "パスワードを伝える形が多い", { text: "要確認", tone: "check" }] },
            { head: "設置・電波チェック", cells: ["技術スタッフが行う", "お店が自分で", { text: "要確認", tone: "check" }] },
            { head: "故障のとき", cells: ["24時間365日・出張修理140か所以上・ルーター無償交換", "お店が自分で買い替え", { text: "要確認", tone: "check" }] },
            { head: "利用状況", cells: ["ダッシュボードでグラフ化", { text: "なし", tone: "muted" }, { text: "要確認", tone: "check" }] },
          ],
          highlightCol: 1,
          checked: [{ label: "U-SPOT biz", date: D }],
          sourceIds: ["us-spot"],
          notes: ["家庭用ルーター・ほかの会社の業務用 Wi-Fi は公式で確かめていない。お店の機種の説明書・相手の公式ページで比べる"],
        },
        {
          type: "points",
          title: "家庭用ルーター1台で困りやすいこと（お店に聞くこと）",
          items: [
            "お客さんにパスワードを教えると、レジやパソコンと同じネットワークに入れてしまわないか",
            "混む時間に、レジや注文の端末の通信が遅くならないか",
            "壊れたとき、だれがいつ直すか（営業中に止まると会計に響く）",
            "店の奥や2階まで電波が届いているか",
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "比べるときは値段だけでなく、だれが設置して、壊れたときにだれが直すかまで並べて見せる。",
        },
      ],
    },

    // ===== 8 強み（どちらにも） =====
    {
      id: "us-strengths",
      audience: "both",
      kind: "strengths",
      title: "U-SPOT biz の強み",
      shortLabel: "強み",
      conclusion: "業務用を守りながら、お客さんは登録なしでつながる。設置から修理まで任せられる",
      blocks: [
        {
          type: "strengths",
          items: [
            {
              what: "業務用と来店客用を完全に分ける",
              why: "ネットワークを分けるので、来店客に業務用のネットワークをのぞかれない",
              pitch: "「レジやお店のパソコンと、お客さんの Wi-Fi を別にできます」",
              evidence: "公式ページ「万全なセキュリティ」",
              sourceIds: ["us-spot"],
            },
            {
              what: "お客さんがすぐつながる",
              why: "メールアドレスや SNS の登録なしで、簡単な認証でつながる。認証画面は5か国語",
              pitch: "「パスワードを聞かれる手間が減り、外国のお客さんにも案内しやすくなります」",
              evidence: "公式ページ「簡単認証」「多言語標準対応」",
              sourceIds: ["us-spot"],
            },
            {
              what: "設置から修理まで任せられる",
              why: "技術スタッフが設置と電波チェックを行い、24時間365日のサポート・全国140か所以上の出張修理拠点・ルーターの無償交換保証がある",
              pitch: "「設置も、壊れたときの交換も USEN がやります」",
              evidence: "公式ページ「24時間365日の安心サポート」「設置工事や電波チェックもお任せ」",
              sourceIds: ["us-spot"],
            },
            {
              what: "プロバイダつきで多くつながる",
              why: "IPv6 のプロバイダが標準でつき、Wi-Fi6 で1台最大200台（理論値）",
              pitch: "「光回線があれば、プロバイダごとまとめて使えます」",
              evidence: "公式ページ「IPv6プロバイダ標準搭載」、よくある質問",
              sourceIds: ["us-spot"],
            },
            {
              what: "お店の利用状況が見える",
              why: "ダッシュボードで利用者の推移・来店の男女比・平均来店日数をグラフで見られる",
              pitch: "「Wi-Fi の利用から、お客さんの様子を見て集客に生かせます」",
              evidence: "公式ページ「ダッシュボードで Wi-Fi 利用状況を可視化」",
              sourceIds: ["us-spot"],
            },
          ],
        },
      ],
    },

    // ===== 9 営業：商談の流れ =====
    {
      id: "us-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "今の Wi-Fi の困りごとを聞き、回線と広さを確かめてから台数と費用を出す",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "最初の一言", body: "Wi-Fi を聞かれることがあるか、今どうしているかを聞く", say: "「お客さんから『Wi-Fi ありますか？』と聞かれることはありますか？」" },
            { title: "今の Wi-Fi を見る", body: "ルーターは家庭用か業務用か、レジとお客さんが同じネットワークか", say: "「レジとお客さんの Wi-Fi は、同じルーターですか？」" },
            { title: "回線と広さを確かめる", body: "光回線の契約・速度、店の広さ・フロア数・置き場所", say: "「店の奥や2階まで、電波は届いていますか？」" },
            { title: "提案と費用", body: "分けられることを説明し、親機・子機の台数と費用を表で見せる", say: "「この広さなら親機と子機◯台で、毎月はこうなります」" },
            { title: "申込", body: "条件（光回線・約款・改定）を説明し、設置の日を決める", say: "「設置は技術スタッフが行います。置き場所だけ決めておきましょう」" },
          ],
        },
      ],
    },

    // ===== 10 営業：場面ごとの一言 =====
    {
      id: "us-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "「分けて安心・登録なしでつながる・任せられる」を短く言う",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "家庭用ルーターを使っている", line: "「お客さんとレジが同じネットワークだと心配です。U-SPOT biz なら分けられます」", point: "怖がらせすぎない。事実だけ伝える" },
            { scene: "パスワードを毎回聞かれる", line: "「お客さんは登録なしで、画面を押すだけでつながります」", point: "認証画面は5か国語" },
            { scene: "外国のお客さんが多い", line: "「認証画面が英語・韓国語・中国語（簡体・繁体）にも対応しています」", point: "5か国語と正しく言う" },
            { scene: "壊れたときが心配", line: "「24時間365日受け付けで、ルーターは無償で交換します」", point: "出張修理拠点は全国140か所以上" },
            { scene: "値段を聞かれた", line: "「親機は月3,278円、設置と設定が最初に22,000円です（税込）。最低利用期間は24か月です」", point: "2026年12月14日以前の申込は2,728円（改定は親機だけ。子機は1,628円のまま）" },
            { scene: "締め", line: "「置き場所と電源の場所だけ見せてください。台数の目安をお出しします」", point: "広さと置き場所を一緒に見る" },
          ],
        },
      ],
    },

    // ===== 11 営業：断り文句と返し方 =====
    {
      id: "us-objections",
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
              say: "家電量販店のルーターで足りています。",
              answer: "お客さんとレジが同じネットワークだと、のぞかれる心配があります。U-SPOT biz は業務用と来店客用を完全に分け、壊れたときはルーターを無償で交換します。",
              check: "今のルーターが家庭用か・何年使っているか",
              sourceIds: ["us-spot"],
            },
            {
              say: "Wi-Fi をつなぐとネットが遅くなりませんか？",
              answer: "Wi-Fi6 で1台最大200台つなげます（理論値）。混み具合は回線の速さやお客さんの数で変わるので、今の回線も一緒に確かめます。",
              check: "回線の速さと、混む時間の人数",
              sourceIds: ["us-spot"],
            },
            {
              say: "設定やパスワードの管理が面倒。",
              answer: "設置と電波のチェックは技術スタッフが行います。お客さんは登録なしの簡単な認証でつながるので、パスワードを毎回伝える手間も減ります。",
              check: "機器の置き場所・電源・LAN の口",
              sourceIds: ["us-spot"],
            },
            {
              say: "うちは光回線を引いていない。",
              answer: "U-SPOT biz は光回線の契約が前提です。光回線から一緒に考えるなら、USEN光 plus もご案内できます。",
              check: "建物に光回線を引けるか",
              sourceIds: ["us-spot", "uh-plus"],
            },
            {
              say: "最初の22,000円が高い。",
              answer: "設置工事と設定、電波のチェックまで含んだ費用です。初期費用をかけたくない場合は、回線とプロバイダが別にあれば初期費用無料の U-STATION 6 も比べられます。",
              check: "U-STATION 6 は最低利用期間24か月",
              sourceIds: ["us-spot", "us-usta6"],
            },
            {
              say: "途中でやめたらいくらかかる？",
              answer: "最低利用期間は24か月です。その間にやめると、法人は5,000円、個人は基本利用料の1か月分がかかります。重要事項説明書でもお渡しします。",
              check: "最低利用期間24か月。その間の解約は法人5,000円・個人は基本利用料1か月分",
              sourceIds: ["us-spot"],
            },
            {
              say: "店が広いから1台じゃ届かないと思う。",
              answer: "子機（増設用のアクセスポイント、1台月1,628円・税込）を足すと、店の隅まで届くようにできます。設置のときに電波もチェックします。",
              check: "フロア数・壁の多さ",
              sourceIds: ["us-spot"],
            },
            {
              say: "お客さんの情報を取られるのが心配。",
              answer: "お客さんはメールアドレスや SNS の登録なしでつながります。お店が見られるのは、利用者の推移などのグラフです。",
              check: "来店客は USEN NETWORKS が指定するアプリを通じてつなぐ（約款）。男女比などの集め方の細かい点は公式に記載なし（要確認）",
              sourceIds: ["us-spot", "us-kiyaku02"],
            },
          ],
        },
      ],
    },

    // ===== 12 営業：言ってはいけないこと =====
    {
      id: "us-donts",
      audience: "sales",
      kind: "donts",
      title: "言ってはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "速さ・安全の言い切りと、改定や解約の条件を落とした説明はしない",
      blocks: [
        {
          type: "donts",
          items: [
            { text: "「200台つないでも、ずっと速いままです」", why: "200台は理論値で、状況によって変わる", instead: "「1台で最大200台（理論値）です」" },
            { text: "「絶対にのぞかれません」「100%安全です」", why: "分けられるのは業務用と来店客用のネットワーク。どんな危険もなくなるとは言えない", instead: "「業務用と来店客用を分けて、のぞかれないようにできます」" },
            { text: "「月2,728円です」と言う", why: "2026年12月15日以降の申込は親機3,278円。設置費用と光回線も別", instead: "「親機は月3,278円、設置が最初に22,000円、光回線は別です（税込）」" },
            { text: "「いつでも無料でやめられます」", why: "最低利用期間24か月。その間の解約は法人5,000円・個人は基本利用料1か月分", instead: "「最低利用期間は24か月です」" },
            { text: "「一番安い業務用 Wi-Fi です」", why: "他社の料金を確かめていない", instead: "設置と保守まで含めた中身で比べる" },
            { text: "お店の今のルーターやパスワードを勝手に触る", why: "お店の大事な設定。止まると営業に響く", instead: "見るだけにして、設定は技術スタッフに任せる" },
          ],
        },
      ],
    },

    // ===== 13 営業：商談前の確認リスト =====
    {
      id: "us-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "光回線・広さ・置き場所・つなぐ機器と、改定・解約の条件を確かめる",
      blocks: [
        {
          type: "checklist",
          groups: [
            {
              title: "お店の環境",
              items: [
                "光回線の契約（会社・タイプ・速度）",
                "今のルーター（家庭用か業務用か・何年使っているか）",
                "店の広さ・フロア数・席の配置",
                "機器の置き場所・電源・LAN の口",
                "業務用につなぐ機器の数（レジ・注文の端末・パソコン・カメラ）",
              ],
            },
            {
              title: "お客さんの様子",
              items: [
                "滞在時間（カフェ・居酒屋・美容室など長いか）",
                "外国のお客さんが多いか",
                "Wi-Fi を聞かれる回数",
              ],
            },
            {
              title: "説明すること",
              items: [
                "親機・子機の月額と設置工事＋設定費用",
                "2026年12月15日以降の申込は親機3,278円（14日以前は2,728円）",
                "光回線の契約が要ること",
                "最低利用期間24か月と、その間の解約違約金（法人5,000円・個人は1か月分）",
              ],
            },
            {
              title: "行く前に公式で最新を確認",
              items: ["親機・子機の月額", "設置工事＋設定費用", "契約約款・重要事項説明書の最新版"],
            },
          ],
        },
      ],
    },
  ],
};
