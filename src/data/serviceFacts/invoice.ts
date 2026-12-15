import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "2023年10月1日開始。登録したお店だけが「T＋13桁」の番号つきのインボイスを出せる。特例は段階的に縮む。",
  groups: [
    {
      title: "しくみ",
      rows: [
        { label: "始まった日", value: "2023年（令和5年）10月1日", sourceIds: ["nta-inv"] },
        { label: "何のため", value: "税率が10%と8%の複数でも消費税を正しく納めるため。税額などを書いた請求書・領収書（インボイス）をもとに計算する", sourceIds: ["nta-inv"] },
        { label: "買う側", value: "仕入税額控除を受けるには、原則として登録事業者からインボイスをもらって保存する", sourceIds: ["nta-inv"] },
        { label: "書類の名前", value: "請求書に限らず、決まった事項が書いてあれば領収書・納品書もインボイスになる", sourceIds: ["nta-inv"] },
      ],
    },
    {
      title: "売る側（お店）の決まり",
      rows: [
        { label: "出せる人", value: "インボイス発行事業者の登録を受けた事業者だけ", sourceIds: ["nta-inv"] },
        { label: "登録すると", value: "課税事業者として消費税の申告が必要になる", sourceIds: ["nta-inv"] },
        { label: "交付の義務", value: "取引相手（課税事業者）に求められたら交付し、写しを保存する", sourceIds: ["nta-inv"] },
        { label: "登録番号", value: "法人は「T」＋法人番号（13桁）。個人事業者などは「T」＋13桁（マイナンバーは使わない）。一度ついた番号は変えられない", sourceIds: ["nta-qa"] },
        { label: "記載事項", value: "相手の名前、売手の名前と登録番号、取引の日、内容（軽減税率の対象である旨）、税率ごとの合計と税率、税率ごとの消費税額", sourceIds: ["nta-inv"] },
        { label: "簡易インボイス", value: "小売業・飲食店業・タクシー業などは宛名を省き、税率か税額のどちらかだけでよい", sourceIds: ["nta-inv"] },
        { label: "少額の返品・値引き", value: "税込1万円未満なら返還インボイスを出さなくてよい（振込手数料を差し引かれた場合など）", sourceIds: ["nta-henkan"] },
      ],
    },
    {
      title: "特例・経過措置（期限つき）",
      rows: [
        { label: "2割特例", value: "インボイス登録で免税事業者から課税事業者になった事業者向けの特例。2026年9月30日が属する課税期間まで（法人も個人も）", sourceIds: ["nta-r8"] },
        { label: "3割特例（令和8年度改正）", value: "個人事業者だけ。令和9年分・令和10年分の申告で、納める税を売上税額の3割にできる（基準期間の課税売上1,000万円以下・登録していることなどが条件）。法人は使えない", sourceIds: ["nta-r8"] },
        { label: "免税事業者からの仕入れの控除", value: "2023年10月から3年間80% → 2026年10月から2年間70% → 2028年10月から2年間50% → 2030年10月から1年間30% → 2031年10月以降は0", sourceIds: ["nta-r8"] },
        { label: "控除の上限（令和8年度改正）", value: "1つの登録していない相手からの仕入れが年1億円を超えた分は、70%・50%・30%の控除を使えない（2026年10月1日以後に始まる課税期間から）", sourceIds: ["nta-r8"] },
        { label: "少額特例", value: "基準期間の課税売上1億円以下（または特定期間5,000万円以下）の事業者は、税込1万円未満の仕入れならインボイスなしで帳簿だけで控除できる。2023年10月1日〜2029年9月30日", sourceIds: ["nta-shogaku", "nta-r8"] },
      ],
    },
    {
      title: "簡易課税（みなし仕入率）",
      rows: [
        { label: "使える事業者", value: "届出をした課税事業者で、基準期間の課税売上高が5,000万円以下", sourceIds: ["nta-r8"] },
        { label: "小売業（第2種）", value: "80%", sourceIds: ["nta-r8"] },
        { label: "飲食店業など（第4種）", value: "60%", sourceIds: ["nta-r8"] },
        { label: "サービス業など（第5種・飲食店業を除く）", value: "50%", sourceIds: ["nta-r8"] },
        { label: "続ける期間", value: "選んだら原則2年間は続ける", sourceIds: ["nta-r8"] },
      ],
    },
    {
      title: "補助金",
      rows: [
        { label: "小規模事業者持続化補助金のインボイス特例", value: "免税事業者のうちインボイス登録をした事業者は、補助上限（50万円）に50万円上乗せ。補助率2/3", sourceIds: ["nta-inv"] },
        { label: "デジタル化・AI導入補助金", value: "インボイス対応のソフト・レジ・PCなどの導入を支援（レジ・券売機は〜20万円、補助率1/2）", sourceIds: ["nta-inv"] },
      ],
    },
  ],
  toConfirm: [
    "お店が登録するか・どの計算方法が得か：売上や取引先でお店ごとに違うので、税理士や税務署で確かめる（営業が判断を言い切らない）。",
    "2027年4月からの飲食料品の税率引き下げ（予定）と申告の特例：国税庁は「法案が成立した場合」としているので、特設サイトで最新を確かめる。",
    "補助金の公募時期・締め切り：国税庁のページに記載なし。事務局の公式で確かめる。",
  ],
  sources: [
    { id: "nta-inv", label: "国税庁 インボイス制度について", url: "https://www.nta.go.jp/taxes/shiraberu/zeimokubetsu/shohi/keigenzeiritsu/invoice_about.htm", checkedDate: "2026-12-15" },
    { id: "nta-r8", label: "国税庁 令和8年度税制改正特集（インボイス）", url: "https://www.nta.go.jp/taxes/shiraberu/zeimokubetsu/shohi/keigenzeiritsu/invoice-review/index.htm", checkedDate: "2026-12-15" },
    { id: "nta-qa", label: "国税庁 適格請求書等保存方式に関するQ&A（令和8年5月改訂）", url: "https://www.nta.go.jp/taxes/shiraberu/zeimokubetsu/shohi/keigenzeiritsu/pdf/qa/01-01.pdf", checkedDate: "2026-12-15" },
    { id: "nta-shogaku", label: "国税庁 少額特例の概要", url: "https://www.nta.go.jp/publication/pamph/shohi/kaisei/202304/02.htm", checkedDate: "2026-12-15" },
    { id: "nta-henkan", label: "国税庁 少額な返還インボイスの交付義務免除の概要", url: "https://www.nta.go.jp/publication/pamph/shohi/kaisei/202304/03.htm", checkedDate: "2026-12-15" },
  ],
};
