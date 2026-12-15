import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "home 5Gは工事なしのホームルーター。月額5,280円（税込）で、登録した住所でしか使えない",
  groups: [
    {
      title: "料金（税込）",
      rows: [
        { label: "home 5G プラン", value: "4,800円（税込5,280円）/月。データ量は無制限", sourceIds: ["top"] },
        { label: "そのほかにかかるもの", value: "専用端末の代金、1契約ごとのブロードバンドユニバーサルサービス料", sourceIds: ["top"] },
        { label: "契約事務手数料", value: "ドコモショップ・量販店などは4,950円（税込）、ドコモオンラインショップは無料", sourceIds: ["top", "charge"] },
        { label: "HR03の端末代金", value: "95,040円（税込）。月々サポートで1,815円/月（税込）を割引、合計87,120円（税込）", sourceIds: ["hr03"] },
        { label: "月々サポートの条件", value: "home 5G プランの新規契約が条件。端末を買った翌月から最大48か月、月額から割引。解約すると割引も終わる", sourceIds: ["top"] },
        { label: "HR02", value: "月々サポートの適用で端末代金が実質負担金0円と案内（実質負担金とは別に事務手数料などがかかる）", sourceIds: ["top"] },
      ],
    },
    {
      title: "セット割",
      rows: [
        { label: "home 5G セット割", value: "同じ「ファミリー割引」グループのドコモのスマホの月額から最大1,210円/月（税込）割引。手続きはいらない", sourceIds: ["set", "charge"] },
        { label: "割引額のちがい", value: "ドコモ MAX・ドコモ ポイ活 MAX・ドコモ mini などは1,210円、eximo・irumo（3GB/6GB/9GB）などは1,100円、5Gギガライト（1GB超〜3GB）は550円（いずれも税込/月）", sourceIds: ["set"] },
        { label: "対象外", value: "ahamo、irumo（0.5GB）、はじめてスマホプランなど", sourceIds: ["set"] },
        { label: "ドコモ光と両方あるとき", value: "同じグループに「ドコモ光」と「home 5G プラン」が両方あると「ドコモ光セット割」が適用される", sourceIds: ["charge"] },
      ],
    },
    {
      title: "契約・解約",
      rows: [
        { label: "1年以内の解約", value: "2025年7月1日以降の新規契約は、1年以内に解約すると契約解除料1,100円（税込）。月額1,100円以下のプランは月額と同じ額", sourceIds: ["cancel"] },
        { label: "ドコモ光へ移るとき", value: "home 5Gから「ドコモ光 1ギガ（2年定期契約）」への移行でdポイント20,000pt進呈のキャンペーンを案内", sourceIds: ["cancel"] },
        { label: "他社ホームルーターからの乗りかえ", value: "他社の解約金・端末残債のうちdポイント（期間・用途限定）最大22,000ptプレゼント", sourceIds: ["top", "charge"] },
      ],
    },
    {
      title: "しくみ・使える条件",
      rows: [
        { label: "工事", value: "回線工事はいらない。コンセントに挿すだけ", sourceIds: ["top"] },
        { label: "使える場所", value: "登録した設置場所の住所以外では使えない。住所で提供エリアを確かめる", sourceIds: ["top", "flow"] },
        { label: "速さが落ちることがある", value: "混雑する時間帯や、直近3日間のデータ量が特に多い人は遅くなることがある", sourceIds: ["top"] },
        { label: "5G", value: "5G通信は5Gエリア内に限る。速さは設置場所の電波の状況による", sourceIds: ["top"] },
        { label: "つなげる台数（HR03・HR02）", value: "Wi-Fi 64台・有線LAN 2台", sourceIds: ["top", "hr03"] },
        { label: "HR03の最大の速さ", value: "5G SA 下り4.8Gbps／上り286Mbps（規格上の最大）", sourceIds: ["hr03"] },
        { label: "オンラインで買ったとき", value: "使い始める前に「開通の手続き」が必要", sourceIds: ["flow"] },
      ],
    },
  ],
  toConfirm: [
    "お店・法人名義で契約できるか、法人の料金：今回は個人向けのページを確かめたため。",
    "お店の住所で5Gが入るか：住所ごとに違うため、公式の住所検索とエリアマップで確かめる。",
    "キャンペーン（dポイントの進呈）の期間：ページに締め切りの記載がなかったため、申しこむ日に確かめる。",
  ],
  sources: [
    { id: "top", label: "home 5G トップ（公式）", url: "https://www.docomo.ne.jp/home_5g/", checkedDate: "2026-12-15" },
    { id: "charge", label: "home 5G 料金・割引（公式）", url: "https://www.docomo.ne.jp/home_5g/charge/", checkedDate: "2026-12-15" },
    { id: "set", label: "home 5G セット割（公式）", url: "https://www.docomo.ne.jp/charge/home_5g_set/", checkedDate: "2026-12-15" },
    { id: "cancel", label: "home 5G 解約について（公式）", url: "https://www.docomo.ne.jp/home_5g/cancellation/", checkedDate: "2026-12-15" },
    { id: "hr03", label: "home 5G HR03（公式）", url: "https://www.docomo.ne.jp/home_5g/hr03/", checkedDate: "2026-12-15" },
    { id: "flow", label: "home 5G ご利用開始までの流れ（公式）", url: "https://www.docomo.ne.jp/home_5g/flow/", checkedDate: "2026-12-15" },
  ],
};
