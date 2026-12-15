// Sb法人携帯（prod-9-1）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// ソフトバンクの法人向け携帯。数字はソフトバンク法人の公式ページ（料金プラン・端末レンタル・スタートガイド・よくある質問）で 2026-12-14 に確かめたもの。
// 端末代・他社の料金は書かない（見積・各社の公式で確かめる）。事務手数料は法人の公式ページの金額（2026-12-15 確認）。
import type { TrainingDeck } from "./trainingDeckTypes";

const D = "2026-12-14";

export const SB_HOJIN_KEITAI_DECK: TrainingDeck = {
  productId: "prod-9-1",
  sources: [
    { id: "sb-top", label: "ソフトバンク 法人携帯・スマートフォン（公式）", url: "https://www.softbank.jp/business/service/mobile/", checkedDate: D },
    { id: "sb-plans", label: "ソフトバンク 法人向け料金プラン・割引サービス一覧（公式）", url: "https://www.softbank.jp/business/service/mobile/price-plan/", checkedDate: D },
    { id: "sb-teigaku", label: "テイガク無制限（ソフトバンク法人 公式）", url: "https://www.softbank.jp/business/service/mobile/price-plan/teigaku-unlimited", checkedDate: D },
    { id: "sb-minifit", label: "ミニフィット2（ソフトバンク法人 公式）", url: "https://www.softbank.jp/business/service/mobile/price-plan/minifit-plan2", checkedDate: D },
    { id: "sb-keitai", label: "ケータイ通話プラン・ケータイ100MBプラン（ソフトバンク法人 公式）", url: "https://www.softbank.jp/business/service/mobile/price-plan/keitai-tuuwa-100m-plan", checkedDate: D },
    { id: "sb-data50", label: "データ通信専用50GBプラン（ソフトバンク法人 公式）", url: "https://www.softbank.jp/business/service/mobile/price-plan/50gb-plan-data-only", checkedDate: D },
    { id: "sb-tsuwa", label: "基本プラン（音声）・通話オプション（ソフトバンク法人 公式）", url: "https://www.softbank.jp/business/service/mobile/price-plan/tsuwakihon-plan", checkedDate: D },
    { id: "sb-rental", label: "モバイル端末レンタルサービス（ソフトバンク法人 公式）", url: "https://www.softbank.jp/business/service/mobile/rental/", checkedDate: D },
    { id: "sb-start", label: "ソフトバンク法人携帯スタートガイド 新規・追加契約（公式）", url: "https://www.softbank.jp/business/support/mobile/start_guide/new", checkedDate: D },
    { id: "sb-faq-docs", label: "よくある質問：法人名義で新規契約するときの必要書類（公式）", url: "https://www.softbank.jp/support/faq/view/10264", checkedDate: D },
    { id: "sb-faq-seal", label: "よくある質問：法人印がなくても手続きできるか（公式）", url: "https://www.softbank.jp/support/faq/view/16802", checkedDate: D },
    { id: "sb-data3", label: "データ通信専用3GBプラン（ソフトバンク法人 公式）", url: "https://www.softbank.jp/business/service/mobile/price-plan/3gb-plan-data-only", checkedDate: "2026-12-15" },
    { id: "sb-shop-new", label: "ショップで新規契約の場合（ソフトバンク法人 公式）", url: "https://www.softbank.jp/business/service/mobile/contract/subscription", checkedDate: "2026-12-15" },
    { id: "sb-shop-mnp", label: "ショップで乗り換えの場合（ソフトバンク法人 公式）", url: "https://www.softbank.jp/business/service/mobile/contract/mnp", checkedDate: "2026-12-15" },
    { id: "ym-biz", label: "ワイモバイル 法人のお客さま（公式）", url: "https://www.ymobile.jp/biz/", checkedDate: "2026-12-15" },
    { id: "ym-rental", label: "ワイモバイル 法人 端末レンタルサービス（公式）", url: "https://www.ymobile.jp/biz/sp/rental/", checkedDate: "2026-12-15" },
    { id: "ym-contact", label: "ワイモバイル 法人のお客さま専用サポート窓口・Bizコンシェル（公式）", url: "https://www.ymobile.jp/biz/support/contact/", checkedDate: "2026-12-15" },
    { id: "sb-faq-pay", label: "よくある質問：契約者以外の口座・カードで払えるか（公式）", url: "https://www.softbank.jp/support/faq/view/10061", checkedDate: D },
  ],
  summary: [
    "データ無制限の「テイガク無制限」は月==7,280円（税抜）==、使った分だけの「ミニフィット2」は月4,780円（税抜）〜。通話は20円（税抜）／30秒、定額のオプションあり。",
    "端末は買う（一括・24回・36回）か、==資産計上が要らない端末レンタル==か、SIMだけ。",
    "2026年7月1日以降の新規・のりかえは12か月以内の解約で契約解除料1,000円（税抜）。事務手数料・端末代は見積もりで確かめる。",
  ],
  toConfirm: [
    "契約事務手数料の税込・税抜（法人の公式ページで「新規 4,950円」「のりかえ 4,500円」と書き方が違う）",
    "端末の代金・レンタル料金（機種と契約で変わる。見積もりで確かめる）",
    "データ通信専用3GBプランの金額（料金一覧のページは「1,200円／月〜」、プランのページは1,580円＋最初の3か月の割引と書き方が違う。提供条件書で確かめる）",
    "個人事業主が法人向けの料金プランで契約するときの書類（公式に記載なし。スタートガイドは法人の書類だけ）",
    "法人の割引・特典（公式は「貴社専用のお見積もり・特典」として個別に出す）",
    "ドコモ・au など他社の法人プランの料金（この資料では比べない。比べるときは各社の公式で確かめる）",
  ],
  checklist: [
    { id: "overview", label: "Sb法人携帯を「会社の名義で持つ携帯。無制限か使った分だけのプラン、端末はレンタルもできる」と一言で言える", chapterId: "sbm-overview" },
    { id: "fit", label: "台数・データと通話の使い方・電波の入り方を聞いた", chapterId: "sbm-fit" },
    { id: "price", label: "2つのプランの月額と通話オプション、契約解除料を説明できる", chapterId: "sbm-cost" },
    { id: "flow", label: "申込の流れと、法人確認書類（発行3か月以内）など必要な書類を案内した", chapterId: "sbm-apply" },
    { id: "cautions", label: "「一番安い」「どこでもつながる」などを言わなかった", chapterId: "sbm-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "sbm-objections" },
  ],
  chapters: [
    // ===== 1 概要 =====
    {
      id: "sbm-overview",
      audience: "both",
      kind: "overview",
      title: "Sb法人携帯をひと目で",
      shortLabel: "概要",
      conclusion: "会社の名義で持つソフトバンクの携帯。データ無制限か使った分だけのプランを選び、端末は買うかレンタル、SIMだけもできる",
      keep: { kinds: ["overview"] },
      blocks: [
        {
          type: "kpis",
          items: [
            { value: "7,280", unit: "円／月", label: "テイガク無制限（税抜）", note: "基本プラン980円＋データ6,300円", sourceIds: ["sb-teigaku"] },
            { value: "4,780", unit: "円／月〜", label: "ミニフィット2（税抜）", note: "データは2〜5GBで使った分だけ", sourceIds: ["sb-minifit"] },
            { value: "2", unit: "年間", label: "レンタル端末の無償交換", note: "故障したとき（無過失の場合）", sourceIds: ["sb-top"] },
          ],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんなサービス？",
              items: [
                "ソフトバンクの法人向けの携帯・スマホ・SIM。会社の名義で契約し、請求も会社にまとまる",
                "料金はデータ無制限の「テイガク無制限」と、使った分だけの「ミニフィット2」が中心。ガラケー用・データ専用のプランもある",
                "通話は20円（税抜）／30秒。5分以内が無料・24時間無料の通話オプションを付けられる",
                "端末は一括購入・割賦（24回・36回）・端末レンタル。手持ちの端末で使う法人SIMだけの契約もできる",
                "管理者向けの「法人コンシェルサイト」（無料）で、利用金額・データ量・代替機の手配などを見られる",
              ],
              sourceIds: ["sb-top", "sb-plans", "sb-start"],
            },
          ],
          right: [
            {
              type: "cards",
              title: "3つの柱",
              items: [
                { icon: "phone", title: "使い方で選ぶ", body: "無制限か使った分だけか。通話オプションも選べる", sourceIds: ["sb-plans"] },
                { icon: "doc", title: "事務が軽い", body: "レンタルなら資産計上が要らず、回線料金とまとめて請求", sourceIds: ["sb-rental"] },
                { icon: "shield", title: "会社で管理", body: "番号を会社で持ち、管理サイトで利用状況や紛失の対応ができる", sourceIds: ["sb-start"] },
              ],
            },
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "スタッフが個人のスマホで仕事の連絡をしているお店は、会社の名義の携帯にすると、辞めたあとも電話番号とお客さんとのやり取りを会社に残せる。11回線以上はソフトバンクの法人窓口が相談を受けている。",
          sourceIds: ["sb-top"],
        },
      ],
    },

    // ===== 2 お店：導入してからの流れ =====
    {
      id: "sbm-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "届いてから、毎月の管理まで",
      shortLabel: "使い方の流れ",
      conclusion: "届いたら番号を確かめて配り、管理サイトに登録。毎月の料金・データ量は管理者がまとめて見る",
      blocks: [
        {
          type: "steps",
          title: "届いてからやること",
          steps: [
            { title: "番号を確かめる", body: "電話番号はSIMカードか端末の外箱に書かれている。ソフトバンクは電話番号と端末の製造番号（IMEI）をひもづけて管理するので、配るときに番号を確かめる" },
            { title: "初期設定", body: "Android・iPhone それぞれの手順で設定し、必要ならデータを移す" },
            { title: "法人コンシェルサイトに登録", body: "管理者向けの無料の管理サイト。新規契約のあと早めに登録する" },
            { title: "スタッフに配る", body: "だれがどの番号を使うかを控えておく" },
          ],
          sourceIds: ["sb-start"],
        },
        {
          type: "cards",
          title: "法人コンシェルサイトでできること（無料）",
          items: [
            { icon: "yen", title: "利用金額の確認", body: "回線ごとの料金を管理者がまとめて見られる", sourceIds: ["sb-start"] },
            { icon: "chart", title: "データ量の確認・追加", body: "使いすぎの回線を見つけ、必要ならデータを足す", sourceIds: ["sb-start"] },
            { icon: "phone", title: "代替機の手配", body: "故障・紛失した端末の代わりを手配できる", sourceIds: ["sb-start"] },
            { icon: "shield", title: "セキュリティの設定", body: "端末のセキュリティの設定ができる", sourceIds: ["sb-start"] },
          ],
        },
        {
          type: "points",
          title: "もしものとき",
          items: [
            "レンタル端末が故障したら、電話1本（またはWebの申請）で、そのまま使える代わりの端末が届く",
            "レンタルの専用ヘルプデスクは365日（オペレーターは9時〜18時）。管理者だけでなく使う人からも問い合わせできる",
            "紛失したときに遠くからロック・消去できる端末管理（MDM）のサービスもある",
            "「一定額ストップサービス」（通話オプションに含まれる）で、利用金額が決めた額をこえたら発信を止められる。5,000円〜10万円を1,000円単位で決める",
          ],
          sourceIds: ["sb-top", "sb-rental", "sb-tsuwa"],
        },
      ],
    },

    // ===== 3 費用 =====
    {
      id: "sbm-cost",
      audience: "store",
      kind: "plans",
      title: "料金プランと通話オプション",
      shortLabel: "料金",
      conclusion: "毎月かかるのは基本プラン（音声）980円＋データの料金。通話は20円／30秒か、定額のオプション（いずれも税抜）",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "スマホのプラン（料金例・月額・税抜）",
          columns: ["項目", "テイガク無制限", "ミニフィット2"],
          rows: [
            { head: "基本プラン（音声）", cells: ["980円", "980円"] },
            { head: "データプラン", cells: ["データテイガク無制限 6,300円", "データプランミニフィット2 3,800円〜"] },
            { head: "月額利用料", cells: ["7,280円", "4,780円〜"] },
            { head: "データ量", cells: ["無制限（直近30日で300GBをこえると最大4.5Mbpsに制御）", "2段階：2GBまで月4,780円、2GBをこえて5GBまで月5,780円（月額利用料・税抜）"] },
            { head: "通話", cells: ["20円／30秒", "20円／30秒"] },
            { head: "使えない機種", cells: ["ガラケー・キッズフォンなど", "みまもりケータイ・キッズフォンなど"] },
            { head: "データシェア", cells: ["法人データシェアなど一部と併用できない", "データシェアの親回線・子回線にできない"] },
          ],
          checked: [{ label: "ソフトバンク", date: D }],
          sourceIds: ["sb-teigaku", "sb-minifit", "sb-shop-new", "sb-shop-mnp"],
          latestNotice: true,
          notes: [
            "端末代・事務手数料は入っていない。事務手数料は法人の公式ページで新規 4,950円（ショップ）、のりかえ 4,500円と書かれている（税込・税抜は要確認）",
            "混雑する時間帯などは速度を制御することがある",
            "ミニフィット2の2段階の金額は、公式のプランのページの図で確かめた",
          ],
        },
        {
          type: "table",
          title: "通話オプション（月額・税抜）",
          columns: ["オプション", "月額", "内容"],
          rows: [
            { head: "なし", cells: ["0円", "国内通話は20円／30秒（家族割引の家族への通話は24時間無料）"] },
            { head: "準定額オプション＋", cells: ["800円", "1回5分以内の国内通話が無料"] },
            { head: "定額オプション＋", cells: ["1,800円", "24時間いつでも国内通話が無料"] },
          ],
          checked: [{ label: "ソフトバンク", date: D }],
          sourceIds: ["sb-plans", "sb-teigaku", "sb-tsuwa"],
          latestNotice: true,
          notes: [
            "2つのオプションには、留守番電話プラス・割込通話・グループ通話・一定額ストップサービスが含まれる",
            "国際電話・0570・0180・104 など、ほかの会社が料金を決めている番号は無料の対象外",
          ],
        },
        {
          type: "table",
          title: "ほかのプラン（料金例・月額・税抜）",
          columns: ["プラン", "月額", "向いている使い方"],
          rows: [
            { head: "ケータイ通話プラン", cells: ["980円", "ガラケー（4G・3Gケータイ・シンプルスマホ）で通話だけ"] },
            { head: "ケータイ100MBプラン", cells: ["1,380円", "ガラケーで通話＋少しのデータ"] },
            { head: "データ通信専用50GBプラン", cells: ["5,300円", "iPad・タブレット・モバイルWi-Fiルーター"] },
            { head: "データ通信専用3GBプラン", cells: ["1,580円（基本プラン（データ）980円＋データプラン3GB 600円）。申込の翌月から3か月は680円引きで900円", "まず手軽にデータを使いたい"] },
          ],
          checked: [{ label: "ソフトバンク", date: D }, { label: "3GBプラン", date: "2026-12-15" }],
          sourceIds: ["sb-keitai", "sb-data50", "sb-plans", "sb-data3"],
          latestNotice: true,
          notes: [
            "2026年7月1日から料金プランの中身と月額が改定されている。前の金額で話さない",
            "3GBプランは3GBをこえると月末まで最大128kbps。料金一覧のページは「1,200円／月〜」と書き方が違うので、申込の前に提供条件書で確かめる",
          ],
        },
        {
          type: "table",
          title: "解約のときにかかるもの",
          columns: ["場合", "かかるもの"],
          rows: [
            { head: "スマホのプラン（2026年7月1日以降の新規・のりかえ）", cells: ["回線の提供開始月から12か月以内の解約で、契約解除料1,000円（税抜）"] },
            { head: "ケータイのプラン（同上）", cells: ["契約解除料680円（税抜）。データプランに入っているときは最大1,000円（税抜）"] },
            { head: "解約した月の料金", cells: ["加入した月の解約を除き、日割りにならない"] },
            { head: "レンタル端末（2年契約）", cells: ["最初のレンタル期間中の解約は、解約違約金10,000円（不課税）＋残りの期間の実質レンタル料"] },
          ],
          checked: [{ label: "ソフトバンク", date: D }],
          sourceIds: ["sb-teigaku", "sb-minifit", "sb-keitai", "sb-rental"],
          latestNotice: true,
        },
      ],
    },

    // ===== 4 向いているお店 =====
    {
      id: "sbm-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "向いているお店・合わないかもしれないお店",
      shortLabel: "向いているお店",
      conclusion: "スタッフの個人スマホで仕事をしているお店、台数がありまとめて管理したいお店に向く。電波は先に確かめる",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いているお店",
          items: [
            { icon: "users", title: "個人のスマホで仕事の連絡", body: "会社の番号にすると、辞めたあともお客さんとのやり取りを会社に残せる" },
            { icon: "bike", title: "配達・外回りがある", body: "データを気にせず使うならテイガク無制限、地図と電話くらいならミニフィット2", sourceIds: ["sb-plans"] },
            { icon: "doc", title: "経理の手間を減らしたい", body: "回線をまとめて会社に請求。レンタルなら資産計上も要らない", sourceIds: ["sb-rental"] },
            { icon: "store", title: "店の電話を持ち歩きたい", body: "お店の連絡用・予約の折り返し用に1台持つ" },
          ],
        },
        {
          type: "cards",
          title: "合わないかもしれないお店",
          tone: "caution",
          items: [
            { icon: "map", title: "電波が入りにくい場所", body: "お店や現場でソフトバンクの電波が入るか、サービスエリアの地図で先に確かめる", sourceIds: ["sb-top"] },
            { icon: "x", title: "法人の書類が用意できない", body: "法人の契約は、登記簿謄本などの法人確認書類が要る", sourceIds: ["sb-start"] },
            { icon: "phone", title: "1台だけ・今の個人スマホで足りている", body: "番号を会社に残す必要がなければ、無理にすすめない" },
          ],
        },
        {
          type: "table",
          title: "使い方ごとのプランの目安",
          columns: ["使い方", "目安のプラン", "通話"],
          rows: [
            { head: "動画・地図・テザリングでたくさん使う", cells: ["テイガク無制限", "電話が多いなら定額オプション＋"] },
            { head: "電話とメッセージが中心", cells: ["ミニフィット2", "短い電話が多いなら準定額オプション＋"] },
            { head: "ガラケーで電話だけ", cells: ["ケータイ通話プラン", "必要に応じて"] },
            { head: "タブレット・レジ・ルーター", cells: ["データ通信専用50GBプラン", "—"] },
          ],
          checked: [{ label: "ソフトバンク", date: D }],
          sourceIds: ["sb-plans"],
          notes: ["目安。実際は台数・使い方を聞いてソフトバンクの見積もりで決める"],
        },
      ],
    },

    // ===== 5 申込 =====
    {
      id: "sbm-apply",
      audience: "store",
      kind: "flow",
      title: "相談・見積もりから使い始めるまで",
      shortLabel: "申込〜開始",
      conclusion: "見積もり → 書類 → 申込 → 本人確認 → 納品 → 初期設定。法人確認書類は発行から3か月以内のもの",
      keep: { kinds: ["flow"] },
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "端末の持ち方を決める", body: "レンタル・割賦（24回・36回）・一括購入・SIMだけ", who: "お店", days: "公式に記載なし" },
            { title: "見積もり", body: "法人用の問い合わせフォームから依頼すると、営業担当から見積もりがメールで届く。機種・プランが決まっていなくても相談できる", who: "ソフトバンク", days: "公式に記載なし" },
            { title: "必要書類の用意", body: "法人確認書類・担当者の本人確認書類・名刺か社員証", who: "お店", days: "公式に記載なし" },
            { title: "申込", body: "申込書に押印。クラウドサイン（電子契約）なら原本の郵送は要らない", who: "お店", days: "公式に記載なし" },
            { title: "本人確認", body: "登記の住所に簡易書留が届く（受け取ったあとに審査）。担当者は IC チップの読み取りで本人確認", who: "お店・ソフトバンク", days: "公式に記載なし" },
            { title: "登録・納品", body: "書類の確認と在庫の確保ができ次第、審査・登録。端末は宅配便（時間指定できない）", who: "ソフトバンク", days: "機種で変わる" },
          ],
          note: "窓口によって手順が違う場合がある。日数は公式に書かれていないので、見積もりのときに確かめる",
          sourceIds: ["sb-start"],
        },
        {
          type: "checklist",
          groups: [
            {
              title: "必要書類（スタートガイドより）",
              items: [
                "法人確認書類：登記簿謄本・現在（履歴）事項証明書・印鑑証明書のどれか1点（発行から3か月以内）",
                "担当者の本人確認書類：運転免許証・マイナンバーカード・パスポートのどれか1点（住所欄のない新しいパスポートは補助の書類が要る）",
                "担当者の名刺か社員証",
                "紙の申込書のときは法人印（丸印・角印どちらでも）",
              ],
            },
            {
              title: "ソフトバンクショップで手続きするとき（よくある質問より）",
              items: [
                "契約法人の確認書類（発行から3か月以内の原本）",
                "来店する人の本人確認書類と在籍確認書類（社員証・名刺など）",
                "法人印（角印か丸印）。機種代を分割にしない場合はサインでもよい",
                "口座振替なら通帳かキャッシュカード＋届出印、クレジットカードなら代表者のカード",
              ],
            },
          ],
        },
        {
          type: "points",
          title: "知っておくこと",
          items: [
            "本人確認は携帯電話不正利用防止法で決められている",
            "端末は個人の家には届けられない。登記の住所以外の事業所には届けられる",
            "他社で買った端末・SIMフリー端末で契約するときは、周波数・SIMロック解除・APN設定・VoLTE に対応しているか確かめる",
            "端末レンタルはソフトバンクショップや代理店では扱っていない。ソフトバンクの法人窓口に相談する",
            "2026年10月1日以降の追加契約は、営業担当から届く「申込内容確認書」をメールで送る簡単な法人確認ができる",
          ],
          sourceIds: ["sb-start", "sb-top", "sb-faq-docs", "sb-faq-seal"],
        },
      ],
    },

    // ===== 6 端末の持ち方の比較 =====
    {
      id: "sbm-device",
      audience: "both",
      kind: "plan_compare",
      title: "端末を買う・借りる・SIMだけ",
      shortLabel: "端末の持ち方",
      conclusion: "初期の負担と事務を軽くしたいならレンタル、手持ちの端末を使うならSIMだけ",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        {
          type: "table",
          title: "端末の持ち方の比較",
          columns: ["項目", "端末レンタル", "割賦・一括購入", "SIMだけ"],
          rows: [
            { head: "お金の払い方", cells: ["レンタル料を回線料金と合算して毎月", "割賦は24回・36回で通信費と合算／一括は1回", "端末代なし（回線料金だけ）"] },
            { head: "経理", cells: [{ text: "資産計上が要らない（固定資産税の申告・償却も不要）", tone: "good" }, "買った端末の扱いは会社の経理・税理士に確かめる", "—"] },
            { head: "故障したとき", cells: [{ text: "電話1本で代替機。2年間無償交換（無過失）", tone: "good" }, { text: "公式に記載なし（要確認）", tone: "check" }, "手持ちの端末なので自社で対応"] },
            { head: "ヘルプデスク", cells: ["専用・無償・365日（9時〜18時）", { text: "公式に記載なし（要確認）", tone: "check" }, { text: "公式に記載なし（要確認）", tone: "check" }] },
            { head: "やめるとき", cells: ["返却するだけ（8週間以内）。最初の期間中は違約金あり", "回線を解約しても割賦の残りの支払いは続く", "—"] },
            { head: "申し込める窓口", cells: ["ソフトバンクの法人窓口だけ（ショップ・代理店は扱わない）", "法人窓口・ショップなど", "法人窓口など"] },
          ],
          checked: [{ label: "ソフトバンク", date: D }],
          sourceIds: ["sb-rental", "sb-top", "sb-start", "sb-shop-new"],
          latestNotice: true,
          notes: ["レンタル料金は機種で違う。回線料金とレンタル料金では消費税の計算のしかたが違う"],
        },
        {
          type: "table",
          title: "レンタル保守パック（任意・月額・1回線・税抜）",
          lead: "契約期間中の修理・紛失の費用負担が無料になる保守サービス",
          columns: ["プラン", "対象の機種", "月額"],
          rows: [
            { head: "レンタル保守パックN", cells: ["ソフトバンクのケータイ・データカード・スマホ（2014年2月20日以前にレンタル化）", "200円"] },
            { head: "レンタル保守パック（i）N", cells: ["iPhone・iPad", "575円"] },
            { head: "レンタル保守パック（s）N", cells: ["スマホ（2014年2月21日以降にレンタル化）・タブレット", "575円"] },
          ],
          checked: [{ label: "ソフトバンク", date: D }],
          sourceIds: ["sb-rental"],
          latestNotice: true,
          notes: [
            "うその申告・わざと・大きな不注意での紛失や故障は対象外になることがある",
            "あんしん保証パック系のサービスとは同時に入れない",
          ],
        },
        {
          type: "table",
          title: "レンタルの期間と違約金（2年契約）",
          columns: ["期間", "内容", "途中でやめたら"],
          rows: [
            { head: "最初のレンタル期間", cells: ["端末を受け取った月を含め25か月目が満了", "解約違約金10,000円（不課税）＋残りの期間の実質レンタル料"] },
            { head: "再レンタル期間", cells: ["満了の1か月前までに連絡がなければ6か月ずつ延長", { text: "違約金なし", tone: "good" }] },
            { head: "返さなかったとき", cells: ["解約日から8週間以内に返送", "iPhone・iPad は1台最大10万円、指定のスマホ・タブレットは1台5万円（いずれも不課税）"] },
          ],
          checked: [{ label: "ソフトバンク", date: D }],
          sourceIds: ["sb-rental"],
          latestNotice: true,
        },
      ],
    },

    // ===== 7 比較 =====
    {
      id: "sbm-compare",
      audience: "both",
      kind: "comparison",
      title: "今のやり方・ほかの選び方と比べる",
      shortLabel: "比較",
      conclusion: "個人のスマホの仕事使いと比べて、番号と管理を会社に持てる。ワイモバイル法人は公式の料金で並べ、ドコモ・au は比べない",
      keep: { kinds: ["comparison"] },
      blocks: [
        {
          type: "table",
          title: "スタッフの個人スマホ・Sb法人携帯・ワイモバイル法人",
          columns: ["項目", "スタッフの個人スマホを仕事に使う", "Sb法人携帯", "ワイモバイル法人契約"],
          rows: [
            { head: "電話番号", cells: ["スタッフ個人のもの。辞めると持っていかれる", "会社のもの", "会社のもの"] },
            { head: "料金の払い方", cells: ["個人が払い、会社が手当や精算", "会社にまとめて請求", "会社にまとめて請求。Bizコンシェルで請求照会・請求書のダウンロード"] },
            { head: "管理", cells: ["会社からは見えない", "法人コンシェルサイトで利用金額・データ量を見る", "Bizコンシェル（事前に登録）で利用料金・請求内訳・回線ごとのデータ量を見る"] },
            { head: "端末レンタル", cells: [{ text: "なし", tone: "muted" }, "あり（資産計上不要）", "あり（法人オンラインストア・法人ダイレクトだけ。店頭・代理店は扱わない）。故障の連絡や操作の相談はレンタルヘルプデスクが365日受付" ] },
            { head: "月額の例（税抜）", cells: [{ text: "—", tone: "muted" }, "テイガク無制限 7,280円／ミニフィット2 4,780円〜", "シンプル3 S 2,980円／M 3,980円／L 4,980円。法人名義・同じ請求で2回線以上なら最大1,000円引き（法人契約割引3）"] },
            { head: "向いている会社", cells: ["—", "台数が多い・管理やサポートを重視", "月額を抑えたい中小・小規模の事業者（公式の案内）"] },
            { head: "申込", cells: ["—", "法人窓口・ショップなど", "法人オンラインストアで見積・申込。11回線以上は法人ダイレクトに相談（公式の案内）"] },
          ],
          highlightCol: 2,
          checked: [{ label: "ソフトバンク", date: D }, { label: "ワイモバイル法人", date: "2026-12-15" }],
          sourceIds: ["sb-top", "sb-start", "sb-rental", "sb-plans", "ym-biz", "ym-rental", "ym-contact"],
          latestNotice: true,
          notes: [
            "ワイモバイル法人契約はソフトバンクの公式ページで「通信コストを最小限に抑えたい中小・小規模事業者向け」と案内されている。2026年7月1日以降の新規・のりかえは12か月以内の解約で契約解除料がかかる（ワイモバイル法人の公式）",
            "ドコモ・au など他社の法人プランは公式で確かめていないので表に入れていない",
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "比べるときは「どこが安いか」ではなく、台数・使い方・管理のしやすさ・電波で話す。他社からののりかえ（MNP）も相談できる。",
          sourceIds: ["sb-top"],
        },
      ],
    },

    // ===== 8 強み =====
    {
      id: "sbm-strengths",
      audience: "both",
      kind: "strengths",
      title: "Sb法人携帯の強み",
      shortLabel: "強み",
      conclusion: "使い方でプランを選べ、レンタルで事務と故障の手間が減り、管理サイトでまとめて見られる",
      blocks: [
        {
          type: "strengths",
          items: [
            {
              what: "使い方でプランを選べる",
              why: "データ無制限のテイガク無制限（月7,280円税抜）と、使った分だけのミニフィット2（月4,780円税抜〜）。通話のオプションも2つ",
              pitch: "「たくさん使う人は無制限、電話中心の人は使った分だけ、と分けられます」",
              evidence: "料金プラン・割引サービスの一覧、各プランの料金例",
              sourceIds: ["sb-plans", "sb-teigaku", "sb-minifit"],
            },
            {
              what: "レンタルで資産計上が要らない",
              why: "レンタル端末なので固定資産税の申告・償却の事務が要らず、レンタル料は回線料金とまとめて請求",
              pitch: "「端末は借りる形なので、経理の処理が軽くなります」",
              evidence: "モバイル端末レンタルサービスのページ",
              sourceIds: ["sb-rental", "sb-top"],
            },
            {
              what: "故障しても電話1本で代わりが届く",
              why: "そのまま使える端末と交換するので1回で済む。2年間無償交換（無過失）、ヘルプデスクは365日",
              pitch: "「壊れても、電話1本で代わりの端末が届きます」",
              evidence: "法人携帯のページ・端末レンタルのページ（ヘルプデスクは HDI の格付けで三つ星）",
              sourceIds: ["sb-top", "sb-rental"],
            },
            {
              what: "管理者がまとめて見られる",
              why: "法人コンシェルサイト（無料）で、利用金額・データ量・代替機の手配・セキュリティの設定ができる",
              pitch: "「スタッフさん全員の利用料を、1つの画面で見られます」",
              evidence: "スタートガイド「法人コンシェルサイトへの登録」",
              sourceIds: ["sb-start"],
            },
          ],
        },
      ],
    },

    // ===== 9 商談の流れ =====
    {
      id: "sbm-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "今の携帯の使い方と台数を聞き、プランと端末の持ち方の目安を出して、見積もりにつなぐ",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "最初の一言", body: "お店の電話の使い方を聞いてよいか許可をもらう", say: "「スタッフさんとの連絡や予約の折り返し、どの電話でされていますか？」" },
            { title: "今の様子を聞く", body: "台数・今の携帯会社・月額・更新月・データと通話の量", say: "「今の携帯代は、1台あたりどのくらいですか？」" },
            { title: "目安を出す", body: "データが多ければテイガク無制限、電話中心ならミニフィット2。通話オプションも", say: "「配達で地図を使う方は無制限、電話だけの方は使った分だけが合います」" },
            { title: "端末の持ち方", body: "レンタル・購入・SIMだけ。資産計上と故障の手間の話", say: "「端末は借りる形にすると、壊れたときも電話1本で交換です」" },
            { title: "見積もり・書類", body: "法人確認書類（3か月以内）・担当者の本人確認書類・名刺を案内する", say: "「登記簿謄本と免許証、名刺があれば、見積もりからそのまま進められます」" },
          ],
        },
      ],
    },

    // ===== 10 場面ごとの一言 =====
    {
      id: "sbm-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "お店の困りごと（番号・経理・故障）から入り、金額は公式の表を見せて言う",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "スタッフが個人スマホで連絡", line: "「会社の番号にしておくと、スタッフさんが辞めてもお客さんの連絡先がお店に残ります」", point: "情報の持ち出しを決めつけない" },
            { scene: "携帯代がバラバラ", line: "「全部の回線を会社にまとめて請求できます。管理サイトで1台ずつ見られます」", point: "法人コンシェルサイトは無料" },
            { scene: "端末代が高いと言われた", line: "「端末はレンタルもできます。資産計上が要らず、月々の料金とまとめて払えます」", point: "レンタル料は機種で違う＝見積もりで" },
            { scene: "料金を聞かれた", line: "「無制限は月7,280円、使った分だけは4,780円からです（どちらも税抜）」", point: "端末代・事務手数料は別と添える" },
            { scene: "電話が多いお店", line: "「24時間国内通話が無料になるオプションが月1,800円（税抜）であります」", point: "0570 などは対象外" },
            { scene: "迷っている", line: "「まず台数と使い方をお聞きして、ソフトバンクの見積もりを取ってから決めましょう」", point: "その場で決めさせない" },
          ],
        },
      ],
    },

    // ===== 11 断り文句 =====
    {
      id: "sbm-objections",
      audience: "sales",
      kind: "objections",
      title: "断り文句と返し方",
      shortLabel: "断り文句",
      conclusion: "否定せず、公式の事実で返す。金額は見積もりで確かめる",
      keep: { kinds: ["objections"] },
      blocks: [
        {
          type: "objections",
          items: [
            {
              say: "個人のスマホで間に合っています。",
              answer: "今のままでも使えます。ただ、スタッフさんが辞めると番号とお客さんの連絡先も一緒に出ていきます。会社の名義にすると番号を会社に残せます。",
              check: "スタッフの人数・入れ替わり",
            },
            {
              say: "端末代がかかるのがいやです。",
              answer: "端末はレンタルもできます。資産計上が要らず、レンタル料は回線料金とまとめて請求されます。手持ちの端末で SIM だけの契約もできます。",
              check: "レンタル料は見積もりで確かめる",
              sourceIds: ["sb-rental", "sb-top"],
            },
            {
              say: "途中でやめたら高いのでは？",
              answer: "2026年7月1日以降の新規・のりかえは、12か月以内に解約すると契約解除料1,000円（税抜）がかかります。レンタルは最初の期間中の解約に違約金があるので、表で一緒に確かめましょう。",
              check: "レンタルの違約金と返却の期限",
              sourceIds: ["sb-teigaku", "sb-rental"],
            },
            {
              say: "データはあまり使いません。",
              answer: "使った分だけのミニフィット2は月4,780円（税抜）からです。電話だけのガラケーなら、ケータイ通話プランが月980円（税抜）です。",
              check: "データ量と端末の種類",
              sourceIds: ["sb-minifit", "sb-keitai"],
            },
            {
              say: "電話代がかさみそう。",
              answer: "通話は20円（税抜）／30秒ですが、1回5分以内が無料のオプション（月800円税抜）、24時間無料のオプション（月1,800円税抜）を付けられます。",
              check: "電話の長さと回数",
              sourceIds: ["sb-tsuwa", "sb-plans"],
            },
            {
              say: "お店の中で電波が入るか心配。",
              answer: "サービスエリアの地図で確かめられます。お店と配達の範囲で入るかを、申し込む前に一緒に見ましょう。",
              check: "地下・奥まった場所",
              sourceIds: ["sb-top"],
            },
            {
              say: "書類をそろえるのが面倒。",
              answer: "法人確認書類（登記簿謄本など発行から3か月以内）、担当の方の免許証などと名刺の3つです。電子契約なら原本の郵送も要りません。",
              check: "登記の住所で簡易書留を受け取れるか",
              sourceIds: ["sb-start"],
            },
          ],
        },
      ],
    },

    // ===== 12 言ってはいけない =====
    {
      id: "sbm-donts",
      audience: "sales",
      kind: "donts",
      title: "聞いてはいけない・言ってはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "根拠のない言い切り・確かめていない金額・電波の約束をしない",
      blocks: [
        {
          type: "donts",
          items: [
            { text: "「一番安い」「他社より必ず安くなる」", why: "根拠がなく、他社の料金は公式で確かめていない", instead: "「使い方に合うプランを、見積もりで比べましょう」" },
            { text: "「個人で契約するより安いです」", why: "公式にそう書かれていない", instead: "「会社の名義で、請求と管理をまとめられます」" },
            { text: "「どこでもつながります」", why: "電波は場所で違う。建物の中・地下は入りにくいことがある", instead: "「サービスエリアの地図で一緒に確かめましょう」" },
            { text: "「無制限なので速度もずっと速いです」", why: "混雑時の制御や、直近30日で300GBをこえたときの制御がある", instead: "「データ量は無制限です。混雑時などは速度を制御することがあります」" },
            { text: "「事務手数料も端末代もかかりません」", why: "法人の公式ページに契約事務手数料（新規 4,950円など）が書かれている。端末代も機種でかかる", instead: "「端末代・手数料は見積もりでお伝えします」" },
            { text: "「審査なしで契約できます」", why: "書類の確認のあとに審査・登録がある", instead: "「書類を確かめたあと、ソフトバンクが審査・登録します」" },
            { text: "スタッフのスマホの中身・私用の通話を見せるよう求める", why: "個人のものに立ち入らない", instead: "台数と使い方だけ聞く" },
            { text: "「ショップでもレンタルできます」", why: "端末レンタルはショップ・代理店では扱っていない", instead: "「レンタルはソフトバンクの法人窓口からの申込です」" },
          ],
        },
      ],
    },

    // ===== 13 商談前の確認 =====
    {
      id: "sbm-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "台数・使い方・今の契約・書類・電波を、行く前と商談中に確かめる",
      blocks: [
        {
          type: "checklist",
          groups: [
            {
              title: "お店の様子を聞く",
              items: [
                "必要な台数と、使う人（店長・配達・外回り）",
                "データの量（地図・動画・テザリング）と通話の量",
                "今の携帯会社・月額・更新月",
                "番号をそのまま使うか（のりかえ）、新しい番号か",
                "端末はレンタル・購入・SIMだけのどれがよいか",
              ],
            },
            {
              title: "必要書類",
              items: [
                "法人確認書類（登記簿謄本・現在事項証明書・印鑑証明書のどれか1点、発行から3か月以内）",
                "担当者の本人確認書類（運転免許証・マイナンバーカード・パスポート）",
                "担当者の名刺か社員証",
                "紙の申込書なら法人印",
              ],
            },
            {
              title: "お店の準備",
              items: ["お店・配達の範囲でソフトバンクの電波が入るか", "登記の住所で簡易書留を受け取れるか", "端末を届ける事業所の住所（個人の家は不可）"],
            },
            {
              title: "行く前に公式で最新を確認",
              items: ["各プランの月額（2026年7月に改定あり）", "通話オプションの月額", "契約解除料の条件", "端末代・事務手数料（見積もりで）"],
            },
          ],
        },
      ],
    },
  ],
};
