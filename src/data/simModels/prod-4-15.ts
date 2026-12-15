import type { SimModel } from "../simTypes";

const DATE = "2026-12-15";

const SB_SET = "ソフトバンクのスマホでペイトク2・テイガク無制限に入っているとき。スマホ1回線ぶんで、スマホの料金から引かれる。ワイモバイルの割引とはどちらか一方。家族割引サービスなどとは一緒に使えない";
const YM_SET = "ワイモバイルのスマホでシンプル2 M/L・シンプル3に入っているとき。スマホ1回線ぶんで、スマホの料金から引かれる。ソフトバンクの割引とはどちらか一方。家族割引サービスなどとは一緒に使えない";

export const MODEL: SimModel = {
  productId: "prod-4-15",
  currentLabel: "今の月のネット代（回線＋プロバイダ）",
  currentDefault: 6000,
  currentHelp:
    "今の請求書の、ネットの月の合計（税込）。光回線なら回線とプロバイダを足す。ホームルーターやモバイルWi-Fiなら端末代の分割も入れたままでよい。電話・オプションは入れない",
  planLabel: "端末の持ち方",
  plans: [
    {
      id: "buy48",
      name: "端末を買う（Airターミナル6・48回払い）",
      note: "2026年7月15日以降の申し込み",
      lines: [
        { kind: "fixed", label: "基本料金（Air 4G/5G 共通プラン）", yen: 5698, sourceIds: ["price"] },
        { kind: "fixed", label: "Airターミナル6 賦払金（48回分割）", yen: 1980, sourceIds: ["price"] },
        { kind: "discount", label: "月月割（Airターミナル6）", yen: 1980, sourceIds: ["price"] },
        { kind: "discount", label: "おうち割 光セット（ソフトバンク）", yen: 1100, optional: true, condition: SB_SET, sourceIds: ["price"] },
        { kind: "discount", label: "おうち割 光セット（A）（ワイモバイル）", yen: 1650, optional: true, condition: YM_SET, sourceIds: ["price"] },
      ],
      initial: [{ label: "契約事務手数料", yen: 4950, sourceIds: ["price"] }],
    },
    {
      id: "rental",
      name: "端末を借りる（Airターミナル レンタル）",
      note: "5G対応の機種は今はレンタルの提供なし",
      lines: [
        { kind: "fixed", label: "基本料金（Air 4G/5G 共通プラン）", yen: 5698, sourceIds: ["price"] },
        { kind: "fixed", label: "Airターミナル レンタル料", yen: 539, sourceIds: ["price"] },
        { kind: "discount", label: "おうち割 光セット（ソフトバンク）", yen: 1100, optional: true, condition: SB_SET, sourceIds: ["price"] },
        { kind: "discount", label: "おうち割 光セット（A）（ワイモバイル）", yen: 1650, optional: true, condition: YM_SET, sourceIds: ["price"] },
      ],
      initial: [{ label: "契約事務手数料", yen: 4950, sourceIds: ["price"] }],
    },
  ],
  inputs: [],
  assumptions: [
    "金額は SoftBank Air の料金ページの税込の額。工事はいらない",
    "買う場合は、端末（現金販売価格95,040円）の48回払いの賦払金1,980円を月月割1,980円で打ち消す形。途中でやめると月月割は終わり、端末代の残りを払う",
    "Airターミナル6 最大にねんサポートキャンペーン（2025年8月1日から・終わる日は公式に書かれていない。2026-12-15確認）は、指定の窓口からの新しい申し込みで端末を買うと、24か月目まで月418円引き（合計5,280円）。条件があるので試算には入れていない",
    "契約事務手数料は、あんしん交換保証（月330円）を同時に申し込むか、指定の窓口で手続きすると1,100円引きになる。条件があるので試算には入れていない",
    "おうち割はネットの料金ではなくスマホの料金から引かれる。スマホが何台もあるときは台数ぶん引かれるが、この試算は1回線ぶんだけ",
  ],
  excluded: [
    "電話・あんしん交換保証などのオプションは入れていない（今の料金からも外して比べる）",
    "PayPayカードで払うときの割引は、カードの種類で違うので入れていない",
    "今の会社の解約金・工事費や端末代の残りは、会社や契約によって違うので入れていない",
  ],
  sources: [
    { id: "price", label: "SoftBank Air 料金（月額費用・初期費用・おうち割）公式", url: "https://www.softbank.jp/internet/air/price/", checkedDate: DATE },
  ],
};
