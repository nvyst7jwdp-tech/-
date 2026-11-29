import React, { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  HelpCircle,
  MessageSquareQuote,
  Presentation,
  Search,
  Sparkles,
  Tag,
  Users,
  AlertTriangle,
} from "lucide-react";
import {
  PRODUCT_GENRES,
  PRODUCT_MASTER,
  type ProductGenre,
} from "../data/productMaster";
import {
  TRAINING_MATERIALS,
  type ProductTrainingMaterial,
} from "../data/trainingMaterials";

type MaterialTab = "slides" | "video" | "quiz" | "roleplay";

export function TrainingScreen() {
  const [selectedGenre, setSelectedGenre] = useState<"すべて" | ProductGenre>("すべて");
  const [keyword, setKeyword] = useState("");
  const [activeMaterialKey, setActiveMaterialKey] = useState<string | null>(null);
  const [materialTab, setMaterialTab] = useState<MaterialTab>("slides");
  const [slideIdx, setSlideIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const materialMap = useMemo(
    () => new Map(TRAINING_MATERIALS.map((m) => [m.key, m])),
    []
  );

  const activeMaterial: ProductTrainingMaterial | null = activeMaterialKey
    ? materialMap.get(activeMaterialKey) ?? null
    : null;

  const openMaterial = (key: string) => {
    setActiveMaterialKey(key);
    setMaterialTab("slides");
    setSlideIdx(0);
  };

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

  if (activeMaterial) {
    const currentSlide = activeMaterial.slides[slideIdx] ?? activeMaterial.slides[0];
    const answeredCount = activeMaterial.quizzes.filter(
      (q) => typeof quizAnswers[q.id] === "number"
    ).length;
    const correctCount = activeMaterial.quizzes.filter(
      (q) => quizAnswers[q.id] === q.answerIndex
    ).length;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveMaterialKey(null)}
            className="flex min-h-[40px] items-center gap-1 rounded-xl border-2 border-[#D5CEC0] bg-white px-3 text-xs font-extrabold text-[#1C1A16]"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>商材一覧へ</span>
          </button>
          <span className="rounded-full bg-[#1C1A16] px-2.5 py-1 text-[10px] font-extrabold text-white">
            {activeMaterial.version} ・ 確認日 {activeMaterial.checkDate}
          </span>
        </div>

        <section className="rounded-2xl border-2 border-[#1C1A16] bg-white p-4">
          <h1 className="text-lg font-extrabold text-[#1C1A16]">{activeMaterial.productName}</h1>
          <a
            href={activeMaterial.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#B93818] underline"
          >
            <span>出典：{activeMaterial.sourceLabel}</span>
            <ExternalLink className="h-3 w-3" />
          </a>
          <p className="mt-2 flex items-start gap-1.5 rounded-xl bg-amber-50 p-2.5 text-[11px] font-bold text-amber-950">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
            <span>要確認：{activeMaterial.unconfirmedNote}</span>
          </p>
        </section>

        <div className="grid grid-cols-4 gap-1 rounded-2xl border-2 border-[#D5CEC0] bg-[#EFEAE0] p-1">
          {[
            { id: "slides" as const, label: "スライド", icon: Presentation },
            { id: "video" as const, label: "動画台本", icon: Film },
            { id: "quiz" as const, label: "クイズ", icon: HelpCircle },
            { id: "roleplay" as const, label: "ロープレ", icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = materialTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMaterialTab(tab.id)}
                className={`flex min-h-[40px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-extrabold ${
                  active ? "bg-[#1C1A16] text-white" : "text-[#474239]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {materialTab === "slides" && currentSlide && (
          <section className="space-y-3 rounded-2xl border-2 border-[#1C1A16] bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#FFF5F2] px-2.5 py-0.5 text-[11px] font-extrabold text-[#B93818]">
                {currentSlide.kicker}
              </span>
              <span className="text-xs font-extrabold tabular-nums text-[#575249]">
                {slideIdx + 1} / {activeMaterial.slides.length}
              </span>
            </div>
            <h2 className="text-base font-extrabold text-[#1C1A16]">{currentSlide.title}</h2>
            <ul className="space-y-2 rounded-xl bg-[#FBF9F4] p-3 text-xs font-bold leading-relaxed text-[#1C1A16]">
              {currentSlide.points.map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#1C1A16] text-[10px] text-white">
                    {i + 1}
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={slideIdx === 0}
                onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                className="flex min-h-[42px] items-center justify-center gap-1 rounded-xl border-2 border-[#D5CEC0] bg-white text-xs font-extrabold disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>前へ</span>
              </button>
              <button
                type="button"
                disabled={slideIdx >= activeMaterial.slides.length - 1}
                onClick={() =>
                  setSlideIdx((i) => Math.min(activeMaterial.slides.length - 1, i + 1))
                }
                className="flex min-h-[42px] items-center justify-center gap-1 rounded-xl bg-[#D94E2B] text-xs font-extrabold text-white disabled:opacity-40"
              >
                <span>次へ</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}

        {materialTab === "video" && (
          <section className="space-y-2.5">
            {activeMaterial.videoScenes.map((sc) => (
              <div
                key={sc.scene}
                className="space-y-1.5 rounded-2xl border-2 border-[#D5CEC0] bg-white p-3.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-[#1C1A16] px-2 py-0.5 text-[10px] font-extrabold text-white">
                    シーン {sc.scene}（{sc.time}）
                  </span>
                  <span className="text-[11px] font-bold text-[#575249]">{sc.visual}</span>
                </div>
                <p className="rounded-lg bg-[#FFF5F2] px-2.5 py-1.5 font-extrabold text-[#B93818]">
                  テロップ：{sc.telop}
                </p>
                <p className="font-bold leading-relaxed text-[#1C1A16]">{sc.narration}</p>
              </div>
            ))}
          </section>
        )}

        {materialTab === "quiz" && (
          <section className="space-y-3">
            <div className="flex items-center justify-between rounded-2xl border-2 border-[#1C1A16] bg-white px-4 py-3 text-xs font-extrabold">
              <span>理解度テスト（全{activeMaterial.quizzes.length}問）</span>
              <span className="text-[#B93818]">
                正解 {correctCount} / {answeredCount}問回答済み
              </span>
            </div>

            {activeMaterial.quizzes.map((q, qIdx) => {
              const picked = quizAnswers[q.id];
              const isAnswered = typeof picked === "number";
              const isCorrect = picked === q.answerIndex;
              return (
                <div
                  key={q.id}
                  className="space-y-2 rounded-2xl border-2 border-[#D5CEC0] bg-white p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#EFEAE0] px-2 py-0.5 text-[10px] font-extrabold text-[#474239]">
                      Q{qIdx + 1} ・ {q.aspect}
                    </span>
                    {isAnswered && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          isCorrect
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-red-100 text-red-900"
                        }`}
                      >
                        {isCorrect ? "正解！" : "不正解"}
                      </span>
                    )}
                  </div>
                  <p className="font-extrabold leading-relaxed text-[#1C1A16]">{q.question}</p>
                  <div className="space-y-1.5">
                    {q.choices.map((ch, cIdx) => {
                      const selected = picked === cIdx;
                      const showRight = isAnswered && cIdx === q.answerIndex;
                      const showWrong = isAnswered && selected && cIdx !== q.answerIndex;
                      return (
                        <button
                          key={cIdx}
                          type="button"
                          onClick={() =>
                            setQuizAnswers((prev) => ({ ...prev, [q.id]: cIdx }))
                          }
                          className={`flex min-h-[38px] w-full items-center gap-2 rounded-xl border-2 px-3 py-2 text-left text-xs font-bold ${
                            showRight
                              ? "border-emerald-500 bg-emerald-50 text-emerald-950"
                              : showWrong
                              ? "border-red-400 bg-red-50 text-red-900"
                              : selected
                              ? "border-[#1C1A16] bg-[#1C1A16] text-white"
                              : "border-[#D5CEC0] bg-[#FBF9F4] text-[#1C1A16]"
                          }`}
                        >
                          <span className="shrink-0 font-extrabold">
                            {["A", "B", "C", "D"][cIdx]}.
                          </span>
                          <span>{ch}</span>
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && (
                    <p className="rounded-xl bg-[#FBF9F4] p-2.5 text-[11px] font-bold leading-relaxed text-[#3D3932]">
                      解説：{q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </section>
        )}

        {materialTab === "roleplay" && (
          <section className="space-y-3 rounded-2xl border-2 border-[#D5CEC0] bg-white p-4 text-xs">
            <div className="rounded-xl bg-[#FBF9F4] p-3">
              <p className="text-[11px] font-extrabold text-[#575249]">顧客役の状況</p>
              <p className="mt-1 font-bold leading-relaxed text-[#1C1A16]">
                {activeMaterial.roleplay.customerSituation}
              </p>
            </div>
            <div className="rounded-xl border border-[#D94E2B]/30 bg-[#FFF5F2] p-3">
              <p className="text-[11px] font-extrabold text-[#B93818]">質問・説明例</p>
              <p className="mt-1 font-bold text-[#1C1A16]">
                質問：「{activeMaterial.roleplay.questionExample}」
              </p>
              <p className="mt-1.5 font-bold leading-relaxed text-[#1C1A16]">
                説明：「{activeMaterial.roleplay.pitchExample}」
              </p>
            </div>
            <div>
              <p className="text-[11px] font-extrabold text-emerald-900">適切な確認事項</p>
              <ul className="mt-1 space-y-1 font-bold text-[#1C1A16]">
                {activeMaterial.roleplay.checkItems.map((it, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-red-200 bg-red-50 p-3">
              <p className="text-[11px] font-extrabold text-red-900">避けるべき説明（NG例）</p>
              <ul className="mt-1 space-y-1 font-bold text-red-950">
                {activeMaterial.roleplay.ngExamples.map((ng, i) => (
                  <li key={i}>・{ng}</li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </div>
    );
  }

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

      {/* 研修教材公開中バナー（バッチ1：1〜6） */}
      <section className="space-y-2 rounded-2xl border-2 border-[#1C1A16] bg-[#FFF5F2] p-3.5">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#B93818]">
            <Sparkles className="h-4 w-4" />
            <span>研修教材（スライド・動画台本・クイズ・ロープレ）</span>
          </p>
          <span className="rounded-full bg-[#1C1A16] px-2 py-0.5 text-[10px] font-extrabold text-white">
            {TRAINING_MATERIALS.length}商材公開中
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TRAINING_MATERIALS.map((mat) => (
            <button
              key={mat.key}
              type="button"
              onClick={() => openMaterial(mat.key)}
              className="min-h-[34px] rounded-xl border-2 border-[#D94E2B] bg-white px-2.5 text-xs font-extrabold text-[#B93818] active:scale-[0.97]"
            >
              {mat.productName}
            </button>
          ))}
        </div>
      </section>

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
                {group.items.map((item) => {
                  const mat = materialMap.get(item.name);
                  return (
                    <article
                      key={item.id}
                      className="space-y-2 rounded-2xl border-2 border-[#D5CEC0] bg-white p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-[#1C1A16]">{item.name}</h3>
                        <div className="flex shrink-0 items-center gap-1">
                          {mat && (
                            <span className="rounded-full bg-[#D94E2B] px-2 py-0.5 text-[10px] font-extrabold text-white">
                              教材あり
                            </span>
                          )}
                          <span className="rounded-full bg-[#EFEAE0] px-2 py-0.5 text-[10px] font-extrabold text-[#474239]">
                            {item.genre}
                          </span>
                        </div>
                      </div>

                      {mat && (
                        <button
                          type="button"
                          onClick={() => openMaterial(mat.key)}
                          className="flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#1C1A16] text-xs font-extrabold text-white active:scale-[0.98]"
                        >
                          <Presentation className="h-3.5 w-3.5" />
                          <span>研修教材を開く（スライド・動画台本・クイズ・ロープレ）</span>
                        </button>
                      )}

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
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
