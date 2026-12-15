import type { SimModel } from "../simTypes";

// U-SPOT biz。金額は USEN NETWORKS の公式ページ（U-SPOT biz）で 2026-12-15 に確かめたもの（2026年12月15日以降の申し込みの額）。
const D = "2026-12-15";

export const MODEL: SimModel = {
  productId: "prod-3-3",
  currentLabel: "今の月のお店の Wi-Fi 代（プロバイダ＋Wi-Fi 機器）",
  currentDefault: 3500,
  currentHelp: "今払っているプロバイダ代と、Wi-Fi ルーター・アクセスポイントのレンタル代の月の合計（税込）。光回線の代金は入れない（U-SPOT biz でも光回線は別に要るため）",
  planLabel: "契約",
  plans: [
    {
      id: "base",
      name: "U-SPOT biz（2026年12月15日以降の申し込み）",
      note: "親機1台にプロバイダが標準でつく。広いお店は子機を足す",
      lines: [
        { kind: "fixed", label: "親機（基本利用料）", yen: 3278, sourceIds: ["spot"] },
        { kind: "per", label: "子機（1台あたり）", input: "sub", yen: 1628, sourceIds: ["spot"] },
      ],
      initial: [{ label: "設置工事＋設定費用", yen: 22000, sourceIds: ["spot"] }],
    },
  ],
  inputs: [{ id: "sub", label: "子機の台数", unit: "台", default: 0, min: 0, max: 10, step: 1, help: "親機1台で届かない広いお店だけ。設置のときに電波を確かめて決める" }],
  assumptions: [
    "月額は2026年12月15日以降の申し込みの額（親機3,278円・子機1台1,628円）。",
    "光回線の契約が別に要る。光回線の代金は今もこれからも同じとして、両方から外して比べている。",
    "最低利用期間は24か月で、その間の解約は法人5,000円・個人は基本利用料1か月分（重要事項説明書・研修資料）。",
  ],
  excluded: [
    "光回線の代金は入れていない（例：USEN光 plus は別に月額がかかる）。",
    "配線や機器が足りないときの追加の工事（有償）は、お店ごとに違うので入れていない。",
    "掛け払いで請求書を郵送にしたときの手数料は入れていない。",
  ],
  sources: [{ id: "spot", label: "U-SPOT biz 料金プラン・初期費用（USEN NETWORKS 公式）", url: "https://usen-networks.ne.jp/spot/", checkedDate: D }],
};
