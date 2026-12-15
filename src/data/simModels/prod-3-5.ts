import type { SimModel } from "../simTypes";

export const MODEL: SimModel = {
  productId: "prod-3-5",
  currentLabel: "今のBGMの月の料金",
  currentDefault: 8000,
  currentHelp:
    "今の店内BGM（有線放送・BGMサービス）の月額（税込）。スピーカーなどの機器のレンタル料も払っているなら、それも入れて下の台数も入れる。お店のネット回線の料金は入れない（Wi-Fiモデルは今の回線をそのまま使うため）",
  planLabel: "プラン",
  plans: [
    {
      id: "standard-wifi",
      name: "スタンダード PLAN Wi-Fiモデル",
      note: "お店のネットに Wi-Fi でつなぐ。回線と Wi-Fi は別に必要",
      lines: [
        { kind: "fixed", label: "基本利用料（スタンダード PLAN Wi-Fiモデル）", yen: 6600, sourceIds: ["yakkan"] },
        { kind: "per", label: "Bluetooth スピーカーのレンタル料", input: "bt", yen: 550, sourceIds: ["yakkan"] },
        { kind: "per", label: "BOX スピーカーのレンタル料", input: "box", yen: 440, sourceIds: ["yakkan"] },
      ],
      initial: [{ label: "契約事務手数料", yen: 3300, sourceIds: ["yakkan"] }],
    },
  ],
  inputs: [
    { id: "bt", label: "Bluetooth スピーカー（レンタル）", unit: "台", default: 0, min: 0, max: 20, step: 1, help: "見積もりで決まった台数。決まっていなければ0のまま" },
    { id: "box", label: "BOX スピーカー（レンタル）", unit: "台", default: 0, min: 0, max: 20, step: 1, help: "見積もりで決まった台数。決まっていなければ0のまま" },
  ],
  assumptions: [
    "金額は USEN MUSIC サービス契約約款の料金表（税抜）に10%の消費税を足して税込に直した（基本利用料6,000円→6,600円、契約事務手数料3,000円→3,300円）",
    "約款では、基本利用料のほかの初期費用と利用料は申込書で決まる。見積もりが出たら、その分を足して比べる",
    "契約期間は2年（自動更新）。法人が更新の月以外にやめると、解約事務手数料10,000円と残りの月数分の基本利用料（どちらも課税対象外）がかかる",
    "スピーカーのレンタル料は約款の1台ごとの月額。どの機器が要るかはお店の広さと内装で決まる",
  ],
  excluded: [
    "お店のネット回線と Wi-Fi の料金（今のまま使う前提なので、今の料金からも外す）",
    "工事費・初期費用（見積もりで決まる）",
    "アンプ・埋め込みスピーカー・アクセスポイントなど、ほかのレンタル機器（要るかどうかは見積もりで決まる）",
  ],
  sources: [
    { id: "yakkan", label: "USEN MUSIC サービス契約約款（2026年11月25日改定・公式PDF）", url: "https://usen.com/legal/service/umusic.pdf", checkedDate: "2026-12-15" },
  ],
};
