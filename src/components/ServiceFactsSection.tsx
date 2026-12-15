import { CalendarCheck, CircleHelp, ExternalLink } from "lucide-react";
import { latestFactDate, useServiceFacts } from "../data/serviceFacts";
import { formatCheckedDate } from "../data/trainingField";

/** 金額・率が入っているか（入っていれば「商談前に公式ページで最新を確認」を出す） */
const MONEY = /[0-9０-９][0-9０-９,，.]*\s*(円|％|%)/;

/**
 * その他サービスの「公式で確かめたこと」の中身（レポート型：細い区切り線・色の面なし）。
 * 出典は番号で示し、下の一覧（確認日つき）とつなげる。
 */
export function ServiceFactsBody({ id }: { id: string }) {
  const facts = useServiceFacts(id);
  if (facts === undefined) return null;
  if (facts === null) {
    return (
      <p role="status" className="py-6 text-sm text-sub">
        読み込んでいます…
      </p>
    );
  }
  const no = (sid: string) => facts.sources.findIndex((s) => s.id === sid) + 1;
  const refs = (ids: string[]) => (
    <span className="ml-1 whitespace-nowrap text-[11px] text-sub">
      {ids
        .map(no)
        .filter((n) => n > 0)
        .map((n) => `［${n}］`)
        .join("")}
    </span>
  );
  const hasMoney = MONEY.test(JSON.stringify(facts.groups)) || MONEY.test(JSON.stringify(facts.notes ?? []));

  return (
    <div className="space-y-6">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-sub">
        <span className="inline-flex items-center gap-1">
          <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
          確認日：{formatCheckedDate(latestFactDate(facts))}
        </span>
        {hasMoney && <span>金額・率は変わることがあります。商談前に公式ページで最新を確認してください。</span>}
      </p>

      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-2">
        {facts.groups.map((g) => (
          <div key={g.title} className="min-w-0">
            <h4 className="mb-1 text-[13px] font-semibold text-sub">{g.title}</h4>
            <dl className="border-t border-line">
              {g.rows.map((r, i) => (
                <div key={i} className="grid gap-1 border-b border-line py-2.5 text-[14px] leading-relaxed sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-3">
                  <dt className="text-sub">{r.label}</dt>
                  <dd className="text-ink">
                    {r.value}
                    {refs(r.sourceIds)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      {facts.notes && facts.notes.length > 0 && (
        <div>
          <h4 className="mb-1 text-[13px] font-semibold text-sub">補足</h4>
          <ul className="border-t border-line">
            {facts.notes.map((n, i) => (
              <li key={i} className="border-b border-line py-2.5 text-[14px] leading-relaxed text-ink">
                {n.text}
                {refs(n.sourceIds)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {facts.toConfirm.length > 0 && (
        <div>
          <h4 className="mb-1 text-[13px] font-semibold text-sub">商談の前に確かめること（公式に書かれていない・お店ごとに違う）</h4>
          <ul className="border-t border-line">
            {facts.toConfirm.map((t, i) => (
              <li key={i} className="flex gap-2.5 border-b border-line py-2.5 text-[14px] leading-relaxed text-ink">
                <CircleHelp className="mt-1 h-4 w-4 shrink-0 text-sub" aria-hidden="true" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h4 className="mb-1 text-[13px] font-semibold text-sub">出典</h4>
        <ol className="border-t border-line">
          {facts.sources.map((s, i) => (
            <li key={s.id} className="border-b border-line">
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[44px] items-center gap-2.5 py-2 text-[13px] text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
              >
                <span className="w-7 shrink-0 tabular-nums text-sub">［{i + 1}］</span>
                <span className="min-w-0 flex-1">
                  {s.label}
                  <span className="ml-2 text-[11px] text-sub">確認 {formatCheckedDate(s.checkedDate)}</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-sub" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** 見出しの結論（読み込み前は短い案内） */
export function useServiceFactsConclusion(id: string): string {
  const facts = useServiceFacts(id);
  return facts ? facts.conclusion : "公式のページで確かめた料金・条件・決まり";
}
