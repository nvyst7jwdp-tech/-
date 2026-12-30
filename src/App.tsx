import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, isFirebaseConfigured } from "./lib/firebase";
import { fetchUserProfile, logoutUser } from "./services/authService";
import { isOffline, loadCachedProfile, saveCachedProfile } from "./lib/network";
import type { AppTab, UserProfile } from "./types/gurupo";
import { LoginScreen } from "./components/LoginScreen";
import {
  DisabledAccountScreen,
  PendingApprovalScreen,
  SetupRequiredScreen,
} from "./components/StatusScreens";
import { AppShell } from "./components/AppShell";
import { TodayScreen } from "./components/TodayScreen";
import {
  beginInterviewSessionState,
  flushInterviewOutbox,
  goToInterviewStep,
  hasUnfinishedInterview,
  refreshInterviewOutboxCount,
} from "./services/interviewSessionStore";
import type { StoreRecord } from "./services/storesService";
import { LazyScreenErrorBoundary } from "./components/LazyScreenErrorBoundary";
import { createRetryableLazy } from "./lib/retryableLazy";
import { SIM_REQUEST_EVENT, requestSim } from "./lib/simRequest";

// 使用頻度が低く重い画面（研修データ・公開プレビュー）は必要になったときだけ読み込む。
const trainingScreenLazy = createRetryableLazy(() =>
  import("./components/TrainingScreen").then((m) => ({ default: m.TrainingScreen }))
);
const simScreenLazy = createRetryableLazy(() => import("./components/SimScreen"));
// ホーム以外のタブも開いたときに読む（最初に開くときを軽くするため）。ホームが出たあと、手が空いたときに先に読んでおく
const loadStoresScreen = () => import("./components/StoresScreen").then((m) => ({ default: m.StoresScreen }));
const loadVisitScreen = () => import("./components/VisitScreen").then((m) => ({ default: m.VisitScreen }));
const loadRecordingScreen = () => import("./components/RecordingScreen").then((m) => ({ default: m.RecordingScreen }));
const loadMenuScreen = () => import("./components/MenuScreen").then((m) => ({ default: m.MenuScreen }));
const storesScreenLazy = createRetryableLazy(loadStoresScreen);
const visitScreenLazy = createRetryableLazy(loadVisitScreen);
const recordingScreenLazy = createRetryableLazy(loadRecordingScreen);
const menuScreenLazy = createRetryableLazy(loadMenuScreen);
/** 手が空いたときに、よく使うタブの部品を先に読んでおく（失敗しても開いたときに読み直す） */
function preloadTabs() {
  const run = () => {
    for (const load of [loadStoresScreen, loadRecordingScreen, loadVisitScreen, loadMenuScreen]) void load().catch(() => {});
  };
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(run, { timeout: 4000 });
  else window.setTimeout(run, 2000);
}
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

const APP_TABS: AppTab[] = ["today", "customers", "stores", "visit", "recording", "training", "sim", "menu"];

function readTabFromHash(): AppTab {
  if (typeof window === "undefined") return "today";
  const raw = window.location.hash.replace(/^#/, "");
  // 前のロープレタブ（#roleplay）・AIタブ（#ai）を開いたままの端末は、その場所に置いたシミュレーションタブにする（真っ白にしない）
  const h = (raw === "roleplay" || raw === "ai" ? "sim" : raw) as AppTab;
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
  const [recordingStoreFilter, setRecordingStoreFilter] = useState<{ id: string; name: string } | null>(null);
  // ホームの「取材の取り込みが残っています」から来たら、取材タブの一覧を開く（取材タブから離れたら消す）
  const [recordingOpenList, setRecordingOpenList] = useState(false);
  // ホームの「結果が入っていないアポ」で押した店（顧客タブで結果を入れる画面を開く）
  const [customerStatusStoreId, setCustomerStatusStoreId] = useState<string | undefined>();
  const [customerOpenStoreId, setCustomerOpenStoreId] = useState<string | undefined>();
  // ホームの「取り込みが残っています」で押した記録（取材タブでその記録を開く）
  const [recordingOpenRecordId, setRecordingOpenRecordId] = useState<string | undefined>();
  // 店舗詳細のカンペ「詳しく学ぶ」から研修タブへ渡す商材
  const [trainingRequest, setTrainingRequest] = useState<{ id: string; n: number; chapterId?: string } | null>(null);
  // 研修カンペの「試算する」：シミュレーションタブを開き、その商材の試算を開く（trainingRequest と同じ作り）
  const [simRequest, setSimRequest] = useState<{ id: string; n: number } | null>(null);

  useEffect(() => {
    const onRequest = (e: Event) => {
      const id = (e as CustomEvent<{ productId?: string }>).detail?.productId;
      if (!id) return;
      setSimRequest((prev) => ({ id, n: (prev?.n ?? 0) + 1 }));
      setActiveTab("sim");
    };
    window.addEventListener(SIM_REQUEST_EVENT, onRequest);
    return () => window.removeEventListener(SIM_REQUEST_EVENT, onRequest);
  }, []);

  const reloadProfile = async (uid: string) => {
    try {
      const p = await fetchUserProfile(uid);
      saveCachedProfile(uid, p);
      setProfile(p);
    } catch (e) {
      // 電波がなくて読めないときは、この端末で前に読んだ自分の情報で中へ入る（カンペと試算を開けるように）。
      // 書き込みはどれも電波がないと止めるので、古い情報で何かが保存されることはない。
      const cached = isOffline() ? loadCachedProfile<UserProfile>(uid) : null;
      if (!cached) throw e;
      setProfile(cached);
    }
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
      setRecordingOpenList(false);
      setRecordingOpenRecordId(undefined);
    }
  }, [activeTab]);

  // 顧客タブの「アポのあとの結果」で「実施」を選んだら、取材タブでこの店の取材の結果（ステップ5）を開く
  const openApptDone = (store: StoreRecord) => {
    if (!hasUnfinishedInterview()) {
      const started = beginInterviewSessionState({
        id: store.id,
        name: store.name,
        address: store.address,
        appointmentDate: store.appointmentDate ?? "",
        appointmentTime: store.appointmentTime ?? "",
        interviewerUid: store.interviewerUid ?? "",
        interviewerName: store.interviewerName || store.ownerName,
        ownerUid: store.ownerUid,
      });
      if (started) goToInterviewStep(5);
    }
    // 進行中・途中の取材があるときは何も消さずに取材タブを開く（取材タブに案内が出る）
    setActiveTab("recording");
  };

  // 電波がない間に送信待ちにした取材を、アプリを開いたときと電波が戻ったときに送る
  useEffect(() => {
    if (!profile?.approved || !profile.active) return;
    const me = profile;
    refreshInterviewOutboxCount(me.uid);
    const send = () => void flushInterviewOutbox(me);
    send();
    window.addEventListener("online", send);
    return () => window.removeEventListener("online", send);
  }, [profile]);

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

  // 中に入れたら、手が空いたときにほかのタブの部品を先に読む（タブを押したときにすぐ出すため）
  const preloadedRef = useRef(false);
  const canEnter = Boolean(profile?.approved && profile?.active);
  useEffect(() => {
    if (!canEnter || preloadedRef.current) return;
    preloadedRef.current = true;
    preloadTabs();
  }, [canEnter]);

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
  if (activeTab !== "sim") simScreenLazy.resetIfFailed();
  const SimScreen = simScreenLazy.get();
  if (activeTab !== "customers" && activeTab !== "stores") storesScreenLazy.resetIfFailed();
  const StoresScreen = storesScreenLazy.get();
  if (activeTab !== "visit") visitScreenLazy.resetIfFailed();
  const VisitScreen = visitScreenLazy.get();
  if (activeTab !== "recording") recordingScreenLazy.resetIfFailed();
  const RecordingScreen = recordingScreenLazy.get();
  if (activeTab !== "menu") menuScreenLazy.resetIfFailed();
  const MenuScreen = menuScreenLazy.get();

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
    >
      <LazyScreenErrorBoundary resetKey={activeTab}>
      <Suspense fallback={<ScreenFallback />}>
      {activeTab === "today" ? (
        <TodayScreen
          profile={profile}
          onNavigateTab={setActiveTab}
          onOpenStoreStatus={(storeId) => {
            setCustomerStatusStoreId(storeId);
            setActiveTab("customers");
          }}
          onOpenStore={(storeId) => {
            setCustomerOpenStoreId(storeId);
            setActiveTab("customers");
          }}
          onOpenImportList={() => {
            setRecordingStoreFilter(null);
            setRecordingOpenList(true);
            setActiveTab("recording");
          }}
          onOpenImportRecord={(recordId) => {
            setRecordingStoreFilter(null);
            setRecordingOpenList(true);
            setRecordingOpenRecordId(recordId);
            setActiveTab("recording");
          }}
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
          onApptDone={openApptDone}
          openStatusStoreId={customerStatusStoreId}
          onStatusOpened={() => setCustomerStatusStoreId(undefined)}
          openStoreId={customerOpenStoreId}
          onStoreOpened={() => setCustomerOpenStoreId(undefined)}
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
          openList={recordingOpenList}
          openRecordId={recordingOpenRecordId}
          startNotice={recordingStartNotice}
          onStartNoticeShown={() => setRecordingStartNotice("")}
        />
      ) : activeTab === "training" ? (
        <Suspense fallback={<ScreenFallback />}>
          <TrainingScreen key={profile.uid} uid={profile.uid} openRequest={trainingRequest} />
        </Suspense>
      ) : activeTab === "sim" ? (
        <Suspense fallback={<ScreenFallback />}>
          <SimScreen key={profile.uid} openRequest={simRequest} />
        </Suspense>
      ) : activeTab === "menu" ? (
        <MenuScreen
          profile={profile}
          onProfileChange={setProfile}
          onOpenPriceRow={(row) => {
            // 試算はシミュレーションタブのその商材、研修はその表のある章を開く
            if (row.kind === "sim") requestSim(row.productId);
            else {
              setTrainingRequest((prev) => ({ id: row.productId, n: (prev?.n ?? 0) + 1, chapterId: row.chapterId }));
              setActiveTab("training");
            }
          }}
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
      </Suspense>
      </LazyScreenErrorBoundary>
    </AppShell>
  );
}
