// 試算タブ：この商材のプランの名義（個人・法人）と、同じ会社のほかのプラン（公式で確かめた税込の額・出典つき）。形は ../simModelMore.ts。
import type { SimModelMore } from "../simModelMore";

export const MORE: SimModelMore = {
  productId: "prod-3-2",
  segments: {
    "family-new": "biz",
    "family-switch": "biz",
    "mansion-new": "biz",
    "mansion-switch": "biz"
  },
  plans: [
    {
      "id": "family-std",
      "name": "ファミリー（戸建て）・通常（にねん割なし）",
      "segment": "biz",
      "note": "にねん割に入らないときの回線の月額（公式の「通常」）。工事・手数料は新規の額。転用・事業者変更なら工事なしで事務手数料3,850円",
      "lines": [
        {
          "kind": "fixed",
          "label": "回線の月額（通常）",
          "yen": 5478,
          "sourceIds": [
            "usen-plus"
          ]
        },
        {
          "kind": "fixed",
          "label": "プロバイダ USEN NET v6",
          "yen": 1870,
          "sourceIds": [
            "usen-net"
          ]
        }
      ],
      "initial": [
        {
          "label": "新規開通工事費",
          "yen": 22000,
          "sourceIds": [
            "usen-plus"
          ]
        },
        {
          "label": "事務手数料（USEN光 plus・新規）",
          "yen": 4950,
          "sourceIds": [
            "usen-plus"
          ]
        },
        {
          "label": "事務手数料（USEN NET）",
          "yen": 3300,
          "sourceIds": [
            "usen-net"
          ]
        }
      ]
    },
    {
      "id": "mansion-std",
      "name": "マンション（ビル・集合住宅）・通常（にねん割なし）",
      "segment": "biz",
      "note": "にねん割に入らないときの回線の月額（公式の「通常」）。工事・手数料は新規の額。転用・事業者変更なら工事なしで事務手数料3,850円",
      "lines": [
        {
          "kind": "fixed",
          "label": "回線の月額（通常）",
          "yen": 3828,
          "sourceIds": [
            "usen-plus"
          ]
        },
        {
          "kind": "fixed",
          "label": "プロバイダ USEN NET v6",
          "yen": 1870,
          "sourceIds": [
            "usen-net"
          ]
        }
      ],
      "initial": [
        {
          "label": "新規開通工事費",
          "yen": 22000,
          "sourceIds": [
            "usen-plus"
          ]
        },
        {
          "label": "事務手数料（USEN光 plus・新規）",
          "yen": 4950,
          "sourceIds": [
            "usen-plus"
          ]
        },
        {
          "label": "事務手数料（USEN NET）",
          "yen": 3300,
          "sourceIds": [
            "usen-net"
          ]
        }
      ]
    },
    {
      "id": "xg-new",
      "name": "USEN光 plus XG（10ギガ）・新規",
      "segment": "biz",
      "note": "ファミリー・マンション同じ額。にねん割（24か月ごとの自動更新、更新月以外の解約は10,000円・非課税）。通常は6,578円。ひかり電話を付けると機器設置費用1,650円が別",
      "lines": [
        {
          "kind": "fixed",
          "label": "回線の月額（にねん割）",
          "yen": 5720,
          "sourceIds": [
            "usen-xg"
          ]
        },
        {
          "kind": "fixed",
          "label": "専用ルーター レンタル（必須）",
          "yen": 550,
          "sourceIds": [
            "usen-xg"
          ]
        },
        {
          "kind": "fixed",
          "label": "プロバイダ USEN NET v6 XG（10G・USEN光 plus XG／フレッツ光クロス対応）",
          "yen": 2420,
          "sourceIds": [
            "usen-net"
          ]
        }
      ],
      "initial": [
        {
          "label": "新規開通工事費",
          "yen": 22000,
          "sourceIds": [
            "usen-xg"
          ]
        },
        {
          "label": "事務手数料（新規）",
          "yen": 4950,
          "sourceIds": [
            "usen-xg"
          ]
        },
        {
          "label": "事務手数料（USEN NET）",
          "yen": 3300,
          "sourceIds": [
            "usen-net"
          ]
        }
      ]
    },
    {
      "id": "xg-switch",
      "name": "USEN光 plus XG（10ギガ）・転用／事業者変更",
      "segment": "biz",
      "note": "フレッツ光クロス・ほかの光コラボ（10ギガ）からの切り替え。事業者変更の事務手数料3,850円、転用は無料（公式）。ページの表の並びから読み取った対応なので申し込み前に確かめる",
      "lines": [
        {
          "kind": "fixed",
          "label": "回線の月額（にねん割）",
          "yen": 5720,
          "sourceIds": [
            "usen-xg"
          ]
        },
        {
          "kind": "fixed",
          "label": "専用ルーター レンタル（必須）",
          "yen": 550,
          "sourceIds": [
            "usen-xg"
          ]
        },
        {
          "kind": "fixed",
          "label": "プロバイダ USEN NET v6 XG（10G・USEN光 plus XG／フレッツ光クロス対応）",
          "yen": 2420,
          "sourceIds": [
            "usen-net"
          ]
        }
      ],
      "initial": [
        {
          "label": "事務手数料（事業者変更）",
          "yen": 3850,
          "note": "転用は無料",
          "sourceIds": [
            "usen-xg"
          ]
        },
        {
          "label": "事務手数料（USEN NET）",
          "yen": 3300,
          "sourceIds": [
            "usen-net"
          ]
        }
      ]
    }
  ],
  sources: [
    { id: "usen-plus", label: "USEN NETWORKS USEN光 plus 料金プラン・初期費用（公式）", url: "https://usen-networks.ne.jp/hikariplus/", checkedDate: "2026-12-18" },
    { id: "usen-xg", label: "USEN NETWORKS USEN光 plus XG 料金・初期費用（公式）", url: "https://usen-networks.ne.jp/plus_xg/", checkedDate: "2026-12-18" },
    { id: "usen-net", label: "USEN NETWORKS USEN NET 料金プラン・初期費用（公式）", url: "https://usen-networks.ne.jp/net/", checkedDate: "2026-12-18" },
  ],
};
