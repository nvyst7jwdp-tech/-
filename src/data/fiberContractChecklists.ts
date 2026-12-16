// 光回線（prod-4-x）の契約の日の確認リスト。光回線には資料型の研修資料がないため、
// 研修の光回線の資料（`fiberLessonContent.generated.ts` の「申込の流れ」の章）に書いた公式の流れから作った。
// 公式に書いていないこと・ぐるポ経由の扱いは「行く前に確かめる」に残す。金額は書かない（料金は研修と試算で見る）。

export interface FiberChecklistGroup {
  title: string;
  items: string[];
  /** 書類・番号など、その日までに用意してもらうもの */
  bring: boolean;
}

export interface FiberChecklist {
  groups: FiberChecklistGroup[];
  sources: { label: string; url: string; checkedDate: string }[];
}

const PREPARE = "用意してもらうもの";
const ASK = "お店に確かめる・伝えること";
const OPEN = "工事と開通まで";
const BEFORE = "行く前に確かめる";

const TOSS = "ぐるポの取次でどの窓口の扱いになるか、社内の手順を確かめる";

// ===== 共通の部品（同じ会社の商材で使い回す） =====

const BBIQ_GROUPS = (toss: boolean): FiberChecklistGroup[] => [
  {
    title: PREPARE,
    bring: true,
    items: [
      "九電グループまとめてあんしん割を使うなら、九州電力の「お客さま番号」（申し込みに要る）",
      "auスマートバリュー・UQ mobile 自宅セット割を使うなら、BBIQ光電話もいっしょに申し込む（「ネット＋電話」が条件）",
    ],
  },
  {
    title: ASK,
    bring: false,
    items: [
      "提供エリアに入っているか（Webでエリアチェック）",
      "借りている建物なら、引き込みの許可が要る（一部のかたは調査・許諾の交渉がある）",
      "ほかの会社から乗りかえるなら、使い始める日に合わせて、今の契約はお店が自分で解約する",
      "「登録内容のお知らせ」が郵送で届く。受け取った日から8日以内なら文書で撤回・解除できる（工事費などはかかる）",
      "つづけて割は36か月ごとの自動更新で、更新の時期以外にやめると料金がかかる",
    ],
  },
  {
    title: OPEN,
    bring: false,
    items: ["工事の日を決める", "開通工事の立ち会い（公式の例で2時間ほど）"],
  },
  {
    title: BEFORE,
    bring: false,
    items: [
      "月額料金割引キャンペーンと標準工事費相当割は、公式サイト・自社窓口からの手続きが対象。ぐるポ経由で使えるか確かめる",
      "フレッツ光からの転用・事業者変更の案内は公式に見当たらない。扱いを確かめる",
      ...(toss ? [TOSS] : []),
    ],
  },
];

const BBIQ_SOURCES = [
  { label: "BBIQ 開通までの流れ 公式", url: "https://www.bbiq.jp/hikari/start/", checkedDate: "2026-12-03" },
  { label: "BBIQ つづけて割 公式", url: "https://www.bbiq.jp/hikari/recommend/tsuzuketewari/", checkedDate: "2026-12-05" },
  { label: "BBIQ 光インターネット 公式（割引の一覧）", url: "https://www.bbiq.jp/hikari/", checkedDate: "2026-12-07" },
];

const EO_GROUPS = (toss: boolean): FiberChecklistGroup[] => [
  {
    title: PREPARE,
    bring: true,
    items: [
      "支払いの情報（クレジットカード番号・口座番号など）",
      "契約するかたの氏名・住所・電話番号・メールアドレス",
    ],
  },
  {
    title: ASK,
    bring: false,
    items: [
      "借家・公共住宅などは、建物の持ち主などの承諾が要ることがある",
      "使い始めるまで1〜2か月ほどかかる。それまで今使っているネットは解約しないでもらう",
    ],
  },
  {
    title: OPEN,
    bring: false,
    items: [
      "新築・引っ越しなら、遠隔の宅外調査がある（20分ほど立ち会い）",
      "今の場所で使うなら、宅内調査と宅内工事は同じ日",
      "委託会社から工事の日を決める電話が来る。工事の日は1〜2時間ほど立ち会い",
    ],
  },
  {
    title: BEFORE,
    bring: false,
    items: [
      "シンプルプランは公式では「Web限定お申し込み」。取次で申し込むときの手順を確かめる",
      ...(toss ? [TOSS] : []),
    ],
  },
];

const EO_SOURCES = [
  { label: "eo光 ご利用の流れ（戸建て向け）", url: "https://eonet.jp/home/flow/", checkedDate: "2026-12-05" },
  { label: "eo光シンプルプラン（戸建て向け）", url: "https://eonet.jp/home/service/simple/", checkedDate: "2026-12-05" },
];

const DOCOMO_NEW: FiberChecklistGroup = {
  title: OPEN,
  bring: false,
  items: ["書類を受け取る", "開通工事の立ち会い", "接続の設定", "始まるまで2週間〜1か月ほど"],
};

const DOCOMO_SOURCES = [
  { label: "ドコモ光 新規申し込み 公式", url: "https://www.docomo.ne.jp/internet/hikari/subscribe/", checkedDate: "2026-12-03" },
  { label: "提供条件書『ドコモ光基本プラン』", url: "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/docomohikari_kihon_plan.pdf", checkedDate: "2026-12-03" },
];

const NEXT_GROUPS: FiberChecklistGroup[] = [
  {
    title: PREPARE,
    bring: true,
    items: [
      "受付のあとメールか電話で連絡が来る。つながるメールアドレスと電話番号",
      "パソコンやLANケーブルなど",
    ],
  },
  {
    title: OPEN,
    bring: false,
    items: ["工事業者が来て工事をするか、開通日までに機器が届く", "設定して使い始める"],
  },
  {
    title: BEFORE,
    bring: false,
    items: [
      "申し込みの窓口によって契約料・工事費が違う（NTT東日本の工事費ページ）。ぐるポ経由の扱いを確かめる",
      "開通までの日数は公式に書いていない。申し込みのときに確かめる",
    ],
  },
];

const NEXT_SOURCES = [
  { label: "NTT西日本 フレッツ 光ネクスト", url: "https://flets-w.com/service/next/", checkedDate: "2026-12-05" },
  { label: "NTT東日本 フレッツ 光ネクスト 工事費", url: "https://flets.com/flets-hikari/next/const_fee.html", checkedDate: "2026-12-15" },
];

const TCOM_SOURCES = [
  { label: "@T COMヒカリ 公式", url: "https://www.t-com.ne.jp/promo/tcomhikari/", checkedDate: "2026-12-05" },
  { label: "TNCヒカリ 公式", url: "https://www.tnc.ne.jp/hikari/", checkedDate: "2026-12-03" },
];

const SB_SOURCES_FLOW = { label: "SoftBank 光＋（N）ご利用までの流れ", url: "https://www.softbank.jp/internet/sbhikari/order-flow/", checkedDate: "2026-12-03" };

// ===== 商材ごと =====

export const FIBER_CONTRACT_CHECKLISTS: Record<string, FiberChecklist> = {
  // au光（auひかりプラス）
  "prod-4-1": {
    groups: [
      {
        title: PREPARE,
        bring: true,
        items: [
          "個人名義で申し込む（法人名義では申し込めない）",
          "5Gは届け出た住所でだけ使える。置く場所の住所で申し込む",
          "工事日の連絡がつく電話番号",
        ],
      },
      {
        title: ASK,
        bring: false,
        items: [
          "光回線が開通したあとは、光回線だけを解約できない（5Gもいっしょに解約）と伝える",
          "工事ができないときや工事日の連絡がとれないときは、光回線の契約が解除されて5Gだけ（タイプ2）になると伝える",
          "土日祝の工事は別に費用がかかる",
        ],
      },
      {
        title: OPEN,
        bring: false,
        items: ["ハイブリッドホームルーターが届いた日から5Gで使える", "光回線の工事", "光回線で使い始める"],
      },
      {
        title: BEFORE,
        bring: false,
        items: ["必要書類の一覧は公式ページに十分に書いていない。申し込みの前に確かめる", TOSS],
      },
    ],
    sources: [
      { label: "auひかりプラス説明事項（重要）共通編", url: "https://www.au.com/content/dam/au-com/internet/application/contract/pdf/auhikari-plus_common_2ce0233992976a68.pdf", checkedDate: "2026-12-15" },
      { label: "auひかりプラス ホーム 公式", url: "https://www.au.com/internet/auhikari_plus-home/", checkedDate: "2026-12-15" },
    ],
  },

  // TCOM光・TNC光 転用（1G）
  "prod-4-2": {
    groups: [
      {
        title: PREPARE,
        bring: true,
        items: [
          "転用承諾番号（11桁）。お店の人が自分でNTT東日本／西日本の窓口で取る（有効は15日）",
          "料金の払い残しがあると転用承諾番号が出ない",
        ],
      },
      {
        title: ASK,
        bring: false,
        items: [
          "今フレッツ光（NTTと直接の契約）を使っているか。ドコモ光などの光コラボからなら事業者変更、回線がなければ新規",
          "書類が届いたら、自分で接続の設定をする",
        ],
      },
      { title: OPEN, bring: false, items: ["品目を変えなければ、工事は原則なし"] },
      {
        title: BEFORE,
        bring: false,
        items: ["@T COMのWeb申し込みは新規でクレジットカードが要る。転用でも同じか確かめる", TOSS],
      },
    ],
    sources: TCOM_SOURCES,
  },

  // TCOM光・TNC光 新規（1G）
  "prod-4-3": {
    groups: [
      {
        title: PREPARE,
        bring: true,
        items: ["クレジットカード（@T COMのWeb申し込みは必須。デビット・プリペイドは使えない）"],
      },
      {
        title: ASK,
        bring: false,
        items: ["開通まで最短14日〜2か月かかる", "工事費と契約事務手数料がかかる（金額は研修と公式で確かめる）"],
      },
      {
        title: OPEN,
        bring: false,
        items: ["工事の日を決める（立ち会いが要る。設備によっては要らない）", "契約内容の確認書が届く", "工事（NTTの工事業者が引き込む）", "自分で接続の設定"],
      },
      { title: BEFORE, bring: false, items: [TOSS] },
    ],
    sources: TCOM_SOURCES,
  },

  // BBIQ
  "prod-4-4": { groups: BBIQ_GROUPS(false), sources: BBIQ_SOURCES },

  // ドコモ光（T）新規・ペアなし（ISP：OCN）
  "prod-4-5": {
    groups: [
      {
        title: PREPARE,
        bring: true,
        items: [
          "支払いの方法を別に決める（請求書払いは紙、口座・カードはeビリング）",
          "新規工事料特典を受けるなら、ドコモ光のdアカウントの登録",
        ],
      },
      DOCOMO_NEW,
      {
        title: BEFORE,
        bring: false,
        items: ["OCNの現金還元はドコモの携帯の契約が条件に入る。ペアなしで対象になるか確かめる", TOSS],
      },
    ],
    sources: [...DOCOMO_SOURCES, { label: "OCN インターネット ドコモ光 特典 公式", url: "https://service.ocn.ne.jp/hikari/ocn-internet/docomohikari/tokuten/", checkedDate: "2026-12-15" }],
  },

  // BBIQ（T）取次
  "prod-4-6": { groups: BBIQ_GROUPS(true), sources: BBIQ_SOURCES },

  // ドコモ光（T）新規・ペアあり（ISP：GMO）
  "prod-4-7": {
    groups: [
      {
        title: PREPARE,
        bring: true,
        items: ["ドコモ光とペア回線（ドコモの携帯）を同じ名義にする"],
      },
      {
        title: ASK,
        bring: false,
        items: [
          "セット割は、同じファミリー割引グループの中の対象プラン",
          "ドコモ光とペア回線の契約期間は別。ペアの満了のときに光を解約すると解約金がかかることがある",
          "新規工事料特典のポイントはペア回線に付く",
        ],
      },
      DOCOMO_NEW,
      { title: BEFORE, bring: false, items: [TOSS] },
    ],
    sources: [...DOCOMO_SOURCES, { label: "ドコモ光 新規工事料特典 公式", url: "https://www.docomo.ne.jp/campaign_event/hikari_shinkikojiryo_free/", checkedDate: "2026-12-05" }],
  },

  // TCOM光・TNC光 事業者変更
  "prod-4-8": {
    groups: [
      {
        title: PREPARE,
        bring: true,
        items: [
          "事業者変更承諾番号。今の事業者から取る（有効は15日）",
          "契約の名義がわかる書類",
          "NTT東日本／西日本と直接契約したオプションを使っているなら、手続きの前に情報開示の同意",
        ],
      },
      {
        title: ASK,
        bring: false,
        items: [
          "今使っているのが光コラボか（NTTと直接の契約なら転用）",
          "TNCヒカリは、事務局に相談すると事業者変更の専用の手続き書が届く",
        ],
      },
      {
        title: OPEN,
        bring: false,
        items: ["工事は原則いらない。タイプ・速度の変更やオプションを同時にすると工事料がかかることがある", "自分で接続の設定"],
      },
      { title: BEFORE, bring: false, items: ["TNCヒカリの事業者変更の費用は「事務局へ問い合わせ」。確かめる", TOSS] },
    ],
    sources: [
      { label: "@T COM 事業者変更 公式", url: "https://www.t-com.ne.jp/promo/collabo_change/", checkedDate: "2026-12-03" },
      { label: "TNCヒカリ 事業者変更", url: "https://www.tnc.ne.jp/tnchikari/collabo_change/", checkedDate: "2026-12-03" },
    ],
  },

  // 光ネクスト（マンション）
  "prod-4-9": { groups: NEXT_GROUPS, sources: NEXT_SOURCES },

  // ドコモ光（T）事業者変更（ISP：GMO）
  "prod-4-10": {
    groups: [
      {
        title: PREPARE,
        bring: true,
        items: [
          "事業者変更承諾番号。今の事業者で取る（有効は15日）",
          "NTTと直接契約したオプションを使っているなら、手続きの前に情報開示の同意",
        ],
      },
      {
        title: ASK,
        bring: false,
        items: [
          "今使っているのがドコモ以外の光コラボか（フレッツ光なら転用、回線がなければ新規）",
          "変更の前のプロバイダに、切りかえの日をお店から連絡する",
          "今の事業者の解約の条件は、その会社で確かめてもらう",
        ],
      },
      {
        title: OPEN,
        bring: false,
        items: ["書類を受け取る", "接続の設定（工事は原則なし。速度を変えるなどは工事料がかかる）"],
      },
      { title: BEFORE, bring: false, items: [TOSS] },
    ],
    sources: [{ label: "ドコモ光 事業者変更 公式", url: "https://www.docomo.ne.jp/internet/hikari/collabo_change/", checkedDate: "2026-12-03" }],
  },

  // eo光（トスアップ）
  "prod-4-11": { groups: EO_GROUPS(true), sources: EO_SOURCES },

  // TCOM光・TNC光 新規（10G）
  "prod-4-12": {
    groups: [
      {
        title: ASK,
        bring: false,
        items: [
          "一般向けは新規だけ。ほかからの転用・事業者変更は受け付けていない",
          "電話かWebで申し込むと、オペレーターがエリアを確かめる",
        ],
      },
      { title: OPEN, bring: false, items: ["回線の工事", "接続の設定"] },
      { title: BEFORE, bring: false, items: ["必要書類と支払いの方法を確かめる（10ギガの公式ページに一覧がない）", TOSS] },
    ],
    sources: [{ label: "@T COMヒカリ 10ギガ 公式", url: "https://www.t-com.ne.jp/promo/tcomhikari/10g/", checkedDate: "2026-12-03" }],
  },

  // ポケットWi-Fi（Go-Fi）
  "prod-4-13": {
    groups: [
      {
        title: PREPARE,
        bring: true,
        items: ["本人名義のクレジットカード（支払いはこれだけ）"],
      },
      {
        title: ASK,
        bring: false,
        items: ["申し込みのあと審査がある", "契約が済んだら端末が届き、セットアップすれば使える"],
      },
      {
        title: BEFORE,
        bring: false,
        items: [
          "端末が届くまでの日数は資料によって違う。申し込みのときに確かめる",
          "お店で使う・法人名義で申し込めるかを確かめる",
          TOSS,
        ],
      },
    ],
    sources: [
      { label: "株式会社TERAS ポケットWi-Fi「Go-Fi」", url: "https://www.teras.inc/wifi", checkedDate: "2026-12-05" },
      { label: "wifi 契約確認書（TERAS）", url: "https://www.teras.inc/wif-pdf", checkedDate: "2026-12-03" },
    ],
  },

  // ドコモ光（T）転用（ISP：GMO）
  "prod-4-14": {
    groups: [
      {
        title: PREPARE,
        bring: true,
        items: [
          "転用承諾番号。NTT東日本／西日本からWebか電話で取る（有効は取った日を入れて15日）",
          "番号を取る前に：フレッツ光のお客さまID・ひかり電話番号・連絡先の電話番号のどれか",
          "番号を取る前に：契約者名・使う場所の住所・今の料金の払い方",
        ],
      },
      {
        title: ASK,
        bring: false,
        items: [
          "番号といっしょに、有効期限と今のフレッツ光・オプション・プロバイダを確かめる",
          "変更の前のプロバイダに、切りかえの日（工事日）をお店から連絡する",
        ],
      },
      {
        title: OPEN,
        bring: false,
        items: [
          "プロバイダIDやパスワードなどの書類を受け取る",
          "前と違うプロバイダにするときだけ、自分で接続の設定",
          "申し込みが決まってから使い始めるまで2週間〜1か月ほど（混む時期は1か月より長いことがある）",
        ],
      },
      { title: BEFORE, bring: false, items: [TOSS] },
    ],
    sources: [{ label: "ドコモ光 転用（フレッツ光からのきりかえ）", url: "https://www.docomo.ne.jp/internet/hikari/tenyou/", checkedDate: "2026-12-05" }],
  },

  // SBair（ソフトバンク）
  "prod-4-15": {
    groups: [
      {
        title: PREPARE,
        bring: true,
        items: ["本人確認書類（登録の手続きで出す）", "支払いの方法（クレジットカードか口座振替）"],
      },
      {
        title: ASK,
        bring: false,
        items: [
          "工事はいらない。借りている建物でも大家さんなどへの確認はいらない",
          "登録の手続きの案内が郵送かSMSで届く",
          "おうち割 光セットを使うなら、別に申し込む",
        ],
      },
      {
        title: OPEN,
        bring: false,
        items: [
          "Airターミナルが届く（Web・電話は支払いの登録が済んでから最短2日ほど）",
          "コンセントにさして、同じ箱の案内でWi-Fiの設定。つながらなければ受け取りから8日以内に連絡",
        ],
      },
      {
        title: BEFORE,
        bring: false,
        items: [
          "登録する住所（置く場所）は、契約者の自宅の住所と公式にある。お店に置く場合・名義の扱いを申し込みの前にソフトバンクに確かめる",
          TOSS,
        ],
      },
    ],
    sources: [
      { label: "SoftBank Air ご利用までの流れ", url: "https://www.softbank.jp/internet/air/orderflow/", checkedDate: "2026-12-03" },
      { label: "SoftBank Air 引っ越しのお手続き（登録住所）", url: "https://www.softbank.jp/internet/moving/air/", checkedDate: "2026-12-15" },
    ],
  },

  // 光ネクスト（ファミリー）
  "prod-4-16": { groups: NEXT_GROUPS, sources: NEXT_SOURCES },

  // SB光（ソフトバンク）
  "prod-4-17": {
    groups: [
      {
        title: PREPARE,
        bring: true,
        items: ["本人確認書類（登録の手続きで出す）", "支払いの方法（クレジットカードか口座振替）"],
      },
      {
        title: ASK,
        bring: false,
        items: [
          "登録の手続きの案内が郵送かSMSで届く",
          "工事の日の目安：Web・電話で本人確認の審査が済んでいれば申し込みから6日後ごろ以降、済んでいなければ2週間後ごろ以降、店頭は10日後ごろ以降",
          "開通前レンタルは、公式ホームページ・電話・一部の販売代理店のホームページで契約すると使えない",
        ],
      },
      {
        title: OPEN,
        bring: false,
        items: [
          "宅内の機器が工事日の前日ごろ届く（要るとき）",
          "開通工事の立ち会い（転用・事業者変更は基本的に工事なし）",
          "自分で機器の接続と設定",
        ],
      },
      { title: BEFORE, bring: false, items: [TOSS] },
    ],
    sources: [SB_SOURCES_FLOW, { label: "SoftBank 光＋ 開通前レンタル（公式FAQ）", url: "https://www.softbank.jp/support/faq/view/53623", checkedDate: "2026-12-15" }],
  },

  // eo光
  "prod-4-18": { groups: EO_GROUPS(false), sources: EO_SOURCES },

  // コミファホームwifi（コミュファじたくWi-Fi by au 5G）
  "prod-4-19": {
    groups: [
      {
        title: PREPARE,
        bring: true,
        items: ["クレジットカード（使い始めるのに登録が要る）"],
      },
      {
        title: ASK,
        bring: false,
        items: ["提供エリアに入っているか（申し込みの前に）", "「自動更新あり」か「自動更新なし」を選ぶ"],
      },
      { title: OPEN, bring: false, items: ["ルーターが届く", "コンセントにさしてWi-Fiにつなぐ"] },
      {
        title: BEFORE,
        bring: false,
        items: ["公式では住まい向けとして紹介している。お店に置く・法人名義で契約できるかを申し込みの前にコミュファに確かめる", TOSS],
      },
    ],
    sources: [{ label: "コミュファじたくWi-Fi by au 5G（コミュファ光公式）", url: "https://www.commufa.jp/services/information_jitakuwifi/", checkedDate: "2026-12-15" }],
  },
};
