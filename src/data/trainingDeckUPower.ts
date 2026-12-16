// U-POWER（prod-3-1）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// 数字は U-POWER の公式サイト（サービス紹介・よくある質問・USENでんきのページ）と、
// そこに置かれた「USENでんき 低圧」の電気需給約款・重要事項説明書・料金表（PDF）で 2026-12-14 に確かめたもの。
// 注意：U-POWER には「U-POWER の法人向けプラン（供給は U-POWER GREEN MARKETING）」と、
// USEN のお客さま向けの「USENでんき（U-POWER が取次、供給は UPX）」があり、初期費用・契約期間・解約の条件が違う。
// 地域の大手電力・ほかの新電力の料金は公式で確かめていないので「要確認」。
// 2026-12-15：料金表［低圧］で USENでんき 低圧の対象が8エリア（東京電力・沖縄・離島は対象外）、U-POWER 低圧法人の約款で東京電力エリアが対象、
// 定義書【低圧法人】の単価、高圧の重要事項説明書で解約違約金の式を確かめた。
import type { TrainingDeck } from "./trainingDeckTypes";

const D = "2026-12-14";

export const UPOWER_DECK: TrainingDeck = {
  productId: "prod-3-1",
  sources: [
    { id: "up-svc", label: "U-POWER サービス紹介（法人様用・公式）", url: "https://u-power.jp/service/", checkedDate: D },
    { id: "up-faq", label: "U-POWER よくあるご質問（公式）", url: "https://u-power.jp/faq/", checkedDate: "2026-12-15" },
    { id: "up-usen", label: "USENでんき・USEN GAS 交付書面一覧（U-POWER 公式）", url: "https://u-power.jp/service/usendenki/", checkedDate: D },
    { id: "up-yakkan", label: "電気需給約款［USENでんき 低圧］2026年10月1日実施（公式PDF）", url: "https://u-power.jp/files/20261001_L19_v2.0.pdf", checkedDate: D },
    { id: "up-jusetsu", label: "重要事項説明書［USENでんき 低圧］2026年11月1日実施（公式PDF）", url: "https://u-power.jp/files/20261101_L20_v2.1.pdf", checkedDate: D },
    { id: "up-fee", label: "料金表［低圧］2026年11月1日改定（公式PDF）", url: "https://u-power.jp/files/20261101_L21_v2.0.pdf", checkedDate: D },
    { id: "uh-plus", label: "USEN光 plus 料金プラン（グリーンプラン・公式）", url: "https://usen-networks.ne.jp/hikariplus/", checkedDate: D },
    { id: "up-terms", label: "U-POWER 重要事項説明書・約款の一覧（公式）", url: "https://u-power.jp/terms/", checkedDate: "2026-12-15" },
    { id: "up-l-yakkan", label: "電気需給約款（低圧）U-POWER 法人 2026年7月1日（公式PDF）", url: "https://u-power.jp/files/20260701_yakkan_low_L7_Ver.2.1.0.pdf", checkedDate: "2026-12-15" },
    { id: "up-l-teigi", label: "電気料金種別定義書【低圧法人】2026年11月1日（公式PDF）", url: "https://u-power.jp/files/20261101_L12_v2.3.pdf", checkedDate: "2026-12-15" },
    { id: "up-h-fix", label: "重要事項説明書 高圧・特別高圧【固定プラン】2026年4月1日（公式PDF）", url: "https://u-power.jp/files/20260401_guide_fix_high_upw.pdf", checkedDate: "2026-12-15" },
    { id: "up-h-mkt", label: "重要事項説明書 高圧・特別高圧【市場連動プラン】2026年4月1日（公式PDF）", url: "https://u-power.jp/files/20260401_upw_mkt_guide_high.pdf", checkedDate: "2026-12-15" },
    { id: "up-h-cf", label: "重要事項説明書 高圧・特別高圧【上限付き市場連動プランC&F】2026年6月1日（公式PDF）", url: "https://u-power.jp/files/20260601_guide_mktCF_high_upw.pdf", checkedDate: "2026-12-15" },
  ],
  summary: [
    "電気の通り道（電線・メーター）は今のまま。変わるのは==契約先と料金==だけ。",
    "U-POWER の法人プランと USENでんき では、初期費用・契約期間・解約の条件が違う。==どちらの契約か==を先に決める。",
    "提案は必ず==検針票==から。燃料費・市場価格の調整額には上限がないので「必ず安くなる」とは言わない。",
  ],
  toConfirm: [
    "USENでんきでの申込から切り替わるまでの日数（重要事項説明書は「需給契約のとおり・別途協議」。公式に記載なし）",
    "USEN光 plus グリーンプランの「U-POWER ご契約者」に、USENでんきの契約が入るか（公式に記載なし）",
    "高圧（USENでんき［高圧］・U-POWER 高圧）の単価と、上限付市場連動C&F の上限・下限の単価（どれも契約ごとに決める＝見積）",
    "地域の大手電力の標準プラン・エネパルなどほかの新電力の単価（今回は公式で確かめていない）",
  ],
  checklist: [
    { id: "overview", label: "U-POWER を「電線はそのまま、契約先と料金だけ変わる電気」と一言で言える", chapterId: "up-overview" },
    { id: "fit", label: "対象エリア・低圧か高圧か・ビル一括受電でないかを確かめた", chapterId: "up-fit" },
    { id: "price", label: "初回事務手数料・単価・調整額のしくみと、契約による条件の違いを説明できる", chapterId: "up-plans" },
    { id: "flow", label: "検針票を預かってから切り替わるまでの流れと、準備するものを案内した", chapterId: "up-apply" },
    { id: "cautions", label: "言ってはいけないこと（必ず安くなる・停電が減る など）を避けた", chapterId: "up-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "up-objections" },
  ],
  chapters: [
    // ===== 1 概要（どちらにも） =====
    {
      id: "up-overview",
      audience: "both",
      kind: "overview",
      title: "U-POWER をひと目で",
      shortLabel: "概要",
      conclusion: "電線やメーターはそのままで、電気の契約先と料金だけを U-POWER（USENでんき）に切り替える店舗向けの電気",
      keep: { kinds: ["overview"] },
      blocks: [
        {
          type: "kpis",
          items: [
            { value: "3,850", unit: "円", label: "USENでんき 低圧の初回事務手数料（税込）", note: "プランを初めて使うときだけ", sourceIds: ["up-jusetsu"] },
            { value: "1", unit: "年", label: "USENでんき 低圧の契約期間", note: "申し出がなければ1年ごとに同じ条件で更新", sourceIds: ["up-jusetsu"] },
            { value: "8", unit: "エリア", label: "USENでんき 低圧の適用地域", note: "北海道・東北・中部・北陸・関西・中国・四国・九州（離島を除く）", sourceIds: ["up-yakkan"] },
          ],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんなサービス？",
              items: [
                "U-NEXT HOLDINGS グループの U-POWER が扱う、お店・会社向けの電気",
                "USENでんきは、店舗BGMの USEN のお客さまとのつながりから生まれた電気。U-POWER が取次ぎ、子会社の UPX が電気を供給する",
                "U-POWER の法人向けプランは、子会社の U-POWER GREEN MARKETING が電気を供給する",
                "電気を届ける電線・メーターは、今までどおり地域の送配電会社（関西電力送配電など）のものを使う",
                "料金のお知らせは紙では届かず、電子（マイページなど）で確かめる",
              ],
              sourceIds: ["up-svc", "up-usen", "up-jusetsu", "up-faq"],
            },
          ],
          right: [
            {
              type: "cards",
              title: "切り替えで変わること・変わらないこと",
              items: [
                { icon: "check", title: "変わらない", body: "電線・メーター・電気の届き方。停電のときの連絡先も地域の送配電会社のまま", sourceIds: ["up-jusetsu", "up-faq"] },
                { icon: "yen", title: "変わる", body: "電気の契約先・単価・請求のしかた（毎月の案内は電子で届く）", sourceIds: ["up-jusetsu", "up-faq"] },
                { icon: "doc", title: "先に見るもの", body: "今の検針票（契約種別・契約容量・使用量・請求額・供給地点特定番号）", sourceIds: ["up-jusetsu", "up-faq"] },
              ],
            },
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "このアプリでの「U-POWER」は、USEN のお客さま向けの USENでんき（U-POWER が取次・UPX が供給）を中心に説明する。U-POWER の法人向けプランとは条件が違うので、「プランと費用を比べる」の章の表で必ず見分ける。",
          sourceIds: ["up-usen", "up-svc"],
        },
      ],
    },

    // ===== 2 お店：切り替えから請求まで =====
    {
      id: "up-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "切り替えてから、毎月の請求が届くまで",
      shortLabel: "切替〜請求",
      conclusion: "お店がすることは申込だけ。切り替わったあとは、使った分を毎月電子で確かめて口座振替で払う",
      blocks: [
        {
          type: "steps",
          title: "切り替えの日まで",
          steps: [
            { title: "申込", body: "約款・料金表・重要事項説明書を確かめて申し込む。今の電力会社への解約の連絡は、ふつうは新しい会社の申込で進む", who: "お店" },
            { title: "検針日に切り替わる", body: "U-POWER のよくある質問では、次回か次々回の検針日に切り替わり、目安は1週間〜2か月程度", who: "U-POWER", days: "1週間〜2か月程度（USENでんきは要確認・公式に記載なし）" },
            { title: "前の会社の最後の請求", body: "使った期間は重ならないので二重には請求されない。切り替え前の期間の請求が、切り替えのあとに届くことはある", who: "前の電力会社" },
          ],
          sourceIds: ["up-faq", "up-jusetsu"],
        },
        {
          type: "steps",
          title: "毎月の支払い（USENでんき 低圧）",
          steps: [
            { title: "使用量を30分ごとに計る", body: "メーターで30分ごとに計った量を、1か月分足して料金を出す" },
            { title: "お知らせは電子で届く", body: "月々の料金・使用量のお知らせは電磁的方法で届く（郵送はしない）" },
            { title: "口座振替で払う", body: "原則は口座振替。振替日は検針日によって毎月12日か27日（土日祝は翌営業日）" },
            { title: "複数のお店はまとめて", body: "複数の場所を契約すると、請求をひとつにまとめる" },
          ],
          sourceIds: ["up-jusetsu"],
        },
        {
          type: "cards",
          title: "困ったときの連絡先",
          items: [
            { icon: "phone", title: "USENでんきの契約・料金", body: "USENエネルギーカスタマーセンター（9:00〜22:30・年中無休）", sourceIds: ["up-usen", "up-jusetsu"] },
            { icon: "phone", title: "U-POWER の法人プラン", body: "U-POWER カスタマーセンター（平日10時〜18時）。USENでんきとは窓口が違う", sourceIds: ["up-faq"] },
            { icon: "x", title: "停電", body: "近所も停電なら地域の送配電会社へ。自分の店だけならまず分電盤のブレーカーを確かめる", sourceIds: ["up-faq"] },
          ],
        },
      ],
    },

    // ===== 3 お店：費用の一覧 =====
    {
      id: "up-plans",
      audience: "store",
      kind: "plans",
      title: "かかる費用と料金のしくみ",
      shortLabel: "費用の一覧",
      conclusion: "最初にかかるのは初回事務手数料3,850円（税込）だけ。毎月は基本料金＋使った量の料金＋調整額",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "費用の一覧（USENでんき 低圧）",
          columns: ["項目", "内容"],
          rows: [
            { head: "初回事務手数料", cells: ["3,850円（税込）。プランを初めて使うときだけ"] },
            { head: "基本料金", cells: ["契約電力1kWあたりの単価（エリア・プランで違う）。まったく使わない月は半額"] },
            { head: "電力量料金", cells: ["使った量（kWh）× 単価。電灯プランは使った量の段階で単価が変わる"] },
            { head: "燃料費調整額", cells: ["燃料の値段で毎月上下する。上限はない"] },
            { head: "市場価格調整額", cells: ["日本卸電力取引所（JEPX）の価格で毎月上下する。上限はない"] },
            { head: "再エネ発電促進賦課金", cells: ["法律で決まった金額（どの電力会社でもかかる）"] },
            { head: "その他調整額", cells: ["容量拠出金に当たる分。1kWhあたり3円80銭（税込・約款の金額。毎月見直すことがある）"] },
            { head: "最低月額料金", cells: ["電灯プランなどで、基本料金と電力量料金の合計がこれより少ない月はこの金額"] },
            { head: "支払い", cells: ["原則口座振替。払い込みにするときの費用はお店の負担"] },
          ],
          checked: [{ label: "USENでんき 低圧", date: D }],
          sourceIds: ["up-jusetsu", "up-yakkan"],
          latestNotice: true,
          notes: ["燃料費調整額・市場価格調整額は、燃料やJEPXの価格が下がればマイナス（安くなる）、上がればプラス（高くなる）", "工事費負担金（送配電会社から工事の費用を請求されたとき）は、そのつどかかる"],
        },
        {
          type: "table",
          title: "電灯プランの単価（エリア別・税込）",
          lead: "お店の照明やコンセントなど、ふつうの電気の契約。北海道は300kWhでなく280kWhで段階が分かれる",
          columns: ["エリア", "基本料金（1kWあたり）", "〜300kWh（1kWhあたり）", "301kWh〜（1kWhあたり）", "最低月額料金"],
          rows: [
            { head: "北海道", cells: ["575円30銭", "37円03銭", "40円67銭", "342円29銭"] },
            { head: "東北", cells: ["422円40銭", "34円53銭", "39円73銭", "346円71銭"] },
            { head: "中部", cells: ["489円01銭", "23円96銭", "26円32銭", "266円06銭"] },
            { head: "北陸", cells: ["302円50銭", "29円69銭", "32円21銭", "259円06銭"] },
            { head: "関西", cells: ["490円88銭", "24円03銭", "23円63銭", "433円41銭"] },
            { head: "中国", cells: ["644円22銭", "34円14銭", "37円34銭", "712円67銭"] },
            { head: "四国", cells: ["677円60銭", "31円20銭", "35円25銭", "667円00銭"] },
            { head: "九州", cells: ["487円23銭", "21円46銭", "23円84銭", "334円26銭"] },
          ],
          checked: [{ label: "料金表［低圧］2026年11月1日改定", date: D }],
          sourceIds: ["up-fee"],
          latestNotice: true,
          notes: ["燃料費調整額・市場価格調整額・再エネ賦課金・その他調整額は別にかかる", "この料金表の対象は北海道・東北・中部・北陸・関西・中国・四国・九州の8エリア。東京電力エリア・沖縄・離島は対象外（関東などは U-POWER の低圧法人プランで見積もる）"],
        },
        {
          type: "table",
          title: "動力プランの単価（エリア別・税込）",
          lead: "業務用の冷蔵庫・エアコン・厨房機器など、200Vの動力の契約。夏季は7月1日〜9月30日",
          columns: ["エリア", "基本料金（1kWあたり）", "夏季（1kWhあたり）", "その他季（1kWhあたり）"],
          rows: [
            { head: "北海道", cells: ["1,624円68銭", "26円84銭", "26円84銭"] },
            { head: "東北", cells: ["1,352円16銭", "28円62銭", "27円17銭"] },
            { head: "中部", cells: ["1,274円19銭", "17円18銭", "15円63銭"] },
            { head: "北陸", cells: ["1,147円83銭", "21円82銭", "20円76銭"] },
            { head: "関西", cells: ["1,116円20銭", "14円77銭", "13円31銭"] },
            { head: "中国", cells: ["1,147円96銭", "27円36銭", "26円07銭"] },
            { head: "四国", cells: ["1,233円44銭", "26円56銭", "25円12銭"] },
            { head: "九州", cells: ["1,131円36銭", "17円29銭", "15円60銭"] },
          ],
          checked: [{ label: "料金表［低圧］2026年11月1日改定", date: D }],
          sourceIds: ["up-fee", "up-yakkan"],
          latestNotice: true,
          notes: ["動力プランは電灯プランとあわせて契約する。電灯フラットプランとあわせるときは低圧電力プラン（単価は料金表で確かめる）"],
        },
      ],
    },

    // ===== 4 お店：向いているお店・条件 =====
    {
      id: "up-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "向いているお店・切り替えの条件",
      shortLabel: "向いているお店",
      conclusion: "電気をたくさん使う低圧のお店で、自分で電力会社を選べる契約なら提案できる",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いているお店",
          items: [
            { icon: "store", title: "冷蔵庫・エアコン・厨房機器が多い", body: "動力（200V）と電灯の両方を使い、毎月の電気代が大きい飲食店", sourceIds: ["up-usen", "uh-plus", "up-svc"] },
            { icon: "doc", title: "何年も見直していない", body: "地域の電力会社の標準の契約のまま、一度も比べていないお店", sourceIds: ["up-usen", "uh-plus", "up-svc"] },
            { icon: "users", title: "USEN のサービスを使っている", body: "USEN MUSIC・USEN光 plus などと窓口をそろえたいお店。U-POWER の契約者は USEN光 plus のグリーンプランも使える", sourceIds: ["up-usen", "uh-plus", "up-svc"] },
            { icon: "shield", title: "環境への取り組みを見せたい", body: "U-POWER の法人プランには、再エネの割合を選べる GREEN のメニューがある", sourceIds: ["up-usen", "uh-plus", "up-svc"] },
          ],
        },
        {
          type: "cards",
          title: "合わない・先に確かめるお店",
          tone: "caution",
          items: [
            { icon: "store", title: "ビルで一括して電気を買っている", body: "検針票がビル管理会社から届くなら、テナントは電力会社を選べないことが多い", sourceIds: ["up-yakkan", "up-jusetsu", "up-faq"] },
            { icon: "map", title: "東京電力エリア・沖縄・離島", body: "USENでんき 低圧の料金表は対象外。東京電力エリア（関東・山梨・静岡の富士川以東）は U-POWER の低圧法人プランの適用地域に入っている。沖縄・離島はどちらも対象外", sourceIds: ["up-fee", "up-yakkan", "up-l-yakkan"] },
            { icon: "clock", title: "今の契約に縛りがある", body: "今の会社と1年未満・長期契約だと、前の会社から精算金を求められることがある", sourceIds: ["up-yakkan", "up-jusetsu", "up-faq"] },
            { icon: "x", title: "新しく電気を引く（低圧）", body: "U-POWER は低圧の新設工事での申込を受け付けていない", sourceIds: ["up-yakkan", "up-jusetsu", "up-faq"] },
          ],
        },
        {
          type: "points",
          title: "切り替えの条件（約款・重要事項説明書より）",
          items: [
            "低圧（標準電圧100V・200V）の契約。周波数は50Hz・60Hz",
            "適用地域は北海道・東北・中部・北陸・関西・中国・四国・九州エリア（離島を除く）",
            "電灯プランは送配電会社の電灯の送電サービスの対象で、U-POWER・UPX と話がまとまったお客さま",
            "動力プランは電灯プランとあわせて契約するお客さま、低圧電力プランは電灯フラットプランとあわせて契約するお客さま",
            "今の会社でもらっている割引は、切り替えたあと使えなくなる。あとで戻っても同じ割引が使えるとは限らない",
          ],
          sourceIds: ["up-yakkan", "up-jusetsu"],
        },
      ],
    },

    // ===== 5 お店：申込から切り替えまで =====
    {
      id: "up-apply",
      audience: "store",
      kind: "flow",
      title: "申込から切り替わるまで",
      shortLabel: "申込〜切替",
      conclusion: "検針票を預かって比べ、条件を説明してから申込。切り替えは検針日に自動で進み、工事は原則いらない",
      keep: { kinds: ["flow"] },
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "検針票を預かる", body: "直近の検針票（できれば1年分）を写真で預かる。契約種別・契約容量・使用量・請求額・供給地点特定番号を見る", who: "営業・お店" },
            { title: "契約の名義を確かめる", body: "検針票の発行元が電力会社か、ビル管理会社か。ビルの一括受電なら切り替えられない", who: "営業" },
            { title: "契約種別と比べる", body: "電灯・電灯フラット・動力・低圧電力のどれが合うかを決め、同じ使用量で今の請求と比べる", who: "営業" },
            { title: "条件を説明して申込", body: "初回事務手数料・契約期間（1年の自動更新）・途中でやめるときの決まり・調整額に上限がないことを説明", who: "営業・お店" },
            { title: "検針日に切り替わる", body: "送配電会社の手続きで切り替わる。工事は原則いらない", who: "UPX・送配電会社", days: "要確認（公式に記載なし）" },
          ],
          note: "U-POWER のよくある質問では「1週間〜2か月程度」。USENでんきの重要事項説明書では需給開始日は「需給契約のとおり・別途協議」なので、申込のときに確かめる",
          sourceIds: ["up-jusetsu", "up-faq"],
        },
        {
          type: "points",
          title: "準備するもの",
          items: [
            "直近の検針票（お客さま番号・供給地点特定番号・契約種別・契約容量が分かるもの）",
            "契約する名義（法人名か個人事業主名）と、電気を使う場所の住所",
            "口座振替の口座の情報",
            "料金の案内を受け取るメールアドレス（紙では届かない）",
            "今の電力会社との契約期間（1年未満や長期の契約なら精算金がかかることがある）",
          ],
          sourceIds: ["up-jusetsu", "up-faq"],
        },
        {
          type: "note",
          tone: "warning",
          body: "訪問・電話での契約で特定商取引法が当てはまるときは、書面を受け取った日から8日を過ぎるまで書面でクーリング・オフができる。その場合、電気が止まらないよう先に別の電力会社と契約してもらう必要がある。",
          sourceIds: ["up-jusetsu"],
        },
      ],
    },

    // ===== 6 プラン・費用の比較（どちらにも） =====
    {
      id: "up-plan-compare",
      audience: "both",
      kind: "plan_compare",
      title: "プランと契約の条件を比べる",
      shortLabel: "プラン・条件の比較",
      conclusion: "USENでんきは契約種別を、U-POWER の法人プランは料金の決まり方を選ぶ。初期費用と解約の条件が違う",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        {
          type: "table",
          title: "USENでんき 低圧の契約種別",
          columns: ["契約種別", "どんな電気", "あわせ方・エリア"],
          rows: [
            { head: "電灯プラン", cells: ["照明・コンセントなどの電気。契約電力は30分ごとの使用量の最大値から決まる", "全エリア"] },
            { head: "電灯フラットプラン", cells: ["照明・コンセントなどの電気。契約電力は機器の内容や今の契約をもとに決める", "全エリア（S・A・N の種類もある）"] },
            { head: "電灯フラットプランA", cells: ["最初の15kWh（四国は11kWh）までは最低料金", "関西・中国・四国"] },
            { head: "電灯フラットプランN", cells: ["エリアごとに段階や季節で単価が違う", "中部・関西・東北・九州"] },
            { head: "動力プラン", cells: ["業務用の冷蔵庫・エアコンなど動力（200V）", "電灯プランとあわせて契約"] },
            { head: "低圧電力プラン", cells: ["業務用の冷蔵庫・エアコンなど動力（200V）", "電灯フラットプランとあわせて契約"] },
          ],
          checked: [{ label: "USENでんき 低圧", date: D }],
          sourceIds: ["up-yakkan", "up-fee", "up-jusetsu"],
        },
        {
          type: "table",
          title: "U-POWER の法人プラン（料金の決まり方）",
          lead: "高圧のメニュー。単価や上限・下限は契約ごとに決める（見積もり）。低圧の法人プランは下の表のとおり単価が公開されている",
          columns: ["プラン", "しくみ", "向いているお店", "気をつけること"],
          rows: [
            { head: "市場連動型", cells: ["JEPX の市場価格で調達した分に手数料を足す。それ以外は原価", "使い方を工夫でき、安い時間に使えるお店", "夏・冬など需要の多い時期は市場価格が上がる影響を受ける"] },
            { head: "固定料金型", cells: ["電力量の単価が決まっている（燃料費などの毎月の調整はある）", "夜も使う・見通しを立てたいお店", "単価は固定でも、調整額で毎月変わる"] },
            { head: "スタンダード", cells: ["基本料金と電力量の単価が一律で決まっている", "値動きを抑えて安定して使いたいお店", "市場価格の影響は、U-POWER の市場から買う割合の分だけ"] },
            { head: "上限付市場連動C&F／プレミアムGREEN10", cells: ["月の平均市場価格が上限を超える（下限を下回る）と、その月は全部固定単価", "市場連動のよさを残しつつ値上がりが心配なお店", "上限・下限の単価は需給契約で決める（見積もりで確かめる）"] },
          ],
          checked: [{ label: "U-POWER", date: D }, { label: "U-POWER 高圧の重要事項説明書", date: "2026-12-15" }],
          sourceIds: ["up-svc", "up-terms", "up-h-cf"],
        },
        {
          type: "table",
          title: "U-POWER 低圧法人プランの単価（東京電力エリア・税込）",
          lead: "USENでんき 低圧が対象外の東京電力エリアの例。ほかのエリアの単価も料金種別定義書に載っている",
          columns: ["契約", "料金", "単価"],
          rows: [
            { head: "電灯（アンペア・kVA・kW 契約）", cells: ["基本料金（10A・1kVA・1kWあたり）", "361.03円"] },
            { head: "電灯", cells: ["〜120kWh（1kWhあたり）", "29.80円"] },
            { head: "電灯", cells: ["120kWh超〜300kWh（1kWhあたり）", "36.40円"] },
            { head: "電灯", cells: ["300kWh超（1kWhあたり）", "40.49円"] },
            { head: "動力（kW 契約）", cells: ["基本料金（1kWあたり）", "1,156.66円"] },
            { head: "動力", cells: ["夏季／その他季（1kWhあたり）", "27.14円／25.57円"] },
          ],
          checked: [{ label: "電気料金種別定義書【低圧法人】2026年11月1日", date: "2026-12-15" }],
          sourceIds: ["up-l-teigi"],
          latestNotice: true,
          notes: ["ほかに市場調整額（平均市場価格と基準市場価格19.03円の差×市場係数1.07。上限なし）・非化石証書費・その他調整額・再エネ賦課金がかかる", "使わなかった月の基本料金は半額。法人か、事業のために使う個人事業主だけが使える", "最低利用期間は使い始めた最初の検針月から35か月後まで（その後3年ごとに自動更新）。更新月とその翌月以外の解約は9,800円（不課税）"],
        },
        {
          type: "table",
          title: "契約の条件：USENでんき 低圧 と U-POWER 低圧",
          columns: ["項目", "USENでんき 低圧", "U-POWER（法人・低圧）"],
          rows: [
            { head: "電気の供給", cells: ["UPX（U-POWER が取次ぎ）", "U-POWER GREEN MARKETING（U-POWER が取次ぎ）"] },
            { head: "最初の費用", cells: ["初回事務手数料 3,850円（税込）", { text: "事務手数料などの初期費用なし", tone: "good" }] },
            { head: "契約期間", cells: ["1年（1年ごとに自動更新）", "3年（契約満了月とその翌月末までの解約は違約金なし）"] },
            { head: "途中でやめるとき", cells: ["原則できない。3か月前までに書面で知らせ、合意すれば可", "契約単位で解約違約金 9,800円（非課税。公式のよくある質問）"] },
            { head: "問い合わせ", cells: ["USENエネルギーカスタマーセンター 9:00〜22:30（年中無休）", "U-POWER カスタマーセンター 平日10時〜18時"] },
          ],
          highlightCol: 1,
          checked: [
            { label: "USENでんき", date: D },
            { label: "U-POWER", date: "2026-12-15" },
          ],
          latestNotice: true,
          notes: ["U-POWER 高圧（固定プラン・市場連動プラン）は、契約期間の途中でやめると「それまでの料金の合計÷料金を計算した月数×残りの期間×20%」の解約違約金。高圧の単価は見積もり", "どちらの契約で申し込むかで書類が違う。申込書の会社名を必ず確かめる"],
          sourceIds: ["up-jusetsu", "up-yakkan", "up-faq", "up-svc", "up-h-fix", "up-h-mkt", "up-l-teigi"],
        },
        {
          type: "table",
          title: "U-POWER の GREEN メニュー（再エネの割合）",
          columns: ["メニュー", "低圧", "高圧"],
          rows: [
            { head: "GREEN10", cells: ["使った量の10%分の FIT 非化石証書を買う計画", "同じ"] },
            { head: "GREEN50", cells: ["使った量の50%分の証書を買う計画", { text: "なし", tone: "muted" }] },
            { head: "GREEN100", cells: ["証書を買って実質100%にする計画", "トラッキング付きの証書で RE100 の基準（2022年12月 バージョン4.1）を満たす"] },
          ],
          checked: [{ label: "U-POWER", date: D }],
          sourceIds: ["up-svc"],
          latestNotice: true,
          notes: ["証書は市場から買うので、十分な量を買えないこともある。実績は年度ごとに報告される"],
        },
      ],
    },

    // ===== 7 他との比較（どちらにも） =====
    {
      id: "up-compare",
      audience: "both",
      kind: "comparison",
      title: "今の電力会社・ほかの新電力と比べる",
      shortLabel: "他社との比較",
      conclusion: "電気の質は同じなので、同じ使用量での総額と、契約の条件・窓口の違いで比べる",
      keep: { kinds: ["comparison"] },
      blocks: [
        {
          type: "table",
          title: "USENでんき・地域の電力会社・ほかの新電力",
          columns: ["項目", "USENでんき", "地域の電力会社（標準の契約）", "ほかの新電力（エネパルなど）"],
          rows: [
            { head: "電線・メーター・停電", cells: ["地域の送配電会社のまま", "地域の送配電会社", "地域の送配電会社のまま"] },
            { head: "単価", cells: ["料金表で公開（エリア・プラン別）", { text: "要確認", tone: "check" }, { text: "要確認", tone: "check" }] },
            { head: "調整額", cells: ["燃料費調整額＋市場価格調整額（上限なし）＋その他調整額", { text: "要確認", tone: "check" }, { text: "要確認", tone: "check" }] },
            { head: "契約期間・解約", cells: ["1年の自動更新。途中は3か月前の書面＋合意", { text: "要確認", tone: "check" }, { text: "要確認", tone: "check" }] },
            { head: "セットで安くなるもの", cells: ["U-POWER 契約者は USEN光 plus グリーンプラン（ファミリー月4,180円・マンション月3,080円、税込）", { text: "要確認", tone: "check" }, { text: "要確認", tone: "check" }] },
          ],
          highlightCol: 1,
          checked: [{ label: "USENでんき・USEN光 plus", date: D }],
          sourceIds: ["up-jusetsu", "up-fee", "uh-plus"],
          latestNotice: true,
          notes: ["地域の電力会社・ほかの新電力は公式で確かめていないので数字を入れていない。比べるときはお店の検針票と、相手の公式の料金表で", "USEN光 plus グリーンプランを USENでんきの契約で使えるかは要確認（公式に記載なし）"],
        },
        {
          type: "points",
          title: "比べ方のコツ",
          items: [
            "単価だけで比べない。基本料金・段階ごとの単価・調整額・賦課金を足した「同じ月の総額」で比べる",
            "夏と冬で使う量が変わるので、できれば12か月分の検針票で比べる",
            "動力の契約があるお店は、動力と電灯をそれぞれ比べる（動力は夏季とその他季で単価が違う）",
            "今の会社の割引・ポイントは切り替えると使えなくなる。その分も差し引いて伝える",
          ],
          sourceIds: ["up-fee", "up-jusetsu"],
        },
        {
          type: "note",
          tone: "info",
          body: "「どこが安いか」の言い切りではなく、このお店の使い方で総額がどう変わるか、窓口や請求がまとまるかで話す。",
        },
      ],
    },

    // ===== 8 強み（どちらにも） =====
    {
      id: "up-strengths",
      audience: "both",
      kind: "strengths",
      title: "U-POWER（USENでんき）の強み",
      shortLabel: "強み",
      conclusion: "工事なしで電気の質はそのまま。USEN のサービスとそろえられ、使い方に合う契約を選べる",
      blocks: [
        {
          type: "strengths",
          items: [
            {
              what: "電気の質はそのまま",
              why: "電気は今までどおり地域の送配電会社の電線・メーターで届く。変わるのは契約先と料金",
              pitch: "「電線は今のままなので、電気が弱くなったり停電が増えたりはしません」",
              evidence: "電気需給約款（送配電会社の託送供給等約款にもとづいて供給）、よくある質問（停電の連絡先は送配電会社）",
              sourceIds: ["up-yakkan", "up-faq"],
            },
            {
              what: "USEN光 plus がおトクになる",
              why: "U-POWER の契約者は、USEN光 plus のグリーンプラン（にねん割でファミリー月4,180円・マンション月3,080円、税込）を使える",
              pitch: "「電気と一緒に、お店の光回線の月額も下げられるかもしれません」",
              evidence: "USEN光 plus 公式の料金プラン（新電力（U-POWER）ご契約者専用プラン）",
              sourceIds: ["uh-plus"],
            },
            {
              what: "お店の使い方に合う契約を選べる",
              why: "電灯・電灯フラット・動力・低圧電力の契約種別があり、エリアごとの単価が料金表で公開されている",
              pitch: "「動力と電灯の検針票を見て、合う組み合わせをお出しします」",
              evidence: "料金表［低圧］（2026年11月1日改定）、電気需給約款",
              sourceIds: ["up-fee", "up-yakkan"],
            },
            {
              what: "窓口が年中無休",
              why: "USENでんきの問い合わせは USENエネルギーカスタマーセンターで、9:00〜22:30・年中無休",
              pitch: "「お店が閉まったあとの時間でも問い合わせできます」",
              evidence: "USENでんき・USEN GAS のページ、重要事項説明書",
              sourceIds: ["up-usen", "up-jusetsu"],
            },
            {
              what: "環境への取り組みを選べる",
              why: "U-POWER の法人プランには再エネの割合を選べる GREEN10・GREEN50・GREEN100 がある",
              pitch: "「お店の環境への取り組みとして、再エネの割合を選べるメニューもあります」",
              evidence: "サービス紹介（法人様用）の料金プラン",
              sourceIds: ["up-svc"],
            },
          ],
        },
      ],
    },

    // ===== 9 営業：商談の流れ =====
    {
      id: "up-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "検針票を見せてもらうことがゴール。比べてから、条件をそろえて説明する",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "最初の一言", body: "電気代の悩みを聞き、検針票を見せてもらう許可をもらう", say: "「電気代、去年と比べてどうですか？検針票を1枚だけ見せていただければ、比べてみます」" },
            { title: "契約を確かめる", body: "発行元（電力会社かビル管理会社か）・エリア・低圧か高圧か・動力があるか", say: "「この請求書はどちらから届いていますか？」" },
            { title: "悩みを聞く", body: "夏の電気代・冷蔵庫やエアコンの台数・営業時間・USEN のサービスの利用", say: "「夏と冬で、どれくらい電気代が変わりますか？」" },
            { title: "比べて見せる", body: "同じ使用量で総額を比べ、調整額に上限がないことも見せる", say: "「この使い方だと、この月はこう変わります。調整額は毎月変わるので目安です」" },
            { title: "条件の説明と申込", body: "初回事務手数料・1年の自動更新・途中でやめるときの決まり・電子のお知らせ", say: "「契約は1年ごとの自動更新です。やめるときの決まりも先にお伝えしますね」" },
          ],
        },
      ],
    },

    // ===== 10 営業：場面ごとの一言 =====
    {
      id: "up-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "電気の質は変わらないことを先に言い、数字は検針票と料金表を見せながら話す",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "電気代の話を切り出す", line: "「冷蔵庫やエアコンが多いお店ほど、電気の契約を見直す余地があります。検針票を見せていただけますか？」", point: "最初から「安くなります」とは言わない" },
            { scene: "停電が心配と言われた", line: "「電線とメーターは今のままです。停電のときの連絡先も、今と同じ地域の送配電会社です」", point: "変わるのは契約先と料金だけと伝える" },
            { scene: "USEN を使っているお店", line: "「USEN のサービスをお使いなら、電気もそろえると窓口がまとまります。光回線のグリーンプランもあります」", point: "グリーンプランの条件（U-POWER 契約者）を添える" },
            { scene: "料金の上がり下がりを聞かれた", line: "「燃料や市場の価格で毎月の調整額が変わります。上限はないので、試算は目安としてご覧ください」", point: "上限がないことを隠さない" },
            { scene: "契約期間を聞かれた", line: "「USENでんきは1年ごとの自動更新です。途中でやめるときは3か月前までに書面でのご相談になります」", point: "法人プランとの違いを混ぜない" },
            { scene: "締め", line: "「検針票の写真と、口座とメールアドレスがあれば申込を進められます」", point: "準備するもののリストを一緒に見る" },
          ],
        },
      ],
    },

    // ===== 11 営業：断り文句と返し方 =====
    {
      id: "up-objections",
      audience: "sales",
      kind: "objections",
      title: "断り文句と返し方",
      shortLabel: "断り文句",
      conclusion: "否定せずに受け止め、約款・料金表の事実で返す。分からないことはその場で約束しない",
      keep: { kinds: ["objections"] },
      blocks: [
        {
          type: "objections",
          items: [
            {
              say: "新電力にすると停電しやすくなりませんか？",
              answer: "電気は今と同じ地域の送配電会社の電線で届きます。停電のときの連絡先も同じです。変わるのは契約先と料金だけです。",
              check: "停電時の連絡先（送配電会社）をその場で見せる",
              sourceIds: ["up-yakkan", "up-faq"],
            },
            {
              say: "本当に安くなるんですか？",
              answer: "検針票をもとに、同じ使用量で今と比べた金額をお出しします。燃料や市場の価格で調整額が変わるので、毎月同じだけ安くなるとはお約束できません。",
              check: "12か月分の検針票があるか",
              sourceIds: ["up-jusetsu", "up-fee"],
            },
            {
              say: "工事や立ち会いが面倒です。",
              answer: "切り替えは送配電会社の手続きで進み、工事は原則いりません。お店でしていただくのは申込だけです。",
              check: "低圧の新設工事は受け付けていない",
              sourceIds: ["up-faq"],
            },
            {
              say: "ビルに入っているので無理だと思う。",
              answer: "検針票の発行元を見せてください。電力会社から直接届いていれば切り替えられることがあります。ビル管理会社から届いている場合は、ビルでまとめて買っているので切り替えられません。",
              check: "検針票の発行元",
            },
            {
              say: "途中でやめるとお金がかかるんでしょう？",
              answer: "USENでんきは1年ごとの自動更新で、途中でやめるときは3か月前までに書面でご相談いただく決まりです。法人プランは条件が違うので、申込の前に書面でお見せします。",
              check: "どちらの契約で申し込むか",
              sourceIds: ["up-jusetsu", "up-faq"],
            },
            {
              say: "市場の価格が上がったら怖い。",
              answer: "USENでんき 低圧は市場価格調整額があり、上限はありません。U-POWER の低圧法人プランも市場調整額に上限はありません。高圧のお店なら、固定プランや上限付きの市場連動も見積もれます。",
              check: "低圧か高圧か。高圧の単価は見積もり",
              sourceIds: ["up-jusetsu", "up-svc", "up-l-teigi", "up-terms"],
            },
            {
              say: "今の電力会社の割引があるから。",
              answer: "その割引は切り替えると使えなくなります。割引の分も差し引いて、総額で比べてお見せします。",
              check: "今の割引の名前と金額",
              sourceIds: ["up-jusetsu"],
            },
            {
              say: "紙の検針票がないと困る。",
              answer: "お知らせは紙では届かず、電子で確かめる形です。請求書の PDF をダウンロードできます。",
              check: "メールアドレスを受け取れるか",
              sourceIds: ["up-jusetsu", "up-faq"],
            },
          ],
        },
      ],
    },

    // ===== 12 営業：言ってはいけないこと =====
    {
      id: "up-donts",
      audience: "sales",
      kind: "donts",
      title: "言ってはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "根拠のない言い切りと、契約の条件を混ぜた説明はしない",
      blocks: [
        {
          type: "donts",
          items: [
            { text: "「必ず安くなります」「一番安い電気です」", why: "調整額に上限がなく、他社の料金も確かめていない", instead: "「この検針票の使い方で比べると、この月はこう変わります（目安）」" },
            { text: "「停電が減ります」「電気が強くなります」", why: "電線・メーターは今と同じで、質は変わらない", instead: "「電気の質は今と同じです」" },
            { text: "「初期費用は0円です」とだけ言う", why: "USENでんき 低圧は初回事務手数料3,850円（税込）がかかる", instead: "どちらの契約かを決めてから、その契約の費用を言う" },
            { text: "「いつでも違約金なしでやめられます」", why: "USENでんきは途中の廃止が原則できず、法人プランは解約違約金がある", instead: "契約期間と、やめるときの決まりを書面で見せる" },
            { text: "「関東でも USENでんきに申し込めます」と言う", why: "USENでんき 低圧の料金表は東京電力エリアが対象外", instead: "「関東は U-POWER の低圧法人プランでお見積もりします」" },
            { text: "検針票をお店の許可なく持ち帰る・撮影する", why: "お客さま番号や住所が書かれた大事な書類", instead: "許可をもらってから写真を撮り、用が済んだら消すと伝える" },
          ],
        },
      ],
    },

    // ===== 13 営業：商談前の確認リスト =====
    {
      id: "up-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "エリア・契約の名義・検針票・どちらの契約で出すかを、行く前と商談中に確かめる",
      blocks: [
        {
          type: "checklist",
          groups: [
            {
              title: "行く前に",
              items: [
                "お店のエリア（東京電力エリア・沖縄・離島は USENでんき 低圧の対象外。東京電力エリアは U-POWER の低圧法人プラン）",
                "USEN のサービス（USEN MUSIC・USEN光 plus など）を使っているか",
                "最新の料金表・約款・重要事項説明書（公式の交付書面一覧）",
              ],
            },
            {
              title: "検針票で見ること",
              items: [
                "発行元（電力会社か、ビル管理会社か）",
                "契約種別（電灯・動力）と契約容量・契約電力",
                "月の使用量（kWh）と請求額。できれば12か月分",
                "供給地点特定番号・お客さま番号",
                "今の割引・契約期間（1年未満や長期契約か）",
              ],
            },
            {
              title: "説明すること",
              items: [
                "電気の質は変わらない（電線・メーターは今のまま）",
                "初回事務手数料3,850円（税込）（USENでんき 低圧）",
                "1年の自動更新と、途中でやめるときの決まり",
                "燃料費調整額・市場価格調整額に上限がないこと",
                "お知らせは電子で届く・支払いは口座振替",
                "クーリング・オフ（書面を受け取ってから8日）",
              ],
            },
            {
              title: "行く前に公式で最新を確認",
              items: ["料金表の単価", "その他調整額の単価", "USEN光 plus グリーンプランの条件"],
            },
          ],
        },
      ],
    },
  ],
};
