import React, { useMemo, useState } from "react";
import { BookOpen, CheckCircle2, MessageSquareQuote, Search, Tag, Users } from "lucide-react";
import {
  PRODUCT_GENRES,
  PRODUCT_MASTER,
  type ProductGenre,
} from "../data/productMaster";

export function TrainingScreen() {
  const [selectedGenre, setSelectedGenre] = useState<"すべて" | ProductGenre>("すべて");
  const [keyword, setKeyword] = useState("");

  const visibleProducts = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return PRODUCT_MASTER.filter((p) => {
      const matchGenre = selectedGenre === "すべて" || p.genre === selectedGenre;
      const matchKw =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.genre.toLowerCase().includes(q) ||
        (p.summary ?? "").toLowerCase().includes(q);
      return matchGenre && matchKw;
    });
  }, [selectedGenre, keyword]);

  const grouped = useMemo(() => {
    const genres = selectedGenre === "すべて" ? PRODUCT_GENRES : [selectedGenre];
    return genres
      .map((genre) => ({
        genre,
        items: visibleProducts.filter((p) => p.genre === genre),
      }))
      .filter((g) => g.items.length > 0);
  }, [selectedGenre, visibleProducts]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-[#1C1A16]">
          <BookOpen className="h-5 w-5 text-[#D94E2B]" />
          <span>研修・商材一覧</span>
        </h1>
        <span className="rounded-full bg-[#EFEAE0] px-2.5 py-1 text-[11px] font-extrabold text-[#474239]">
          全{PRODUCT_MASTER.length}商材
        </span>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8377]" />
        <input
          type="search"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="商材名・ジャンルで検索..."
          className="min-h-[42px] w-full rounded-xl border-2 border-[#D5CEC0] bg-white pl-9 pr-3 text-xs font-bold text-[#1C1A16] focus:border-[#D94E2B] focus:outline-none"
        />
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {(["すべて", ...PRODUCT_GENRES] as const).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setSelectedGenre(g)}
            className={`min-h-[36px] shrink-0 rounded-full border-2 px-3 text-xs font-extrabold ${
              selectedGenre === g
                ? "border-[#1C1A16] bg-[#1C1A16] text-white"
                : "border-[#D5CEC0] bg-white text-[#474239]"
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {grouped.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-[#D5CEC0] bg-white p-6 text-center text-xs font-bold text-[#575249]">
          条件に一致する商材がありません。
        </div>
      ) : (
        <div className="space-y-5">
          {grouped.map((group) => (
            <section key={group.genre} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#B93818]">
                  <Tag className="h-4 w-4" />
                  <span>{group.genre}</span>
                </h2>
                <span className="text-[11px] font-bold text-[#575249]">
                  {group.items.length}件
                </span>
              </div>

              <div className="space-y-2.5">
                {group.items.map((item) => (
                  <article
                    key={item.id}
                    className="space-y-2 rounded-2xl border-2 border-[#D5CEC0] bg-white p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-[#1C1A16]">{item.name}</h3>
                      <span className="shrink-0 rounded-full bg-[#EFEAE0] px-2 py-0.5 text-[10px] font-extrabold text-[#474239]">
                        {item.genre}
                      </span>
                    </div>

                    {item.summary ? (
                      <p className="text-xs font-bold leading-relaxed text-[#3D3932]">
                        {item.summary}
                      </p>
                    ) : (
                      <p className="text-[11px] font-medium text-[#8A8377]">
                        商材説明・トークポイントは順次追加予定です。
                      </p>
                    )}

                    {item.targetFit && (
                      <div className="rounded-xl bg-[#FBF9F4] p-2.5 text-xs">
                        <p className="flex items-center gap-1 font-extrabold text-[#1C1A16]">
                          <Users className="h-3.5 w-3.5 text-[#D94E2B]" />
                          <span>向いている店舗</span>
                        </p>
                        <p className="mt-0.5 font-medium leading-relaxed text-[#474239]">
                          {item.targetFit}
                        </p>
                      </div>
                    )}

                    {item.talkPoints && item.talkPoints.length > 0 && (
                      <div className="rounded-xl border border-[#D94E2B]/30 bg-[#FFF5F2] p-2.5 text-xs">
                        <p className="flex items-center gap-1 font-extrabold text-[#9A3412]">
                          <MessageSquareQuote className="h-3.5 w-3.5" />
                          <span>トークポイント</span>
                        </p>
                        <ul className="mt-1 space-y-0.5 font-bold text-[#1C1A16]">
                          {item.talkPoints.map((tp, i) => (
                            <li key={i}>・{tp}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {item.hearingPoints && item.hearingPoints.length > 0 && (
                      <div>
                        <p className="text-[11px] font-extrabold text-[#575249]">
                          商談時ヒアリング項目
                        </p>
                        <ul className="mt-1 space-y-1">
                          {item.hearingPoints.map((hp, i) => (
                            <li
                              key={i}
                              className="flex items-center gap-1.5 text-xs font-bold text-[#1C1A16]"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              <span>{hp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
