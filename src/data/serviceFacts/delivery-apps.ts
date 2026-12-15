import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "デリバリーアプリは売上に対する手数料が中心。配達を任せるか自分で運ぶかで率が変わる。",
  groups: [
    {
      title: "出前館の費用（公式）",
      rows: [
        { label: "初期費用・月額", value: "初期制作費用0円・月額運営費用0円（一部有料になる場合があると注記）", sourceIds: ["dm-cost"] },
        { label: "配達代行を使う場合", value: "サービス手数料＝商品代金（税抜）の10%＋配達代行手数料＝商品代金（税抜）の25%", sourceIds: ["dm-cost"] },
        { label: "自社で配達する場合", value: "サービス手数料＝商品代金（税抜）の10%", sourceIds: ["dm-cost"] },
        { label: "決済手数料", value: "キャッシュレス決済のときだけ、注文金額（税込）の〜3%", sourceIds: ["dm-cost"] },
        { label: "タブレット", value: "LTEモデルのレンタル 月額2,000円（税抜）。スマートフォンでの利用は不可", sourceIds: ["dm-cost", "dm-top"] },
        { label: "契約期間・違約金", value: "1年更新（自動更新・更新費用なし）。違約金・解約費用はかからない", sourceIds: ["dm-cost"] },
        { label: "精算", value: "毎月の利用料と売上を比べて請求額を決める。振込手数料はお店の負担（三井住友銀行なら0円）", sourceIds: ["dm-cost"] },
        { label: "申しこみの流れ", value: "掲載情報の入力 → タブレットの準備 → 店舗ページの確認", sourceIds: ["dm-top"] },
      ],
    },
    {
      title: "Uber Eats の費用（公式）",
      rows: [
        { label: "Uber の配達パートナーが届ける", value: "手数料35%（バーチャルレストランも同じ）", sourceIds: ["ue-price"] },
        { label: "自社で配達する（セルフ配達）", value: "手数料15%", sourceIds: ["ue-price"] },
        { label: "お持ち帰り", value: "手数料12%（バーチャルレストランでは使えない）", sourceIds: ["ue-price"] },
        { label: "Uber Direct（自社サイト・電話の注文を配達）", value: "手数料なし。距離に応じた配達料金", sourceIds: ["ue-price"] },
        { label: "どのプランにも含まれるもの", value: "注文の管理と追跡・決済処理・売上の分析・24時間年中無休のサポート", sourceIds: ["ue-price"] },
        { label: "お店の表示順", value: "注文の規模・評価・調理時間・配達距離・有料広告などで変わる", sourceIds: ["ue-price"] },
      ],
    },
    {
      title: "日本で終わったサービス",
      rows: [
        { label: "Wolt", value: "日本でのサービスは2026年3月4日まで（運営会社の発表・2026年2月25日）", sourceIds: ["wolt-end"] },
        { label: "menu", value: "2026年9月30日でサービス終了の予定と KDDI が発表（2026年8月19日）", sourceIds: ["kddi-menu"] },
      ],
    },
  ],
  notes: [
    { text: "出前館は手数料の多くを「商品代金（税抜）」に、決済手数料を「注文金額（税込）」にかける。試算ではどちらにかかるかを分けて計算する。", sourceIds: ["dm-cost"] },
  ],
  toConfirm: [
    "Uber Eats の手数料が税込か税抜か、何にかかるか・初期費用・タブレット：公式の料金ページに記載なし。",
    "Rocket Now の手数料：公式のお店向けページがこちらからの接続を断ったため確かめられなかった。",
    "どのアプリも配達できる地域は場所ごとに違う。お店の住所で確かめる。",
  ],
  sources: [
    { id: "dm-cost", label: "出前館 出店費用（公式）", url: "https://service.demae-can.co.jp/restaurant/cost/", checkedDate: "2026-12-15" },
    { id: "dm-top", label: "出前館 出店のご案内（公式）", url: "https://service.demae-can.co.jp/restaurant/", checkedDate: "2026-12-15" },
    { id: "ue-price", label: "Uber Eats 加盟店 料金（公式）", url: "https://merchants.ubereats.com/jp/ja/pricing/", checkedDate: "2026-12-15" },
    { id: "wolt-end", label: "Wolt の日本におけるサービスの終了について（Wolt ニュースルーム・公式）", url: "https://press.wolt.com/ja-JP/262095-wolt/", checkedDate: "2026-12-15" },
    { id: "kddi-menu", label: "「menu」の提供終了および menu株式会社の解散・清算について（KDDI・公式）", url: "https://newsroom.kddi.com/news/detail/kddi_nr_s-75_4679.html", checkedDate: "2026-12-15" },
  ],
};
