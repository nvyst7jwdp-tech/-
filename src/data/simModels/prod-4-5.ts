import type { SimModel } from "../simTypes";

const SET_CONDITION =
  "家族（同じ「ファミリー割引」グループ）にドコモのスマホがあり、対象プラン（ドコモ MAX・ドコモ mini など）のとき。スマホ1回線ぶんで、スマホの料金から引かれる。eximo・irumo などは1,100円。ahamo・ahamo光は対象外。ペアなしの契約で使えるかは、申し込みの前にドコモで確かめる";

const DATE = "2026-12-15";

export const MODEL: SimModel = {
  productId: "prod-4-5",
  currentLabel: "今の月のネット代（回線＋プロバイダ）",
  currentDefault: 6000,
  currentHelp:
    "今の請求書の、回線とプロバイダの月の合計（税込）。プロバイダが別の請求なら、それも足す。電話・オプション・機器のレンタル代・工事費の分割の残りは入れない",
  planLabel: "住まいの形・速さ・契約の期間",
  plans: [
    {
      id: "house-1g",
      name: "戸建て 1ギガ（2年定期）",
      note: "OCN インターネット（タイプA・プロバイダ料金込み）",
      lines: [
        { kind: "fixed", label: "月額料金（1ギガ タイプA・2年定期）", yen: 5720, sourceIds: ["charge"] },
        { kind: "discount", label: "ドコモ光セット割（スマホ1回線ぶん）", yen: 1210, optional: true, condition: SET_CONDITION, sourceIds: ["set"] },
      ],
      initial: [
        { label: "契約事務手数料", yen: 4950, sourceIds: ["charge"] },
        { label: "工事料（新規・派遣工事あり・屋内配線あり）", yen: 28600, note: "屋内配線を新しく付けないときは18,260円、派遣工事なしで開通できるときは3,300円", sourceIds: ["charge", "construction"] },
      ],
    },
    {
      id: "mansion-1g",
      name: "マンション 1ギガ（2年定期）",
      note: "OCN インターネット（タイプA・プロバイダ料金込み）",
      lines: [
        { kind: "fixed", label: "月額料金（1ギガ タイプA・2年定期）", yen: 4400, sourceIds: ["charge"] },
        { kind: "discount", label: "ドコモ光セット割（スマホ1回線ぶん）", yen: 1210, optional: true, condition: SET_CONDITION, sourceIds: ["set"] },
      ],
      initial: [
        { label: "契約事務手数料", yen: 4950, sourceIds: ["charge"] },
        { label: "工事料（新規・派遣工事あり・屋内配線あり）", yen: 28600, note: "屋内配線を新しく付けないときは18,260円、派遣工事なしで開通できるときは3,300円", sourceIds: ["charge", "construction"] },
      ],
    },
    {
      id: "house-1g-free",
      name: "戸建て 1ギガ（定期契約なし）",
      note: "OCN インターネット（タイプA）。解約金はかからない",
      lines: [
        { kind: "fixed", label: "月額料金（1ギガ タイプA・定期契約なし）", yen: 7370, sourceIds: ["charge"] },
        { kind: "discount", label: "ドコモ光セット割（スマホ1回線ぶん）", yen: 1210, optional: true, condition: SET_CONDITION, sourceIds: ["set"] },
      ],
      initial: [
        { label: "契約事務手数料", yen: 4950, sourceIds: ["charge"] },
        { label: "工事料（新規・派遣工事あり・屋内配線あり）", yen: 28600, note: "屋内配線を新しく付けないときは18,260円、派遣工事なしで開通できるときは3,300円", sourceIds: ["charge", "construction"] },
      ],
    },
    {
      id: "mansion-1g-free",
      name: "マンション 1ギガ（定期契約なし）",
      note: "OCN インターネット（タイプA）。解約金はかからない",
      lines: [
        { kind: "fixed", label: "月額料金（1ギガ タイプA・定期契約なし）", yen: 5500, sourceIds: ["charge"] },
        { kind: "discount", label: "ドコモ光セット割（スマホ1回線ぶん）", yen: 1210, optional: true, condition: SET_CONDITION, sourceIds: ["set"] },
      ],
      initial: [
        { label: "契約事務手数料", yen: 4950, sourceIds: ["charge"] },
        { label: "工事料（新規・派遣工事あり・屋内配線あり）", yen: 28600, note: "屋内配線を新しく付けないときは18,260円、派遣工事なしで開通できるときは3,300円", sourceIds: ["charge", "construction"] },
      ],
    },
    {
      id: "10g",
      name: "10ギガ 戸建て・マンション（2年定期）",
      note: "OCN インターネット（10ギガ タイプA）。戸建て・マンションとも同じ額。使えるのは一部のエリア",
      lines: [
        { kind: "fixed", label: "月額料金（10ギガ タイプA・2年定期）", yen: 6380, sourceIds: ["charge"] },
        { kind: "discount", label: "ドコモ光セット割（スマホ1回線ぶん）", yen: 1210, optional: true, condition: SET_CONDITION, sourceIds: ["set"] },
      ],
      initial: [
        { label: "契約事務手数料", yen: 4950, sourceIds: ["charge"] },
        { label: "工事料（新規・代表例）", yen: 28600, sourceIds: ["charge"] },
      ],
    },
  ],
  inputs: [],
  assumptions: [
    "月額はドコモの料金ページの税込の額。プロバイダは OCN インターネット（タイプA）で、プロバイダの料金は月額に入っている。月額はペアの有無で変わらない",
    "2年定期は、更新の月以外にやめると解約金（戸建て5,500円・マンション4,180円）がかかる",
    "工事料は2026年6月1日以降の申し込みの代表例。土日休日の派遣工事は3,300円が加わる。工事料は一括のほか分割（12回・24回）も選べる",
    "新規工事料特典（2025年4月1日から・終わる日は公式に書かれていない。2026-12-15確認）は、円の値引きではなく、工事料に当たるdポイント（期間・用途限定）を利用開始の7か月後から24か月に分けて付与するもの。試算の始める費用からは引いていない",
    "10ギガの「1年まるっと割」（新規で基本料金が最大12か月 月額2,970円。2026年12月1日から・終わる時期は未定。ルーターの利用料は別など条件あり）は試算に入れていない",
    "ドコモ光セット割は、ネットの料金ではなくスマホの料金から引かれる。スマホが何台もあるときは台数ぶん引かれるが、この試算は1回線ぶんだけ",
  ],
  excluded: [
    "ドコモ光電話・オプション・Wi-Fiルーターなどの機器のレンタル代は入れていない（今の料金からも外して比べる）",
    "OCN インターネットの現金還元は、OCN のサイトか電話からの申し込みだけが対象で、ドコモの携帯の契約も条件のため入れていない",
    "新規工事料特典・乗り換え特典のdポイントは、円の値引きではないので入れていない",
    "今の会社の解約金・工事費の残りは、会社や契約によって違うので入れていない",
  ],
  sources: [
    { id: "charge", label: "ドコモ光 料金プラン（月額料金・初期費用）公式", url: "https://www.docomo.ne.jp/internet/hikari/charge/", checkedDate: DATE },
    { id: "construction", label: "ドコモ光 工事料分割払い（工事料）公式", url: "https://www.docomo.ne.jp/internet/hikari/construction_costs/", checkedDate: DATE },
    { id: "set", label: "ドコモ光セット割 公式", url: "https://www.docomo.ne.jp/charge/hikari_set/", checkedDate: DATE },
  ],
};
