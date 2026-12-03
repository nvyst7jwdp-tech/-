import { useState } from "react";
import { LogOut, RefreshCw, UserCircle2 } from "lucide-react";
import type { UserProfile, UserRole } from "../types/gurupo";
import { AdminPanel } from "./AdminPanel";
import { ModalPortal } from "./ModalPortal";

const ROLE_LABEL: Record<UserRole, string> = {
  member: "メンバー",
  manager: "マネージャー",
  admin: "管理者",
};

const ROLE_NOTE: Record<UserRole, string> = {
  member: "顧客・予定・取材記録はチーム全体を閲覧できます。編集は自分が登録者・担当の店舗のみです。",
  manager: "チーム全体の顧客・予定の編集ができます。",
  admin: "チーム全体の編集に加えて、招待コード発行・メンバー管理ができます。",
};

/** メニュータブ：全ロール共通のプロフィール・設定・ログアウト＋管理者向け管理画面 */
export function MenuScreen({ profile, onLogout }: { profile: UserProfile; onLogout: () => void }) {
  const [confirmLogout, setConfirmLogout] = useState(false);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border-2 border-[#D5CEC0] bg-white p-4">
        <div className="flex items-center gap-3">
          <UserCircle2 className="h-10 w-10 shrink-0 text-[#D94E2B]" />
          <div className="min-w-0">
            <p className="truncate text-base font-extrabold text-[#1C1A16]">{profile.name}</p>
            <p className="truncate text-xs font-medium text-[#575249]">{profile.email}</p>
          </div>
          <span className="ml-auto shrink-0 rounded bg-[#EFEAE0] px-2 py-0.5 text-[11px] font-extrabold text-[#1C1A16]">
            {ROLE_LABEL[profile.role]}
          </span>
        </div>
        <p className="mt-3 text-[11px] font-bold leading-relaxed text-[#575249]">{ROLE_NOTE[profile.role]}</p>
        <p className="mt-1 text-[11px] font-medium text-[#8A8377]">
          ログイン方法：{profile.loginMethod === "google" ? "Google" : "メールアドレス"}
        </p>
      </section>

      <section className="rounded-2xl border-2 border-[#D5CEC0] bg-white p-4">
        <h2 className="mb-2 text-sm font-extrabold">設定</h2>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="flex min-h-[44px] w-full items-center gap-2 rounded-xl border border-[#D5CEC0] bg-[#FBF9F4] px-3 text-left text-xs font-extrabold text-[#1C1A16]"
          >
            <RefreshCw className="h-4 w-4 text-[#575249]" />
            <span>アプリを最新の状態に更新（再読み込み）</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmLogout(true)}
            className="flex min-h-[44px] w-full items-center gap-2 rounded-xl border border-red-700 bg-red-50 px-3 text-left text-xs font-extrabold text-red-900"
          >
            <LogOut className="h-4 w-4" />
            <span>ログアウト</span>
          </button>
        </div>
        <p className="mt-2 text-[11px] font-medium text-[#8A8377]">
          共有端末を使い終わったら必ずログアウトしてください。
        </p>
      </section>

      {profile.role === "admin" && <AdminPanel currentAdmin={profile} />}

      {confirmLogout && (
        <ModalPortal>
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-5"
          onClick={() => setConfirmLogout(false)}
        >
          <div
            className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-sm font-extrabold text-[#1C1A16]">ログアウトしますか？</p>
            <p className="text-[11px] font-bold text-[#575249]">
              取材の録音中・解析中の場合は、終わってからログアウトしてください。
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmLogout(false)}
                className="min-h-[44px] rounded-xl border-2 border-[#D5CEC0] bg-white text-xs font-extrabold text-[#474239]"
              >
                キャンセル
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmLogout(false);
                  onLogout();
                }}
                className="min-h-[44px] rounded-xl bg-red-700 text-xs font-extrabold text-white"
              >
                ログアウト
              </button>
            </div>
          </div>
        </div>
        </ModalPortal>
      )}
    </div>
  );
}
