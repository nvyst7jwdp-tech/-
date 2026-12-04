import React, { useState } from "react";
import { LogIn, Mail, KeyRound, UserPlus } from "lucide-react";
import { loginWithEmail, loginWithGoogle, registerWithEmail } from "../services/authService";
import type { UserProfile } from "../types/gurupo";

export function LoginScreen({ onSuccess }: { onSuccess: (profile: UserProfile) => void }) {
  const initialInvite =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("invite")?.trim().toUpperCase() ?? ""
      : "";

  const [mode, setMode] = useState<"login" | "register">(initialInvite ? "register" : "login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [inviteCode, setInviteCode] = useState(initialInvite);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogle = async () => {
    setError("");
    setLoading(true);
    try {
      const profile = await loginWithGoogle(inviteCode);
      onSuccess(profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Googleログインに失敗しました。");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const profile =
        mode === "register"
          ? await registerWithEmail(name, email, password, inviteCode)
          : await loginWithEmail(email, password, inviteCode);
      onSuccess(profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : "認証に失敗しました。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-8 text-ink">
      <section className="gurupo-screen-enter w-full max-w-md rounded-sheet border border-line bg-surface p-6 shadow-card">
        <div className="flex items-center gap-3">
          <img src="/gurupo-icon.svg" alt="ぐるポ" className="h-11 w-11 shrink-0" />
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-main-text">
              GURUPO SALES PORTAL
            </p>
            <h1 className="text-xl font-bold tracking-tight">ぐるポ 営業ポータル</h1>
          </div>
        </div>

        <p className="mt-3 text-xs font-medium leading-relaxed text-sub">
          営業チーム専用のポータルです。Googleアカウントまたはメールアドレスでログインしてください。
        </p>

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogle}
          className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-card border-2 border-line-strong bg-surface px-4 text-sm font-semibold text-ink transition-opacity duration-100 active:opacity-80 disabled:opacity-60"
        >
          <LogIn className="h-4 w-4 text-main-text" />
          <span>Googleでログイン</span>
        </button>

        <div className="mt-5 rounded-card border border-line bg-surface p-4">
          <div className="grid grid-cols-2 gap-1 rounded-control bg-surface-2 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`min-h-[38px] rounded-badge transition-colors ${
                mode === "login" ? "bg-accent text-white" : "text-sub"
              }`}
            >
              ログイン
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`min-h-[38px] rounded-badge transition-colors ${
                mode === "register" ? "bg-accent text-white" : "text-sub"
              }`}
            >
              新規登録
            </button>
          </div>

          <form onSubmit={handleEmailSubmit} className="mt-3.5 space-y-2.5">
            {mode === "register" && (
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="お名前（例：佐藤 健太）"
                className="min-h-[46px] w-full rounded-control border-2 border-line-strong bg-surface px-3 text-sm font-medium placeholder:text-xs focus:border-main focus:outline-none"
              />
            )}
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sub" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="メールアドレス"
                className="min-h-[46px] w-full rounded-control border-2 border-line-strong bg-surface pl-9 pr-3 text-sm font-medium placeholder:text-xs focus:border-main focus:outline-none"
              />
            </div>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sub" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="パスワード（6文字以上）"
                className="min-h-[46px] w-full rounded-control border-2 border-line-strong bg-surface pl-9 pr-3 text-sm font-medium placeholder:text-xs focus:border-main focus:outline-none"
              />
            </div>
            <input
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              placeholder="招待コード（任意・自動承認）"
              className="min-h-[46px] w-full rounded-control border-2 border-line-strong bg-surface px-3 text-sm font-semibold uppercase placeholder:normal-case placeholder:text-xs focus:border-main focus:outline-none"
            />

            {error && (
              <p role="alert" className="rounded-control bg-error-soft px-3 py-2 text-xs font-semibold text-error-text">
                <span aria-hidden="true" className="mr-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-error text-[11px] font-semibold text-white">×</span>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-control bg-main px-4 text-sm font-bold text-white transition-opacity duration-100 active:opacity-80 disabled:opacity-100 disabled:bg-surface-2 disabled:text-sub disabled:border disabled:border-line disabled:shadow-none"
            >
              <UserPlus className="h-4 w-4" />
              <span>
                {loading ? "処理中..." : mode === "register" ? "メールで新規登録" : "メールでログイン"}
              </span>
            </button>
          </form>
        </div>

        <p className="mt-4 text-xs font-medium leading-relaxed text-sub">
          ※招待コードなしで登録した場合は「参加承認待ち」となり、管理者が承認すると利用開始できます。最初に登録した1人目は自動で管理者になります。
        </p>
      </section>
    </main>
  );
}
