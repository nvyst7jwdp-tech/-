import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "初期・月額・振込手数料は0円。手数料は払い方で0.99%〜3.24%、入金は月3回か月6回。",
  groups: [
    {
      title: "料金・手数料",
      rows: [
        { label: "初期費用", value: "0円", sourceIds: ["ap"] },
        { label: "月額費用", value: "0円", sourceIds: ["ap"] },
        { label: "振込手数料", value: "0円（すべての銀行。ただしゆうちょ銀行は振込先にできない）", sourceIds: ["ap"] },
        { label: "決済手数料（全体）", value: "払い方によって0.99%〜3.24%。お店の規模や業種では変わらない", sourceIds: ["ap"] },
        { label: "クレジットカード・電子マネー（楽天Edy・交通系をのぞく）", value: "3.24%（手数料は非課税）", sourceIds: ["ap"] },
        { label: "楽天Edy・交通系電子マネー", value: "2.95%（税抜）＝3.24%（税込）", sourceIds: ["ap"] },
        { label: "QRコード（d払い・PayPay・au PAY・楽天ペイ など）", value: "2.95%（税抜）＝3.24%（税込）", sourceIds: ["ap"] },
        { label: "QRコード「COIN+」", value: "0.99%（税抜）＝1.08%（税込）", sourceIds: ["ap"] },
        { label: "決済手数料ディスカウントプログラム", value: "適用条件を満たすと、Visa・Mastercard・JCB・American Express・Diners Club・Discover の手数料が3.24%→2.48%。月額固定費は0円のまま", sourceIds: ["ap"] },
      ],
    },
    {
      title: "しくみ・仕様（入金・対応ブランド）",
      rows: [
        { label: "入金回数", value: "みずほ銀行・三菱UFJ銀行・三井住友銀行の口座は月6回、そのほかの金融機関は月3回。振込日はメールで知らせる", sourceIds: ["ap"] },
        { label: "対応ブランドの数", value: "92種（公式の数え方。Smart Code・Alipay+・PayPay の傘下にある国内外のQRや一部のポイントも含めた数）", sourceIds: ["ap"] },
        { label: "カード・電子マネー", value: "Visa・Mastercard・JCB・American Express・Diners Club・Discover・UnionPay（銀聯）・Apple Pay・iD・QUICPay・楽天Edy", sourceIds: ["ap"] },
        { label: "交通系電子マネー", value: "Kitaca・Suica・PASMO・TOICA・manaca・ICOCA・SUGOCA・nimoca・はやかけん", sourceIds: ["ap"] },
        { label: "QRコード", value: "COIN+・d払い・PayPay・au PAY・楽天ペイ・J-Coin Pay・Smart Code・WeChat Pay・UnionPay（銀聯）・Alipay など", sourceIds: ["ap"] },
        { label: "ポイント", value: "dポイント・Vポイント・Ponta・楽天ポイント・WAON POINT", sourceIds: ["ap"] },
      ],
    },
    {
      title: "始め方・必要なもの",
      rows: [
        { label: "使う機械", value: "iPad または iPhone（お店が用意）と、専用カードリーダー（審査のあとに届く・無償貸与）。Android 端末は使えない", sourceIds: ["ap"] },
        { label: "カードリーダーの電源", value: "電源アダプタは付かないので、お店で用意する", sourceIds: ["ap"] },
        { label: "プリンター", value: "お客さんへの控えを印刷したいときだけ必要", sourceIds: ["ap"] },
        { label: "申込みにかかる時間", value: "申込み情報の入力と書類のアップロードで通常10〜20分", sourceIds: ["ap"] },
        { label: "審査", value: "通常3日程度", sourceIds: ["ap"] },
        { label: "申込みに必要なもの", value: "口座情報、本人確認書類または登記簿謄本、許可証（業種による）、店舗確認書類 など", sourceIds: ["ap"] },
      ],
    },
    {
      title: "キャンペーン・プログラム",
      rows: [
        { label: "0円スタートプログラム", value: "カードリーダー代が0円（終わる日は公式に書かれていない）", sourceIds: ["ap"] },
        { label: "業態限定キャッシュレス導入0円プログラム", value: "居酒屋・焼肉・韓国料理・イタリアン・フレンチ・和食が対象。台数限定で、iPad・カードリーダーなどの導入機器セットが0円（終わる日は公式に書かれていない）", sourceIds: ["ap"] },
      ],
    },
  ],
  notes: [
    { text: "Airペイ ポイント（ポイント払いの受付）は別の費用がかかると公式に書かれている。", sourceIds: ["ap"] },
  ],
  toConfirm: [
    "ディスカウントプログラム（2.48%）の適用条件：公式は「適用条件あり」とだけ書くので、お店が当てはまるかは申込み前に公式で確かめる。",
    "キャンペーン（0円スタート・業態限定0円）の終わる日と台数：公式に期間の記載なし。",
    "カードリーダーを返すときの決まり・なくしたときの費用：公式の料金ページに記載なし。",
    "審査がどれくらい長くなるか（最長）：公式は「通常3日程度」とだけ書く。",
  ],
  sources: [{ id: "ap", label: "Airペイ 公式（料金・よくある質問）", url: "https://airregi.jp/payment/", checkedDate: "2026-12-15" }],
};
