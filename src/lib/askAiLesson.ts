/* =====================================================================
   AIタブ「AIに聞く」：研修スライド（今までの形。光回線のくわしい料金表など）を、
   AIに渡す文章にまとめる。資料型（trainingDeck*.ts）は askAi.ts の deckContext。
   ===================================================================== */
import type { Block, Money, TrainingLesson } from "../data/trainingLessonTypes";
import { ASK_DECK_MAX } from "./askAi.ts";

const clean = (t: string) => String(t ?? "").replace(/\s+/g, " ").replace(/==(.+?)==/g, "$1").trim();

function isMoney(v: unknown): v is Money {
  return typeof v === "object" && v !== null && "amountYen" in v;
}

/** 金額の文字（確かめていない金額は「公式で確認」） */
export function moneyLine(m: Money): string {
  if (m.status === "official_check" || m.amountYen === null) return "公式で確認";
  const unit = m.unit ? `/${m.unit}` : "";
  const tax = m.tax === "不明" ? "" : `（${m.tax}）`;
  const note = m.note ? `［${clean(m.note)}］` : "";
  return `${m.amountYen.toLocaleString("ja-JP")}円${m.minimum ? "〜" : ""}${unit}${tax}${note}（確認日 ${m.checkedDate}）`;
}

const cell = (v: unknown): string => (isMoney(v) ? moneyLine(v) : clean(String(v ?? "")));

function blockLines(b: Block): string[] {
  const out: string[] = [];
  switch (b.type) {
    case "text":
    case "genreSummary":
      out.push(clean(b.body));
      break;
    case "callout":
      out.push(`※${clean(b.body)}`);
      break;
    case "talk":
      out.push(`言い方の例：${/^「/.test(clean(b.body)) ? clean(b.body) : `「${clean(b.body)}」`}`);
      break;
    case "bullets":
      if (b.title) out.push(`■${clean(b.title)}`);
      out.push(...b.items.map((x) => `- ${clean(x)}`));
      break;
    case "keypoint":
      out.push("■要点", ...b.items.map((x) => `- ${clean(x)}`));
      break;
    case "planTable":
      out.push("■料金の表");
      for (const g of b.table.groups) {
        for (const r of g.rows) {
          out.push(`- ${clean(g.label)}：${b.table.columns.map((c) => `${clean(c.label)}＝${cell(r.cells[c.key])}`).join("／")}`);
        }
      }
      out.push(...(b.table.footnotes ?? []).map((f) => `※${clean(f)}`));
      break;
    case "costCompare":
      out.push("■初期費用・キャンペーンのあとの金額");
      for (const r of b.rows) {
        const after = isMoney(r.afterCampaign) ? moneyLine(r.afterCampaign) : clean(r.afterCampaign.text);
        const camp = r.campaign
          ? `（${clean(r.campaign.name)}${r.campaign.period ? `・${clean(r.campaign.period)}` : ""}${r.campaign.endDate ? `・${r.campaign.endDate}まで` : ""}${(r.campaign.conditions ?? []).length > 0 ? `・条件：${r.campaign.conditions!.map(clean).join("、")}` : ""}）`
          : "";
        out.push(`- ${clean(r.item)}：通常 ${moneyLine(r.normal)} → キャンペーン後 ${after}${camp}`);
      }
      break;
    case "pricingTables":
      out.push("■料金の表");
      for (const p of b.extras.plans) {
        const parts = [
          p.monthly && `${b.extras.labels?.monthly ?? "月額"} ${moneyLine(p.monthly)}`,
          p.initial && `${b.extras.labels?.initial ?? "初期費用"} ${moneyLine(p.initial)}`,
          p.construction && `${b.extras.labels?.construction ?? "工事費"} ${moneyLine(p.construction)}`,
          p.perk && `${b.extras.labels?.perk ?? "特典"} ${clean(p.perk)}`,
        ].filter(Boolean);
        out.push(`- ${clean(p.name)}：${parts.join("／")}`);
      }
      break;
    case "bundle": {
      const x = b.bundle;
      if (x.exists === "no") out.push("■セット割：なし");
      else
        out.push(
          `■セット割：${x.exists === "yes" ? "あり" : "公式で確認"}${x.name ? `（${clean(x.name)}）` : ""}${x.targetMobiles?.length ? ` 対象：${x.targetMobiles.map(clean).join("・")}` : ""}${x.discount ? ` 割引 ${moneyLine(x.discount)}` : ""}`,
          ...(x.conditions ?? []).map((c) => `- 条件：${clean(c)}`),
        );
      break;
    }
    case "compareAngles":
      out.push(`■他との違い（${b.rivals.map((r) => clean(r.name)).join("・")}と比べて）`);
      for (const a of b.angles) {
        const mark = a.verdict === "win" ? "強い" : a.verdict === "lose" ? "他社が強い" : "同じくらい";
        out.push(`- ${clean(a.label)}：この商材＝${clean(a.self)}／${b.rivals.map((r) => `${clean(r.name)}＝${clean(a.rivals[r.id] ?? "")}`).join("／")}（${mark}）`);
      }
      break;
    case "flowSteps":
      out.push("■申込の流れ", ...b.steps.map((s, i) => `${i + 1}. ${clean(s.title)}（${s.who}${s.days ? `・${s.days}` : ""}）${s.prepare ? ` 準備：${clean(s.prepare)}` : ""}`));
      if (b.totalNote) out.push(`※${clean(b.totalNote)}`);
      break;
    case "chart": {
      const c = b.chart;
      const origin = c.origin === "third_party" ? "公式以外のデータ" : c.origin === "official_calc" ? "公式の金額から計算" : "各社の公式料金";
      out.push(`■${clean(c.title)}（${origin}・単位：${c.unit}・確認日 ${c.sources.map((s) => s.checkedDate).join("・")}）`);
      out.push(...c.items.map((i) => `- ${clean(i.label)}：${i.value}${i.sub ? `（${clean(i.sub)}）` : ""}`));
      break;
    }
    default:
      break;
  }
  return out;
}

/** 研修スライドの章の中身を、AIに渡す文章にまとめる（商材データから描く部品は基本の資料で渡すので入れない） */
export function lessonContext(lesson: TrainingLesson, max = ASK_DECK_MAX): string {
  const out: string[] = [];
  for (const ch of lesson.chapters) {
    const lines = ch.blocks.flatMap(blockLines);
    if (lines.length === 0) continue;
    out.push(`【${clean(ch.title)}】${ch.conclusion ? `結論：${clean(ch.conclusion)}` : ""}`, ...lines);
  }
  let text = out.join("\n");
  if (text.length > max) text = text.slice(0, max - 1) + "…";
  return text;
}
