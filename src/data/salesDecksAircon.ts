// 商談モード：業務用エアコン（店舗・オフィス用）。出典は各メーカーの公式サイト（2026-12-07 確認）。
// 価格は機種・台数・工事内容で変わるため、金額は載せない（公式にも定価の一覧はない）。
import { src } from "./salesDeckKit";
import type { SalesDeck, SalesSlide } from "./salesDeckKit";

const PROBLEMS: SalesSlide = {
  kind: "problems",
  title: "こんなお悩みはありませんか？",
  items: [
    "古い業務用エアコンを使い続けていて、電気代や故障が心配",
    "夏や冬に、店内の効きが悪い",
    "お店の天井や広さに合う機種がわからない",
  ],
};

const NEXT: SalesSlide = {
  kind: "next",
  title: "次のステップ",
  steps: ["今のエアコンの台数・年数・お部屋の広さをお聞きします", "お店に合う機種をメーカーのラインアップから選びます", "機種と工事内容でお見積りをお出しします"],
};

function airconDeck(opts: {
  productId: string;
  productName: string;
  title: string;
  catch: string;
  points: string[];
  solution: { head: string; body: string }[];
  lineup: { name: string; sub?: string; items: { label: string; text: string }[] }[];
  notes: string[];
  sourceId: string;
  sourceLabel: string;
  url: string;
}): SalesDeck {
  return {
    productIds: [opts.productId],
    productName: opts.productName,
    slides: [
      { kind: "cover", title: opts.title, catch: opts.catch, points: opts.points },
      PROBLEMS,
      {
        kind: "solution",
        title: `${opts.productName} でできること`,
        items: opts.solution.map((s) => ({ ...s, sourceIds: [opts.sourceId] })),
      },
      { kind: "priceList", title: "ラインアップ（価格はお見積り）", plans: opts.lineup, notes: opts.notes, sourceIds: [opts.sourceId] },
      NEXT,
    ],
    sources: [src(opts.sourceId, opts.sourceLabel, opts.url)],
  };
}

// ---- 日立（prod-5-1）----
export const AIRCON_HITACHI_DECK = airconDeck({
  productId: "prod-5-1",
  productName: "日立の店舗・オフィス用エアコン",
  title: "日立 店舗・オフィス用エアコン のご案内",
  catch: "熱交換器を自動でお掃除する「凍結洗浄」。豊富な室内ユニットからお店に合う形を選べます。",
  points: ["凍結洗浄（熱交換器自動お掃除）", "寒冷地向け「寒さ知らず」", "リース＆ローン購入"],
  solution: [
    { head: "凍結洗浄で清潔に", body: "熱交換器を自動でお掃除する「凍結洗浄」を搭載しています。" },
    { head: "お店に合う形を選べる", body: "てんかせ・ビルトイン・てんうめ・てんつりなど、豊富な室内ユニットをそろえています。寒冷地には「寒さ知らず」。" },
    { head: "まとめて管理・導入しやすく", body: "空調を一括管理できる空調管理システムがあります。購入はリース・ローンにも対応しています。" },
  ],
  lineup: [
    {
      name: "室内ユニット",
      items: [
        { label: "天井カセット（てんかせ）", text: "あり" },
        { label: "ビルトイン・天井埋込（てんうめ）", text: "あり" },
        { label: "天井吊（てんつり）", text: "あり" },
      ],
    },
    { name: "室外ユニット", items: [{ label: "寒冷地向け", text: "寒さ知らず（R32）" }] },
  ],
  notes: ["価格は機種・台数・工事内容によって変わります。リニューアル（更新）にも対応しています。"],
  sourceId: "hitachi-office",
  sourceLabel: "日立 店舗・オフィス用エアコン（公式）",
  url: "https://www.hitachi-gls.co.jp/products/office/index.html",
});

// ---- 三菱電機（prod-5-2）----
export const AIRCON_MITSUBISHI_DECK = airconDeck({
  productId: "prod-5-2",
  productName: "三菱電機 Mr.SLIM",
  title: "三菱電機 Mr.SLIM（スリムエアコン）のご案内",
  catch: "店舗・事務所用パッケージエアコン。天井・壁・床・厨房まで、お店に合う室内ユニットを選べます。",
  points: ["省エネのフラッグシップ スリムZR", "厨房用天吊形（ステンレス）", "更新専用のリプレースFitマルチ"],
  solution: [
    { head: "猛暑も寒い冬もしっかり", body: "フラッグシップのスリムZRは、猛暑の夏も冷え込む冬も快適に、さらに省エネ性も追求したモデルです。" },
    { head: "厨房にも", body: "厨房用天吊形は、油汚れに強くお手入れしやすいステンレスボディ。飲食店の厨房におすすめです。" },
    { head: "1台で複数のお部屋", body: "Fitマルチは1台の室外ユニットで複数の室内ユニットを個別運転。更新専用の「リプレースFitマルチ」もあります。" },
  ],
  lineup: [
    {
      name: "室内ユニット",
      items: [
        { label: "天井カセット（4方向・2方向・1方向）", text: "あり" },
        { label: "天井ビルトイン・天井埋込・天吊", text: "あり" },
        { label: "壁掛・床置・厨房用天吊", text: "あり" },
      ],
    },
    {
      name: "室外ユニット",
      items: [
        { label: "ハイスペック", text: "スリムZR" },
        { label: "スタンダード", text: "スリムER" },
        { label: "寒冷地用", text: "ズバ暖スリム" },
      ],
    },
  ],
  notes: ["価格は機種・台数・工事内容によって変わります。遠隔監視（MELく～るLINK）などの保守サポートもあります。"],
  sourceId: "mitsubishi-slim",
  sourceLabel: "三菱電機 Mr.SLIM（公式）",
  url: "https://www.mitsubishielectric.co.jp/ldm/slim/",
});

// ---- ダイキン（prod-5-3）----
export const AIRCON_DAIKIN_DECK = airconDeck({
  productId: "prod-5-3",
  productName: "ダイキン スカイエア",
  title: "ダイキン 店舗・オフィスエアコン（スカイエア）のご案内",
  catch: "日本の猛暑と湿度に。省エネのフラッグシップから寒冷地向けまでそろった業務用エアコンです。",
  points: ["省エネフラッグシップ FIVE STAR ZEAS", "寒冷地向け スゴ暖", "修理受付 24時間365日"],
  solution: [
    { head: "省エネのフラッグシップ", body: "FIVE STAR ZEAS は最新技術を搭載した省エネフラッグシップモデルです。" },
    { head: "広さ・地域に合わせて", body: "大容量クラスもあるスタンダードモデル Eco-ZEAS、寒冷地でもすばやく暖房するスゴ暖シリーズがあります。" },
    { head: "買ったあとも安心", body: "修理のご相談・お問い合わせは24時間365日受け付けています。" },
  ],
  lineup: [
    {
      name: "スカイエア",
      items: [
        { label: "省エネフラッグシップ", text: "FIVE STAR ZEAS" },
        { label: "スタンダード（大容量クラスあり）", text: "Eco-ZEAS" },
        { label: "寒冷地向け", text: "スゴ暖 ZEAS" },
      ],
    },
  ],
  notes: ["価格は機種・台数・工事内容によって変わります。"],
  sourceId: "daikin-skyair",
  sourceLabel: "ダイキン スカイエア（公式）",
  url: "https://www.ac.daikin.co.jp/shopoffice",
});

// ---- 東芝（日本キヤリア）（prod-5-4）----
export const AIRCON_TOSHIBA_DECK = airconDeck({
  productId: "prod-5-4",
  productName: "東芝（日本キヤリア）の店舗・オフィス用エアコン",
  title: "東芝 店舗・オフィス用エアコン のご案内",
  catch: "業界トップクラスの幅広い能力可変範囲と、きめこまかい制御で、お店のランニングコストをおさえます。",
  points: ["幅広い能力可変範囲", "「プラズマ空清」標準搭載（天井カセット4方向・天井吊）", "超省エネ機種 ウルトラパワーエコ"],
  solution: [
    { head: "ランニングコストをおさえる", body: "業界トップクラスの幅広い能力可変範囲と、きめこまかい制御技術でローコストオペレーションを実現します。" },
    { head: "空気もきれいに", body: "天井カセット形4方向吹出しタイプ・天井吊形は「プラズマ空清」を標準搭載しています。" },
    { head: "用途に合わせて選べる", body: "超省エネ機種ウルトラパワーエコ、省エネ機種スーパーパワーエコ、寒冷地用スーパーパワーエコ暖太郎などがあります。" },
  ],
  lineup: [
    {
      name: "主なシリーズ",
      items: [
        { label: "超省エネ機種", text: "ウルトラパワーエコ" },
        { label: "省エネ機種", text: "スーパーパワーエコ" },
        { label: "寒冷地用", text: "スーパーパワーエコ暖太郎" },
      ],
    },
  ],
  notes: ["価格は機種・台数・工事内容によって変わります。"],
  sourceId: "toshiba-carrier-office",
  sourceLabel: "日本キヤリア 店舗・オフィス用エアコン（公式）",
  url: "https://www.toshiba-carrier.co.jp/products/office/index_j.htm",
});
