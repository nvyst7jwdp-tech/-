import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "月0円（200通）・5,000円（5,000通）・15,000円（30,000通）の3プラン（税別）。機能はどのプランも同じ。",
  groups: [
    {
      title: "料金プラン",
      rows: [
        { label: "コミュニケーションプラン", value: "月額固定費 0円。無料メッセージ 200通。追加メッセージは送れない", sourceIds: ["plan"] },
        { label: "ライトプラン", value: "月額固定費 5,000円（税別）。無料メッセージ 5,000通。追加メッセージは送れない", sourceIds: ["plan"] },
        { label: "スタンダードプラン", value: "月額固定費 15,000円（税別）。無料メッセージ 30,000通。追加メッセージは 1通 〜3円（税別）で、単価は送る数で変わる", sourceIds: ["plan"] },
        { label: "初期費用", value: "かからない", sourceIds: ["plan"] },
        { label: "プランと機能", value: "使える機能はどのプランも同じ。違うのは無料で送れる数と、追加で送れるかどうか", sourceIds: ["plan"] },
        { label: "上限に達したとき", value: "コミュニケーションは200通、ライトは5,000通を超えて送れない。もっと送るならプランを上げる", sourceIds: ["plan"] },
        { label: "開設したときのプラン", value: "コミュニケーションプラン。ライト・スタンダードにするには開設後にプランを変える", sourceIds: ["plan"] },
        { label: "追加メッセージの料金改定", value: "2026年10月1日に改定。月20万通までは1通3円、20万通を超えた分は1通2.5円（税別。日本のみ）", sourceIds: ["plan", "kaitei"] },
      ],
    },
    {
      title: "オプション",
      rows: [
        { label: "チャットProオプション", value: "月 3,000円（税別）。チャット履歴を5年間保存（基本は6か月）、タグを最大300個など", sourceIds: ["plan"] },
        { label: "プレミアムID", value: "月額 400円（税別）または 年額 4,800円（税別）。「@好きな文字」のIDにできる（基本のIDは0円でランダム）。2026年12月1日に料金改定", sourceIds: ["plan"] },
        { label: "オプションの契約", value: "どの料金プランでも契約できる", sourceIds: ["plan"] },
      ],
    },
    {
      title: "支払い・契約",
      rows: [
        { label: "支払い方法", value: "クレジットカード。請求書払いは「認証済アカウント」だけ", sourceIds: ["plan"] },
        { label: "支払いの時期", value: "月額固定費は月初に前払い。追加メッセージ料金は月末締め・翌月10日ごろ後払い", sourceIds: ["plan"] },
        { label: "年払い", value: "できない（月払いだけ）", sourceIds: ["plan"] },
        { label: "見積書", value: "発行できない", sourceIds: ["plan"] },
        { label: "月の途中でプランを上げる", value: "差額を払うと月の途中から使え、差の通数がもらえる", sourceIds: ["plan"] },
        { label: "認証済アカウント", value: "申請も利用も無料", sourceIds: ["plan"] },
      ],
    },
    {
      title: "しくみ・できること",
      rows: [
        { label: "通数の数え方", value: "「送った回数」×「送った友だちの数」。1回に送れるのは3吹き出しまで", sourceIds: ["plan"] },
        { label: "数えないもの", value: "1対1のチャットの送受信・応答メッセージ・あいさつメッセージ", sourceIds: ["plan"] },
        { label: "ブロック", value: "ブロックしている友だちにはメッセージは届かない", sourceIds: ["plan"] },
        { label: "ショップカード", value: "LINEの中でポイントカードを出して管理でき、使われ方の分析もできる", sourceIds: ["top"] },
        { label: "クーポン", value: "来店時に使えるクーポンを作って、メッセージで送れる", sourceIds: ["top"] },
        { label: "リッチメニュー", value: "トーク画面の下に固定で出るメニュー。クーポン・ショップカードや予約サイトへのリンクを置ける", sourceIds: ["top"] },
        { label: "ステップ配信", value: "友だち追加した人に、決めておいた内容・タイミングで自動でメッセージを送れる", sourceIds: ["top"] },
        { label: "ビジネスプロフィール", value: "お店の基本情報を載せられる。Webにも公開できるが、未認証のアカウントは公開できない", sourceIds: ["top"] },
        { label: "LINEコール", value: "お客さんからお店のアカウントに無料で通話・ビデオ通話ができる", sourceIds: ["top"] },
      ],
    },
    {
      title: "始め方・規模",
      rows: [
        { label: "始め方", value: "① ビジネスIDを登録（個人のLINEアカウントかメールアドレス）② 作成フォームを書く（認証済アカウントを申請するならその項目も）③ 管理画面にログインできたら完了", sourceIds: ["top"] },
        { label: "LINEの利用者", value: "国内の月間アクティブユーザー 1億人（LINEヤフー調べ、2026年9月末時点）", sourceIds: ["top"] },
        { label: "前の名前", value: "2019年4月に「LINE＠」は LINE公式アカウントにまとめられた", sourceIds: ["top"] },
      ],
    },
  ],
  toConfirm: [
    "改定前の単価とのちがい：改定のお知らせには新しい単価だけが書かれているので、前とくらべるときは2026年2月16日の予告のお知らせで確かめる。",
    "iPhone のアプリから買う場合の料金：プレミアムIDなどは購入の経路で料金が変わると公式に書かれているので、その場の画面で確かめる。",
    "飲食店向けパッケージ（LINEレストランプラスなど）の料金：公式の料金ページに金額の記載なし。",
  ],
  sources: [
    { id: "plan", label: "LINE公式アカウント 料金プラン（LINEヤフー for Business 公式）", url: "https://www.lycbiz.com/jp/service/line-official-account/plan/", checkedDate: "2026-12-15" },
    { id: "kaitei", label: "LINE公式アカウント 追加メッセージ料金改定のお知らせ（LINEヤフー for Business 公式）", url: "https://www.lycbiz.com/jp/news/line-official-account/20261001/", checkedDate: "2026-12-15" },
    { id: "top", label: "LINE公式アカウント（LINEヤフー for Business 公式）", url: "https://www.lycbiz.com/jp/service/line-official-account/", checkedDate: "2026-12-15" },
  ],
};
