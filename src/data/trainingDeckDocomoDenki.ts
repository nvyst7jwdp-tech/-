// ドコモ電気（prod-7-5）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// 数字はすべてドコモでんきの公式サイト・公式のお知らせ・重要事項説明書で 2026-12-14 に確かめたもの。
// 料金単価表の公式ページは画面で読み込む形のため、単価は重要事項説明書（東京電力エリア 2026年12月1日版）の料金表で確かめた（2026-12-15）。
// アルカナ おうちでんきの数字は、アルカナエナジーの公式サイト・重要事項説明（2026年10月10日版）で確かめたもの。
import type { TrainingDeck } from "./trainingDeckTypes";

const D = "2026-12-14";

export const DOCOMO_DENKI_DECK: TrainingDeck = {
  productId: "prod-7-5",
  sources: [
    { id: "ddk-top", label: "ドコモでんき 公式サイト（トップ）", url: "https://denki.docomo.ne.jp/", checkedDate: D },
    { id: "ddk-notice", label: "ドコモでんき お知らせ：dカード PLATINUM の還元率改定と対象プラン拡大（公式）", url: "https://denki.docomo.ne.jp/notice/detail/259.html", checkedDate: D },
    { id: "ddk-point", label: "ドコモでんき でんきとセットでおトクなサービス（公式）", url: "https://denki.docomo.ne.jp/service/point/", checkedDate: D },
    { id: "ddk-structure", label: "ドコモでんき 料金の仕組み（公式）", url: "https://denki.docomo.ne.jp/plan/structure/", checkedDate: D },
    { id: "ddk-price", label: "ドコモでんき 料金単価表（公式）", url: "https://denki.docomo.ne.jp/plan/price/", checkedDate: D },
    { id: "ddk-flow", label: "ドコモでんき お申込みの流れ（公式）", url: "https://denki.docomo.ne.jp/flow/", checkedDate: D },
    { id: "ddk-cancel", label: "ドコモでんき 解約をご検討中のお客さまへ（公式）", url: "https://denki.docomo.ne.jp/support/cancellation/", checkedDate: D },
    { id: "ddk-moving", label: "ドコモでんき 引っ越しのときは（公式）", url: "https://denki.docomo.ne.jp/support/moving/", checkedDate: D },
    { id: "ddk-area", label: "ドコモでんき 対応エリア（公式）", url: "https://denki.docomo.ne.jp/area/", checkedDate: D },
    { id: "ddk-terms", label: "ドコモでんき 供給約款・説明事項（公式）", url: "https://denki.docomo.ne.jp/terms/", checkedDate: D },
    {
      id: "ddk-imp",
      label: "ドコモでんき ご契約に関する重要事項説明書 東京電力エリア（公式・PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_kanto_2026_0521.pdf",
      checkedDate: D,
    },
    {
      id: "ddk-imp1201",
      label: "ドコモでんき ご契約に関する重要事項説明書 東京電力エリア 2026年12月1日版（公式・PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_kanto_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "ddk-imp-hokkaido",
      label: "ドコモでんき ご契約に関する重要事項説明書 北海道電力エリア 2026年12月1日版（公式・PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_hokkaido_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "ddk-imp-tohoku",
      label: "ドコモでんき ご契約に関する重要事項説明書 東北電力エリア 2026年12月1日版（公式・PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_tohoku_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "ddk-imp-chubu",
      label: "ドコモでんき ご契約に関する重要事項説明書 中部電力エリア 2026年12月1日版（公式・PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_chubu_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "ddk-imp-hokuriku",
      label: "ドコモでんき ご契約に関する重要事項説明書 北陸電力エリア 2026年12月1日版（公式・PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_hokuriku_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "ddk-imp-kansai",
      label: "ドコモでんき ご契約に関する重要事項説明書 関西電力エリア 2026年12月1日版（公式・PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_kansai_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "ddk-imp-chugoku",
      label: "ドコモでんき ご契約に関する重要事項説明書 中国電力エリア 2026年12月1日版（公式・PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_chugoku_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "ddk-imp-shikoku",
      label: "ドコモでんき ご契約に関する重要事項説明書 四国電力エリア 2026年12月1日版（公式・PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_shikoku_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "ddk-imp-kyushu",
      label: "ドコモでんき ご契約に関する重要事項説明書 九州電力エリア 2026年12月1日版（公式・PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_kyushu_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "ddk-kyokyu",
      label: "ドコモでんき 供給約款 2026年12月1日版（公式・PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_kyokyu_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "ddk-subsidy",
      label: "ドコモでんき 電気・ガス料金の補助金の解説（公式・2026年11月30日更新）",
      url: "https://denki.docomo.ne.jp/article/145_electricity_gas_subsidy_guide.html",
      checkedDate: "2026-12-15",
    },
    { id: "ar-top", label: "アルカナエナジー 公式サイト（料金プラン）", url: "https://arcana-energy.co.jp/", checkedDate: D },
    {
      id: "ar-imp",
      label: "アルカナエナジー ご契約に関わる重要事項（低圧）2026年10月10日版（公式・PDF）",
      url: "https://arcana-energy.co.jp/contract/ArcanaEnergy_ImportantInfo_Before_20261010_ja.pdf",
      checkedDate: D,
    },
  ],
  summary: [
    "電気代（税抜の基本料金＋電力量料金）100円ごとに==dポイント==がたまる、ドコモの家庭向けの電気。",
    "還元率は「ドコモ回線をペアにしているか」「dカードで払うか・どのdカードか」「エリア」で変わる。Green は Basic に==月500円==足すぶん還元率が高い。",
    "電気料金そのものは燃料費などで動く。「必ず安くなる」とは言わず、検針票と公式のシミュレーションで比べる。",
  ],
  toConfirm: [
    "個人名義でお店（事業用）の電気に使えるか（公式に記載なし。法人名義の申込は約款で「承諾しないことがある」）",
    "ドコモでんきでたまるdポイントが通常ポイントか期間・用途限定か（公式ページ・dポイント提供条件に記載なし）",
    "「電力市場連動単価」の毎月の値（市場の平均価格で月ごとに変わる。基準市場単価と市場調達比率は重要事項説明書にある）",
    "国の値引き（2027年2月使用分まで）のあとに延長があるか（公式に記載なし）",
  ],
  checklist: [
    { id: "overview", label: "ドコモでんきを「電気代でdポイントがたまる、ドコモの家庭向けの電気」と一言で言える", chapterId: "ddk-overview" },
    { id: "fit", label: "ドコモ回線・dカードの有無と、ビル一括受電・オール電化でないかを確かめた", chapterId: "ddk-fit" },
    { id: "price", label: "料金の4つの組み合わせと、Basic・Green の違い（月500円）を説明できる", chapterId: "ddk-cost" },
    { id: "flow", label: "申込の3つの手順と、検針票で見る5つの情報を案内した", chapterId: "ddk-apply" },
    { id: "cautions", label: "言ってはいけないこと（必ず安くなる・ポイントで電気代がタダ など）を避けた", chapterId: "ddk-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "ddk-objections" },
  ],
  chapters: [
    // ===== 1 概要（どちらにも） =====
    {
      id: "ddk-overview",
      audience: "both",
      kind: "overview",
      title: "ドコモでんきをひと目で",
      shortLabel: "概要",
      conclusion: "電気の品質はそのままで、毎月の電気代からdポイントがたまる、ドコモの家庭向けの電気",
      keep: { kinds: ["overview"] },
      blocks: [
        {
          type: "kpis",
          items: [
            { value: "100万", unit: "契約", label: "ドコモでんきの契約数", note: "2025年10月時点で突破と公式に記載", sourceIds: ["ddk-top"] },
            { value: "12", unit: "%", label: "Green の最大の還元率", note: "中部・関西・九州エリア、dカード PLATINUM で支払うなど条件あり", sourceIds: ["ddk-notice"] },
            { value: "500", unit: "円", label: "Green は Basic に月いくら足すか", note: "基本料金（または最低月額料金）に＋500円（税込）", sourceIds: ["ddk-top", "ddk-imp"] },
          ],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんなサービス？",
              items: [
                "NTTドコモが取次として売り、NTTアノードエナジーが電気を届ける「ドコモでんき」",
                "電気料金（税抜の基本料金・電力量料金）100円ごとに、契約の状態に応じてdポイントがたまる",
                "プランは2つ：ポイントがたまる「Basic」と、CO2排出量実質ゼロの電気を使う「Green」",
                "沖縄電力エリア全域と離島を除く全国で使える",
                "今と同じ送電網で届くので、電気の品質や停電のしやすさは地域の電力会社と同じ",
              ],
              sourceIds: ["ddk-top", "ddk-imp", "ddk-area"],
            },
          ],
          right: [
            {
              type: "points",
              title: "営業で押さえる3つのこと",
              items: [
                "ポイントがたまる対象は「基本料金（または最低料金）＋電力量料金」の税抜の金額。燃料費等調整額と再エネ賦課金は対象外",
                "dカードを持たず、dポイント利用者情報の登録もない人はポイントの対象外",
                "ドコモでんきの料金は、dカードで払っても「dカードの通常のポイント（税込100円につき1ポイント）」はつかない",
              ],
              sourceIds: ["ddk-top", "ddk-point"],
            },
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "ドコモでんきの小売電気事業者は NTTアノードエナジー株式会社（登録番号 A0653）、取次はNTTドコモ。資源エネルギー庁の省エネコミュニケーション・ランキング制度で星5（2025年度、電気）の評価を受けたと公式に書かれている。",
          sourceIds: ["ddk-top", "ddk-notice"],
        },
      ],
    },

    // ===== 2 お店：切り替えから毎月の請求まで =====
    {
      id: "ddk-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "申し込んでから、毎月ポイントがたまるまで",
      shortLabel: "切替〜毎月",
      conclusion: "申し込んだあとは待つだけ。今の電力会社への解約の連絡も、工事の立会いも原則いらない",
      blocks: [
        {
          type: "steps",
          title: "切り替えの流れ（今の住所のまま切り替える場合）",
          steps: [
            { title: "検針票を見る", body: "今の電力会社の検針票かマイページで、お客さま番号・供給地点特定番号などを確かめる", who: "お店", days: "その場" },
            { title: "申し込む", body: "Web・電話・ドコモショップで申し込む。Webは最短5分", who: "お店", days: "5分ほど" },
            { title: "切り替えの手続き", body: "今の電力会社の解約はドコモ側の手続きで進む。お店からの連絡はいらない", who: "ドコモ", days: "原則、申込日から10日以降に開始" },
            { title: "使い始め", body: "SMSで知らせが届いた日から使い始め。メーターが古い型ならスマートメーターに交換（立会いは原則不要）", who: "電力会社", days: "知らせのとおり" },
          ],
          note: "具体的な開始日は申込書などで知らせると重要事項説明書にある。申込の状況で日数がかかる場合がある",
          sourceIds: ["ddk-flow", "ddk-top", "ddk-imp"],
        },
        {
          type: "steps",
          title: "毎月の流れ",
          steps: [
            { title: "検針", body: "地域の送配電会社がメーターで使った量を測る（1か月単位）" },
            { title: "請求", body: "ドコモ回線がある人は携帯料金とまとめる「一括請求」か、電気だけの「個別請求」を選べる。回線がない人はクレジットカードか口座振替" },
            { title: "ポイント", body: "税抜の基本料金＋電力量料金100円ごとに、契約の状態に合った率でdポイントが進呈される" },
            { title: "確かめる", body: "マイページ・アプリで、毎月の料金・内訳・たまったdポイント・時間帯ごとの使用量を見られる" },
          ],
          sourceIds: ["ddk-flow", "ddk-top", "ddk-imp"],
        },
        {
          type: "cards",
          title: "お店にとって手間がないところ",
          items: [
            { icon: "phone", title: "解約の連絡はいらない", body: "今の電力会社への解約手続きはドコモ側で進む", sourceIds: ["ddk-flow"] },
            { icon: "shield", title: "工事の立会いは原則なし", body: "工事などの費用も原則無料（宅内の設備で工事が要る場合は別に費用がかかることがある）", sourceIds: ["ddk-top"] },
            { icon: "store", title: "来店しなくてよい", body: "Web・電話で手続きが終わる。ドコモショップでも申し込める", sourceIds: ["ddk-top", "ddk-imp"] },
            { icon: "map", title: "引っ越しても続けられる", body: "沖縄・離島を除けば、引っ越し先でも手続き1回で続けられる", sourceIds: ["ddk-cancel", "ddk-moving"] },
          ],
        },
      ],
    },

    // ===== 3 お店：料金のしくみ =====
    {
      id: "ddk-cost",
      audience: "store",
      kind: "plans",
      title: "料金のしくみと、2つのプラン",
      shortLabel: "料金のしくみ",
      conclusion: "電気料金は4つの組み合わせ。Green は Basic の基本料金に月500円（税込）足したプラン",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "電気料金を決める4つのもの",
          columns: ["項目", "中身", "ポイントの対象か"],
          rows: [
            { head: "①基本料金（または最低料金）", cells: ["契約の大きさ（アンペア・容量）で決まる月の金額。まったく使わない月は半額", { text: "対象（税抜）", tone: "good" }] },
            { head: "②電力量料金", cells: ["使った量（kWh）×単価。3段階で、使うほど単価が上がる", { text: "対象（税抜）", tone: "good" }] },
            { head: "③再エネ賦課金", cells: ["全国一律の単価×使った量", { text: "対象外", tone: "muted" }] },
            { head: "④燃料費等調整額", cells: ["燃料の値段や市場の値段で毎月変わる。2027年1月検針分から「電力市場連動」も入る", { text: "対象外", tone: "muted" }] },
          ],
          checked: [{ label: "ドコモでんき", date: D }],
          sourceIds: ["ddk-structure", "ddk-top"],
          notes: ["燃料費等調整額には、北海道・東北・中国・九州エリアだけ「離島ユニバーサルサービス調整」も入る"],
        },
        {
          type: "table",
          title: "Basic と Green",
          columns: ["項目", "Basic", "Green"],
          rows: [
            { head: "どんなプラン", cells: ["電気代に応じてdポイントがたまる", "CO2排出量実質ゼロの電気（LNG火力などに非化石証書を使う）"] },
            { head: "料金", cells: ["料金単価表のとおり", "Basic の基本料金（または最低月額料金）に＋500円（税込）"] },
            { head: "還元率の幅", cells: ["0.5%〜2%（全エリア共通）", "1%〜8%（北海道・東北・東京・北陸・中国・四国）／1%〜12%（中部・関西・九州）"] },
            { head: "公式が勧める人", cells: ["一人暮らし、dカードを持っている・検討中の人", "家族と住む人、dカード PLATINUM・GOLD・GOLD U を持っている・検討中の人"] },
            { head: "契約の種類", cells: ["Mプラン（契約アンペア10〜60A、従量電灯B相当）／Lプラン（6kVA以上50kVA未満、従量電灯C相当）", "同じ（Mプラン・Lプラン）"] },
          ],
          checked: [{ label: "ドコモでんき", date: D }],
          sourceIds: ["ddk-top", "ddk-notice", "ddk-price", "ddk-imp"],
          latestNotice: true,
          notes: ["関西・中国・四国エリアは基本料金ではなく「最低料金」（最初の15kWhまで、四国は11kWhまで）の形"],
        },
        {
          type: "table",
          title: "東京電力エリアの単価（2026年12月検針分から・税込）",
          lead: "重要事項説明書（2026年12月1日版）の料金表。ほかのエリアは次の表",
          columns: ["項目", "Mプラン（従量電灯B相当）", "Lプラン（従量電灯C相当）"],
          rows: [
            { head: "基本料金（Basic）", cells: ["10A 392円06銭／20A 784円12銭／30A 1,176円18銭／40A 1,568円24銭／60A 2,352円36銭", "1kVAあたり392円06銭"] },
            { head: "電力量料金（1kWh）", cells: ["120kWhまで29円85銭／300kWhまで36円45銭／それ以上40円54銭", "同じ"] },
            { head: "最低月額料金", cells: ["368円64銭", "—"] },
            { head: "Green", cells: ["Basic の基本料金（最低月額料金）に＋500円", "Basic の基本料金に＋500円"] },
          ],
          checked: [{ label: "ドコモでんき（重要事項説明書）", date: "2026-12-15" }],
          sourceIds: ["ddk-imp1201"],
          latestNotice: true,
          notes: [
            "このほかに燃料費等調整額と再エネ賦課金がかかる。2027年1月検針分から燃料費等調整額に「電力市場連動単価」が入る（基準市場単価は1月13円50銭・2月と3月14円00銭、市場調達比率は1月15%・2月21%・3月33%。上限はない）",
            "まったく使わない月は基本料金が半額",
          ],
        },
        {
          type: "table",
          title: "東京電力エリア以外の単価（2026年12月1日版・税込・Basic）",
          lead: "エリアごとの重要事項説明書（2026年12月1日版）の料金表。Green は基本料金（または最低料金・最低月額料金）に＋500円",
          columns: ["エリア", "Mプランの基本料金（または最低料金）", "Mプランの電力量料金（1kWh）", "Lプラン（1kVA・1kWh）"],
          rows: [
            { head: "北海道", cells: ["10Aあたり572円10銭（最低月額料金505円72銭）", "120kWhまで35円77銭／280kWhまで42円06銭／それ以上45円78銭", "基本料金572円10銭・電力量はMと同じ"] },
            { head: "東北", cells: ["10Aあたり410円71銭（最低月額料金389円24銭）", "120kWhまで31円01銭／300kWhまで37円76銭／それ以上41円71銭", "基本料金410円71銭・電力量はMと同じ"] },
            { head: "中部", cells: ["10Aあたり447円92銭（最低月額料金340円88銭）", "120kWhまで21円25銭／300kWhまで25円73銭／それ以上28円68銭", "基本料金447円92銭・電力量はMと同じ"] },
            { head: "北陸", cells: ["10Aあたり302円50銭（最低月額料金302円50銭）", "120kWhまで30円86銭／300kWhまで34円75銭／それ以上36円46銭", "基本料金302円50銭・電力量はMと同じ"] },
            { head: "関西", cells: ["最低料金763円81銭（15kWhまで）", "120kWhまで20円89銭／300kWhまで26円29銭／それ以上29円27銭", "基本料金497円82銭・120kWhまで18円49銭／300kWhまで21円70銭／それ以上24円20銭"] },
            { head: "中国", cells: ["最低料金983円37銭（15kWhまで）", "120kWhまで33円32銭／300kWhまで40円00銭／それ以上42円12銭", "基本料金476円18銭・120kWhまで30円63銭／300kWhまで36円72銭／それ以上38円59銭"] },
            { head: "四国", cells: ["最低料金953円13銭（11kWhまで）", "120kWhまで31円42銭／300kWhまで38円04銭／それ以上41円55銭", "基本料金444円88銭・120kWhまで28円02銭／300kWhまで33円55銭／それ以上36円47銭"] },
            { head: "九州", cells: ["10Aあたり441円69銭（最低月額料金397円58銭）", "120kWhまで18円33銭／300kWhまで23円93銭／それ以上26円93銭", "基本料金441円69銭・電力量はMと同じ"] },
          ],
          checked: [{ label: "ドコモでんき（エリアごとの重要事項説明書）", date: "2026-12-15" }],
          sourceIds: ["ddk-imp-hokkaido", "ddk-imp-tohoku", "ddk-imp-chubu", "ddk-imp-hokuriku", "ddk-imp-kansai", "ddk-imp-chugoku", "ddk-imp-shikoku", "ddk-imp-kyushu"],
          latestNotice: true,
          notes: [
            "Mプランは従量電灯B相当（関西・中国・四国は従量電灯A相当＝最低料金の形）。基本料金は10A・15A・20A・30A・40A・50A・60A で、10Aあたりの額×アンペア数",
            "関西・中国の電力量料金の1段目は15kWhをこえた分から、四国は11kWhをこえた分から",
            "このほかに燃料費等調整額と再エネ賦課金がかかる（北海道・東北・中国・九州は離島ユニバーサルサービス調整も入る）",
          ],
        },
        {
          type: "table",
          title: "国の値引き（電気・ガス料金の補助）",
          lead: "申請はいらず、自動で値引きされる。ドコモでんきは使った3か月後の請求に入る",
          columns: ["使った月", "低圧の電気の値引き（1kWh）", "ドコモでんきの請求"],
          rows: [
            { head: "2026年12月", cells: ["1.0円", "2027年3月"] },
            { head: "2027年1月", cells: ["4.5円", "2027年4月"] },
            { head: "2027年2月", cells: ["4.5円", "2027年5月"] },
          ],
          checked: [{ label: "ドコモでんき", date: "2026-12-15" }],
          sourceIds: ["ddk-subsidy"],
          latestNotice: true,
          notes: ["国の発表では2027年2月使用分まで。その後の延長は決まっていない"],
        },
        {
          type: "table",
          title: "公式の計算例（東京電力エリア・Basic・40A・1か月330kWh）",
          lead: "2026年10月時点の条件で公式が計算した例。電力市場連動単価は入っていない",
          columns: ["項目", "計算", "金額（税抜）"],
          rows: [
            { head: "基本料金", cells: ["1,568円÷1.1", "1,426円"] },
            { head: "電力量料金", cells: ["120kWhまで29.85円／300kWhまで36.45円／それ以上40.54円", "10,328円"] },
            { head: "燃料費等調整額", cells: ["▲9.30円×330kWh", "▲2,790円"] },
            { head: "再エネ賦課金", cells: ["4.18円×330kWh", "1,254円"] },
            { head: "消費税", cells: ["上の合計×10%", "1,021円"] },
            { head: "請求金額", cells: ["—", "11,239円（税込）"] },
          ],
          checked: [{ label: "ドコモでんき", date: D }],
          sourceIds: ["ddk-structure"],
          latestNotice: true,
          notes: [
            "この例でポイントの対象になるのは基本料金＋電力量料金の税抜（1,426円＋10,328円）",
            "燃料費等調整単価は政府の補助を反映した値。月ごとに変わる",
          ],
        },
        {
          type: "note",
          tone: "warning",
          body: "契約電流・容量を新しく決めたり増やしたりしてから1年未満にやめる・減らす場合は、電気料金や工事費の精算を求めることがあると重要事項説明書にある。",
          sourceIds: ["ddk-imp"],
        },
      ],
    },

    // ===== 4 お店：向いている人 =====
    {
      id: "ddk-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "向いている人・申し込める条件",
      shortLabel: "向いている人",
      conclusion: "ドコモのスマホと dカードを使う店主さんほどポイントが多い。家の電気の契約のしかたも先に見る",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いている人",
          items: [
            { icon: "phone", title: "ドコモのスマホを使っている", body: "ドコモの料金プランを「特定回線」に指定すると還元率が上がる（2026年11月検針分から全プランが対象）", sourceIds: ["ddk-notice"] },
            { icon: "yen", title: "dカード GOLD・PLATINUM を持っている", body: "dカードで払うと還元率が上がる。Green と組み合わせると特に差が出る", sourceIds: ["ddk-notice"] },
            { icon: "users", title: "家族で電気をよく使う", body: "ポイントは電気代に比例。使う量が多いほど Green の上乗せ500円を取り戻しやすい", sourceIds: ["ddk-top"] },
            { icon: "clock", title: "手続きに時間をかけたくない", body: "検針票があればWebで最短5分。解約の連絡も立会いも原則いらない", sourceIds: ["ddk-flow"] },
          ],
        },
        {
          type: "cards",
          title: "合わないかもしれない人",
          tone: "caution",
          items: [
            { icon: "x", title: "ドコモもdカードも使わない", body: "回線なし・dカード払いなしだと Basic は0.5%。dカードもdポイント登録もなければポイントの対象外", sourceIds: ["ddk-notice", "ddk-top"] },
            { icon: "moon", title: "オール電化などの特別なプラン", body: "今の契約内容によっては、切り替えると月の料金が高くなることがあると重要事項説明書にある", sourceIds: ["ddk-imp"] },
            { icon: "store", title: "マンションの一括受電", body: "建物で一括して契約している場合は切り替えられないことがある。管理会社に確かめる" },
            { icon: "map", title: "沖縄・離島", body: "沖縄電力エリア全域と離島は対象外", sourceIds: ["ddk-area"] },
          ],
        },
        {
          type: "points",
          title: "申込の前に確かめること",
          items: [
            "dアカウントが必要（ドコモ回線がなくても作れる）",
            "今の電力会社の解約で違約金などがかかる場合がある。今の契約内容を確かめる",
            "公式は「家庭向けの電気サービス」と案内している。法人名義の申込は約款で「承諾しないことがある」とされ、個人名義でお店（事業用）の電気に使えるかは公式に記載なし（要確認）",
            "携帯をほかの会社に乗り換えても、ドコモでんきはそのまま使える（還元率は回線の条件で変わる）",
          ],
          sourceIds: ["ddk-imp", "ddk-top", "ddk-cancel", "ddk-kyokyu"],
        },
      ],
    },

    // ===== 5 お店：申込の流れ =====
    {
      id: "ddk-apply",
      audience: "store",
      kind: "flow",
      title: "申込から使い始めるまで",
      shortLabel: "申込〜開始",
      conclusion: "検針票の5つの情報があれば、3つの手順で申し込める。開始は原則、申込日から10日以降",
      keep: { kinds: ["flow"] },
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "番号を確かめる", body: "検針票かマイページで「供給地点特定番号」と「お客さま番号」の場所を確かめる", who: "お店", days: "その場" },
            { title: "情報を入れる", body: "フォームに契約者の基本情報と申込の内容を入れる（申込の内容で入力項目が変わる）", who: "お店", days: "最短5分" },
            { title: "重要事項を確かめる", body: "注意事項に同意し、登録内容を確かめて送る", who: "お店", days: "その場" },
            { title: "供給開始", body: "切り替えの場合は原則、申込日から10日以降。開始予定日は申込書などで知らせる", who: "ドコモ", days: "10日以降" },
          ],
          note: "メンテナンス中は申し込めない場合がある。開始日の直前にキャンセルすると、間に合わず供給が始まってしまうことがある",
          sourceIds: ["ddk-flow", "ddk-imp", "ddk-top"],
        },
        {
          type: "points",
          title: "検針票（またはマイページ）で見る5つの情報",
          items: ["今契約している電力会社の名前", "その電力会社のお客さま番号", "供給地点特定番号（22桁）", "契約者の名義", "使っているアンペア（容量）"],
          sourceIds: ["ddk-flow", "ddk-top"],
        },
        {
          type: "points",
          title: "電力会社ごとのマイページ（番号を調べるとき）",
          items: [
            "北海道電力「ほくでん エネモール」／東北電力「よりそうeねっと」／北陸電力「ほくリンク」",
            "東京電力「くらしTEPCO web」／中部電力「カテエネ」／関西電力「はぴeみる電」",
            "中国電力「ぐっと ずっと。クラブ」／四国電力「よんでんコンシェルジュ」／九州電力「九電Web明細サービス」",
          ],
          sourceIds: ["ddk-flow"],
        },
      ],
    },

    // ===== 6 プラン・還元率の比較（どちらにも） =====
    {
      id: "ddk-plans",
      audience: "both",
      kind: "plan_compare",
      title: "還元率を比べる",
      shortLabel: "還元率の比較",
      conclusion: "還元率は「回線のペア」「dカードの種類と支払い」「エリア」で決まる。表で当てはめてから話す",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        {
          type: "table",
          title: "Green の還元率（ドコモの料金プランを特定回線に指定している場合）",
          lead: "2026年11月検針分（10月使用分）からの率。税抜100円ごと",
          columns: ["dカードの条件", "北海道・東北・東京・北陸・中国・四国", "中部・関西・九州"],
          rows: [
            { head: "PLATINUM で支払い（入会から2か月目まで）", cells: ["8%", { text: "12%", tone: "good" }] },
            { head: "PLATINUM で支払い・月のショッピング20万円以上", cells: ["8%", { text: "12%", tone: "good" }] },
            { head: "PLATINUM で支払い・10万円以上20万円未満", cells: ["7%", "11%"] },
            { head: "PLATINUM で支払い・10万円未満", cells: ["6%", "10%"] },
            { head: "PLATINUM を持つが支払いは別", cells: ["5%", "9%"] },
            { head: "GOLD・GOLD U で支払い", cells: ["6%", "10%"] },
            { head: "GOLD・GOLD U を持つが支払いは別", cells: ["5%", "9%"] },
            { head: "そのほかの dカードで支払い", cells: ["4%", "5%"] },
            { head: "dカードで払わない", cells: ["3%", "4%"] },
          ],
          highlightCol: 2,
          checked: [{ label: "ドコモでんき", date: D }],
          sourceIds: ["ddk-notice"],
          latestNotice: true,
          notes: [
            "ドコモ回線を特定回線にしていない場合は、dカード払いで2%、それ以外は1%（全エリア）",
            "PLATINUM の「入会から2か月目まで」は、審査完了日の翌月を1か月目として数える",
          ],
        },
        {
          type: "table",
          title: "Basic の還元率（全エリア共通）",
          columns: ["回線と支払い", "dカードで支払い", "dカード以外で支払い"],
          rows: [
            { head: "ドコモの料金プランを特定回線に指定", cells: [{ text: "2%", tone: "good" }, "1%"] },
            { head: "特定回線の指定なし", cells: ["1%", "0.5%"] },
          ],
          checked: [{ label: "ドコモでんき", date: D }],
          sourceIds: ["ddk-notice"],
          latestNotice: true,
          notes: ["dカードを持たず、dポイント利用者情報の登録もない人はポイントの対象外"],
        },
        {
          type: "table",
          title: "Green の上乗せ500円を取り戻せる電気代の目安（営業用の計算）",
          lead: "（Green の率−Basic の率）×月の電気代（税抜の基本料金＋電力量料金）が500円を超えるか。ドコモ回線を特定回線にしている場合",
          columns: ["支払いのカード", "北海道・東北・東京・北陸・中国・四国", "中部・関西・九州"],
          rows: [
            { head: "そのほかの dカード（Green 4%・5% と Basic 2%）", cells: ["月25,000円ほどから", "月16,700円ほどから"] },
            { head: "GOLD・GOLD U（Green 6%・10% と Basic 2%）", cells: ["月12,500円ほどから", { text: "月6,250円ほどから", tone: "good" }] },
            { head: "PLATINUM・20万円以上（Green 8%・12% と Basic 2%）", cells: ["月8,400円ほどから", { text: "月5,000円ほどから", tone: "good" }] },
          ],
          checked: [{ label: "ドコモでんき", date: D }],
          sourceIds: ["ddk-notice", "ddk-top"],
          latestNotice: true,
          notes: [
            "公式の還元率と上乗せ額（500円・税込）から計算した目安。ポイント1点を1円として計算",
            "環境のために Green を選ぶ人もいるので、損得だけで決めつけない",
          ],
        },
        {
          type: "points",
          title: "ほかに組み合わせられるもの",
          items: [
            "ドコモ ガス（東京ガス・大阪ガス・東邦ガスのエリア）と一緒に使うと、ドコモ回線がある人は電気の還元率が＋2%",
            "ドコモでんきを使うと「ドコモ MAX」「ドコモ ポイ活 MAX」が毎月110円（税込）割引（ドコモでんきセット割）",
            "エコ得プログラム：契約者全員が対象。決まった時間に節電するとdポイント。2025年度は1人あたり年平均1,100円分おトクだったと公式（当社推計）",
          ],
          sourceIds: ["ddk-point", "ddk-top", "ddk-cancel"],
        },
      ],
    },

    // ===== 7 他との比較（どちらにも） =====
    {
      id: "ddk-compare",
      audience: "both",
      kind: "comparison",
      title: "ほかの電気と比べる",
      shortLabel: "他社との比較",
      conclusion: "ドコモでんきは「ポイントと縛りのなさ」、アルカナは「単価の安さと基本料金0円」。比べる軸が違う",
      keep: { kinds: ["comparison"] },
      blocks: [
        {
          type: "table",
          title: "ドコモでんき・アルカナ おうちでんき・地域の電力会社",
          columns: ["項目", "ドコモでんき", "アルカナ おうちでんき", "地域の電力会社（今の契約）"],
          rows: [
            { head: "基本料金", cells: ["契約アンペアで決まる（料金単価表）", "0円", { text: "検針票で確認", tone: "check" }] },
            { head: "電力量料金", cells: ["3段階（使うほど高い）", "1段（東京エリア29.80円/kWh・税込）", { text: "検針票で確認", tone: "check" }] },
            { head: "毎月変わる調整", cells: ["燃料費等調整額（2027年1月検針分から電力市場連動を含む）", "調達調整額（市場の値段に連動・追加の負担に上限なし）", "燃料費調整額"] },
            { head: "ポイント", cells: [{ text: "dポイント 0.5%〜12%", tone: "good" }, { text: "公式に記載なし", tone: "muted" }, { text: "今の契約で確認", tone: "check" }] },
            { head: "契約期間・解約", cells: [{ text: "期間の定めなし（成立から解約まで）", tone: "good" }, "1年の自動更新。1年以内の解約は22,000円（税込）", { text: "今の契約で確認", tone: "check" }] },
            { head: "最初の手数料", cells: [{ text: "約款・重要事項説明書に定めなし（払込票などの手数料は別）", tone: "muted" }, "初回事務手数料3,300円（税込）", "—"] },
          ],
          highlightCol: 1,
          checked: [
            { label: "ドコモでんき", date: D },
            { label: "アルカナエナジー", date: D },
          ],
          sourceIds: ["ddk-imp", "ddk-structure", "ddk-notice", "ar-top", "ar-imp", "ddk-kyokyu", "ddk-imp1201"],
          latestNotice: true,
          notes: [
            "アルカナの数字は重要事項説明（2026年10月10日版）。地域の電力会社の単価は、そのお店の検針票で比べる",
            "ドコモでんきの解約で、ポイント還元・エコ得プログラム・ドコモでんきセット割は終わる",
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "比べるときは「どちらが安いか」を言い切らず、お店の検針票の使用量で、電気代とポイントを合わせた金額を並べて見せる。",
        },
      ],
    },

    // ===== 8 強み（どちらにも） =====
    {
      id: "ddk-strengths",
      audience: "both",
      kind: "strengths",
      title: "ドコモでんきの強み",
      shortLabel: "強み",
      conclusion: "毎月の電気代がポイントになり、縛りがなく、ドコモの名前で安心して任せられる",
      blocks: [
        {
          type: "strengths",
          items: [
            {
              what: "電気代がdポイントになる",
              why: "税抜の基本料金＋電力量料金100円ごとに、条件に応じて0.5%〜最大12%のdポイントが進呈される",
              pitch: "「毎月払っている電気代が、そのままdポイントになります」",
              evidence: "公式のお知らせ（2026年11月検針分からの還元率表）",
              sourceIds: ["ddk-notice"],
            },
            {
              what: "契約期間の縛りがない",
              why: "重要事項説明書では、契約期間は契約の成立から解約までと定めている。他社へ切り替えるときもドコモへの連絡はいらない",
              pitch: "「期間の縛りがないので、合わなければ他社に切り替えるだけです」",
              evidence: "重要事項説明書「8. 契約期間」、解約をご検討中の方へのページ",
              sourceIds: ["ddk-imp", "ddk-cancel"],
            },
            {
              what: "電気の品質は今と同じ",
              why: "今までと同じ送電網で届けるので、品質は地域の電力会社と同じ。切り替えの間に電気が止まることも原則ない",
              pitch: "「電線もメーターも同じものを使うので、電気の質は変わりません」",
              evidence: "公式トップ「今までと同じ送電網で提供されるから地域の電力会社と同じ品質」",
              sourceIds: ["ddk-top"],
            },
            {
              what: "手続きがかんたん",
              why: "Webで最短5分・3ステップ。今の電力会社の解約手続き、立会い、来店は原則いらない",
              pitch: "「検針票があれば、5分ほどで申し込みが終わります」",
              evidence: "お申込みの流れのページ",
              sourceIds: ["ddk-flow"],
            },
            {
              what: "ドコモのサービスとまとめられる",
              why: "携帯料金と一括で払え、ドコモ MAX などは毎月110円の割引、ドコモ ガスと一緒なら電気の還元率が＋2%",
              pitch: "「携帯と一緒の請求にでき、スマホの料金も少し下がります」",
              evidence: "でんきとセットでおトクなサービスのページ・お申込みの流れのよくある質問",
              sourceIds: ["ddk-point", "ddk-flow"],
            },
          ],
        },
      ],
    },

    // ===== 9 営業：商談の流れ =====
    {
      id: "ddk-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "ドコモ回線と dカードを先に聞き、還元率の表に当てはめてから検針票で比べる",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "最初の一言", body: "店主さんがドコモのスマホを使っているかを聞く", say: "「ご自宅の電気代で、dポイントがたまるお話を3分だけさせてください」" },
            { title: "条件を聞く", body: "ドコモ回線・dカードの種類・支払い方法・住んでいるエリア", say: "「dカードはお持ちですか？ GOLD でしたら率がかなり変わります」" },
            { title: "還元率を当てはめる", body: "Basic と Green の表で、その人の率を指でさして見せる", say: "「〇〇さんの条件だと、Green で電気代の〇%がポイントになります」" },
            { title: "検針票で比べる", body: "月の電気代（税抜の基本料金＋電力量料金）とポイントを一緒に計算。公式の料金シミュレーションも使う", say: "「先月の検針票で、ポイントがどれくらいになるか一緒に見てみましょう」" },
            { title: "申込", body: "5つの情報を検針票で確かめ、その場でWeb申込を手伝う", say: "「お客さま番号と供給地点特定番号があれば、5分ほどで終わります」" },
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "家の電気が「ビル一括受電」「オール電化の特別なプラン」でないかは、最初に確かめる。ここで合わないと分かれば、無理にすすめない。",
          sourceIds: ["ddk-imp"],
        },
      ],
    },

    // ===== 10 営業：場面ごとの一言 =====
    {
      id: "ddk-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "「ポイントで戻る」話は、率の表と検針票を見せながら。電気代そのものが下がるとは言わない",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "ドコモユーザーと分かった", line: "「ドコモのスマホをペアにすると、電気代のポイントの率が上がります」", point: "2026年11月検針分から、ドコモの全料金プランが特定回線の対象" },
            { scene: "dカード GOLD を持っている", line: "「GOLD で払うと、Green なら電気代の6%（中部・関西・九州は10%）がポイントになります」", point: "エリアで率が違う。表で確かめてから言う" },
            { scene: "Green を迷っている", line: "「Green は月500円足しますが、この電気代ならポイントの差で取り戻せるか、一緒に計算しましょう」", point: "目安の表を使う。取り戻せないなら Basic をすすめる" },
            { scene: "手続きが面倒と言われた", line: "「今の電力会社への解約の連絡はいりません。検針票の番号を入れるだけです」", point: "工事や立会いも原則なし" },
            { scene: "電気代が上がって困っている", line: "「電気代は燃料の値段で動きますが、払った分の一部がポイントで戻ってきます」", point: "「安くなる」とは言わない" },
            { scene: "締め", line: "「検針票をお持ちでしたら、今日このまま5分で申し込めます」", point: "5つの情報がそろうか一緒に見る" },
          ],
        },
      ],
    },

    // ===== 11 営業：断り文句と返し方 =====
    {
      id: "ddk-objections",
      audience: "sales",
      kind: "objections",
      title: "断り文句と返し方",
      shortLabel: "断り文句",
      conclusion: "否定せずに受け止め、公式の還元率表と重要事項説明で返す。分からないことは約束しない",
      keep: { kinds: ["objections"] },
      blocks: [
        {
          type: "objections",
          items: [
            {
              say: "電気代が安くなるわけじゃないんでしょ？",
              answer: "電気代は料金単価表と燃料費などの調整で決まります。そのうえで、税抜の基本料金と電力量料金の一部がdポイントで戻ってきます。今の検針票と並べて、ポイントを入れた金額で比べてみましょう。",
              check: "「必ず安くなる」とは言わない",
              sourceIds: ["ddk-structure", "ddk-notice"],
            },
            {
              say: "途中でやめたら解約金がかかるのでは？",
              answer: "重要事項説明書では、契約期間は契約が成り立ってから解約までと決まっていて、期間の縛りはありません。他社に切り替えるときは、切り替え先に申し込めばドコモでんきは自動で解約になります。",
              check: "アンペアを増やして1年未満の場合の精算は別に説明する",
              sourceIds: ["ddk-imp", "ddk-cancel"],
            },
            {
              say: "Green は高いんでしょ？",
              answer: "Green は Basic の基本料金に月500円を足したプランで、そのぶん還元率が高くなります。dカード GOLD で払う中部・関西・九州の方なら、電気代が月6,250円ほどを超えるとポイントの差で取り戻せる計算です。",
              check: "エリアと dカードを先に聞く",
              sourceIds: ["ddk-top", "ddk-notice"],
            },
            {
              say: "ドコモのスマホじゃないから関係ない。",
              answer: "ドコモ回線がなくても契約できます。dカードで払えば Green 2%・Basic 1%、dカード以外なら Green 1%・Basic 0.5%です。dアカウントはドコモ回線がなくても作れます。",
              check: "dカードもdポイント登録もない人は対象外",
              sourceIds: ["ddk-notice", "ddk-imp"],
            },
            {
              say: "停電しやすくなったりしない？",
              answer: "今と同じ送電網で電気が届くので、品質は地域の電力会社と同じです。切り替えの間に電気が止まることも原則ありません。",
              check: "停電の問い合わせ先は地域の送配電会社",
              sourceIds: ["ddk-top"],
            },
            {
              say: "手続きが面倒そう。",
              answer: "Web なら最短5分の3ステップです。今の電力会社への解約の連絡も、工事の立会いも、来店も原則いりません。",
              check: "検針票かマイページを用意してもらう",
              sourceIds: ["ddk-flow"],
            },
            {
              say: "dカードで払えば、カードのポイントも二重にたまるんでしょ？",
              answer: "ドコモでんきの料金は、dカードの通常のポイント（税込100円につき1ポイント）の対象外です。その代わり、dカード払いでドコモでんきの還元率が上がります。",
              check: "二重にたまるとは言わない",
              sourceIds: ["ddk-top", "ddk-point"],
            },
            {
              say: "マンションなんだけど。",
              answer: "建物全体で一括して契約している場合は切り替えられないことがあります。検針票が電力会社から届いているかを見て、分からなければ管理会社に確かめましょう。",
              check: "検針票の発行元と供給地点特定番号",
            },
            {
              say: "オール電化だから今のままでいい。",
              answer: "おっしゃるとおり、オール電化などの特別なプランは、切り替えるとかえって高くなることがあると重要事項説明書にもあります。今の契約内容を見て、合わなければ無理におすすめしません。",
              check: "今のプラン名を検針票で確かめる",
              sourceIds: ["ddk-imp"],
            },
          ],
        },
      ],
    },

    // ===== 12 営業：言ってはいけないこと =====
    {
      id: "ddk-donts",
      audience: "sales",
      kind: "donts",
      title: "聞いてはいけない・言ってはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "根拠のない言い切りと、条件を落とした還元率の説明はしない",
      blocks: [
        {
          type: "donts",
          items: [
            { text: "「必ず電気代が安くなります」「一番安い電気です」", why: "料金は燃料費などで毎月変わり、公式も安さを約束していない", instead: "「電気代の一部がdポイントで戻ります」と事実で話す" },
            { text: "「最大12%もらえます」とだけ言う", why: "12%は中部・関西・九州で dカード PLATINUM などの条件がそろったときだけ", instead: "相手の条件を聞いて、表で当てはまる率を言う" },
            { text: "「燃料費や再エネ賦課金にもポイントがつきます」", why: "ポイントの対象は税抜の基本料金（最低料金）と電力量料金だけ", instead: "「対象は基本料金と電力量料金です」" },
            { text: "「dカードのポイントと二重にたまります」", why: "ドコモでんきの料金は dカードの通常ポイントの対象外", instead: "「dカード払いで、ドコモでんきの還元率が上がります」" },
            { text: "「お店の電気もこれで大丈夫です」", why: "公式は家庭向けと案内しており、事業用の可否は書かれていない", instead: "「ご自宅の電気でのご提案です。お店の電気はドコモに確かめてお返事します」" },
            { text: "検針票を勝手に撮影する・番号を控えて持ち帰る", why: "お客さま番号などは個人の契約の情報", instead: "お客さまの手元で一緒に入力し、控えは残さない" },
          ],
        },
      ],
    },

    // ===== 13 営業：商談前の確認リスト =====
    {
      id: "ddk-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "回線・dカード・エリア・今の契約の4つを確かめてから、還元率と電気代を話す",
      blocks: [
        {
          type: "checklist",
          groups: [
            {
              title: "お客さまの条件",
              items: [
                "ドコモの回線があるか（特定回線にできるか）",
                "dカードの種類（PLATINUM・GOLD・GOLD U・dカード）と、電気代をdカードで払えるか",
                "住んでいるエリア（中部・関西・九州か、それ以外か）",
                "dアカウントがあるか（なければ作る）",
              ],
            },
            {
              title: "検針票で見ること",
              items: [
                "電力会社名・お客さま番号・供給地点特定番号・契約者名義・アンペア",
                "今のプラン（オール電化などの特別なプランでないか）",
                "毎月の使用量と金額（季節でどれくらい変わるか）",
                "建物で一括受電していないか",
              ],
            },
            {
              title: "提案するとき",
              items: [
                "Basic と Green のどちらが合うか（上乗せ500円を取り戻せるか）",
                "ドコモ ガスのエリアなら、セットで＋2%になるか",
                "今の電力会社の解約で違約金などがかからないか",
              ],
            },
            {
              title: "行く前に公式で最新を確認",
              items: ["料金単価表（エリア・プランごと）", "還元率の表（改定がないか）", "燃料費等調整単価と電力市場連動単価"],
            },
          ],
        },
      ],
    },
  ],
};
