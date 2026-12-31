import React, { useEffect, useState } from "react";
import { Home, Users, Store, CalendarDays, Mic, BookOpen, Calculator, Menu } from "lucide-react";
import type { AppTab, UserProfile } from "../types/gurupo";
import {
  confirmResumeInterview,
  discardResumeInterview,
  getInterviewSessionState,
  subscribeInterviewSession,
} from "../services/interviewSessionStore";
import { Toast, useToast } from "./Toast";
import { ConfirmDialog } from "./ConfirmDialog";
import { OfflineBanner, UpdateBar, useOfflineBlockedToast } from "./NetworkBars";

const NAV_ITEMS: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
  { id: "today", label: "ホーム", icon: Home },
  { id: "customers", label: "顧客", icon: Users },
  { id: "stores", label: "店舗", icon: Store },
  { id: "visit", label: "予定", icon: CalendarDays },
  { id: "recording", label: "取材", icon: Mic },
  { id: "training", label: "研修", icon: BookOpen },
  { id: "sim", label: "試算", icon: Calculator },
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
  // 電波がなくて止めた操作は、画面の上に短い知らせを出す
  const [offlineToast, notifyOffline] = useToast(2600);
  useOfflineBlockedToast(notifyOffline);

  useEffect(() => {
    return subscribeInterviewSession(() => {
      setSession(getInterviewSessionState());
    });
  }, []);

  // スマホ・iPad で文字を入れている間（キーボードが出ている間）は下のタブを隠す。
  // 隠さないと、キーボードの上に下のタブが押し上げられて浮いて見える（利用者の指摘）。
  const [typing, setTyping] = useState(false);
  // 上の帯の「破棄」の確認（元に戻せないので、押す前に確かめる）
  const [discardOpen, setDiscardOpen] = useState(false);
  useEffect(() => {
    const touch = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
    if (!touch) return;
    const isTextField = (el: Element | null) => {
      if (!el) return false;
      if (el instanceof HTMLTextAreaElement) return !el.readOnly;
      if (el instanceof HTMLInputElement) {
        return !el.readOnly && !/^(checkbox|radio|button|submit|reset|range|color|file|image|hidden)$/i.test(el.type);
      }
      return el instanceof HTMLElement && el.isContentEditable;
    };
    let timer = 0;
    const update = () => {
      window.clearTimeout(timer);
      // 入力欄から入力欄へ移るときにちらつかないよう、少し待ってから決める
      timer = window.setTimeout(() => setTyping(isTextField(document.activeElement)), 50);
    };
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
    };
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
      <Toast message={offlineToast || session.toastMsg} />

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

        <OfflineBanner />

        <main className={`gurupo-app-scroll relative min-h-0 flex-1 px-3 pb-4 pt-2 ${activeTab === "sim" ? "bg-sim-bg" : activeTab === "training" ? "bg-sim-canvas" : activeTab === "today" || activeTab === "menu" ? "bg-hm-bg" : "gurupo-dots"}`}>
          {session.pendingResume && !session.isSessionActive && (
            <header className="-mx-3 -mt-2 mb-2 border-b-2 border-line bg-surface px-4 py-2">
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-control bg-main-soft px-3 py-2 text-xs">
                <div className="min-w-[12rem] flex-1">
                  <p className="text-sm font-semibold text-main-text">途中の取材を再開しますか？</p>
                  <p className="truncate text-xs font-medium text-ink">
                    ステップ{session.pendingResume.activeStep}
                    {session.pendingResume.sessionStore
                      ? `：${session.pendingResume.sessionStore.name}`
                      : ""}
                  </p>
                </div>
                <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0">
                  <button
                    type="button"
                    onClick={() => setDiscardOpen(true)}
                    className="min-h-[44px] rounded-control border border-line bg-surface px-4 text-sm font-semibold text-sub transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                  >
                    破棄
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      confirmResumeInterview();
                      onTabChange("recording");
                    }}
                    className="min-h-[44px] rounded-control bg-main px-5 text-sm font-semibold text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
                  >
                    再開する
                  </button>
                </div>
              </div>
              {discardOpen && (
                <ConfirmDialog
                  title="途中の取材を破棄しますか？"
                  cancelLabel="残す"
                  confirmLabel="破棄する"
                  danger
                  onCancel={() => setDiscardOpen(false)}
                  onConfirm={() => {
                    setDiscardOpen(false);
                    discardResumeInterview();
                  }}
                >
                  <p>
                    {session.pendingResume.sessionStore ? `「${session.pendingResume.sessionStore.name}」の` : ""}
                    途中の取材（ステップ{session.pendingResume.activeStep}まで）を消します。元に戻せません。
                  </p>
                </ConfirmDialog>
              )}
            </header>
          )}
          <div key={activeTab} className="gurupo-screen-enter">
            {children}
          </div>
        </main>

      </div>

        <UpdateBar />

        <nav
          aria-label="下部ナビゲーション"
          hidden={typing}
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
