import React, { useEffect, useState } from "react";
import { Home, Users, Store, CalendarDays, Mic, BookOpen, Menu, CheckCircle2 } from "lucide-react";
import type { AppTab, UserProfile } from "../types/gurupo";
import {
  confirmResumeInterview,
  discardResumeInterview,
  getInterviewSessionState,
  subscribeInterviewSession,
} from "../services/interviewSessionStore";

const NAV_ITEMS: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
  { id: "today", label: "ホーム", icon: Home },
  { id: "customers", label: "顧客", icon: Users },
  { id: "stores", label: "店舗", icon: Store },
  { id: "visit", label: "予定", icon: CalendarDays },
  { id: "recording", label: "取材", icon: Mic },
  { id: "training", label: "研修", icon: BookOpen },
  { id: "menu", label: "メニュー", icon: Menu },
];

export function AppShell({
  profile,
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
    return () => {
      root.classList.remove("gurupo-app-lock");
    };
  }, []);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-canvas text-ink">
      {session.toastMsg && (
        <div
          role="status"
          className="fixed inset-x-0 top-4 z-50 mx-auto flex w-[calc(100%-2rem)] max-w-sm items-center gap-2 rounded-card border border-success bg-success px-4 py-3 text-xs font-extrabold text-white shadow-raised"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-success-soft" />
          <span>{session.toastMsg}</span>
        </div>
      )}

      <div className="mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col overflow-hidden bg-canvas shadow-raised md:max-w-3xl lg:max-w-5xl xl:max-w-6xl">
        {session.isSessionActive && activeTab !== "recording" && (
        <header className="sticky top-0 z-30 border-b-2 border-line bg-surface px-4 py-2">
          <button
            type="button"
            onClick={() => onTabChange("recording")}
            className={`mt-2 flex w-full items-center justify-between rounded-control px-3 py-2 text-xs font-extrabold text-white shadow-card ${
              session.isRecording ? "bg-success" : "bg-accent"
            }`}
          >
            <span className="flex items-center gap-1.5">
              {session.isRecording && (
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-success-soft" />
              )}
              <span>
                取材進行中（ステップ{session.activeStep}
                {session.sessionStore ? `：${session.sessionStore.name}` : ""}）
              </span>
            </span>
            <span className="underline">取材画面に戻る</span>
          </button>
        </header>
        )}

        <main className="gurupo-app-scroll relative min-h-0 flex-1 px-3 pb-4 pt-2">
          {session.pendingResume && !session.isSessionActive && (
            <header className="-mx-3 -mt-2 mb-2 border-b-2 border-line bg-surface px-4 py-2">
              <div className="mt-2 flex items-center justify-between gap-2 rounded-control border-2 border-main bg-main-soft px-3 py-2 text-xs">
                <div className="min-w-0">
                  <p className="font-extrabold text-main-text">途中の取材を再開しますか？</p>
                  <p className="truncate text-[11px] font-bold text-ink">
                    ステップ{session.pendingResume.activeStep}
                    {session.pendingResume.sessionStore
                      ? `：${session.pendingResume.sessionStore.name}`
                      : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={discardResumeInterview}
                    className="rounded-badge border border-line bg-surface px-2.5 py-1 text-[11px] font-extrabold text-sub"
                  >
                    破棄
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      confirmResumeInterview(profile);
                      onTabChange("recording");
                    }}
                    className="rounded-badge bg-main px-2.5 py-1 text-[11px] font-extrabold text-white"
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

        <nav
          aria-label="下部ナビゲーション"
          className="z-30 w-full shrink-0 touch-none border-t-2 border-line bg-surface px-0.5 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-1.5"
        >
          <div className="grid grid-cols-7 gap-0">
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
                  className={`relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-control transition-all duration-200 active:opacity-80 ${
                    active ? "bg-main-soft text-main-text" : "text-sub hover:bg-surface-2"
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2.5 top-0 h-[3px] rounded-full bg-main"
                    />
                  )}
                  {showRecDot && (
                    <span
                      aria-hidden="true"
                      className={`absolute right-2.5 top-1.5 h-2 w-2 rounded-full ${
                        session.isRecording ? "animate-pulse bg-success" : "bg-main"
                      }`}
                    />
                  )}
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} />
                  <span className={`whitespace-nowrap tracking-tighter text-[11px] leading-none ${active ? "font-extrabold" : "font-bold"}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
