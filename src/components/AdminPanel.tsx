import React, { useEffect, useState } from "react";
import { Copy, Plus, Shield, UserCheck, UserX, Ban } from "lucide-react";
import {
  createInvite,
  fetchFirstAdminUid,
  listAllUsers,
  listInvites,
  revokeInvite,
  updateMemberAccess,
} from "../services/authService";
import type { InviteRecord, UserProfile, UserRole } from "../types/gurupo";
import { Toast, useToast } from "./Toast";

export function AdminPanel({ currentAdmin }: { currentAdmin: UserProfile }) {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [invites, setInvites] = useState<InviteRecord[]>([]);
  const [firstAdminUid, setFirstAdminUid] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, notify] = useToast(2200);

  // 最終承認（参加の承認）は最初の管理者だけ。bootstrap が読めないときは誰にも出さない
  const canFinalApprove = firstAdminUid !== null && firstAdminUid === currentAdmin.uid;
  const pendingUsers = users.filter((u) => !u.approved);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [u, inv, firstUid] = await Promise.all([listAllUsers(), listInvites(), fetchFirstAdminUid()]);
      setUsers(u);
      setInvites(inv);
      setFirstAdminUid(firstUid);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const handleCreateInvite = async () => {
    const created = await createInvite(currentAdmin, 14, 20);
    setInvites((prev) => [created, ...prev]);
    notify(`招待コード ${created.code} を発行しました`);
  };

  const handleCopyInviteUrl = async (code: string) => {
    const url = `${window.location.origin}/?invite=${code}`;
    try {
      await navigator.clipboard.writeText(url);
      notify("招待URLをコピーしました");
    } catch {
      notify(`招待コード: ${code}`);
    }
  };

  const handleApprove = async (uid: string) => {
    if (!canFinalApprove) return;
    await updateMemberAccess(uid, { approved: true });
    setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, approved: true } : u)));
    notify("参加を承認しました");
  };

  const handleToggleActive = async (target: UserProfile) => {
    if (target.uid === currentAdmin.uid) return;
    const next = !target.active;
    await updateMemberAccess(target.uid, { active: next });
    setUsers((prev) => prev.map((u) => (u.uid === target.uid ? { ...u, active: next } : u)));
    notify(`${target.name} を${next ? "有効化" : "利用停止"}しました`);
  };

  const handleRoleChange = async (uid: string, role: UserRole) => {
    await updateMemberAccess(uid, { role });
    setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, role } : u)));
    notify("権限を変更しました");
  };

  const handleRevokeInvite = async (code: string) => {
    await revokeInvite(code);
    setInvites((prev) => prev.map((i) => (i.code === code ? { ...i, revoked: true } : i)));
    notify(`招待コード ${code} を無効化しました`);
  };

  if (loading) {
    return <p className="py-6 text-center text-sm font-medium text-sub">読み込み中...</p>;
  }

  return (
    <div className="space-y-4">
      <Toast message={toast} />

      {/* 参加承認（最終承認は最初の管理者だけ） */}
      <section className="rounded-card border border-line bg-surface p-4">
        <div className="flex items-center gap-2">
          <UserCheck className="h-5 w-5 text-main-text" />
          <h2 className="text-sm font-semibold">
            <span className="gurupo-nowrap">参加承認</span>
            <span className="gurupo-nowrap">（承認待ち {pendingUsers.length}名）</span>
          </h2>
        </div>
        {!canFinalApprove && (
          <p className="mt-2 text-xs font-medium text-sub">最終承認は最初の管理者が行います。</p>
        )}
        <div className="mt-3 space-y-2">
          {pendingUsers.length === 0 ? (
            <p className="text-xs font-medium text-sub">承認待ちのメンバーはいません。</p>
          ) : (
            pendingUsers.map((u) => (
              <div
                key={u.uid}
                className="flex items-center justify-between gap-2 rounded-control border border-line bg-surface p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{u.name}</p>
                  <p className="truncate text-xs font-medium text-sub">{u.email}</p>
                  {u.createdAt && (
                    <p className="text-xs font-medium text-sub">登録 {u.createdAt.slice(0, 10)}</p>
                  )}
                </div>
                {canFinalApprove && (
                  <button
                    type="button"
                    onClick={() => handleApprove(u.uid)}
                    className="gurupo-nowrap min-h-[38px] shrink-0 rounded-badge bg-main px-3 text-xs font-semibold text-white active:opacity-80"
                  >
                    承認する
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* 招待コード発行 */}
      <section className="rounded-card border border-line bg-surface p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-main-text" />
            <h2 className="text-sm font-semibold"><span className="gurupo-nowrap">招待コード</span>・<span className="gurupo-nowrap">URL発行</span></h2>
          </div>
          <button
            type="button"
            onClick={handleCreateInvite}
            className="gurupo-nowrap flex min-h-[40px] shrink-0 items-center gap-1 rounded-control bg-main px-3 text-xs font-semibold text-white active:opacity-80"
          >
            <Plus className="h-4 w-4" />
            <span>新規発行</span>
          </button>
        </div>

        <div className="mt-3 space-y-2">
          {invites.length === 0 ? (
            <p className="text-xs font-medium text-sub">発行済みの招待コードはありません。</p>
          ) : (
            invites.map((inv) => (
              <div
                key={inv.code}
                className="flex items-center justify-between gap-2 rounded-control border border-line bg-surface p-3"
              >
                <div>
                  <p className="text-sm font-semibold tracking-wider">{inv.code}</p>
                  <p className="text-xs font-medium text-sub">
                    使用 {inv.usedCount}/{inv.maxUses ?? "∞"} ・ {inv.revoked ? "無効" : "有効"}
                  </p>
                </div>
                {!inv.revoked && (
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopyInviteUrl(inv.code)}
                      className="flex min-h-[38px] items-center gap-1 rounded-badge border border-line-strong bg-surface px-2.5 text-xs font-semibold"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>URL</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRevokeInvite(inv.code)}
                      aria-label="無効化"
                      className="flex min-h-[38px] items-center rounded-badge border border-error bg-error-soft px-2.5 text-xs font-semibold text-error-text"
                    >
                      <Ban className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* メンバー一覧・承認・利用停止 */}
      <section className="rounded-card border border-line bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold">メンバー管理（{users.length}名）</h2>
        <div className="space-y-2.5">
          {users.map((u) => (
            <div key={u.uid} className="rounded-control border border-line bg-surface p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">{u.name}</p>
                  <p className="text-xs font-medium text-sub">{u.email}</p>
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                    !u.active
                      ? "bg-error-soft text-error-text"
                      : u.approved
                      ? "bg-success-soft text-success-text"
                      : "bg-warning-soft text-warning-text"
                  }`}
                >
                  {!u.active ? (u.approved ? "利用停止" : "利用停止・未承認") : u.approved ? "承認済み" : "承認待ち"}
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {!u.approved && !u.active && (
                  <p className="w-full text-xs font-medium text-sub">
                    {canFinalApprove
                      ? "未承認のまま利用停止中です。参加させる場合は「参加を承認」と「再開する」の両方を押してください。"
                      : "未承認のまま利用停止中です。参加の承認は最初の管理者が行います。"}
                  </p>
                )}
                {!u.approved && canFinalApprove && (
                  <button
                    type="button"
                    onClick={() => handleApprove(u.uid)}
                    className="min-h-[38px] rounded-badge bg-main px-3 text-xs font-semibold text-white"
                  >
                    参加を承認
                  </button>
                )}

                <select
                  value={u.role}
                  disabled={u.uid === currentAdmin.uid}
                  onChange={(e) => handleRoleChange(u.uid, e.target.value as UserRole)}
                  className="min-h-[38px] rounded-badge border border-line-strong bg-surface px-2 text-xs font-semibold"
                >
                  <option value="member">メンバー</option>
                  <option value="manager">マネージャー</option>
                  <option value="admin">管理者</option>
                </select>

                {u.uid !== currentAdmin.uid && (
                  <button
                    type="button"
                    onClick={() => handleToggleActive(u)}
                    className={`flex min-h-[38px] items-center gap-1 rounded-badge border px-2.5 text-xs font-semibold ${
                      u.active
                        ? "border-error bg-error-soft text-error-text"
                        : "border-success bg-success-soft text-success-text"
                    }`}
                  >
                    {u.active ? (
                      <>
                        <UserX className="h-3.5 w-3.5" />
                        <span>停止する</span>
                      </>
                    ) : (
                      <>
                        <UserCheck className="h-3.5 w-3.5" />
                        <span>再開する</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
