// 試算タブ：この商材のプランの名義（個人・法人）と、同じ会社のほかのプラン（公式で確かめた税込の額・出典つき）。形は ../simModelMore.ts。
import type { SimModelMore } from "../simModelMore";

export const MORE: SimModelMore = {
  productId: "prod-4-11",
  segments: {
    "net-1g": "both",
    "net-5g": "both",
    "net-10g": "both"
  },
  plans: [
    {
      "id": "office-1g-dyn-2y",
      "name": "オフィスeo光ネット 1Gコース（動的・2年更新）",
      "segment": "biz",
      "note": "法人契約だけ（提供条件書）。大阪・京都・兵庫・奈良・和歌山・滋賀・福井の指定エリア。税抜6,200円×1.1（1Gコースは2026年4月1日利用分からの改定後の額）。月額に回線・プロバイダ・回線終端装置を含む。解約時は回線廃止費用 税抜10,000円",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額基本料金（回線＋プロバイダ）",
          "yen": 6820,
          "sourceIds": [
            "eo-office",
            "eo-office-rev"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約事務手数料",
          "yen": 3300,
          "note": "税抜3,000円×1.1",
          "sourceIds": [
            "eo-office"
          ]
        },
        {
          "label": "標準工事費",
          "yen": 29700,
          "note": "税抜27,000円×1.1。夜間・休日の工事は別に追加",
          "sourceIds": [
            "eo-office"
          ]
        }
      ]
    },
    {
      "id": "office-1g-ip1-2y",
      "name": "オフィスeo光ネット 1Gコース（固定IP1個・2年更新）",
      "segment": "biz",
      "note": "法人契約だけ（提供条件書）。大阪・京都・兵庫・奈良・和歌山・滋賀・福井の指定エリア。税抜8,300円×1.1（1Gコースは2026年4月1日利用分からの改定後の額）。月額に回線・プロバイダ・回線終端装置を含む。解約時は回線廃止費用 税抜10,000円",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額基本料金（回線＋プロバイダ）",
          "yen": 9130,
          "sourceIds": [
            "eo-office",
            "eo-office-rev"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約事務手数料",
          "yen": 3300,
          "note": "税抜3,000円×1.1",
          "sourceIds": [
            "eo-office"
          ]
        },
        {
          "label": "標準工事費",
          "yen": 29700,
          "note": "税抜27,000円×1.1。夜間・休日の工事は別に追加",
          "sourceIds": [
            "eo-office"
          ]
        }
      ]
    },
    {
      "id": "office-1g-dyn-1y",
      "name": "オフィスeo光ネット 1Gコース（動的・1年更新）",
      "segment": "biz",
      "note": "法人契約だけ（提供条件書）。大阪・京都・兵庫・奈良・和歌山・滋賀・福井の指定エリア。税抜7,200円×1.1（1Gコースは2026年4月1日利用分からの改定後の額）。月額に回線・プロバイダ・回線終端装置を含む。解約時は回線廃止費用 税抜10,000円",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額基本料金（回線＋プロバイダ）",
          "yen": 7920,
          "sourceIds": [
            "eo-office",
            "eo-office-rev"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約事務手数料",
          "yen": 3300,
          "note": "税抜3,000円×1.1",
          "sourceIds": [
            "eo-office"
          ]
        },
        {
          "label": "標準工事費",
          "yen": 29700,
          "note": "税抜27,000円×1.1。夜間・休日の工事は別に追加",
          "sourceIds": [
            "eo-office"
          ]
        }
      ]
    },
    {
      "id": "office-1g-ip1-1y",
      "name": "オフィスeo光ネット 1Gコース（固定IP1個・1年更新）",
      "segment": "biz",
      "note": "法人契約だけ（提供条件書）。大阪・京都・兵庫・奈良・和歌山・滋賀・福井の指定エリア。税抜10,300円×1.1（1Gコースは2026年4月1日利用分からの改定後の額）。月額に回線・プロバイダ・回線終端装置を含む。解約時は回線廃止費用 税抜10,000円",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額基本料金（回線＋プロバイダ）",
          "yen": 11330,
          "sourceIds": [
            "eo-office",
            "eo-office-rev"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約事務手数料",
          "yen": 3300,
          "note": "税抜3,000円×1.1",
          "sourceIds": [
            "eo-office"
          ]
        },
        {
          "label": "標準工事費",
          "yen": 29700,
          "note": "税抜27,000円×1.1。夜間・休日の工事は別に追加",
          "sourceIds": [
            "eo-office"
          ]
        }
      ]
    },
    {
      "id": "office-10g-dyn-2y",
      "name": "オフィスeo光ネット 10Gコース（動的・2年更新）",
      "segment": "biz",
      "note": "法人契約だけ（提供条件書）。大阪・京都・兵庫・奈良・和歌山・滋賀・福井の指定エリア。税抜9,800円×1.1（1Gコースは2026年4月1日利用分からの改定後の額）。月額に回線・プロバイダ・回線終端装置を含む。解約時は回線廃止費用 税抜10,000円",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額基本料金（回線＋プロバイダ）",
          "yen": 10780,
          "sourceIds": [
            "eo-office",
            "eo-office-rev"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約事務手数料",
          "yen": 3300,
          "note": "税抜3,000円×1.1",
          "sourceIds": [
            "eo-office"
          ]
        },
        {
          "label": "標準工事費",
          "yen": 29700,
          "note": "税抜27,000円×1.1。夜間・休日の工事は別に追加",
          "sourceIds": [
            "eo-office"
          ]
        }
      ]
    },
    {
      "id": "office-10g-ip1-2y",
      "name": "オフィスeo光ネット 10Gコース（固定IP1個・2年更新）",
      "segment": "biz",
      "note": "法人契約だけ（提供条件書）。大阪・京都・兵庫・奈良・和歌山・滋賀・福井の指定エリア。税抜11,900円×1.1（1Gコースは2026年4月1日利用分からの改定後の額）。月額に回線・プロバイダ・回線終端装置を含む。解約時は回線廃止費用 税抜10,000円",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額基本料金（回線＋プロバイダ）",
          "yen": 13090,
          "sourceIds": [
            "eo-office",
            "eo-office-rev"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約事務手数料",
          "yen": 3300,
          "note": "税抜3,000円×1.1",
          "sourceIds": [
            "eo-office"
          ]
        },
        {
          "label": "標準工事費",
          "yen": 29700,
          "note": "税抜27,000円×1.1。夜間・休日の工事は別に追加",
          "sourceIds": [
            "eo-office"
          ]
        }
      ]
    },
    {
      "id": "office-10g-dyn-1y",
      "name": "オフィスeo光ネット 10Gコース（動的・1年更新）",
      "segment": "biz",
      "note": "法人契約だけ（提供条件書）。大阪・京都・兵庫・奈良・和歌山・滋賀・福井の指定エリア。税抜10,800円×1.1（1Gコースは2026年4月1日利用分からの改定後の額）。月額に回線・プロバイダ・回線終端装置を含む。解約時は回線廃止費用 税抜10,000円",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額基本料金（回線＋プロバイダ）",
          "yen": 11880,
          "sourceIds": [
            "eo-office",
            "eo-office-rev"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約事務手数料",
          "yen": 3300,
          "note": "税抜3,000円×1.1",
          "sourceIds": [
            "eo-office"
          ]
        },
        {
          "label": "標準工事費",
          "yen": 29700,
          "note": "税抜27,000円×1.1。夜間・休日の工事は別に追加",
          "sourceIds": [
            "eo-office"
          ]
        }
      ]
    },
    {
      "id": "office-10g-ip1-1y",
      "name": "オフィスeo光ネット 10Gコース（固定IP1個・1年更新）",
      "segment": "biz",
      "note": "法人契約だけ（提供条件書）。大阪・京都・兵庫・奈良・和歌山・滋賀・福井の指定エリア。税抜13,900円×1.1（1Gコースは2026年4月1日利用分からの改定後の額）。月額に回線・プロバイダ・回線終端装置を含む。解約時は回線廃止費用 税抜10,000円",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額基本料金（回線＋プロバイダ）",
          "yen": 15290,
          "sourceIds": [
            "eo-office",
            "eo-office-rev"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約事務手数料",
          "yen": 3300,
          "note": "税抜3,000円×1.1",
          "sourceIds": [
            "eo-office"
          ]
        },
        {
          "label": "標準工事費",
          "yen": 29700,
          "note": "税抜27,000円×1.1。夜間・休日の工事は別に追加",
          "sourceIds": [
            "eo-office"
          ]
        }
      ]
    }
  ],
  sources: [
    { id: "eo-office", label: "オプテージ「オフィスｅｏ光ネット」の提供条件について（公式 PDF）", url: "https://support.optage.co.jp/contract/stipulation/stipulation05.pdf", checkedDate: "2026-12-18" },
    { id: "eo-office-rev", label: "オプテージ 2026年4月以降のオフィスeo光ネット料金改定のお知らせ（公式）", url: "https://support.optage.co.jp/news/2025/news018.html", checkedDate: "2026-12-18" },
  ],
};
