import type { SimModel } from "../simTypes";

export const MODEL: SimModel = {
  productId: "prod-9-1",
  currentLabel: "今の携帯の月の料金（全部の回線）",
  currentDefault: 25000,
  currentHelp:
    "今の請求書の、全部の回線の基本料・データ・通話定額の合計（税込）。端末代の分割払い・話した分の通話料・オプション・ユニバーサルサービス料は外して入れる",
  planLabel: "料金プラン",
  plans: [
    {
      id: "teigaku",
      name: "テイガク無制限（データ無制限）",
      note: "基本プラン（音声）980円＋データテイガク無制限6,300円（税抜）。直近30日で300GBをこえると最大4.5Mbpsに制御",
      lines: [
        { kind: "per", label: "テイガク無制限（1回線）", input: "lines", yen: 8008, sourceIds: ["teigaku"] },
        { kind: "per", label: "準定額オプション＋（1回5分以内の国内通話が無料）", input: "semi", yen: 880, sourceIds: ["tsuwa"] },
        { kind: "per", label: "定額オプション＋（24時間国内通話が無料）", input: "full", yen: 1980, sourceIds: ["tsuwa"] },
      ],
    },
    {
      id: "minifit-2",
      name: "ミニフィット2（2GBまで）",
      note: "使ったデータが2GBまでの月。基本プラン（音声）980円＋データプランミニフィット2 3,800円（税抜）",
      lines: [
        { kind: "per", label: "ミニフィット2・2GBまで（1回線）", input: "lines", yen: 5258, sourceIds: ["minifit"] },
        { kind: "per", label: "準定額オプション＋（1回5分以内の国内通話が無料）", input: "semi", yen: 880, sourceIds: ["tsuwa"] },
        { kind: "per", label: "定額オプション＋（24時間国内通話が無料）", input: "full", yen: 1980, sourceIds: ["tsuwa"] },
      ],
    },
    {
      id: "minifit-5",
      name: "ミニフィット2（2GBをこえて5GBまで）",
      note: "使ったデータが2GBをこえて5GBまでの月（月額利用料5,780円・税抜）",
      lines: [
        { kind: "per", label: "ミニフィット2・5GBまで（1回線）", input: "lines", yen: 6358, sourceIds: ["minifit"] },
        { kind: "per", label: "準定額オプション＋（1回5分以内の国内通話が無料）", input: "semi", yen: 880, sourceIds: ["tsuwa"] },
        { kind: "per", label: "定額オプション＋（24時間国内通話が無料）", input: "full", yen: 1980, sourceIds: ["tsuwa"] },
      ],
    },
    {
      id: "keitai",
      name: "ケータイ通話プラン（ガラケーで通話だけ）",
      lines: [
        { kind: "per", label: "ケータイ通話プラン（1回線）", input: "lines", yen: 1078, sourceIds: ["keitai"] },
        { kind: "per", label: "準定額オプション＋（1回5分以内の国内通話が無料）", input: "semi", yen: 880, sourceIds: ["keitai"] },
        { kind: "per", label: "定額オプション＋（24時間国内通話が無料）", input: "full", yen: 1980, sourceIds: ["keitai"] },
      ],
    },
    {
      id: "keitai-100",
      name: "ケータイ100MBプラン（ガラケーで通話＋少しのデータ）",
      lines: [
        { kind: "per", label: "ケータイ100MBプラン（1回線）", input: "lines", yen: 1518, sourceIds: ["keitai"] },
        { kind: "per", label: "準定額オプション＋（1回5分以内の国内通話が無料）", input: "semi", yen: 880, sourceIds: ["keitai"] },
        { kind: "per", label: "定額オプション＋（24時間国内通話が無料）", input: "full", yen: 1980, sourceIds: ["keitai"] },
      ],
    },
  ],
  inputs: [
    { id: "lines", label: "回線の数", unit: "回線", default: 3, min: 1, max: 100, step: 1 },
    { id: "semi", label: "準定額オプション＋を付ける回線", unit: "回線", default: 0, min: 0, max: 100, step: 1, help: "短い電話が多い回線。回線の数より多くしない" },
    { id: "full", label: "定額オプション＋を付ける回線", unit: "回線", default: 0, min: 0, max: 100, step: 1, help: "長い電話が多い回線。準定額と同じ回線には付けない" },
  ],
  assumptions: [
    "公式の金額は税抜なので、10%の消費税を足して税込に直した（例：テイガク無制限 7,280円→8,008円）",
    "どの回線も同じプランにしたときの月の料金。プランを回線ごとに分けるときは、回線の数を分けて2回試算する",
    "ミニフィット2は使ったデータの量で月の額が変わる（2GBまで・5GBまで）。よく使う月に合わせて選ぶ",
    "2026年7月1日以降の新規・のりかえは、回線の提供開始月から12か月以内に解約すると契約解除料1,000円（税抜）がかかる",
  ],
  excluded: [
    "端末代（機種で変わり、見積もりで決まる）",
    "契約事務手数料（公式に新規4,950円・のりかえ4,500円と書かれているが、税込か税抜かの書き方がそろっていないので入れていない）",
    "話した分の通話料（20円〈税抜〉／30秒。使い方で変わる）・SMSの送信料",
    "ユニバーサルサービス料・電話リレーサービス料・端末のレンタル料・保守パック",
  ],
  sources: [
    { id: "teigaku", label: "テイガク無制限（ソフトバンク法人 公式）", url: "https://www.softbank.jp/business/service/mobile/price-plan/teigaku-unlimited", checkedDate: "2026-12-15" },
    { id: "minifit", label: "ミニフィット2（ソフトバンク法人 公式）", url: "https://www.softbank.jp/business/service/mobile/price-plan/minifit-plan2", checkedDate: "2026-12-15" },
    { id: "keitai", label: "ケータイ通話プラン・ケータイ100MBプラン（ソフトバンク法人 公式）", url: "https://www.softbank.jp/business/service/mobile/price-plan/keitai-tuuwa-100m-plan", checkedDate: "2026-12-15" },
    { id: "tsuwa", label: "基本プラン（音声）・通話オプション（ソフトバンク法人 公式）", url: "https://www.softbank.jp/business/service/mobile/price-plan/tsuwakihon-plan", checkedDate: "2026-12-15" },
  ],
};
