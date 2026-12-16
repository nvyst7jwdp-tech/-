import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "メガ・エッグは中国地方の独自の光。戸建て1ギガは2年まで5,170円（税込）、中国電力の電気とのセットで550円引き",
  groups: [
    {
      title: "料金（光ベーシック［ホーム］戸建て・税込）",
      rows: [
        { label: "基本料金", value: "5,720円/月（税込）", sourceIds: ["home"] },
        { label: "新規加入割引［2年間］", value: "2年目まで550円/月引きで5,170円/月（自動で適用）。3年目以降（25か月目から）は5,720円/月", sourceIds: ["home"] },
        { label: "メガ・エッグ でんき割プラス", value: "中国電力の対象の電気とセットでネット料金を550円/月引き（申しこみが必要）。2年目までは合計4,620円/月", sourceIds: ["home"] },
        { label: "でんき割プラスの条件", value: "メガ・エッグと中国電力の電気の契約名義と利用場所が同じであること。電気の契約1つにつきメガ・エッグ1契約", sourceIds: ["home"] },
        { label: "月の途中の開始・解約", value: "原則として日割り", sourceIds: ["home"] },
        { label: "税の表示", value: "記載の料金は特に記載のない限り税込", sourceIds: ["home"] },
      ],
    },
    {
      title: "初期費用・工事（税込）",
      rows: [
        { label: "契約事務手数料", value: "3,300円", sourceIds: ["home"] },
        { label: "標準工事費", value: "38,500円（初月2,200円＋1,650円/月×22か月）", sourceIds: ["home"] },
        { label: "新規加入割引［標準工事費相当］", value: "工事費の分割と同じ額を開通月の翌月から最大23か月割り引き、実質無料（申しこみと条件あり）", sourceIds: ["home"] },
        { label: "工事費の割引が止まるとき", value: "日割りなど満額の請求でない月は割引できない。途中で解約すると割引は解約の前月まで", sourceIds: ["home"] },
        { label: "分割中の解約", value: "原則として残りを一括で払う", sourceIds: ["home"] },
        { label: "土日休日の工事", value: "土日休日工事派遣費3,300円（一括払い。年末年始も含む）", sourceIds: ["home"] },
      ],
    },
    {
      title: "契約・解約",
      rows: [
        { label: "契約期間", value: "2年間を単位に自動更新", sourceIds: ["home"] },
        { label: "解約金", value: "2年契約の期間中に解約・契約変更すると、更新期間中を除き原則として割引前の基本料金1か月分", sourceIds: ["home"] },
        { label: "解約金の減額", value: "新規加入割引［2年間］やでんき割プラスを使っている人は減額の対象", sourceIds: ["home"] },
        { label: "引っ越し", value: "メガ・エッグを続けて使うなら解約金はいらない", sourceIds: ["home"] },
      ],
    },
    {
      title: "Web特典（予告なく変わる）",
      rows: [
        { label: "基本料金", value: "公式サイトから光ベーシックを申しこむと基本料金が最大3か月無料（初月は日割りで無料）", sourceIds: ["home"] },
        { label: "他社の解約金", value: "他社の契約解除料・撤去費用・機器の残りを最大50,000円まで支援（キャッシュバック）", sourceIds: ["home"] },
        { label: "開通後のキャッシュバック", value: "10,000円", sourceIds: ["home"] },
        { label: "対象外", value: "今メガ・エッグを使っている（同じ世帯で別名義も含む）・過去に解約した人", sourceIds: ["home"] },
      ],
    },
    {
      title: "しくみ・始め方",
      rows: [
        { label: "設備", value: "中国地方に敷いた光ファイバーで、家からインターネットの接続点まで自社の設備", sourceIds: ["net"] },
        { label: "最大の速さ", value: "1Gbps（技術規格上の最大値。1ギガは物件によって提供できないことがある）。10ギガのコースもある", sourceIds: ["home"] },
        { label: "開通までの目安", value: "申しこみから1〜2か月程度。年末年始・GW・引っ越しの多い時期はもっとかかることがある", sourceIds: ["home"] },
        { label: "開通工事", value: "立ち会いが必要。他社の解約は自分で手続きする", sourceIds: ["home"] },
        { label: "法人向け", value: "「メガ・エッグ ビジネス」（最大100Mbps、固定IPのプランもある）", sourceIds: ["office"] },
      ],
    },
  ],
  toConfirm: [
    "メガ・エッグ ビジネスの料金：今回のページに金額の記載がなかったため、法人窓口で確かめる。",
    "お店の住所が提供エリアか：住所・建物ごとに決まるため、公式のエリア確認で確かめる。",
    "10ギガ・集合住宅の料金：今回は戸建ての光ベーシックを確かめたため。",
    "Web特典の締め切り：「予告なく変更・終了」とあり期間の記載がないため、申しこむ日に確かめる。",
  ],
  sources: [
    { id: "home", label: "メガ・エッグ 光ベーシック［ホーム］（公式）", url: "https://www.megaegg.jp/service/fiber/home/", checkedDate: "2026-12-15" },
    { id: "net", label: "メガ・エッグ ネットワークについて（公式）", url: "https://www.megaegg.jp/about/network/", checkedDate: "2026-12-15" },
    { id: "office", label: "メガ・エッグ ビジネス（公式）", url: "https://www.megaegg.jp/service/other/office/", checkedDate: "2026-12-15" },
  ],
};
