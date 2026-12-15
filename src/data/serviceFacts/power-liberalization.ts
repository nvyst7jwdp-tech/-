import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "2016年4月から、お店も電気を買う会社を選べる。電線・停電のしやすさはどこと契約しても同じ。",
  groups: [
    {
      title: "制度・決まり",
      rows: [
        { label: "全面自由化の開始", value: "2016年4月1日から、家庭や商店を含むすべての消費者が電力会社や料金メニューを選べるようになった", sourceIds: ["what"] },
        { label: "それまでの流れ", value: "2000年3月に「特別高圧」（大きな工場・デパート・オフィスビル）、2004年4月・2005年4月に「高圧」（中小の工場・ビル）、2016年4月に「低圧」（家庭・商店）へ広がった", sourceIds: ["what"] },
        { label: "電気の仕事の分かれ方", value: "「発電」「送配電」「小売」の3つ。自由化後も送配電は国が許可した事業者が担う", sourceIds: ["jiyuka"] },
        { label: "小売電気事業者の登録", value: "電気を売る会社は電気事業法にもとづく登録が必要。登録された会社は資源エネルギー庁が公表している", sourceIds: ["faq"] },
        { label: "書面での説明", value: "小売電気事業者には、料金など供給条件を書面で説明する義務がある。契約後も契約内容を書面で渡す義務がある（原則）", sourceIds: ["faq", "kirikae"] },
        { label: "大手電力の規制料金", value: "自由化後も時限的な経過措置として残され、全国すべての地域で規制料金（経過措置料金）が自由料金とともに残っている", sourceIds: ["egc"] },
      ],
    },
    {
      title: "しくみ・仕様",
      rows: [
        { label: "電線", value: "今ある送配電網を使うので、新しく電線を引くことはない", sourceIds: ["faq"] },
        { label: "電気の質・停電", value: "電気の品質や信頼性（停電の可能性など）は、どの会社から買っても同じ", sourceIds: ["faq"] },
        { label: "会社が倒産・撤退したとき", value: "無契約になる期日の通知が来る。期日までに新しい会社と契約すれば電気は続く。間に合わなくてもすぐ止まるわけではないが、長く続くと止まることもある", sourceIds: ["faq"] },
        { label: "生まれたサービスの例", value: "電気とガス・電気と携帯電話のセット割引、ポイントサービス、省エネ診断、再エネ中心の電気など", sourceIds: ["what"] },
        { label: "燃料費調整（大手電力の規制料金）", value: "輸入燃料の価格をもとに毎月の料金に反映。規制料金には上限（基準燃料価格の1.5倍）がある。反映まで時間差がある", sourceIds: ["egc"] },
        { label: "再エネ賦課金（2026年度）", value: "1kWhあたり4.18円。2026年5月検針分から2027年4月検針分まで", sourceIds: ["fuka"] },
      ],
    },
    {
      title: "契約・解約",
      rows: [
        { label: "今の会社の解約金", value: "料金プランによっては解約金がかかることがある。契約前によく確かめる", sourceIds: ["faq"] },
        { label: "賃貸のお店・部屋", value: "今の電気の契約名義が本人なら切りかえできる。他人名義ならその人に確かめる", sourceIds: ["faq"] },
        { label: "マンション・ビル一括", value: "管理組合などがまとめて電気を買っている場合は、その契約や規約で制限されることがある", sourceIds: ["faq"] },
        { label: "空き室などの一時利用", value: "一時的に使う場合でも、小売電気事業者との契約が必要", sourceIds: ["faq"] },
        { label: "訪問・電話の勧誘", value: "訪問販売・電話勧誘販売は、8日以内ならクーリング・オフで契約を解除できる", sourceIds: ["kirikae"] },
      ],
    },
    {
      title: "契約前に確かめること（国の案内）",
      rows: [
        { label: "会社の確認", value: "社名・連絡先を控え、国の登録事業者かを確かめる（電話での確認先：0570-028-555）", sourceIds: ["kirikae"] },
        { label: "書面で見る項目", value: "いつから供給か・契約期間・期間満了後の更新・毎月の料金と計算方法・工事などの費用・割引の額と期間・期間内の解約の制約・解約手数料", sourceIds: ["kirikae", "faq"] },
        { label: "よくある悪い勧誘", value: "「この地域は弊社が担当になった」と言って変更させようとする、セット割の条件が不要な商品の購入だった、など。会社は消費者が自分で選ぶもの", sourceIds: ["kirikae"] },
        { label: "困ったときの相談先", value: "まず契約した会社へ。電力・ガス取引監視等委員会（03-3501-5725）や消費者ホットライン（188）にも相談できる", sourceIds: ["kirikae"] },
      ],
    },
  ],
  notes: [
    { text: "国の案内では、ネットと電気のセット割で切りかえたが、夜に多く使う家庭では前の契約のほうが安く、元のプランにも戻れなかった例が紹介されている。使い方に合うかを確かめてから決める。", sourceIds: ["kirikae"] },
  ],
  toConfirm: [
    "お店の営業用の契約でクーリング・オフが使えるか（特定商取引法は「営業のために」結ぶ契約を対象外としており、取引の中身で判断される）。",
    "お店の今の料金・使った量（kWh）・契約の種類と大きさ（検針票で。季節で変わるので1年分あるとよい。比べた結果はお店ごとに違う）。",
    "今の契約に解約金・継続特典があるか（プランごとに違い、公式の一般的な記載なし）。",
    "切りかえ先の燃料費調整・市場価格調整に上限があるか（会社・プランごとに違う）。",
    "ビル・テナントで一括受電になっていないか（建物ごとに違う）。",
  ],
  sources: [
    { id: "what", label: "電力の小売全面自由化って何？（資源エネルギー庁）", url: "https://www.enecho.meti.go.jp/category/electricity_and_gas/electric/electricity_liberalization/what/", checkedDate: "2026-12-15" },
    { id: "faq", label: "電力小売全面自由化 よくある質問（資源エネルギー庁）", url: "https://www.enecho.meti.go.jp/category/electricity_and_gas/electric/electricity_liberalization/faq/", checkedDate: "2026-12-15" },
    { id: "jiyuka", label: "電力小売全面自由化で、何が変わったのか？（資源エネルギー庁）", url: "https://www.enecho.meti.go.jp/about/special/tokushu/denryokugaskaikaku/denryokujiyuka.html", checkedDate: "2026-12-15" },
    { id: "kirikae", label: "電力・ガス自由化 切替え契約時は、ココに注意！（資源エネルギー庁）", url: "https://www.enecho.meti.go.jp/about/special/johoteikyo/kirikaekeiyaku.html", checkedDate: "2026-12-15" },
    { id: "egc", label: "規制料金の改定と調達効率化への取組（電力・ガス取引監視等委員会）", url: "https://www.egc.meti.go.jp/info/kouri_ryokin/index.html", checkedDate: "2026-12-15" },
    { id: "fuka", label: "2026年度の賦課金単価の設定（経済産業省）", url: "https://www.meti.go.jp/press/2025/03/20260319004/20260319004.html", checkedDate: "2026-12-15" },
  ],
};
