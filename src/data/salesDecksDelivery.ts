// 商談モード：フードデリバリー・集客の商材。出典はすべて公式サイト（2026-12-07 確認）。
import { src, yen } from "./salesDeckKit";
import type { SalesDeck } from "./salesDeckKit";

// ---- 出前館（prod-1-1）----
const D_TOP = "demae-top";
const D_COST = "demae-cost";
const D_PLAN = "demae-plan";
const D_START = "demae-start";

export const DEMAE_CAN_DECK: SalesDeck = {
  productIds: ["prod-1-1"],
  productName: "出前館",
  slides: [
    {
      kind: "cover",
      title: "出前館 出店のご案内",
      catch: "11万店舗以上が利用する、日本最大級の出前注文サイトです。初期費用・月額固定費0円ではじめられます。",
      points: ["初期費用・月額固定費 0円", "配達は「おまかせ」か「自社配達」を選べる", "違約金なし"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: [
        "店内のお客さま以外にも、売上の柱をつくりたい",
        "デリバリーを始めたいが、配達スタッフやバイクがない",
        "はじめる費用や、やめるときの費用が心配",
      ],
    },
    {
      kind: "solution",
      title: "出前館でできること",
      items: [
        {
          head: "配達をまるごとおまかせ",
          body: "配達代行（シェアリングデリバリー）なら、研修を受けたデリバリースタッフがお届けします。配達の機材や人がいなくても始められます。",
          sourceIds: [D_PLAN],
        },
        {
          head: "自社配達もそのまま活かせる",
          body: "今ある配達の体制がある店舗は、自社配達のプランで出前館の注文を受けられます。",
          sourceIds: [D_PLAN],
        },
        {
          head: "出店準備から運営までサポート",
          body: "メニュー選定・価格設定・販促グッズの提供などを無料でサポート。オープン後2週間ほどでサポートチームからお電話します。",
          sourceIds: [D_TOP, D_START],
        },
      ],
    },
    {
      kind: "priceList",
      title: "出店費用",
      plans: [
        {
          name: "配達代行（出前館が配達）",
          items: [
            { label: "初期費用・月額固定費", text: "0円" },
            { label: "サービス手数料", text: "商品代金（税抜）の10%" },
            { label: "配達代行手数料", text: "商品代金（税抜）の25%" },
            { label: "決済手数料（キャッシュレスのみ）", text: "注文金額（税込）の〜3%" },
          ],
        },
        {
          name: "自社配達（お店が配達）",
          items: [
            { label: "初期費用・月額固定費", text: "0円" },
            { label: "サービス手数料", text: "商品代金（税抜）の10%" },
            { label: "決済手数料（キャッシュレスのみ）", text: "注文金額（税込）の〜3%" },
          ],
        },
      ],
      notes: [
        "タブレットがない場合は、LTEモデルのレンタルが月額2,000円（税抜）です。スマートフォンでは受注できません。",
        "基本料金は一部有料になる場合があります。毎月の利用料と売上を相殺して精算します（振込手数料はお店の負担）。",
        "契約は1年ごとの自動更新で、違約金はかかりません。",
      ],
      sourceIds: [D_COST],
    },
    {
      kind: "flow",
      title: "出店までの流れ",
      routes: [
        {
          name: "かんたん3ステップ",
          steps: ["お申し込み・掲載情報の入力（電子契約）", "タブレットに出前館アプリを準備", "完成した店舗ページを確認", "掲載スタート"],
        },
      ],
      notes: [
        "ご用意いただくもの：店舗の基本情報、店舗ロゴ、メニュー表・メニュー画像、営業許可証（自社配達は配達エリア、お酒を売る場合は酒類販売業免許も）。",
        "タブレットは iPad・Android どちらも使えます。",
      ],
      sourceIds: [D_START],
    },
    {
      kind: "faq",
      title: "よくあるご質問",
      items: [
        {
          q: "途中でやめると違約金はかかりますか？",
          a: "契約は1年ごとの自動更新で、更新費や更新手続きはありません。違約金もかかりません。",
        },
        {
          q: "タブレットがありません。",
          a: "月額2,000円（税抜）のLTEモデルをレンタルできます。スマートフォンでの利用はできません。",
        },
        {
          q: "レジや他のデリバリーで使っているタブレットを使えますか？",
          a: "使えますが、出前館アプリを開いている間しか注文の通知音が鳴らないため、他のアプリとの併用はおすすめしていません。",
        },
      ],
      sourceIds: [D_COST],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["配達代行か自社配達かを決めます", "メニュー表・ロゴ・営業許可証をご用意ください", "お申し込みから掲載まで一緒に進めます"],
    },
  ],
  sources: [
    src(D_TOP, "出前館 出店のご案内（公式）", "https://service.demae-can.co.jp/restaurant/"),
    src(D_COST, "出店費用（公式）", "https://service.demae-can.co.jp/restaurant/cost/"),
    src(D_PLAN, "選べる配達プラン（公式）", "https://service.demae-can.co.jp/restaurant/advantage/plan/"),
    src(D_START, "出店の流れ（公式）", "https://service.demae-can.co.jp/restaurant/start-guide/"),
  ],
};

// ---- ぐるポ（prod-2-1）----
// 出典：ぐるポ 紹介ページ（運営：株式会社OGA）。画面・店舗名・数値はサンプルと書かれているので資料には使わない。
const G_TOP = "gurupo-top";

export const GURUPO_DECK: SalesDeck = {
  productIds: ["prod-2-1"],
  productName: "ぐるポ",
  slides: [
    {
      kind: "cover",
      title: "ぐるポ 加盟店のご案内",
      catch: "来店確認つきのグルメSNS。来てくれたお客さんが、次のお客さんを連れてきます。",
      points: ["ポイントを配って集客", "特典はお店が自由に決める", "来店した人だけの口コミ"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: [
        "一度来てくれたお客さまに、もう一度来てもらうきっかけがない",
        "値引きクーポンは、お店の負担が大きい",
        "来店していない人のいたずらの低評価に困っている",
      ],
    },
    {
      kind: "solution",
      title: "ぐるポでできること",
      items: [
        {
          head: "ポイントを配って集客",
          body: "毎月配るポイントを決めるだけ。お客さまはお店で来店を記録するとポイントがたまります。現金の負担はありません。",
          sourceIds: [G_TOP],
        },
        {
          head: "特典はお店が自由に",
          body: "大盛り・裏メニュー・優先予約など、負担の小さい特典をポイントと交換できます。交換した特典はチケットになり、お店で見せるだけです。",
          sourceIds: [G_TOP],
        },
        {
          head: "ウソのない口コミ",
          body: "載るのは、GPSかレシートで来店を確認できた記録だけ。いたずらの低評価に悩まされません。",
          sourceIds: [G_TOP],
        },
      ],
    },
    {
      kind: "priceList",
      title: "料金",
      plans: [
        {
          name: "お店のアカウント",
          items: [{ label: "月額", money: yen(3300, "月", [G_TOP]) }],
        },
        {
          name: "お客さま（利用者）",
          items: [{ label: "アプリの利用", text: "ずっと無料" }],
        },
      ],
      notes: ["お客さまはスマホだけで使えます（ダウンロード不要）。"],
      sourceIds: [G_TOP],
    },
    {
      kind: "flow",
      title: "お客さまの使い方（かんたん3ステップ）",
      routes: [{ name: "お客さま", steps: ["お店で食べる", "一皿を記録する（来店確認）", "ポイントをためて特典と交換"] }],
      notes: ["お客さまは、クイズやクエスト（加盟店めぐりなど）でもポイントがたまります。"],
      sourceIds: [G_TOP],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["毎月配るポイントの量を決めます", "お店の特典（大盛り・裏メニューなど）を決めます", "お店のアカウントを開設します"],
    },
  ],
  sources: [src(G_TOP, "ぐるポ 紹介ページ（公式）", "https://openguild.jp/gurupo/user/index.html")],
};
