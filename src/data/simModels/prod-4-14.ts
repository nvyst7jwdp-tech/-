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
      { label: "契約事務手数料（転用）", yen: 4950, note: "速さを変えない転用の代表例は工事料0円", sourceIds: ["charge", "tenyou"] },
    ],
  };
}

export const MODEL: SimModel = {
  productId: "prod-4-14",
  currentLabel: "今の月のネット代（回線＋プロバイダ）",
  currentDefault: 6000,
  currentHelp:
    "今のフレッツ光の回線と、プロバイダの月の合計（税込）。NTT とプロバイダの2つの請求を足す。電話・オプション・機器のレンタル代・工事費の分割の残りは入れない",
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
    "転用（フレッツ光からドコモ光へ）は、速さを変えない代表例で工事料0円、始める費用は事務手数料だけ。1ギガから10ギガに変えるときなどは工事料がかかる。土日休日の派遣工事は3,300円が加わる",
    "フレッツ光の初期工事料の分割の残りがあるときは、その残りがドコモから毎月分けて請求される（転用の翌々月から）。フレッツ光の割引サービスの中途解約金はかからない",
    "新規工事料特典・乗り換え特典は、どちらも転用は対象外",
    "ドコモ光セット割は、ネットの料金ではなくスマホの料金から引かれる。スマホが何台もあるときは台数ぶん引かれるが、この試算は1回線ぶんだけ",
    "10ギガは、GMOとくとくBB で使えるかをこの試算では確かめていないので入れていない",
  ],
  excluded: [
    "ドコモ光電話・オプション・Wi-Fiルーターなどの機器のレンタル代は入れていない（今の料金からも外して比べる）",
    "GMOとくとくBB の独自の特典（還元・ルーターなど）は、公式ページが開けず確かめられなかったので入れていない",
    "フレッツ光の工事費の分割の残りは、お店ごとに違うので入れていない",
  ],
  sources: [
    { id: "charge", label: "ドコモ光 料金プラン（月額料金・初期費用）公式", url: "https://www.docomo.ne.jp/internet/hikari/charge/", checkedDate: DATE },
    { id: "provider", label: "ドコモ光 プロバイダ一覧（タイプAに GMOとくとくBB）公式", url: "https://www.docomo.ne.jp/internet/hikari/provider_list/", checkedDate: DATE },
    { id: "tenyou", label: "ドコモ光 転用（フレッツ光からのきりかえ）公式", url: "https://www.docomo.ne.jp/internet/hikari/tenyou/", checkedDate: DATE },
    { id: "set", label: "ドコモ光セット割 公式", url: "https://www.docomo.ne.jp/charge/hikari_set/", checkedDate: DATE },
  ],
};
