import React, { useEffect, useState } from "react";
import { Home, Users, Store, CalendarDays, Mic, BookOpen, Speech, Menu } from "lucide-react";
import type { AppTab, UserProfile } from "../types/gurupo";
import {
  confirmResumeInterview,
  discardResumeInterview,
  getInterviewSessionState,
  subscribeInterviewSession,
} from "../services/interviewSessionStore";
import { Toast } from "./Toast";

const NAV_ITEMS: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
  { id: "today", label: "ホーム", icon: Home },
  { id: "customers", label: "顧客", icon: Users },
  { id: "stores", label: "店舗", icon: Store },
  { id: "visit", label: "予定", icon: CalendarDays },
  { id: "recording", label: "取材", icon: Mic },
  { id: "training", label: "研修", icon: BookOpen },
  { id: "roleplay", label: "ロープレ", icon: Speech },
  { id: "menu", label: "メニュー", icon: Menu },
];

export function AppShell({
  profile: _profile,
  activeTab,
  onTabChange,
  onLogout: _onLogout,
  children,
}: {
  profile: UserProfile;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const [session, setSession] = useState(getInterviewSessionState);

  useEffect(() => {
    return subscribeInterviewSession(() => {
      setSession(getInterviewSessionState());
    });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("gurupo-app-lock");
    // iPad・iPhone（ホーム画面から開いたとき含む）は、再読み込み直後に 100dvh が実際より大きく出て、
    // 下のタブが画面の外へ押し出されることがある。見えている高さを測って容器の高さに使い、
    // 向きを変えたとき・戻ってきたとき・少し遅れて高さが確定したときにも測り直す。
    const measure = () => {
      const h = Math.min(window.innerHeight, root.clientHeight || window.innerHeight);
      if (h > 0) root.style.setProperty("--gurupo-app-h", `${h}px`);
      // 再読み込みで前のスクロール位置が戻り、画面全体がずれたままになるのを防ぐ
      if (window.scrollY !== 0) window.scrollTo(0, 0);
    };
    const prevRestoration = "scrollRestoration" in history ? history.scrollRestoration : null;
    if (prevRestoration !== null) history.scrollRestoration = "manual";
    measure();
    const raf = requestAnimationFrame(measure);
    const timers = [150, 500].map((ms) => window.setTimeout(measure, ms));
    window.addEventListener("resize", measure);
    window.addEventListener("orientationchange", measure);
    window.addEventListener("pageshow", measure);
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("resize", measure);
      window.removeEventListener("orientationchange", measure);
      window.removeEventListener("pageshow", measure);
      if (prevRestoration !== null) history.scrollRestoration = prevRestoration;
      root.style.removeProperty("--gurupo-app-h");
      root.classList.remove("gurupo-app-lock");
    };
  }, []);

  const navActiveIndex = NAV_ITEMS.findIndex((item) => item.id === activeTab);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-canvas text-ink">
      <Toast message={session.toastMsg} />

      <div className="mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col overflow-hidden bg-canvas md:max-w-none 2xl:max-w-[1600px] 2xl:shadow-raised">
        {/* iPad 以上は画面の幅いっぱい（とても広い画面だけ 1600px まで） */}
        {session.isSessionActive && activeTab !== "recording" && (
        <header className="sticky top-0 z-30 border-b-2 border-line bg-surface px-4 py-2">
          <button
            type="button"
            onClick={() => onTabChange("recording")}
            className="mt-2 flex w-full items-center justify-between rounded-control bg-accent px-3 py-2 text-xs font-semibold text-white shadow-card"
          >
            <span className="flex items-center gap-1.5">
              <span>
                取材進行中（ステップ{session.activeStep}
                {session.sessionStore ? `：${session.sessionStore.name}` : ""}）
              </span>
            </span>
            <span className="underline">取材画面に戻る</span>
          </button>
        </header>
        )}

        <main className="gurupo-app-scroll gurupo-dots relative min-h-0 flex-1 px-3 pb-4 pt-2">
          {session.pendingResume && !session.isSessionActive && (
            <header className="-mx-3 -mt-2 mb-2 border-b-2 border-line bg-surface px-4 py-2">
              <div className="mt-2 flex items-center justify-between gap-2 rounded-control border-2 border-main bg-main-soft px-3 py-2 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-main-text">途中の取材を再開しますか？</p>
                  <p className="truncate text-[11px] font-semibold text-ink">
                    ステップ{session.pendingResume.activeStep}
                    {session.pendingResume.sessionStore
                      ? `：${session.pendingResume.sessionStore.name}`
                      : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => discardResumeInterview()}
                    className="rounded-badge border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-sub"
                  >
                    破棄
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      confirmResumeInterview();
                      onTabChange("recording");
                    }}
                    className="rounded-badge bg-main px-2.5 py-1 text-[11px] font-semibold text-white"
                  >
                    再開する
                  </button>
                </div>
              </div>
            </header>
          )}
          <div key={activeTab} className="gurupo-screen-enter">
            {children}
          </div>
        </main>

      </div>

        <nav
          aria-label="下部ナビゲーション"
          className="z-30 w-full shrink-0 overflow-x-auto touch-pan-x border-t-2 border-line bg-surface px-0.5 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-1.5"
        >
          {/* 下のタブの地は画面の端から端まで。並びは本文と同じ幅にそろえる（iPad・PC で画面とずれないように）。
              8列×最小44px=352px。これより狭いときは横スクロール。縦のスワイプは触らないよう pan-x のみ許可 */}
          <div className="relative mx-auto grid w-full min-w-[352px] max-w-md grid-cols-8 gap-0 md:max-w-none 2xl:max-w-[1600px]">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const showRecDot = item.id === "recording" && (session.isSessionActive || Boolean(session.pendingResume));
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  aria-current={active ? "page" : undefined}
                  aria-label={item.id === "roleplay" ? "ロープレ、準備中" : undefined}
                  className={`relative flex min-h-[52px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-control pt-2 transition-colors duration-200 active:opacity-80 ${
                    active ? "text-main-text" : "text-sub hover:bg-surface-2"
                  }`}
                >
                  {showRecDot && (
                    <span
                      aria-hidden="true"
                      className="absolute right-2.5 top-1.5 h-2 w-2 rounded-full bg-main"
                    />
                  )}
                  <span className="relative">
                    <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} />
                    {/* 上に3pxの選択バーがあるので、バッジの上端はボタン上端から4px以上あける（ボタンの pt-2 とあわせて） */}
                    {item.id === "roleplay" && (
                      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-2 flex justify-center">
                        <span className="whitespace-nowrap rounded-full bg-warning-soft px-[3px] py-px text-[10px] font-bold leading-none tracking-tighter text-warning-text">
                          準備中
                        </span>
                      </span>
                    )}
                  </span>
                  <span className={`whitespace-nowrap tracking-tighter text-[11px] leading-none ${active ? "font-semibold" : "font-medium"}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
            {/* 選択中タブの印は1本のバー。left（と幅）だけを動かす。transform は使わない。列数は NAV_ITEMS.length */}
            {navActiveIndex >= 0 && (
              <span
                aria-hidden="true"
                className="gurupo-nav-bar pointer-events-none absolute top-0 h-[3px] rounded-full bg-main"
                style={{
                  left: `calc(${navActiveIndex} * (100% / ${NAV_ITEMS.length}) + 10px)`,
                  width: `calc(100% / ${NAV_ITEMS.length} - 20px)`,
                }}
              />
            )}
          </div>
        </nav>
    </div>
  );
}
