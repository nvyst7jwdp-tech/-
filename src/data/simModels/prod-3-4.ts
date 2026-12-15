import type { SimModel } from "../simTypes";

const FEE_LINES = [
  { kind: "per" as const, label: "Visa・Mastercard の手数料（2.99%）", input: "cardVm", yen: 0.0299, sourceIds: ["price", "faq"] },
  { kind: "per" as const, label: "JCB・American Express・Diners・Discover の手数料（3.24%）", input: "cardOther", yen: 0.0324, sourceIds: ["price", "faq"] },
  { kind: "per" as const, label: "交通系電子マネー・QUICPay の手数料（3.24%）", input: "emTransit", yen: 0.0324, sourceIds: ["price", "faq"] },
  { kind: "per" as const, label: "そのほかの電子マネーの手数料（3.74%）", input: "emOther", yen: 0.0374, sourceIds: ["price", "faq"] },
  { kind: "per" as const, label: "国内のコード決済の手数料（3.24%）", input: "qr", yen: 0.0324, sourceIds: ["price", "faq"] },
  { kind: "per" as const, label: "Alipay+・WeChat Pay の手数料（3.0%）", input: "qrInbound", yen: 0.03, sourceIds: ["price", "faq"] },
];

export const MODEL: SimModel = {
  productId: "prod-3-4",
  currentLabel: "今の決済の月の手数料（月額利用料を含む）",
  currentDefault: 18000,
  currentHelp:
    "今の決済会社の明細で、カード・電子マネー・QR の決済手数料と端末の月額利用料の月の合計。振込手数料・入金を早めるサービスの上乗せは外して入れる。下の売上も、同じ月の決済の額を払い方ごとに入れる",
  planLabel: "月の決済額の合計（カード・電子マネー・QR）",
  plans: [
    {
      id: "over-50",
      name: "50万円以上の月（月額利用料0円）",
      lines: [{ kind: "fixed", label: "月額利用料", yen: 0, sourceIds: ["price"] }, ...FEE_LINES],
    },
    {
      id: "10-to-50",
      name: "10万円〜50万円未満の月（月額利用料1,980円・税抜）",
      lines: [{ kind: "fixed", label: "月額利用料", yen: 2178, sourceIds: ["price"] }, ...FEE_LINES],
    },
    {
      id: "under-10",
      name: "10万円未満の月（月額利用料3,980円・税抜）",
      lines: [{ kind: "fixed", label: "月額利用料", yen: 4378, sourceIds: ["price"] }, ...FEE_LINES],
    },
  ],
  inputs: [
    { id: "cardVm", label: "Visa・Mastercard の売上（月）", unit: "円", default: 300000, min: 0, max: 30000000, step: 10000 },
    { id: "cardOther", label: "JCB・アメックス・Diners・Discover の売上（月）", unit: "円", default: 100000, min: 0, max: 30000000, step: 10000 },
    { id: "emTransit", label: "交通系電子マネー・QUICPay の売上（月）", unit: "円", default: 50000, min: 0, max: 30000000, step: 10000 },
    { id: "emOther", label: "そのほかの電子マネーの売上（月）", unit: "円", default: 30000, min: 0, max: 30000000, step: 10000, help: "iD・nanaco・WAON・楽天Edy など" },
    { id: "qr", label: "国内のコード決済（QR）の売上（月）", unit: "円", default: 50000, min: 0, max: 30000000, step: 10000, help: "PayPay など国内のコード決済" },
    { id: "qrInbound", label: "Alipay+・WeChat Pay の売上（月）", unit: "円", default: 0, min: 0, max: 30000000, step: 10000, help: "訪日のお客さんのコード決済" },
  ],
  assumptions: [
    "手数料率は公式の料金ページとよくある質問の率。1円の売上あたりの額として計算した。率の適用には業種・審査などの条件がある",
    "月額利用料は、カード・電子マネー・コード決済の月の合計の決済額で決まる。上の売上の合計に合う区分を選ぶ。納品月を含む3か月目までは決済額に関係なく0円",
    "月額利用料は公式の税抜の額に10%の消費税を足して税込に直した（1,980円→2,178円、3,980円→4,378円）。端末1台ごとにかかる",
    "端末はレンタルで0円、初期費用は0円／台（公式。適用には条件あり）なので、始める費用は入れていない",
    "2025年9月1日以降の申込は解約の費用0円（公式）",
  ],
  excluded: [
    "手数料にかかる消費税（公式は「課税部分に対しては消費税が別途かかる」とだけ書き、どの部分かの内訳がないので入れていない。今の手数料も税を外して入れる）",
    "振込手数料（みずほ銀行・ドコモSMTBネット銀行は無料、ほかは1回180円〈税別〉。入金の回数で変わる）",
    "翌日入金サービスを使うときのカードの率の上乗せ（率が公式に書かれていない）",
    "医療機関の率（1.9%〜）と、新規申込の中小企業特別料率（審査で決まる）",
  ],
  sources: [
    { id: "price", label: "USEN PAY シリーズ 料金（公式）", url: "https://usen.com/service/payment/price/", checkedDate: "2026-12-15" },
    { id: "faq", label: "USEN PAY よくある質問（公式）", url: "https://usen.com/service/payment/faq/", checkedDate: "2026-12-15" },
  ],
};
