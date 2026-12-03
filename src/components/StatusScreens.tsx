import React from "react";
import { Clock, ShieldAlert, Settings, LogOut, RefreshCw } from "lucide-react";

export function PendingApprovalScreen({
  name,
  onRefresh,
  onLogout,
}: {
  name: string;
  onRefresh: () => void;
  onLogout: () => void;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-8 text-ink">
      <section className="gurupo-screen-enter w-full max-w-md space-y-4 rounded-sheet border border-line bg-surface p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-card bg-warning-soft text-warning-text">
          <Clock className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-extrabold">参加承認をお待ちください</h1>
        <p className="text-sm font-medium leading-relaxed text-sub">
          {name} さんのアカウントは現在「承認待ち」です。管理者が承認すると、営業ポータルをご利用いただけます。
        </p>
        <div className="grid grid-cols-2 gap-2.5 pt-2">
          <button
            type="button"
            onClick={onRefresh}
            className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-control bg-main text-xs font-extrabold text-white active:opacity-80"
          >
            <RefreshCw className="h-4 w-4" />
            <span>状態を再確認</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-control border-2 border-line-strong bg-surface text-xs font-extrabold text-ink active:opacity-80"
          >
            <LogOut className="h-4 w-4" />
            <span>ログアウト</span>
          </button>
        </div>
      </section>
    </main>
  );
}

export function DisabledAccountScreen({
  name,
  onLogout,
}: {
  name: string;
  onLogout: () => void;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-8 text-ink">
      <section className="gurupo-screen-enter w-full max-w-md space-y-4 rounded-sheet border border-line bg-surface p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-card bg-error-soft text-error-text">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-extrabold">アカウントは利用停止中です</h1>
        <p className="text-sm font-medium leading-relaxed text-sub">
          {name} さんの利用は現在停止されています。再開が必要な場合は管理者へお問い合わせください。
        </p>
        <button
          type="button"
          onClick={onLogout}
          className="flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-control border-2 border-line-strong bg-surface text-xs font-extrabold text-ink"
        >
          <LogOut className="h-4 w-4" />
          <span>ログアウト</span>
        </button>
      </section>
    </main>
  );
}

export function SetupRequiredScreen() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-8 text-ink">
      <section className="w-full max-w-md space-y-4 rounded-sheet border border-line bg-surface p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-card bg-surface-2 text-ink">
          <Settings className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-extrabold">Firebase設定が必要です</h1>
        <p className="text-sm font-medium leading-relaxed text-sub">
          環境変数（<code className="rounded bg-surface-2 px-1">VITE_FIREBASE_API_KEY</code> 等）がまだ設定されていません。同梱の <code className="rounded bg-surface-2 px-1">SETUP_GUIDE.md</code> を参照して設定してください。
        </p>
      </section>
    </main>
  );
}
