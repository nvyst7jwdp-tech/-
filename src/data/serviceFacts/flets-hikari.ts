import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "フレッツ光は回線だけの契約。月額とは別にプロバイダ代と初期費用がかかり、東西で料金が違う",
  groups: [
    {
      title: "料金（NTT東日本・税込）",
      rows: [
        { label: "フレッツ 光クロス（戸建て・集合住宅）", value: "6,050円/月（税込）＋プロバイダ料金", sourceIds: ["east-price"] },
        { label: "フレッツ 光ネクスト ファミリー（ギガライン・ハイスピード）", value: "5,940円/月（税込）＋プロバイダ料金", sourceIds: ["east-price", "east-next"] },
        { label: "フレッツ 光ネクスト マンション", value: "プラン2 3,355円/月・プラン1 3,795円/月・ミニ 4,455円/月（税込）＋プロバイダ料金", sourceIds: ["east-price"] },
        { label: "マンションのプランの決まり方", value: "同じ建物で見込める契約数（ミニ4以上・プラン1は8以上・プラン2は16以上）などからNTT東日本が決める", sourceIds: ["east-price"] },
        { label: "そのほかにかかるもの", value: "1回線ごとにブロードバンドユニバーサルサービス料", sourceIds: ["east-price", "west-cross"] },
      ],
    },
    {
      title: "料金（NTT西日本・税込）",
      rows: [
        { label: "フレッツ 光クロス 基本料金", value: "6,930円/月（税込・割引なし）＋プロバイダ料金", sourceIds: ["west-cross"] },
        { label: "「光はじめ割クロス」適用時", value: "1・2年目 4,180円/月、3年目以降 5,720円/月（税込）＋プロバイダ料金。申しこみが必要", sourceIds: ["west-cross"] },
        { label: "光はじめ割クロスの解約金", value: "4,180円（割引期間の満了月とその翌月・翌々月以外に解約したとき）", sourceIds: ["west-cross"] },
        { label: "レンタルルーター（光クロス対応）", value: "550円/月（税込・オプション）", sourceIds: ["west-cross"] },
      ],
    },
    {
      title: "初期費用・工事",
      rows: [
        { label: "東：契約料", value: "880円（税込・1契約ごと）", sourceIds: ["east-next"] },
        { label: "東：光ネクスト戸建ての初期工事費", value: "22,000円（税込・NTT東日本のサイトから申しこみ、標準的な工事）。サイト以外からは23,100円。分割は初回3,300円＋779円×23回＋最終月783円", sourceIds: ["east-next"] },
        { label: "東：土日休日の工事", value: "3,300円（税込）が加わる", sourceIds: ["east-next"] },
        { label: "西：光クロス新規の初期費用（例）", value: "2027年3月31日まで22,880円、4月1日から28,380円（税込・公式サイトから）。公式サイト以外からは23,980円→29,480円", sourceIds: ["west-cross"] },
        { label: "西：光ネクストから光クロスへ", value: "0円（移行工事費割引。代表的な工事が対象で、ほかの工事費がかかることがある）", sourceIds: ["west-cross"] },
        { label: "工事費の改定", value: "東西とも2027年4月1日の申しこみ分から工事費を改定すると案内", sourceIds: ["east-next", "west-cross"] },
        { label: "分割中に解約したとき", value: "東：初期工事費の残りを一括で払う", sourceIds: ["east-next"] },
      ],
    },
    {
      title: "しくみ・仕様",
      rows: [
        { label: "最大の速さ", value: "光クロスは最大概ね10Gbps、光ネクスト ギガラインは最大概ね1Gbps（技術規格上の最大値で、実際の速さではない）", sourceIds: ["east-price"] },
        { label: "プロバイダ", value: "ネットを使うには対応するプロバイダとの契約が別に必要", sourceIds: ["east-price"] },
        { label: "セキュリティ対策ツール（西）", value: "光ネクストには標準で付くが、光クロスには含まれない", sourceIds: ["west-cross"] },
      ],
    },
    {
      title: "転用（光コラボへ乗りかえ）",
      rows: [
        { label: "転用とは", value: "新しい工事などをせずに、契約先をNTTから光コラボの会社に変える手続き", sourceIds: ["west-tenyou", "east-tenyou"] },
        { label: "転用承諾番号を受け取る人", value: "光コラボの会社や代理店ではなく、フレッツ光の契約者本人が手続きする（西）", sourceIds: ["west-tenyou"] },
        { label: "転用で起きること", value: "タイプ変更などがともなうとIDやひかり電話番号の変更・工事がありうる。プロバイダのコース変更が必要になることがある（東）", sourceIds: ["east-tenyou"] },
        { label: "料金が下がるとは限らない", value: "今の料金と新しい料金を比べて確かめる必要がある（西）。メールアドレスが使えなくなる・プロバイダの解除料がかかる場合がある", sourceIds: ["west-tenyou"] },
        { label: "フレッツ光へ戻すとき", value: "新規の契約になり、手数料などがかかる（東）", sourceIds: ["east-tenyou"] },
      ],
    },
  ],
  notes: [
    { text: "NTT西日本は、NTT西日本の名前を使って転用や転用承諾番号の取得をすすめる勧誘に注意をよびかけている。NTT西日本から転用をお願いすることはないとしている。", sourceIds: ["west-tenyou"] },
  ],
  toConfirm: [
    "プロバイダの月額料金：プロバイダごとに違うため（フレッツ光の料金に含まれない）。",
    "転用承諾番号の有効期間：NTT東日本・西日本の今回開いたページには日数の記載が見当たらなかったため、取得時の案内で確かめる。",
    "法人・お店名義の料金や工事：今回の出典は個人向けの案内のため、法人向けの窓口で確かめる。",
    "ユニバーサルサービス料の金額：回線単価の変更で見直されるため、その時点の公式の額を確かめる。",
  ],
  sources: [
    { id: "east-price", label: "NTT東日本 フレッツ光 プラン一覧（公式）", url: "https://flets.com/flets-hikari/priceplan/", checkedDate: "2026-12-15" },
    { id: "east-next", label: "NTT東日本 フレッツ 光ネクスト（公式）", url: "https://flets.com/flets-hikari/next/", checkedDate: "2026-12-15" },
    { id: "east-tenyou", label: "NTT東日本 転用のお手続き（公式）", url: "https://flets.com/tenyou/", checkedDate: "2026-12-15" },
    { id: "west-cross", label: "NTT西日本 フレッツ 光クロス（公式）", url: "https://flets-w.com/service/cross/", checkedDate: "2026-12-15" },
    { id: "west-tenyou", label: "NTT西日本 転用について（公式）", url: "https://flets-w.com/collabo/tenyou/", checkedDate: "2026-12-15" },
  ],
};
