import React, { useEffect, useRef, useState } from "react";
import { Copy, Plus, Share2, UserCheck, UserX, Ban } from "lucide-react";
import {
  createInvite,
  fetchFirstAdminUid,
  listAllUsers,
  listInvites,
  revokeInvite,
  updateMemberAccess,
  updateMemberName,
} from "../services/authService";
import type { InviteRecord, UserProfile, UserRole } from "../types/gurupo";
import { Toast, useToast } from "./Toast";
import { MenuRow, MenuRowBody } from "./MenuParts";

const ROLE_LABELS: Record<UserRole, string> = {
  member: "メンバー",
  manager: "マネージャー",
  admin: "管理者",
};

/** 書き込みに失敗したときの日本語メッセージ。ルールで拒否された場合は permission-denied */
function writeErrorMessage(err: unknown): string {
  const code = typeof err === "object" && err !== null ? (err as { code?: unknown }).code : undefined;
  if (code === "permission-denied") {
    return "権限がないため操作できませんでした。この操作は最初の管理者だけが行えます。";
  }
  if (code === "unavailable" || code === "deadline-exceeded") {
    return "通信に失敗しました。電波の良い場所でもう一度お試しください。";
  }
  return "操作に失敗しました。時間をおいてもう一度お試しください。";
}

export function AdminPanel({
  currentAdmin,
  onSelfRenamed,
}: {
  currentAdmin: UserProfile;
  /** 自分の名前を変えたときに呼ぶ（画面の名前をすぐ変えるため） */
  onSelfRenamed?: (name: string) => void;
}) {
  // 名前を変えている途中のメンバー
  const [renaming, setRenaming] = useState<{ uid: string; value: string } | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [invites, setInvites] = useState<InviteRecord[]>([]);
  const [firstAdminUid, setFirstAdminUid] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  // メニューの「管理」のカードの中で、押した行の下に中身を開く
  const [open, setOpen] = useState<"pending" | "members" | "invites" | null>(null);
  const toggle = (key: "pending" | "members" | "invites") => setOpen((cur) => (cur === key ? null : key));
  const [toast, notify] = useToast(2200);
  // 共通の Toast は成功用の見た目（緑のチェック）なので、失敗は赤い帯で出す
  const [writeError, setWriteError] = useState("");
  const writeErrorRef = useRef<HTMLParagraphElement>(null);

  // 参加の承認と権限（role）の変更は最初の管理者だけ。bootstrap が読めないときは誰にも出さない
  const canFinalApprove = firstAdminUid !== null && firstAdminUid === currentAdmin.uid;
  const pendingUsers = users.filter((u) => !u.approved);

  // 停止・再開できる相手：自分以外で、最初の管理者ではない人。
  // bootstrap が読めないときは最初の管理者を見分けられないので、誰にも出さない。
  const canToggleActiveOf = (target: UserProfile) =>
    firstAdminUid !== null && target.uid !== currentAdmin.uid && target.uid !== firstAdminUid;

  // 名前を変えられる相手：最初の管理者は全員。ほかの管理者は最初の管理者以外（firestore.rules のとおり）
  const canRenameOf = (target: UserProfile) =>
    firstAdminUid !== null && (canFinalApprove || target.uid !== firstAdminUid);

  /** 書き込みを実行し、失敗したら日本語のメッセージを赤い帯で出す（画面を落とさない） */
  const runWrite = async (action: () => Promise<void>) => {
    setWriteError("");
    try {
      await action();
    } catch (err) {
      setWriteError(writeErrorMessage(err));
    }
  };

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

  // 長い一覧の下のほうで操作したときも、エラーに気づけるようにする
  useEffect(() => {
    if (writeError) writeErrorRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [writeError]);

  const inviteLinkUrl = (code: string) => `${window.location.origin}/?invite=${code}`;

  const handleCopyInviteUrl = async (code: string) => {
    const url = inviteLinkUrl(code);
    try {
      await navigator.clipboard.writeText(url);
      notify("招待リンクをコピーしました。このリンクを送ってください。");
      return true;
    } catch {
      notify("コピーできませんでした。共有ボタンから送るか、もう一度お試しください。");
      return false;
    }
  };

  const handleShareInviteUrl = async (code: string) => {
    const url = inviteLinkUrl(code);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "ぐるポ営業ポータルへの招待", url, text: "ぐるポ営業ポータルへの招待リンクです。" });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }
    await handleCopyInviteUrl(code);
  };

  const handleCreateInvite = () =>
    runWrite(async () => {
      const created = await createInvite(currentAdmin, 14, 20);
      setInvites((prev) => [created, ...prev]);
      const copied = await handleCopyInviteUrl(created.code);
      if (!copied) {
        notify("招待リンクを作りました。コピーまたは共有から送ってください。");
      }
    });

  const handleApprove = (uid: string) =>
    runWrite(async () => {
      if (!canFinalApprove) return;
      await updateMemberAccess(uid, { approved: true });
      setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, approved: true } : u)));
      notify("参加を承認しました");
    });

  const handleToggleActive = (target: UserProfile) =>
    runWrite(async () => {
      if (!canToggleActiveOf(target)) return;
      const next = !target.active;
      await updateMemberAccess(target.uid, { active: next });
      setUsers((prev) => prev.map((u) => (u.uid === target.uid ? { ...u, active: next } : u)));
      notify(`${target.name} を${next ? "有効化" : "利用停止"}しました`);
    });

  const handleRename = (target: UserProfile, value: string) =>
    runWrite(async () => {
      if (!canRenameOf(target)) return;
      const next = value.replace(/\s+/g, " ").trim();
      if (!next || next === target.name) {
        setRenaming(null);
        return;
      }
      await updateMemberName(target.uid, next);
      setUsers((prev) => prev.map((u) => (u.uid === target.uid ? { ...u, name: next } : u)));
      setRenaming(null);
      if (target.uid === currentAdmin.uid) onSelfRenamed?.(next);
      notify(`名前を「${next}」に変えました`);
    });

  const handleRoleChange = (uid: string, role: UserRole) =>
    runWrite(async () => {
      // 権限の変更は最初の管理者だけ。自分自身の権限は変えない
      if (!canFinalApprove || uid === currentAdmin.uid) return;
      await updateMemberAccess(uid, { role });
      setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, role } : u)));
      notify("権限を変更しました");
    });

  const handleRevokeInvite = (code: string) =>
    runWrite(async () => {
      await revokeInvite(code);
      setInvites((prev) => prev.map((i) => (i.code === code ? { ...i, revoked: true } : i)));
      notify("この招待リンクを無効にしました");
    });

  const loadingNote = <p className="py-3 text-center text-sm text-sub">読み込み中...</p>;
  const ITEM = "rounded-[14px] bg-canvas p-3";

  return (
    <>
      <Toast message={toast} />
      {writeError && (
        <p
          ref={writeErrorRef}
          role="alert"
          className="mb-2 rounded-control bg-error-soft px-3 py-2 text-xs font-semibold text-error-text"
        >
          <span aria-hidden="true" className="mr-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-error text-[11px] font-semibold text-white">×</span>
          {writeError}
        </p>
      )}

      {/* 参加承認（最終承認は最初の管理者だけ） */}
      <MenuRow
        label="参加承認"
        value={!loading && pendingUsers.length > 0 ? `承認待ち ${pendingUsers.length}人` : undefined}
        open={open === "pending"}
        onClick={() => toggle("pending")}
      />
      {open === "pending" && (loading ? loadingNote : (
      <MenuRowBody>
        {!canFinalApprove && (
          <p className="mb-2 text-xs font-medium text-sub">最終承認は最初の管理者が行います。</p>
        )}
        <div className="space-y-2">
          {pendingUsers.length === 0 ? (
            <p className="text-xs font-medium text-sub">承認待ちのメンバーはいません。</p>
          ) : (
            pendingUsers.map((u) => (
              <div
                key={u.uid}
                className={`flex items-center justify-between gap-2 ${ITEM}`}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{u.name}</p>
                  <p className="truncate text-xs font-medium text-sub">{u.email}</p>
                  <p className="truncate text-xs font-medium text-sub">
                    {u.inviteCode ? "招待リンクから" : "招待リンクなし"}
                  </p>
                  {u.createdAt && (
                    <p className="text-xs font-medium text-sub">登録 {u.createdAt.slice(0, 10)}</p>
                  )}
                </div>
                {canFinalApprove && (
                  <button
                    type="button"
                    onClick={() => handleApprove(u.uid)}
                    className="gurupo-nowrap min-h-[44px] shrink-0 rounded-full bg-main px-4 text-xs font-semibold text-white transition-none"
                  >
                    承認する
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </MenuRowBody>
      ))}

      {/* メンバー一覧・承認・利用停止 */}
      <MenuRow
        label="メンバー管理"
        value={!loading && users.length > 0 ? `${users.length}人` : undefined}
        open={open === "members"}
        onClick={() => toggle("members")}
      />
      {open === "members" && (loading ? loadingNote : (
      <MenuRowBody>
        {!canFinalApprove && (
          <p className="mb-2 text-xs font-medium text-sub">権限の変更は最初の管理者が行います。</p>
        )}
        <div className="grid grid-cols-1 gap-2 trw:grid-cols-2">
          {users.map((u) => (
            <div key={u.uid} className={ITEM}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  {renaming?.uid === u.uid ? (
                    <form
                      className="flex items-center gap-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void handleRename(u, renaming.value);
                      }}
                    >
                      <input
                        autoFocus
                        aria-label={`${u.name}の新しい名前`}
                        value={renaming.value}
                        maxLength={40}
                        onChange={(e) => setRenaming({ uid: u.uid, value: e.target.value })}
                        className="min-h-[44px] min-w-0 flex-1 rounded-control border border-line bg-surface px-3 text-base text-ink sm:text-sm"
                      />
                      <button
                        type="submit"
                        className="min-h-[44px] shrink-0 rounded-control bg-main px-3 text-xs font-semibold text-on-main motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
                      >
                        保存
                      </button>
                      <button
                        type="button"
                        onClick={() => setRenaming(null)}
                        className="min-h-[44px] shrink-0 rounded-control border border-line bg-surface px-3 text-xs font-medium text-ink transition-none [-webkit-tap-highlight-color:transparent]"
                      >
                        やめる
                      </button>
                    </form>
                  ) : (
                    <p className="break-words text-sm font-semibold">{u.name}</p>
                  )}
                  <p className="break-all text-xs font-medium text-sub">{u.email}</p>
                </div>
                <span
                  className={`shrink-0 rounded-badge px-2 py-0.5 text-xs font-semibold ${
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
                    className="min-h-[44px] rounded-badge bg-main px-3 text-xs font-semibold text-white"
                  >
                    参加を承認
                  </button>
                )}

                {canFinalApprove ? (
                  <select
                    value={u.role}
                    disabled={u.uid === currentAdmin.uid}
                    onChange={(e) => handleRoleChange(u.uid, e.target.value as UserRole)}
                    className="min-h-[44px] rounded-badge border border-line bg-surface px-2 text-xs font-semibold"
                  >
                    <option value="member">{ROLE_LABELS.member}</option>
                    <option value="manager">{ROLE_LABELS.manager}</option>
                    <option value="admin">{ROLE_LABELS.admin}</option>
                  </select>
                ) : (
                  <span className="flex min-h-[44px] items-center rounded-badge border border-line bg-surface-2 px-2.5 text-xs font-semibold text-sub">
                    {ROLE_LABELS[u.role]}
                  </span>
                )}

                {canRenameOf(u) && renaming?.uid !== u.uid && (
                  <button
                    type="button"
                    onClick={() => setRenaming({ uid: u.uid, value: u.name })}
                    className="min-h-[44px] rounded-badge border border-line bg-surface px-2.5 text-xs font-semibold text-ink transition-none [-webkit-tap-highlight-color:transparent]"
                  >
                    名前を変える
                  </button>
                )}

                {canToggleActiveOf(u) && (
                  <button
                    type="button"
                    onClick={() => handleToggleActive(u)}
                    className={`flex min-h-[44px] items-center gap-1 rounded-badge border px-2.5 text-xs font-semibold ${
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
      </MenuRowBody>
      ))}

      {/* 招待リンク（内部では従来のコードを URL に載せる。画面にはコードを出さない） */}
      <MenuRow label="招待リンク" open={open === "invites"} onClick={() => toggle("invites")} />
      {open === "invites" && (loading ? loadingNote : (
      <MenuRowBody>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="min-w-0 flex-1 basis-56 text-xs font-medium text-sub">作ったリンクを送ると、相手は登録できます。登録後は承認待ちになります。</p>
          <button
            type="button"
            onClick={handleCreateInvite}
            className="gurupo-nowrap flex min-h-[44px] shrink-0 items-center gap-1 rounded-full bg-main px-4 text-xs font-semibold text-white transition-none"
          >
            <Plus className="h-4 w-4" />
            <span>リンクを作る</span>
          </button>
        </div>

        <div className="mt-3 space-y-2">
          {invites.length === 0 ? (
            <p className="text-xs font-medium text-sub">発行済みの招待リンクはありません。</p>
          ) : (
            invites.map((inv) => (
              <div
                key={inv.code}
                className={`flex flex-wrap items-center justify-between gap-2 ${ITEM}`}
              >
                <div className="min-w-0 flex-1 basis-44">
                  <p className="text-sm font-semibold">
                    {inv.createdAt ? `${inv.createdAt.slice(0, 10)} の招待リンク` : "招待リンク"}
                  </p>
                  <p className="text-xs font-medium text-sub">
                    使用 {inv.usedCount}/{inv.maxUses ?? "∞"} ・ {inv.revoked ? "無効" : "有効"}
                  </p>
                </div>
                {!inv.revoked && (
                  <div className="flex shrink-0 gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleCopyInviteUrl(inv.code)}
                      className="flex min-h-[44px] items-center gap-1 rounded-full border border-line bg-surface px-2.5 text-xs font-semibold"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>コピー</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleShareInviteUrl(inv.code)}
                      className="flex min-h-[44px] items-center gap-1 rounded-full border border-line bg-surface px-2.5 text-xs font-semibold"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      <span>共有</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRevokeInvite(inv.code)}
                      aria-label="無効化"
                      className="flex min-h-[44px] items-center rounded-full bg-error-soft px-3 text-xs font-semibold text-error-text"
                    >
                      <Ban className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </MenuRowBody>
      ))}
    </>
  );
}
