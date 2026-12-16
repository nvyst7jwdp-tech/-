// USEN光 plus（prod-3-2）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// 数字は USEN NETWORKS の公式サイト（USEN光 plus・にねん割・USEN NET・導入事例・選ばれる理由のページ）と、
// NTT東日本の転用の案内（公式）で 2026-12-14 に確かめたもの。
// 注意：「選ばれる理由」のページ（hikaritokuten2）はWEB経由の申込だけの特典ページ。特典の金額は営業の提案には使わず、
// 契約期間・初期契約解除・サポート時間・申込の手順など、サービスそのものの説明だけを使う。
// ドコモ光など、ほかの光コラボの料金は公式で確かめていないので「要確認」。
import type { TrainingDeck } from "./trainingDeckTypes";

const D = "2026-12-14";

export const USEN_HIKARI_PLUS_DECK: TrainingDeck = {
  productId: "prod-3-2",
  sources: [
    { id: "uh-plus", label: "USEN光 plus 料金プラン・初期費用・流れ（公式）", url: "https://usen-networks.ne.jp/hikariplus/", checkedDate: D },
    { id: "uh-ninen", label: "USEN光 plus にねん割（公式）", url: "https://usen-networks.ne.jp/hikariplus/ninenwari/", checkedDate: D },
    { id: "uh-reason", label: "USEN光 plus 選ばれる理由・契約期間・ご利用までの流れ（公式）", url: "https://usen-networks.ne.jp/hikariplus/hikaritokuten2/", checkedDate: D },
    { id: "uh-net", label: "USEN NET 料金プラン（公式）", url: "https://usen-networks.ne.jp/net/", checkedDate: D },
    { id: "uh-case", label: "USEN NETWORKS 導入事例（公式）", url: "https://usen-networks.ne.jp/case/", checkedDate: D },
    { id: "ntt-tenyou", label: "NTT東日本 光コラボレーション（転用）のお手続き（公式）", url: "https://flets.com/tenyou/", checkedDate: D },
    { id: "up-svc", label: "U-POWER サービス紹介（公式）", url: "https://u-power.jp/service/", checkedDate: D },
    { id: "uh-js", label: "USEN光 plus 重要事項説明書（Ver.6.8・公式PDF）", url: "https://usen-networks.co.jp/pdf/usenhikariplus_disclosure%20statement.pdf", checkedDate: "2026-12-15" },
    { id: "uh-net-js", label: "USEN NET 重要事項説明書（公式PDF）", url: "https://usen-networks.co.jp/pdf/usennet_importance.pdf", checkedDate: "2026-12-15" },
  ],
  summary: [
    "NTT の「フレッツ光」と==同じ設備==を使う店舗・法人向けの光回線。フレッツ光・コラボ光からの乗り換えは==工事不要==。",
    "月額は回線だけ。プロバイダは今のものを使うか USEN NET（v6 は月1,870円・税込）をつける。",
    "にねん割は24か月ごとの自動更新。更新月以外の解約は==解約事務手数料10,000円（非課税）==。",
  ],
  toConfirm: [
    "転用・事業者変更で、申込から切り替わるまでの日数（公式に記載なし）",
    "今のプロバイダを転用後もそのまま使えるか・料金が変わるか（重要事項説明書でも「今のプロバイダに直接確かめる」とされている）",
    "USEN光 plus グリーンプランの「U-POWER ご契約者」に、USENでんきの契約が入るか（公式に記載なし）",
    "ひかり電話オフィスなど、今の電話・フレッツ光のオプションが引き継げるか（重要事項説明書に「続けて使えない場合がある」とだけあり、どれかは公式に記載なし）",
    "USEN NET の2年契約（にねん割）の値引き後の月額（公式は「契約内容確認書で確かめる」「営業担当に問い合わせ」）",
    "ドコモ光・ソフトバンク光など、ほかの光コラボの料金（今回は公式で確かめていない）",
    "WEB経由の申込だけの特典（事務手数料無料・キャッシュバックなど）が、営業経由の申込で使えるか",
  ],
  checklist: [
    { id: "overview", label: "USEN光 plus を「フレッツ光と同じ設備のまま、店舗・法人向けの料金になる光回線」と一言で言える", chapterId: "uh-overview" },
    { id: "fit", label: "今の回線（フレッツ光・コラボ光・それ以外）と、建物のタイプ・電話の契約を確かめた", chapterId: "uh-fit" },
    { id: "price", label: "回線とプロバイダの月額、初期費用、にねん割の条件を説明できる", chapterId: "uh-plans" },
    { id: "flow", label: "転用承諾番号（15日有効）の取り方と、申込の手順を案内した", chapterId: "uh-apply" },
    { id: "cautions", label: "言ってはいけないこと（速度が上がる・違約金なし など）を避けた", chapterId: "uh-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "uh-objections" },
  ],
  chapters: [
    // ===== 1 概要（どちらにも） =====
    {
      id: "uh-overview",
      audience: "both",
      kind: "overview",
      title: "USEN光 plus をひと目で",
      shortLabel: "概要",
      conclusion: "フレッツ光と同じ NTT の設備を使い、契約先を USEN NETWORKS に変える店舗・法人向けの光回線",
      keep: { kinds: ["overview"] },
      blocks: [
        {
          type: "kpis",
          items: [
            { value: "1", unit: "Gbps", label: "最大の通信速度", note: "ベストエフォート。建物によって100〜200Mbpsのプランになる場合あり", sourceIds: ["uh-plus"] },
            { value: "4,730", unit: "円", label: "ファミリーの月額（にねん割・税込）", note: "通常は5,478円。マンションは3,630円（通常3,828円）", sourceIds: ["uh-plus"] },
            { value: "15", unit: "日", label: "転用承諾番号の有効期限", note: "取得は無料。期限内に申し込む", sourceIds: ["uh-plus"] },
          ],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんなサービス？",
              items: [
                "USEN NETWORKS が、NTT東日本・西日本から「フレッツ光」の卸を受けて出している光回線（光コラボ）",
                "設備は NTT のままなので、フレッツ光から切り替えても工事はなく、品質・速度も変わらない",
                "個人事業主から大企業まで。店舗・施設・SOHO・法人向けで、個人名義では申し込めない（個人事業主は可）",
                "提供エリアは NTT東日本・西日本のフレッツ光と同じ",
                "回線とプロバイダの窓口が同じで、カスタマーサポートは24時間365日の有人対応",
              ],
              sourceIds: ["uh-plus", "uh-case", "uh-reason"],
            },
          ],
          right: [
            {
              type: "cards",
              title: "お店のネットは2つでできている",
              items: [
                { icon: "map", title: "回線（USEN光 plus）", body: "お店まで光ファイバーを引き、データを運ぶ道。月額はここ", sourceIds: ["uh-plus"] },
                { icon: "doc", title: "プロバイダ", body: "インターネットにつなぐ入口。今の契約を使うか、USEN NET を申し込む", sourceIds: ["uh-plus", "uh-net"] },
                { icon: "phone", title: "オプション", body: "ひかり電話・光テレビ・出張修理・Wi-Fi などを同じ窓口でつけられる", sourceIds: ["uh-plus"] },
              ],
            },
          ],
        },
      ],
    },

    // ===== 2 お店：乗り換えの日から毎月の支払いまで =====
    {
      id: "uh-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "切り替えの日から、毎月の支払いまで",
      shortLabel: "切替〜支払い",
      conclusion: "乗り換えなら工事なしで契約先が切り替わるだけ。支払いはクレジットカードか掛け払い",
      blocks: [
        {
          type: "stepsPair",
          left: {
            title: "乗り換え（転用・事業者変更）",
            steps: [
              "承諾番号を取る（転用は NTT、事業者変更は今の光コラボ会社）",
              "USEN光 plus に申し込む",
              "契約の切り替え（工事なし・設備はそのまま）",
              "お客さまID やひかり電話番号などの契約も引き継ぐ",
              "利用開始。問い合わせ先・支払い先が USEN NETWORKS に変わる",
            ],
          },
          right: {
            title: "新しく光回線を引く（新規）",
            steps: [
              "提供エリアを確かめる",
              "申し込む",
              "工事日を決める",
              "開通工事（新規開通工事費22,000円・税込）",
              "利用開始",
            ],
          },
          sourceIds: ["uh-plus", "uh-case"],
        },
        {
          type: "steps",
          title: "毎月の支払い",
          steps: [
            { title: "支払い方法を選ぶ", body: "クレジットカードか、掛け払い決済サービス（株式会社ネットプロテクションズが請求）" },
            { title: "掛け払いの払い方", body: "銀行振込・コンビニ振込・口座振替。振込で請求書の郵送を選ぶと275円（税込）がかかる" },
            { title: "明細を見る", body: "請求書のほか、WEB でも利用明細を見られる" },
            { title: "多店舗はまとめて", body: "複数の店の請求書を本社にまとめて送るなどの変更もできる（担当に相談）" },
          ],
          sourceIds: ["uh-plus"],
        },
        {
          type: "cards",
          title: "使い始めてから",
          items: [
            { icon: "phone", title: "困ったら1か所に", body: "回線とプロバイダ（USEN NET）の窓口が同じ。24時間365日の有人対応", sourceIds: ["uh-reason"] },
            { icon: "users", title: "初期設定の手伝い", body: "訪問か電話で、インターネットの初期設定を手伝ってもらえる", sourceIds: ["uh-plus"] },
            { icon: "shield", title: "故障の駆けつけ", body: "出張修理オプションで、夜間・早朝も駆けつけてもらえる（時間の保証はない）", sourceIds: ["uh-plus"] },
          ],
        },
      ],
    },

    // ===== 3 お店：費用の一覧 =====
    {
      id: "uh-plans",
      audience: "store",
      kind: "plans",
      title: "かかる費用の一覧",
      shortLabel: "費用の一覧",
      conclusion: "回線の月額はにねん割でファミリー4,730円・マンション3,630円（税込）。プロバイダは別",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "回線の月額（税込）",
          columns: ["プラン", "通常", "にねん割", "グリーンプラン（にねん割）"],
          rows: [
            { head: "ファミリー（戸建て・専用の線を引き込む）", cells: ["5,478円", { text: "4,730円", tone: "good" }, "4,180円"] },
            { head: "マンション（ビル・集合住宅の共用設備から分ける）", cells: ["3,828円", { text: "3,630円", tone: "good" }, "3,080円"] },
          ],
          highlightCol: 2,
          checked: [{ label: "USEN光 plus", date: D }],
          sourceIds: ["uh-plus", "uh-ninen"],
          latestNotice: true,
          notes: ["グリーンプランは新電力（U-POWER）の契約者専用", "プランのタイプは NTT の設備で決まり、お店では選べない", "インターネットを使うにはプロバイダの契約が別に必要"],
        },
        {
          type: "table",
          title: "初期費用（税込）",
          columns: ["項目", "新規", "転用（フレッツ光から）", "事業者変更（ほかのコラボ光から）"],
          rows: [
            { head: "開通工事費", cells: ["22,000円", { text: "工事なし", tone: "good" }, { text: "工事なし", tone: "good" }] },
            { head: "事務手数料", cells: ["4,950円", "3,850円", "3,850円"] },
          ],
          checked: [{ label: "USEN光 plus", date: D }],
          sourceIds: ["uh-plus"],
          latestNotice: true,
          notes: ["休日・夜間の工事は、工事費とは別に追加の費用がかかる（選ばれる理由のページより）"],
        },
        {
          type: "table",
          title: "プロバイダ USEN NET（税込）",
          columns: ["プラン", "つなぎ方", "月額"],
          rows: [
            { head: "USEN NET", cells: ["IPv4（PPPoE）", "1,760円"] },
            { head: "USEN NET v6", cells: ["IPv4 over IPv6（IPoE）", "1,870円"] },
            { head: "USEN NET v6 XG", cells: ["IPv4 over IPv6・10Gbps の回線向け", "2,420円"] },
            { head: "USEN NET（固定IP）", cells: ["固定IPアドレス1個から（2個以上は問い合わせ）", "2,178円"] },
            { head: "事務手数料", cells: ["申込のとき1回", "3,300円"] },
          ],
          checked: [{ label: "USEN NET", date: D }],
          latestNotice: true,
          notes: ["USEN NET は USEN光 plus のほか、NTT のフレッツ光のプロバイダとしても使える", "USEN NET にもにねん割（24か月の最低利用期間）がある。値引き後の月額と解約違約金は「契約内容確認書」に書かれ、公式ページには金額がない（要確認）"],
          sourceIds: ["uh-net", "uh-net-js"],
        },
        {
          type: "table",
          title: "主なオプション（月額・税込）",
          columns: ["オプション", "内容", "月額"],
          rows: [
            { head: "USENひかり電話", cells: ["今の固定電話番号をそのまま使える。通話料は3分8.8円", "550円〜"] },
            { head: "USENひかり電話プラス", cells: ["最大3時間相当の無料通話（528円分）とおすすめオプション6つつき", "1,650円"] },
            { head: "USENひかり電話オフィス", cells: ["複数の回線・番号を使う店向け（タイプVでは使えない）", "1,430円"] },
            { head: "USEN光テレビ", cells: ["地デジ・BS。NHK受信料・有料BSの視聴料は別", "990円"] },
            { head: "リモートサポート", cells: ["初期設定からパソコンの操作まで電話・遠隔で手伝う", "550円"] },
            { head: "出張修理（7〜22時間）", cells: ["駆けつけの時間を広げる", "1,980円"] },
            { head: "出張修理（24時間）", cells: ["マンション／ファミリー", "2,090円／3,135円"] },
            { head: "USEN Smart Wi-Fi", cells: ["業務用 Wi-Fi（子機）", "1,100円〜"] },
          ],
          checked: [{ label: "USEN光 plus", date: D }],
          sourceIds: ["uh-plus"],
          latestNotice: true,
          notes: ["電話の各プランの工事費は問い合わせ", "出張修理は駆けつけ・復旧の時間を保証しない。自分で用意した配線・機器は対象外"],
        },
      ],
    },

    // ===== 4 お店：向いているお店・条件 =====
    {
      id: "uh-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "向いているお店・申込の条件",
      shortLabel: "向いているお店",
      conclusion: "フレッツ光を NTT と直接契約したまま、または今の光コラボを見直したいお店に向く",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いているお店",
          items: [
            { icon: "doc", title: "フレッツ光を NTT と直接契約", body: "工事なしで契約先を変えるだけ。設備・品質・速度はそのまま", sourceIds: ["uh-case"] },
            { icon: "tablet", title: "レジ・注文の端末をつなぐ", body: "POS レジやオーダーシステムなど、お店の通信の土台になる", sourceIds: ["uh-plus"] },
            { icon: "clock", title: "夜遅くまで営業", body: "回線とプロバイダの窓口が同じで、24時間365日の有人対応", sourceIds: ["uh-reason"] },
            { icon: "store", title: "多店舗のチェーン", body: "請求を本社にまとめられる。転用で回線費を見直した公式の事例がある", sourceIds: ["uh-plus", "uh-case"] },
          ],
        },
        {
          type: "cards",
          title: "先に確かめるお店",
          tone: "caution",
          items: [
            { icon: "phone", title: "ひかり電話オフィスを使っている", body: "タイプVでは USENひかり電話オフィスを使えない。今の電話の契約を必ず見る", sourceIds: ["uh-plus"] },
            { icon: "map", title: "光回線を引けない建物", body: "新規はエリアと建物の設備しだい。マンションタイプもファミリータイプも引けない建物がある", sourceIds: ["uh-plus"] },
            { icon: "clock", title: "今の契約の更新月が先", body: "今の光コラボの解約金・工事費の残りがかかると、乗り換えの負担が増える" },
            { icon: "users", title: "個人名義", body: "法人専用のサービス。個人の申込は受けない（個人事業主は可）", sourceIds: ["uh-reason"] },
          ],
        },
        {
          type: "points",
          title: "申込の条件（公式より）",
          items: [
            "法人専用（個人事業主は申し込める）",
            "提供エリアは NTT東日本・西日本のフレッツ光の提供エリアと同じ",
            "ファミリーかマンションかは NTT の設備で決まる。集合住宅でもファミリータイプになることがある",
            "建物の都合で100〜200Mbpsのプランになる場合がある",
            "支払いはクレジットカードか掛け払い決済サービス（請求審査がある）",
          ],
          sourceIds: ["uh-plus", "uh-reason"],
        },
      ],
    },

    // ===== 5 お店：申込から開通まで =====
    {
      id: "uh-apply",
      audience: "store",
      kind: "flow",
      title: "申込から使い始めるまで（転用の場合）",
      shortLabel: "申込〜開始",
      conclusion: "電話で説明を受け、転用承諾番号を取って伝え、審査と書類の確認を経て切り替わる",
      keep: { kinds: ["flow"] },
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "申込・説明の電話", body: "問い合わせフォームか電話で申し込み、USEN NETWORKS から電話で必要なことの説明がある", who: "お店・USEN" },
            { title: "転用承諾番号を取る", body: "NTT東日本・西日本の窓口（9:00〜17:00、土日祝も受付・年末年始を除く）かWEBで取る。無料・15日有効", who: "お店", days: "15日以内に申込" },
            { title: "開始日の確認", body: "番号を USEN NETWORKS に伝え、利用開始の希望日を決める", who: "お店・USEN" },
            { title: "申込情報の入力・請求審査", body: "契約内容に合意したあと申込情報を入れ、掛け払いの請求審査（ネットプロテクションズ）がある", who: "USEN" },
            { title: "書類が届いて開始", body: "「ご契約内容確認書」が届き、切り替えの日から使える", who: "USEN", days: "要確認（公式に記載なし）" },
          ],
          note: "事業者変更は、承諾番号を今の光コラボ会社で取るところだけが違う。新規は工事日の調整と工事が入る",
          sourceIds: ["uh-reason", "uh-plus"],
        },
        {
          type: "points",
          title: "転用承諾番号を取るときに使うもの",
          items: [
            "フレッツ光の契約ID、またはひかり電話番号",
            "フレッツ光の契約者名",
            "フレッツ光を使っている場所の住所",
            "フレッツ光の料金の支払い方法と、その関連情報",
            "どれも NTT から届く「開通のご案内」か請求書に書いてある",
          ],
          sourceIds: ["uh-plus"],
        },
        {
          type: "note",
          tone: "info",
          body: "USEN光 plus は初期契約解除制度の対象。「ご契約内容のご案内」を受け取った日から8日を過ぎるまで、書面で契約を解除できる。",
          sourceIds: ["uh-reason"],
        },
      ],
    },

    // ===== 6 プラン・費用の比較（どちらにも） =====
    {
      id: "uh-plan-compare",
      audience: "both",
      kind: "plan_compare",
      title: "申込の種類とプランを比べる",
      shortLabel: "プラン・費用の比較",
      conclusion: "今フレッツ光・コラボ光なら工事なしの乗り換え。にねん割は24か月ごとで、更新月以外の解約は10,000円",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        {
          type: "table",
          title: "新規・転用・事業者変更",
          columns: ["項目", "新規", "転用", "事業者変更"],
          rows: [
            { head: "どんなとき", cells: ["フレッツ光・コラボ光以外から（または初めて）", "NTT のフレッツ光を使っている", "ドコモ光・ソフトバンク光などのコラボ光を使っている"] },
            { head: "番号を取る先", cells: [{ text: "なし", tone: "muted" }, "NTT東日本・西日本（転用承諾番号）", "今の光コラボ会社（事業者変更承諾番号）"] },
            { head: "工事", cells: ["開通工事あり（22,000円）", { text: "なし", tone: "good" }, { text: "なし", tone: "good" }] },
            { head: "事務手数料", cells: ["4,950円", "3,850円", "3,850円"] },
          ],
          checked: [{ label: "USEN光 plus", date: D }],
          sourceIds: ["uh-plus"],
          latestNotice: true,
        },
        {
          type: "table",
          title: "にねん割のしくみ",
          columns: ["項目", "内容"],
          rows: [
            { head: "条件", cells: ["24か月単位で続けて使う契約（申込が必要・無料）"] },
            { head: "月の数え方", cells: ["開通日から月末までを1か月目とし、24か月目が満了月"] },
            { head: "更新", cells: ["満了月の翌月から2か月以内に解約の申し出がなければ、24か月単位で自動更新"] },
            { head: "解約事務手数料", cells: ["更新月（満了月の翌月から2か月間）以外の解約は10,000円（非課税）"] },
          ],
          checked: [{ label: "USEN光 plus", date: D }],
          sourceIds: ["uh-ninen", "uh-reason"],
          latestNotice: true,
        },
        {
          type: "table",
          title: "途中でやめるときにかかるもの",
          lead: "にねん割の10,000円のほかに、工事費の残りや機器の返却がある",
          columns: ["項目", "金額", "ひとこと"],
          rows: [
            { head: "にねん割の解約違約金", cells: ["10,000円（非課税）", "更新月（満了月の翌月から2か月間）以外の解約"] },
            { head: "新規特典割引の解約違約金", cells: ["20,000円（非課税）", "新規特典割引で申し込んだとき。24か月の自動更新"] },
            { head: "開通工事費の分割の残り", cells: ["残りを一括", "USEN光 plus の工事費、転用前のフレッツ光の工事費の残り"] },
            { head: "撤去工事費", cells: ["派遣なしは無料", "人が行くときは時刻指定工事費と同じ"] },
            { head: "機器をなくした・返さない", cells: ["ONU 最大14,000円・ホームゲートウェイ最大12,000円（非課税）", "使った年数で変わる。返却キットか工事の人に渡す"] },
            { head: "解約日", cells: ["回線の撤去日", "連絡した日ではなく撤去日まで月額（日割り）がかかる"] },
          ],
          checked: [{ label: "USEN光 plus 重要事項説明書", date: "2026-12-15" }],
          sourceIds: ["uh-js"],
          latestNotice: true,
        },
        {
          type: "table",
          title: "公式の導入事例（転用でのコスト削減・税抜）",
          lead: "金額は事例のときのもの。今の料金・手数料とは違うことがある",
          columns: ["事例", "前の回線費（月）", "転用後（月）", "削減（年）"],
          rows: [
            { head: "大手飲食チェーン（109回線）", cells: ["489,150円", "391,800円", "1,168,200円"] },
            { head: "大手小売チェーン（433回線）", cells: ["1,885,700円", "1,645,400円", "2,883,600円"] },
          ],
          checked: [{ label: "USEN NETWORKS 導入事例", date: D }],
          sourceIds: ["uh-case"],
          latestNotice: true,
          notes: ["初年度だけ転用事務手数料（事例では1回線2,000円）がかかっている", "実際の料金は回線数・オプション・プロバイダの契約で変わる"],
        },
      ],
    },

    // ===== 7 他との比較（どちらにも） =====
    {
      id: "uh-compare",
      audience: "both",
      kind: "comparison",
      title: "フレッツ光・ほかの光コラボと比べる",
      shortLabel: "他社との比較",
      conclusion: "設備は同じ NTT。違いは料金・窓口・まとめられるサービス。他社の料金は公式で確かめてから比べる",
      keep: { kinds: ["comparison"] },
      blocks: [
        {
          type: "table",
          title: "フレッツ光（NTT と直接契約）・USEN光 plus・ほかの光コラボ",
          columns: ["項目", "フレッツ光（直接契約）", "USEN光 plus", "ほかの光コラボ（ドコモ光など）"],
          rows: [
            { head: "設備・品質・速度", cells: ["NTT の光回線", "同じ NTT の光回線（転用で変わらない）", "同じ NTT の光回線"] },
            { head: "問い合わせ窓口", cells: ["9:00〜17:00（時間外は録音受付）", { text: "24時間対応（有人）", tone: "good" }, { text: "要確認", tone: "check" }] },
            { head: "回線の月額", cells: [{ text: "要確認", tone: "check" }, "にねん割でファミリー4,730円・マンション3,630円（税込）", { text: "要確認", tone: "check" }] },
            { head: "乗り換えの工事", cells: [{ text: "—", tone: "muted" }, "転用・事業者変更は不要", "転用・事業者変更は不要（一般的なしくみ）"] },
            { head: "向いている契約者", cells: ["個人・法人", "店舗・法人（個人事業主可）", { text: "要確認", tone: "check" }] },
          ],
          highlightCol: 2,
          checked: [{ label: "USEN光 plus（USEN 公式の比較を含む）", date: D }],
          sourceIds: ["uh-reason", "uh-plus", "uh-case"],
          latestNotice: true,
          notes: ["フレッツ光の窓口の時間は、USEN 公式ページの比較表による", "フレッツ光・ほかの光コラボの月額は今回確かめていない。比べるときはお店の請求書を使う"],
        },
        {
          type: "points",
          title: "転用で気をつけること（NTT東日本の公式案内より）",
          items: [
            "お客さまID・ひかり電話番号はそのまま。ただしタイプ変更や移転が一緒だと、番号が変わったり工事が出たりすることがある",
            "プロバイダのコース変更が要ることがあり、プロバイダの月額やキャンペーンが変わる・終わることがある",
            "光コラボ会社が扱わない NTT のオプションは NTT との契約のまま残る",
            "光コラボからフレッツ光に戻すときは新規の契約になり、手数料などがかかる",
          ],
          sourceIds: ["ntt-tenyou"],
        },
        {
          type: "note",
          tone: "info",
          body: "比べるときは「どちらが安いか」の言い切りではなく、今の請求書（回線＋プロバイダ＋電話）と、乗り換えたあとの合計を並べて見せる。",
        },
      ],
    },

    // ===== 8 強み（どちらにも） =====
    {
      id: "uh-strengths",
      audience: "both",
      kind: "strengths",
      title: "USEN光 plus の強み",
      shortLabel: "強み",
      conclusion: "工事なしで品質はそのまま、窓口は24時間。お店に必要なサービスを USEN グループでまとめられる",
      blocks: [
        {
          type: "strengths",
          items: [
            {
              what: "乗り換えは工事なし・品質そのまま",
              why: "フレッツ光の卸を受けた回線なので、転用しても設備は NTT のまま。工事も品質の変化もない",
              pitch: "「工事の日を空けていただく必要はありません。今の回線のまま、契約先が変わるだけです」",
              evidence: "導入事例のページ（コスト削減のしくみ）、料金プランのページ",
              sourceIds: ["uh-case", "uh-plus"],
            },
            {
              what: "窓口が24時間365日",
              why: "回線とプロバイダの窓口が同じで、有人で24時間対応。フレッツ光の窓口は9:00〜17:00（時間外は録音受付）",
              pitch: "「夜の営業中にネットが止まっても、すぐ人につながります」",
              evidence: "選ばれる理由のページ（サポート体制の比較）",
              sourceIds: ["uh-reason"],
            },
            {
              what: "お店のサービスをまとめられる",
              why: "光回線・プロバイダだけでなく、BGM・レジ・電気・ガスなど開業に要るサービスを USEN グループでまとめて出せる",
              pitch: "「BGM やレジと同じグループなので、相談先をひとつにできます」",
              evidence: "選ばれる理由のページ（まとめるから便利でおトク）",
              sourceIds: ["uh-reason"],
            },
            {
              what: "電気とセットでさらに安く",
              why: "U-POWER の契約者はグリーンプラン（にねん割でファミリー4,180円・マンション3,080円、税込）を使える",
              pitch: "「電気を U-POWER にすると、回線の月額も下がります」",
              evidence: "料金プランのページ（新電力（U-POWER）ご契約者専用プラン）",
              sourceIds: ["uh-plus", "up-svc"],
            },
            {
              what: "多店舗の手間を減らせる",
              why: "複数の店の請求書を本社にまとめられ、対象回線の特定やお店・業者との調整も代わりに進めてもらえる",
              pitch: "「店ごとにバラバラな請求書を、本社にまとめられます」",
              evidence: "料金プランのページ（請求書の一元管理）、選ばれる理由のページ",
              sourceIds: ["uh-plus", "uh-reason"],
            },
          ],
        },
      ],
    },

    // ===== 9 営業：商談の流れ =====
    {
      id: "uh-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "今の回線と電話の契約を先に見て、乗り換えの種類を決めてから合計で比べる",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "最初の一言", body: "ネットの請求書を見せてもらう許可をもらう", say: "「お店のネットと電話の請求書、1枚だけ見せていただけますか？工事なしで見直せるか確かめます」" },
            { title: "今の回線を確かめる", body: "フレッツ光（NTT と直接）か、コラボ光か、それ以外か。ファミリーかマンションか", say: "「請求書は NTT から届いていますか？」" },
            { title: "電話とプロバイダを確かめる", body: "ひかり電話オフィスの有無、プロバイダの名前と月額", say: "「電話は何回線お使いですか？」" },
            { title: "合計で比べる", body: "回線＋プロバイダ＋電話の今の合計と、乗り換えたあとの合計を並べる", say: "「今の合計と比べると、月々こう変わります」" },
            { title: "番号の取得と申込", body: "転用承諾番号の取り方を一緒に確かめ、15日以内に申込へ", say: "「NTT の請求書があれば、承諾番号は電話かWEBですぐ取れます」" },
          ],
        },
      ],
    },

    // ===== 10 営業：場面ごとの一言 =====
    {
      id: "uh-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "「工事なし・品質そのまま・窓口24時間」を短く言い、数字は表を見せる",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "フレッツ光のお店", line: "「設備は NTT のままで、契約先を変えるだけで回線の料金を見直せます。工事はありません」", point: "品質・速度は「変わらない」と言う（上がるとは言わない）" },
            { scene: "ネットが止まって困った話が出た", line: "「USEN光 plus は回線とプロバイダの窓口が同じで、24時間人が対応します」", point: "出張修理はオプションで、時間の保証はないと添える" },
            { scene: "プロバイダを聞かれた", line: "「今のプロバイダをそのまま使うこともできますし、USEN NET でまとめることもできます」", point: "今のプロバイダの条件が変わることがあると伝える" },
            { scene: "電話番号が心配", line: "「ひかり電話の番号は引き継げます。ひかり電話オフィスをお使いなら、使えるタイプかを先に確かめます」", point: "タイプVはオフィスが使えない" },
            { scene: "U-POWER も使っているお店", line: "「電気が U-POWER なら、グリーンプランで回線の月額がさらに下がります」", point: "USENでんきの契約で使えるかは要確認（公式に記載なし）" },
            { scene: "締め", line: "「承諾番号は15日有効です。取ったらすぐ申込に進めるよう、今日日程を決めましょう」", point: "番号を取る日と申込の日をそろえる" },
          ],
        },
      ],
    },

    // ===== 11 営業：断り文句と返し方 =====
    {
      id: "uh-objections",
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
              say: "回線を変えるとネットが止まったり、工事が入ったりしませんか？",
              answer: "フレッツ光・コラボ光からの乗り換えなら、設備はそのままで工事はありません。契約先が切り替わるだけです。",
              check: "タイプ変更や移転が一緒でないか",
              sourceIds: ["uh-plus", "uh-case"],
            },
            {
              say: "電話番号が変わるなら困る。",
              answer: "お客さまID やひかり電話番号などの契約も引き継ぎます。契約によって引き継げないサービスもあるので、今の電話の契約を一緒に確かめさせてください。",
              check: "ひかり電話オフィス・タイプVの組み合わせ",
              sourceIds: ["uh-case", "uh-plus"],
            },
            {
              say: "今のプロバイダの手続きが面倒。",
              answer: "プロバイダはそのまま使えます。プロバイダによって条件が変わることがあるので確認は必要です。まとめたいなら USEN NET を一緒に申し込めます。",
              check: "今のプロバイダの名前と契約",
              sourceIds: ["uh-plus", "ntt-tenyou"],
            },
            {
              say: "途中でやめたらお金がかかるんでしょう？",
              answer: "にねん割は24か月ごとの自動更新で、更新月（満了月の翌月から2か月間）以外の解約は解約事務手数料10,000円（非課税）です。契約の前に書面でお見せします。",
              check: "今の契約の更新月",
              sourceIds: ["uh-ninen"],
            },
            {
              say: "速くなるの？",
              answer: "設備は同じ NTT の回線なので、速度は今と変わりません。最大1Gbpsのベストエフォートで、建物によっては100〜200Mbpsのプランになります。",
              check: "建物のタイプ",
              sourceIds: ["uh-plus", "uh-case"],
            },
            {
              say: "承諾番号とか、難しそう。",
              answer: "NTT の窓口に電話かWEBで、契約IDか電話番号・名前・住所などを伝えれば無料で取れます。15日有効なので、取る日を一緒に決めましょう。",
              check: "NTT の請求書か「開通のご案内」があるか",
              sourceIds: ["uh-plus"],
            },
            {
              say: "今の光コラボの更新月じゃない。",
              answer: "今の契約の解約金がかかると負担が増えます。更新月を確かめて、その時期に合わせて切り替える段取りもできます。",
              check: "今の契約の解約金と更新月",
            },
            {
              say: "個人で契約しているから。",
              answer: "USEN光 plus は法人専用ですが、個人事業主の方は申し込めます。",
              check: "名義（法人・個人事業主）",
              sourceIds: ["uh-reason"],
            },
          ],
        },
      ],
    },

    // ===== 12 営業：言ってはいけないこと =====
    {
      id: "uh-donts",
      audience: "sales",
      kind: "donts",
      title: "言ってはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "速度や安さの言い切り、条件を落とした説明はしない",
      blocks: [
        {
          type: "donts",
          items: [
            { text: "「速くなります」", why: "設備は同じ NTT の回線で、速度は変わらない", instead: "「品質・速度はそのままです」" },
            { text: "「一番安い光回線です」「必ず安くなります」", why: "他社の料金を確かめていない。プロバイダ・電話の契約で合計は変わる", instead: "今の請求書と並べて合計で見せる" },
            { text: "「月4,730円でネットが使えます」とだけ言う", why: "月額は回線だけ。プロバイダが別に要る", instead: "「回線が4,730円、プロバイダは今のものか USEN NET です」" },
            { text: "「いつでも無料でやめられます」", why: "更新月以外の解約は10,000円（非課税）。工事費の分割の残りや機器の返却もある", instead: "にねん割の更新月と、工事費の残りを一緒に見る" },
            { text: "「電話もそのまま全部使えます」と言い切る", why: "契約によって引き継げないサービスがあり、タイプVはひかり電話オフィスを使えない", instead: "「今の電話の契約を確かめてからお答えします」" },
            { text: "WEB限定のキャッシュバックを約束する", why: "WEB経由の申込だけの特典で、営業経由で使えるかは要確認", instead: "サービスの料金表どおりに説明する" },
          ],
        },
      ],
    },

    // ===== 13 営業：商談前の確認リスト =====
    {
      id: "uh-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "今の回線・電話・プロバイダ・更新月を確かめ、承諾番号の段取りまで決める",
      blocks: [
        {
          type: "checklist",
          groups: [
            {
              title: "今の契約",
              items: [
                "回線の種類（NTT と直接のフレッツ光／コラボ光／それ以外）",
                "ファミリーかマンションか",
                "プロバイダの名前と月額",
                "電話（ひかり電話・ひかり電話オフィス・アナログ）と番号の数",
                "今の契約の更新月と解約金",
              ],
            },
            {
              title: "転用承諾番号の準備",
              items: [
                "フレッツ光の契約ID か ひかり電話番号",
                "契約者名・利用場所の住所",
                "支払い方法の情報",
                "取る日と申込の日（15日以内）",
              ],
            },
            {
              title: "申込の条件",
              items: [
                "名義が法人か個人事業主か",
                "支払い方法（クレジットカードか掛け払い）",
                "U-POWER の契約があるか（グリーンプラン）",
                "初期設定の手伝い（訪問か電話）が要るか",
              ],
            },
            {
              title: "行く前に公式で最新を確認",
              items: ["回線の月額とにねん割の条件", "事務手数料・工事費", "USEN NET とオプションの月額"],
            },
          ],
        },
      ],
    },
  ],
};
