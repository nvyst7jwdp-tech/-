// 試算タブ：この商材のプランの名義（個人・法人）と、同じ会社のほかのプラン（公式で確かめた税込の額・出典つき）。形は ../simModelMore.ts。
import type { SimModelMore } from "../simModelMore";

export const MORE: SimModelMore = {
  productId: "prod-4-5",
  segments: {
    "house-1g": "both",
    "mansion-1g": "both",
    "house-1g-free": "both",
    "mansion-1g-free": "both",
    "10g": "both"
  },
  plans: [
    {
      "id": "10g-free",
      "name": "10ギガ 戸建て・マンション（定期契約なし）",
      "segment": "both",
      "note": "タイプA（OCN インターネット・プロバイダ料金込み）。解約金はかからない。一部のエリアだけ。工事料は10ギガ（2年定期）と同じく工事の内容で変わる",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額料金（10ギガ タイプA・定期契約なし）",
          "yen": 8030,
          "sourceIds": [
            "docomo-charge"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約事務手数料",
          "yen": 4950,
          "sourceIds": [
            "docomo-charge"
          ]
        }
      ]
    }
  ],
  sources: [
    { id: "docomo-charge", label: "NTTドコモ ドコモ光 料金プラン（公式）", url: "https://www.docomo.ne.jp/internet/hikari/charge/", checkedDate: "2026-12-18" },
  ],
};
