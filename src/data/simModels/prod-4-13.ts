import type { SimModel } from "../simTypes";

const DATE = "2026-12-15";

export const MODEL: SimModel = {
  productId: "prod-4-13",
  currentLabel: "今の月のモバイルWi-Fi・ネット代",
  currentDefault: 5000,
  currentHelp:
    "今のモバイルWi-Fi（またはホームルーター・回線）の月の請求額（税込）。端末代の分割が入っているなら入れたままでよい。補償などのオプションは入れない",
  planLabel: "月に使える量",
  plans: [
    {
      id: "20gb",
      name: "20GB（Go-Fi 20GB・端末 Air2・3年契約）",
      note: "月20GBまで。使い切るとその月の末まで使えない",
      lines: [
        { kind: "fixed", label: "通信料", yen: 4928, sourceIds: ["air2-20"] },
        { kind: "fixed", label: "ユニバーサルサービス料・電話リレーサービス料", yen: 3, sourceIds: ["air2-20"] },
        { kind: "fixed", label: "端末代（36回の分割）", yen: 2530, sourceIds: ["air2-20"] },
        { kind: "discount", label: "3年割・ずっと割", yen: 3080, sourceIds: ["air2-20"] },
      ],
      initial: [{ label: "事務手数料", yen: 4950, sourceIds: ["air2-20"] }],
    },
    {
      id: "100gb",
      name: "100GB（Go-Fi 100GB・端末 Air2・3年契約）",
      note: "月100GBまで。使い切るとその月の末まで使えない",
      lines: [
        { kind: "fixed", label: "通信料", yen: 8778, sourceIds: ["air2-100"] },
        { kind: "fixed", label: "ユニバーサルサービス料・電話リレーサービス料", yen: 3, sourceIds: ["air2-100"] },
        { kind: "fixed", label: "端末代（36回の分割）", yen: 2530, sourceIds: ["air2-100"] },
        { kind: "discount", label: "3年割・ずっと割", yen: 4730, sourceIds: ["air2-100"] },
      ],
      initial: [{ label: "事務手数料", yen: 4950, sourceIds: ["air2-100"] }],
    },
  ],
  inputs: [],
  assumptions: [
    "金額は株式会社TERAS の契約確認書（Go-Fi 20GB【3980】Air2・Go-Fi 100GB【5980】Air2）の税込の額。1〜36か月目の合計は 20GB が4,381円、100GB が6,581円",
    "端末代は36回の分割（実質年率0%）で、月額に入っている。37か月目からは端末代がなくなり割引も小さくなるが、合計は同じ額のまま",
    "契約は開通の翌月から3年。途中でやめると契約解除料（20GB 1,760円・100GB 3,960円）と端末代の残りがかかる",
    "支払いは本人名義のクレジットカードだけ。TERAS の審査がある",
    "ユニバーサルサービス料・電話リレーサービス料は見直しで変わることがある",
  ],
  excluded: [
    "契約の期間がないプラン（割引なし）や、ほかの端末のプランは入れていない",
    "海外で使ったときの料金・オプションは入れていない",
    "今の会社の解約金・端末代の残りは、会社や契約によって違うので入れていない",
  ],
  sources: [
    { id: "air2-20", label: "契約確認書「Go-Fi 20GB【3980】Air2(W500M)」（株式会社TERAS）", url: "https://www.teras.inc/_files/ugd/26bb7f_38f2415dd9c84a37b6d0cd6194bc0c4b.pdf", checkedDate: DATE },
    { id: "air2-100", label: "契約確認書「Go-Fi 100GB【5980】Air2(W500M)」（株式会社TERAS）", url: "https://www.teras.inc/_files/ugd/26bb7f_b992f11d37384e4399229d566eeb8481.pdf", checkedDate: DATE },
  ],
};
