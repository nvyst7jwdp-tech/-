// 試算タブ：この商材のプランの名義（個人・法人）と、同じ会社のほかのプラン（公式で確かめた税込の額・出典つき）。形は ../simModelMore.ts。
import type { SimModelMore } from "../simModelMore";

export const MORE: SimModelMore = {
  productId: "prod-3-6",
  segments: {
    "standard-lte": "biz",
    "with-air-basic": "biz",
    "with-air-premium": "biz"
  },
  plans: [
    {
      "id": "with-air-nolte",
      "name": "USEN MUSIC with AIR LTE 通信なし PLAN",
      "segment": "biz",
      "note": "約款の料金表の税抜5,300円×1.1。中身（どうつなぐか）は約款に書かれていないので、申し込めるかと合わせて見積もりで確かめる",
      "lines": [
        {
          "kind": "fixed",
          "label": "基本利用料（with AIR LTE 通信なし PLAN）",
          "yen": 5830,
          "sourceIds": [
            "usenYakkan"
          ]
        },
        {
          "kind": "per",
          "label": "Bluetooth スピーカーのレンタル料",
          "input": "bt",
          "yen": 550,
          "sourceIds": [
            "usenYakkan"
          ]
        },
        {
          "kind": "per",
          "label": "BOX スピーカーのレンタル料",
          "input": "box",
          "yen": 440,
          "sourceIds": [
            "usenYakkan"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約事務手数料",
          "yen": 3300,
          "note": "税抜3,000円×1.1",
          "sourceIds": [
            "usenYakkan"
          ]
        }
      ]
    },
    {
      "id": "with-air-bgm",
      "name": "USEN MUSIC with AIR BGM 専用 PLAN",
      "segment": "biz",
      "note": "約款の料金表の税抜5,800円×1.1。通信量の上限など中身は約款に書かれていないので見積もりで確かめる",
      "lines": [
        {
          "kind": "fixed",
          "label": "基本利用料（with AIR BGM 専用 PLAN）",
          "yen": 6380,
          "sourceIds": [
            "usenYakkan"
          ]
        },
        {
          "kind": "per",
          "label": "Bluetooth スピーカーのレンタル料",
          "input": "bt",
          "yen": 550,
          "sourceIds": [
            "usenYakkan"
          ]
        },
        {
          "kind": "per",
          "label": "BOX スピーカーのレンタル料",
          "input": "box",
          "yen": 440,
          "sourceIds": [
            "usenYakkan"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約事務手数料",
          "yen": 3300,
          "note": "税抜3,000円×1.1",
          "sourceIds": [
            "usenYakkan"
          ]
        }
      ]
    }
  ],
  sources: [
    { id: "usenYakkan", label: "株式会社USEN USEN MUSIC サービス契約約款（2026年11月25日版・公式PDF）", url: "https://usen.com/legal/service/umusic.pdf", checkedDate: "2026-12-18" },
  ],
};
