# ぐるポ営業ポータル（Claude 向け）

営業担当が店舗まわりの顧客管理、予定、取材録音、解析、研修を行う Web アプリ。本番は https://gurupo-eigyouportal.vercel.app 。リポジトリは `nvyst7jwdp-tech/-`。

実装して PR を作るときは、このファイルと Issue の指示に従うこと。秘密の値（APIキー、トークン、Webhook の合言葉）はコード・ログ・PR に書かない。

## 技術構成

- フロント: React、Vite、Tailwind CSS。タブ型のシングルページ。
- 認証とデータ: Firebase Authentication（Google またはメール）、Cloud Firestore。以前ぐるポの中で録った取材音声の一部が、録った端末の IndexedDB に残る（再生だけ）。
- ホスト: Vercel（チーム `gurupo`、プロジェクト `gurupo-eigyouportal`）。
- AI: Gemini は無料枠のまま（店舗検索・営業情報で使う）。取材の録音は iPhone のボイスメモ、解析はその文字起こしを claude.ai に貼る手作業（取材タブの「Claudeで解析して取り込む」）。
- サーバレス関数（`api/`）: `search-store-candidates.js`、`store-rich-details.js`（お店の写真・口コミ・リンク）、`classify-store-genres.js`（ジャンル未設定の店の区分け）、`store-site-links.js`（公式サイトから Instagram・TikTok・メール・写真・本文を拾う）、`find-instagram.js`（検索結果に出た Instagram と TikTok のアカウントを探す。TikTok は実在を確かめたものだけ）。共通処理は `api/_lib/`。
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
- 色は③「ベージュ×くすんだ色」（利用者が選んだもの。Apple の標準アプリのような落ち着いた作り）。地は明るいベージュ `#F6F2EC`、カードは生成り `#FFFDF9`、主な色（強調・選択中）は落ち着いたオレンジ `#B84D27`、差し色はくすんだ紫 `#80608F`。目印には青・緑・金の薄い面を控えめに使う。色は `src/index.css` の `@theme` で決め、画面では `bg-main` などの名前で使う（色の値を直接書かない）。アプリ全体の地の色や主な色を変えるときは、先に利用者に確認する。
- 本番反映は `main` へのマージで、既存の Vercel 自動デプロイが行う。ワークフローから本番へ直接デプロイしない。
- Gemini は無料枠のまま。有料化やキーの追加はしない。
- 既存の環境変数名・秘密の置き場所を変えたり、値を埋め込み直したりしない。

## デザインの決まり

見た目を作る・直すときは次に従う（利用者の指摘から決めたもの）。

- 押したときに点滅させない。押した反応は背景色がすぐ変わるだけにし、全体を半透明にしたり、色をゆっくり変えたりしない（スクロールで指が触れるたびにチラついて見えるため）。一覧の行には `transition-none` と `[-webkit-tap-highlight-color:transparent]` を付ける。
  - 例外：主なボタン（保存・登録・削除する など塗りつぶしのボタン）だけは、押したときに少し縮めてよい。Tailwind の `motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]` を付ける（`src/index.css` には書かない）。一覧の行や小さな切り替えボタンには付けない。
- 安っぽく見せない。
  - 1項目ずつ太い枠で囲まない。白いカード（大きめの角丸・枠線なし・ごく薄い影）か、白いパネルの中を細い区切り線で並べる。
  - 色付きの枠線や左端の太い線を並べない。色はアイコンなど小さな目印にだけ控えめに使う。
  - 太字を使いすぎない。本文・項目名は標準か少し太い程度、太字は見出しと選択中だけ。
  - ボタンは白地に細い線、選んでいるときだけ色を付ける。
- iPad・PC で左右に大きな余白を残さない。一覧は2〜3列や段組みで並べる。スマホは1列。
- 押す場所は44px以上。主なボタンは画面の下半分に置く。
- 画面を変えたときは、縦と横の両方で見た目を確かめる（スマホ縦 375×812・スマホ横 812×375・iPad縦 820×1180・iPad横 1194×834）。報告にも、確かめた向きを書く。
- 研修タブは「勉強（商材）・その他サービス・ワード」の3つ（「現場」は利用者の判断で外した）。「その他サービス」は回線・電気・決済・集客など商材以外も含むお店まわりのサービスの基礎知識で、勉強と同じくらいの濃さにする（利用者の依頼）。上に称号と「済」の輪・今日のおすすめ、押すと詳しい画面（ゴール・3つの要点・しくみ・主な会社と公式サイト・よいところ・お店が気にすること・話のつなぎ方・よくある質問と返し方・注意点・クイズ5問・関係するワード・もっと調べる）。クイズ全問正解で「済」（端末に保存）。さらにサービス1つずつ（フレッツ光・NURO光・Airペイ・食べログ・Indeed など約50件。勉強に入っている商材は入れない＝利用者の指示）を、分野のタブ＋小分けごとに、「まず基礎」と同じ横型の一覧（白いパネルを細い区切り線で並べる。スマホ1列・iPad・PC 2列。利用者の指示）で並べ、押すと詳しい画面（どんなサービス・強み・向いているお店・ほかとの違い・よくある質問・注意点・クイズ5問・関係するワード・勉強でくわしく・公式サイト）。分野のタブの先頭は「すべて」（全分野を見出しつきで縦に並べる）。分野の基礎は「まず基礎」としてタイルの上に残し、勉強タブにもジャンルに合う「まず基礎」を出す（押すとその他サービスで開く）。勉強の商材の一覧も同じ横型。タイルと勉強の一覧の丸には公式マークを出す。楽天・LINE・食べログ・Uber Eats など Simple Icons（CC0）にあるものはアプリの中に持って必ず出し（`src/data/brandMarks.ts`）、ドコモ・au・ソフトバンクなど各社の公式サイトのアイコンを写したもの（`public/brand/`）も必ず出す。ほかは公式サイトのアイコンを Google のアイコン配信 → 公式サイトの apple-touch-icon → DuckDuckGo の順に探す（`src/data/brandIcons.ts`・`src/components/BrandIcon.tsx`）。どれも出せないときは文字やジャンルの絵に戻す。中身は `src/data/trainingServices.ts`・`src/data/trainingServiceDeep*.ts`・`src/data/trainingServiceItems*.ts`、画面は `src/components/TrainingServices.tsx`。公式サイトは開けることを確かめたものだけ載せ、ほかは Google・Yahoo!・YouTube の検索リンクにする。「ワード」は専門用語の辞典（約1,200語。1商材あたり30語以上を目安に、言葉ごとに出てくる商材 `products` を持つ。「商材から」でしぼれ、勉強のレッスンの下の「この商材のワード」から開ける。手分けして書いたので同じ言葉は読みこみ時に1つにまとめる。`src/data/trainingWords.ts`・`src/data/trainingWordsMore*.ts`・`src/data/trainingWordsProd*.ts`・`src/components/TrainingWords.tsx`、今日のワード・意味あてクイズ・探す・分類。一覧は分類ごとに最初の12語（しぼっているときは30語）だけ出し、「もっと見る」で30語ずつ増やし「たたむ」で戻す＝長くなりすぎて重くならないように。10問クイズ（`src/components/WordQuizRun.tsx`）は、いまのしぼりこみ（商材・分類・探す）の言葉から「言葉→意味」「意味→言葉」「使い方の穴うめ」を出し、まちがえた言葉は「苦手」に入れて正解で外す。苦手と自己ベストは端末にユーザーごとに保存）。どちらも金額や率の数字は書かない（公式で確かめたものしか書かない決まり）。中身の確かめは `scripts/trainingKnowledge.test.ts`。
- 動きを付けるときは、`src/index.css` に transform を足さない（上の必須コードルールのとおり）。
- 取材タブの例外（利用者が確認済み）：登録店舗カードの押したときの浮き上がり、取り込みボタンの光沢と Sparkles の揺れ、バッジの脈動、600ms の円形スコアゲージ（`.gurupo-rec-pulse` / `.gurupo-check-pop` / `.gurupo-ring-draw` / `.gurupo-shimmer-btn` / `.gurupo-sparkle-wiggle`）。黒い背景は使わない（利用者の指摘でやめた）。これらも `src/index.css` では transform を使わず、動きを減らす設定では止める。
- 営業情報パネルの例外（利用者が依頼）：営業スクリプトのカード上部のオレンジ→琥珀色の帯をゆっくり流す（`.gurupo-brand-band`）、生成中のシマー（`.gurupo-skeleton`）、DM／メール／テレアポのタブの背景のスライド（`.gurupo-tab-slider`、0.25秒）、コピーしたときの軽い弾み（`src/components/SalesInsightPanel.tsx` の中で動かす）。`src/index.css` では transform を使わず、動きを減らす設定では止める。
- 顧客タブの絞り込みの例外（利用者がA案を選んだ）：地図の上に検索と「範囲・エリア・ジャンル・ステータス」のボタンを並べ、選んでいるボタンは主な色から明るいオレンジ（`main-glow`）へのグラデーションにする。押すと下から選ぶ画面が出る（`.gurupo-sheet-rise`、0.26秒、`bottom` と濃さだけ）。ジャンルはイラストのタイルで選ぶ。「◯件を表示」は `.gurupo-brand-band`。部品は `src/components/CustomerFilterBar.tsx`。
- 顧客タブの一覧カードの例外（利用者が A案＋C案を選んだ）：上にお店の写真（なければジャンルの色と大きなイラスト）、「キック → アポ → 掲載 → 契約」の道のり、右に「次にやること」の輪（アポまで・契約から・最後の動きから の日数）。iPad横3列・iPad縦2列・スマホ1列。動きはカードが順に浮かぶ（`.gurupo-card-stagger`）、写真が上から現れる（`.gurupo-photo-reveal`）、道のりの線が伸びる（`.gurupo-line-grow`）、輪が描かれる（`.gurupo-ring-in`）。どれも300ms以内・transform なし・動きを減らす設定では止める。部品は `src/components/CustomerListCard.tsx`・`src/lib/customerNextStep.ts`、写真の帯・道のり・輪は `src/components/StoreCardParts.tsx` で共通。店舗タブの周辺候補も同じ形（`src/components/ProspectListCard.tsx`：未登録の札・評価・「ここから」の移動時間の輪・電話／経路／地図で見る／詳しく見る）。地図や一覧でお店を選ぶと、店舗タブと同じ詳しい中身を下からの画面に出す（`src/components/CustomerDetailBody.tsx`）。
- 顧客タブのステータス変更（利用者が C案を選んだ）：下から出る画面に、いまのステータスの札と「次の一歩」（キック→対応中→アポ獲得→契約済み、掲載のみ→契約済み、再訪問→アポ獲得）を大きな薄いオレンジのカードで出し、アポの日時・担当や契約日・商材はそのカードの中で入れる。ほかへ変える・戻すときは下の一覧（細い区切り線）から。保存ボタンは薄いオレンジで濃いオレンジは使わない。部品は `src/components/StoresScreen.tsx` の中。
- 店舗タブのお店の詳しい画面（利用者が A2 を選んだ。iPad・PC は左下だけ A3 の「話のきっかけ」）：上に写真の格子（スマホ大1＋小2、iPad・PC 大1＋小4、「写真◯枚」で写真の切り替えへ）、店名は写真の上に1回だけ。左は「電話・経路・地図で見る」と「基本・営業情報・写真・口コミ」、右は「顧客に登録」（大きな道のり、選んだステータスは薄いオレンジ、登録ボタンも白地に細い線で濃いオレンジは使わない＝利用者の指摘）。スマホは全部の高さまで広げたときに登録の欄を下に固定し、左下に口コミを1件。話のきっかけは作ってある営業情報だけ出し、ここでは Gemini を呼ばない（「選んだ理由」は口コミ・公式サイト・SNS の根拠の札つき）。リンクは「公式サイト・Instagram・TikTok」を常に並べ、ないものは点線の札。写真は種類で分けない（分け方が正しくなかったため利用者の指摘で外した）。部品は `src/components/ProspectDetailParts.tsx`。写真は Google → お店の公式サイト（`api/store-site-links.js` が拾う）→ AI の検索の順に並べる。
- 予定タブ（利用者が A案を選んだ）：上に「自分／チーム」の切り替え（選んだ側は主な色から `main-glow` へのグラデーション）・Googleカレンダー連携・「予定を追加」（白地に細い線）。カレンダーは予定が多い日ほど濃いオレンジ（濃淡）で、点の色で取材・アポ（青）と商談・そのほか（紫）を見分け、選んだ日はグラデーション。iPad横・PC（1024px〜）は左にカレンダー、右に選んだ日の流れ（時間の線でつなぎ、次の予定は薄いグラデーションと「あと◯時間」の札）。左の下に「◯月のまとめ」（件数の数え上げ・週ごとの件数・取材担当ごとの棒）、右の下に「このあとの予定」（近い順6件、押すとその日へ）を置いて余白を埋める（利用者の「スカスカやと寂しい」から）。スマホ・iPad縦は「カレンダー → 選んだ日 → このあとの予定 → まとめ」の順に上下に並べる。動きは月を変えると横にすべる（`.gurupo-slide-next` / `.gurupo-slide-prev`）、線が上から伸びる（`.gurupo-drop-reveal`）、予定のカードが順に浮かぶ（`.gurupo-card-stagger`）。部品は `src/components/VisitScreen.tsx`。
- ホームタブの例外（利用者が選んだ形）：あいさつの文や見出しは出さず、上は点線で囲んだ日付だけのカレンダー（選んだ日を主な色）。スマホは「カレンダー → 次の取材（オレンジのカード）｜お知らせ → タスク → 時間割 → あなたの成績（三重の輪）→ チーム成績（積み上げの横棒）」の順で、タスクと時間割は分ける。iPad縦は同じ並びを2列の格子に、iPad横・PC（1024px〜）は「カレンダー＋数字の札4つ／タスク・1日の目盛りの時間割・あなたの成績と大きな次の取材（そのあとの取材つき）／チーム成績2列・成績の推移」の3段にする。飾りは Q 案：地に細かい点（`.gurupo-dots`）、カードの上に薄い色、右下に大きく薄いアイコン、見出しは小さな丸い札。チェックは `.gurupo-check-pop`。部品は `src/components/TodayScreen.tsx`・`HomeWidgets.tsx`・`HomeInterviewTasks.tsx`。
- 飾りは Q 案をアプリ全体で使う（利用者が選んだ）：地の細かい点（`.gurupo-dots`、`AppShell` のスクロールする所に付ける）。まとまったカードは `src/components/QDecor.tsx` の `Q_CARD`・`QDecor`（上の薄い色と右下の大きく薄いアイコン）・`qPill`（見出しの小さな丸い札）で作る。一覧の1行ずつのカードには飾りを付けず、枠線なしの薄い影だけにする。
- 動きは150〜300ms・ease-out 基調。400msを超える長い演出や大きく弾む動きは入れない。共通の動き（`.gurupo-slide-next` / `.gurupo-slide-prev` / `.gurupo-drop-reveal` / `.gurupo-shake` / `.gurupo-card-stagger` / `.gurupo-toast-pop`）を使い、動きを減らす設定では必ず止める。
