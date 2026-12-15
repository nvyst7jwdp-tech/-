import type { SimModel, SimPlan } from "../simTypes";

const DATE = "2026-12-15";

function east(id: string, name: string, yen: number): SimPlan {
  return {
    id,
    name,
    note: "NTT東日本・マンション・ギガラインタイプ（最大概ね1Gbps）。月額は建物の中で見込める契約の数で決まる",
    lines: [{ kind: "fixed", label: "月額料金（回線だけ）", yen, sourceIds: ["e-mn"] }],
    initial: [
      { label: "契約料", yen: 880, sourceIds: ["e-mn"] },
      { label: "初期工事費（屋内配線あり・NTT東日本のホームページ以外から申し込み）", yen: 23100, note: "NTT東日本のホームページから申し込むと22,000円。屋内配線の工程がないときは12,760円（ホームページからは11,660円）", sourceIds: ["e-const"] },
    ],
  };
}

function west(id: string, name: string, yen: number): SimPlan {
  return {
    id,
    name,
    note: "NTT西日本・マンション・スーパーハイスピードタイプ 隼（ひかり配線方式・最大概ね1Gbps）。月額は建物の中で見込める契約の数で決まる",
    lines: [{ kind: "fixed", label: "月額利用料（回線だけ）", yen, sourceIds: ["w-price"] }],
    initial: [
      { label: "契約料", yen: 880, sourceIds: ["w-price"] },
      { label: "工事費（NTT西日本公式サイト以外から申し込み・2027年3月31日まで）", yen: 23100, note: "NTT西日本公式サイトから申し込むと22,000円。2027年4月1日の申し込みから、公式サイト以外は28,600円・公式サイトからは27,500円に変わる", sourceIds: ["w-price"] },
    ],
  };
}

export const MODEL: SimModel = {
  productId: "prod-4-9",
  currentLabel: "今の月の回線代（プロバイダ代は外す）",
  currentDefault: 4500,
  currentHelp:
    "光ネクストの月額は回線だけで、プロバイダの料金は別の契約・別の請求。比べるときは、今の請求書からプロバイダ代を外した回線の月の額（税込）を入れる。今がプロバイダ込みの光回線で分けられないときは、光ネクストにも別にプロバイダ代がかかることを先に伝える。電話・オプション・機器のレンタル代は入れない",
  planLabel: "エリア・建物の契約の数",
  plans: [
    east("east-plan2", "東日本 マンション（16契約以上見込める：プラン2）", 3355),
    east("east-plan1", "東日本 マンション（8契約以上見込める：プラン1）", 3795),
    east("east-mini", "東日本 マンション（4契約以上見込める：ミニ）", 4455),
    west("west-plan2", "西日本 マンション 隼（16契約以上見込める：プラン2）", 3520),
    west("west-plan1", "西日本 マンション 隼（8契約以上見込める：プラン1）", 4070),
    west("west-mini", "西日本 マンション 隼（6契約以上見込める：ミニ）", 4950),
  ],
  inputs: [],
  assumptions: [
    "月額は NTT東日本・NTT西日本の公式ページの税込の額で、回線だけの料金。プロバイダの料金は会社ごとに違い、別にかかる",
    "建物のプラン（プラン2・プラン1・ミニ）は、その建物で見込める契約の数で決まる。どれになるかは申し込みのときに NTT で確かめる",
    "始める費用は、取次（ぐるポ）からの申し込みを NTT の公式サイト以外からの申し込みとして、工事費23,100円で出している",
    "工事費は一括のほか分割（東日本は初回と23回、西日本は24回）も選べる。分割の途中でやめると、残りをまとめて払う。東日本は土日休日の工事に3,300円が加わる",
    "工事費は2027年4月1日の申し込みから改定される（NTT西日本は公式サイト以外28,600円。NTT東日本の新しい額は公式の改定のお知らせで確かめる）",
    "NTT東日本の加入電話・INSネットから光ネクストとひかり電話に移るときの工事費の無償化（2026年10月1日から・終わる時期は未定）は、対象が限られるので試算に入れていない",
  ],
  excluded: [
    "プロバイダの料金は会社ごとに違い、公式の決まった額がないので入れていない（今の料金からも外して比べる）",
    "ブロードバンドユニバーサルサービス料は、見直しで変わるので入れていない",
    "ひかり電話・オプション・機器のレンタル代は入れていない",
    "今の会社の解約金・工事費の残りは、会社や契約によって違うので入れていない",
  ],
  sources: [
    { id: "e-mn", label: "NTT東日本 フレッツ 光ネクスト（集合住宅向け）料金", url: "https://flets.com/flets-hikari/next/mn_index.html", checkedDate: DATE },
    { id: "e-const", label: "NTT東日本 フレッツ 光ネクスト 工事費", url: "https://flets.com/flets-hikari/next/const_fee.html", checkedDate: DATE },
    { id: "w-price", label: "NTT西日本 フレッツ光 料金（月額・契約料・工事費）", url: "https://flets-w.com/price/", checkedDate: DATE },
  ],
};
