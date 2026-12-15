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
      { label: "契約事務手数料（事業者変更）", yen: 4950, note: "速さを変えないなら工事はいらない（工事料なし）", sourceIds: ["collabo"] },
    ],
  };
}

export const MODEL: SimModel = {
  productId: "prod-4-10",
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
    "事業者変更（今の光コラボからドコモ光へ）は、速さを変えなければ工事はなく、始める費用は事務手数料だけ。速さを変えるなど工事がいるときは工事料が別にかかる",
    "ドコモ光 乗り換え特典（事業者変更も対象。今の会社の解約金などに当たるdポイント（期間・用途限定）を最大100,000ポイント。終わる日は公式に書かれていない。2026-12-15確認）は円の値引きではないので試算に入れていない。新規工事料特典は事業者変更は対象外",
    "ドコモ光セット割は、ネットの料金ではなくスマホの料金から引かれる。スマホが何台もあるときは台数ぶん引かれるが、この試算は1回線ぶんだけ",
    "10ギガは、GMOとくとくBB で使えるかをこの試算では確かめていないので入れていない",
  ],
  excluded: [
    "ドコモ光電話・オプション・Wi-Fiルーターなどの機器のレンタル代は入れていない（今の料金からも外して比べる）",
    "GMOとくとくBB の独自の特典（還元・ルーターなど）は、公式ページが開けず確かめられなかったので入れていない",
    "今の会社の解約金・工事費の残り・事業者変更承諾番号の発行手数料は、会社や契約によって違うので入れていない",
  ],
  sources: [
    { id: "charge", label: "ドコモ光 料金プラン（月額料金・初期費用）公式", url: "https://www.docomo.ne.jp/internet/hikari/charge/", checkedDate: DATE },
    { id: "provider", label: "ドコモ光 プロバイダ一覧（タイプAに GMOとくとくBB）公式", url: "https://www.docomo.ne.jp/internet/hikari/provider_list/", checkedDate: DATE },
    { id: "collabo", label: "ドコモ光 他社光サービスからのきりかえ（事業者変更）公式", url: "https://www.docomo.ne.jp/internet/hikari/collabo_change/", checkedDate: DATE },
    { id: "set", label: "ドコモ光セット割 公式", url: "https://www.docomo.ne.jp/charge/hikari_set/", checkedDate: DATE },
  ],
};
