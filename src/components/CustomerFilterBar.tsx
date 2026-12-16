import { useState } from "react";
import { Check, ChevronDown, Route, Search, X } from "lucide-react";
import { STORE_STATUS_LIST, type CustomerStatus } from "./CustomerMap";
import { GENRE_BUCKETS } from "../lib/genreMark";
import { getStatusToken, statusWithSymbol } from "../lib/statusTokens";
import { ModalPortal } from "./ModalPortal";

/**
 * 顧客タブの絞り込み（A案：地図の上に、検索と「範囲・エリア・ジャンル・ステータス」のボタンを並べる）。
 * ボタンを押すと下から選ぶ画面が出る。選んでいるボタンはオレンジのグラデーションにする。
 * 動きは src/index.css の transform を使わない共通の動き（.gurupo-sheet-rise / .gurupo-toast-pop / .gurupo-brand-band）。
 */

type Picker = "scope" | "area" | "genre" | "status";

export interface CustomerFilterValue {
  scope: "mine" | "team";
  pref: string;
  city: string;
  genres: string[];
  status: "すべて" | CustomerStatus;
  query: string;
}

interface Props {
  value: CustomerFilterValue;
  onChange: (next: Partial<CustomerFilterValue>) => void;
  onReset: () => void;
  /** 今の条件に合う件数 */
  resultCount: number;
  mineCount: number;
  teamCount: number;
  prefectures: string[];
  citiesOf: (pref: string) => string[];
  genreCounts: Map<string, number>;
  viewMode: "map" | "list";
  onViewModeChange: (mode: "map" | "list") => void;
  /** 「回る順番」を開く（なければボタンを出さない） */
  onOpenRoute?: () => void;
  /** 今日の回る順番に選んでいる軒数 */
  routeCount?: number;
  loading: boolean;
}

const chipBase =
  "flex min-h-[44px] shrink-0 items-center gap-1 rounded-full px-3.5 text-xs font-semibold transition-none [-webkit-tap-highlight-color:transparent]";
const chipOff = "border border-line bg-surface text-ink shadow-card active:bg-surface-2";
const chipOn = "bg-linear-to-r from-main to-main-glow text-on-main shadow-raised";

/** 件数が変わるたびに、ふわっと出し直す */
function Count({ n }: { n: number }) {
  return (
    <span key={n} className="gurupo-toast-pop inline-block tabular-nums">
      {n}
    </span>
  );
}

export function CustomerFilterBar({
  value,
  onChange,
  onReset,
  resultCount,
  mineCount,
  teamCount,
  prefectures,
  citiesOf,
  genreCounts,
  viewMode,
  onViewModeChange,
  onOpenRoute,
  routeCount = 0,
  loading,
}: Props) {
  const [picker, setPicker] = useState<Picker | null>(null);
  const close = () => setPicker(null);

  const areaLabel = value.city !== "すべて" ? value.city : value.pref !== "すべて" ? value.pref : "エリア";
  const genreOn = value.genres.length > 0;
  const statusOn = value.status !== "すべて";
  const areaOn = value.pref !== "すべて";
  const anyOn = areaOn || genreOn || statusOn || value.query.trim() !== "";

  const genreOptions = [...GENRE_BUCKETS.map((b) => b.label), "判定中"].filter(
    (label) => (genreCounts.get(label) ?? 0) > 0 || value.genres.includes(label)
  );

  const pickerTitle: Record<Picker, string> = {
    scope: "表示する範囲",
    area: "エリア",
    genre: "ジャンル（いくつでも選べます）",
    status: "ステータス",
  };

  const clearPicker = (p: Picker) => {
    if (p === "area") onChange({ pref: "すべて", city: "すべて" });
    if (p === "genre") onChange({ genres: [] });
    if (p === "status") onChange({ status: "すべて" });
    if (p === "scope") onChange({ scope: "team" });
  };

  const rowClass =
    "flex min-h-[48px] w-full items-center justify-between border-b border-line px-1 text-left text-sm font-medium text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2";

  return (
    <div className="space-y-2.5">
      {/* 検索（件数つき）と 地図／一覧 */}
      <div className="flex items-center gap-2">
        <label className="relative flex min-h-[48px] min-w-0 flex-1 items-center gap-2 rounded-full bg-surface px-4 shadow-raised">
          <Search className="h-4 w-4 shrink-0 text-sub" />
          <input
            type="text"
            value={value.query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder="店名・住所で探す"
            className="min-w-0 flex-1 bg-transparent text-sm font-medium text-ink placeholder:text-sub focus:outline-none"
          />
          {!loading && (
            <span className="shrink-0 text-xs font-semibold text-main-text">
              <Count n={resultCount} />件
            </span>
          )}
        </label>
        <div className="flex shrink-0 rounded-full bg-surface p-1 shadow-raised">
          {(["map", "list"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onViewModeChange(m)}
              className={`min-h-[40px] rounded-full px-3 text-xs font-semibold transition-none [-webkit-tap-highlight-color:transparent] ${
                viewMode === m ? "bg-linear-to-r from-main to-main-glow text-on-main" : "text-sub active:bg-surface-2"
              }`}
            >
              {m === "map" ? "地図" : "一覧"}
            </button>
          ))}
        </div>
      </div>

      {/* 範囲・エリア・ジャンル・ステータスのボタン */}
      <div className="gurupo-hscroll -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1.5">
        {onOpenRoute && (
          <button type="button" onClick={onOpenRoute} className={`${chipBase} ${chipOff}`}>
            <Route className="h-3.5 w-3.5 text-main-text" />
            回る順番
            {routeCount > 0 && <span className="rounded-full bg-main-soft px-1.5 text-[11px] text-main-text">{routeCount}</span>}
          </button>
        )}
        <button type="button" onClick={() => setPicker("scope")} className={`${chipBase} ${value.scope === "mine" ? chipOn : chipOff}`}>
          {value.scope === "mine" ? `自分の店舗（${mineCount}）` : `チーム全体（${teamCount}）`}
          <ChevronDown className="h-3.5 w-3.5 opacity-70" />
        </button>
        <button type="button" onClick={() => setPicker("area")} className={`${chipBase} ${areaOn ? chipOn : chipOff}`}>
          {areaLabel}
          <ChevronDown className="h-3.5 w-3.5 opacity-70" />
        </button>
        <button type="button" onClick={() => setPicker("genre")} className={`${chipBase} ${genreOn ? chipOn : chipOff}`}>
          ジャンル
          {genreOn && <span className="rounded-full bg-surface/30 px-1.5 text-[11px]">{value.genres.length}</span>}
          <ChevronDown className="h-3.5 w-3.5 opacity-70" />
        </button>
        <button type="button" onClick={() => setPicker("status")} className={`${chipBase} ${statusOn ? chipOn : chipOff}`}>
          {statusOn ? statusWithSymbol(value.status) : "ステータス"}
          <ChevronDown className="h-3.5 w-3.5 opacity-70" />
        </button>
        {anyOn && (
          <button type="button" onClick={onReset} className={`${chipBase} ${chipOff} text-main-text`}>
            <X className="h-3.5 w-3.5" />
            条件をクリア
          </button>
        )}
      </div>

      {picker && (
        <ModalPortal>
          <div className="gurupo-toast-pop fixed inset-0 z-[60] bg-ink/30" onClick={close} aria-hidden="true" />
          <section
            role="dialog"
            aria-label={pickerTitle[picker]}
            className="gurupo-sheet-rise fixed inset-x-0 bottom-0 z-[61] mx-auto flex max-h-[82dvh] w-full max-w-md flex-col rounded-t-sheet bg-surface px-4 pt-2 pb-[max(env(safe-area-inset-bottom),16px)] shadow-raised md:max-w-xl"
          >
            <div className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-line-strong/60" />
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-ink">{pickerTitle[picker]}</h3>
              {picker !== "scope" && (
                <button
                  type="button"
                  onClick={() => clearPicker(picker)}
                  className="min-h-[44px] px-2 text-xs font-medium text-sub transition-none active:bg-surface-2"
                >
                  クリア
                </button>
              )}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              {picker === "scope" &&
                ([
                  ["team", `チーム全体（${teamCount}）`],
                  ["mine", `自分の店舗（${mineCount}）`],
                ] as const).map(([v, label]) => (
                  <button
                    key={v}
                    type="button"
                    className={rowClass}
                    onClick={() => {
                      onChange({ scope: v });
                      close();
                    }}
                  >
                    {label}
                    {value.scope === v && <Check className="h-4 w-4 text-main" />}
                  </button>
                ))}

              {picker === "area" && (
                <div className="space-y-4">
                  <div>
                    <p className="mb-2 text-xs font-semibold text-sub">都道府県</p>
                    <div className="flex flex-wrap gap-2">
                      {prefectures.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => onChange({ pref: p, city: "すべて" })}
                          className={`${chipBase} ${value.pref === p ? chipOn : chipOff}`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                  {value.pref !== "すべて" && (
                    <div className="gurupo-drop-reveal">
                      <p className="mb-2 text-xs font-semibold text-sub">市区町村</p>
                      <div className="flex flex-wrap gap-2">
                        {citiesOf(value.pref).map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => onChange({ city: c })}
                            className={`${chipBase} ${value.city === c ? chipOn : chipOff}`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {picker === "genre" && (
                <div className="grid grid-cols-3 gap-2 p-1 min-[400px]:grid-cols-4 md:grid-cols-5">
                  {genreOptions.map((label, i) => {
                    const bucket = GENRE_BUCKETS.find((b) => b.label === label);
                    const on = value.genres.includes(label);
                    const Icon = bucket?.Icon;
                    return (
                      <button
                        key={label}
                        type="button"
                        style={{ animationDelay: `${Math.min(i, 8) * 20}ms` }}
                        onClick={() =>
                          onChange({ genres: on ? value.genres.filter((g) => g !== label) : [...value.genres, label] })
                        }
                        className={`gurupo-card-stagger relative flex min-h-[92px] flex-col items-center justify-center gap-1.5 rounded-card px-1 py-2 text-[11px] font-semibold transition-none [-webkit-tap-highlight-color:transparent] ${
                          on ? "bg-surface text-ink shadow-raised ring-2 ring-main" : "bg-surface-2 text-ink active:bg-line"
                        }`}
                      >
                        <span className={`flex h-10 w-10 items-center justify-center rounded-full ${bucket?.tint ?? "bg-surface text-sub"}`}>
                          {Icon ? <Icon className="h-5 w-5" strokeWidth={2} /> : <span className="text-xs">？</span>}
                        </span>
                        <span className="leading-tight">{label === "判定中" ? "判定中" : label}</span>
                        <span className="text-[10px] font-medium text-sub">{genreCounts.get(label) ?? 0}件</span>
                        {on && (
                          <span className="gurupo-toast-pop absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-linear-to-r from-main to-main-glow text-on-main">
                            <Check className="h-3 w-3" strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {picker === "status" && (
                <div className="flex flex-wrap gap-2">
                  {(["すべて", ...STORE_STATUS_LIST] as const).map((st) => {
                    const on = value.status === st;
                    const tok = st === "すべて" ? null : getStatusToken(st);
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          onChange({ status: st });
                          close();
                        }}
                        className={`${chipBase} ${on ? chipOn : chipOff}`}
                      >
                        <span className={`h-2 w-2 rounded-full ${on ? "bg-on-main" : tok?.dotClass ?? "bg-line-strong"}`} />
                        {st === "すべて" ? "すべて" : statusWithSymbol(st)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {(picker === "genre" || picker === "area") && (
              <button
                type="button"
                onClick={close}
                className="gurupo-brand-band mt-4 min-h-[52px] w-full rounded-control text-sm font-bold text-on-main shadow-raised motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
              >
                <Count n={resultCount} />
                件を表示
              </button>
            )}
          </section>
        </ModalPortal>
      )}
    </div>
  );
}
