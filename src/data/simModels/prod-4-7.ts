import type { SimModel, SimPlan } from "../simTypes";

const DATE = "2026-12-15";

const SET_CONDITION =
  "ペア回線（ドコモ光と同じ名義）や家族（同じ「ファミリー割引」グループ）のドコモのスマホが対象プラン（ドコモ MAX・ドコモ mini など）のとき。スマホ1回線ぶんで、スマホの料金から引かれる。eximo・irumo などは1,100円。ahamo・ahamo光は対象外";

function plan(id: string, name: string, label: string, yen: number): SimPlan {
  return {
    id,
    name,
    note: "GMOとくとくBB（タイプA・プロバイダ料金込み）",
    lines: [
      { kind: "fixed", label, yen, sourceIds: ["charge", "provider"] },
      { kind: "discount", label: "ドコモ光セット割（スマホ1回線ぶん）", yen: 1210, optional: true, condition: SET_CONDITION, sourceIds: ["set"] },
    ],
    initial: [
      { label: "契約事務手数料", yen: 4950, sourceIds: ["charge"] },
      { label: "工事料（新規・派遣工事あり・屋内配線あり）", yen: 28600, note: "屋内配線を新しく付けないときは18,260円、派遣工事なしで開通できるときは3,300円", sourceIds: ["charge", "construction"] },
    ],
  };
}

export const MODEL: SimModel = {
  productId: "prod-4-7",
  currentLabel: "今の月のネット代（回線＋プロバイダ）",
  currentDefault: 6000,
  currentHelp:
    "今の請求書の、回線とプロバイダの月の合計（税込）。プロバイダが別の請求なら、それも足す。電話・オプション・機器のレンタル代・工事費の分割の残りは入れない",
  planLabel: "住まいの形・契約の期間",
  plans: [
    plan("house-1g", "戸建て 1ギガ（2年定期）", "月額料金（1ギガ タイプA・2年定期）", 5720),
    plan("mansion-1g", "マンション 1ギガ（2年定期）", "月額料金（1ギガ タイプA・2年定期）", 4400),
    plan("house-1g-free", "戸建て 1ギガ（定期契約なし）", "月額料金（1ギガ タイプA・定期契約なし）", 7370),
    plan("mansion-1g-free", "マンション 1ギガ（定期契約なし）", "月額料金（1ギガ タイプA・定期契約なし）", 5500),
  ],
  inputs: [],
  assumptions: [
    "月額はドコモの料金ページの税込の額。GMOとくとくBB はタイプAのプロバイダで、プロバイダの料金は月額に入っている。月額はペアの有無で変わらない",
    "2年定期は、更新の月以外にやめると解約金（戸建て5,500円・マンション4,180円）がかかる",
    "工事料は2026年6月1日以降の申し込みの代表例。土日休日の派遣工事は3,300円が加わる。工事料は一括のほか分割（12回・24回）も選べる",
    "新規工事料特典（2025年4月1日から・終わる日は公式に書かれていない。2026-12-15確認）は、円の値引きではなく、工事料に当たるdポイント（期間・用途限定）を利用開始の7か月後から24か月に分けて付与するもの（ペア回線に付与）。試算の始める費用からは引いていない",
    "ドコモ光セット割は、ネットの料金ではなくスマホの料金から引かれる。スマホが何台もあるときは台数ぶん引かれるが、この試算は1回線ぶんだけ",
    "10ギガは、GMOとくとくBB で使えるかをこの試算では確かめていないので入れていない",
  ],
  excluded: [
    "ドコモ光電話・オプション・Wi-Fiルーターなどの機器のレンタル代は入れていない（今の料金からも外して比べる）",
    "GMOとくとくBB の独自の特典（還元・ルーターなど）は、公式ページが開けず確かめられなかったので入れていない",
    "新規工事料特典・乗り換え特典のdポイントは、円の値引きではないので入れていない",
    "今の会社の解約金・工事費の残りは、会社や契約によって違うので入れていない",
  ],
  sources: [
    { id: "charge", label: "ドコモ光 料金プラン（月額料金・初期費用）公式", url: "https://www.docomo.ne.jp/internet/hikari/charge/", checkedDate: DATE },
    { id: "provider", label: "ドコモ光 プロバイダ一覧（タイプAに GMOとくとくBB）公式", url: "https://www.docomo.ne.jp/internet/hikari/provider_list/", checkedDate: DATE },
    { id: "construction", label: "ドコモ光 工事料分割払い（工事料）公式", url: "https://www.docomo.ne.jp/internet/hikari/construction_costs/", checkedDate: DATE },
    { id: "set", label: "ドコモ光セット割 公式", url: "https://www.docomo.ne.jp/charge/hikari_set/", checkedDate: DATE },
  ],
};
