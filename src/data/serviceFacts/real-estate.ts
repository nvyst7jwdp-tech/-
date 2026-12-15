import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "借りている物件は民法と借地借家法の決まりの上に、契約書の特約が乗る。工事や退去の前に契約書を見る。",
  groups: [
    {
      title: "制度・決まり（民法の賃貸借・2020年4月1日から）",
      rows: [
        { label: "修繕", value: "借りている人が修繕が必要と知らせたのに貸主が相当の期間しない、または急ぎの事情があるときは、借りている人が修繕できる", sourceIds: ["moj-lease"] },
        { label: "原状回復", value: "借りたあとにできた傷みは元に戻す義務がある。ただし通常の使い方での傷み（通常損耗）と年月による変化（経年変化）は対象外と民法に書かれた", sourceIds: ["moj-lease"] },
        { label: "通常損耗・経年変化の例", value: "家具の設置跡、冷蔵庫などの後ろの壁の黒ずみ（電気ヤケ）、地震で割れたガラス", sourceIds: ["moj-lease"] },
        { label: "通常損耗にならない例", value: "引っ越しのひっかき傷、タバコのヤニ・臭い、手入れ不足や使い方の違反による設備の傷み", sourceIds: ["moj-lease"] },
        { label: "敷金", value: "名目を問わず（保証金なども）、家賃などの支払いを担保するために渡すお金。物件を返したときに、未払いの分を引いた残りを返す", sourceIds: ["moj-lease"] },
        { label: "個人の保証人", value: "上限額（極度額）を書面で決めていない個人の根保証契約は無効", sourceIds: ["moj-lease"] },
        { label: "古い契約", value: "2020年4月1日より前に結んだ契約は、原則として改正前の民法が使われる", sourceIds: ["moj-lease"] },
      ],
    },
    {
      title: "制度・決まり（定期借家）",
      rows: [
        { label: "しくみ", value: "決めた期間が終わると更新されずに確定的に終わる。双方が合意すれば再契約できる", sourceIds: ["mlit-teishaku"] },
        { label: "普通の借家との違い", value: "普通の借家契約は、正当な理由がないと貸主は更新を断れない", sourceIds: ["mlit-teishaku"] },
        { label: "結び方", value: "期間を決め、公正証書などの書面で契約。貸主は契約書とは別の書面を契約前に渡して説明する", sourceIds: ["mlit-teishaku"] },
        { label: "事前説明はだれが", value: "宅建業者の重要事項説明だけでは足りない。仲介者が貸主の代理で説明することはできる", sourceIds: ["mlit-teishaku"] },
        { label: "終わりの通知", value: "契約期間1年以上なら、貸主は期間満了の1年前から6か月前までに終了を知らせる", sourceIds: ["mlit-teishaku"] },
        { label: "通知が遅れたとき", value: "通知の日から6か月間は使い続けられる", sourceIds: ["mlit-teishaku"] },
        { label: "借りている人からの途中解約", value: "法律で認められるのは、住まいに使う200㎡未満の建物で、転勤・療養などやむを得ない事情があるとき（1か月前の申入れ）。やむを得ない事情以外でも途中解約できる特約は結べる", sourceIds: ["mlit-teishaku"] },
      ],
    },
  ],
  notes: [
    { text: "法務省のパンフレットの例は住まいの賃貸だが、民法の賃貸借のルールは建物などを借りる契約に共通のもの。お店の物件では契約書の特約（原状回復の範囲など）が大きいので、まず契約書を見る。", sourceIds: ["moj-lease"] },
  ],
  toConfirm: [
    "工事（回線の引きこみ・エアコンの入れかえ・看板）の許可：物件ごとの契約書と管理会社の決まりによる。公式の一律の決まりはない。",
    "退去のときの原状回復の範囲（スケルトンに戻すかなど）：お店の契約書の特約しだい。",
    "居抜き・スケルトンの言葉の決まった定義：国の公式の定義はなく、物件ごとに引き渡しの状態を契約で確かめる。",
  ],
  sources: [
    { id: "moj-lease", label: "2020年4月1日から賃貸借契約に関する民法のルールが変わります（法務省）", url: "https://www.moj.go.jp/content/001399957.pdf", checkedDate: "2026-12-15" },
    { id: "mlit-teishaku", label: "定期建物賃貸借 Q&A（国土交通省）", url: "https://www.mlit.go.jp/jutakukentiku/house/jutakukentiku_house_tk3_000060.html", checkedDate: "2026-12-15" },
  ],
};
