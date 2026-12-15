import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "お店向けは「ソフトバンクでんき for Biz」（電気を売るのはSBパワー）。固定単価プランは3年契約で、更新期間以外の解約に契約解除料。",
  groups: [
    {
      title: "使える条件・対象",
      rows: [
        { label: "小売電気事業者", value: "ソフトバンクの子会社のSBパワー。手続きと請求はソフトバンクが行う", sourceIds: ["imp", "forbiz"] },
        { label: "店舗向けのサービス", value: "「ソフトバンクでんき for Biz」。飲食店・商店・事務所など。動力は契約電力が原則50kW未満", sourceIds: ["biz"] },
        { label: "高圧", value: "ビル・工場など法人向けの高圧電力サービスもある", sourceIds: ["biz"] },
        { label: "提供エリア（固定単価プラン）", value: "北陸電力エリアと離島は対象外", sourceIds: ["forbiz"] },
        { label: "提供エリア（完全市場連動プラン）", value: "北陸電力・沖縄電力エリアと離島は対象外", sourceIds: ["forbiz"] },
      ],
    },
    {
      title: "料金・手数料",
      rows: [
        { label: "プランの種類", value: "電力量料金の単価が固定のプランと、JEPXのスポット市場価格に連動して30分ごとに変わる「完全市場連動プラン」", sourceIds: ["forbiz"] },
        { label: "固定単価プランの料金", value: "基本料金・電力量料金・燃料費調整額・再エネ賦課金からなる（2026年6月1日以降の申し込みから）", sourceIds: ["forbiz"] },
        { label: "燃料費調整額の上限", value: "上限はない。今のプランより高くなる場合がある", sourceIds: ["imp"] },
        { label: "完全市場連動プランの注意", value: "市場価格が高くなると電気料金が高くなる可能性がある", sourceIds: ["forbiz"] },
        { label: "完全市場連動プランの解約", value: "解約手数料は0円", sourceIds: ["forbiz"] },
        { label: "切りかえ手数料", value: "かからない", sourceIds: ["forbiz"] },
        { label: "オール電化などのお店", value: "特別なプランの人は安くならない可能性がある", sourceIds: ["forbiz", "imp"] },
        { label: "おうち割 でんきセット（M）", value: "個人向け。おうちでんきとセットで、スマホなど1回線あたり24か月まで月110円、25か月目以降月55円を割引（税込総額から）。1契約10回線まで", sourceIds: ["ouchi"] },
      ],
    },
    {
      title: "契約・解約（for Biz 固定単価プラン・2026年7月1日以降の申し込み）",
      rows: [
        { label: "契約期間", value: "料金適用開始の月を1か月目として36か月目の末日まで（3年）。何もなければ同じ条件で更新", sourceIds: ["imp"] },
        { label: "契約更新期間", value: "契約期間満了日の月の翌月から2か月", sourceIds: ["imp"] },
        { label: "契約解除料", value: "更新期間以外の解約は、従量電灯（A・B・C）9,800円（税込）、低圧電力5,000円（税込）", sourceIds: ["imp"] },
        { label: "今の会社の注意", value: "今の電力会社から解約の精算金を請求されたり、ポイント・継続特典がなくなったりする場合がある", sourceIds: ["imp"] },
      ],
    },
    {
      title: "始め方・必要なもの",
      rows: [
        { label: "用意するもの", value: "検針票。今の加入プランを伝えると無料で料金を試算してくれる", sourceIds: ["forbiz"] },
        { label: "今の会社への連絡", value: "いらない。手続きはソフトバンクと今の電力会社・送配電会社で行う", sourceIds: ["forbiz"] },
        { label: "スマートメーター", value: "ないときは交換が必要。費用は原則無償。作業中に一時停電する可能性がある。立ち会いがいる場合もある", sourceIds: ["imp", "forbiz"] },
        { label: "請求", value: "モバイルなどほかのソフトバンクのサービスとまとめて一括請求にできる（別に申し込み）", sourceIds: ["forbiz"] },
        { label: "法人の窓口", value: "低圧法人サポートセンター 0800-888-8118（月〜金 9:00〜18:00）", sourceIds: ["forbiz"] },
      ],
    },
  ],
  notes: [
    { text: "公式の削減例（医療・福祉で年約130万円など）は業種別の事例で、お店ごとに結果は違う。", sourceIds: ["forbiz"] },
  ],
  toConfirm: [
    "for Biz のお店のエリアの単価（料金表がエリア別で、2026年11月1日に更新されている）。",
    "特約1年・特約2年プランの条件（別の重要事項説明書がある）。",
    "完全市場連動プランが合うか（昼に多く使うお店向けとされ、使い方で違う）。",
  ],
  sources: [
    { id: "biz", label: "法人向け電力サービス（ソフトバンク）", url: "https://www.softbank.jp/biz/services/others/energy/", checkedDate: "2026-12-15" },
    { id: "forbiz", label: "ソフトバンクでんき for Biz（ソフトバンク）", url: "https://www.softbank.jp/business/service/other/energy/sbdenki-forbiz", checkedDate: "2026-12-15" },
    { id: "imp", label: "ソフトバンクでんき for Biz［低圧］重要事項説明書（ソフトバンク）", url: "https://www.softbank.jp/business/service/other/energy/pdf/cidna-sbdenki-forbiz-flat-rate-important-matters.pdf", checkedDate: "2026-12-15" },
    { id: "ouchi", label: "おうち割 でんきセット(M) 提供条件書（ソフトバンク）", url: "https://www.softbank.jp/mobile/set/common/pdf/legal/spguide/campaigns/ouchiwari-denki-m.pdf", checkedDate: "2026-12-15" },
  ],
};
