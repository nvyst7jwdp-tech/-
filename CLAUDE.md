# ぐるポ営業ポータル（Claude 向け）

営業担当が店舗まわりの顧客管理、予定、取材録音、解析、研修を行う Web アプリ。本番は https://gurupo-eigyouportal.vercel.app 。リポジトリは `nvyst7jwdp-tech/-`。

実装して PR を作るときは、このファイルと Issue の指示に従うこと。秘密の値（APIキー、トークン、Webhook の合言葉）はコード・ログ・PR に書かない。

## 技術構成

- フロント: React、Vite、Tailwind CSS。タブ型のシングルページ。
- 認証とデータ: Firebase Authentication（Google またはメール）、Cloud Firestore。音声など一部は Firebase Storage / 端末の IndexedDB。
- ホスト: Vercel（チーム `gurupo`、プロジェクト `gurupo-eigyouportal`）。
- AI: Gemini は無料枠のまま。音声分割は最大3パート。
- サーバレス関数（`api/`）: `analyze-recording.js`（取材解析）、`bot-interview-notify.js`（ボット取材の開始・終了中継。Firebase ID トークンで検証）、`search-store-candidates.js`、`store-rich-details.js`。共通処理は `api/_lib/`。
- フロントの Firebase / Maps 用環境変数は `VITE_` で始まる。サーバは `FIREBASE_PROJECT_ID` が無ければ `VITE_FIREBASE_PROJECT_ID` にフォールバック。ボット中継用の URL とシークレットはサーバ側。値は書かない・増やさない・ログに出さない。

## データ構造（要点）

ロール判定（`firestore.rules`）:

- `isActiveApproved()`: `users/{uid}` があり、`approved == true` かつ `active == true`。
- `isLeader()`: 上記かつ `role` が `manager` または `admin`。
- `isAdmin()`: 上記かつ `role` が `admin`。
- 原則: 承認済みメンバーは業務データの閲覧可。作成・更新・削除は本人（またはリーダー／管理者）。フロントの権限表示もこれに合わせる。

主なコレクション: `users`、`invites`、`meta/bootstrap`、`stores`（顧客メモ `memos` を含む）、`schedules`、`visits`、`announcements`（既読は下位 `reads`）、`recordings`。

ボット録音の設定は、現状は端末の localStorage（`gurupo_bot_meet_enabled_v1:{uid}` と `gurupo_bot_meet_link_v1:{uid}`）。アカウント（`users/{uid}`）へ移す案があるが、`role` / `active` / `approved` は本人が変更してはいけない。

## 必須コードルール

次の4点は原文どおり守ること。

firestore.rules（全承認済みメンバー isActiveApproved() 閲覧可）とフロントエンドの権限管理の整合性を保つこと。／iPad/iPhone Safariで position: fixed のボトムシートが浮くため、src/index.css のアニメーション等に transform を付けないこと。／音声分割はAPI回数上限を防ぐため最大3パートまでに抑えること。／変更時は変更ファイル一式をZIP（またはGitHubコミット）で提供し、tsc -b 相当の型・未使用変数エラーがないか必ず確認すること。

追加の約束:

- `firestore.rules` は変更しない。ルール変更が必要なら、実装には入れず PR 本文で提案だけする。
- 提出前に `npm run build` と `tsc -b` を通し、型エラー・未使用変数を残さない。
- PR 本文は日本語。変更概要、確認したコマンド、`firestore.rules` を変えていないことを書く。
- 色は `#B0431D` と `#5B3A29` を使う（独自の色に置き換えない）。
- 本番反映は `main` へのマージで、既存の Vercel 自動デプロイが行う。ワークフローから本番へ直接デプロイしない。
- Gemini は無料枠のまま。有料化やキーの追加はしない。
- 既存の環境変数名・秘密の置き場所を変えたり、値を埋め込み直したりしない。
