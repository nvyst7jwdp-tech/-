// 商談モード：クレジットカード（セゾン・アメックス）。出典はクレディセゾンの公式サイト（2026-12-07 確認）。
import { src, yen } from "./salesDeckKit";
import type { SalesDeck } from "./salesDeckKit";

const PB = "saison-platinum-business";
const CB = "saison-cobalt";
const PL = "saison-platinum";

// ---- セゾンプラチナ・ビジネス・アメックス（prod-6-2）----
export const SAISON_PLATINUM_BUSINESS_DECK: SalesDeck = {
  productIds: ["prod-6-2"],
  productName: "セゾンプラチナ・ビジネス・アメックス",
  slides: [
    {
      kind: "cover",
      title: "セゾンプラチナ・ビジネス・アメリカン・エキスプレス®・カード",
      catch: "個人事業主・経営者のためのプラチナカード。登記簿・決算書なしで申し込めます。",
      points: ["登記簿謄本・決算書の提出不要", "支払いまで最大56日", "JALマイル還元率 最大1.125%"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: ["仕入れや経費の支払いを、個人のお金と分けたい", "経費精算や確定申告の手間を減らしたい", "出張や会食で使える特典がほしい"],
    },
    {
      kind: "solution",
      title: "このカードでできること",
      items: [
        { head: "経費をまとめて管理", body: "事務用品・公共料金・税金などをカード払いにまとめれば、経費処理の時間を減らせてポイントも貯まります。引き落とし口座は法人・個人から選べます。", sourceIds: [PB] },
        { head: "資金繰りにゆとり", body: "カードの利用日から支払日まで最大56日。ご利用可能額の増額・一時増枠もできます。", sourceIds: [PB] },
        { head: "プラチナの特典", body: "専用コンシェルジュ、国内空港ラウンジ無料、プライオリティ・パス無料、海外旅行傷害保険 最高1億円などがついています。", sourceIds: [PB] },
      ],
    },
    {
      kind: "priceList",
      title: "年会費",
      plans: [
        {
          name: "本会員",
          items: [{ label: "年会費（次年度以降）", money: yen(33000, "年", [PB]) }],
        },
        {
          name: "追加カード（最大9枚）",
          items: [{ label: "年会費", money: yen(3300, "年", [PB]) }],
        },
        {
          name: "SAISON MILE CLUB（任意）",
          items: [{ label: "サービス年会費", money: yen(5500, "年", [PB]) }],
        },
      ],
      notes: [
        "初年度年会費無料での申込受付は、2026年12月7日で終了しました。",
        "永久不滅ポイントは1,000円（税込）で1ポイント、海外利用は2倍。カードは最短3営業日で発行されます。",
      ],
      sourceIds: [PB],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["毎月の経費の支払い方法をお聞きします", "本人確認書類をご用意ください（登記簿・決算書は不要）", "お申し込みをお手伝いします"],
    },
  ],
  sources: [src(PB, "セゾンプラチナ・ビジネス・アメックス（公式）", "https://www.saisoncard.co.jp/amex/platinumbusiness/")],
};

// ---- セゾンコバルト・ビジネス・アメックス（prod-6-3）----
export const SAISON_COBALT_DECK: SalesDeck = {
  productIds: ["prod-6-3"],
  productName: "セゾンコバルト・ビジネス・アメックス",
  slides: [
    {
      kind: "cover",
      title: "セゾンコバルト・ビジネス・アメリカン・エキスプレス®・カード",
      catch: "年会費無料のビジネスカード。個人事業主・フリーランス・経営者の方が、登記簿なしで申し込めます。",
      points: ["年会費無料", "追加カードも無料（最大9枚）", "特定のビジネスサービスでポイント4倍"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: ["お店の経費とプライベートの支払いが混ざっている", "年会費をかけずにビジネスカードを持ちたい", "ネットのサービス代でもポイントを貯めたい"],
    },
    {
      kind: "solution",
      title: "このカードでできること",
      items: [
        { head: "年会費0円で経費を分ける", body: "経費の支払いをビジネスカードにまとめれば、経費処理の時間を減らせてポイントも貯まります。", sourceIds: [CB] },
        { head: "ビジネスサービスでポイント4倍", body: "ヤフービジネスサービス・クラウドワークス・アマゾン ウェブ サービスなど特定の加盟店で、永久不滅ポイントが最大2%還元（通常の4倍）。", sourceIds: [CB] },
        { head: "支払いまで最大56日", body: "利用日から支払日まで最大56日。引き落とし口座は法人・個人から選べます。", sourceIds: [CB] },
      ],
    },
    {
      kind: "priceList",
      title: "年会費",
      plans: [
        { name: "本会員", items: [{ label: "年会費", text: "無料" }] },
        { name: "追加カード（最大9枚）", items: [{ label: "年会費", text: "無料" }] },
      ],
      notes: [
        "入会資格：個人事業主またはフリーランス、経営者の方（高校生を除く）。決算書・法人の登記簿は不要です。",
        "永久不滅ポイントは1,000円（税込）で1ポイント、海外利用は2倍。旅行傷害保険はついていません。SAISON MILE CLUB には登録できません。",
      ],
      sourceIds: [CB],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["毎月の経費の支払い方法をお聞きします", "本人確認書類をご用意ください", "お申し込みをお手伝いします"],
    },
  ],
  sources: [src(CB, "セゾンコバルト・ビジネス・アメックス（公式）", "https://www.saisoncard.co.jp/amex/cobalt/")],
};

// ---- セゾンプラチナ・アメックス（個人）（prod-6-1）----
export const SAISON_PLATINUM_DECK: SalesDeck = {
  productIds: ["prod-6-1"],
  productName: "セゾンプラチナ・アメックス",
  slides: [
    {
      kind: "cover",
      title: "セゾンプラチナ・アメリカン・エキスプレス®・カード",
      catch: "国内・海外の旅行で特別対応。ショッピングでJALのマイルが貯まりやすいプラチナカードです。",
      points: ["JALマイル還元率 1.125%", "プライオリティ・パス無料", "プラチナ専用コンシェルジュ"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: ["普段の支払いでマイルを効率よく貯めたい", "旅行や出張をもっと快適にしたい", "会食やホテルの特典がほしい"],
    },
    {
      kind: "solution",
      title: "このカードでできること",
      items: [
        { head: "マイルが貯まりやすい", body: "SAISON MILE CLUB に登録すると、ショッピング1,000円（税込）で10マイル。さらに永久不滅ポイントも貯まります。", sourceIds: [PL] },
        { head: "旅行で特別対応", body: "国内空港ラウンジ・プライオリティ・パスが無料。海外旅行傷害保険は最高1億円です。", sourceIds: [PL] },
        { head: "プラチナ会員の特典", body: "2名以上で1名分のコース料金が無料になる「招待日和」、専用コンシェルジュなどが使えます。", sourceIds: [PL] },
      ],
    },
    {
      kind: "priceList",
      title: "年会費",
      plans: [
        { name: "本会員", items: [{ label: "年会費", money: yen(33000, "年", [PL]) }] },
        { name: "家族カード（最大4枚）", items: [{ label: "年会費", money: yen(3300, "年", [PL]) }] },
        { name: "SAISON MILE CLUB（任意）", items: [{ label: "サービス年会費", money: yen(5500, "年", [PL]) }] },
      ],
      notes: ["永久不滅ポイントは1,000円（税込）で1ポイント、国内・海外の利用で2倍。カードは最短3営業日で発行されます。"],
      sourceIds: [PL],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["よく使う支払い（出張・会食など）をお聞きします", "本人確認書類をご用意ください", "お申し込みをお手伝いします"],
    },
  ],
  sources: [src(PL, "セゾンプラチナ・アメックス（公式）", "https://www.saisoncard.co.jp/amex/platinum/")],
};
