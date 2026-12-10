# ぐるポ営業ポータル（Claude 向け）

営業担当が店舗まわりの顧客管理、予定、取材録音、解析、研修を行う Web アプリ。本番は https://gurupo-eigyouportal.vercel.app 。リポジトリは `nvyst7jwdp-tech/-`。

実装して PR を作るときは、このファイルと Issue の指示に従うこと。秘密の値（APIキー、トークン、Webhook の合言葉）はコード・ログ・PR に書かない。

## 技術構成

- フロント: React、Vite、Tailwind CSS。タブ型のシングルページ。
- 認証とデータ: Firebase Authentication（Google またはメール）、Cloud Firestore。以前ぐるポの中で録った取材音声の一部が、録った端末の IndexedDB に残る（再生だけ）。
- ホスト: Vercel（チーム `gurupo`、プロジェクト `gurupo-eigyouportal`）。
- AI: Gemini は無料枠のまま（店舗検索・営業情報で使う）。取材の録音は iPhone のボイスメモ、解析はその文字起こしを claude.ai に貼る手作業（取材タブの「Claudeで解析して取り込む」）。
- サーバレス関数（`api/`）: `search-store-candidates.js`、`store-rich-details.js`。共通処理は `api/_lib/`。
- フロントの Firebase / Maps 用環境変数は `VITE_` で始まる。以前のボット中継の関数（`FIREBASE_PROJECT_ID` とボット中継用の URL・シークレットを使っていた）は消したので、それらの環境変数は今は使っていない。値は書かない・増やさない・ログに出さない。

## データ構造（要点）

ロール判定（`firestore.rules`）:

- `isActiveApproved()`: `users/{uid}` があり、`approved == true` かつ `active == true`。
- `isLeader()`: 上記かつ `role` が `manager` または `admin`。
- `isAdmin()`: 上記かつ `role` が `admin`。
- 原則: 承認済みメンバーは業務データの閲覧可。作成・更新・削除は本人（またはリーダー／管理者）。フロントの権限表示もこれに合わせる。

主なコレクション: `users`、`invites`、`meta/bootstrap`、`stores`（顧客メモ `memos` を含む）、`schedules`、`visits`、`announcements`（既読は下位 `reads`）、`recordings`。

Google Meet のボット録音は取材タブから外した。以前の設定（端末の localStorage `gurupo_bot_meet_enabled_v1:{uid}` と `gurupo_bot_meet_link_v1:{uid}`、アカウントに保存したもの）は消さずに残す。以前の Meet 録音の記録（`source: "bot"`）は表示と Claude での取り込みだけできる。`role` / `active` / `approved` は本人が変更してはいけない。

## 必須コードルール

次の4点は原文どおり守ること。

firestore.rules（全承認済みメンバー isActiveApproved() 閲覧可）とフロントエンドの権限管理の整合性を保つこと。／iPad/iPhone Safariで position: fixed のボトムシートが浮くため、src/index.css のアニメーション等に transform を付けないこと。／音声をAIで解析する機能を戻す場合は、API回数上限を防ぐため音声分割を最大3パートまでに抑えること。／変更時は変更ファイル一式をZIP（またはGitHubコミット）で提供し、tsc -b 相当の型・未使用変数エラーがないか必ず確認すること。

追加の約束:

- `firestore.rules` は変更しない。ルール変更が必要なら、実装には入れず PR 本文で提案だけする。
- 提出前に `npm run build` と `tsc -b` を通し、型エラー・未使用変数を残さない。
- PR 本文は日本語。変更概要、確認したコマンド、`firestore.rules` を変えていないことを書く。
- 主な色（強調・選択中）は `#B0431D` と `#5B3A29`。ブラウンとベージュにこだわる必要はなく、見分けやすさのための色（ジャンルの目印など）は足してよい。アプリ全体の地の色や主な色を変えるときは、先に利用者に確認する。
- 本番反映は `main` へのマージで、既存の Vercel 自動デプロイが行う。ワークフローから本番へ直接デプロイしない。
- Gemini は無料枠のまま。有料化やキーの追加はしない。
- 既存の環境変数名・秘密の置き場所を変えたり、値を埋め込み直したりしない。

## デザインの決まり

見た目を作る・直すときは次に従う（利用者の指摘から決めたもの）。

- 押したときに点滅させない。押した反応は背景色がすぐ変わるだけにし、全体を半透明にしたり、色をゆっくり変えたりしない（スクロールで指が触れるたびにチラついて見えるため）。一覧の行には `transition-none` と `[-webkit-tap-highlight-color:transparent]` を付ける。
  - 例外：主なボタン（保存・登録・削除する など塗りつぶしのボタン）だけは、押したときに少し縮めてよい。Tailwind の `motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]` を付ける（`src/index.css` には書かない）。一覧の行や小さな切り替えボタンには付けない。
- 安っぽく見せない。
  - 1項目ずつ枠で囲まず、白いパネル（角丸・細い線・ごく薄い影）にまとめ、中は細い区切り線で並べる。
  - 色付きの枠線や左端の太い線を並べない。色はアイコンなど小さな目印にだけ控えめに使う。
  - 太字を使いすぎない。本文・項目名は標準か少し太い程度、太字は見出しと選択中だけ。
  - ボタンは白地に細い線、選んでいるときだけ色を付ける。
- iPad・PC で左右に大きな余白を残さない。一覧は2〜3列や段組みで並べる。スマホは1列。
- 押す場所は44px以上。主なボタンは画面の下半分に置く。
- 研修タブの「現場」は開く速さを優先し、演出は入れない。
- 動きを付けるときは、`src/index.css` に transform を足さない（上の必須コードルールのとおり）。
- 取材タブの例外（利用者が確認済み）：「次の取材予定」カードの黒地（#1C1A16）と左端のオレンジ線、取材一覧カード上端の結果ごとの色線（契約済み=緑・再対応=黄・掲載のみ=紫）、登録店舗カードの押したときの浮き上がり、取り込みボタンの光沢と Sparkles の揺れ、バッジの脈動、600ms の円形スコアゲージ（`.gurupo-rec-pulse` / `.gurupo-check-pop` / `.gurupo-ring-draw` / `.gurupo-shimmer-btn` / `.gurupo-sparkle-wiggle`）。これらも `src/index.css` では transform を使わず、動きを減らす設定では止める。
- 動きは150〜300ms・ease-out 基調。400msを超える長い演出や大きく弾む動きは入れない。共通の動き（`.gurupo-slide-next` / `.gurupo-slide-prev` / `.gurupo-drop-reveal` / `.gurupo-shake` / `.gurupo-card-stagger` / `.gurupo-toast-pop`）を使い、動きを減らす設定では必ず止める。
