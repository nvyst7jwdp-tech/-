export type UserRole = "member" | "manager" | "admin";

export type AppTab = "today" | "customers" | "stores" | "visit" | "recording" | "training" | "roleplay" | "menu";

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  approved: boolean;
  active: boolean;
  loginMethod: "google" | "email";
  /** 新規登録のときに使った招待リンクの内部識別子（承認待ちの一覧で、リンク経由かを見分けるために保存する） */
  inviteCode?: string;
  createdAt?: string;
}

export interface InviteRecord {
  code: string;
  createdByUid: string;
  createdByName: string;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  revoked: boolean;
  createdAt: string;
}
