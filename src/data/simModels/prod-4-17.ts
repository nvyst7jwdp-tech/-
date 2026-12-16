import type { SimLine, SimModel, SimPlan } from "../simTypes";

const DATE = "2026-12-15";

const SB_SET =
  "ソフトバンクのスマホでペイトク2・テイガク無制限に入っているとき。光の側に指定のオプション（月550円から。この試算には入れていない）の申し込みが要る。スマホ1回線ぶんで、スマホの料金から引かれる。ワイモバイルの割引とはどちらか一方";
const YM_SET =
  "ワイモバイルのスマホでシンプル2 M/L・シンプル3に入っているとき。光の側に指定のオプション（月550円から。この試算には入れていない）の申し込みが要る。スマホ1回線ぶんで、スマホの料金から引かれる。ソフトバンクの割引とはどちらか一方";

const SETS: SimLine[] = [
  { kind: "discount", label: "おうち割 光セット（ソフトバンク）", yen: 1100, optional: true, condition: SB_SET, sourceIds: ["price"] },
  { kind: "discount", label: "おうち割 光セット（A）（ワイモバイル）", yen: 1650, optional: true, condition: YM_SET, sourceIds: ["price"] },
];

const FEE = { label: "契約事務手数料", yen: 4950, sourceIds: ["price"] };
const KOJI = {
  label: "開通工事費（新規・立ち会いあり）",
  yen: 47520,
  note: "2026年6月1日以降の申し込み。光ファイバーが入っているマンションなど立ち会いのいらない工事は5,280円",
  sourceIds: ["price"],
};

function plan(id: string, name: string, note: string, label: string, yen: number, switching: boolean): SimPlan {
  return {
    id,
    name,
    note,
    lines: [{ kind: "fixed", label, yen, sourceIds: ["price"] }, ...SETS],
    initial: switching
      ? [FEE, { label: "開通工事費（転用・事業者変更）", yen: 0, note: "フレッツ光・光コラボからの切り替えは工事がいらない", sourceIds: ["price"] }]
      : [FEE, KOJI],
  };
}

export const MODEL: SimModel = {
  productId: "prod-4-17",
  currentLabel: "今の月のネット代（回線＋プロバイダ）",
  currentDefault: 6000,
  currentHelp:
    "今の請求書の、回線とプロバイダの月の合計（税込）。プロバイダが別の請求なら、それも足す。電話・オプション・機器のレンタル代・工事費の分割の残りは入れない",
  planLabel: "住まいの形・速さ・申し込みの形",
  plans: [
    plan("house-new", "戸建て 1ギガ（新規・2年自動更新）", "SoftBank 光＋ ファミリー（1ギガ、（S）は2.5ギガも同じ額）", "基本料金（ファミリー・2年自動更新）", 6050, false),
    plan("mansion-new", "マンション 1ギガ（新規・2年自動更新）", "SoftBank 光＋ マンション（（S）は集合住宅の提供なし）", "基本料金（マンション・2年自動更新）", 4510, false),
    plan("house-switch", "戸建て 1ギガ（転用・事業者変更・2年自動更新）", "フレッツ光・光コラボからの切り替え", "基本料金（ファミリー・2年自動更新）", 6050, true),
    plan("mansion-switch", "マンション 1ギガ（転用・事業者変更・2年自動更新）", "フレッツ光・光コラボからの切り替え", "基本料金（マンション・2年自動更新）", 4510, true),
    plan("house-free", "戸建て 1ギガ（新規・自動更新なし）", "解除料はかからない。工事費割引・2ねんメガ得割は対象外", "基本料金（ファミリー・自動更新なし）", 7260, false),
    plan("mansion-free", "マンション 1ギガ（新規・自動更新なし）", "解除料はかからない。工事費割引・2ねんメガ得割は対象外", "基本料金（マンション・自動更新なし）", 5720, false),
    {
      id: "10g",
      name: "10ギガ 戸建て・マンション（2年自動更新）",
      note: "一部のエリア。フレッツ光・光コラボからでも新規の契約になり、立ち会いの工事が要る",
      lines: [
        { kind: "fixed", label: "基本料金（10ギガ・2年自動更新）", yen: 6380, sourceIds: ["price"] },
        { kind: "fixed", label: "ホームゲートウェイ（S）（10ギガで必ず要る機器）", yen: 550, sourceIds: ["price"] },
        ...SETS,
      ],
      initial: [FEE, KOJI],
    },
  ],
  inputs: [],
  assumptions: [
    "月額は SoftBank 光＋ の料金ページの税込の額（2026年12月1日の改定のあと）。プロバイダの料金は基本料金に入っている",
    "2年自動更新プランは、更新の月（満了月とその次の2か月）以外にやめると、月額と同じくらいの解除料がかかる",
    "工事費は2026年6月1日以降の申し込みの額。一括のほか24回の分割（月1,980円）も選べる。土日休日の工事は3,300円が加わる",
    "新規お申し込みで回線工事費割引キャンペーン（2026年6月1日から・終わる日は公式に書かれていない。2026-12-15確認）：工事費47,520円なら月1,980円×24か月、5,280円なら月1,320円×4か月を、課金の7か月目から月額から引く。転用・事業者変更・自動更新なしプランは対象外。条件があるので試算には入れていない",
    "2ねんメガ得割（2026年12月1日から・終わる日は公式に書かれていない）は、ほかの会社のネットから乗り換えるなどの条件で24か月 月額から引く（額は払い方・おうち割で違う）。試算には入れていない",
    "おうち割はネットの料金ではなくスマホの料金から引かれる。スマホが何台もあるときは台数ぶん引かれるが、この試算は1回線ぶんだけ",
  ],
  excluded: [
    "ホワイト光電話・BBフォン・Wi-Fiマルチパック・光BBユニットのレンタルなどのオプションは入れていない（今の料金からも外して比べる）",
    "BBユニバーサルサービス料は、見直しで変わるので入れていない",
    "テレビとセットの5年自動更新プラン・Netflixパックは入れていない",
    "今の会社の解約金・工事費の残りは、会社や契約によって違うので入れていない",
  ],
  sources: [
    { id: "price", label: "SoftBank 光＋ 料金（月額費用・初期費用・おうち割）公式", url: "https://www.softbank.jp/internet/sbhikari/price/", checkedDate: DATE },
  ],
};
