import type { SimModel } from "../simTypes";

export const MODEL: SimModel = {
  productId: "prod-3-6",
  currentLabel: "今のBGMの月の料金",
  currentDefault: 9000,
  currentHelp:
    "今の店内BGM（有線放送・BGMサービス）の月額（税込）。スピーカーなどの機器のレンタル料も払っているなら、それも入れて下の台数も入れる。「with AIR」を選んでモバイルルーターなどをやめられるときは、その月額も足す",
  planLabel: "プラン",
  plans: [
    {
      id: "standard-lte",
      name: "スタンダード PLAN LTEモデル",
      note: "本体の SIM でつなぐ。BGM のための回線はいらない",
      lines: [
        { kind: "fixed", label: "基本利用料（スタンダード PLAN LTEモデル）", yen: 7700, sourceIds: ["yakkan"] },
        { kind: "per", label: "Bluetooth スピーカーのレンタル料", input: "bt", yen: 550, sourceIds: ["yakkan"] },
        { kind: "per", label: "BOX スピーカーのレンタル料", input: "box", yen: 440, sourceIds: ["yakkan"] },
      ],
      initial: [{ label: "契約事務手数料", yen: 3300, sourceIds: ["yakkan"] }],
    },
    {
      id: "with-air-basic",
      name: "USEN MUSIC with AIR ベーシック通信 PLAN",
      note: "BGM のほかに月10GBまで仕事の通信に使える（こえた月は月末まで最大500kbps）",
      lines: [
        { kind: "fixed", label: "基本利用料（with AIR ベーシック通信 PLAN）", yen: 6930, sourceIds: ["yakkan"] },
        { kind: "per", label: "Bluetooth スピーカーのレンタル料", input: "bt", yen: 550, sourceIds: ["yakkan"] },
        { kind: "per", label: "BOX スピーカーのレンタル料", input: "box", yen: 440, sourceIds: ["yakkan"] },
      ],
      initial: [{ label: "契約事務手数料", yen: 3300, sourceIds: ["yakkan"] }],
    },
    {
      id: "with-air-premium",
      name: "USEN MUSIC with AIR プレミアム通信 PLAN",
      note: "BGM のほかに月25GBまで仕事の通信に使える（こえた月は月末まで最大500kbps）",
      lines: [
        { kind: "fixed", label: "基本利用料（with AIR プレミアム通信 PLAN）", yen: 8030, sourceIds: ["yakkan"] },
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
    "金額は USEN MUSIC サービス契約約款の料金表（税抜）に10%の消費税を足して税込に直した（スタンダード LTE 7,000円→7,700円、with AIR ベーシック6,300円→6,930円、プレミアム7,300円→8,030円）",
    "約款では、基本利用料のほかの初期費用と利用料は申込書で決まる。どのプランを申し込めるかと合わせて、見積もりで確かめて足す",
    "契約期間は2年（自動更新）。法人が更新の月以外にやめると、解約事務手数料10,000円と残りの月数分の基本利用料（どちらも課税対象外）がかかる",
    "スピーカーのレンタル料は約款の1台ごとの月額。どの機器が要るかはお店の広さと内装で決まる",
  ],
  excluded: [
    "工事費・初期費用（SIM の発行手数料を含む。見積もりで決まる）",
    "アンプ・埋め込みスピーカーなど、ほかのレンタル機器（要るかどうかは見積もりで決まる）",
    "with AIR でやめられるかもしれないほかの通信の料金（お店ごとに違うので、今の料金の欄に足して比べる）",
  ],
  sources: [
    { id: "yakkan", label: "USEN MUSIC サービス契約約款（2026年11月25日改定・公式PDF）", url: "https://usen.com/legal/service/umusic.pdf", checkedDate: "2026-12-15" },
  ],
};
