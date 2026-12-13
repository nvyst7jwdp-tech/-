/**
 * 研修タブ「ワード」：営業でよく出てくる専門用語の辞典。
 * 金額は公式で確かめたものしか書かない決まりなので、料金や率の数字は入れない。
 */

import { WORDS_MORE1 } from "./trainingWordsMore1.ts";
import { WORDS_MORE2 } from "./trainingWordsMore2.ts";
import { WORDS_PROD_A, WORD_LINKS_A } from "./trainingWordsProdA.ts";
import { WORDS_PROD_B, WORD_LINKS_B } from "./trainingWordsProdB.ts";
import { WORDS_PROD_C, WORD_LINKS_C } from "./trainingWordsProdC.ts";
import { WORDS_PROD_D, WORD_LINKS_D } from "./trainingWordsProdD.ts";
import { WORDS_PROD_E, WORD_LINKS_E } from "./trainingWordsProdE.ts";
import { WORDS_PROD_F, WORD_LINKS_F } from "./trainingWordsProdF.ts";
import { WORDS_PROD_G, WORD_LINKS_G } from "./trainingWordsProdG.ts";

export type WordCategory =
  | "回線・ネット"
  | "電気・ガス"
  | "お金・決済"
  | "集客・ネット"
  | "飲食店の数字"
  | "営業"
  | "契約・お店"
  | "設備・機器"
  | "保険・不動産";

export const WORD_CATEGORIES: WordCategory[] = [
  "営業",
  "回線・ネット",
  "電気・ガス",
  "お金・決済",
  "集客・ネット",
  "飲食店の数字",
  "契約・お店",
  "設備・機器",
  "保険・不動産",
];

export interface Word {
  id: string;
  category: WordCategory;
  term: string;
  /** よみ（ひらがな・かたかな） */
  reading: string;
  /** ひとことで */
  short: string;
  /** もう少しくわしく */
  detail: string;
  /** 使い方の例（会話の中で） */
  example?: string;
  /** 関係するワード（id） */
  related?: string[];
  /** このワードが出てくる勉強の商材（productId。例：prod-4-5） */
  products?: string[];
}

const BASE_WORDS: Word[] = [
  // ───────── 営業 ─────────
  {
    id: "appo",
    category: "営業",
    term: "アポ",
    reading: "あぽ",
    short: "会う約束（アポイントメント）のこと。",
    detail: "お店の人と、日にち・時間を決めて話を聞いてもらう約束。このアプリでは、取材や商談の日時が決まった状態を「アポ獲得」と呼ぶ。",
    example: "「来週の火曜 14時でアポとれました」",
    related: ["tele-appo", "hearing"],
  },
  {
    id: "tele-appo",
    category: "営業",
    term: "テレアポ",
    reading: "てれあぽ",
    short: "電話でアポをとること。",
    detail: "電話でお店に連絡して、会う約束をとりつける営業のやり方。最初のひとことと、相手の忙しい時間をさけるのが大事。",
    example: "「ランチが終わった 15時ごろにテレアポするのがおすすめ」",
    related: ["appo", "kirikaeshi"],
  },
  {
    id: "hearing",
    category: "営業",
    term: "ヒアリング",
    reading: "ひありんぐ",
    short: "お店の今の様子や困りごとを聞き出すこと。",
    detail: "いきなり商品を説明する前に、今どこと契約しているか・何に困っているかを聞く。ここで聞けた内容が、提案の材料になる。",
    example: "「まずヒアリングで、今の回線と請求額を確かめよう」",
    related: ["needs", "closing"],
  },
  {
    id: "needs",
    category: "営業",
    term: "ニーズ",
    reading: "にーず",
    short: "お店が本当に求めていること。",
    detail: "「安くしたい」「手間を減らしたい」「お客さんを増やしたい」など、相手が求めていること。本人がまだ気づいていないものを「潜在ニーズ」と言う。",
    related: ["hearing"],
  },
  {
    id: "closing",
    category: "営業",
    term: "クロージング",
    reading: "くろーじんぐ",
    short: "話をまとめて、契約や次の約束を決めてもらうこと。",
    detail: "説明が終わったあと、「では、この内容で進めてよいですか」と決めてもらう場面。迷っている理由を聞いて、ひとつずつ解くのがコツ。",
    related: ["kirikaeshi", "kessaisha"],
  },
  {
    id: "kirikaeshi",
    category: "営業",
    term: "切り返し（反論処理）",
    reading: "きりかえし",
    short: "「いらない」「高い」などの断り文句への返し方。",
    detail: "断り文句の多くは、本当の理由が別にある。まず「そうですよね」と受け止めてから、理由を聞き、相手に合った情報を返す。",
    example: "「『今は忙しい』と言われたら、『2分だけ、来週いつならご都合よいですか』と返す」",
    related: ["closing", "tele-appo"],
  },
  {
    id: "kessaisha",
    category: "営業",
    term: "決裁者",
    reading: "けっさいしゃ",
    short: "契約するかどうかを決められる人。",
    detail: "店長ではなくオーナーや本部が決める、ということがよくある。話す相手が決裁者かを早めに確かめると、むだな往復が減る。",
    example: "「この件はオーナーさんが決められますか？」",
    related: ["closing"],
  },
  {
    id: "mikomi",
    category: "営業",
    term: "見込み客（リード）",
    reading: "みこみきゃく",
    short: "これから契約してくれそうなお客さん。",
    detail: "興味を示してくれた・話を聞いてくれたお店。見込みの高い順に、次の連絡を決めていく。",
    related: ["appo", "budomari"],
  },
  {
    id: "toss-up",
    category: "営業",
    term: "トスアップ",
    reading: "とすあっぷ",
    short: "見込み客を、別の担当や会社に引きつぐこと。",
    detail: "こちらはお店の興味を確かめて紹介し、くわしい説明や契約は相手の会社が行う形。紹介のしかたと、そのあとの流れをお店に伝えておくと安心してもらえる。",
    related: ["toritsugi", "dairiten"],
  },
  {
    id: "toritsugi",
    category: "営業",
    term: "取次",
    reading: "とりつぎ",
    short: "お店とサービスの会社の間に入って、申しこみをつなぐこと。",
    detail: "契約の相手はサービスの会社で、こちらは申しこみの窓口になる形。誰と契約するのかを、お店にはっきり伝える。",
    related: ["dairiten", "toss-up"],
  },
  {
    id: "dairiten",
    category: "営業",
    term: "代理店",
    reading: "だいりてん",
    short: "サービスの会社にかわって、商品を売る会社。",
    detail: "携帯・回線・電気などは、メーカーや通信会社が代理店を通して売ることが多い。お店からは「どこの会社の人？」と聞かれやすいので、名乗り方を決めておく。",
    related: ["toritsugi"],
  },
  {
    id: "shouzai",
    category: "営業",
    term: "商材",
    reading: "しょうざい",
    short: "営業で売る商品やサービスのこと。",
    detail: "回線・電気・決済・デリバリーなど、提案する商品をまとめて商材と呼ぶ。研修タブの「勉強」で1つずつ学べる。",
  },
  {
    id: "budomari",
    category: "営業",
    term: "歩留まり",
    reading: "ぶどまり",
    short: "次の段階に進めた割合。",
    detail: "電話した数のうちアポがとれた割合、アポのうち契約になった割合など。どこで止まっているかが分かると、直すところが見える。",
    related: ["kpi", "cvr"],
  },
  {
    id: "kpi",
    category: "営業",
    term: "KPI",
    reading: "けーぴーあい",
    short: "目標に向けて毎日・毎週見る数字。",
    detail: "「契約○件」という目標のために、「訪問数」「アポ数」など途中の数字を決めて追いかける。",
    related: ["budomari"],
  },
  {
    id: "incentive",
    category: "営業",
    term: "インセンティブ",
    reading: "いんせんてぃぶ",
    short: "成果に応じて払われるお金・報酬。",
    detail: "契約の件数や内容に応じて決まる報酬。条件は会社や商材ごとに違うので、必ず社内の決まりで確かめる。",
  },

  // ───────── 回線・ネット ─────────
  {
    id: "hikari-collabo",
    category: "回線・ネット",
    term: "光コラボ",
    reading: "ひかりこらぼ",
    short: "NTTの光回線を借りて、ほかの会社が自社の名前で売るサービス。",
    detail: "ドコモ光・ソフトバンク光などが代表。設備はNTTのフレッツ光と同じなので、光コラボ同士の乗りかえは多くが工事なし。",
    related: ["tenyou", "jigyousha-henkou", "isp"],
  },
  {
    id: "isp",
    category: "回線・ネット",
    term: "ISP（プロバイダ）",
    reading: "あいえすぴー",
    short: "インターネットにつなぐ役目の会社。",
    detail: "回線（線）だけではネットにつながらず、プロバイダとの契約もいる。今は回線とプロバイダがセットになった商品が多い。",
    example: "「ドコモ光の中でも、プロバイダを選べるプランがあります」",
    related: ["hikari-collabo"],
  },
  {
    id: "tenyou",
    category: "回線・ネット",
    term: "転用",
    reading: "てんよう",
    short: "NTTのフレッツ光から、光コラボへ乗りかえること。",
    detail: "同じ設備を使うので、多くは工事なし。今の会社（NTT）から「転用承諾番号」をもらって手続きする。",
    related: ["shoudaku-bangou", "jigyousha-henkou", "hikari-collabo"],
  },
  {
    id: "jigyousha-henkou",
    category: "回線・ネット",
    term: "事業者変更",
    reading: "じぎょうしゃへんこう",
    short: "光コラボから、別の光コラボへ乗りかえること。",
    detail: "これも同じ設備なので、多くは工事なし。今の会社から「事業者変更承諾番号」をもらって手続きする。",
    related: ["shoudaku-bangou", "tenyou"],
  },
  {
    id: "shoudaku-bangou",
    category: "回線・ネット",
    term: "承諾番号",
    reading: "しょうだくばんごう",
    short: "転用・事業者変更のときに、今の会社からもらう番号。",
    detail: "乗りかえ先の申しこみに必要。もらってから使える期限があるので、早めに手続きを進める。",
    related: ["tenyou", "jigyousha-henkou"],
  },
  {
    id: "kaitsu-kouji",
    category: "回線・ネット",
    term: "開通工事",
    reading: "かいつうこうじ",
    short: "光回線をお店まで引きこむ工事。",
    detail: "電柱からお店の中まで光ファイバーを通す。建物によっては管理会社の許可がいる。立ち会いが必要なことが多い。",
    related: ["genjou-kaifuku"],
  },
  {
    id: "onu",
    category: "回線・ネット",
    term: "ONU",
    reading: "おーえぬゆー",
    short: "光の信号を、機械が使える信号に変える箱。",
    detail: "光回線の終わりに置く機械。ここにルーターをつなぎ、Wi-Fiやパソコン・レジへ分ける。",
    related: ["router"],
  },
  {
    id: "router",
    category: "回線・ネット",
    term: "ルーター",
    reading: "るーたー",
    short: "1本の回線を、いくつもの機械で分けて使うための機械。",
    detail: "Wi-Fiを飛ばすものが多い。古いルーターだと、回線が速くても遅く感じることがある。",
    related: ["onu", "ssid"],
  },
  {
    id: "ssid",
    category: "回線・ネット",
    term: "SSID",
    reading: "えすえすあいでぃー",
    short: "Wi-Fiの名前。",
    detail: "スマホでWi-Fiを選ぶときに出てくる名前。お客さん用とお店用で名前を分けると管理しやすい。",
    related: ["router"],
  },
  {
    id: "mbps",
    category: "回線・ネット",
    term: "Mbps・Gbps",
    reading: "めがびーぴーえす・ぎがびーぴーえす",
    short: "通信の速さの単位。1Gbps＝1000Mbps。",
    detail: "1秒にどれだけのデータを送れるかを表す。光回線の「1ギガ」「10ギガ」は、いちばん速いときの値（ベストエフォート）。",
    related: ["best-effort"],
  },
  {
    id: "best-effort",
    category: "回線・ネット",
    term: "ベストエフォート",
    reading: "べすとえふぉーと",
    short: "「いちばん速いときでこの速さ」という意味の表示。",
    detail: "いつもその速さが出るわけではなく、時間帯・建物・機械で変わる。速さを約束するものではない。",
    related: ["mbps"],
  },
  {
    id: "ipv6",
    category: "回線・ネット",
    term: "IPv6（IPoE）",
    reading: "あいぴーぶいしっくす",
    short: "混む時間でも遅くなりにくい、新しいつなぎ方。",
    detail: "夜や昼の混む時間に遅くなりにくいとされる。対応したプロバイダとルーターが必要。",
    related: ["isp", "router"],
  },
  {
    id: "speed-limit",
    category: "回線・ネット",
    term: "速度制限",
    reading: "そくどせいげん",
    short: "決まった量を使うと、通信が遅くなるしくみ。",
    detail: "携帯の電波を使うホームルーターやモバイルWi-Fiで多い。条件は商品ごとに違う。",
  },
  {
    id: "hikari-denwa",
    category: "回線・ネット",
    term: "ひかり電話",
    reading: "ひかりでんわ",
    short: "光回線を使う固定電話。",
    detail: "光回線とセットで使う。停電のときは使えなくなる。回線を変えるときは、番号を持っていけるかを先に確かめる。",
    related: ["bangou-portability"],
  },
  {
    id: "bangou-portability",
    category: "回線・ネット",
    term: "番号ポータビリティ",
    reading: "ばんごうぽーたびりてぃ",
    short: "会社を変えても、電話番号をそのまま使えるしくみ。",
    detail: "携帯ではMNPと呼ばれる。固定電話は、番号の種類や取得の仕方によって持っていけない場合がある。",
    related: ["hikari-denwa"],
  },
  {
    id: "cloud",
    category: "回線・ネット",
    term: "クラウド",
    reading: "くらうど",
    short: "データをインターネット上に置いて使うこと。",
    detail: "お店の中の機械ではなく、ネットの向こうにデータを保存する。どこからでも見られるが、ネット回線が必要。",
  },

  // ───────── 電気・ガス ─────────
  {
    id: "shin-denryoku",
    category: "電気・ガス",
    term: "新電力",
    reading: "しんでんりょく",
    short: "地域の大手電力会社以外で、電気を売っている会社。",
    detail: "2016年4月の電力小売の全面自由化で、お店や家庭も選べるようになった。電気を送る線や停電の対応は、地域の送配電会社が行うので変わらない。",
    related: ["switching", "nenryouhi"],
  },
  {
    id: "switching",
    category: "電気・ガス",
    term: "スイッチング",
    reading: "すいっちんぐ",
    short: "電気の契約先を、別の会社に切りかえること。",
    detail: "多くは工事なしで、申しこみだけで切りかわる。検針票にある「お客様番号」「供給地点特定番号」が必要になる。",
    related: ["shin-denryoku", "smart-meter"],
  },
  {
    id: "kwh",
    category: "電気・ガス",
    term: "kWh（キロワットアワー）",
    reading: "きろわっとあわー",
    short: "使った電気の量の単位。",
    detail: "検針票の「ご使用量」に書かれている。料金を比べるときは、まずこの量を見る。kW（キロワット）は「一度に使える大きさ」なので別のもの。",
    related: ["keiyaku-denryoku", "juuryou-dentou"],
  },
  {
    id: "keiyaku-denryoku",
    category: "電気・ガス",
    term: "契約電力・契約容量",
    reading: "けいやくでんりょく",
    short: "一度に使える電気の大きさの約束。",
    detail: "これが大きいほど基本料金が高くなることが多い。動力や高圧の契約では特に大事。",
    related: ["kihon-ryoukin", "douryoku"],
  },
  {
    id: "kihon-ryoukin",
    category: "電気・ガス",
    term: "基本料金",
    reading: "きほんりょうきん",
    short: "電気を使わなくても毎月かかる料金。",
    detail: "契約の大きさで決まる。使った量で増える「電力量料金」とは別。",
    related: ["keiyaku-denryoku"],
  },
  {
    id: "juuryou-dentou",
    category: "電気・ガス",
    term: "従量電灯",
    reading: "じゅうりょうでんとう",
    short: "照明やコンセント用の、一般的な電気の契約。",
    detail: "使った量に応じて料金が上がる。使う量が多いほど、1kWhあたりの単価が上がる段階式のものが多い。",
    related: ["douryoku", "kwh"],
  },
  {
    id: "douryoku",
    category: "電気・ガス",
    term: "動力（低圧電力）",
    reading: "どうりょく",
    short: "業務用エアコンや冷凍冷蔵庫など、力の強い機械用の電気の契約。",
    detail: "三相200Vの電気。飲食店は照明用の契約と、動力の契約を2本持っていることが多い。基本料金の割合が大きい。",
    related: ["juuryou-dentou", "keiyaku-denryoku"],
  },
  {
    id: "kouatsu",
    category: "電気・ガス",
    term: "高圧",
    reading: "こうあつ",
    short: "大きな建物やお店で使う、高い電圧の契約。",
    detail: "キュービクルという受電設備がある建物で使う。お店がテナントの場合は、ビル全体で高圧契約をしていることもある。",
  },
  {
    id: "nenryouhi",
    category: "電気・ガス",
    term: "燃料費調整額",
    reading: "ねんりょうひちょうせいがく",
    short: "発電の燃料の値段に合わせて、毎月足し引きされる料金。",
    detail: "燃料の値段が上がると電気代も上がる。会社によって上限の有無や計算のしかたが違うので、比べるときに確かめる。",
    related: ["shijou-rendou", "saiene"],
  },
  {
    id: "saiene",
    category: "電気・ガス",
    term: "再エネ賦課金",
    reading: "さいえねふかきん",
    short: "再生可能エネルギーを広げるために、電気を使う人みんなが払う料金。",
    detail: "使った量に応じてかかる。どの会社と契約しても同じしくみでかかる。",
    related: ["nenryouhi"],
  },
  {
    id: "shijou-rendou",
    category: "電気・ガス",
    term: "市場連動型プラン",
    reading: "しじょうれんどうがた",
    short: "電気の取引市場の値段に合わせて、料金が変わるプラン。",
    detail: "市場が安いときは安いが、高くなったときに電気代が急に上がることがある。お店に勧めるときは、この点を必ず伝える。",
    related: ["nenryouhi"],
  },
  {
    id: "smart-meter",
    category: "電気・ガス",
    term: "スマートメーター",
    reading: "すまーとめーたー",
    short: "使った電気の量を、自動で送ってくれるメーター。",
    detail: "30分ごとの使用量が分かる。契約の切りかえのときに交換されることがある（工事費は原則かからない）。",
    related: ["switching"],
  },
  {
    id: "toshi-gas",
    category: "電気・ガス",
    term: "都市ガス",
    reading: "としがす",
    short: "道路の下のガス管で届くガス。",
    detail: "2017年4月から、都市ガスも契約する会社を選べるようになった。",
    related: ["lp-gas"],
  },
  {
    id: "lp-gas",
    category: "電気・ガス",
    term: "LPガス（プロパンガス）",
    reading: "えるぴーがす",
    short: "ボンベで届けるガス。",
    detail: "会社ごとに料金を決めているので、同じ地域でも差が出やすい。設備の持ち主が誰かは契約によって違う。",
    related: ["toshi-gas"],
  },

  // ───────── お金・決済 ─────────
  {
    id: "kessai-tesuuryou",
    category: "お金・決済",
    term: "決済手数料",
    reading: "けっさいてすうりょう",
    short: "キャッシュレスで払われたときに、お店が決済会社に払う手数料。",
    detail: "売上に対する割合で決まることが多い。会社・支払い方法・業種で違うので、必ず契約書や公式の案内で確かめる。",
    related: ["nyuukin-cycle"],
  },
  {
    id: "nyuukin-cycle",
    category: "お金・決済",
    term: "入金サイクル",
    reading: "にゅうきんさいくる",
    short: "キャッシュレスの売上が、お店の口座に入るタイミング。",
    detail: "月に何回入るか、振込手数料がかかるかは会社や銀行で違う。お店の資金繰りに直結するので気にする人が多い。",
    related: ["kessai-tesuuryou"],
  },
  {
    id: "qr-kessai",
    category: "お金・決済",
    term: "QRコード決済",
    reading: "きゅーあーるこーどけっさい",
    short: "スマホの画面のコードで払う方法。",
    detail: "PayPay・楽天ペイ・d払い・au PAY など。お店がコードを置く形と、お客さんのコードを読む形がある。",
    related: ["denshi-money"],
  },
  {
    id: "denshi-money",
    category: "お金・決済",
    term: "電子マネー",
    reading: "でんしまねー",
    short: "カードやスマホをかざして払う方法。",
    detail: "交通系IC（Suica・SUGOCA など）、iD、QUICPay などがある。支払いが速いので、レジ待ちが減る。",
    related: ["qr-kessai"],
  },
  {
    id: "chargeback",
    category: "お金・決済",
    term: "チャージバック",
    reading: "ちゃーじばっく",
    short: "カードの支払いが、あとから取り消されること。",
    detail: "カードの不正利用などで、カード会社が売上を取り消すことがある。お店側の対策や決まりは決済会社ごとに違う。",
  },
  {
    id: "pos",
    category: "お金・決済",
    term: "POS",
    reading: "ぽす",
    short: "売れた物・時間を記録するレジのしくみ。",
    detail: "Point of Sale（売れた時点）の略。売上の分析・在庫・スタッフの管理までできるものもある。",
    related: ["kyakutanka"],
  },
  {
    id: "invoice",
    category: "お金・決済",
    term: "インボイス（適格請求書）",
    reading: "いんぼいす",
    short: "登録番号などが入った、消費税のための請求書・レシート。",
    detail: "2023年10月からの制度。登録番号は「T」から始まる。会社のお客さんは、領収書にこの番号があるかを気にすることがある。",
  },
  {
    id: "lease",
    category: "お金・決済",
    term: "リース",
    reading: "りーす",
    short: "リース会社が買った機械を、決まった年数借りること。",
    detail: "原則として途中で解約できず、やめるときは残りの分を払うことが多い。終わる時期を確かめると、提案のタイミングが分かる。",
    related: ["kappu"],
  },
  {
    id: "kappu",
    category: "お金・決済",
    term: "割賦（分割払い）",
    reading: "かっぷ",
    short: "代金を分けて払うこと。",
    detail: "払い終わると自分のものになる。途中で解約すると残りを一度に払う決まりのものもある。",
    related: ["lease"],
  },
  {
    id: "initial-cost",
    category: "お金・決済",
    term: "イニシャルコスト（初期費用）",
    reading: "いにしゃるこすと",
    short: "始めるときに1回だけかかる費用。",
    detail: "工事費・機械代・手数料など。月々の費用（ランニングコスト）とあわせて比べる。",
    related: ["running-cost"],
  },
  {
    id: "running-cost",
    category: "お金・決済",
    term: "ランニングコスト",
    reading: "らんにんぐこすと",
    short: "使い続けるために、毎月かかる費用。",
    detail: "月額料金・電気代・手数料など。長く使うほど、初期費用より大きくなることが多い。",
    related: ["initial-cost"],
  },

  // ───────── 集客・ネット ─────────
  {
    id: "kuchikomi",
    category: "集客・ネット",
    term: "口コミ",
    reading: "くちこみ",
    short: "お客さんが書いた、お店の感想。",
    detail: "Googleマップやグルメサイトに書かれる。点数だけでなく、返信のしかたも見られている。",
    related: ["meo"],
  },
  {
    id: "meo",
    category: "集客・ネット",
    term: "MEO",
    reading: "えむいーおー",
    short: "Googleマップで、お店が上の方に出るように整えること。",
    detail: "営業時間・写真・口コミへの返信などを整える。「近くの○○」で探されたときに見つけてもらいやすくなる。",
    related: ["seo", "kuchikomi"],
  },
  {
    id: "seo",
    category: "集客・ネット",
    term: "SEO",
    reading: "えすいーおー",
    short: "検索で、ホームページが上の方に出るように整えること。",
    detail: "お店の名前や「地名＋料理」で探されたときに見つけてもらうための工夫。",
    related: ["meo"],
  },
  {
    id: "net-yoyaku",
    category: "集客・ネット",
    term: "ネット予約",
    reading: "ねっとよやく",
    short: "サイトやアプリから、24時間受けられる予約。",
    detail: "グルメサイト・Googleマップ・自社ホームページから受けられる。人数や件数ごとに手数料がかかる形もある。",
    related: ["no-show"],
  },
  {
    id: "no-show",
    category: "集客・ネット",
    term: "ノーショー（無断キャンセル）",
    reading: "のーしょー",
    short: "予約したのに、連絡なしで来ないこと。",
    detail: "飲食店の大きな損失のひとつ。事前決済・キャンセル料・前日の確認連絡などで防ぐ。",
    related: ["net-yoyaku"],
  },
  {
    id: "cvr",
    category: "集客・ネット",
    term: "CVR（コンバージョン率）",
    reading: "しーぶいあーる",
    short: "見た人のうち、予約や購入までした人の割合。",
    detail: "お店のページを見た人のうち、何人が予約したか、など。広告やサイトの効き目を比べるときに使う。",
    related: ["budomari"],
  },
  {
    id: "follower",
    category: "集客・ネット",
    term: "フォロワー",
    reading: "ふぉろわー",
    short: "SNSで、お店のアカウントを登録してくれている人。",
    detail: "数が多いほど投稿が届きやすい。来店したお客さんにフォローしてもらうと、リピートにつながる。",
    related: ["hashtag", "repeat-rate"],
  },
  {
    id: "hashtag",
    category: "集客・ネット",
    term: "ハッシュタグ",
    reading: "はっしゅたぐ",
    short: "「#」をつけた言葉。SNSで探すときの目印。",
    detail: "「#天神ランチ」のように、地名＋料理で探す人が多い。",
    related: ["follower"],
  },

  // ───────── 飲食店の数字 ─────────
  {
    id: "kyakutanka",
    category: "飲食店の数字",
    term: "客単価",
    reading: "きゃくたんか",
    short: "お客さん1人あたりが使う金額。",
    detail: "売上÷お客さんの数。「ランチの客単価」「ディナーの客単価」のように分けて話すことが多い。",
    example: "「ディナーの客単価っておいくらくらいですか？」",
    related: ["kaitenritsu"],
  },
  {
    id: "kaitenritsu",
    category: "飲食店の数字",
    term: "回転率",
    reading: "かいてんりつ",
    short: "1つの席に、1日（または1回の営業）で何組座ったか。",
    detail: "回転率が上がると、同じ席数でも売上が増える。会計や注文が速くなると回転率が上がりやすい。",
    related: ["kyakutanka", "sekisuu"],
  },
  {
    id: "sekisuu",
    category: "飲食店の数字",
    term: "席数",
    reading: "せきすう",
    short: "お店にある席の数。",
    detail: "お店の大きさの目安。席数×回転率×客単価で、売上のおおよそが分かる。",
    related: ["kaitenritsu"],
  },
  {
    id: "genka-ritsu",
    category: "飲食店の数字",
    term: "原価率",
    reading: "げんかりつ",
    short: "売上のうち、材料費がしめる割合。",
    detail: "メニューの値段と材料費のバランス。デリバリーは手数料もかかるので、原価率を見て値段を決めるお店が多い。",
    related: ["fl-cost"],
  },
  {
    id: "fl-cost",
    category: "飲食店の数字",
    term: "FLコスト",
    reading: "えふえるこすと",
    short: "材料費（Food）と人件費（Labor）を合わせた費用。",
    detail: "飲食店の経営でいちばん大きい費用。ここを見て、もうかっているかを判断することが多い。",
    related: ["genka-ritsu", "jinkenhi"],
  },
  {
    id: "jinkenhi",
    category: "飲食店の数字",
    term: "人件費",
    reading: "じんけんひ",
    short: "スタッフに払うお金。",
    detail: "給料・社会保険など。人手不足のお店では、作業を減らせる道具（モバイルオーダー・POSなど）の話に興味を持たれやすい。",
    related: ["fl-cost"],
  },
  {
    id: "repeat-rate",
    category: "飲食店の数字",
    term: "リピート率",
    reading: "りぴーとりつ",
    short: "また来てくれたお客さんの割合。",
    detail: "新しいお客さんを集めるより、来たお客さんにまた来てもらう方が費用がかからないことが多い。",
    related: ["follower"],
  },
  {
    id: "takeout",
    category: "飲食店の数字",
    term: "テイクアウト",
    reading: "ていくあうと",
    short: "持ち帰りの販売。",
    detail: "席数に関係なく売上を増やせる。容器代・包装の手間がかかる。",
    related: ["delivery-tesuuryou"],
  },
  {
    id: "delivery-tesuuryou",
    category: "飲食店の数字",
    term: "デリバリー手数料",
    reading: "でりばりーてすうりょう",
    short: "デリバリーアプリの会社に払う手数料。",
    detail: "売上に対する割合で決まることが多い。会社や契約で違うので、必ず契約書で確かめる。",
    related: ["genka-ritsu", "takeout"],
  },

  // ───────── 契約・お店 ─────────
  {
    id: "iyakukin",
    category: "契約・お店",
    term: "解約金（違約金）",
    reading: "かいやくきん",
    short: "契約の途中でやめるときにかかるお金。",
    detail: "契約の期間・更新月によってかかるかどうかが変わる。乗りかえの話では、いつが更新月かを先に確かめる。",
    related: ["koushin-tsuki"],
  },
  {
    id: "koushin-tsuki",
    category: "契約・お店",
    term: "更新月",
    reading: "こうしんづき",
    short: "解約金がかからずにやめられる月。",
    detail: "2年契約などで、決まった月だけ解約金がかからないもの。マイページや契約書で確かめられる。",
    related: ["iyakukin"],
  },
  {
    id: "houjin-keiyaku",
    category: "契約・お店",
    term: "法人契約・個人事業主",
    reading: "ほうじんけいやく",
    short: "会社の名前でする契約と、個人のお店の名前でする契約。",
    detail: "株式会社などは法人、会社にしていないお店は個人事業主。申しこみに必要な書類（登記簿・開業届など）が変わる。",
  },
  {
    id: "inuki",
    category: "契約・お店",
    term: "居抜き",
    reading: "いぬき",
    short: "前のお店の設備が残ったままの物件。",
    detail: "厨房やエアコンをそのまま使えて始めやすい。古い設備の入れかえの話が出やすい。",
    related: ["genjou-kaifuku"],
  },
  {
    id: "genjou-kaifuku",
    category: "契約・お店",
    term: "原状回復",
    reading: "げんじょうかいふく",
    short: "お店を出るときに、借りたときの状態に戻すこと。",
    detail: "工事で付けたものを外す必要があることも。設備の工事は、管理会社の許可と出るときのことを考えて決める。",
    related: ["inuki"],
  },
  {
    id: "chosakuken",
    category: "契約・お店",
    term: "著作権（お店のBGM）",
    reading: "ちょさくけん",
    short: "音楽などをつくった人が持つ権利。",
    detail: "お店で音楽を流すには、権利の手続きがいる。個人向けの音楽アプリは、お店で流すことを利用規約で認めていないものが多い。業務用のBGMサービスはその手続きを含んでいる。",
  },
  {
    id: "hojokin",
    category: "契約・お店",
    term: "補助金・助成金",
    reading: "ほじょきん",
    short: "国や自治体が、費用の一部を出してくれる制度。",
    detail: "年度ごとに名前・対象・金額・申しこみの期間が変わる。必ず公式の最新の案内で確かめる。",
  },
];

/**
 * 全部のワード。商材別に手分けして書いたため、同じ言葉（例：「本人確認書類」）が複数のファイルにあることがある。
 * 言葉（空白・かっこ・中黒を除いて同じもの）が重なったら先に出た方を残し、商材のつながりをまとめ、
 * 消した方の id は残した方へつなぎかえる（関係するワードのリンクが切れないように）。
 */
const RAW_WORDS: Word[] = [
  ...BASE_WORDS,
  ...WORDS_MORE1,
  ...WORDS_MORE2,
  ...WORDS_PROD_A,
  ...WORDS_PROD_B,
  ...WORDS_PROD_C,
  ...WORDS_PROD_D,
  ...WORDS_PROD_E,
  ...WORDS_PROD_F,
  ...WORDS_PROD_G,
];
const WORD_LINKS: Record<string, string[]>[] = [WORD_LINKS_A, WORD_LINKS_B, WORD_LINKS_C, WORD_LINKS_D, WORD_LINKS_E, WORD_LINKS_F, WORD_LINKS_G];

const normTerm = (t: string) => t.replace(/[\s（）()・]/g, "").toLowerCase();
/** 消した id → 残した id */
export const WORD_ALIASES: Record<string, string> = {};
function buildWords(): Word[] {
  const keptByTerm = new Map<string, Word>();
  const out: Word[] = [];
  for (const w of RAW_WORDS) {
    const key = normTerm(w.term);
    const kept = keptByTerm.get(key);
    if (kept) {
      WORD_ALIASES[w.id] = kept.id;
      kept.products = [...new Set([...(kept.products ?? []), ...(w.products ?? [])])];
      continue;
    }
    const copy: Word = { ...w, products: w.products ? [...w.products] : undefined };
    keptByTerm.set(key, copy);
    out.push(copy);
  }
  const byId = new Map(out.map((w) => [w.id, w]));
  // 既存のワードにも、その言葉が出てくる商材をつなぐ
  for (const links of WORD_LINKS) {
    for (const [pid, ids] of Object.entries(links)) {
      for (const id of ids) {
        const w = byId.get(WORD_ALIASES[id] ?? id);
        if (w && !(w.products ?? []).includes(pid)) w.products = [...(w.products ?? []), pid];
      }
    }
  }
  for (const w of out) {
    if (w.related) w.related = [...new Set(w.related.map((r) => WORD_ALIASES[r] ?? r))].filter((r) => r !== w.id && byId.has(r));
    if (w.products?.length === 0) w.products = undefined;
  }
  return out;
}

export const WORDS: Word[] = buildWords();

export const WORDS_BY_ID: Record<string, Word> = Object.fromEntries(WORDS.map((w) => [w.id, w]));

/** 今日のワード（日付で決まる。同じ日なら同じワード） */
export function wordOfTheDay(date = new Date()): Word {
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  let h = 0;
  for (let i = 0; i < key.length; i += 1) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return WORDS[h % WORDS.length];
}

/** 言葉・よみ・説明で探す（ひらがな・かたかなの違いは気にしない） */
export function searchWords(query: string): Word[] {
  const q = toHira(query.trim().toLowerCase());
  if (!q) return WORDS;
  return WORDS.filter((w) =>
    [w.term, w.reading, w.short, w.detail].some((t) => toHira(t.toLowerCase()).includes(q))
  );
}

function toHira(s: string): string {
  return s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}
