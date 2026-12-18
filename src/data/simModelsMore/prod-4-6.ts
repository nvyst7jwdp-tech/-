// 試算タブ：この商材のプランの名義（個人・法人）と、同じ会社のほかのプラン（公式で確かめた税込の額・出典つき）。形は ../simModelMore.ts。
import type { SimModelMore } from "../simModelMore";

export const MORE: SimModelMore = {
  productId: "prod-4-6",
  segments: {
    "home-1g": "home",
    "home-6g": "home",
    "home-10g": "home",
    "mansion-1g-low": "home",
    "mansion-1g-high": "home"
  },
  plans: [
    {
      "id": "plus-1g",
      "name": "プラスタイプ 1ギガ（個人事業主・SOHO向け）",
      "segment": "biz",
      "note": "税抜5,800円×1.1。ギガスタート割（開通の翌月から11か月 税抜1,300円引き）は1年目だけなので入れていない",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額料金（13か月目以降の通常料金・プロバイダ込み）",
          "yen": 6380,
          "sourceIds": [
            "bbiq-biz"
          ]
        },
        {
          "kind": "discount",
          "label": "BBIQつづけて割",
          "yen": 550,
          "optional": true,
          "condition": "36か月ごとの自動更新（プラスタイプ）。更新月とその後2か月以外の解約は月額基本料金1か月分（税抜500円×1.1）",
          "sourceIds": [
            "bbiq-biz"
          ]
        },
        {
          "kind": "discount",
          "label": "九電グループまとめてあんしん割",
          "yen": 330,
          "optional": true,
          "condition": "九州電力の契約と同じ姓・同じ住所で申し込み（最大。税抜300円×1.1）",
          "sourceIds": [
            "bbiq-biz"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約事務手数料",
          "yen": 880,
          "note": "税抜800円×1.1",
          "sourceIds": [
            "bbiq-biz"
          ]
        },
        {
          "label": "標準工事費",
          "yen": 43560,
          "note": "税抜39,600円×1.1。分割1,815円×24回（つづけて割は1,210円×36回）。標準工事費相当割で同じ額を月額から引く（過去6か月に BBIQ を使っていたときは対象外）",
          "sourceIds": [
            "bbiq-biz"
          ]
        }
      ]
    },
    {
      "id": "plus-6g",
      "name": "プラスタイプ 6ギガ（個人事業主・SOHO向け）",
      "segment": "biz",
      "note": "福岡・長崎・宮崎・熊本県御船町の一部だけ。税抜6,500円×1.1。ギガスタート割（開通の翌月から11か月 税抜1,300円引き）は1年目だけなので入れていない",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額料金（13か月目以降の通常料金・プロバイダ込み）",
          "yen": 7150,
          "sourceIds": [
            "bbiq-biz"
          ]
        },
        {
          "kind": "discount",
          "label": "BBIQつづけて割",
          "yen": 550,
          "optional": true,
          "condition": "36か月ごとの自動更新（プラスタイプ）。更新月とその後2か月以外の解約は月額基本料金1か月分（税抜500円×1.1）",
          "sourceIds": [
            "bbiq-biz"
          ]
        },
        {
          "kind": "discount",
          "label": "九電グループまとめてあんしん割",
          "yen": 330,
          "optional": true,
          "condition": "九州電力の契約と同じ姓・同じ住所で申し込み（最大。税抜300円×1.1）",
          "sourceIds": [
            "bbiq-biz"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約事務手数料",
          "yen": 880,
          "note": "税抜800円×1.1",
          "sourceIds": [
            "bbiq-biz"
          ]
        },
        {
          "label": "標準工事費",
          "yen": 43560,
          "note": "税抜39,600円×1.1。分割1,815円×24回（つづけて割は1,210円×36回）。標準工事費相当割で同じ額を月額から引く（過去6か月に BBIQ を使っていたときは対象外）",
          "sourceIds": [
            "bbiq-biz"
          ]
        }
      ]
    },
    {
      "id": "plus-10g",
      "name": "プラスタイプ 10ギガ（個人事業主・SOHO向け）",
      "segment": "biz",
      "note": "福岡・長崎・宮崎・熊本県御船町の一部だけ。税抜6,700円×1.1。ギガスタート割（開通の翌月から11か月 税抜1,300円引き）は1年目だけなので入れていない",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額料金（13か月目以降の通常料金・プロバイダ込み）",
          "yen": 7370,
          "sourceIds": [
            "bbiq-biz"
          ]
        },
        {
          "kind": "discount",
          "label": "BBIQつづけて割",
          "yen": 550,
          "optional": true,
          "condition": "36か月ごとの自動更新（プラスタイプ）。更新月とその後2か月以外の解約は月額基本料金1か月分（税抜500円×1.1）",
          "sourceIds": [
            "bbiq-biz"
          ]
        },
        {
          "kind": "discount",
          "label": "九電グループまとめてあんしん割",
          "yen": 330,
          "optional": true,
          "condition": "九州電力の契約と同じ姓・同じ住所で申し込み（最大。税抜300円×1.1）",
          "sourceIds": [
            "bbiq-biz"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約事務手数料",
          "yen": 880,
          "note": "税抜800円×1.1",
          "sourceIds": [
            "bbiq-biz"
          ]
        },
        {
          "label": "標準工事費",
          "yen": 43560,
          "note": "税抜39,600円×1.1。分割1,815円×24回（つづけて割は1,210円×36回）。標準工事費相当割で同じ額を月額から引く（過去6か月に BBIQ を使っていたときは対象外）",
          "sourceIds": [
            "bbiq-biz"
          ]
        }
      ]
    },
    {
      "id": "office-1g",
      "name": "オフィスタイプ 1ギガ（中小企業向け）",
      "segment": "biz",
      "note": "税抜10,300円×1.1。固定IPアドレス1個込み・メール30個まで。24か月以内の解約は月額基本料金1か月分",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額基本料金（固定IPアドレス1個込み・プロバイダ込み）",
          "yen": 11330,
          "sourceIds": [
            "bbiq-biz"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約事務手数料",
          "yen": 880,
          "note": "税抜800円×1.1",
          "sourceIds": [
            "bbiq-biz"
          ]
        },
        {
          "label": "初期工事費",
          "yen": 45760,
          "note": "税抜41,600円×1.1",
          "sourceIds": [
            "bbiq-biz"
          ]
        }
      ]
    },
    {
      "id": "office-6g",
      "name": "オフィスタイプ 6ギガ（中小企業向け）",
      "segment": "biz",
      "note": "福岡・長崎・宮崎・熊本県御船町の一部だけ。税抜11,000円×1.1。固定IPアドレス1個込み・メール30個まで。24か月以内の解約は月額基本料金1か月分",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額基本料金（固定IPアドレス1個込み・プロバイダ込み）",
          "yen": 12100,
          "sourceIds": [
            "bbiq-biz"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約事務手数料",
          "yen": 880,
          "note": "税抜800円×1.1",
          "sourceIds": [
            "bbiq-biz"
          ]
        },
        {
          "label": "初期工事費",
          "yen": 45760,
          "note": "税抜41,600円×1.1",
          "sourceIds": [
            "bbiq-biz"
          ]
        }
      ]
    },
    {
      "id": "office-10g",
      "name": "オフィスタイプ 10ギガ（中小企業向け）",
      "segment": "biz",
      "note": "福岡・長崎・宮崎・熊本県御船町の一部だけ。税抜11,200円×1.1。固定IPアドレス1個込み・メール30個まで。24か月以内の解約は月額基本料金1か月分",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額基本料金（固定IPアドレス1個込み・プロバイダ込み）",
          "yen": 12320,
          "sourceIds": [
            "bbiq-biz"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約事務手数料",
          "yen": 880,
          "note": "税抜800円×1.1",
          "sourceIds": [
            "bbiq-biz"
          ]
        },
        {
          "label": "初期工事費",
          "yen": 45760,
          "note": "税抜41,600円×1.1",
          "sourceIds": [
            "bbiq-biz"
          ]
        }
      ]
    }
  ],
  sources: [
    { id: "bbiq-biz", label: "QTnet BBIQ 光インターネット 中小企業・SOHO向け 料金（公式）", url: "https://www.bbiq.jp/biz/internet/", checkedDate: "2026-12-18" },
  ],
};
