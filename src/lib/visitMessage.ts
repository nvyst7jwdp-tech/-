// 訪問のあとにお店へ送る連絡文の下書き（お礼・次の約束）。決まった文から作り、AI は使わない。
// 数字や効果の言い切り・料金の話は書かない。送る前に画面で直せる。

export type MessageChannel = "line" | "mail";

export interface VisitMessageInput {
  result: string;
  reason?: string;
  storeName: string;
  /** 名乗る名前（署名の名前、空ならアカウントの名前） */
  repName: string;
  /** 次の連絡の日（YYYY-MM-DD）。決めていなければ空 */
  nextDate?: string;
  signature?: { url: string; contact: string };
}

const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

/** 12月19日（土） */
export function dateWithWeekday(ymd: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  if (!m) return "";
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return `${d.getMonth() + 1}月${d.getDate()}日（${WEEK[d.getDay()]}）`;
}

/** 結果ごとの本文（呼びかけと署名を除く） */
function core(input: VisitMessageInput): string[] {
  const when = input.nextDate ? dateWithWeekday(input.nextDate) : "";
  switch (input.result) {
    case "会えた":
      return [
        "本日はお忙しいところお時間をいただき、ありがとうございました。",
        "お店のこだわりやお考えを直接うかがえて、とても参考になりました。",
        when
          ? `お話しした内容をまとめて、${when}ごろにあらためてご連絡いたします。`
          : "お話しした内容をまとめて、あらためてご連絡いたします。",
        "それまでに気になることがあれば、いつでもお気軽にお知らせください。",
      ];
    case "不在":
      return [
        "本日お店にうかがいましたが、お会いできませんでしたので、ご連絡いたしました。",
        "「ぐるポ」の無料取材について、少しだけお話しできればと思っております。",
        when
          ? `${when}ごろにあらためてうかがう予定です。ご都合のよい日時があれば、このままご返信いただけますと助かります。`
          : "ご都合のよい日時があれば、このままご返信いただけますと助かります。",
      ];
    case "また来て":
      return [
        "本日はお忙しいところ、ありがとうございました。",
        when
          ? `お伝えいただいたとおり、${when}ごろにあらためてご連絡いたします。`
          : "お伝えいただいたとおり、日をあらためてご連絡いたします。",
        "そのときにご都合が合わないようでしたら、お気軽にお知らせください。",
      ];
    case "断られた":
      return [
        input.reason === "忙しい・時間がない"
          ? "本日はお忙しいところ、お時間をいただきありがとうございました。"
          : "本日はお時間をいただき、ありがとうございました。",
        "お考えをうかがえて、ありがたかったです。",
        "今後、お店のことで何かお役に立てそうなことがあれば、いつでもお気軽にご連絡ください。",
      ];
    default:
      return ["本日はありがとうございました。"];
  }
}

function signatureLines(input: VisitMessageInput): string[] {
  const url = input.signature?.url.trim() ?? "";
  const contact = input.signature?.contact.trim() ?? "";
  return [
    "――――――――――――――",
    "グルメSNS「ぐるポ」編集部",
    `担当：${input.repName}`,
    ...(url ? [`URL：${url}`] : []),
    ...(contact ? [`連絡先：${contact}`] : []),
    "――――――――――――――",
  ];
}

export function buildVisitMessage(input: VisitMessageInput, channel: MessageChannel): { subject: string; body: string } {
  const store = input.storeName.trim() || "お店";
  const rep = input.repName.trim() || "営業担当";
  const normalized = { ...input, repName: rep };
  const lines = core(normalized);
  if (channel === "line") {
    const body = [`${store}さま`, `「ぐるポ」編集部の${rep}です。`, ...lines, "どうぞよろしくお願いいたします。"].join("\n");
    return { subject: "", body };
  }
  const subject =
    input.result === "不在" ? `【ぐるポ】本日うかがいました（${store}様）` : `【ぐるポ】本日のお礼（${store}様）`;
  const body = [
    `${store}`,
    "ご担当者様",
    "",
    `グルメSNS「ぐるポ」編集部の${rep}です。`,
    "",
    ...lines,
    "",
    "今後ともどうぞよろしくお願いいたします。",
    "",
    ...signatureLines(normalized),
  ].join("\n");
  return { subject, body };
}

/** メールのアプリで開く（宛先は空。件名と本文を入れる） */
export function mailtoUrl(subject: string, body: string): string {
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`;
}

/** LINE で送る相手を選ぶ画面を開く */
export function lineShareUrl(text: string): string {
  return `https://line.me/R/share?text=${encodeURIComponent(text)}`;
}
