import type { SimModel } from "../simTypes";

export const MODEL: SimModel = {
  productId: "prod-10-5",
  currentLabel: "今の銀行の月の手数料（振込＋口座の月額）",
  currentDefault: 5000,
  currentHelp:
    "今の法人口座で、1か月に払っている振込手数料と、口座維持手数料・ネットバンキングの月額の合計（税込）。ATM の手数料は外して入れる。下の振込の件数も、同じ月の件数を入れる",
  planLabel: "口座",
  plans: [
    {
      id: "hojin",
      name: "法人口座",
      lines: [
        { kind: "fixed", label: "口座維持手数料・インターネットバンキング利用料", yen: 0, sourceIds: ["hojin"] },
        { kind: "per", label: "ほかの銀行あての振込（1件100円）", input: "other", yen: 100, sourceIds: ["charge"] },
        { kind: "per", label: "ドコモSMTBネット銀行あての振込（無料）", input: "same", yen: 0, sourceIds: ["charge"] },
        { kind: "per", label: "総合振込のほかの銀行あて（1件145円）", input: "bulk", yen: 145, sourceIds: ["charge"] },
      ],
    },
  ],
  inputs: [
    { id: "other", label: "ほかの銀行あての振込（1件ずつ）", unit: "件", default: 30, min: 0, max: 1000, step: 1, help: "仕入れ先・家賃などへの振込。振込の金額に関係なく1件100円" },
    { id: "same", label: "ドコモSMTBネット銀行あての振込", unit: "件", default: 0, min: 0, max: 1000, step: 1 },
    { id: "bulk", label: "総合振込で送る、ほかの銀行あての件数", unit: "件", default: 0, min: 0, max: 1000, step: 1, help: "給与などをまとめて送る総合振込を使うときだけ" },
  ],
  assumptions: [
    "金額は公式の法人の手数料のページの税込の額。総合振込は初期登録料・月の基本料金が0円",
    "口座を開いた月とその翌月は、振込手数料が月10回まで無料（新規口座開設特典）。この試算には入れていない",
    "総合振込の手数料は、毎月15日に前の月の分が引き落とされる",
    "口座の開設には審査がある",
  ],
  excluded: [
    "ATM の手数料（入金・出金1回110円、ゆうちょ銀行 ATM は330円〈税込〉。使い方で変わる）",
    "組戻手数料（880円・税込）・証明書の郵送（1通880円・税込）など、ときどきかかるもの",
    "今の銀行に残す口座の費用（両方の口座を使い続けるときは、今の料金に残す分を入れない）",
  ],
  sources: [
    { id: "charge", label: "ドコモSMTBネット銀行 法人 手数料・金利（公式）", url: "https://www.netbk.co.jp/contents/hojin/charge/", checkedDate: "2026-12-15" },
    { id: "hojin", label: "ドコモSMTBネット銀行 法人のお客さま（公式）", url: "https://www.netbk.co.jp/contents/hojin/", checkedDate: "2026-12-15" },
  ],
};
