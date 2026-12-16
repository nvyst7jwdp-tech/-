import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "転用と事業者変更は工事なしが基本だが、承諾番号は契約者本人がとる。料金は必ず今と比べる",
  groups: [
    {
      title: "転用（フレッツ光→光コラボ）",
      rows: [
        { label: "転用とは", value: "フレッツ光・ひかり電話ネクストを使っている人が、新しい工事などをせずに契約先をNTT西日本から光コラボの会社に変える手続き", sourceIds: ["wt"] },
        { label: "転用承諾番号", value: "光コラボの会社や代理店ではなく、フレッツ光の契約者本人が受け取る手続きをする", sourceIds: ["wt"] },
        { label: "必ず確かめること", value: "今の料金より安くなるとは限らないため、今の料金と新しい料金を比べる", sourceIds: ["wt"] },
        { label: "起こりうること", value: "使っているメールアドレスが使えなくなる、プロバイダの契約解除料がかかる場合がある", sourceIds: ["wt"] },
        { label: "タイプ変更がともなうとき", value: "お客さまIDやひかり電話番号の変更や工事がありうる。プロバイダのコース変更が必要になることもある", sourceIds: ["et"] },
        { label: "フレッツ光に戻すとき", value: "新規の契約になり、手数料などがかかる", sourceIds: ["et"] },
        { label: "NTTからの勧誘", value: "NTT西日本から転用や転用承諾番号の取得をお願いすることはない。名前をかたる勧誘に注意をよびかけ", sourceIds: ["wt"] },
      ],
    },
    {
      title: "事業者変更（光コラボ→別の光コラボ・フレッツ光）",
      rows: [
        { label: "事業者変更とは", value: "今のコラボ光を、新しい工事をせずに別の光コラボやNTT西日本のフレッツ光に変える手続き（一部、工事が必要なこともある）", sourceIds: ["wc"] },
        { label: "契約の形", value: "今のコラボ光は解約になり、新しい会社と新規に契約する形", sourceIds: ["wc"] },
        { label: "事業者変更承諾番号", value: "今契約している光コラボの会社から受け取る（契約者本人の手続き）。有効期限を過ぎたら取り直す", sourceIds: ["wc"] },
        { label: "電話番号", value: "光コラボのひかり電話やひかり電話ネクストを使っている場合、電話番号を続けて使える", sourceIds: ["wc"] },
        { label: "NTTの付加サービスがあるとき", value: "NTT西日本と直接契約している付加サービスがあれば「情報開示許諾」の手続きもいる", sourceIds: ["wc"] },
      ],
    },
    {
      title: "契約を解くときのきまり",
      rows: [
        { label: "初期契約解除制度", value: "契約書面を受け取った日を初日とする8日間が過ぎるまでは、相手の合意なく契約を解除できる（新しい申しこみ先に申し出る）", sourceIds: ["wc", "kokusen"] },
        { label: "初期契約解除で払うもの", value: "それまでの利用料と一定の工事費・事務手数料は払うが、それ以外の契約解除料はいらない", sourceIds: ["wc", "kokusen"] },
        { label: "違約金の上限", value: "2022年7月から、一般消費者向けの期間拘束契約の違約金は月額利用料相当額まで（2022年6月30日までの契約などは当分の間は対象外）", sourceIds: ["rule"] },
        { label: "工事費の残り", value: "固定インターネットの工事費は、利用期間に応じて減らした残りを請求できる。利用者の都合の工事は全額", sourceIds: ["rule"] },
        { label: "レンタル品", value: "壊したり返さなかったりしたときは、物ごとに買い直す値段まで請求できる", sourceIds: ["rule"] },
      ],
    },
  ],
  toConfirm: [
    "承諾番号の有効期限：NTT西日本は「今契約している光コラボの会社に確かめる」としているため、会社ごとに確かめる。",
    "今の契約の解約金・工事費の残り・更新月：契約ごとに違うため、請求書や会員ページで確かめる。",
    "お店（法人）名義の契約：国の違約金のきまりは一般消費者向けが中心のため、契約書面で確かめる。",
    "独自回線（auひかり・NURO光など）へ移るときの工事日と、前の回線の撤去費：会社ごとに違うため。",
  ],
  sources: [
    { id: "wt", label: "NTT西日本 転用について（公式）", url: "https://flets-w.com/collabo/tenyou/", checkedDate: "2026-12-15" },
    { id: "wc", label: "NTT西日本 事業者変更とは（公式）", url: "https://flets-w.com/collabo/change/", checkedDate: "2026-12-15" },
    { id: "et", label: "NTT東日本 転用のお手続き（公式）", url: "https://flets.com/tenyou/", checkedDate: "2026-12-15" },
    { id: "kokusen", label: "国民生活センター 電気通信事業法が改正されました（初期契約解除制度）", url: "https://www.kokusen.go.jp/news/data/n-20160519_2.html", checkedDate: "2026-12-15" },
    { id: "rule", label: "総務省 消費者保護ルールの在り方に関する検討会報告書2021を踏まえた制度改正（資料）", url: "https://www.soumu.go.jp/main_content/000798159.pdf", checkedDate: "2026-12-15" },
  ],
};
