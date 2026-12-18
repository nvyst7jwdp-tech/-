// 試算タブの電気以外：お店の「いまの契約」として選べる会社とプラン（公式で確かめた税込の額・出典つき）。形は ../simTypes.ts の SimCurrentCatalog。
import type { SimCurrentCatalog } from "../simTypes";

export const CATALOG: SimCurrentCatalog = {
  category: "payment",
  sources: [
    { id: "air", label: "Airペイ 料金・手数料（公式）", url: "https://airregi.jp/payment/", checkedDate: "2026-12-18" },
    { id: "sq", label: "Square 料金（公式）", url: "https://squareup.com/jp/ja/pricing", checkedDate: "2026-12-18" },
    { id: "sqhelp", label: "Square ヘルプ Squareの手数料（公式）", url: "https://squareup.com/help/jp/ja/article/5068-what-are-square-s-fees", checkedDate: "2026-12-18" },
    { id: "stores", label: "STORES 決済 料金プラン（公式）", url: "https://stores.fun/payments/pricing", checkedDate: "2026-12-18" },
    { id: "pp", label: "PayPay 加盟店ヘルプ 各種利用料一覧（公式）", url: "https://paypay.ne.jp/help-merchant/b0544/", checkedDate: "2026-12-18" },
    { id: "pprate", label: "PayPay 加盟店ヘルプ 決済システム利用料率（公式）", url: "https://paypay.ne.jp/help-merchant/b0054/", checkedDate: "2026-12-18" },
    { id: "stera", label: "三井住友銀行 stera pack（公式）", url: "https://www.smbc.co.jp/kojin/furikomi/sterapack/", checkedDate: "2026-12-18" },
    { id: "rk", label: "楽天ペイ（実店舗決済）店舗用決済サービス（公式）", url: "https://pay.rakuten.co.jp/business/", checkedDate: "2026-12-18" },
    { id: "rkpr", label: "楽天ペイメント ニュースリリース 2024年12月2日（公式）", url: "https://payment.rakuten.co.jp/news/2024120200/", checkedDate: "2026-12-18" },
  ],
  companies: [
    {
      "id": "airpay",
      "name": "Airペイ（リクルート）",
      "plans": [
        {
          "id": "standard",
          "name": "Airペイ（通常の手数料）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額費用",
              "yen": 0,
              "sourceIds": [
                "air"
              ]
            },
            {
              "kind": "per",
              "label": "Visa・Mastercardの手数料（3.24%）",
              "input": "cardVm",
              "yen": 0.0324,
              "sourceIds": [
                "air"
              ]
            },
            {
              "kind": "per",
              "label": "JCB・アメックス・Diners・Discoverの手数料（3.24%）",
              "input": "cardOther",
              "yen": 0.0324,
              "sourceIds": [
                "air"
              ]
            },
            {
              "kind": "per",
              "label": "交通系電子マネー・QUICPayの手数料（3.24%）",
              "input": "emTransit",
              "yen": 0.0324,
              "sourceIds": [
                "air"
              ]
            },
            {
              "kind": "per",
              "label": "そのほかの電子マネーの手数料（3.24%）",
              "input": "emOther",
              "yen": 0.0324,
              "sourceIds": [
                "air"
              ]
            },
            {
              "kind": "per",
              "label": "国内のコード決済の手数料（3.24%）",
              "input": "qr",
              "yen": 0.0324,
              "sourceIds": [
                "air"
              ]
            },
            {
              "kind": "per",
              "label": "Alipay+・WeChat Payの手数料（3.24%）",
              "input": "qrInbound",
              "yen": 0.0324,
              "sourceIds": [
                "air"
              ]
            }
          ],
          "note": "カード・Apple Pay・iD・QUICPay は3.24%（非課税）。交通系電子マネー・楽天Edy・コード決済（PayPay・d払い・au PAY・楽天ペイ・WeChat Pay・Alipay など）は税抜2.95%＝税込3.24%。COIN+ は税込1.08%（入力の区分がないので入れていない）。初期費用0円・カードリーダー無償貸与・振込手数料0円（ゆうちょ銀行を除く）。iPad・iPhone はお店で用意",
          "sourceIds": [
            "air"
          ]
        },
        {
          "id": "discount",
          "name": "Airペイ 決済手数料ディスカウントプログラム",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額費用",
              "yen": 0,
              "sourceIds": [
                "air"
              ]
            },
            {
              "kind": "per",
              "label": "Visa・Mastercardの手数料（2.48%）",
              "input": "cardVm",
              "yen": 0.0248,
              "sourceIds": [
                "air"
              ]
            },
            {
              "kind": "per",
              "label": "JCB・アメックス・Diners・Discoverの手数料（2.48%）",
              "input": "cardOther",
              "yen": 0.0248,
              "sourceIds": [
                "air"
              ]
            },
            {
              "kind": "per",
              "label": "交通系電子マネー・QUICPayの手数料（3.24%）",
              "input": "emTransit",
              "yen": 0.0324,
              "sourceIds": [
                "air"
              ]
            },
            {
              "kind": "per",
              "label": "そのほかの電子マネーの手数料（3.24%）",
              "input": "emOther",
              "yen": 0.0324,
              "sourceIds": [
                "air"
              ]
            },
            {
              "kind": "per",
              "label": "国内のコード決済の手数料（3.24%）",
              "input": "qr",
              "yen": 0.0324,
              "sourceIds": [
                "air"
              ]
            },
            {
              "kind": "per",
              "label": "Alipay+・WeChat Payの手数料（3.24%）",
              "input": "qrInbound",
              "yen": 0.0324,
              "sourceIds": [
                "air"
              ]
            }
          ],
          "note": "Visa・Mastercard・JCB・American Express・Diners Club・Discover が3.24%→2.48%（公式。適用条件ありと書かれているが条件の中身はこのページに無い）。ほかは通常と同じ",
          "sourceIds": [
            "air"
          ]
        }
      ]
    },
    {
      "id": "square",
      "name": "Square",
      "plans": [
        {
          "id": "small",
          "name": "Square 対面決済（中小企業向け 2.5%）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額（フリープラン）",
              "yen": 0,
              "sourceIds": [
                "sq"
              ]
            },
            {
              "kind": "per",
              "label": "Visa・Mastercardの手数料（2.50%）",
              "input": "cardVm",
              "yen": 0.025,
              "sourceIds": [
                "sq",
                "sqhelp"
              ]
            },
            {
              "kind": "per",
              "label": "JCB・アメックス・Diners・Discoverの手数料（2.50%）",
              "input": "cardOther",
              "yen": 0.025,
              "sourceIds": [
                "sq",
                "sqhelp"
              ]
            },
            {
              "kind": "per",
              "label": "交通系電子マネー・QUICPayの手数料（3.25%）",
              "input": "emTransit",
              "yen": 0.0325,
              "sourceIds": [
                "sq",
                "sqhelp"
              ]
            },
            {
              "kind": "per",
              "label": "そのほかの電子マネーの手数料（3.25%）",
              "input": "emOther",
              "yen": 0.0325,
              "sourceIds": [
                "sq",
                "sqhelp"
              ]
            },
            {
              "kind": "per",
              "label": "国内のコード決済の手数料（3.25%）",
              "input": "qr",
              "yen": 0.0325,
              "sourceIds": [
                "sq",
                "sqhelp"
              ]
            }
          ],
          "note": "カード2.5%は、日本の中小企業の定義に当てはまる・上場企業や企業グループに関係しない・キャッシュレス決済の年間総額3,000万円未満・専用ページから申込、の条件つき（公式ヘルプ）。電子マネー・QRコード決済は3.25%（別途申込）。Alipay+・WeChat Pay の率は公式に見つからず入れていない。税込・税抜の表記は公式に無い。Square リーダー（第2世代）は4,980円（公式）",
          "sourceIds": [
            "sq",
            "sqhelp"
          ]
        },
        {
          "id": "standard",
          "name": "Square 対面決済（3.25%）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額（フリープラン）",
              "yen": 0,
              "sourceIds": [
                "sq"
              ]
            },
            {
              "kind": "per",
              "label": "Visa・Mastercardの手数料（3.25%）",
              "input": "cardVm",
              "yen": 0.0325,
              "sourceIds": [
                "sq",
                "sqhelp"
              ]
            },
            {
              "kind": "per",
              "label": "JCB・アメックス・Diners・Discoverの手数料（3.25%）",
              "input": "cardOther",
              "yen": 0.0325,
              "sourceIds": [
                "sq",
                "sqhelp"
              ]
            },
            {
              "kind": "per",
              "label": "交通系電子マネー・QUICPayの手数料（3.25%）",
              "input": "emTransit",
              "yen": 0.0325,
              "sourceIds": [
                "sq",
                "sqhelp"
              ]
            },
            {
              "kind": "per",
              "label": "そのほかの電子マネーの手数料（3.25%）",
              "input": "emOther",
              "yen": 0.0325,
              "sourceIds": [
                "sq",
                "sqhelp"
              ]
            },
            {
              "kind": "per",
              "label": "国内のコード決済の手数料（3.25%）",
              "input": "qr",
              "yen": 0.0325,
              "sourceIds": [
                "sq",
                "sqhelp"
              ]
            }
          ],
          "note": "2.5%の条件に当てはまらないとき（年間3,000万円以上はカスタム手数料＝見積もり）。電子マネー・QR 3.25%",
          "sourceIds": [
            "sq",
            "sqhelp"
          ]
        }
      ]
    },
    {
      "id": "stores",
      "name": "STORES 決済",
      "plans": [
        {
          "id": "free",
          "name": "フリープラン",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額",
              "yen": 0,
              "sourceIds": [
                "stores"
              ]
            },
            {
              "kind": "per",
              "label": "Visa・Mastercardの手数料（2.48%）",
              "input": "cardVm",
              "yen": 0.0248,
              "sourceIds": [
                "stores"
              ]
            },
            {
              "kind": "per",
              "label": "JCB・アメックス・Diners・Discoverの手数料（2.48%）",
              "input": "cardOther",
              "yen": 0.0248,
              "sourceIds": [
                "stores"
              ]
            },
            {
              "kind": "per",
              "label": "交通系電子マネー・QUICPayの手数料（3.24%）",
              "input": "emTransit",
              "yen": 0.0324,
              "sourceIds": [
                "stores"
              ]
            },
            {
              "kind": "per",
              "label": "そのほかの電子マネーの手数料（3.24%）",
              "input": "emOther",
              "yen": 0.0324,
              "sourceIds": [
                "stores"
              ]
            },
            {
              "kind": "per",
              "label": "国内のコード決済の手数料（3.24%）",
              "input": "qr",
              "yen": 0.0324,
              "sourceIds": [
                "stores"
              ]
            }
          ],
          "note": "カードは年間決済額3,000万円未満などの条件で2.48%〜（3,000万円以上は3.24%）。決済端末は27,720円（税込）/台で購入。QUICPay+・iD・交通系IC・QRコード決済は3.24%。Alipay+ 等の率は表に無い。率の税込・税抜の表記は公式に無い",
          "sourceIds": [
            "stores"
          ]
        },
        {
          "id": "std-year",
          "name": "スタンダードプラン（年間契約）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額",
              "yen": 3300,
              "sourceIds": [
                "stores"
              ]
            },
            {
              "kind": "per",
              "label": "Visa・Mastercardの手数料（1.98%）",
              "input": "cardVm",
              "yen": 0.0198,
              "sourceIds": [
                "stores"
              ]
            },
            {
              "kind": "per",
              "label": "JCB・アメックス・Diners・Discoverの手数料（2.38%）",
              "input": "cardOther",
              "yen": 0.0238,
              "sourceIds": [
                "stores"
              ]
            },
            {
              "kind": "per",
              "label": "交通系電子マネー・QUICPayの手数料（3.24%）",
              "input": "emTransit",
              "yen": 0.0324,
              "sourceIds": [
                "stores"
              ]
            },
            {
              "kind": "per",
              "label": "そのほかの電子マネーの手数料（3.24%）",
              "input": "emOther",
              "yen": 0.0324,
              "sourceIds": [
                "stores"
              ]
            },
            {
              "kind": "per",
              "label": "国内のコード決済の手数料（3.24%）",
              "input": "qr",
              "yen": 0.0324,
              "sourceIds": [
                "stores"
              ]
            }
          ],
          "note": "月額3,300円（税込）。2027年2月1日以降の契約更新から4,950円（税込）に改定予定（公式）。年間3,000万円以上はカード2.98%。端末1台無償貸出（2台目から27,720円）。期間中の解約は返金なし",
          "sourceIds": [
            "stores"
          ]
        },
        {
          "id": "std-month",
          "name": "スタンダードプラン（月額契約）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額",
              "yen": 3960,
              "sourceIds": [
                "stores"
              ]
            },
            {
              "kind": "per",
              "label": "Visa・Mastercardの手数料（1.98%）",
              "input": "cardVm",
              "yen": 0.0198,
              "sourceIds": [
                "stores"
              ]
            },
            {
              "kind": "per",
              "label": "JCB・アメックス・Diners・Discoverの手数料（2.38%）",
              "input": "cardOther",
              "yen": 0.0238,
              "sourceIds": [
                "stores"
              ]
            },
            {
              "kind": "per",
              "label": "交通系電子マネー・QUICPayの手数料（3.24%）",
              "input": "emTransit",
              "yen": 0.0324,
              "sourceIds": [
                "stores"
              ]
            },
            {
              "kind": "per",
              "label": "そのほかの電子マネーの手数料（3.24%）",
              "input": "emOther",
              "yen": 0.0324,
              "sourceIds": [
                "stores"
              ]
            },
            {
              "kind": "per",
              "label": "国内のコード決済の手数料（3.24%）",
              "input": "qr",
              "yen": 0.0324,
              "sourceIds": [
                "stores"
              ]
            }
          ],
          "note": "月額3,960円（税込）。2027年2月1日以降の契約更新から6,930円（税込）に改定予定（公式）。端末は購入（27,720円/台）",
          "sourceIds": [
            "stores"
          ]
        }
      ]
    },
    {
      "id": "paypay",
      "name": "PayPay（お店の決済システム利用料）",
      "plans": [
        {
          "id": "normal",
          "name": "PayPay（ライトプランなし）",
          "segment": "both",
          "status": "open",
          "reason": "PayPay の手数料はコード決済の分だけで、カード・電子マネーはほかの会社の料金になるため、決済の手数料の合計を入れてくらべる",
          "note": "公式は税別1.98%（×1.1で2.178%）。PayPay のコード決済だけの料金なので、カード・電子マネーは別の会社の料金を足す。JPQR は税別2.95%。WeChat Pay の記載は無い。早期振込は売上の0.38%＋振込手数料（PayPay銀行20円・ほか200円、税別） 公式の料率：PayPay の決済システム利用料（税別1.98%×1.1） 2.18%・Alipay+ の決済システム利用料（税別1.98%×1.1） 2.18%",
          "sourceIds": [
            "pprate",
            "pp"
          ]
        },
        {
          "id": "light",
          "name": "PayPay ＋ PayPayマイストア ライトプラン",
          "segment": "both",
          "status": "open",
          "reason": "PayPay の手数料はコード決済の分だけで、カード・電子マネーはほかの会社の料金になるため、決済の手数料の合計を入れてくらべる",
          "note": "ライトプランは初期費用1,980円／加盟店・月額1,980円／店舗（どちらも税別）。1.60%は加盟店に紐づくすべての実店舗でライトプランに入っているときだけ、利用開始の翌月1日から 公式の料率：PayPay の決済システム利用料（税別1.60%×1.1） 1.76%・Alipay+ の決済システム利用料（税別1.98%×1.1） 2.18%",
          "sourceIds": [
            "pprate",
            "pp"
          ]
        }
      ]
    },
    {
      "id": "stera",
      "name": "stera pack（三井住友カード・三井住友銀行）",
      "plans": [
        {
          "id": "smart-reji",
          "name": "stera pack スマートレジビジネスプラン",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "サービス利用料（2年目以降）",
              "yen": 3300,
              "sourceIds": [
                "stera"
              ]
            },
            {
              "kind": "per",
              "label": "Visa・Mastercardの手数料（1.98%）",
              "input": "cardVm",
              "yen": 0.0198,
              "sourceIds": [
                "stera"
              ]
            },
            {
              "kind": "per",
              "label": "JCB・アメックス・Diners・Discoverの手数料（2.48%）",
              "input": "cardOther",
              "yen": 0.0248,
              "sourceIds": [
                "stera"
              ]
            },
            {
              "kind": "per",
              "label": "交通系電子マネー・QUICPayの手数料（3.24%）",
              "input": "emTransit",
              "yen": 0.0324,
              "sourceIds": [
                "stera"
              ]
            },
            {
              "kind": "per",
              "label": "そのほかの電子マネーの手数料（3.24%）",
              "input": "emOther",
              "yen": 0.0324,
              "sourceIds": [
                "stera"
              ]
            },
            {
              "kind": "per",
              "label": "国内のコード決済の手数料（3.24%）",
              "input": "qr",
              "yen": 0.0324,
              "sourceIds": [
                "stera"
              ]
            },
            {
              "kind": "per",
              "label": "Alipay+・WeChat Payの手数料（3.24%）",
              "input": "qrInbound",
              "yen": 0.0324,
              "sourceIds": [
                "stera"
              ]
            }
          ],
          "note": "サービス利用料は月3,300円（税込）。公式では利用開始から13か月目まで0円、14か月目以降は直近1年のキャッシュレス売上が一定以上なら無料（金額の表記が読み取りにくく要確認）。直近1年の Visa・Mastercard の売上が2,500万円を超えるとスタンダードプランに変わる。電子マネー・QR などは「その他の決済」3.24%として入れた（交通系の PiTaPa は対象外）。率の税込・税抜の表記は公式に無い。初期費用・端末代0円。振込手数料は三井住友銀行0円・ほか220円（税込）。公式ページの文字が一部読み取れなかった",
          "sourceIds": [
            "stera"
          ]
        },
        {
          "id": "standard",
          "name": "stera pack スタンダードプラン",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "サービス利用料（2年目以降）",
              "yen": 3300,
              "sourceIds": [
                "stera"
              ]
            },
            {
              "kind": "per",
              "label": "Visa・Mastercardの手数料（2.70%）",
              "input": "cardVm",
              "yen": 0.027,
              "sourceIds": [
                "stera"
              ]
            },
            {
              "kind": "per",
              "label": "JCB・アメックス・Diners・Discoverの手数料（3.24%）",
              "input": "cardOther",
              "yen": 0.0324,
              "sourceIds": [
                "stera"
              ]
            },
            {
              "kind": "per",
              "label": "交通系電子マネー・QUICPayの手数料（3.24%）",
              "input": "emTransit",
              "yen": 0.0324,
              "sourceIds": [
                "stera"
              ]
            },
            {
              "kind": "per",
              "label": "そのほかの電子マネーの手数料（3.24%）",
              "input": "emOther",
              "yen": 0.0324,
              "sourceIds": [
                "stera"
              ]
            },
            {
              "kind": "per",
              "label": "国内のコード決済の手数料（3.24%）",
              "input": "qr",
              "yen": 0.0324,
              "sourceIds": [
                "stera"
              ]
            },
            {
              "kind": "per",
              "label": "Alipay+・WeChat Payの手数料（3.24%）",
              "input": "qrInbound",
              "yen": 0.0324,
              "sourceIds": [
                "stera"
              ]
            }
          ],
          "note": "Visa・Mastercard 2.70%・JCB 等3.24%・その他の決済3.24%（公式の表）。サービス利用料はスマートレジビジネスプランと同じ扱いで入れた",
          "sourceIds": [
            "stera"
          ]
        },
        {
          "id": "market",
          "name": "stera market",
          "segment": "both",
          "status": "open",
          "reason": "三井住友カードの加盟店向けのページ（smbc-card.com）が開けず（403）、料金を公式で確かめられなかった",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "rakutenpay",
      "name": "楽天ペイ（実店舗決済）",
      "plans": [
        {
          "id": "light",
          "name": "ライトプラン",
          "segment": "both",
          "status": "open",
          "reason": "ブランドごとの決済手数料率は公式のヘルプページにあるが、開けなかった（JavaScriptの確認画面）。公式の店舗向けページには率の記載が無い。月額費用は無料（公式）",
          "note": "公式によると新規申込は一時停止中（緊急のセキュリティ対策のため）",
          "sourceIds": [
            "rk"
          ]
        },
        {
          "id": "standard",
          "name": "スタンダードプラン",
          "segment": "both",
          "status": "open",
          "reason": "月額費用2,200円（公式。税込・税抜の表記なし）、楽天ペイとクレジットカードの率は2.20%（公式ニュースリリース）だが、電子マネー・QR の率を公式で確かめられなかった",
          "note": "2年以上の利用が条件。新規申込は一時停止中（公式）",
          "sourceIds": [
            "rk",
            "rkpr"
          ]
        }
      ]
    },
    {
      "id": "usenpay",
      "name": "USEN PAY（USEN）",
      "plans": [
        {
          "id": "over-50",
          "name": "50万円以上の月（月額利用料0円）",
          "segment": "biz",
          "status": "open",
          "from": {
            "productId": "prod-3-4",
            "planId": "over-50"
          },
          "sourceIds": []
        },
        {
          "id": "10-to-50",
          "name": "10万円〜50万円未満の月",
          "segment": "biz",
          "status": "open",
          "from": {
            "productId": "prod-3-4",
            "planId": "10-to-50"
          },
          "sourceIds": []
        },
        {
          "id": "under-10",
          "name": "10万円未満の月",
          "segment": "biz",
          "status": "open",
          "from": {
            "productId": "prod-3-4",
            "planId": "under-10"
          },
          "sourceIds": []
        }
      ]
    }
  ],
  notes: [
    "決済の手数料は、売上の入れ方（ブランドごとの月の売上）で計算します。PayPay など一部の決済だけを使っている方は「ほかの会社」で手数料の合計を入れてくらべてください。"
  ],
};
