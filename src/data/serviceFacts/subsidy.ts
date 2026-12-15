import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "IT導入補助金は2026年から「デジタル化・AI導入補助金」。補助金は審査があり後払いで、全額は出ない。",
  groups: [
    {
      title: "デジタル化・AI導入補助金2026（旧 IT導入補助金）",
      rows: [
        { label: "名前", value: "「デジタル化・AI導入補助金」（旧：IT導入補助金）", sourceIds: ["it-top"] },
        { label: "目的", value: "中小企業・小規模事業者の生産性を上げるための IT ツール（ソフトウェア・サービスなど）の導入を支援", sourceIds: ["it-about"] },
        { label: "申しこみ方", value: "事務局に登録された「IT導入支援事業者」と組んで申請する", sourceIds: ["it-about"] },
        { label: "通常枠", value: "補助率1/2以内（最低賃金の条件を満たすと2/3以内）。補助額5万円以上150万円未満（1プロセス以上）、150万円以上450万円以下（4プロセス以上）", sourceIds: ["it-normal"] },
        { label: "インボイス枠（ソフト）", value: "会計・受発注・決済のどれかの機能を持つソフト。50万円以下の部分は3/4以内（小規模事業者は4/5以内）、50万円超〜350万円の部分は2/3以内", sourceIds: ["it-invoice"] },
        { label: "インボイス枠（機器）", value: "補助率1/2以内。PC・タブレット等は10万円以下、レジ・券売機等は20万円以下。機器だけの申請はできない", sourceIds: ["it-invoice"] },
        { label: "インボイス枠の締め切り", value: "最終の締め切りは2027年1月7日（木）17:00。交付決定は2027年2月17日の予定", sourceIds: ["it-invoice", "it-smart"] },
        { label: "スマートレジ類型・POSレジ類型", value: "事前着手制度として新しく作られた。2027年1月15日から受付開始の予定（公募要領は2026年12月18日公開予定）", sourceIds: ["it-smart"] },
        { label: "申請の前に必要なこと", value: "GビズIDプライム（発行までおおむね2週間）と、IPA の「SECURITY ACTION」の宣言（ID 発行までおおむね2〜3日）", sourceIds: ["it-measures"] },
      ],
    },
    {
      title: "小規模事業者持続化補助金（一般型 通常枠・第19回）",
      rows: [
        { label: "目的", value: "小規模事業者が自分で作った経営計画にもとづく販路開拓などの経費の一部を補助", sourceIds: ["jz-19"] },
        { label: "補助上限・補助率", value: "50万円・2/3（賃金引上げ特例のうち赤字の事業者は3/4）", sourceIds: ["jz-19"] },
        { label: "上限の上乗せ", value: "インボイス特例で50万円、賃金引上げ特例で150万円、両方で200万円上乗せ", sourceIds: ["jz-19"] },
        { label: "対象の経費", value: "機械装置等費・広報費・ウェブサイト関連費・展示会等出展費・旅費・新商品開発費・借料・委託・外注費", sourceIds: ["jz-19"] },
        { label: "ウェブサイト関連費の上限", value: "補助金の申請額の1/4（最大50万円）まで", sourceIds: ["jz-19"] },
        { label: "小規模事業者とは", value: "商業・サービス業（宿泊業・娯楽業を除く）は常時使用する従業員5人以下。宿泊業・娯楽業と製造業その他は20人以下", sourceIds: ["jz-19"] },
        { label: "第19回の日程", value: "申請受付2026年3月6日〜4月30日17:00（受付は終わっている）", sourceIds: ["jz-19"] },
        { label: "商工会・商工会議所", value: "地域の商工会・商工会議所の「事業支援計画書」の発行が必要", sourceIds: ["jz-19"] },
      ],
    },
    {
      title: "どの補助金にも共通の決まり",
      rows: [
        { label: "審査", value: "審査があり、不採択になることも、減額になることもある", sourceIds: ["jz-19"] },
        { label: "支払い", value: "自己負担が必要で、補助金は後払い", sourceIds: ["jz-19"] },
        { label: "交付決定まで", value: "採択の発表から交付決定までおおむね1〜2か月かかる場合がある", sourceIds: ["jz-19"] },
        { label: "高額なアドバイス料", value: "計画づくりの支援で、サービスの中身に見合わない高額な料金を求める業者に注意と公募要領に注記", sourceIds: ["jz-19"] },
        { label: "不正", value: "不正受給は交付決定の取り消し・返還命令。デジタル化・AI導入補助金は自主的な返還を受け付けている", sourceIds: ["jz-19", "it-top"] },
      ],
    },
  ],
  toConfirm: [
    "次の回の持続化補助金の日程・条件：第19回は受付を終えており、次の回は事務局の発表で確かめる。",
    "お店が対象になるか（業種・従業員数・最低賃金の条件など）：お店ごとに違うため、公募要領と商工会・商工会議所や IT導入支援事業者で確かめる。",
    "自治体（都道府県・市区町村）の補助金・上乗せ：地域ごとに違う。",
  ],
  sources: [
    { id: "it-top", label: "デジタル化・AI導入補助金2026 トップ（中小企業デジタル化・AI導入支援事業事務局）", url: "https://it-shien.smrj.go.jp/", checkedDate: "2026-12-15" },
    { id: "it-about", label: "デジタル化・AI導入補助金 制度概要（事務局）", url: "https://it-shien.smrj.go.jp/about/", checkedDate: "2026-12-15" },
    { id: "it-normal", label: "デジタル化・AI導入補助金2026 通常枠（事務局）", url: "https://it-shien.smrj.go.jp/applicant/subsidy/normal/", checkedDate: "2026-12-15" },
    { id: "it-invoice", label: "デジタル化・AI導入補助金2026 インボイス枠（インボイス対応類型）（事務局）", url: "https://it-shien.smrj.go.jp/applicant/subsidy/digitalbase/", checkedDate: "2026-12-15" },
    { id: "it-smart", label: "デジタル化・AI導入補助金2026 スマートレジ導入支援（事務局）", url: "https://it-shien.smrj.go.jp/smartregistersystem/", checkedDate: "2026-12-15" },
    { id: "it-measures", label: "デジタル化・AI導入補助金 申請を行う前に必要な手続き（事務局）", url: "https://it-shien.smrj.go.jp/applicant/measures/", checkedDate: "2026-12-15" },
    { id: "jz-19", label: "小規模事業者持続化補助金〈一般型 通常枠〉第19回 公募要領（商工会議所地区・事務局）", url: "https://r6.jizokukahojokin.info/doc/r6_koubover5_ip19.pdf", checkedDate: "2026-12-15" },
  ],
};
