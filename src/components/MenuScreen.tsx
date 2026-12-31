import { useEffect, useState, type ReactNode } from "react";
import { JapaneseYen, LogOut, MapPin, PenLine, Users } from "lucide-react";
import type { UserProfile, UserRole } from "../types/gurupo";
import {
  createTestCustomerStore,
  TEST_CUSTOMER_MARKER,
  TEST_CUSTOMER_NAME,
} from "../services/storesService";
import { AdminPanel } from "./AdminPanel";
import { ModalPortal } from "./ModalPortal";
import { ShortcutSetupGuide } from "./ShortcutSetupGuide";
import { DeviceSetupBody } from "./DeviceSetupGuide";
import { loadMailSignature, saveMailSignature } from "../services/mailSignatureStore";
import { Toast, useToast } from "./Toast";
import { DataExportSheet } from "./DataExportSheet";
import { PriceDatesSheet, loadPriceDateRows } from "./PriceDatesSheet";
import { isPriceStale, type PriceDateRow } from "../lib/priceStaleness";
import { MenuCard, MenuRow, MenuRowBody } from "./MenuParts";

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

/** 入力欄：角丸14pxの薄い地の箱の中に、上に小さな項目名・下に入力 */
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block rounded-[14px] bg-hm-field px-3.5 pb-1 pt-2">
      <span className="block text-xs text-sub">{label}</span>
      {children}
    </label>
  );
}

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
    "block min-h-[32px] w-full bg-transparent text-base text-ink placeholder:text-sub focus:outline-none";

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
    <MenuCard icon={PenLine} title="営業文の名乗りと署名">
      <div className="border-t border-line pb-3 pt-3">
        <p className="hm-note mb-3 text-[13px] leading-relaxed">
          店舗タブの営業情報で作る DM・メール・テレアポに入ります。この端末にだけ保存します（ほかの端末やメンバーには出ません）。空欄の項目は署名に出しません。
        </p>
        <div className="grid grid-cols-1 gap-2 trl:grid-cols-2 lg:grid-cols-3">
          <Field label="名乗る名前">
            <input
              type="text"
              autoComplete="family-name"
              value={name}
              placeholder={`例：木村（空欄なら「${repName}」）`}
              onChange={(e) => setName(e.target.value)}
              className={input}
            />
          </Field>
          <Field label="URL">
            <input
              type="url"
              inputMode="url"
              autoComplete="url"
              value={url}
              placeholder="例：https://…"
              onChange={(e) => setUrl(e.target.value)}
              className={input}
            />
          </Field>
          <Field label="連絡先">
            <input
              type="text"
              value={contact}
              placeholder="例：電話番号やメールアドレス"
              onChange={(e) => setContact(e.target.value)}
              className={input}
            />
          </Field>
        </div>
        <p className="hm-note mt-1.5 text-xs">「ぐるポ」編集部の{shownName}です、のように入ります</p>
        <div className="mt-3 rounded-[14px] border border-line px-4 py-3">
          <p className="hm-note mb-1 text-xs">署名の見え方</p>
          <p className="whitespace-pre-wrap break-words text-[13px] leading-relaxed text-ink">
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
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            disabled={!dirty}
            onClick={handleSave}
            className="flex min-h-[44px] min-w-[120px] items-center justify-center rounded-full bg-main px-6 text-sm text-on-main disabled:opacity-40 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
          >
            {dirty ? "保存する" : "保存済み"}
          </button>
        </div>
      </div>
    </MenuCard>
  );
}

/** 「要確認」の件数（確認日が古いもの・確認日のないもの）。読めないとき・0件は 0 */
function useStaleCount(): number {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let active = true;
    // 開いてすぐの動きを重くしないよう、少し待ってから数える（読むだけ）
    const t = window.setTimeout(() => {
      loadPriceDateRows()
        .then((rows) => {
          const today = new Date();
          if (active) setCount(rows.filter((r) => isPriceStale(r.date, today)).length);
        })
        .catch(() => undefined);
    }, 600);
    return () => {
      active = false;
      window.clearTimeout(t);
    };
  }, []);
  return count;
}

const LOGOUT_BTN =
  "min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 text-sm text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-canvas";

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
  const staleCount = useStaleCount();
  // 使い方の行：押すとその下に説明を開く（位置情報ははじめはたたんでおく）
  const [locationOpen, setLocationOpen] = useState(false);
  const isAdmin = profile.role === "admin";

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
    <div className="hm-theme space-y-3">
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

      {/* 名前のカード */}
      <section className="rounded-card bg-surface p-5 shadow-hm">
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-main text-xl text-on-main"
          >
            {Array.from(profile.name.trim())[0] ?? "・"}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="hm-h min-w-0 break-words text-xl leading-snug text-ink">{profile.name}</p>
              <span className="shrink-0 rounded-badge bg-canvas px-2 py-0.5 text-xs text-ink">
                {ROLE_LABEL[profile.role]}
              </span>
            </div>
            <p className="hm-note mt-1 text-[13px] leading-relaxed [overflow-wrap:anywhere]">
              <span className="block trl:inline md:inline">{profile.email}</span>
              <span className="hidden trl:inline md:inline">{" ・ "}</span>
              <span className="gurupo-nowrap">
                ログイン方法：{profile.loginMethod === "google" ? "Google" : "メールアドレス"}
              </span>
            </p>
          </div>
          <button type="button" onClick={() => setConfirmLogout(true)} className={`hidden trl:flex md:flex ${LOGOUT_BTN}`}>
            <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>ログアウト</span>
          </button>
        </div>
        <div className="mt-4 space-y-1 border-t border-line pt-3">
          <p className="hm-note text-xs leading-relaxed">{ROLE_NOTE[profile.role]}</p>
          <p className="hm-note text-xs leading-relaxed">
            {isAdmin
              ? "名前は下の「メンバー管理」の「名前を変える」で変えられます。予定・顧客の担当名も新しい名前で出ます。"
              : "名前を変えたいときは、管理者に「メンバー管理」で変えてもらってください。予定・顧客の担当名も新しい名前で出ます。"}
          </p>
          <p className="hm-note hidden text-xs leading-relaxed trl:block md:block">
            共有端末を使い終わったら必ずログアウトしてください。
          </p>
        </div>
      </section>

      <MailSignatureSection repName={profile.name} onSaved={notify} />

      <MenuCard icon={JapaneseYen} title="データ">
        <MenuRow
          label="金額の確認日"
          value={staleCount > 0 ? `要確認 ${staleCount}件` : undefined}
          onClick={() => setPriceDatesOpen(true)}
        />
        {canExport && <MenuRow label="データを書き出す" onClick={() => setExportOpen(true)} />}
        <MenuRow label="アプリを最新の状態に更新" value="再読み込み" onClick={() => window.location.reload()} />
      </MenuCard>

      {isAdmin && (
        <MenuCard icon={Users} title="管理" right="管理者だけ">
          <AdminPanel currentAdmin={profile} onSelfRenamed={(name) => onProfileChange?.({ ...profile, name })} />
          {/* 取材タブの動作確認用のテスト店を作る（集計・ホーム・書き出しには入らない） */}
          <div data-gurupo-marker={TEST_CUSTOMER_MARKER}>
            <MenuRow
              label="テスト顧客を作る"
              note={`管理者用：動作確認のテスト店「${TEST_CUSTOMER_NAME}」（集計・ホーム・書き出しには入りません）`}
              value={creatingTest ? "作成中..." : undefined}
              disabled={creatingTest}
              onClick={() => void handleCreateTestCustomer()}
            />
          </div>
        </MenuCard>
      )}

      <MenuCard icon={MapPin} title="使い方">
        {/* 取材の録音（ボイスメモ）用ショートカットの作り方。iPhone・iPad だけに出る */}
        <ShortcutSetupGuide variant="menu" />
        <MenuRow
          label="位置情報を毎回聞かれないように"
          value={locationOpen ? "閉じる" : "開く"}
          open={locationOpen}
          onClick={() => setLocationOpen((v) => !v)}
        />
        {locationOpen && (
          <MenuRowBody>
            <DeviceSetupBody />
          </MenuRowBody>
        )}
      </MenuCard>

      {/* スマホ縦だけ：ログアウトはいちばん下のまん中 */}
      <div className="flex flex-col items-center gap-2 pb-2 pt-1 trl:hidden md:hidden">
        <button type="button" onClick={() => setConfirmLogout(true)} className={`flex ${LOGOUT_BTN}`}>
          <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>ログアウト</span>
        </button>
        <p className="hm-note text-center text-xs leading-relaxed">共有端末を使い終わったら必ずログアウトしてください。</p>
      </div>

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
