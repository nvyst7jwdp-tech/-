import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "ピカラ光は四国4県の独自の光。料金にプロバイダ込み、最低利用期間2年で早く解約すると工事費の精算あり",
  groups: [
    {
      title: "料金（戸建て・1Gプラン）",
      rows: [
        { label: "ホームタイプ（どなたでも）", value: "月々4,500円（税込4,950円）〜。長く使うほど安くなるプラン", sourceIds: ["home"] },
        { label: "四国電力のでんきと一緒に使う", value: "月々4,200円（税込4,620円）〜。四国電力の「おトクeプラン」「でんかeプラン」「昼トクeプラン」などの契約が条件", sourceIds: ["home"] },
        { label: "料金に含まれるもの", value: "回線使用料とプロバイダー料金がすべて込み", sourceIds: ["home"] },
        { label: "そのほかの無料", value: "初期費用・開通月の月額基本料・無線ルーターのレンタル料が無料と案内", sourceIds: ["home"] },
        { label: "でんかeマンションプラン", value: "2026年3月31日で新しい申しこみの受付を終了", sourceIds: ["home", "att"] },
      ],
    },
    {
      title: "契約・解約",
      rows: [
        { label: "最低利用期間", value: "2年間（1Gプラン・10Gプラン）", sourceIds: ["att"] },
        { label: "最低利用期間より前の解約", value: "解約金（解約月の基本利用料と同じ額〈割引後〉）＋期間に応じて減らした宅内工事費（最大22,000円〈税込24,200円〉）を払う場合がある", sourceIds: ["att"] },
        { label: "宅内工事費の精算の例", value: "1か月目 税込24,200円、23か月目 税込990円と月ごとに減る（精算は最低利用期間の満了前に解約したとき）", sourceIds: ["att"] },
        { label: "長期割引の期間", value: "ステップ2コース・でんきといっしょ割コース・フラットコースなどは2年。以降は2年ごとに自動更新", sourceIds: ["home", "att"] },
        { label: "解約手数料がいらない時期", value: "更新月（24か月目）以降の3か月間", sourceIds: ["home", "att"] },
        { label: "解約月の料金", value: "日割りにならない", sourceIds: ["att"] },
        { label: "解約から6か月未満に同じ場所で申しこみ", value: "初期費用3,000円（税込3,300円）がかかる", sourceIds: ["att"] },
        { label: "初期契約解除制度", value: "「申込受付のお知らせ」を受け取った日から8日を過ぎるまで、書面で契約を解除できる", sourceIds: ["att"] },
      ],
    },
    {
      title: "始め方・工事",
      rows: [
        { label: "申しこみ先", value: "Web・電話・店舗（家電量販店）。申しこみ方法で特典が違うことがある", sourceIds: ["home"] },
        { label: "開通までの目安", value: "申しこみ完了から約1か月半〜2か月。申請手続きがいるともっとかかる", sourceIds: ["home"] },
        { label: "工事の曜日", value: "土曜日は対応。日曜・祝日は工事できない", sourceIds: ["home"] },
        { label: "解約時の撤去", value: "別に撤去費用がかかる場合がある", sourceIds: ["att"] },
      ],
    },
    {
      title: "使える地域・しくみ・セット割",
      rows: [
        { label: "提供地域", value: "徳島・香川・愛媛・高知（四国4県）", sourceIds: ["home"] },
        { label: "10Gプラン", value: "上り・下りとも最大概ね10Gbps（ベストエフォート）。1Gの提供エリアでも10Gが使えない所がある", sourceIds: ["g10"] },
        { label: "10Gの提供市町村の例", value: "高松市・松山市・徳島市・高知市など（香川・愛媛・徳島・高知の一部）", sourceIds: ["g10"] },
        { label: "au・UQ mobileのセット割", value: "auスマートバリュー／UQ mobile 自宅セット割を使うと「フラットコース」か「フラットでんき割コース」になる", sourceIds: ["home", "att"] },
        { label: "サポート", value: "セキュリティーソフト標準装備、WEB・電話・訪問の年中無休サポート", sourceIds: ["home"] },
      ],
    },
  ],
  toConfirm: [
    "10Gプランの月額：10Gのページの金額が画像などで読み取れなかったため、公式ページで確かめる。",
    "ステップ2コースの年ごとの下がり方：「長く使うほどおトク」とあるが、年ごとの額は今回の文から読み取れなかったため。",
    "集合住宅（マンションタイプ）の料金：今回は戸建てのページを確かめたため。",
    "お店・法人で使う場合の料金：個人向けの案内のため、ピカラの法人窓口で確かめる。",
  ],
  sources: [
    { id: "home", label: "ピカラ光ねっと ホームタイプ（公式）", url: "https://www.pikara.jp/net/home.html", checkedDate: "2026-12-15" },
    { id: "att", label: "ピカラ光ねっと 注意事項（公式）", url: "https://www.pikara.jp/net/attention.html", checkedDate: "2026-12-15" },
    { id: "g10", label: "ピカラ光ねっと 10G（公式）", url: "https://www.pikara.jp/net/10g.html", checkedDate: "2026-12-15" },
  ],
};
