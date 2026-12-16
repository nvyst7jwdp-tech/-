// セゾン・アメックスの3枚（prod-6-1 プラチナ／prod-6-2 プラチナ・ビジネス／prod-6-3 コバルト・ビジネス）で共通に使う部品。
// 数字はすべてクレディセゾンの公式ページ（各カードのページ・ビジネスカードのページ・申込の流れ）で 2026-12-14 に確かめたもの。
// 金融商品なので、審査の結果やお得になる金額を言い切らない。
import type { DeckBlock, DeckSource } from "./trainingDeckTypes";

export const SZ_D = "2026-12-14";

export const SZ_SOURCES: DeckSource[] = [
  { id: "sz-plat", label: "セゾンプラチナ・アメリカン・エキスプレス・カード（公式）", url: "https://www.saisoncard.co.jp/amex/platinum/", checkedDate: SZ_D },
  { id: "sz-pb", label: "セゾンプラチナ・ビジネス・アメリカン・エキスプレス・カード（公式）", url: "https://www.saisoncard.co.jp/amex/platinumbusiness/", checkedDate: SZ_D },
  { id: "sz-cob", label: "セゾンコバルト・ビジネス・アメリカン・エキスプレス・カード（公式）", url: "https://www.saisoncard.co.jp/amex/cobalt/", checkedDate: SZ_D },
  { id: "sz-biz", label: "セゾン・アメックスのビジネスカード 8つのメリット（公式）", url: "https://www.saisoncard.co.jp/amex/card/businesscard/", checkedDate: SZ_D },
  { id: "sz-cmp", label: "プラチナ・ビジネスとプラチナ（一般向け）の違い（公式）", url: "https://www.saisoncard.co.jp/amex/content-about/platinum-comparison/", checkedDate: SZ_D },
  { id: "sz-flow", label: "セゾン・アメックス お申し込みの流れ（公式）", url: "https://www.saisoncard.co.jp/amex/about/flow/", checkedDate: SZ_D },
  { id: "sz-cob-life", label: "コバルト・ビジネスの利用シーン「フリーランスはじめました」（公式）", url: "https://www.saisoncard.co.jp/amex/lifestyle/cobalt/", checkedDate: SZ_D },
  { id: "sz-points", label: "永久不滅ポイントの貯め方・使い方（公式）", url: "https://www.saisoncard.co.jp/amex/cobalt/about/points/", checkedDate: SZ_D },
  { id: "sz-etc", label: "セゾン・アメックスでETCカードを申し込む方法（公式）", url: "https://www.saisoncard.co.jp/amex/content-about/etc/", checkedDate: "2026-12-15" },
  { id: "sz-kouza", label: "お支払い口座の登録・変更（公式のご利用ガイド）", url: "https://www.saisoncard.co.jp/guide/kouza_henkou.html?page=goriyougaide", checkedDate: "2026-12-15" },
  { id: "sz-cob-pro", label: "セゾンコバルト・ビジネス・アメックス（公式の申込ページ・4倍の加盟店）", url: "https://www.saisoncard.co.jp/amextop/cobalt-pro/", checkedDate: "2026-12-15" },
  { id: "sz-pt-hoken", label: "セゾンプラチナ・アメックス 旅行傷害保険などのご案内（補償規定・2021年7月現在）", url: "https://www.saisoncard.co.jp/pdf/futai_hoken/amex_pt-after.pdf", checkedDate: "2026-12-15" },
  { id: "sz-cyber", label: "セゾンプラチナ・ビジネス・アメックス サイバー保険のご案内（補償規定・2025年6月現在）", url: "https://www.saisoncard.co.jp/pdf/futai_hoken/amex_cyber.pdf", checkedDate: "2026-12-15" },
  { id: "sz-sbs-pro", label: "セゾンプラチナ・ビジネス・アメックス（公式の申込ページ・入会特典）", url: "https://www.saisoncard.co.jp/amextop/sbs-pro/", checkedDate: "2026-12-15" },
  { id: "sz-pbpro", label: "セゾンプラチナ・ビジネス プロ・アメックス（公式）", url: "https://www.saisoncard.co.jp/business/creditcard/platinum/", checkedDate: "2026-12-15" },
];

/** 3枚を並べた表（highlightCol：1＝プラチナ、2＝プラチナ・ビジネス、3＝コバルト・ビジネス） */
export function szLineupTable(highlightCol: 1 | 2 | 3): DeckBlock {
  return {
    type: "table",
    title: "セゾン・アメックス 3枚の違い",
    lead: "同じクレディセゾンのカード。だれ向けか・年会費・特典の厚さで選ぶ",
    columns: ["項目", "プラチナ（一般向け）", "プラチナ・ビジネス", "コバルト・ビジネス"],
    rows: [
      { head: "だれ向け", cells: ["一般向け（個人の暮らし・旅行）", "個人事業主・経営者（会社員も申込可）", "個人事業主・フリーランス・経営者"] },
      { head: "本会員の年会費", cells: ["33,000円（税込）", "33,000円（税込）※初年度無料の受付は2026年12月7日で終了", { text: "無料", tone: "good" }] },
      { head: "家族カード・追加カード", cells: ["家族カード 3,300円（税込）・最大4枚", "追加カード 3,300円（税込）・最大9枚", { text: "追加カード 無料・最大9枚", tone: "good" }] },
      { head: "ETCカード", cells: ["最大5枚・年会費無料", "最大5枚・年会費無料", "最大5枚・年会費無料"] },
      { head: "永久不滅ポイント", cells: ["1,000円（税込）で1ポイント・国内も海外も2倍", "1,000円（税込）で1ポイント・海外2倍", "1,000円（税込）で1ポイント・海外2倍・特定の加盟店で4倍"] },
      { head: "JALマイル（SAISON MILE CLUB）", cells: ["登録できる（還元率1.125%・サービス年会費5,500円税込）", "登録できる（還元率最大1.125%・サービス年会費5,500円税込）", { text: "登録できない", tone: "muted" }] },
      { head: "空港ラウンジ", cells: ["国内空港ラウンジ無料・プライオリティ・パス無料", "国内空港ラウンジ無料・プライオリティ・パス無料", { text: "なし", tone: "muted" }] },
      { head: "旅行の保険", cells: ["海外 最高1億円・国内 最高5,000万円", "海外 最高1億円・国内 最高5,000万円", { text: "なし", tone: "muted" }] },
      { head: "ショッピング安心保険", cells: ["年間最高300万円", "年間最高300万円", { text: "なし", tone: "muted" }] },
      { head: "コンシェルジュ", cells: ["プラチナ会員専用", "プラチナ会員専用", { text: "なし", tone: "muted" }] },
      { head: "引き落とし口座", cells: ["カード名義と同じ名義の口座だけ（一般向けカード）", "個人名義か法人名義（代表者名併記）", "個人名義か法人名義（代表者名併記）"] },
      { head: "決算書・登記簿", cells: [{ text: "—（一般向け）", tone: "muted" }, { text: "提出不要", tone: "good" }, { text: "提出不要", tone: "good" }] },
      { head: "カードの発行", cells: ["最短3営業日", "最短3営業日", "最短3営業日"] },
    ],
    highlightCol,
    checked: [{ label: "クレディセゾン", date: SZ_D }],
    sourceIds: ["sz-plat", "sz-pb", "sz-cob", "sz-cmp", "sz-etc", "sz-kouza"],
    latestNotice: true,
    notes: [
      "ETCカードは、セゾン・アメックスを持っていれば1枚につき最大5枚まで年会費無料（公式のETCカードのページ）。使わないと手数料がかかるのはパール・ローズゴールド・コバルト（ビジネスでない方）で、この3枚は当てはまらない",
      "引き落とし口座はカード名義と同じ名義の口座に限る（公式のご利用ガイド）。法人口座（代表者名併記）が選べるのはビジネスの2枚",
      "どのカードも審査があり、申込の結果はクレディセゾンが決める",
    ],
  };
}

/** 申込から届くまで（公式の「お申し込みの流れ」） */
export const SZ_APPLY_STEPS: DeckBlock = {
  type: "steps",
  title: "申込からカードが届くまで",
  steps: [
    {
      title: "申込フォームに入力",
      body: "ネットで24時間申し込める。ふつうは30分以内に受付完了メール（受付番号）が届く。対象の銀行のネットの口座があれば、引き落とし口座もその場で設定できる",
      who: "お客さん",
      days: "当日",
    },
    {
      title: "確認の電話・SMS",
      body: "申込の中身を確かめるため、自宅・携帯・勤め先に電話やSMSが来ることがある（省くこともある）",
      who: "クレディセゾン",
      days: "申込のあと（省くこともある）",
    },
    {
      title: "審査結果のメール",
      body: "申込フォームに入れたメールアドレスに審査の結果が届く。受付状況や申込の中身によっては数日かかることがある",
      who: "クレディセゾン",
      days: "数日かかることあり",
    },
    {
      title: "カードを受け取る",
      body: "結果メールの翌日から数えて最短3営業日で発送。申込のときに本人確認が済んでいれば簡易書留、済んでいなければ本人限定受取郵便（写真付きの公的な証明書1点が要る）",
      who: "お客さん",
      days: "最短3営業日で発送",
    },
  ],
  note: "ETCカードを一緒に申し込むと、発行に1〜2日ほど多くかかることがある。届くまでの日数は郵便の事情でも変わる",
  sourceIds: ["sz-flow"],
};

/** 申込で気をつけること（公式の注意事項） */
export const SZ_APPLY_POINTS: DeckBlock = {
  type: "points",
  title: "申込で気をつけること（公式の注意事項より）",
  items: [
    "審査によって、申込の希望に添えない場合がある（＝通らないこともある）",
    "短い期間にいくつも申し込むと、クレディセゾンの基準で見送りになる場合がある",
    "勤め先に確認の電話が入ることがある。お客さんに先に伝えておく",
    "写真付きの公的な証明書がないと、本人限定受取郵便でカードを受け取れない",
    "迷惑メールの設定をしている人は「@mail.saisoncard.co.jp」からのメールを受け取れるようにしてもらう",
  ],
  sourceIds: ["sz-flow"],
};

/** 支払いのしくみ（ビジネスカードのページの請求サイクル） */
export const SZ_PAY_CYCLE: DeckBlock = {
  type: "table",
  title: "締め日と支払い日",
  lead: "セゾン・アメックスは毎月10日締め・翌月4日払い",
  columns: ["項目", "内容"],
  rows: [
    { head: "締め日", cells: ["毎月10日"] },
    { head: "支払い日", cells: ["翌月4日（口座から引き落とし）"] },
    { head: "使ってから払うまで", cells: ["最大56日（例：7月11日に使う → 8月10日締め → 9月4日払い）"] },
    { head: "払い方", cells: ["1回・2回・ボーナス（一括・2回）・リボ・分割。何も言わなければ1回払い"] },
    { head: "あとから変える", cells: ["1回・2回・ボーナス一括の分はあとからリボに、1回・ボーナス一括の分はあとから分割に変えられる"] },
  ],
  checked: [{ label: "クレディセゾン", date: SZ_D }],
  sourceIds: ["sz-biz", "sz-cmp", "sz-plat"],
  latestNotice: true,
  notes: ["1回払い以外は、お店や時期によって使えないことがある", "リボ・分割には手数料がかかる。すすめるときは手数料のことも必ず伝える"],
};

/** 3枚に共通する「言ってはいけない」 */
export const SZ_COMMON_DONTS: Extract<DeckBlock, { type: "donts" }>["items"] = [
  {
    text: "「必ず審査に通ります」「紹介なので通ります」",
    why: "審査の結果はクレディセゾンが決める。公式にも「お申し込みの意に添えない場合がある」と書かれている。言い切るとお客さんを誤解させる",
    instead: "「審査はカード会社が行います。結果はメールで届きます」",
  },
  {
    text: "「限度額は◯◯万円出ます」",
    why: "利用できる金額は審査で決まり、公式に決まった数字はない",
    instead: "「限度額は審査で決まります。増枠の申込もできます」",
  },
  {
    text: "「一番お得なカードです」「No.1」",
    why: "根拠がなく、使い方でおトクさは変わる",
    instead: "「◯◯をよく使うなら、このカードの特典が合います」と使い方で話す",
  },
  {
    text: "「年会費はすぐ元が取れます」",
    why: "特典を使うかどうかはお客さん次第。金額の言い切りはできない",
    instead: "「よく使う特典があるか、一緒に確かめましょう」",
  },
  {
    text: "お客さんの年収・借入・ほかのカードの返済状況を根掘り葉掘り聞く",
    why: "審査はカード会社の仕事。営業が立ち入る話ではない",
    instead: "申込フォームにはお客さん自身で入れてもらう",
  },
  {
    text: "お客さんの代わりに申込フォームを入力する・暗証番号を聞く",
    why: "本人が申し込むもの。個人の情報を預からない",
    instead: "画面を一緒に見ながら、入力はお客さんにしてもらう",
  },
  {
    text: "「リボにすると楽ですよ」とだけ言う",
    why: "リボには手数料がかかる。手数料を言わずにすすめない",
    instead: "「何も言わなければ1回払いです。リボ・分割は手数料がかかります」",
  },
];

/** 3枚に共通する商談前の確認 */
export const SZ_COMMON_PREP: Extract<DeckBlock, { type: "checklist" }>["groups"] = [
  {
    title: "申込の前にお客さんに伝えること",
    items: [
      "審査があり、結果はカード会社が決める",
      "勤め先などに確認の電話・SMSが来ることがある",
      "写真付きの公的な証明書（運転免許証など）を用意しておく",
      "短い期間にいくつもカードを申し込んでいないか（見送りの理由になることがある）",
      "受付完了メール・審査結果メールが届くようにメールの設定を確かめる",
    ],
  },
  {
    title: "行く前に公式で最新を確認",
    items: ["年会費・家族カード／追加カードの年会費", "入会特典（キャンペーン）の中身と期間", "SAISON MILE CLUB のサービス年会費と還元率", "保険・ラウンジなどの特典の中身"],
  },
];
