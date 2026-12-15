import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "お店の固定電話は、メタル線の加入電話と光回線のひかり電話。番号は移せることが多いが、停電中のひかり電話は使えない。",
  groups: [
    {
      title: "しくみ・仕様",
      rows: [
        { label: "加入電話とひかり電話の違い", value: "加入電話は電話回線（メタル線）を使う。ひかり電話は光ファイバーを使い、フレッツ光かコラボ光と合わせて使う", sourceIds: ["east"] },
        { label: "停電のとき（ひかり電話）", value: "緊急通報を含めて通話できない。UPS（無停電電源装置）などで一定時間通話できる場合がある", sourceIds: ["east", "west"] },
        { label: "緊急通報", value: "ひかり電話でも110番・119番・171番などにつながる", sourceIds: ["east"] },
        { label: "電話機・FAX", value: "今の電話機・FAXはそのまま使えることが多いが、G4FAXなど一部は使えない", sourceIds: ["east"] },
        { label: "非常通報装置", value: "緊急通報装置をつなぐ回線としてひかり電話を使えない場合がある", sourceIds: ["east"] },
        { label: "INSネット（ISDN）", value: "2024年8月31日に新規販売終了、2028年12月31日にサービス提供終了（NTT東日本）", sourceIds: ["east"] },
      ],
    },
    {
      title: "料金・手数料（ひかり電話）",
      rows: [
        { label: "基本プラン", value: "月額550円（NTT東日本は税込と明記。フレッツ光の月額に上乗せ）", sourceIds: ["east", "west"] },
        { label: "固定電話あて", value: "全国一律3分8.8円（2027年3月31日まで）", sourceIds: ["east", "west"] },
        { label: "携帯電話あて", value: "1分（60秒）17.6円（2027年3月31日まで）", sourceIds: ["east", "west"] },
        { label: "2027年4月の改定", value: "NTT東日本・西日本とも2027年4月1日利用分から通話料などを改定（NTT西日本は固定あて3分9.9円・携帯あて1分19.8円）", sourceIds: ["west", "kaitei"] },
        { label: "番号ごとの負担", value: "電話ユニバーサルサービス料・電話リレーサービス料が1番号ごとにかかる", sourceIds: ["east", "west"] },
      ],
    },
    {
      title: "番号・工事",
      rows: [
        { label: "番号ポータビリティ", value: "今の固定電話の番号をひかり電話でも同じ番号で使える（一部できない場合あり）", sourceIds: ["east"] },
        { label: "同番移行工事費", value: "1番号ごとに2,200円（NTT東日本・税込）", sourceIds: ["east"] },
        { label: "加入電話の休止", value: "解約ではなく利用休止にすると休止工事費1,100円", sourceIds: ["east", "west"] },
        { label: "ひかり電話で新しく取った番号", value: "NTTの加入電話・INSネットにはそのまま移せない。ほかの会社の固定電話には移せる", sourceIds: ["east"] },
        { label: "番号帯の違うエリア", value: "ひかり電話と他社の固定電話で新しく取った番号の市外局番が違うエリアでは、同じ場所でも番号を移せない場合がある", sourceIds: ["east"] },
      ],
    },
  ],
  toConfirm: [
    "お店の番号を最初にどこで取ったか（加入電話からか、ひかり電話で新しく取ったか）。お店ごとに違う。",
    "FAX・レジ・警備の機械が電話回線を使っているか（機種ごとに違う）。",
    "加入電話の今の月額（お店の契約で違う。請求書で確かめる）。",
    "光コラボの会社の電話サービスの料金（会社ごとに違う）。",
  ],
  sources: [
    { id: "east", label: "ひかり電話（NTT東日本 フレッツ公式）", url: "https://flets.com/hikaridenwa/", checkedDate: "2026-12-15" },
    { id: "west", label: "ひかり電話（NTT西日本 フレッツ公式）", url: "https://flets-w.com/hikaridenwa/", checkedDate: "2026-12-15" },
    { id: "kaitei", label: "一部サービスの料金および工事費等の改定（NTT東日本）", url: "https://flets.com/2027kaitei/", checkedDate: "2026-12-15" },
  ],
};
