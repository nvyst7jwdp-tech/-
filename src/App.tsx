import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, isFirebaseConfigured } from "./lib/firebase";
import { fetchUserProfile, logoutUser } from "./services/authService";
import type { AppTab, UserProfile } from "./types/gurupo";
import { LoginScreen } from "./components/LoginScreen";
import {
  DisabledAccountScreen,
  PendingApprovalScreen,
  SetupRequiredScreen,
} from "./components/StatusScreens";
import { Speech } from "lucide-react";
import { AppShell } from "./components/AppShell";
import { MenuScreen } from "./components/MenuScreen";
import { TodayScreen } from "./components/TodayScreen";
import { StoresScreen } from "./components/StoresScreen";
import { VisitScreen } from "./components/VisitScreen";
import { RecordingScreen } from "./components/RecordingScreen";
import { LazyScreenErrorBoundary } from "./components/LazyScreenErrorBoundary";
import { createRetryableLazy } from "./lib/retryableLazy";

// 使用頻度が低く重い画面（研修データ・公開プレビュー）は必要になったときだけ読み込む。
const trainingScreenLazy = createRetryableLazy(() =>
  import("./components/TrainingScreen").then((m) => ({ default: m.TrainingScreen }))
);
const PublicPreviewShell = lazy(() =>
  import("./components/PublicPreviewShell").then((m) => ({ default: m.PublicPreviewShell }))
);

function ScreenFallback() {
  return (
    <div role="status" aria-live="polite" className="space-y-3 py-2">
      <p className="text-center text-xs font-medium text-sub">読み込んでいます...</p>
      <div className="h-24 animate-pulse rounded-card bg-surface-2" />
      <div className="h-32 animate-pulse rounded-card bg-surface-2" />
    </div>
  );
}

const APP_TABS: AppTab[] = ["today", "customers", "stores", "visit", "recording", "training", "roleplay", "menu"];

function readTabFromHash(): AppTab {
  if (typeof window === "undefined") return "today";
  const h = window.location.hash.replace(/^#/, "") as AppTab;
  return APP_TABS.includes(h) ? h : "today";
}

export default function App() {
  const isPublicPreview =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("preview") === "1";
  if (isPublicPreview) {
    return (
      <LazyScreenErrorBoundary>
        <Suspense
          fallback={
            <main className="flex min-h-dvh items-center justify-center bg-canvas text-sm font-semibold text-sub">
              読み込んでいます...
            </main>
          }
        >
          <PublicPreviewShell />
        </Suspense>
      </LazyScreenErrorBoundary>
    );
  }

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<AppTab>(readTabFromHash);
  const todayAnimatedRef = useRef(false);
  // 取材タブへ店舗付きで移動するための一時的な引き継ぎ（取材タブから離れたら消す）
  const [recordingPresetStoreId, setRecordingPresetStoreId] = useState<string | undefined>(undefined);
  const [recordingStartNotice, setRecordingStartNotice] = useState("");
  const [recordingOpenDetailId, setRecordingOpenDetailId] = useState<string | null>(null);
  const [recordingStoreFilter, setRecordingStoreFilter] = useState<{ id: string; name: string } | null>(null);
  // 店舗詳細のカンペ「詳しく学ぶ」から研修タブへ渡す商材
  const [trainingRequest, setTrainingRequest] = useState<{ id: string; n: number } | null>(null);

  const reloadProfile = async (uid: string) => {
    const p = await fetchUserProfile(uid);
    setProfile(p);
  };

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setProfile(null);
        setLoading(false);
        return;
      }
      try {
        await reloadProfile(fbUser.uid);
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  // 表示中のタブを URL の #ハッシュに反映（再読み込みしても同じタブに戻れる・タブ単位でリンク共有できる）
  useEffect(() => {
    const nextHash = activeTab === "today" ? "" : `#${activeTab}`;
    if (window.location.hash !== nextHash) {
      const url = `${window.location.pathname}${window.location.search}${nextHash}`;
      window.history.replaceState(window.history.state, "", url);
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== "recording") {
      setRecordingPresetStoreId(undefined);
      setRecordingStoreFilter(null);
    }
  }, [activeTab]);

  useEffect(() => {
    const onHashChange = () => setActiveTab(readTabFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (profile?.approved && profile?.active && activeTab === "today" && !todayAnimatedRef.current) {
      todayAnimatedRef.current = true;
    }
  }, [profile, activeTab]);

  if (!isFirebaseConfigured) return <SetupRequiredScreen />;

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-canvas text-sm font-semibold text-sub">
        ぐるポを読み込んでいます...
      </main>
    );
  }

  if (!profile) {
    return <LoginScreen onSuccess={(p) => setProfile(p)} />;
  }

  if (!profile.active) {
    return <DisabledAccountScreen name={profile.name} onLogout={() => void logoutUser()} />;
  }

  if (!profile.approved) {
    return (
      <PendingApprovalScreen
        name={profile.name}
        onRefresh={() => void reloadProfile(profile.uid)}
        onLogout={() => void logoutUser()}
      />
    );
  }

  const shouldAnimateToday = !todayAnimatedRef.current;

  // 研修画面の読み込みに失敗していたら、別タブにいる間に作り直して、戻ったときに再取得する
  if (activeTab !== "training") trainingScreenLazy.resetIfFailed();
  const TrainingScreen = trainingScreenLazy.get();

  // 店舗詳細のカンペ「詳しく学ぶ」：研修タブを開き、その商材の10章へ
  const openTraining = (productId: string) => {
    setTrainingRequest((prev) => ({ id: productId, n: (prev?.n ?? 0) + 1 }));
    setActiveTab("training");
  };

  const openStoreRecords = (store: { id: string; name: string }) => {
    setRecordingPresetStoreId(undefined);
    setRecordingStoreFilter(store);
    setActiveTab("recording");
  };

  return (
    <AppShell
      profile={profile}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onLogout={() => void logoutUser()}
      onOpenRecording={(recordingId) => {
        // 完了バナーの「結果を見る」：絞り込みを外して取材タブへ、その録音の詳細を開く
        setRecordingStoreFilter(null);
        setRecordingPresetStoreId(undefined);
        setRecordingOpenDetailId(recordingId);
        setActiveTab("recording");
      }}
    >
      <LazyScreenErrorBoundary resetKey={activeTab}>
      {activeTab === "today" ? (
        <TodayScreen
          profile={profile}
          onNavigateTab={setActiveTab}
          animateCards={shouldAnimateToday}
          onStartInterview={(storeId, ambiguousName) => {
            setRecordingStoreFilter(null);
            setRecordingPresetStoreId(storeId);
            setRecordingStartNotice(
              storeId
                ? ""
                : ambiguousName
                  ? "同じ名前の店舗が複数あるため、取材画面で店舗を選んでください"
                  : "店舗が登録されていないため、下の一覧から店舗を選んでください"
            );
            setActiveTab("recording");
          }}
        />
      ) : activeTab === "customers" ? (
        <StoresScreen
          profile={profile}
          onNavigateTab={setActiveTab}
          fixedSection="customers"
          onOpenStoreRecords={openStoreRecords}
          onOpenTraining={openTraining}
        />
      ) : activeTab === "stores" ? (
        <StoresScreen
          profile={profile}
          onNavigateTab={setActiveTab}
          fixedSection="prospects"
          onOpenStoreRecords={openStoreRecords}
          onOpenTraining={openTraining}
        />
      ) : activeTab === "visit" ? (
        <VisitScreen profile={profile} onOpenTraining={openTraining} />
      ) : activeTab === "recording" ? (
        <RecordingScreen
          profile={profile}
          presetStoreId={recordingPresetStoreId}
          storeFilter={recordingStoreFilter}
          onClearStoreFilter={() => setRecordingStoreFilter(null)}
          startNotice={recordingStartNotice}
          onStartNoticeShown={() => setRecordingStartNotice("")}
          openDetailId={recordingOpenDetailId}
          onOpenDetailHandled={() => setRecordingOpenDetailId(null)}
        />
      ) : activeTab === "training" ? (
        <Suspense fallback={<ScreenFallback />}>
          <TrainingScreen key={profile.uid} uid={profile.uid} openRequest={trainingRequest} />
        </Suspense>
      ) : activeTab === "roleplay" ? (
        <section className="mx-auto w-full max-w-md rounded-card border border-line bg-surface p-5 shadow-card md:p-8">
          <div className="flex justify-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-[16px] bg-main-soft text-main-text">
              <Speech className="h-8 w-8" />
            </span>
          </div>
          <div className="mt-4 flex items-center justify-center gap-2">
            <h1 className="text-[20px] font-bold text-ink md:text-[26px]">音声ロープレ</h1>
            <span className="rounded-badge border border-dashed border-line-strong bg-surface-2 px-1.5 py-0.5 text-[12px] font-bold text-sub">
              準備中
            </span>
          </div>
          <p className="mt-3 text-[13.5px] leading-[1.55] text-ink md:text-[15.5px] md:leading-[1.7]">
            試作の結果が出てから使えます。研修は、研修タブから今までどおり学べます。
          </p>
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setActiveTab("training")}
              className="mt-4 inline-flex min-h-11 items-center text-[14px] font-bold text-main-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              研修タブを開く
            </button>
          </div>
        </section>
      ) : activeTab === "menu" ? (
        <MenuScreen
          profile={profile}
          onLogout={() => {
            setActiveTab("today");
            void logoutUser();
          }}
        />
      ) : (
        <section className="rounded-card border border-line bg-surface p-5">
          <p className="text-xs font-semibold text-main-text">準備中（次のフェーズで追加）</p>
          <h2 className="mt-1 text-lg font-bold">
            {activeTab === "menu" && "メニュー"}
          </h2>
          <p className="mt-2 text-xs font-medium leading-relaxed text-sub">
            この画面はこれから順番に追加していきます。
          </p>
        </section>
      )}
      </LazyScreenErrorBoundary>
    </AppShell>
  );
}
