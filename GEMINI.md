# ぐるポ営業ポータル（Gemini 向け）

営業担当が店舗まわりの顧客管理、予定、取材録音、解析、研修を行う Web アプリ。本番は https://gurupo-eigyouportal.vercel.app 。リポジトリは `nvyst7jwdp-tech/-`。

このファイルは PR レビューと `@gemini-cli` への依頼で使う。レビューコメントは日本語。秘密の値（APIキー、トークン、Webhook の合言葉）は引用・再掲しない。モデルは Flash のみ（無料枠）。有料モデルへ切り替えない。

## 技術構成

- フロント: React、Vite、Tailwind CSS。タブ型のシングルページ。
- 認証とデータ: Firebase Authentication（Google またはメール）、Cloud Firestore。以前ぐるポの中で録った取材音声の一部が、録った端末の IndexedDB に残る（再生だけ）。
- ホスト: Vercel（チーム `gurupo`、プロジェクト `gurupo-eigyouportal`）。
- AI: Gemini は無料枠（店舗検索・営業情報で使う）。取材の録音は iPhone のボイスメモ、解析はその文字起こしを claude.ai に貼る手作業。
- サーバレス関数（`api/`）: `bot-interview-notify.js`（以前の Meet ボット取材の中継。画面からは呼ばない）、`search-store-candidates.js`、`store-rich-details.js`。共通処理は `api/_lib/`。
- 環境変数の値はレビューに書かない。名前の確認だけに留める。

## データ構造（要点）

- `isActiveApproved()`: `approved == true` かつ `active == true`。
- `isLeader()`: 上記かつ `role` が `manager` または `admin`。
- `isAdmin()`: 上記かつ `role` が `admin`。
- 承認済みメンバーは業務データを閲覧できる。更新・削除は本人またはリーダー／管理者。フロントの権限表示と `firestore.rules` の食い違いを指摘する。

主なコレクション: `users`、`invites`、`meta/bootstrap`、`stores`、`schedules`、`visits`、`announcements`、`recordings`。Meet のボット録音は取材タブから外した（以前の設定と記録は消さない）。

## 必須コードルール

次の4点は原文どおり確認すること。違反があれば指摘する。

firestore.rules（全承認済みメンバー isActiveApproved() 閲覧可）とフロントエンドの権限管理の整合性を保つこと。／iPad/iPhone Safariで position: fixed のボトムシートが浮くため、src/index.css のアニメーション等に transform を付けないこと。／音声をAIで解析する機能を戻す場合は、API回数上限を防ぐため音声分割を最大3パートまでに抑えること。／変更時は変更ファイル一式をZIP（またはGitHubコミット）で提供し、tsc -b 相当の型・未使用変数エラーがないか必ず確認すること。

追加の確認:

- `firestore.rules` の変更が含まれていたら、マージ前提の実装としては不可。提案に留めるよう指摘する。
- `npm run build` と `tsc -b` が通る変更か（型・未使用変数）。
- PR 本文は日本語か。
- 色は `#B0431D` と `#5B3A29` か。独自色への置き換えは指摘する。
- 本番反映は `main` へのマージで、既存の Vercel 自動デプロイが行う。ワークフローからの直接デプロイは不要。
- 秘密の値の埋め込み、キーのログ出力、無料枠を外す変更は指摘する。
