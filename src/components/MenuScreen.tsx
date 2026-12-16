import { useState } from "react";
import { CalendarClock, ChevronRight, FileSpreadsheet, FlaskConical, LogOut, Mail, RefreshCw, Settings, UserCircle2 } from "lucide-react";
import { QDecor, Q_CARD, qPill } from "./QDecor";
import type { UserProfile, UserRole } from "../types/gurupo";
import {
  createTestCustomerStore,
  TEST_CUSTOMER_MARKER,
  TEST_CUSTOMER_NAME,
} from "../services/storesService";
import { AdminPanel } from "./AdminPanel";
import { ModalPortal } from "./ModalPortal";
import { ShortcutSetupGuide } from "./ShortcutSetupGuide";
import { DeviceSetupGuide } from "./DeviceSetupGuide";
import { loadMailSignature, saveMailSignature } from "../services/mailSignatureStore";
import { Toast, useToast } from "./Toast";
import { DataExportSheet } from "./DataExportSheet";
import { PriceDatesSheet } from "./PriceDatesSheet";
import type { PriceDateRow } from "../lib/priceStaleness";

const ROLE_LABEL: Record<UserRole, string> = {
  member: "メンバー",
  manager: "マネージャー",
  admin: "管理者",
};

const ROLE_NOTE: Record<UserRole, string> = {
  member: "顧客・予定・取材記録はチーム全体を閲覧できます。編集は自分が登録者・担当の店舗のみです。",
  manager: "チーム全体の顧客・予定の編集ができます。",
  admin: "チーム全体の編集に加えて、招待リンクの発行・メンバー管理ができます。",
};

/** 営業文で名乗る名前と、営業メールの署名に入れる URL・連絡先。この端末にだけ保存する */
function MailSignatureSection({ repName, onSaved }: { repName: string; onSaved: (msg: string) => void }) {
  const [initial] = useState(loadMailSignature);
  const [url, setUrl] = useState(initial.url);
  const [contact, setContact] = useState(initial.contact);
  const [name, setName] = useState(initial.name ?? "");
  const [saved, setSaved] = useState(initial);
  const dirty =
    url.trim() !== saved.url || contact.trim() !== saved.contact || name.trim() !== (saved.name ?? "");
  const shownName = name.trim() || repName || "営業担当";
  const input =
    "min-h-[44px] w-full rounded-control border border-line bg-surface px-3 text-base text-ink placeholder:text-sub sm:text-sm";

  const handleSave = () => {
    const next = { url: url.trim(), contact: contact.trim(), name: name.trim() };
    saveMailSignature(next);
    setUrl(next.url);
    setContact(next.contact);
    setName(next.name);
    setSaved(next);
    onSaved("営業文の設定を保存しました");
  };

  return (
    <section className={`${Q_CARD} p-4`}>
      <QDecor tone="main" icon={Mail} />
      <h2 className={`mb-2 ${qPill("main")}`}>
        <Mail className="h-3.5 w-3.5" />
        <span>営業文の名乗りと署名</span>
      </h2>
      <p className="mb-3 text-xs font-medium leading-relaxed text-sub">
        店舗タブの営業情報で作る DM・メール・テレアポに入ります。この端末にだけ保存します（ほかの端末やメンバーには出ません）。空欄の項目は署名に出しません。
      </p>
      <div className="space-y-3">
        <label className="block space-y-1">
          <span className="text-xs font-medium text-ink">名乗る名前</span>
          <input
            type="text"
            autoComplete="family-name"
            value={name}
            placeholder={`例：木村（空欄なら「${repName}」）`}
            onChange={(e) => setName(e.target.value)}
            className={input}
          />
          <span className="block text-[11px] font-medium text-sub">「ぐるポ」編集部の{shownName}です、のように入ります</span>
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-medium text-ink">URL</span>
          <input
            type="url"
            inputMode="url"
            autoComplete="url"
            value={url}
            placeholder="例：https://…"
            onChange={(e) => setUrl(e.target.value)}
            className={input}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-medium text-ink">連絡先</span>
          <input
            type="text"
            value={contact}
            placeholder="例：電話番号やメールアドレス"
            onChange={(e) => setContact(e.target.value)}
            className={input}
          />
        </label>
        <div className="rounded-control bg-surface-2 p-3">
          <p className="mb-1 text-[11px] font-medium text-sub">署名の見え方</p>
          <p className="whitespace-pre-wrap text-xs leading-relaxed text-ink">
            {[
              "――――――――――――――",
              "グルメSNS「ぐるポ」編集部",
              `担当：${shownName}`,
              ...(url.trim() ? [`URL：${url.trim()}`] : []),
              ...(contact.trim() ? [`連絡先：${contact.trim()}`] : []),
              "――――――――――――――",
            ].join("\n")}
          </p>
        </div>
        <button
          type="button"
          disabled={!dirty}
          onClick={handleSave}
          className="flex min-h-[44px] w-full items-center justify-center rounded-control bg-main px-3 text-xs font-semibold text-on-main disabled:opacity-40 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
        >
          {dirty ? "保存する" : "保存済み"}
        </button>
      </div>
    </section>
  );
}

/** メニュータブ：全ロール共通のプロフィール・設定・ログアウト＋管理者向け管理画面 */
export function MenuScreen({
  profile,
  onLogout,
  onProfileChange,
  onOpenPriceRow,
}: {
  profile: UserProfile;
  onLogout: () => void;
  /** 「金額の確認日」の行を押したとき（試算または研修の章を開く） */
  onOpenPriceRow?: (row: PriceDateRow) => void;
  /** 自分の名前を変えたときに呼ぶ */
  onProfileChange?: (next: UserProfile) => void;
}) {
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [creatingTest, setCreatingTest] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  // 書き出しはリーダー・管理者だけ
  const canExport = profile.role === "manager" || profile.role === "admin";
  const [priceDatesOpen, setPriceDatesOpen] = useState(false);
  const [toast, notify] = useToast(2200);

  const handleCreateTestCustomer = async () => {
    if (creatingTest) return;
    setCreatingTest(true);
    try {
      const result = await createTestCustomerStore(profile);
      if (result.created) {
        notify(`「${TEST_CUSTOMER_NAME}」を作りました`);
      } else {
        notify("もうあります");
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : "作成に失敗しました");
    } finally {
      setCreatingTest(false);
    }
  };

  return (
    <div className="space-y-4">
      <Toast message={toast} />
      {exportOpen && canExport && (
        <DataExportSheet
          profile={profile}
          onClose={() => setExportOpen(false)}
          onDone={(msg) => {
            setExportOpen(false);
            notify(msg);
          }}
        />
      )}
      {priceDatesOpen && (
        <PriceDatesSheet
          onClose={() => setPriceDatesOpen(false)}
          onOpen={(row) => {
            setPriceDatesOpen(false);
            onOpenPriceRow?.(row);
          }}
        />
      )}
      <section className={`${Q_CARD} p-4`}>
        <QDecor tone="accent" icon={UserCircle2} />
        <div className="flex items-center gap-3">
          <UserCircle2 className="h-10 w-10 shrink-0 text-main-text" />
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-ink">{profile.name}</p>
            <p className="truncate text-xs font-medium text-sub">{profile.email}</p>
          </div>
          <span className="ml-auto shrink-0 rounded bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-ink">
            {ROLE_LABEL[profile.role]}
          </span>
        </div>
        <p className="mt-3 text-xs font-medium leading-relaxed text-sub">{ROLE_NOTE[profile.role]}</p>
        <p className="mt-1 text-xs font-medium leading-relaxed text-sub">
          {profile.role === "admin"
            ? "名前は下の「メンバー管理」の「名前を変える」で変えられます。予定・顧客の担当名も新しい名前で出ます。"
            : "名前を変えたいときは、管理者に「メンバー管理」で変えてもらってください。予定・顧客の担当名も新しい名前で出ます。"}
        </p>
        <p className="mt-1 text-xs font-medium text-sub">
          ログイン方法：{profile.loginMethod === "google" ? "Google" : "メールアドレス"}
        </p>
      </section>

      {/* 取材の録音（ボイスメモ）用ショートカットの作り方。iPhone・iPad だけに出る */}
      <ShortcutSetupGuide variant="menu" />

      {/* 位置情報の許可の案内 */}
      <DeviceSetupGuide />

      <MailSignatureSection repName={profile.name} onSaved={notify} />

      <section className={`${Q_CARD} p-4`}>
        <QDecor tone="appo" icon={Settings} />
        <h2 className={`mb-2 ${qPill("appo")}`}>設定</h2>
        <div className="space-y-2">
          {canExport && (
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="flex min-h-[44px] w-full items-center gap-2 rounded-control border border-line bg-surface px-3 text-left text-xs font-semibold text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
            >
              <FileSpreadsheet className="h-4 w-4 text-sub" />
              <span className="flex-1">データを書き出す</span>
              <ChevronRight className="h-4 w-4 text-sub" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setPriceDatesOpen(true)}
            className="flex min-h-[44px] w-full items-center gap-2 rounded-control border border-line bg-surface px-3 text-left text-xs font-semibold text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
          >
            <CalendarClock className="h-4 w-4 text-sub" />
            <span className="flex-1">金額の確認日</span>
            <ChevronRight className="h-4 w-4 text-sub" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="flex min-h-[44px] w-full items-center gap-2 rounded-control border border-line bg-surface px-3 text-left text-xs font-semibold text-ink"
          >
            <RefreshCw className="h-4 w-4 text-sub" />
            <span>アプリを最新の状態に更新（<span className="gurupo-nowrap">再読み込み</span>）</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmLogout(true)}
            className="flex min-h-[44px] w-full items-center gap-2 rounded-control border border-error bg-error-soft px-3 text-left text-xs font-semibold text-error-text"
          >
            <LogOut className="h-4 w-4" />
            <span>ログアウト</span>
          </button>
        </div>
        <p className="mt-2 text-xs font-medium text-sub">
          共有端末を使い終わったら必ずログアウトしてください。
        </p>
      </section>

      {profile.role === "admin" && (
        <AdminPanel currentAdmin={profile} onSelfRenamed={(name) => onProfileChange?.({ ...profile, name })} />
      )}
      {/* 管理者だけ：取材タブの動作確認用のテスト店を作る（集計・ホーム・書き出しには入らない）。いちばん下に小さく置く */}
      {profile.role === "admin" && (
        <div
          className="flex items-center justify-between gap-2 px-1 pt-2"
          data-gurupo-marker={TEST_CUSTOMER_MARKER}
        >
          <p className="min-w-0 text-[11px] font-medium leading-snug text-sub">
            <FlaskConical aria-hidden="true" className="mr-1 inline h-3.5 w-3.5 align-[-2px]" />
            管理者用：動作確認のテスト店「{TEST_CUSTOMER_NAME}」（集計・ホーム・書き出しには入りません）
          </p>
          <button
            type="button"
            disabled={creatingTest}
            onClick={() => void handleCreateTestCustomer()}
            className="min-h-[44px] shrink-0 rounded-control px-2 text-[11px] font-semibold text-main-text underline underline-offset-2 transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2 disabled:opacity-60"
          >
            {creatingTest ? "作成中..." : "テスト顧客を作る"}
          </button>
        </div>
      )}

      {confirmLogout && (
        <ModalPortal>
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-5"
          onClick={() => setConfirmLogout(false)}
        >
          <div
            className="w-full max-w-sm space-y-3 rounded-card bg-surface p-5 shadow-raised"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-sm font-semibold text-ink">ログアウトしますか？</p>
            <p className="text-xs font-medium text-sub">
              取材の録音中・解析中の場合は、終わってからログアウトしてください。
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmLogout(false)}
                className="min-h-[44px] rounded-control border-2 border-line bg-surface text-xs font-semibold text-sub"
              >
                キャンセル
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmLogout(false);
                  onLogout();
                }}
                className="min-h-[44px] rounded-control bg-error text-xs font-semibold text-white"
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
