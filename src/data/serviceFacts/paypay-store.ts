import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "QRだけなら制限プラン1.98%（税別）、月1,980円のライトプランで1.60%（税別）。月1回の入金なら振込無料。",
  groups: [
    {
      title: "料金・手数料（QRコード決済タイプ）",
      rows: [
        { label: "制限プランの決済システム利用料", value: "1.98%（税別）。月額利用料なし", sourceIds: ["pp"] },
        { label: "ライトプラン（PayPayマイストア）", value: "月額1,980円（税別）／店舗。すべての実店舗でライトプランにすると決済システム利用料は1.60%（税別）", sourceIds: ["pp"] },
        { label: "ライトプランの優遇料率の条件", value: "PayPayのスキャン支払い（お客さんがお店のQRを読む方法）に申し込んでいる加盟店だけ", sourceIds: ["pp"] },
        { label: "トライアルキャンペーン（ライトプラン新規）", value: "初期費用が無料、加入した月とその翌月の月額利用料が無料", sourceIds: ["pp"] },
        { label: "月額利用料が0円になる場合", value: "1か月の控除額残高が月額利用料（税込）未満のとき（請求書払いの加盟店は除く）", sourceIds: ["pp"] },
        { label: "月の途中の解約", value: "1か月分の月額利用料がかかる（日割りなし）", sourceIds: ["pp"] },
        { label: "アリペイ・アリペイプラス", value: "1.98%（税別）", sourceIds: ["pp"] },
        { label: "PayPayクーポン利用料", value: "クーポンが使われた売上の3%", sourceIds: ["pp"] },
        { label: "年商10億円以上の法人", value: "個別の案内", sourceIds: ["pp"] },
      ],
    },
    {
      title: "料金・手数料（マルチ決済端末タイプ PayCAS Mobile）",
      rows: [
        { label: "端末費用", value: "0円", sourceIds: ["pp"] },
        { label: "対応ブランド", value: "1台で30種類以上", sourceIds: ["pp"] },
        { label: "手数料（税別）", value: "クレジットカード2.20%〜、QRコード1.98%〜、電子マネー2.95%〜（ブランドごとに違う）", sourceIds: ["pp"] },
        { label: "電子マネーを使う場合", value: "月額1,020円／台（税別）", sourceIds: ["pp"] },
        { label: "ライトプラン あんしんプラス", value: "月額1,980円／店舗（税別）。中小事業者応援プログラムとあわせると手数料が下がる（公式の注記）", sourceIds: ["pp"] },
      ],
    },
    {
      title: "入金",
      rows: [
        { label: "振込手数料", value: "「月末締め・最短翌日振込（月1回）」なら無料", sourceIds: ["pp"] },
        { label: "早期振込サービス（自動）", value: "入ると別にサービス利用料と振込手数料がかかる", sourceIds: ["pp"] },
        { label: "手数料の引かれ方", value: "決済システム利用料は取引金額から自動で差し引かれる。PayPay決済がなければかからない", sourceIds: ["pp"] },
      ],
    },
    {
      title: "始め方・審査",
      rows: [
        { label: "QRコード決済タイプ", value: "仮登録 約1分 → 申込み 最短10分〜 → 審査完了後にキットが届くまで1週間程度〜。届いたQRを置けば使える", sourceIds: ["pp"] },
        { label: "マルチ決済端末タイプ", value: "仮登録 約1分 → 申込み 約10分（店舗画像・営業許可証を用意）→ 審査・端末発送 2週間 → 初期設定 約5分（電子マネーの申込みがない場合）", sourceIds: ["pp"] },
        { label: "審査", value: "加盟店の申込みには審査がある。追加の書類が必要になることがある", sourceIds: ["pp"] },
        { label: "登録ユーザー数", value: "7,600万人以上（2026年12月時点・PayPay調べ）", sourceIds: ["pp"] },
      ],
    },
  ],
  toConfirm: [
    "早期振込サービスの利用料・振込手数料の額：公式は別ページで案内し、紹介ページに額の記載なし。",
    "「中小事業者応援プログラム」の中身と、PayCAS Mobile で下がった後の率：紹介ページに条件の詳しい記載なし。",
    "代理店経由で申し込む場合の条件：公式窓口では対応しないと書かれているので、代理店の条件を確かめる。",
  ],
  sources: [{ id: "pp", label: "PayPay 加盟店向け（公式）", url: "https://paypay.ne.jp/store/", checkedDate: "2026-12-15" }],
};
