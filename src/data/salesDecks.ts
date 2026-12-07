// 商談モード（お店に見せる営業資料）のデータ。
// 型は営業資料の基本構成（表紙→課題→解決策→比較→事例→料金→費用対効果→流れ→FAQ→次のステップ）。
// お店に見せる文だけを書く（社内メモ・「要確認」・営業トークの言い回しは書かない）。
// 金額・事例・比較は公式で確認したものだけ。出典（sourceIds）を付ける。研修データの文章から読み取って書かない。
import type { Money, Source } from "./trainingLessonTypes";

export type SalesSlide =
  | { kind: "cover"; title: string; catch: string; points: string[] }
  | { kind: "problems"; title: string; items: string[] }
  | { kind: "solution"; title: string; items: { head: string; body: string; sourceIds: string[] }[] }
  | {
      kind: "compare";
      title: string;
      columns: [string, string]; // [比べる相手, この商材]
      rows: { label: string; values: [string, string] }[];
      note?: string;
      sourceIds: string[];
    }
  | {
      kind: "cases";
      title: string;
      items: { who: string; head: string; before: string; after: string; result: string; note?: string }[];
      note?: string;
      sourceIds: string[];
    }
  | {
      kind: "price";
      title: string;
      /** 月額の合計の表。parts を足した額を「月額の合計」として出す */
      rows: { name: string; parts: { label: string; money: Money }[] }[];
      /** 初期費用など（表の下に並べる） */
      extras: { label: string; money: Money }[];
      notes: string[];
      sourceIds: string[];
    }
  | {
      kind: "simulation";
      title: string;
      /** 乗り換えたあとの月額（にねん割など）。キーは選択肢の名前 */
      plans: { name: string; line: Money; provider: Money }[];
      /** 乗り換えにかかる初期費用（回線） */
      lineInitial: Money;
      /** プロバイダもまとめるときの初期費用 */
      providerInitial: Money;
      months: number; // 比べる期間（例：24）
      notes: string[];
      sourceIds: string[];
    }
  | { kind: "flow"; title: string; routes: { name: string; steps: string[] }[]; notes: string[]; sourceIds: string[] }
  | { kind: "faq"; title: string; items: { q: string; a: string }[]; sourceIds: string[] }
  | { kind: "next"; title: string; steps: string[] };

export interface SalesDeck {
  productId: string;
  productName: string;
  slides: SalesSlide[];
  sources: Source[];
}

const CHECKED = "2026-12-07";
const yen = (amountYen: number, unit: Money["unit"], sourceIds: string[], note?: string): Money => ({
  amountYen,
  tax: "税込",
  unit,
  status: "confirmed",
  sourceIds,
  checkedDate: CHECKED,
  ...(note ? { note } : {}),
});

// ---- USEN光 plus（prod-3-2）----
// 出典はすべて USEN NETWORKS の公式サイト（2026-12-07 確認）。
// 注意：USEN光 plus の料金は回線だけ。プロバイダは別（今のプロバイダをそのまま使うか、USEN NET を申し込む）。
const S_PLUS = "usen-plus";
const S_NINEN = "usen-plus-ninenwari";
const S_TOKUTEN = "usen-plus-site";
const S_NET = "usen-net";
const S_CASE = "usen-case";

const USEN_HIKARI_PLUS_DECK: SalesDeck = {
  productId: "prod-3-2",
  productName: "USEN光 plus",
  slides: [
    {
      kind: "cover",
      title: "USEN光 plus のご案内",
      catch: "店舗・法人向けの光回線。フレッツ光の品質・速度はそのままに、おトクな料金で。",
      points: ["最大1Gbps（ベストエフォート）", "フレッツ光・コラボ光からの乗り換えは工事不要", "24時間対応のサポート"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: [
        "フレッツ光をNTTと直接契約したまま、何年も料金を見直していない",
        "回線のトラブルがあっても、夜は問い合わせ窓口につながらない",
        "開業に向けて、POSレジや決済端末をつなぐ回線を用意したい",
      ],
    },
    {
      kind: "solution",
      title: "USEN光 plus で解決できること",
      items: [
        {
          head: "品質・速度はそのまま、料金だけ見直し",
          body: "NTT東日本・西日本の「フレッツ光」の卸を受けた光回線です。設備はNTTのままなので、品質・速度は変わりません。",
          sourceIds: [S_CASE, S_PLUS],
        },
        {
          head: "乗り換えは工事不要",
          body: "フレッツ光やコラボ光をお使いなら、契約先を切り替えるだけ。工事はありません。",
          sourceIds: [S_PLUS, S_CASE],
        },
        {
          head: "24時間対応の窓口",
          body: "回線とプロバイダ（USEN NET）の窓口が同じなので、トラブルのときも1か所に連絡するだけです。",
          sourceIds: [S_TOKUTEN],
        },
      ],
    },
    {
      kind: "compare",
      title: "フレッツ光（NTTと直接契約）との違い",
      columns: ["フレッツ光（直接契約）", "USEN光 plus"],
      rows: [
        { label: "回線の設備・品質・速度", values: ["NTTの光回線", "同じNTTの光回線（変わりません）"] },
        { label: "乗り換えの工事", values: ["—", "不要（転用）"] },
        { label: "問い合わせ窓口", values: ["9:00〜17:00（時間外は録音受付）", "24時間対応"] },
        { label: "お支払い先・お問い合わせ先", values: ["NTT東日本・西日本", "USEN NETWORKS にまとまる"] },
      ],
      note: "お客さまID や、ひかり電話番号などのオプションの契約も引き継ぎます（ご契約によっては引き継げないサービスもあります）。",
      sourceIds: [S_CASE, S_TOKUTEN],
    },
    {
      kind: "cases",
      title: "導入事例（USEN NETWORKS 公式）",
      items: [
        {
          who: "大手飲食チェーン店様（109回線）",
          head: "ご利用中の回線を USEN光 plus に転用",
          before: "1か月 489,150円",
          after: "1か月 391,800円",
          result: "月々 97,350円、年間 1,168,200円 の削減",
          note: "初年度のみ転用事務手数料 218,000円（2,000円×109回線）",
        },
        {
          who: "大手小売チェーン店様（433回線）",
          head: "回線の転用と、固定電話のひかり電話化",
          before: "1か月 1,885,700円",
          after: "1か月 1,645,400円",
          result: "月々 240,300円、年間 2,883,600円 の削減（回線の転用分）",
          note: "初年度のみ転用事務手数料 866,000円（2,000円×433回線）",
        },
      ],
      note: "公式に掲載の事例です。金額は税抜。実際の料金は回線数・オプション・プロバイダの契約状況で変わります。",
      sourceIds: [S_CASE],
    },
    {
      kind: "price",
      title: "料金（回線＋プロバイダ）",
      rows: [
        {
          name: "ファミリー（戸建て）",
          parts: [
            { label: "回線（にねん割）", money: yen(4730, "月", [S_PLUS]) },
            { label: "プロバイダ（USEN NET v6）", money: yen(1870, "月", [S_NET]) },
          ],
        },
        {
          name: "マンション（ビル・集合住宅）",
          parts: [
            { label: "回線（にねん割）", money: yen(3630, "月", [S_PLUS]) },
            { label: "プロバイダ（USEN NET v6）", money: yen(1870, "月", [S_NET]) },
          ],
        },
      ],
      extras: [
        { label: "乗り換え（転用・事業者変更）の事務手数料", money: yen(3850, "一括", [S_PLUS]) },
        { label: "新規の事務手数料", money: yen(4950, "一括", [S_PLUS]) },
        { label: "新規の開通工事費", money: yen(22000, "一括", [S_PLUS]) },
        { label: "USEN NET の事務手数料", money: yen(3300, "一括", [S_NET]) },
      ],
      notes: [
        "回線の通常の月額は ファミリー 5,478円・マンション 3,828円。にねん割は24か月ごとの自動更新で、更新月以外の解約は解約事務手数料 10,000円（非課税）。",
        "プロバイダは今の契約をそのまま使うこともできます（プロバイダによっては契約条件が変わる場合があります）。",
        "建物によっては 100〜200Mbps のプランになる場合があります。",
      ],
      sourceIds: [S_PLUS, S_NINEN, S_NET],
    },
    {
      kind: "simulation",
      title: "今の料金と比べてみましょう",
      plans: [
        { name: "ファミリー（戸建て）", line: yen(4730, "月", [S_PLUS]), provider: yen(1870, "月", [S_NET]) },
        { name: "マンション（ビル・集合住宅）", line: yen(3630, "月", [S_PLUS]), provider: yen(1870, "月", [S_NET]) },
      ],
      lineInitial: yen(3850, "一括", [S_PLUS]),
      providerInitial: yen(3300, "一括", [S_NET]),
      months: 24,
      notes: [
        "今の請求書の金額（税込）を入れてください。乗り換え（転用・事業者変更）の場合の目安です。",
        "今の契約の解約金や、オプション（電話など）の料金は含みません。",
      ],
      sourceIds: [S_PLUS, S_NET],
    },
    {
      kind: "flow",
      title: "ご利用までの流れ",
      routes: [
        { name: "フレッツ光から乗り換え（転用）", steps: ["転用承諾番号の取得", "お申し込み", "契約の切り替え", "ご利用開始"] },
        { name: "新しく光回線を引く（新規）", steps: ["お申し込み", "工事日の確定", "工事", "ご利用開始"] },
      ],
      notes: [
        "転用承諾番号は、NTT東日本・西日本で無料で取得できます。有効期限は15日間です。",
        "取得には、NTTから届く「開通のご案内」または請求書に書かれた契約ID（またはひかり電話番号）・契約者名・利用場所の住所などが必要です。",
      ],
      sourceIds: [S_PLUS, S_NINEN],
    },
    {
      kind: "faq",
      title: "よくあるご質問",
      items: [
        {
          q: "フレッツ光から切り替えると、プロバイダの手続きは必要ですか？",
          a: "プロバイダはそのままお使いいただけます。プロバイダによっては契約条件が変わる場合があるので、プロバイダにご確認ください。プロバイダもまとめたい場合は USEN NET をお申し込みいただけます。",
        },
        {
          q: "工事は必要ですか？",
          a: "フレッツ光やコラボ光からの乗り換えなら工事はありません。新しく光回線を引く場合は開通工事が必要です。",
        },
        {
          q: "ひかり電話の番号はそのまま使えますか？",
          a: "ひかり電話番号などのオプションの契約も引き継ぎます。ただし、ご契約によっては引き継げないサービスもあります。また「タイプV」では USENひかり電話オフィスは使えません。",
        },
        {
          q: "途中で解約するとお金はかかりますか？",
          a: "にねん割をご利用の場合、更新月（満了月の翌月から2か月間）以外の解約は解約事務手数料 10,000円（非課税）がかかります。",
        },
      ],
      sourceIds: [S_PLUS, S_NINEN, S_CASE],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: [
        "今の回線・プロバイダの請求書を拝見します",
        "乗り換えたときの料金をお出しします",
        "転用承諾番号の取得から、お申し込みまで一緒に進めます",
      ],
    },
  ],
  sources: [
    { id: S_PLUS, label: "USEN光 plus 公式", url: "https://usen-networks.ne.jp/hikariplus/", checkedDate: CHECKED },
    { id: S_NINEN, label: "にねん割（公式）", url: "https://usen-networks.ne.jp/hikariplus/ninenwari/", checkedDate: CHECKED },
    {
      id: S_TOKUTEN,
      label: "USEN光 plus 選ばれる理由（公式）",
      url: "https://usen-networks.ne.jp/hikariplus/hikaritokuten2/",
      checkedDate: CHECKED,
    },
    { id: S_NET, label: "USEN NET 公式", url: "https://usen-networks.ne.jp/net/", checkedDate: CHECKED },
    { id: S_CASE, label: "導入事例（公式）", url: "https://usen-networks.ne.jp/case/", checkedDate: CHECKED },
  ],
};

const SALES_DECKS: Record<string, SalesDeck> = {
  "prod-3-2": USEN_HIKARI_PLUS_DECK,
};

export function getSalesDeck(productId: string): SalesDeck | undefined {
  return SALES_DECKS[productId];
}
