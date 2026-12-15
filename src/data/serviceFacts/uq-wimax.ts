import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "UQ WiMAXは工事なしのホーム・モバイルルーター。ギガ放題プラスSは月5,280円（税込）で契約期間の条件なし",
  groups: [
    {
      title: "料金（税込）",
      rows: [
        { label: "ギガ放題プラスS", value: "5,280円/月（税込・割引前）。データ容量の制限なし（スタンダードモード）", sourceIds: ["plan", "s"] },
        { label: "WiMAX +5G割", value: "適用から13か月、682円/月を割引して4,598円/月（税込）。受付は2023年6月1日〜（終了時期未定）", sourceIds: ["plan", "s"] },
        { label: "ギガ放題プラスS Netflixパック", value: "WiMAX +5G割適用で6,083円/月（税込・13か月間）", sourceIds: ["plan"] },
        { label: "ハート割", value: "対象の人向けに月額4,860円/月（税込）。1名義で複数の契約はできない", sourceIds: ["s"] },
        { label: "ホームルーターとモバイルルーター", value: "どちらも基本料金は同じ", sourceIds: ["plan"] },
        { label: "そのほかにかかるもの", value: "登録料3,300円（税込）、機種代金、ユニバーサルサービス料・電話リレーサービス料など", sourceIds: ["s"] },
        { label: "月の途中の解約", value: "日割り", sourceIds: ["s"] },
      ],
    },
    {
      title: "契約",
      rows: [
        { label: "契約期間", value: "ギガ放題プラスS・Netflixパックは契約期間の条件なし", sourceIds: ["plan"] },
        { label: "古いプランの自動更新", value: "「UQ Flatツープラス」系は2024年1月1日以降の更新で、2年自動更新ありのプランへ自動で切りかわる", sourceIds: ["plan"] },
        { label: "割引が終わるとき", value: "割引期間中に対象外のプランへ変えたり解約したりすると、その月で割引終了", sourceIds: ["s"] },
      ],
    },
    {
      title: "しくみ・速さ",
      rows: [
        { label: "工事", value: "工事はいらない。ホームルーターはコンセントにさすだけ、プロバイダもいらない", sourceIds: ["plan"] },
        { label: "下りの最大速度", value: "4.2Gbps（ギガ放題プラスS・規格上の最大）。5G SAは一部のエリアで提供", sourceIds: ["plan"] },
        { label: "速度の制限", value: "一定期間に大量のデータ通信をすると、混雑する時間帯に速度を制限することがある。エリアの混雑でも制限することがある", sourceIds: ["plan", "s"] },
        { label: "プラスエリアモード", value: "au 5G／4G LTE も使うモード。オプション料1,100円/月（税込）で、月30GBを超えると月末まで送受信最大128kbps", sourceIds: ["s"] },
        { label: "グローバルIP", value: "ギガ放題プラスSでは「グローバルIPアドレスオプション」は使えない", sourceIds: ["s"] },
      ],
    },
    {
      title: "セット割（au・UQ mobile）",
      rows: [
        { label: "auスマートバリュー", value: "auのスマホの月額から550円か1,100円（税込）/月の割引（プランで違う）。「auスマートバリュー mine」は対象外", sourceIds: ["s"] },
        { label: "UQ mobile 自宅セット割 インターネットコース", value: "トクトクプラン2で1,100円/月（税込）割引など、プランで額が違う", sourceIds: ["s"] },
        { label: "セット割の回線数", value: "WiMAX 1回線につき au／UQ mobile 合計9回線まで。別姓・別住所は店頭で家族を証明する書類が必要", sourceIds: ["s"] },
        { label: "プラスエリアモードの料金", value: "auスマートバリューか自宅セット割の適用中は無料", sourceIds: ["s"] },
      ],
    },
  ],
  toConfirm: [
    "ホームルーターを登録した住所以外で使えるか：今回の公式ページでは記載を確かめられなかったため。",
    "端末の代金：機種と買う場所で違うため、公式の端末のページで確かめる。",
    "お店・法人名義の契約：個人向けの案内のため、法人の窓口で確かめる。",
    "お店の場所での電波：場所ごとに違うため、公式のエリアマップで確かめる。",
  ],
  sources: [
    { id: "plan", label: "UQ WiMAX 料金プラン一覧（公式）", url: "https://www.uqwimax.jp/wimax/plan/", checkedDate: "2026-12-15" },
    { id: "s", label: "UQ WiMAX ギガ放題プラスS（公式）", url: "https://www.uqwimax.jp/wimax/plan/gigahodai_plus_s/", checkedDate: "2026-12-15" },
  ],
};
