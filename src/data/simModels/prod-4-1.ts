import type { SimLine, SimModel } from "../simTypes";

// au光（auひかりプラス）。金額は au 公式（プロバイダ BIGLOBE・2年契約の例）で 2026-12-15 に確かめたもの。
const D = "2026-12-15";

const ROUTER: SimLine = { kind: "fixed", label: "ハイブリッドホームルーター レンタル料（申し込み必須）", yen: 858, sourceIds: ["home"] };
const SETS: SimLine[] = [
  { kind: "discount", label: "auスマートバリュー", yen: 1100, optional: true, condition: "対象の au スマホのプランとセット（1回線あたり。プランにより額が違う）。ネット＋電話のセットが条件で、割引は au の携帯の請求から引かれる", sourceIds: ["smartvalue"] },
  { kind: "discount", label: "UQ mobile 自宅セット割", yen: 1100, optional: true, condition: "UQ mobile のトクトクプラン2などとセット（1回線あたり。くりこしプランは638円・858円）。ネット＋電話のセットと申し込みが条件で、割引は UQ mobile の請求から引かれる", sourceIds: ["uq"] },
];

export const MODEL: SimModel = {
  productId: "prod-4-1",
  currentLabel: "今の月のネット代（回線＋プロバイダ＋ルーター）",
  currentDefault: 6500,
  currentHelp: "今の請求書の、回線とプロバイダの月の合計（税込）。ルーターをレンタルしているならその代金も足す。電話・テレビ・オプション・携帯の割引は入れない",
  planLabel: "住まいの形と速さ",
  plans: [
    {
      id: "home-1g",
      name: "ホーム（戸建て）1ギガ",
      note: "光回線の開通後の月額（プロバイダ BIGLOBE・2年契約の例）",
      lines: [{ kind: "fixed", label: "ネットのご利用料金（プロバイダ料込み）", yen: 5720, sourceIds: ["home"] }, ROUTER, ...SETS],
      initial: [
        { label: "サービス登録料", yen: 4950, sourceIds: ["home"] },
        { label: "工事費（新規）", yen: 39600, note: "1,650円×24か月の分割。フレッツ光からの転用・事業者変更（タイプ3）は工事費3,300円", sourceIds: ["home"] },
      ],
    },
    {
      id: "home-10g",
      name: "ホーム（戸建て）10ギガ",
      note: "一部のエリアだけ。光回線の開通後の月額（BIGLOBE・2年契約の例）",
      lines: [{ kind: "fixed", label: "ネットのご利用料金（プロバイダ料込み）", yen: 6380, sourceIds: ["home"] }, ROUTER, ...SETS],
      initial: [
        { label: "サービス登録料", yen: 4950, sourceIds: ["home"] },
        { label: "工事費（新規）", yen: 39600, note: "1,650円×24か月の分割。フレッツ光からの転用・事業者変更（タイプ3）は工事費3,300円", sourceIds: ["home"] },
      ],
    },
    {
      id: "mansion-1g",
      name: "マンション 1ギガ",
      note: "対応設備のある建物だけ。光回線の開通後の月額（BIGLOBE・2年契約の例）",
      lines: [{ kind: "fixed", label: "ネットのご利用料金（プロバイダ料込み）", yen: 4642, sourceIds: ["mansion"] }, { ...ROUTER, sourceIds: ["mansion"] }, ...SETS],
      initial: [
        { label: "サービス登録料", yen: 4950, sourceIds: ["mansion"] },
        { label: "工事費（新規）", yen: 26400, note: "1,100円×24か月の分割。フレッツ光からの転用・事業者変更（タイプ3）は工事費3,300円", sourceIds: ["mansion"] },
      ],
    },
    {
      id: "mansion-10g",
      name: "マンション 10ギガ",
      note: "対応設備のある建物だけ。光回線の開通後の月額（BIGLOBE・2年契約の例）",
      lines: [{ kind: "fixed", label: "ネットのご利用料金（プロバイダ料込み）", yen: 6380, sourceIds: ["mansion"] }, { ...ROUTER, sourceIds: ["mansion"] }, ...SETS],
      initial: [
        { label: "サービス登録料", yen: 4950, sourceIds: ["mansion"] },
        { label: "工事費（新規）", yen: 26400, note: "1,100円×24か月の分割。フレッツ光からの転用・事業者変更（タイプ3）は工事費3,300円", sourceIds: ["mansion"] },
      ],
    },
  ],
  inputs: [],
  assumptions: [
    "月額は au 公式の料金例（プロバイダ BIGLOBE・2年契約）の光回線の開通後の額。ほかのプロバイダや2年契約でないときの料金はプロバイダごとに違うので公式で確かめる。",
    "ハイブリッドホームルーターのレンタルは申し込み必須なので、月の料金に入れている。",
    "初期費用相当額割引：新規の工事費と同じ額（戸建て1,650円・マンション1,100円）を、開通の翌月から最大24か月、ネットの月額から引く。途中で解約すると割引は続かない。終わる日は公式に書かれていない（2026-12-15確認）。転用・事業者変更（タイプ3）には使えない。",
    "フレッツ光からの転用・事業者変更（タイプ3）の初期費用は、サービス登録料4,950円＋工事費3,300円（公式）。",
    "2年契約は2年ごとの自動更新で、更新の3か月以外の解約・プラン変更は契約解除料3,102円。法人名義では申し込めない（公式）。",
    "光回線の開通前は5G通信で使え、その間の料金は「ひかり準備割」などで変わる。ここでは開通後の毎月の料金で比べている。",
  ],
  excluded: [
    "Wi-Fiパック（電話含む）770円/月・電話・オプションは入れていない（今の料金からも電話・オプションを外して比べる）。",
    "Wi-Fiパックデビュー割・でんきセット割（Wi-Fiパックの料金から引く割引）・ひかり準備割は、期間が限られるか Wi-Fiパックが前提なので入れていない。",
    "乗りかえスタートサポート特典（他社の違約金などを au PAY 残高で還元）は、額がお店ごとに違うので入れていない。",
    "土日祝の工事の追加料金や、建物に合わせた追加の工事費は入れていない。",
  ],
  sources: [
    { id: "home", label: "auひかりプラス ホーム 料金・初期費用（au 公式）", url: "https://www.au.com/internet/auhikari_plus-home/", checkedDate: D },
    { id: "mansion", label: "auひかりプラス マンション 料金・初期費用（au 公式）", url: "https://www.au.com/internet/auhikari_plus-mansion/", checkedDate: D },
    { id: "smartvalue", label: "auスマートバリュー（au 公式）", url: "https://www.au.com/mobile/charge/charge-discount/smartvalue/", checkedDate: D },
    { id: "uq", label: "UQ mobile 自宅セット割（UQ 公式）", url: "https://www.uqwimax.jp/mobile/newplan/setwari/jitaku/", checkedDate: D },
  ],
};
