// Rocket Now（ロケットナウ）（prod-1-3）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// Rocket Now の加盟店向けページは 2026-12-15 もこの作業場所から開けなかった（アクセスが断られた）。
// 加盟店向けページの数字は、このアプリに記録してある 2026-11-29 の確認内容を使う。
// 運営会社・対応エリア・解約手数料なし・お客さんの配達料0円などは、運営会社 CP One Japan 合同会社の公式の発表（PR TIMES、2026-12-15 確認）で足した。
// 売上の精算（しめ日・振込の手続きの時期・週ごとへの変更・手数料の消費税）は、公式の「精算に関する説明資料」（PDF、2026-12-15 確認）で足した。
// 対応エリアは 2026-12-15 に CP One Japan の公式発表を見直し、いちばん新しい数字は 46都道府県・420都市（2026-08-07 発表、2026-09-03 の発表でも同じ）のまま。
// 手数料の率など公式にないものは「要確認」。推測で埋めない。
// 出前館は出前館の公式（2026-12-13 確認）、Uber Eats は Uber Eats の公式（2026-12-14 確認）。
import type { TrainingDeck } from "./trainingDeckTypes";

const RN = "2026-11-29";
const DC = "2026-12-13";
const UE = "2026-12-14";
const PR = "2026-12-15";

export const ROCKET_NOW_DECK: TrainingDeck = {
  productId: "prod-1-3",
  sources: [
    { id: "rn-top", label: "Rocket Now 加盟店向けページ（公式）", url: "https://www.rocketnow.co.jp/merchant/", checkedDate: RN },
    { id: "rn-pr-launch", label: "CP One Japan 公式発表「Rocket Now」提供開始（2025-04-30・PR TIMES）", url: "https://prtimes.jp/main/html/rd/p/000000001.000161570.html", checkedDate: PR },
    { id: "rn-pr-bk", label: "CP One Japan 公式発表 バーガーキングと提携・登録料などが無料（2025-06-30・PR TIMES）", url: "https://prtimes.jp/main/html/rd/p/000000002.000161570.html", checkedDate: PR },
    { id: "rn-pr-ads", label: "CP One Japan 公式発表 飲食店向け広告サービス開始（2026-04-15・PR TIMES）", url: "https://prtimes.jp/main/html/rd/p/000000015.000161570.html", checkedDate: PR },
    { id: "rn-pr-hours", label: "CP One Japan 公式発表 営業時間の延長（2026-05-19・PR TIMES）", url: "https://prtimes.jp/main/html/rd/p/000000018.000161570.html", checkedDate: PR },
    { id: "rn-pr-area", label: "CP One Japan 公式発表 46都道府県・420都市に拡大（2026-08-07・PR TIMES）", url: "https://prtimes.jp/main/html/rd/p/000000029.000161570.html", checkedDate: PR },
    { id: "rn-settle", label: "Rocket Now 精算に関する説明資料（利用ガイド 店舗様向け・公式 PDF）", url: "https://rnstore.zendesk.com/hc/ja-jp/article_attachments/52575466197657", checkedDate: PR },
    { id: "rn-pr-latest", label: "CP One Japan 公式発表 壱角家などが新規出店（2026-12-14・PR TIMES）", url: "https://prtimes.jp/main/html/rd/p/000000049.000161570.html", checkedDate: PR },
    { id: "dc-cost", label: "出前館 出店費用（公式）", url: "https://service.demae-can.co.jp/restaurant/cost/", checkedDate: DC },
    { id: "dc-faq", label: "出前館 よくある質問（公式）", url: "https://service.demae-can.co.jp/restaurant/faq/", checkedDate: DC },
    { id: "dc-start", label: "出前館 出店の流れ（公式）", url: "https://service.demae-can.co.jp/restaurant/start-guide/", checkedDate: DC },
    { id: "ue-price", label: "Uber Eats 価格設定（公式）", url: "https://merchants.ubereats.com/jp/ja/pricing/", checkedDate: UE },
    { id: "ue-faq", label: "Uber Eats 加盟店向けよくある質問（公式）", url: "https://merchants.ubereats.com/jp/ja/faq/", checkedDate: UE },
    { id: "ue-signup", label: "Uber Eats 利用を開始する・よくある質問（公式）", url: "https://merchants.ubereats.com/jp/ja/s/signup/", checkedDate: UE },
  ],
  summary: [
    "お客さんの配達料・サービス料が==0円==の出前のサービス。お店も登録費・初期費用・タブレットのレンタルが0円。",
    "書類は==3点==（店舗の基本情報・営業許可証・メニュー表）で、最短1週間で始められる。",
    "手数料の率・対応エリア・値段の決まりは==商談の前に公式で確かめる==。分からないうちは約束しない。",
  ],
  toConfirm: [
    "お店が払う手数料の率（販売手数料・決済手数料など。公式の発表は「追加料金のない低い手数料率」とだけで、率は書かれていない。加盟店向けページは開けなかった）",
    "手数料をかける金額の基準（税込・税抜、割引の前か後か。公式の発表に記載なし）",
    "契約期間の決まりと解約の方法（公式の発表は「長期契約不要」「解約手数料なし」まで）",
    "振込手数料がかかるか（公式の精算の案内に記載なし）。しめ日・支払いの時期・週ごとへの変更は精算の案内で確かめた",
    "店頭と同じ値段にする決まりがあるか、その範囲（公式の発表では、店頭と同じ値段は「マーケティング施策」として紹介されているだけ）",
    "お店の住所が配達できるエリアに入っているか（46都道府県・420都市に広がったが、市の中でも場所で違う）",
    "広告支援クレジット（最大2万円分）が今も配られているか（2026年4月の広告開始のときの発表）",
  ],
  checklist: [
    { id: "overview", label: "Rocket Now を「お客さんの配達料・サービス料0円、お店も初期0円の出前」と一言で言える", chapterId: "rn-overview" },
    { id: "fit", label: "お店が対応エリアに入っているか、値段の決まりに合うかを確かめた", chapterId: "rn-fit" },
    { id: "price", label: "0円のもの（登録費・初期費用・タブレット）と、要確認のもの（手数料の率）を分けて説明できる", chapterId: "rn-cost" },
    { id: "flow", label: "書類3点と、申込から開始までの流れ（最短3分・最短1週間）を案内した", chapterId: "rn-apply" },
    { id: "cautions", label: "言ってはいけないこと（手数料0円・どこでも配達・必ず売れる など）を避けた", chapterId: "rn-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "rn-objections" },
  ],
  chapters: [
    // ===== 1 概要（どちらにも） =====
    {
      id: "rn-overview",
      audience: "both",
      kind: "overview",
      title: "Rocket Now をひと目で",
      shortLabel: "概要",
      conclusion: "お客さんの配達料・サービス料0円で注文しやすい出前のサービス。お店も登録・初期・タブレットが0円で始められる",
      keep: { kinds: ["overview"] },
      blocks: [
        {
          type: "kpis",
          items: [
            { value: "0", unit: "円", label: "登録費・初期費用・タブレットのレンタル", note: "公式ページの記載（2026-11-29 の記録）", sourceIds: ["rn-top"] },
            { value: "3", unit: "点", label: "申込に要る書類", note: "店舗の基本情報・営業許可証・メニュー表", sourceIds: ["rn-top"] },
            { value: "1", unit: "週間", label: "始めるまで（最短）", note: "申込の入力は最短3分", sourceIds: ["rn-top"] },
          ],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんなサービス？",
              items: [
                "お客さんがアプリで注文し、お店の料理を届ける出前のサービス",
                "お客さんの配達料・サービス料が0円なので、注文するときの負担が軽い",
                "お店は登録費・初期費用・タブレットのレンタルが0円",
                "配達は Rocket Now が行う（対応エリアの中だけ）",
                "運営は CP One Japan 合同会社（米国 Coupang, Inc. の子会社。東京都港区六本木）。2025年1月にサービスを始めた",
                "対応エリアは46都道府県・420都市（2026年8月の公式発表）。市の中でも場所で違うので、お店がエリアに入っているかを必ず確かめる",
                "サービスの時間は朝7時〜翌朝4時（2026年5月19日から。地域で違う場合あり、お店ごとの営業時間は別）",
              ],
              sourceIds: ["rn-top", "rn-pr-launch", "rn-pr-area", "rn-pr-hours", "rn-pr-ads"],
            },
          ],
          right: [
            {
              type: "cards",
              items: [
                { icon: "users", title: "お客さんの負担が軽い", body: "配達料・サービス料0円。「出前は高い」と感じている人にも声をかけやすい", sourceIds: ["rn-top"] },
                { icon: "yen", title: "お店も始めやすい", body: "登録費・初期費用・タブレットのレンタルが0円", sourceIds: ["rn-top"] },
                { icon: "doc", title: "書類が少ない", body: "店舗の基本情報・営業許可証・メニュー表の3点", sourceIds: ["rn-top"] },
              ],
            },
          ],
        },
        {
          type: "note",
          tone: "warning",
          body: "Rocket Now の加盟店向けページは 2026-12-15 もこの作業場所から開けなかった。0円の項目・書類・日数は、このアプリに記録してある 2026-11-29 の確認内容。運営会社・エリア・解約手数料なしは運営会社の公式の発表（2026-12-15 確認）。商談の前に公式ページで最新を確かめる。",
          sourceIds: ["rn-top", "rn-pr-bk", "rn-pr-area"],
        },
      ],
    },

    // ===== 2 お店：注文から渡すまで =====
    {
      id: "rn-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "注文が入ってから、配達員に渡すまで",
      shortLabel: "注文〜渡す",
      conclusion: "注文はタブレットに届き、作って配達員に渡す。売上はふだん月末しめで、翌月の第10営業日までに振込の手続きが始まる",
      blocks: [
        {
          type: "steps",
          title: "注文の流れ",
          steps: [
            { title: "お客さんが注文", body: "お客さんがアプリで注文する。配達料・サービス料はかからない", who: "お客さん" },
            { title: "タブレットに届く", body: "注文がお店のタブレットに届く（タブレットのレンタルは0円）", who: "お店" },
            { title: "調理する", body: "注文の料理を作り、包む", who: "お店" },
            { title: "配達員に渡す", body: "取りに来た配達員に渡す", who: "お店" },
            { title: "お客さんに届く", body: "Rocket Now の配達でお客さんに届く", who: "Rocket Now" },
          ],
          note: "注文を受ける操作・受付を止める方法・配達員が着く時間の知らせ方は、公式の発表に書かれていない（要確認：申込のあとの案内で確かめる）。POS などとの API 連携をしているお店もある（公式の発表のバーガーキングの例）",
          sourceIds: ["rn-top", "rn-pr-bk"],
        },
        {
          type: "table",
          title: "お金の流れで確かめること",
          columns: ["項目", "わかっていること", "商談で確かめること"],
          rows: [
            { head: "お客さんが払うもの", cells: ["料理の代金。送料・サービス料は無料（2026-12-14 の公式発表まで同じ）", "お客さんが早く届く「優先デリバリー」を選ぶと配達料がかかる（公式の発表）"] },
            { head: "お店が払うもの", cells: ["注文ごとの手数料（公式の発表は「追加料金のない低い手数料率」）。精算では手数料に消費税（10%）が足される（公式の精算の案内）", { text: "率と、かける金額の基準（公式の発表に記載なし）", tone: "check" }] },
            { head: "売上の受け取り", cells: ["月ごと：1日〜末日の分を、翌月の第10営業日までに登録した口座へ振込の手続き。サポートセンターに頼むと週ごと（翌週の火曜日までに手続き）にも変えられ、頼んだ次の日から変わる（公式の精算の案内）", { text: "振込手数料がかかるか（公式の精算の案内に記載なし）", tone: "check" }] },
            { head: "最初にかかるもの", cells: ["登録料・月額固定費・解約手数料なし（公式の発表）。初期費用・タブレットのレンタル0円（記録）", "ほかにかかるものがないか"] },
          ],
          checked: [{ label: "Rocket Now（記録）", date: RN }, { label: "Rocket Now 公式の発表・精算の案内", date: PR }],
          sourceIds: ["rn-top", "rn-pr-bk", "rn-pr-latest", "rn-settle"],
          latestNotice: true,
        },
        {
          type: "points",
          title: "お店で決めておくこと",
          items: [
            "タブレットの置き場所・電源・通信",
            "配達員に渡す場所（棚や台）",
            "ピークの時間に受けられる注文の数",
            "出前に出すメニュー（作りやすく、運んでもくずれにくいもの）",
            "包む容器・袋",
          ],
        },
      ],
    },

    // ===== 3 お店：費用の一覧 =====
    {
      id: "rn-cost",
      audience: "store",
      kind: "plans",
      title: "かかる費用の一覧",
      shortLabel: "費用の一覧",
      conclusion: "登録費・初期費用・タブレットのレンタルは0円。注文ごとの手数料の率は公式で確かめてから伝える",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "費用の一覧",
          columns: ["項目", "Rocket Now", "メモ"],
          rows: [
            { head: "登録費", cells: [{ text: "0円", tone: "good" }, "公式ページの記載（記録）"] },
            { head: "初期費用", cells: [{ text: "0円", tone: "good" }, "公式ページの記載（記録）"] },
            { head: "タブレットのレンタル", cells: [{ text: "0円", tone: "good" }, "公式ページの記載（記録）"] },
            { head: "月額の固定費", cells: [{ text: "なし", tone: "good" }, "公式の発表（2025-06-30）"] },
            { head: "注文ごとの手数料", cells: [{ text: "要確認", tone: "check" }, "公式の発表は「追加料金のない低い手数料率」とだけで、率は書かれていない"] },
            { head: "決済の手数料", cells: [{ text: "要確認", tone: "check" }, "公式の発表に記載なし。手数料に含まれるか別かも確かめる"] },
            { head: "振込手数料", cells: [{ text: "要確認", tone: "check" }, "公式の発表にも精算の案内にも記載なし"] },
            { head: "解約の費用", cells: [{ text: "解約手数料なし", tone: "good" }, "公式の発表（2025-06-30）。「長期契約不要」とある"] },
            { head: "広告（使うときだけ）", cells: ["クリックされた分だけ", "1日の予算はお店が決める。始めるときに最大2万円分のクレジット（2026年4月の発表。いまも続くかは要確認）"] },
          ],
          highlightCol: 1,
          checked: [{ label: "Rocket Now（記録）", date: RN }, { label: "Rocket Now 公式の発表", date: PR }],
          sourceIds: ["rn-top", "rn-pr-bk", "rn-pr-ads"],
          latestNotice: true,
          notes: ["お客さんの配達料・サービス料0円は、お客さんが払う分の話。お店の手数料が0円という意味ではない"],
        },
        {
          type: "note",
          tone: "warning",
          body: "手数料の率は公式の発表にも書かれていない。分からないうちは「手元にいくら残るか」の計算をしない。率と計算の基準（税込・税抜）を Rocket Now に確かめてから、お店と一緒に試算する。",
        },
      ],
    },

    // ===== 4 お店：向いているお店 =====
    {
      id: "rn-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "向いているお店・出店の条件",
      shortLabel: "向いているお店",
      conclusion: "対応エリアの中で、最初の費用をかけずに出前の入口を足したいお店に向く。エリアと値段の決まりを先に確かめる",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いているお店",
          items: [
            { icon: "yen", title: "最初の費用をかけたくない", body: "登録費・初期費用・タブレットのレンタルが0円" },
            { icon: "users", title: "出前の値段を気にするお客さんが多い", body: "お客さんの配達料・サービス料が0円" },
            { icon: "bike", title: "配達する人がいない", body: "配達は Rocket Now が行う（対応エリアのみ）" },
            { icon: "store", title: "ほかの出前に入っている", body: "入口をもう1つ足す形で話せる" },
            { icon: "clock", title: "早く始めたい", body: "書類3点・最短3分の申込・最短1週間" },
          ],
          // すべて rn-top（2026-11-29 の記録）
        },
        {
          type: "cards",
          title: "合わないかもしれないお店",
          tone: "caution",
          items: [
            { icon: "map", title: "対応エリアの外", body: "46都道府県・420都市に広がったが、市の中でも場所で違う。外なら始められない" },
            { icon: "menu", title: "出前用に高い値段をつけたい", body: "店頭と同じ値段で出すお店が多い（公式の発表の例）。決まりかどうかは先に確かめる" },
            { icon: "clock", title: "ピークに厨房の余裕がない", body: "注文が重なると遅れやすい" },
            { icon: "doc", title: "営業許可証がそろわない", body: "書類3点に入っている" },
          ],
        },
        {
          type: "points",
          title: "出店の条件（記録より）",
          items: [
            "Rocket Now の配達の対応エリアの中にあること",
            "店舗の基本情報・営業許可証・メニュー表の3点をそろえられること",
            "値段の決まり（店頭と同じ値段）があるか、範囲とあわせて確かめること（要確認：公式の発表では「アプリの値段を店頭と同じにするマーケティング施策」として紹介されているだけ）",
          ],
          sourceIds: ["rn-top", "rn-pr-bk"],
        },
      ],
    },

    // ===== 5 お店：申込から開始まで =====
    {
      id: "rn-apply",
      audience: "store",
      kind: "flow",
      title: "申込から使い始めるまで",
      shortLabel: "申込〜開始",
      conclusion: "エリアを確かめ、書類3点をそろえて最短3分で申込。最短1週間で始められる",
      keep: { kinds: ["flow"] },
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "エリアと値段の決まりを確かめる", body: "お店が対応エリアに入っているか、値段の決まりに合わせられるか", who: "営業・お店", days: "商談の前" },
            { title: "書類3点をそろえる", body: "店舗の基本情報・営業許可証・メニュー表", who: "お店", days: "—" },
            { title: "Web で申込", body: "公式の加盟店向けページから入力する", who: "お店", days: "最短3分" },
            { title: "審査・準備", body: "審査のあと、タブレットを受け取り、メニューを整える", who: "Rocket Now・お店", days: "要確認（公式に記載なし）" },
            { title: "販売開始", body: "注文を受け始める", who: "お店", days: "最短1週間" },
          ],
          note: "「最短」はいちばん早い場合。お店ごとの日数は申込のときに確かめる",
          sourceIds: ["rn-top"],
        },
        {
          type: "points",
          title: "準備するもの",
          items: [
            "店舗の基本情報（店名・住所・電話・営業時間など）",
            "営業許可証（写真が読みやすいもの）",
            "メニュー表（値段が書いてあるもの）",
            "タブレットの置き場所・電源・通信",
          ],
          sourceIds: ["rn-top"],
        },
      ],
    },

    // ===== 6 費用の比べ方（どちらにも） =====
    {
      id: "rn-plans",
      audience: "both",
      kind: "plan_compare",
      title: "最初の費用と、確かめることを比べる",
      shortLabel: "費用の比べ方",
      conclusion: "最初にかかる費用は Rocket Now が軽い。注文ごとの手数料は率を確かめてから並べる",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        {
          type: "table",
          title: "最初にかかるもの",
          columns: ["項目", "Rocket Now", "出前館", "Uber Eats"],
          rows: [
            { head: "登録・初期", cells: [{ text: "登録費・初期費用0円（記録）", tone: "good" }, "初期制作費用0円（一部有料の場合あり）", { text: "初回の登録手数料あり（金額は要確認）", tone: "check" }] },
            { head: "タブレット", cells: [{ text: "レンタル0円（記録）", tone: "good" }, "手持ちの iPad・Android なら0円／借りるなら月2,000円（税抜）", "登録手数料に含むと案内"] },
            { head: "月の固定費", cells: [{ text: "なし（公式の発表）", tone: "good" }, "月額運営費用0円", { text: "公式の価格のページに記載なし", tone: "check" }] },
          ],
          highlightCol: 1,
          checked: [
            { label: "Rocket Now", date: RN },
            { label: "Rocket Now 公式の発表", date: PR },
            { label: "出前館", date: DC },
            { label: "Uber Eats", date: UE },
          ],
          sourceIds: ["rn-top", "rn-pr-bk", "dc-cost", "ue-signup"],
          latestNotice: true,
        },
        {
          type: "table",
          title: "注文ごとの手数料",
          lead: "Rocket Now の率は公式の発表にも書かれていない。並べて見せるのは、率を確かめてから",
          columns: ["項目", "Rocket Now", "出前館", "Uber Eats"],
          rows: [
            { head: "配達をまかせる", cells: [{ text: "要確認（率は公式に記載なし）", tone: "check" }, "サービス10%＋配達代行25%（商品代金・税抜）＋決済〜3%", "35%"] },
            { head: "自分で配る", cells: [{ text: "公式に記載なし", tone: "muted" }, "サービス10%（商品代金・税抜）＋決済〜3%", "15%"] },
            { head: "お持ち帰り", cells: [{ text: "公式に記載なし", tone: "muted" }, { text: "公式の料金のページに記載なし", tone: "muted" }, "12%"] },
          ],
          highlightCol: 1,
          checked: [
            { label: "Rocket Now", date: RN },
            { label: "出前館", date: DC },
            { label: "Uber Eats", date: UE },
          ],
          sourceIds: ["rn-top", "dc-cost", "ue-price"],
          latestNotice: true,
          notes: ["出前館の決済手数料はキャッシュレス決済のときだけ", "Uber Eats の手数料が税込・税抜どちらにかかるかは公式に書かれていない"],
        },
        {
          type: "note",
          tone: "info",
          body: "新しく始めるお店向けの手数料のキャンペーンは、公式の発表には見当たらない。2026年4月に広告を始めたときは「初めて広告を使うお店に最大2万円分の広告支援クレジット（広告を出し始めて30日間）」と発表された。いまも続くかは確かめてから伝える。",
        },
      ],
    },

    // ===== 7 他のサービスとの比較（どちらにも） =====
    {
      id: "rn-compare",
      audience: "both",
      kind: "comparison",
      title: "他の出前サービスと比べる",
      shortLabel: "他社との比較",
      conclusion: "お客さんの配達料・サービス料0円と、お店の最初の費用0円・解約手数料なしが Rocket Now の目立つところ。手数料の率は要確認",
      keep: { kinds: ["comparison"] },
      blocks: [
        {
          type: "table",
          title: "Rocket Now・出前館・Uber Eats",
          columns: ["項目", "Rocket Now", "出前館", "Uber Eats"],
          rows: [
            { head: "お客さんの配達料・サービス料", cells: [{ text: "0円（公式の発表。優先デリバリーは有料）", tone: "good" }, { text: "要確認", tone: "check" }, "かかる場合あり（お持ち帰りはかからない）"] },
            { head: "配達のしかた", cells: ["Rocket Now が配る（対応エリアのみ）", "配達代行か自社配達を選ぶ（併用は原則不可）", "配達パートナー・セルフ配達・お持ち帰り"] },
            { head: "申込の書類", cells: ["店舗の基本情報・営業許可証・メニュー表", "基本情報・ロゴ・メニュー・営業許可証など", "営業許可・メニュー（カタログ）など"] },
            { head: "始めるまで", cells: ["最短1週間（記録）", { text: "要確認", tone: "check" }, "店舗数により登録から数日"] },
            { head: "売上の振込", cells: ["毎月（1日〜末日の分を翌月の第10営業日までに手続き）。頼めば毎週にも変えられる（公式の精算の案内）", "毎月（利用料と相殺）", "毎週"] },
            { head: "契約期間", cells: ["長期契約不要・解約手数料なし（公式の発表）", "1年の自動更新・違約金なし", { text: "要確認（公式に記載なし）", tone: "check" }] },
          ],
          highlightCol: 1,
          checked: [
            { label: "Rocket Now", date: RN },
            { label: "出前館", date: DC },
            { label: "Uber Eats", date: UE },
          ],
          sourceIds: ["rn-top", "rn-pr-bk", "rn-pr-latest", "rn-settle", "dc-cost", "dc-faq", "dc-start", "ue-price", "ue-faq", "ue-signup"],
          latestNotice: true,
          notes: ["Rocket Now の書類・日数は、このアプリに記録した確認内容（2026-11-29）。0円・解約手数料なしは運営会社の公式の発表（2026-12-15 確認）"],
        },
        {
          type: "cards",
          title: "すでに他社に入っているお店への話し方",
          items: [
            { icon: "store", title: "やめなくてよい", body: "入口をもう1つ足す話にする" },
            { icon: "tablet", title: "端末を分ける", body: "出前館は他社と同じ端末での併用を遠慮と案内している。置き場所を一緒に考える", sourceIds: ["dc-faq"] },
            { icon: "clock", title: "厨房の余裕", body: "入口が増えるとピークが重なる。受けられる数を先に決める" },
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "比べるときは「どこが安いか」ではなく、お客さんの負担・最初の費用・配達のしかたの違いで話す。手数料の率は確かめたものだけを並べる。",
        },
      ],
    },

    // ===== 8 強み（どちらにも） =====
    {
      id: "rn-strengths",
      audience: "both",
      kind: "strengths",
      title: "Rocket Now の強み",
      shortLabel: "強み",
      conclusion: "お客さんが注文しやすく、お店は最初の費用なしで、少ない書類で早く始められる",
      blocks: [
        {
          type: "strengths",
          items: [
            {
              what: "お客さんが注文しやすい",
              why: "お客さんの配達料・サービス料が0円。料理の代金のほかに払うものが少ない",
              pitch: "「お客さんは配達料もサービス料もかからないので、注文のハードルが低いです」",
              evidence: "加盟店向けページ（2026-11-29 の記録）・運営会社の公式発表（2026-12-14 も「送料・サービス料無料」）",
              sourceIds: ["rn-top", "rn-pr-latest"],
            },
            {
              what: "最初の費用がかからない",
              why: "登録費・初期費用・タブレットのレンタルが0円。月額固定費・解約手数料もなく、長期契約もいらない",
              pitch: "「登録も初期費用もタブレットも0円で、月の固定費や解約手数料もありません」",
              evidence: "加盟店向けページ（2026-11-29 の記録）・運営会社の公式発表（2025-06-30）",
              sourceIds: ["rn-top", "rn-pr-bk"],
            },
            {
              what: "書類が少なく、早く始められる",
              why: "店舗の基本情報・営業許可証・メニュー表の3点で、申込は最短3分、開始は最短1週間",
              pitch: "「書類は3つだけです。早ければ1週間ほどで始められます」",
              evidence: "加盟店向けページ（2026-11-29 の記録）",
              sourceIds: ["rn-top"],
            },
            {
              what: "配達する人がいなくてよい",
              why: "配達は Rocket Now が行う（対応エリアの中）。お店は作って渡すだけ",
              pitch: "「配達の人がいなくても、作って渡すだけです」",
              evidence: "加盟店向けページ（2026-11-29 の記録）",
              sourceIds: ["rn-top"],
            },
          ],
        },
      ],
    },

    // ===== 9 営業：商談の流れ =====
    {
      id: "rn-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "行く前にエリアを確かめ、お客さんの負担0円で興味を持ってもらい、手数料は確かめた数字だけで話す",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "行く前", body: "お店が対応エリアに入っているか、公式で最新の条件（手数料・値段の決まり）を確かめる", say: "—" },
            { title: "最初の一言", body: "出前をしているかを聞き、話してよいかの許可をもらう", say: "「お客さんの配達料もサービス料も0円の出前サービスのお話を、3分だけさせてください」" },
            { title: "悩みを聞く", body: "出前の値段を気にするお客さん・配る人・最初の費用・他社の状況", say: "「出前は高いから、と注文をためらうお客さんの声を聞いたことはありますか？」" },
            { title: "費用の説明", body: "0円のものと、確かめた手数料を表で見せる", say: "「登録も初期費用もタブレットも0円です。手数料はこちらの表のとおりです」" },
            { title: "申込", body: "書類3点を一緒に確かめ、その場で入力へ", say: "「基本の情報と営業許可証、メニュー表があれば、3分ほどで申し込めます」" },
          ],
        },
        {
          type: "points",
          title: "聞いておくこと",
          items: [
            "すでに入っている出前サービスと、その端末の置き場所",
            "ピークの時間と、厨房の余裕",
            "店頭の値段と、出前に出したいメニュー",
            "営業許可証の名前と住所が、お店と合っているか",
            "メニュー表に値段が書いてあるか",
          ],
        },
      ],
    },

    // ===== 10 営業：場面ごとの一言 =====
    {
      id: "rn-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "0円なのが「お客さんの負担」か「お店の最初の費用」かをはっきり分けて言う",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "忙しそうなとき", line: "「お忙しいところすみません。資料だけ置いて、空いている時間にまた伺います」", point: "ピークの時間は避けて出直す" },
            { scene: "他社に入っている", line: "「やめる必要はありません。出前の入口をもう1つ増やす形です」", point: "端末の置き場所を一緒に考える" },
            { scene: "費用を聞かれた", line: "「登録・初期費用・タブレットは0円です。注文ごとの手数料は、最新の率を確かめてお伝えします」", point: "率が確かめられていなければ言わない" },
            { scene: "「全部0円なの？」と聞かれた", line: "「0円なのは、お客さんの配達料・サービス料と、お店の最初の費用です。注文ごとの手数料は別です」", point: "手数料0円と誤解させない" },
            { scene: "エリアを聞かれた", line: "「エリアは広がっている途中なので、こちらで確かめてからお伝えします」", point: "行く前に確かめておく" },
            { scene: "値段の決まりを聞かれた", line: "「店頭と同じ値段にする決まりがあるか、範囲も含めて確かめてお伝えします」", point: "その場で決めつけない" },
            { scene: "締め", line: "「書類は3つです。今日そろうものから一緒に確かめましょう」", point: "最短1週間は「最短」と添える" },
          ],
        },
      ],
    },

    // ===== 11 営業：断り文句と返し方 =====
    {
      id: "rn-objections",
      audience: "sales",
      kind: "objections",
      title: "断り文句と返し方",
      shortLabel: "断り文句",
      conclusion: "否定せずに受け止め、確かめた事実で返す。手数料・契約の条件はその場で約束しない",
      keep: { kinds: ["objections"] },
      blocks: [
        {
          type: "objections",
          items: [
            {
              say: "新しいサービスで、お客さんが来るか不安です。",
              answer: "お客さんの配達料・サービス料が0円なので、注文しやすいのが特徴です。お店は登録・初期費用・タブレットが0円なので、最初のお金をかけずに試せます。",
              check: "手数料の率は確かめてから伝える",
              sourceIds: ["rn-top"],
            },
            {
              say: "手数料はいくらですか？",
              answer: "注文ごとの手数料の率は、最新のものを公式で確かめてからお伝えします。最初にかかる登録費・初期費用・タブレットは0円です。",
              check: "あいまいな率を言わない",
              sourceIds: ["rn-top"],
            },
            {
              say: "申込が面倒そう。",
              answer: "書類は店舗の基本情報・営業許可証・メニュー表の3点で、入力は最短3分です。早ければ1週間ほどで始められます。",
              check: "営業許可証の写真が読みやすいか",
              sourceIds: ["rn-top"],
            },
            {
              say: "もう出前館と Uber Eats に入っているので。",
              answer: "やめる必要はなく、入口がもう1つ増える形です。お客さんの配達料・サービス料が0円のアプリから注文する人にも届けられます。",
              check: "端末の置き場所と、ピークに回せるか",
              sourceIds: ["rn-top"],
            },
            {
              say: "出前用に値段を上げたい。",
              answer: "店頭と同じ値段にする決まりがあるか、どの範囲かを確かめてからお返事します。合わせる場合は、利益の出やすいメニューにしぼって出す方法もあります。",
              check: "値段の決まりを公式で確かめる",
            },
            {
              say: "配達の人がいないので無理です。",
              answer: "配達は Rocket Now が行います（対応エリアの中）。お店は作って渡すだけです。",
              check: "お店がエリアに入っているか",
              sourceIds: ["rn-top"],
            },
            {
              say: "やめるときに違約金がかかりますか？",
              answer: "運営会社の公式の発表では、解約手数料はなく、長期の契約もいりません。細かい解約の手続きは確かめてお伝えします。",
              check: "公式の発表の日付（2025-06-30）を添え、最新は申込前に確かめる",
              sourceIds: ["rn-pr-bk"],
            },
          ],
        },
      ],
    },

    // ===== 12 営業：言ってはいけないこと =====
    {
      id: "rn-donts",
      audience: "sales",
      kind: "donts",
      title: "聞いてはいけない・言ってはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "「全部0円」と誤解させる言い方と、確かめていない数字・約束はしない",
      blocks: [
        {
          type: "donts",
          items: [
            { text: "「手数料0円です」「全部無料です」", why: "0円なのはお客さんの配達料・サービス料と、お店の登録費・初期費用・タブレット。注文ごとの手数料は別", instead: "「最初の費用は0円、手数料は確かめてお伝えします」" },
            { text: "「一番安い」「必ず売れる」", why: "根拠がなく、手数料の率も確かめられていない", instead: "「お客さんの負担が軽い」と事実で話す" },
            { text: "「どこでも配達できます」", why: "46都道府県・420都市に広がったが、市の中でも場所で違う", instead: "「エリアを確かめてからお伝えします」" },
            { text: "「1週間で必ず始められます」", why: "1週間は最短の場合", instead: "「早ければ1週間ほどです」" },
            { text: "ネットの記事や代理店の資料の手数料率をそのまま言う", why: "公式で確かめた数字ではない", instead: "公式の加盟店向けページで確かめた率だけを使う" },
            { text: "他社の契約書や手数料率を見せるよう迫る", why: "お店の取引の中身を無理に聞き出さない", instead: "お店が話してくれた範囲で比べる" },
          ],
        },
      ],
    },

    // ===== 13 営業：商談前の確認リスト =====
    {
      id: "rn-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "エリア・最新の手数料・値段の決まりを行く前に、書類と店の準備を商談中に確かめる",
      blocks: [
        {
          type: "checklist",
          groups: [
            {
              title: "行く前に公式で確かめる",
              items: [
                "お店が対応エリアに入っているか",
                "注文ごとの手数料の率と、かける金額の基準",
                "店頭と同じ値段にする決まりと、その範囲",
                "解約の手続き（解約手数料なしは公式の発表どおりか）",
                "お客さんの配達料・サービス料0円が続いているか（優先デリバリーは有料）",
                "広告支援クレジットなど、新しく始めるお店向けの特典の有無",
              ],
            },
            {
              title: "必要書類（3点）",
              items: [
                "店舗の基本情報",
                "営業許可証（写真が読みやすいか、名前と住所が合っているか）",
                "メニュー表（値段が書いてあるか）",
              ],
            },
            {
              title: "お店の準備",
              items: [
                "タブレットの置き場所・電源・通信",
                "配達員に渡す場所",
                "ピークに厨房の余裕があるか、メニューをしぼれるか",
                "包む容器・袋",
              ],
            },
          ],
        },
      ],
    },
  ],
};
