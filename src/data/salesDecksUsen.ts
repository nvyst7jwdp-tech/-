// 商談モード：USEN グループの商材。出典はすべて公式サイト。
import { src, yen } from "./salesDeckKit";
import type { SalesDeck } from "./salesDeckKit";

// ---- USEN光 plus（prod-3-2）----
// 出典はすべて USEN NETWORKS の公式サイト（2026-12-07 確認）。
// 注意：USEN光 plus の料金は回線だけ。プロバイダは別（今のプロバイダをそのまま使うか、USEN NET を申し込む）。
const S_PLUS = "usen-plus";
const S_NINEN = "usen-plus-ninenwari";
const S_TOKUTEN = "usen-plus-site";
const S_NET = "usen-net";
const S_CASE = "usen-case";

export const USEN_HIKARI_PLUS_DECK: SalesDeck = {
  productIds: ["prod-3-2"],
  productName: "USEN光 plus",
  slides: [
    {
      kind: "cover",
      title: "USEN光 plus のご案内",
      catch: "店舗・法人向けの光回線。フレッツ光の品質・速度はそのままに、おトクな料金で。",
      points: ["最大1Gbps（ベストエフォート）", "フレッツ光・コラボ光からの乗り換えは工事不要", "24時間対応のサポート"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: [
        "フレッツ光をNTTと直接契約したまま、何年も料金を見直していない",
        "回線のトラブルがあっても、夜は問い合わせ窓口につながらない",
        "開業に向けて、POSレジや決済端末をつなぐ回線を用意したい",
      ],
    },
    {
      kind: "solution",
      title: "USEN光 plus で解決できること",
      items: [
        {
          head: "品質・速度はそのまま、料金だけ見直し",
          body: "NTT東日本・西日本の「フレッツ光」の卸を受けた光回線です。設備はNTTのままなので、品質・速度は変わりません。",
          sourceIds: [S_CASE, S_PLUS],
        },
        {
          head: "乗り換えは工事不要",
          body: "フレッツ光やコラボ光をお使いなら、契約先を切り替えるだけ。工事はありません。",
          sourceIds: [S_PLUS, S_CASE],
        },
        {
          head: "24時間対応の窓口",
          body: "回線とプロバイダ（USEN NET）の窓口が同じなので、トラブルのときも1か所に連絡するだけです。",
          sourceIds: [S_TOKUTEN],
        },
      ],
    },
    {
      kind: "compare",
      title: "フレッツ光（NTTと直接契約）との違い",
      columns: ["フレッツ光（直接契約）", "USEN光 plus"],
      rows: [
        { label: "回線の設備・品質・速度", values: ["NTTの光回線", "同じNTTの光回線（変わりません）"] },
        { label: "乗り換えの工事", values: ["—", "不要（転用）"] },
        { label: "問い合わせ窓口", values: ["9:00〜17:00（時間外は録音受付）", "24時間対応"] },
        { label: "お支払い先・お問い合わせ先", values: ["NTT東日本・西日本", "USEN NETWORKS にまとまる"] },
      ],
      note: "お客さまID や、ひかり電話番号などのオプションの契約も引き継ぎます（ご契約によっては引き継げないサービスもあります）。",
      sourceIds: [S_CASE, S_TOKUTEN],
    },
    {
      kind: "cases",
      title: "導入事例（USEN NETWORKS 公式）",
      items: [
        {
          who: "大手飲食チェーン店様（109回線）",
          head: "ご利用中の回線を USEN光 plus に転用",
          before: "1か月 489,150円",
          after: "1か月 391,800円",
          result: "月々 97,350円、年間 1,168,200円 の削減",
          note: "初年度のみ転用事務手数料 218,000円（2,000円×109回線）",
        },
        {
          who: "大手小売チェーン店様（433回線）",
          head: "回線の転用と、固定電話のひかり電話化",
          before: "1か月 1,885,700円",
          after: "1か月 1,645,400円",
          result: "月々 240,300円、年間 2,883,600円 の削減（回線の転用分）",
          note: "初年度のみ転用事務手数料 866,000円（2,000円×433回線）",
        },
      ],
      note: "公式に掲載の事例です。金額は税抜。実際の料金は回線数・オプション・プロバイダの契約状況で変わります。",
      sourceIds: [S_CASE],
    },
    {
      kind: "price",
      title: "料金（回線＋プロバイダ）",
      rows: [
        {
          name: "ファミリー（戸建て）",
          parts: [
            { label: "回線（にねん割）", money: yen(4730, "月", [S_PLUS]) },
            { label: "プロバイダ（USEN NET v6）", money: yen(1870, "月", [S_NET]) },
          ],
        },
        {
          name: "マンション（ビル・集合住宅）",
          parts: [
            { label: "回線（にねん割）", money: yen(3630, "月", [S_PLUS]) },
            { label: "プロバイダ（USEN NET v6）", money: yen(1870, "月", [S_NET]) },
          ],
        },
      ],
      extras: [
        { label: "乗り換え（転用・事業者変更）の事務手数料", money: yen(3850, "一括", [S_PLUS]) },
        { label: "新規の事務手数料", money: yen(4950, "一括", [S_PLUS]) },
        { label: "新規の開通工事費", money: yen(22000, "一括", [S_PLUS]) },
        { label: "USEN NET の事務手数料", money: yen(3300, "一括", [S_NET]) },
      ],
      notes: [
        "回線の通常の月額は ファミリー 5,478円・マンション 3,828円。にねん割は24か月ごとの自動更新で、更新月以外の解約は解約事務手数料 10,000円（非課税）。",
        "プロバイダは今の契約をそのまま使うこともできます（プロバイダによっては契約条件が変わる場合があります）。",
        "建物によっては 100〜200Mbps のプランになる場合があります。",
      ],
      sourceIds: [S_PLUS, S_NINEN, S_NET],
    },
    {
      kind: "simulation",
      title: "今の料金と比べてみましょう",
      plans: [
        { name: "ファミリー（戸建て）", line: yen(4730, "月", [S_PLUS]), provider: yen(1870, "月", [S_NET]) },
        { name: "マンション（ビル・集合住宅）", line: yen(3630, "月", [S_PLUS]), provider: yen(1870, "月", [S_NET]) },
      ],
      lineInitial: yen(3850, "一括", [S_PLUS]),
      providerInitial: yen(3300, "一括", [S_NET]),
      months: 24,
      notes: [
        "今の請求書の金額（税込）を入れてください。乗り換え（転用・事業者変更）の場合の目安です。",
        "今の契約の解約金や、オプション（電話など）の料金は含みません。",
      ],
      sourceIds: [S_PLUS, S_NET],
    },
    {
      kind: "flow",
      title: "ご利用までの流れ",
      routes: [
        { name: "フレッツ光から乗り換え（転用）", steps: ["転用承諾番号の取得", "お申し込み", "契約の切り替え", "ご利用開始"] },
        { name: "新しく光回線を引く（新規）", steps: ["お申し込み", "工事日の確定", "工事", "ご利用開始"] },
      ],
      notes: [
        "転用承諾番号は、NTT東日本・西日本で無料で取得できます。有効期限は15日間です。",
        "取得には、NTTから届く「開通のご案内」または請求書に書かれた契約ID（またはひかり電話番号）・契約者名・利用場所の住所などが必要です。",
      ],
      sourceIds: [S_PLUS, S_NINEN],
    },
    {
      kind: "faq",
      title: "よくあるご質問",
      items: [
        {
          q: "フレッツ光から切り替えると、プロバイダの手続きは必要ですか？",
          a: "プロバイダはそのままお使いいただけます。プロバイダによっては契約条件が変わる場合があるので、プロバイダにご確認ください。プロバイダもまとめたい場合は USEN NET をお申し込みいただけます。",
        },
        {
          q: "工事は必要ですか？",
          a: "フレッツ光やコラボ光からの乗り換えなら工事はありません。新しく光回線を引く場合は開通工事が必要です。",
        },
        {
          q: "ひかり電話の番号はそのまま使えますか？",
          a: "ひかり電話番号などのオプションの契約も引き継ぎます。ただし、ご契約によっては引き継げないサービスもあります。また「タイプV」では USENひかり電話オフィスは使えません。",
        },
        {
          q: "途中で解約するとお金はかかりますか？",
          a: "にねん割をご利用の場合、更新月（満了月の翌月から2か月間）以外の解約は解約事務手数料 10,000円（非課税）がかかります。",
        },
      ],
      sourceIds: [S_PLUS, S_NINEN, S_CASE],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: [
        "今の回線・プロバイダの請求書を拝見します",
        "乗り換えたときの料金をお出しします",
        "転用承諾番号の取得から、お申し込みまで一緒に進めます",
      ],
    },
  ],
  sources: [
    src(S_PLUS, "USEN光 plus 公式", "https://usen-networks.ne.jp/hikariplus/"),
    src(S_NINEN, "にねん割（公式）", "https://usen-networks.ne.jp/hikariplus/ninenwari/"),
    src(S_TOKUTEN, "USEN光 plus 選ばれる理由（公式）", "https://usen-networks.ne.jp/hikariplus/hikaritokuten2/"),
    src(S_NET, "USEN NET 公式", "https://usen-networks.ne.jp/net/"),
    src(S_CASE, "導入事例（公式）", "https://usen-networks.ne.jp/case/"),
  ],
};

// ---- U-POWER（USENでんき）（prod-3-1）----
const UP_SVC = "upower-service";
const UP_FAQ = "upower-faq";
const UP_DENKI = "upower-usendenki";

export const U_POWER_DECK: SalesDeck = {
  productIds: ["prod-3-1"],
  productName: "U-POWER（USENでんき）",
  slides: [
    {
      kind: "cover",
      title: "U-POWER（USENでんき）のご案内",
      catch: "店舗BGMのUSENのお客さまとのつながりから生まれた、お店のための電気サービスです。",
      points: ["契約の初期費用なし", "プランを選べる（固定・市場連動など）", "USEN光 plus がおトクになるグリーンプラン"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: [
        "毎月の電気代が上がっていて、固定費を見直したい",
        "電気料金が急に上がるのが心配",
        "お店でも環境（CO₂削減）に取り組みたい",
      ],
    },
    {
      kind: "solution",
      title: "U-POWER でできること",
      items: [
        {
          head: "使い方に合わせてプランを選べる",
          body: "単価が決まっていて見通しが立てやすい「固定料金型」、市場価格の安さを活かす「市場連動型」、変動を抑えた「スタンダードプラン」などから選べます。",
          sourceIds: [UP_SVC],
        },
        {
          head: "切り替えはお申し込みだけ",
          body: "契約の事務手数料などの初期費用はかかりません。切り替え前の電力会社と使用期間が重なって二重に請求されることはありません。",
          sourceIds: [UP_FAQ],
        },
        {
          head: "USEN光 plus もおトクに",
          body: "U-POWERをご契約のお店は、USEN光 plus のグリーンプラン（にねん割でファミリー月4,180円・マンション月3,080円、税込）を使えます。",
          sourceIds: [S_PLUS],
        },
      ],
    },
    {
      kind: "priceList",
      title: "費用について",
      plans: [
        {
          name: "低圧（一般的な店舗）",
          items: [
            { label: "契約の初期費用", text: "0円" },
            { label: "電気料金", text: "料金表（公式）のとおり" },
            { label: "契約期間", text: "3年（自動更新）" },
            { label: "解約違約金（更新月以外）", money: yen(9800, "回", [UP_FAQ], { tax: "非課税" }) },
          ],
        },
        {
          name: "高圧",
          items: [
            { label: "契約の初期費用", text: "0円" },
            { label: "電気料金", text: "契約書面のとおり" },
          ],
        },
      ],
      notes: [
        "低圧は、契約開始月（または更新月）から3年後の月とその翌月末までに解約すれば、解約違約金はかかりません。",
        "電気料金には燃料費調整額・調達調整費が反映されます。料金表は地域・プランごとに公式サイトで公開されています。",
      ],
      sourceIds: [UP_FAQ, UP_DENKI],
    },
    {
      kind: "faq",
      title: "よくあるご質問",
      items: [
        { q: "契約するときに費用はかかりますか？", a: "事務手数料などの初期費用はかかりません。" },
        {
          q: "前の電力会社と二重に請求されませんか？",
          a: "電力会社どうしで使用期間が重ならない仕組みなので、二重請求にはなりません。切り替え前の期間の請求が、切り替え後に届くことはあります。",
        },
        { q: "検針票は紙で届きますか？", a: "紙のお知らせはありません。マイページから請求書（PDF）を確認できます。" },
      ],
      sourceIds: [UP_FAQ],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["今の電気の検針票（請求書）を拝見します", "お店に合うプランをご提案します", "お申し込みから切り替えまで一緒に進めます"],
    },
  ],
  sources: [
    src(UP_SVC, "U-POWER サービス紹介（法人様用・公式）", "https://u-power.jp/service/"),
    src(UP_FAQ, "U-POWER よくあるご質問（公式）", "https://u-power.jp/faq/"),
    src(UP_DENKI, "USENでんき 料金表・約款（公式）", "https://u-power.jp/service/usendenki/"),
    src(S_PLUS, "USEN光 plus 公式（グリーンプラン）", "https://usen-networks.ne.jp/hikariplus/"),
  ],
};

// ---- U-SPOT biz（prod-3-3）----
const SP = "uspot-biz";

export const U_SPOT_BIZ_DECK: SalesDeck = {
  productIds: ["prod-3-3"],
  productName: "U-SPOT biz",
  slides: [
    {
      kind: "cover",
      title: "U-SPOT biz のご案内",
      catch: "プロバイダを標準搭載した、オフィス・店舗向けのフリーWi-Fiサービスです。",
      points: ["Wi-Fi6・最大200台同時接続", "業務用と来店客用を分けて安全", "24時間365日サポート"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: [
        "お客さまに「Wi-Fiありますか？」と聞かれる",
        "お客さま用Wi-Fiとレジ・業務用の通信を分けたい",
        "外国人のお客さまにもWi-Fiを案内したい",
      ],
    },
    {
      kind: "solution",
      title: "U-SPOT biz でできること",
      items: [
        {
          head: "かんたん接続・多言語対応",
          body: "お客さまはメールアドレスやSNS登録なしで接続できます。認証画面は日本語・英語・韓国語・簡体中文・繁体中文の5か国語です。",
          sourceIds: [SP],
        },
        {
          head: "業務用と来店客用を完全に分離",
          body: "ネットワークを分けられるので、お客さまに業務用ネットワークをのぞかれる心配がありません。",
          sourceIds: [SP],
        },
        {
          head: "設置から修理まで任せられる",
          body: "技術スタッフが設置工事と電波チェックを行います。全国140か所以上の出張修理拠点、Wi-Fiルーターの無償交換保証つき。利用状況はダッシュボードでグラフ化できます。",
          sourceIds: [SP],
        },
      ],
    },
    {
      kind: "priceList",
      title: "料金",
      plans: [
        {
          name: "U-SPOT biz",
          items: [
            { label: "親機", money: yen(2728, "月", [SP]) },
            { label: "子機（増設用・1台あたり）", money: yen(1628, "月", [SP]) },
            { label: "設置工事＋設定費用", money: yen(22000, "一括", [SP]) },
          ],
        },
      ],
      notes: [
        "2026年12月15日以降のエントリー分から、親機の月額は3,278円（税込）に改定されます。",
        "光回線の契約が必要です（プロバイダは標準搭載）。",
        "接続台数の最大200台は理論値で、状況によって変わります。",
      ],
      sourceIds: [SP],
    },
    {
      kind: "flow",
      title: "ご利用までの流れ",
      routes: [{ name: "U-SPOT biz", steps: ["お申し込み（フォーム・電話）", "お電話で必要事項のご説明", "機器の設置・設定", "ご利用開始"] }],
      notes: [],
      sourceIds: [SP],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["今の光回線の契約を確認します", "お店の広さに合わせて親機・子機の台数を決めます", "設置日を決めてお申し込みします"],
    },
  ],
  sources: [src(SP, "U-SPOT biz 公式", "https://usen-networks.ne.jp/spot/")],
};

// ---- USEN PAY（prod-3-4）----
const PAY = "usen-pay";

export const USEN_PAY_DECK: SalesDeck = {
  productIds: ["prod-3-4"],
  productName: "USEN PAY",
  slides: [
    {
      kind: "cover",
      title: "USEN PAY のご案内",
      catch: "カード・電子マネー・コード決済まで、これ一台で完結するマルチ決済端末です。",
      points: ["約70ブランドに対応", "Visa／Mastercard 決済手数料率 2.99%", "端末はレンタルで0円"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: [
        "決済方法ごとに端末を使い分けるのが面倒",
        "導入費用と手数料に抵抗がある",
        "会計のミスや、もしものトラブルが心配",
      ],
    },
    {
      kind: "solution",
      title: "USEN PAY でできること",
      items: [
        {
          head: "1台で約70ブランド",
          body: "クレジットカード（タッチ決済にも対応）、電子マネー、コード決済をまとめて受けられます。レシート機能も内蔵です。",
          sourceIds: [PAY],
        },
        {
          head: "USENレジと連携",
          body: "USENレジと会計金額が連携するので、レジで金額を入れるだけで決済まで完了。打ち間違いを防げます。",
          sourceIds: [PAY],
        },
        {
          head: "導入も保守もおまかせ",
          body: "エンジニアが訪問して設置。24時間の電話窓口（22:00〜翌9:00は受付のみ）、故障時は無償交換です。",
          sourceIds: [PAY],
        },
      ],
    },
    {
      kind: "priceList",
      title: "費用と決済手数料",
      plans: [
        {
          name: "カード決済",
          items: [
            { label: "Visa／Mastercard", text: "2.99%" },
            { label: "その他のブランド", text: "3.24%" },
          ],
        },
        {
          name: "電子マネー・コード決済",
          items: [
            { label: "電子マネー", text: "3.24%〜" },
            { label: "Alipay+・WeChat Pay", text: "3.0%" },
            { label: "その他のコード決済", text: "3.24%" },
          ],
        },
        {
          name: "端末・入金",
          items: [
            { label: "端末代（レンタル）", text: "0円" },
            { label: "振込手数料（みずほ銀行・ドコモSMTBネット銀行）", text: "無料" },
            { label: "振込手数料（その他の金融機関）", money: yen(180, "回", [PAY], { tax: "税抜" }) },
          ],
        },
      ],
      notes: [
        "決済手数料率には条件があります。手数料の課税部分には別途消費税がかかります。",
        "医療機関は決済手数料率1.9%〜です。J-Debit・Visaギフトカード・PiTaPaは使えません。",
      ],
      sourceIds: [PAY],
    },
    {
      kind: "flow",
      title: "導入までの流れ",
      routes: [{ name: "USEN PAY", steps: ["お申し込み・書類の確認", "クレジットカードの審査（通常1〜2週間）", "端末のお届け・設置", "電子マネーの審査（さらに約2か月）"] }],
      notes: ["端末は審査通過後にお届けします。電子マネー機能は約2か月後に追加されます。お店で用意するのはWi-Fiだけです。"],
      sourceIds: [PAY],
    },
    {
      kind: "faq",
      title: "よくあるご質問",
      items: [
        {
          q: "売上はいつ入金されますか？",
          a: "カード決済は1日〜15日の売上が月末、16日〜月末の売上が翌月15日に振り込まれます。電子マネー・コード決済は、1日〜末日の売上が翌月末です。",
        },
        {
          q: "翌日に入金してもらえますか？",
          a: "カード決済と交通系電子マネーは、決済の翌日に振り込まれる「翌日入金サービス」があります（飲食業（一部対象外あり）・不動産業のみ）。",
        },
      ],
      sourceIds: [PAY],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["今の決済方法と手数料を確認します", "審査に必要な書類をご案内します", "お申し込みから設置まで一緒に進めます"],
    },
  ],
  sources: [src(PAY, "USEN PAY 公式", "https://usen.com/service/payment/u-pay/")],
};

// ---- USEN MUSIC（prod-3-5 Wi-Fiプラン／prod-3-6 LTEプラン）----
const MU = "usen-music";
const MU_PRICE = "usen-music-price";
const MU_FAQ = "usen-music-faq";

export const USEN_MUSIC_DECK: SalesDeck = {
  productIds: ["prod-3-5", "prod-3-6"],
  productName: "USEN MUSIC",
  slides: [
    {
      kind: "cover",
      title: "USEN MUSIC のご案内",
      catch: "店舗BGMで選ばれ続けて60年以上。AIのサポートで、お店の音楽演出を自在に。",
      points: ["500万曲・1,000チャンネル以上", "著作権の手続きはUSENが代行", "工事不要・最短4営業日"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: [
        "個人向けの音楽アプリをお店で流していて、著作権が心配",
        "時間帯やお客さまに合わせてBGMを変えたいが、選曲の手間がかけられない",
        "開店・閉店や案内のアナウンスを流したい",
      ],
    },
    {
      kind: "solution",
      title: "USEN MUSIC でできること",
      items: [
        {
          head: "著作権の手続きはおまかせ",
          body: "商用利用の著作権処理ずみ。お店が個別に著作権料を払う必要はなく、USENが申請と支払いを代行します。",
          sourceIds: [MU_FAQ],
        },
        {
          head: "AIが自動で選曲",
          body: "時間帯・天気などに合わせてBGMを自動で切り替え。使うほどお店の好みを学習します。好きな曲でプレイリストも作れます。",
          sourceIds: [MU],
        },
        {
          head: "店内アナウンス約1,000種類",
          body: "プロのナレーターによる開店前・閉店案内などのアナウンスを、時間を決めて、またはその場で流せます。",
          sourceIds: [MU],
        },
      ],
    },
    {
      kind: "priceList",
      title: "プラン",
      plans: [
        {
          name: "LTEモデル",
          sub: "SIM内蔵。光回線やWi-Fiがなくても使えます",
          items: [
            { label: "月額利用料", text: "お見積り" },
            { label: "初期費用", text: "お見積り（SIM発行手数料を含む）" },
          ],
        },
        {
          name: "Wi-Fiモデル",
          sub: "お店にインターネット環境がある場合",
          items: [
            { label: "月額利用料", text: "お見積り" },
            { label: "初期費用", text: "お見積り" },
            { label: "通信回線・Wi-Fi", text: "別途必要" },
          ],
        },
      ],
      notes: [
        "料金はお申し込み内容によって変わるため、公式サイトでも「お問い合わせください」となっています。",
        "スピーカー・アンプは店舗の広さに合わせて別途お見積りです。BGM＋電話・FAX、BGM＋音響機器などのセットもあります。",
      ],
      sourceIds: [MU_PRICE, MU],
    },
    {
      kind: "faq",
      title: "よくあるご質問",
      items: [
        { q: "工事は必要ですか？", a: "特別な工事は不要です。コンセントがあれば、タブレットの電源を入れるだけで使えます（スピーカー・アンプの取り付けもUSENが行います）。" },
        { q: "今あるタブレットで使えますか？", a: "使えません。セットで提供する USEN MUSIC 専用タブレットで使います。" },
        { q: "故障したら？", a: "契約期間内の自然故障は、作業員が訪問して無償で交換します。電話サポートは年中無休 9:00〜22:30 です。" },
      ],
      sourceIds: [MU_FAQ],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["お店の通信環境（光回線・Wi-Fiの有無）を確認します", "お店の広さに合わせて音響機器をお見積りします", "流したいBGMの雰囲気をお聞きします"],
    },
  ],
  sources: [
    src(MU, "USEN MUSIC 公式", "https://usen.com/service/bgm/u-music/standard/"),
    src(MU_PRICE, "USEN MUSIC 料金（公式）", "https://usen.com/service/bgm/u-music/price/"),
    src(MU_FAQ, "USEN MUSIC よくある質問（公式）", "https://usen.com/service/bgm/u-music/faq/std.html"),
  ],
};
