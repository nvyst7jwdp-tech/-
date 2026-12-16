import type { SimModel } from "../simTypes";

const waterLine = {
  kind: "per" as const,
  label: "追加のお水（2本1セット2,160円＝1本1,080円）",
  input: "extraBottles",
  yen: 1080,
  sourceIds: ["corp"],
};

export const MODEL: SimModel = {
  productId: "prod-10-3",
  currentLabel: "今のウォーターサーバーの月の料金",
  currentDefault: 9000,
  currentHelp:
    "今のウォーターサーバーの月の合計（サーバーのレンタル料＋お水代、税込）。サーバーの電気代・支払いの手数料・送料は外して入れる",
  planLabel: "サーバーの機種",
  plans: [
    {
      id: "amadana-standard",
      name: "amadana スタンダードサーバー",
      lines: [{ kind: "fixed", label: "月額基本料金（サーバー1台＋お水12.5L×4本）", yen: 5280, sourceIds: ["corp"] }, waterLine],
      initial: [{ label: "初回登録事務手数料", yen: 3300, sourceIds: ["corp", "terms"] }],
    },
    {
      id: "slim4",
      name: "スリムサーバー4（ロングタイプ・ショートタイプ）",
      lines: [{ kind: "fixed", label: "月額基本料金（サーバー1台＋お水12.5L×4本）", yen: 5720, sourceIds: ["corp"] }, waterLine],
      initial: [{ label: "初回登録事務手数料", yen: 3300, sourceIds: ["corp", "terms"] }],
    },
    {
      id: "aura-famfit-grande",
      name: "AURA Water Server・famfit2・amadana グランデサーバー",
      lines: [{ kind: "fixed", label: "月額基本料金（サーバー1台＋お水12.5L×4本）", yen: 6160, sourceIds: ["corp"] }, waterLine],
      initial: [{ label: "初回登録事務手数料", yen: 3300, sourceIds: ["corp", "terms"] }],
    },
  ],
  inputs: [
    {
      id: "extraBottles",
      label: "4本をこえて使うお水（12.5Lボトル・1か月）",
      unit: "本",
      default: 0,
      min: 0,
      max: 40,
      step: 2,
      help: "毎月4本までは月額に込み。月に6本使うなら2。追加は2本1セットなので2本ずつ",
    },
  ],
  assumptions: [
    "法人プラン（法人格のある事業者向け）の公式の税込の額。お水は軽減税率8%",
    "月額基本料金にサーバー1台のレンタル料と、毎月お水2セット（12.5L×4本）が入っている。4本より少ない月も月額は同じ",
    "5本目からは追加注文1セット（12.5L×2本）2,160円で計算した（1本あたり1,080円）",
    "最低利用期間は2年。期間内に解約すると契約解除料15,000円（不課税）がかかる",
    "初めての設置1回の有料設置サービス（ふだん8,800円・税込）は法人プランでは無料なので、始める費用には入れていない",
  ],
  excluded: [
    "北海道・青森・秋田・岩手の追加送料（1セット220円・税込。沖縄県は法人プランの対象外）",
    "支払いの手数料（口座振替はサーバー1台220円〈税込〉／月、請求書払いは1枚330円〈税込〉、クレジットカードは無料）",
    "サーバーの電気代（使い方で変わり、公式に月の額が書かれていない）",
    "2台目からのサーバー（この試算はサーバー1台で計算している）",
  ],
  sources: [
    { id: "corp", label: "プレミアムウォーター 法人プラン（公式）", url: "https://premium-water.net/price/corporate-plan/", checkedDate: "2026-12-15" },
    { id: "terms", label: "PREMIUM WATER 法人プランご利用規約（公式・PDF）", url: "https://premium-water.net/page/wp-content/uploads/img/page/agreement/agreement_corporationplan.pdf", checkedDate: "2026-12-15" },
  ],
};
