// 公式ページの見張り：研修資料の出典ページを開き、金額・率・日付などの数字が入った文を前回と比べる。
// 使い方: node scripts/officialWatch/watch.mjs <urls.json> <state.json> <report.md> [<sim-stale.json>]
//   state.json … 前回の中身（無ければ今回を基準として保存するだけ）
//   report.md  … 変わったページ・開けなかったページの報告（何も無ければ作らない）
//   sim-stale.json … 試算の金額で古くなっているもの（collectUrls.ts が作る。中身が変わった日と、そのあと7日ごとに知らせる）
// 秘密の値は使わない。ページを読むだけで、どこにも書き込まない。
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const TIMEOUT_MS = 25000;
const CONCURRENCY = 6;
const MAX_LINES = 400;
// 数字の入った文のうち、料金・条件にかかわりそうなものだけ見る
const KEEP = /\d/;
const TOPIC = /円|％|%|税|手数料|料金|月額|年額|初期|割引|還元|ポイント|kWh|kW|Mbps|Gbps|契約|解約|違約|期間|年|ヶ月|か月|カ月|日|最大|最低|以上|以下|まで|キャンペーン|特典/;
// 毎回変わりやすい・意味のない行は外す
const NOISE = /©|copyright|all rights reserved|cookie|javascript/i;

function decode(s) {
  return s
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&yen;/g, "¥")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

export function extractLines(html) {
  const text = decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<(br|\/p|\/div|\/li|\/tr|\/h[1-6]|\/dt|\/dd|\/th|\/td)[^>]*>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
  );
  const out = [];
  const seen = new Set();
  for (const raw of text.split(/\n|。/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (line.length < 4 || line.length > 220) continue;
    if (!KEEP.test(line) || !TOPIC.test(line) || NOISE.test(line)) continue;
    if (seen.has(line)) continue;
    seen.add(line);
    out.push(line);
    if (out.length >= MAX_LINES) break;
  }
  return out;
}

async function fetchPage(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: ctrl.signal,
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; official-page-watch/1.0)",
        accept: "text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8",
        "accept-language": "ja,en;q=0.5",
      },
    });
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
    const type = res.headers.get("content-type") ?? "";
    const buf = Buffer.from(await res.arrayBuffer());
    if (/pdf/i.test(type) || /\.pdf($|\?)/i.test(url)) {
      // PDF は中身を読まず、ファイルが変わったかだけ見る
      return { ok: true, pdf: true, hash: createHash("sha256").update(buf).digest("hex").slice(0, 16), lines: [] };
    }
    const lines = extractLines(buf.toString("utf8"));
    return { ok: true, hash: createHash("sha256").update(lines.join("\n")).digest("hex").slice(0, 16), lines };
  } catch (e) {
    return { ok: false, error: e?.name === "AbortError" ? "時間切れ" : String(e?.message ?? e).slice(0, 80) };
  } finally {
    clearTimeout(timer);
  }
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** 試算の古いものを今日知らせるか。中身が前と変わった日と、前に知らせてから7日たった日だけ */
export function simStaleToReport(items, prevSim, now = Date.now()) {
  const sig = createHash("sha256").update(JSON.stringify(items)).digest("hex").slice(0, 16);
  if (items.length === 0) return { report: false, state: { sig, reportedAt: null } };
  const last = prevSim?.reportedAt ? Date.parse(prevSim.reportedAt) : NaN;
  const report = prevSim?.sig !== sig || !Number.isFinite(last) || now - last >= 7 * DAY_MS - 60 * 60 * 1000;
  return { report, state: { sig, reportedAt: report ? new Date(now).toISOString() : prevSim.reportedAt } };
}

async function main() {
  const [, , urlsPath, statePath, reportPath, simStalePath] = process.argv;
  const urls = JSON.parse(readFileSync(urlsPath, "utf8"));
  const prev = existsSync(statePath) ? JSON.parse(readFileSync(statePath, "utf8")) : null;
  const prevPages = prev?.pages ?? {};
  const results = new Array(urls.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (next < urls.length) {
        const i = next++;
        results[i] = await fetchPage(urls[i].url);
      }
    })
  );

  const pages = {};
  const changed = [];
  const failed = [];
  const added = [];
  urls.forEach((u, i) => {
    const r = results[i];
    const before = prevPages[u.url];
    if (!r.ok) {
      const fails = (before?.fails ?? 0) + 1;
      // 開けなかった日は前回の中身をそのまま残す（次に開けた日に比べられるように）
      pages[u.url] = { ...(before ?? { hash: "", lines: [] }), fails, error: r.error };
      // 1日だけの失敗は知らせない（相手のサイトの一時的な不調が多いため）。2日続いた日と、そのあと1週間ごとに知らせる
      if (fails === 2 || (fails > 2 && fails % 7 === 2)) failed.push({ ...u, error: r.error });
      return;
    }
    pages[u.url] = { hash: r.hash, lines: r.lines, pdf: r.pdf || undefined, fails: 0 };
    if (!before || !before.hash) {
      if (prev) added.push(u);
      return;
    }
    if (before.hash === r.hash) return;
    const old = new Set(before.lines ?? []);
    const now = new Set(r.lines);
    changed.push({
      ...u,
      pdf: r.pdf,
      removed: [...old].filter((l) => !now.has(l)),
      addedLines: [...now].filter((l) => !old.has(l)),
    });
  });

  const okCount = results.filter((r) => r.ok).length;
  const simItems = simStalePath && existsSync(simStalePath) ? JSON.parse(readFileSync(simStalePath, "utf8")) : [];
  const sim = simStaleToReport(simItems, prev?.simStale);
  writeFileSync(statePath, JSON.stringify({ checkedAt: new Date().toISOString(), pages, simStale: sim.state }));
  console.log(`見張り：${urls.length} ページ（開けた ${okCount}）・変わった ${changed.length}・開けない ${failed.length}`);

  if (!prev) {
    writeFileSync(
      reportPath,
      `公式ページの見張りを始めました。研修資料と試算の出典 ${urls.length} ページのうち ${okCount} ページの中身（金額・率・期間などの数字が入った文）を基準として覚えました。明日から、変わったページだけをここに書きます。\n`
    );
    return;
  }
  if (changed.length === 0 && failed.length === 0 && !sim.report) return;

  const cap = (arr, n) => (arr.length > n ? [...arr.slice(0, n), `…ほか ${arr.length - n} 行`] : arr);
  const md = [];
  md.push(`## ${new Date().toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" })} の見張り`);
  md.push("");
  md.push(`研修資料と試算の出典 ${urls.length} ページを確かめました（開けた ${okCount}）。`);
  md.push("変わったページは、研修資料の数字と食い違っていないかを公式ページで確かめてください。資料を直すときは、確かめた日（checkedDate）も新しくします。");
  md.push("");
  if (sim.report) {
    const months = simItems.filter((x) => x.kind === "month");
    const checked = simItems.filter((x) => x.kind === "checked");
    md.push(`### 試算の金額で古くなっているもの（${simItems.length}）`);
    md.push("試算の料金表は毎日は直していません。公式ページで最新の単価・月を確かめ、`src/data/simElectricTariffs.ts`（電気）や `src/data/simModels/`（電気以外）の金額と確認日（checkedDate）を直してください。公式にまだ新しい月が出ていないときは、そのままで構いません（画面のカードに「調整額の月が今の契約とちがいます」が出ます）。");
    if (months.length) {
      md.push("");
      md.push("調整額の月が今の月より前のもの：");
      for (const x of months) md.push(`- ${x.text}`);
    }
    if (checked.length) {
      md.push("");
      md.push("確認日が古い出典：");
      for (const x of cap(checked.map((c) => c.text), 40)) md.push(`- ${x}`);
    }
    md.push("");
  }
  if (changed.length) {
    md.push(`### 中身が変わったページ（${changed.length}）`);
    for (const c of changed) {
      md.push("");
      md.push(`- **${c.labels[0] ?? c.url}**`);
      md.push(`  - ${c.url}`);
      md.push(`  - 関係する商材：${c.products.join("、")}`);
      if (c.pdf) {
        md.push("  - PDF のファイルが変わりました（中身は開いて確かめてください）");
        continue;
      }
      if (c.addedLines.length === 0 && c.removed.length === 0) {
        md.push("  - 文の並びだけが変わりました");
        continue;
      }
      for (const l of cap(c.removed, 8)) md.push(`  - 消えた文：${l}`);
      for (const l of cap(c.addedLines, 8)) md.push(`  - 新しい文：${l}`);
    }
    md.push("");
  }
  if (failed.length) {
    md.push(`### 続けて開けなかったページ（${failed.length}）`);
    md.push("ページの場所が変わった・なくなった可能性があります。資料の出典の URL を確かめてください。");
    for (const f of failed) md.push(`- ${f.labels[0] ?? f.url}（${f.error}）— ${f.url} — ${f.products.join("、")}`);
    md.push("");
  }
  if (added.length) md.push(`（新しく見張りに加えたページ：${added.length}）`);
  let body = md.join("\n");
  // コメントの長さの上限（65536字）に収める
  if (body.length > 60000) body = body.slice(0, 60000) + "\n\n…長いので途中で切りました。";
  writeFileSync(reportPath, body + "\n");
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
