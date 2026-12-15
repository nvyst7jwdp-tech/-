import type { SimModel } from "../simTypes";

const DATE = "2026-12-15";

const AU_SET =
  "au のスマホが対象のプラン（auバリューリンクプランなど）のとき。スマホ1回線ぶんで、スマホの料金から引かれる。U18バリュープランは550円。申し込みが別に要る";

export const MODEL: SimModel = {
  productId: "prod-4-19",
  currentLabel: "今の月のネット代（回線＋プロバイダ）",
  currentDefault: 5500,
  currentHelp:
    "今の請求書の、ネットの月の合計（税込）。光回線なら回線とプロバイダを足す。ホームルーターやモバイルWi-Fiなら端末代・レンタル代も入れたままでよい（じたくWi-Fiの月額も機器のレンタル代込み）。電話・オプションは入れない",
  planLabel: "契約の形",
  plans: [
    {
      id: "auto",
      name: "自動更新あり（3年ごと）",
      note: "コミュファじたくWi-Fi by au 5G。工事はいらない",
      lines: [
        { kind: "fixed", label: "月額料金（宅内機器のレンタル858円込み）", yen: 5170, sourceIds: ["jitaku"] },
        {
          kind: "discount",
          label: "U29割引 または 光セット割引",
          yen: 330,
          optional: true,
          condition: "契約する人が29歳以下（利用した月の末で判定）か、コミュファ光の固定回線とセット（申し込みが別に要る）のとき。2つは一緒に使えない（どちらか1つ）",
          sourceIds: ["jitaku"],
        },
        { kind: "discount", label: "auスマートバリュー（スマホ1回線ぶん）", yen: 1100, optional: true, condition: AU_SET, sourceIds: ["smartvalue"] },
      ],
      initial: [{ label: "契約事務手数料", yen: 5500, sourceIds: ["jitaku"] }],
    },
    {
      id: "free",
      name: "自動更新なし",
      note: "コミュファじたくWi-Fi by au 5G。工事はいらない。契約解除料はかからない",
      lines: [
        { kind: "fixed", label: "月額料金（宅内機器のレンタル858円込み）", yen: 5500, sourceIds: ["jitaku"] },
        { kind: "discount", label: "auスマートバリュー（スマホ1回線ぶん）", yen: 1100, optional: true, condition: AU_SET, sourceIds: ["smartvalue"] },
      ],
      initial: [{ label: "契約事務手数料", yen: 5500, sourceIds: ["jitaku"] }],
    },
  ],
  inputs: [],
  assumptions: [
    "金額はコミュファ光の公式ページの税込の額。月額は宅内機器（ホームルーター）のレンタル代858円込み。データの量は無制限（混む時間に速さを抑えることがある）",
    "自動更新ありの5,170円は3年目からの額。じたくWi-Fi2年間割引キャンペーン（終わる日は公式に書かれていない。2026-12-15確認）で、はじめの2年間は月3,580円になるが、試算には入れていない",
    "じたくWi-Fi事務手数料24カ月割（2026年12月1日から・終わる日は未定）は、条件に合えば月230円を24か月（最大5,520円）月額から引く。試算には入れていない",
    "自動更新ありは3年ごとの契約で、更新の期間（満了月とその次の2か月）以外にやめると、1か月分の月額が契約解除料としてかかる",
    "auスマートバリューはネットの料金ではなくスマホの料金から引かれる。スマホが何台もあるときは台数ぶん引かれるが、この試算は1回線ぶんだけ",
  ],
  excluded: [
    "Netflixパック・オプションは入れていない（今の料金からも外して比べる）",
    "UQ mobile 自宅セット割は、UQ の公式の対象一覧にじたくWi-Fiの名前がなく確かめられないので入れていない",
    "じたくWi-Fi乗りかえキャンペーン2（今の会社の契約解除料・撤去工事費に当たる分を最大50,000円分還元。2026年5月1日から・終わる日は未定）は、額がお店ごとに違うので入れていない",
    "ブロードバンドユニバーサルサービス料は、見直しで変わるので入れていない",
  ],
  sources: [
    { id: "jitaku", label: "コミュファじたくWi-Fi by au 5G（コミュファ光 公式）", url: "https://www.commufa.jp/services/information_jitakuwifi/", checkedDate: DATE },
    { id: "smartvalue", label: "au公式 auスマートバリュー", url: "https://www.au.com/mobile/charge/charge-discount/smartvalue/", checkedDate: DATE },
  ],
};
