import React, { useEffect, useState } from "react";
import { Home, Store, CalendarDays, Mic, BookOpen, Menu, LogOut, CheckCircle2 } from "lucide-react";
import type { AppTab, UserProfile } from "../types/gurupo";
import {
  confirmResumeInterview,
  discardResumeInterview,
  getInterviewSessionState,
  subscribeInterviewSession,
} from "../services/interviewSessionStore";

const ROLE_LABELS = {
  member: "メンバー",
  manager: "マネージャー",
  admin: "管理者",
} as const;

const NAV_ITEMS: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
  { id: "today", label: "ホーム", icon: Home },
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
  onLogout,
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

  return (
    <div className="min-h-dvh bg-[#E9E3D7] text-[#1C1A16]">
      {session.toastMsg && (
        <div
          role="status"
          className="fixed left-1/2 top-4 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center gap-2 rounded-2xl border-2 border-emerald-700 bg-emerald-900 px-4 py-3 text-xs font-extrabold text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
          <span>{session.toastMsg}</span>
        </div>
      )}

      <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-[#F7F4ED] shadow-xl md:max-w-3xl lg:max-w-5xl xl:max-w-6xl">
        <header className="sticky top-0 z-30 border-b-2 border-[#D5CEC0] bg-[#FBF9F4]/95 px-4 py-3 backdrop-blur">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img src="/gurupo-icon.svg" alt="ぐるポ" className="h-9 w-9 shrink-0" />
              <div>
                <p className="text-sm font-extrabold leading-tight">ぐるポ 営業ポータル</p>
                <p className="text-xs font-bold text-[#575249]">
                  {profile.name}（{ROLE_LABELS[profile.role]}）
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              aria-label="ログアウト"
              className="flex min-h-[42px] items-center gap-1 rounded-xl border-2 border-[#D5CEC0] bg-white px-3 text-xs font-extrabold text-[#1C1A16] active:scale-[0.97]"
            >
              <LogOut className="h-4 w-4" />
              <span>ログアウト</span>
            </button>
          </div>

          {session.pendingResume && !session.isSessionActive && (
            <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border-2 border-[#D94E2B] bg-[#FFF5F2] px-3 py-2 text-xs">
              <div className="min-w-0">
                <p className="font-extrabold text-[#9A3412]">途中の取材を再開しますか？</p>
                <p className="truncate text-[11px] font-bold text-[#1C1A16]">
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
                  className="rounded-lg border border-[#D5CEC0] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#575249]"
                >
                  破棄
                </button>
                <button
                  type="button"
                  onClick={() => {
                    confirmResumeInterview(profile);
                    onTabChange("recording");
                  }}
                  className="rounded-lg bg-[#D94E2B] px-2.5 py-1 text-[11px] font-extrabold text-white"
                >
                  再開する
                </button>
              </div>
            </div>
          )}

          {session.isSessionActive && activeTab !== "recording" && (
            <button
              type="button"
              onClick={() => onTabChange("recording")}
              className={`mt-2 flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-extrabold text-white shadow-sm ${
                session.isRecording ? "bg-emerald-600" : "bg-[#1C1A16]"
              }`}
            >
              <span className="flex items-center gap-1.5">
                {session.isRecording && (
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-200" />
                )}
                <span>
                  取材進行中（ステップ{session.activeStep}
                  {session.sessionStore ? `：${session.sessionStore.name}` : ""}）
                </span>
              </span>
              <span className="underline">取材画面に戻る</span>
            </button>
          )}
        </header>

        <main className="flex-1 px-4 pb-28 pt-4">
          <div key={activeTab} className="gurupo-screen-enter">
            {children}
          </div>
        </main>

        <nav
          aria-label="下部ナビゲーション"
          className="fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 border-t-2 border-[#D5CEC0] bg-[#FBF9F4]/98 px-1.5 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-1.5 backdrop-blur md:max-w-3xl lg:max-w-5xl xl:max-w-6xl"
        >
          <div className="grid grid-cols-6 gap-0.5">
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
                  className={`relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-xl transition-all duration-200 active:scale-[0.97] ${
                    active ? "bg-[#D94E2B]/12 text-[#B93818]" : "text-[#474239] hover:bg-[#EFEAE0]"
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2.5 top-0 h-[3px] rounded-full bg-[#D94E2B]"
                    />
                  )}
                  {showRecDot && (
                    <span
                      aria-hidden="true"
                      className={`absolute right-2.5 top-1.5 h-2 w-2 rounded-full ${
                        session.isRecording ? "animate-pulse bg-emerald-500" : "bg-[#D94E2B]"
                      }`}
                    />
                  )}
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} />
                  <span className={`text-[10px] leading-none ${active ? "font-extrabold" : "font-bold"}`}>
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
