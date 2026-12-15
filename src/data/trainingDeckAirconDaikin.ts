// エアコン（ダイキン）（prod-5-3）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// 何を売るか：店舗・事務所の古い業務用エアコンを、ダイキンの店舗・オフィスエアコン「スカイエア」に入れ替える提案（リース・月額の利用サービスも）。
// 数字はダイキンの公式サイトで 2026-12-14 に確かめたもの（価格の目安・ZEAS Connect の参考月額もダイキン公式に載っている値）。
import type { TrainingDeck } from "./trainingDeckTypes";
import {
  AC_COMMON_DONTS,
  AC_COMMON_OBJECTIONS,
  AC_D,
  AC_TO_CONFIRM_COMMON,
  AIRCON_SOURCES,
  acCompareChapter,
  acFlowChapter,
  acPrepChapter,
  acRulesChapter,
  acSalesFlowChapter,
  acStoreFlowChapter,
} from "./trainingDeckAirconCommon.ts";

export const AIRCON_DAIKIN_DECK: TrainingDeck = {
  productId: "prod-5-3",
  sources: AIRCON_SOURCES,
  summary: [
    "ダイキンの店舗・オフィスエアコンは「スカイエア」。上位の==FIVE STAR ZEAS==（猛暑と湿度に強い）、標準の Eco-ZEAS、寒い地域の==スゴ暖ZEAS==。",
    "公式に機器＋工事の目安価格（3馬力以下で50〜60万円など）と、月額の利用サービス ZEAS Connect（機器＋工事50万円で月9,200円・税別の参考）が載っている。",
    "修理の相談は24時間365日。数字は条件とセットで言い、お店の金額は==見積==で出す。",
  ],
  toConfirm: [
    "目安価格が税込か税抜か（公式ページに書かれていない）",
    "ZEAS Connect の途中解約の解除金・事務手数料の金額（公式に金額の記載なし）",
    "Eco-ZEAS・スゴ暖ZEAS の暑さ・寒さの数字（公式ページに記載なし）",
    ...AC_TO_CONFIRM_COMMON,
  ],
  checklist: [
    { id: "overview", label: "FIVE STAR ZEAS・Eco-ZEAS・スゴ暖ZEAS の違いを一言で言える", chapterId: "dk-overview" },
    { id: "fit", label: "業種と広さから馬力の目安を表で示し、向いているお店・合わないお店を言える", chapterId: "dk-fit" },
    { id: "price", label: "公式の目安価格と、リース・ZEAS Connect の違いを、条件つきで説明できる", chapterId: "dk-cost" },
    { id: "flow", label: "銘板の確認 → 持ち主の確認 → 現地調査 → 見積・審査 → 工事の順に説明できる", chapterId: "dk-apply" },
    { id: "cautions", label: "目安価格や参考月額を「この値段です」と言い切らないなど、言ってはいけないことを守れる", chapterId: "dk-donts" },
    { id: "counter", label: "「ダイキンは高い」「まだ動いている」「大家の設備」に公式の事実で返せる", chapterId: "dk-objections" },
  ],
  chapters: [
    // ===== 1 概要 =====
    {
      id: "dk-overview",
      audience: "both",
      kind: "overview",
      title: "ダイキン スカイエアをひと目で",
      shortLabel: "概要",
      conclusion: "古い業務用エアコンを、猛暑と湿度に強いスカイエアに入れ替える提案。買う・リース・月額利用を選べる",
      keep: { kinds: ["overview"] },
      blocks: [
        {
          type: "kpis",
          items: [
            { value: "50〜60", unit: "万円", label: "3馬力以下の目安価格（機器＋工事・1セット）", note: "一般事務所40㎡以下の目安。2025年4月〜2026年3月の成約の集計", sourceIds: ["dk-price"] },
            { value: "9,200", unit: "円/月", label: "ZEAS Connect の参考月額（税別）", note: "機器＋工事が50万円のとき。2026年1月1日以降の金額", sourceIds: ["dk-zc"] },
            { value: "24時間365日", label: "修理の相談・問い合わせの受付", note: "AIチャットで症状の対処法も案内", sourceIds: ["dk-shop", "dk-after"] },
          ],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんな商材？",
              items: [
                "空調専業メーカー・ダイキンの店舗・オフィスエアコン「スカイエア」。1951年に日本初の業務用パッケージ型エアコンを開発した（ダイキン公式）。室外機に天井・天吊などの室内機を組み合わせる",
                "古い機械からの入れ替えを提案する。買う以外に、リースや月額の利用サービス「ZEAS Connect」も選べる",
                "特長は「高湿度対応・安定運転」「省エネ」「耐久性」「快適」「清潔」「安心」「施工」の7つ（公式の分け方）",
                "購入の相談はダイキンの窓口（無料）から、ダイキン認定の販売施工店を紹介してもらう流れもある",
              ],
              sourceIds: ["dk-shop", "dk-lease", "dk-about"],
            },
          ],
          right: [
            {
              type: "cards",
              title: "主な室外機のシリーズ",
              items: [
                { icon: "chart", title: "FIVE STAR ZEAS", body: "「猛暑」と「湿度」に強い省エネのフラッグシップ", sourceIds: ["dk-fsz"] },
                { icon: "store", title: "Eco-ZEAS", body: "軽量・コンパクトな室外機の標準モデル。大容量クラスもある", sourceIds: ["dk-shop"] },
                { icon: "moon", title: "スゴ暖ZEAS", body: "寒い地域でもすばやく暖房。外気温-25℃でもOK", sourceIds: ["dk-sugodan"] },
                { icon: "users", title: "machiマルチ", body: "中〜小規模の店舗・オフィスや個室を個別に空調", sourceIds: ["dk-shop"] },
              ],
            },
          ],
        },
        {
          type: "table",
          title: "室内機の形",
          columns: ["形", "ダイキンの呼び名"],
          rows: [
            { head: "天井埋込（丸い吹出し）", cells: ["S-ラウンドフロータイプ"] },
            { head: "天井カセット", cells: ["エコ・ダブルフロー／シングルフロー／マルチフロー／ビルトインHi"] },
            { head: "天井から吊る", cells: ["天吊自在形 ワンダ風流／天井吊形"] },
            { head: "天井の中にダクトで", cells: ["天井埋込ダクト形"] },
          ],
          checked: [{ label: "ダイキン", date: AC_D }],
          sourceIds: ["dk-shop", "dk-oilmist"],
          notes: ["スカイエアのラインアップに厨房専用の形は載っていない。油のミストがある場所向けには設備用の「工場用ZEAS（天井吊形）」があり、食用油のミストの場所（オイルミスト2.0mg/m³以下）も対象。お店の厨房に合うかは販売店に確かめる"],
        },
      ],
    },

    // ===== 2 お店：工事の流れ =====
    acStoreFlowChapter("dk", {
      type: "points",
      title: "ダイキンの入れ替えのポイント",
      items: [
        "ダイキンの購入相談窓口に問い合わせると、ダイキン認定の販売施工店を紹介し、現場調査と見積は無料（一部地域は別に費用がかかる場合あり）",
        "機器だけ・工事だけの依頼は受けていない（目安価格のページより）。機器と工事をセットで頼む",
        "天井裏の結露を抑えるキット（側面に貼る断熱シート）は約15分で付けられ、設置したあとでも付けられる（ビルトインHiは除く）",
        "前の販売店が分からなくても、メーカーを問わず近くのアフターサービス会社を紹介してもらえる",
      ],
      sourceIds: ["dk-lease", "dk-price", "dk-fsz", "dk-after"],
    }),

    // ===== 3 お店：費用 =====
    {
      id: "dk-cost",
      audience: "store",
      kind: "plans",
      title: "費用の目安と買い方",
      shortLabel: "費用・買い方",
      conclusion: "公式に機器＋工事の目安価格がある。まとめて払うか、リースか、月額の利用サービスかを選ぶ",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "スカイエアのご購入価格の目安（機器＋工事・1セット）",
          lead: "ダイキンプロショップが申告した成約の価格（2025年4月〜2026年3月、上下5%を除く）。新設と入れ替えの両方を含む",
          columns: ["馬力", "広さの目安", "目安価格", "いちばん多かった価格帯"],
          rows: [
            { head: "3馬力以下", cells: ["一般事務所40㎡以下", "50〜60万円", "50〜60万円（36%）"] },
            { head: "4〜6馬力", cells: ["一般事務所60〜80㎡", "70〜80万円", "70〜80万円（23%）・60〜70万円（22%）"] },
            { head: "8馬力以上", cells: ["一般事務所110㎡以上", "100〜200万円", "100〜150万円（42%）・150〜200万円（39%）"] },
          ],
          checked: [{ label: "ダイキン", date: AC_D }],
          sourceIds: ["dk-price"],
          latestNotice: true,
          notes: [
            "配管の長さ・室外機の置き場・クレーンや足場が要るかで変わる。室内機の形・能力に関係なく集計した目安",
            "税込か税抜かは公式ページに書かれていない（要確認）",
          ],
        },
        {
          type: "table",
          title: "ダイキンの買い方（業務用エアコン）",
          columns: ["項目", "ビジネスリース", "安心保証リース", "ZEAS Connect（月額の利用サービス）"],
          rows: [
            { head: "期間", cells: ["4〜9年", "4〜10年", "基本3〜7年（8〜10年は個別相談）"] },
            { head: "初期費用", cells: [{ text: "0円", tone: "good" }, { text: "0円", tone: "good" }, { text: "0円", tone: "good" }] },
            { head: "故障の修理", cells: ["有償", { text: "無償", tone: "good" }, { text: "無償（24時間運転のエアコンも対象）", tone: "good" }] },
            { head: "途中解約", cells: ["できない", "できない", "できる（所定の解除金・事務手数料が要る）"] },
            { head: "終わったら", cells: ["再リースか返す", "再リースか返す", "最新の機種に入れ替えるか返す"] },
            { head: "月額", cells: ["契約価格（機器＋工事）×料率。4年2.45%・5年2.03%・6年1.77%・7年1.60%・9年1.36%（9年は業務用マルチ8馬力以上などだけ）", "契約価格×料率。4年2.61%・5年2.19%・6年1.91%・7年1.70%・8年1.56%・9年1.44%・10年1.36%（8〜10年は対象の機種だけ）", "参考：機器＋工事50万円で月9,200円（税別）"] },
          ],
          highlightCol: 3,
          checked: [{ label: "ダイキン", date: AC_D }],
          sourceIds: ["dk-lease", "dk-zc", "dk-lease-business", "dk-lease-warranty"],
          latestNotice: true,
          notes: [
            "料率は2026年1月1日以降の公式の値。月額は100円未満切り上げ・消費税別。例：機器＋工事50万円・ビジネスリース7年なら50万円×1.60%＝月8,000円（税別）",
            "ビジネスリースは契約価格30万円以上が対象",
            "どれも提携ファイナンス会社の事前審査がある",
            "再リース料は「月額リース料×2＋消費税」の1年ごとの契約。リースには動産総合保険が付く（地震・噴火・津波は対象外）",
            "ZEAS Connect は消耗品の交換と保守は有償。続けるときは新しく契約して最新機種に入れ替える",
          ],
        },
        {
          type: "cards",
          title: "ZEAS Connect の月額に入るもの",
          items: [
            { icon: "store", title: "エアコンと工事", body: "エアコン本体と設置工事の費用", sourceIds: ["dk-zc"] },
            { icon: "shield", title: "無償修理", body: "ふつうに使っていて起きた突然の故障の修理代は無料", sourceIds: ["dk-zc"] },
            { icon: "doc", title: "空調管理サポート", body: "フロンの簡易点検の自動化・機器の管理台帳・冷媒もれや故障のお知らせ", sourceIds: ["dk-zc"] },
          ],
        },
      ],
    },

    // ===== 4 お店：向いているお店 =====
    {
      id: "dk-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "向いているお店と、馬力の目安",
      shortLabel: "向いているお店",
      conclusion: "夏に冷えにくい店、湿気・結露が気になる店、寒い地域の店、修理の安心がほしい店に向く",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いているお店",
          items: [
            { icon: "clock", title: "真夏に冷えにくい", body: "FIVE STAR ZEAS は外気温43℃でも定格能力、50℃でも運転を続ける", sourceIds: ["dk-fsz"] },
            { icon: "shield", title: "湿気・結露・水もれが心配", body: "天井裏の結露を抑えるキット、ドレンの詰まりを取る運転がある", sourceIds: ["dk-fsz"] },
            { icon: "moon", title: "寒い地域", body: "スゴ暖ZEAS は外気温-25℃でもOK。最高60℃の温風", sourceIds: ["dk-sugodan"] },
            { icon: "yen", title: "まとめて払いたくない", body: "初期費用0円のリースや、修理が無償の ZEAS Connect", sourceIds: ["dk-lease"] },
          ],
        },
        {
          type: "cards",
          title: "合わないかもしれないお店",
          tone: "caution",
          items: [
            { icon: "x", title: "数年前に入れ替えたばかり", body: "入れ替えるよさが小さい" },
            { icon: "yen", title: "中古・型落ちの安さだけを探している", body: "目安価格は機器＋工事の新品の金額" },
            { icon: "shield", title: "大家・ビルの設備", body: "お店だけでは機種を選べない" },
          ],
        },
        {
          type: "table",
          title: "業種と広さから見る馬力の目安（冷房時）",
          lead: "ダイキンの公式の目安。形の数字は冷房の最大能力（例：40形は4.0kW）",
          columns: ["馬力（形）", "一般商店", "理美容院", "飲食店", "一般事務所"],
          rows: [
            { head: "1.5馬力（P40形）", cells: ["22〜25㎡", "14〜17㎡", "11〜21㎡", "17〜38㎡"] },
            { head: "2馬力（P50形）", cells: ["28〜31㎡", "17〜22㎡", "14〜26㎡", "22〜48㎡"] },
            { head: "2.5馬力（P63形）", cells: ["35〜39㎡", "22〜27㎡", "17〜33㎡", "27〜60㎡"] },
            { head: "3馬力（P80形）", cells: ["44〜50㎡", "28〜35㎡", "22〜42㎡", "35〜76㎡"] },
            { head: "4馬力（P112形）", cells: ["62〜70㎡", "39〜49㎡", "30〜59㎡", "49〜107㎡"] },
            { head: "5馬力（P140形）", cells: ["78〜88㎡", "48〜61㎡", "38〜74㎡", "61〜133㎡"] },
            { head: "6馬力（P160形）", cells: ["89〜100㎡", "55〜70㎡", "43〜84㎡", "70〜152㎡"] },
          ],
          checked: [{ label: "ダイキン", date: AC_D }],
          sourceIds: ["dk-pw"],
          notes: [
            "焼肉・お好み焼きなど、お客さんが調理するお店は大きめが安心。冷蔵ショーケースのある店はくわしい計算が要る",
            "「冷暖房負荷計算が必要ですので、機種選定にあたっては販売店へご相談ください」と公式にある",
          ],
        },
      ],
    },

    // ===== 5 お店：法律・補助金 =====
    acRulesChapter("dk", {
      type: "note",
      tone: "info",
      body: "ダイキンは補助金を地域と設備から探せるページを出している。ZEAS Connect の空調管理サポートには、フロンの簡易点検の自動化が入っている（2022年8月の法改正で認められた方法）。",
      sourceIds: ["dk-subsidy", "dk-zc", "dk-furon"],
    }),

    // ===== 6 お店：相談から使い始めるまで =====
    acFlowChapter(
      "dk",
      [
        "ふつうの地域は FIVE STAR ZEAS か Eco-ZEAS、寒い地域はスゴ暖ZEAS、個室が多いなら machiマルチ",
        "買うか、リース（ビジネス・安心保証）か、ZEAS Connect か。どれも事前審査がある",
        "ZEAS Connect は馬力や室内機の形で対象が違い、改装のときは対象外になる場合がある",
        "機器だけ・工事だけは頼めない。機器と工事のセットで見積をとる",
      ],
      ["dk-shop", "dk-lease", "dk-zc", "dk-price"],
    ),

    // ===== 7 シリーズの比較 =====
    {
      id: "dk-plans",
      audience: "both",
      kind: "plan_compare",
      title: "シリーズと機能を比べる",
      shortLabel: "シリーズの比較",
      conclusion: "暑さ・湿気・省エネ重視は FIVE STAR ZEAS、置き場所と軽さは Eco-ZEAS、寒い地域はスゴ暖ZEAS",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        {
          type: "table",
          title: "FIVE STAR ZEAS・Eco-ZEAS・スゴ暖ZEAS",
          columns: ["項目", "FIVE STAR ZEAS", "Eco-ZEAS", "スゴ暖ZEAS"],
          rows: [
            { head: "位置づけ", cells: ["省エネのフラッグシップ（「ダイキン史上最高の省エネシリーズ」と公式）", "軽量・コンパクトな標準モデル（大容量クラスあり）", "寒い地域向け"] },
            { head: "省エネ（APF2015）", cells: ["P40 8.0・P45 7.8・P50 7.8・P56 7.6・P63 7.4・P80 7.2・P112 7.4・P140 6.9・P160 6.7（S-ラウンドフロー・ペア）。P80〜P160は前の機種より向上", { text: "公式ページに数字の記載なし（要確認）", tone: "check" }, "2015年省エネ基準値クリア"] },
            { head: "暑さ", cells: ["外気温43℃でも定格能力、50℃でも運転", { text: "公式ページに記載なし（要確認）", tone: "check" }, { text: "公式ページに記載なし（要確認）", tone: "check" }] },
            { head: "寒さ", cells: [{ text: "公式ページに記載なし（要確認）", tone: "check" }, { text: "公式ページに記載なし（要確認）", tone: "check" }, "外気温-25℃でもOK。-20℃の条件で最大6時間の連続暖房"] },
            { head: "温風", cells: [{ text: "公式ページに記載なし（要確認）", tone: "check" }, { text: "公式ページに記載なし（要確認）", tone: "check" }, "最高60℃の温風（外気温2℃・室温20℃などの条件）。立ち上がり5分で50℃（SDRC140C）"] },
            { head: "主な技術", cells: ["SiC半導体（P112〜P160形）、マイクロチャネル熱交換器（P80形にも）", "軽量・コンパクトな室外機", "2015年省エネ基準値クリア"] },
            { head: "湿気・水", cells: ["天井裏の結露を抑えるキット2種、ドレンの詰まりを取る運転と清掃のお知らせ", { text: "公式ページに記載なし（要確認）", tone: "check" }, { text: "公式ページに記載なし（要確認）", tone: "check" }] },
          ],
          highlightCol: 1,
          checked: [{ label: "ダイキン", date: AC_D }],
          sourceIds: ["dk-fsz", "dk-shop", "dk-sugodan", "dk-saving"],
          latestNotice: true,
          notes: [
            "数字はダイキンの試験の条件でのもの。外気温や湿度が高いと連続暖房の時間は短くなる",
            "APF（1年を通した省エネの目安）は「業界トップクラス」と公式にある（2026年1月21日時点の当社調べ。FIVE STAR ZEAS P40〜P63形・S-ラウンドフロー三相200Vペア接続）",
            "15年前のインバーター機（SZYC112BA・2011年発売）と新機種（SSRC112D）の比較で、消費電力量は最大約58%少ない（ダイキンの試算。古い機械の汚れやフィルターの目詰まりを見込んだ条件）",
          ],
        },
        {
          type: "table",
          title: "ダイキンの節電の機能",
          lead: "どれもダイキンの条件つきの試算。数字はページの画像にだけあるので、ここには書かない",
          columns: ["機能", "中身"],
          rows: [
            { head: "スマート学習節電", cells: ["電力のピークを抑えて、電気の基本料金を下げることをねらう"] },
            { head: "自動エコモード・エコ優先モード", cells: ["快適さを保ちながら自動で省エネの運転にする（負荷が高い・換気が多いと下がらないこともある）"] },
            { head: "不在時節電", cells: ["人がいない時間の運転を抑える"] },
            { head: "設定温度の自動復帰・範囲の制限", cells: ["下げすぎた設定温度を自動で戻す、冷房は28℃より下げられないようにする、など"] },
            { head: "切り忘れ防止タイマー", cells: ["消し忘れによる長い運転を防ぐ"] },
            { head: "電気代の試算", cells: ["公式の「カンタン電気代試算ツール」で、機種ごとの目安を出せる"] },
          ],
          checked: [{ label: "ダイキン", date: AC_D }],
          sourceIds: ["dk-saving"],
          notes: ["15年前のモデルと最新のモデルでは電気代に大きな差が出る、と公式にある（比べた機種と条件はページの注記）"],
        },
      ],
    },

    // ===== 8 他社との比較 =====
    acCompareChapter(
      "dk",
      3,
      "ダイキンを出すときは「猛暑と湿度への強さ」「修理の相談24時間365日」「目安価格と月額の利用サービスが公式に出ている」の3つを軸にする。",
    ),

    // ===== 9 強み =====
    {
      id: "dk-strengths",
      audience: "both",
      kind: "strengths",
      title: "ダイキン スカイエアの強み",
      shortLabel: "強み",
      conclusion: "猛暑・湿気への強さ、寒い地域、修理の受付、買い方の多さ、価格の分かりやすさ",
      blocks: [
        {
          type: "strengths",
          items: [
            {
              what: "猛暑でも力が落ちにくい",
              why: "FIVE STAR ZEAS は外気温43℃でも定格能力、50℃でも運転を続ける。エネルギーの損失が少ないSiC半導体を使う",
              pitch: "「真夏の暑い日でも、冷える力が落ちにくい設計です」",
              evidence: "FIVE STAR ZEAS のページ",
              sourceIds: ["dk-fsz"],
            },
            {
              what: "湿気と水もれの対策がある",
              why: "天井裏の結露を抑えるキット2種、ドレンポンプが詰まりを自分で吐き出す運転、清掃時期のお知らせ",
              pitch: "「天井裏の結露や、水の詰まりを防ぐしくみがあります」",
              evidence: "FIVE STAR ZEAS のページ（お知らせ機能は現地での設定が要る）",
              sourceIds: ["dk-fsz"],
            },
            {
              what: "寒い地域でも暖かい",
              why: "スゴ暖ZEAS は外気温-25℃でもOK、最高60℃の温風、最大6時間の連続暖房（条件つき）",
              pitch: "「寒い朝でも、5分ほどで暖かい風が出る機種があります」",
              evidence: "スゴ暖ZEAS のページ（SDRC140C などの条件）",
              sourceIds: ["dk-sugodan"],
            },
            {
              what: "修理の相談を24時間365日受ける",
              why: "修理の受付は24時間365日。前の販売店が分からなくても、近くのアフターサービス会社を紹介してもらえる",
              pitch: "「夜や休みの日に止まっても、修理の相談ができます」",
              evidence: "スカイエアのページ・アフターサービスのページ",
              sourceIds: ["dk-shop", "dk-after"],
            },
            {
              what: "価格と買い方が分かりやすい",
              why: "機器＋工事の目安価格、初期費用0円のリース2種、修理無償で途中解約もできる ZEAS Connect が公式に載っている",
              pitch: "「メーカーが出している目安の価格と、月額で使う方法の両方をお見せできます」",
              evidence: "ご購入価格の目安・リース・サブスク・ZEAS Connect のページ",
              sourceIds: ["dk-price", "dk-lease", "dk-zc"],
            },
          ],
        },
      ],
    },

    // ===== 10 営業：商談の流れ =====
    acSalesFlowChapter("dk", "「ダイキンの FIVE STAR ZEAS は、外気温43℃でも冷やす力を保つ設計です。夏に冷えにくいお店に合います」"),

    // ===== 11 営業：場面ごとの一言 =====
    {
      id: "dk-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "暑さ・湿気・修理・お金の不安を、ダイキンの公式の事実につなぐ",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "夏に冷えない", line: "「FIVE STAR ZEAS は外気温43℃でも定格の能力を出す設計です」", point: "お店の暑さの原因（西日・厨房）も聞く" },
            { scene: "天井から水がたれた", line: "「天井裏の結露を抑えるキットや、水の詰まりを自分で取る運転があります」", point: "原因は調査で確かめる" },
            { scene: "いくらかかるの？", line: "「ダイキンの目安では、3馬力以下で機器と工事を合わせて50〜60万円です。お店の金額は調査のあとに出します」", point: "税込・税抜は要確認と添える" },
            { scene: "まとめて払えない", line: "「初期費用0円のリースや、月額で使う ZEAS Connect があります。50万円の工事なら参考で月9,200円（税別）です」", point: "審査がある・参考の金額と言う" },
            { scene: "故障が心配", line: "「修理の相談は24時間365日受け付けています。ZEAS Connect なら突然の故障の修理代は無料です」", point: "消耗品・保守は有償" },
            { scene: "寒い地域", line: "「スゴ暖ZEAS は外気温-25℃でも使えて、最高60℃の温風が出ます」", point: "条件つきの数字" },
            { scene: "締め", line: "「現場調査と見積は無料で頼めます。銘板の写真から始めましょう」", point: "一部地域は費用がかかる場合あり" },
          ],
        },
      ],
    },

    // ===== 12 営業：断り文句 =====
    {
      id: "dk-objections",
      audience: "sales",
      kind: "objections",
      title: "断り文句と返し方",
      shortLabel: "断り文句",
      conclusion: "否定せず、公式の目安と事実で返す。金額は見積、日数は調査のあと",
      keep: { kinds: ["objections"] },
      blocks: [
        {
          type: "objections",
          items: [
            ...AC_COMMON_OBJECTIONS,
            {
              say: "ダイキンは高いイメージがあります。",
              answer: "ダイキンの公式の目安では、3馬力以下で機器と工事を合わせて50〜60万円です。月額にするなら ZEAS Connect の参考は50万円の工事で月9,200円（税別）です。お店の金額は見積で比べましょう。",
              check: "他社の見積とそろえて比べる（工事の中身も）",
              sourceIds: ["dk-price", "dk-zc"],
            },
            {
              say: "長い契約にしばられたくない。",
              answer: "ZEAS Connect は途中解約ができます（所定の解除金と事務手数料がかかります）。リースは途中解約できないので、使う年数で選びましょう。",
              check: "解除金・事務手数料の金額は公式に記載がない。見積のときに確かめる",
              sourceIds: ["dk-zc", "dk-lease"],
            },
            {
              say: "24時間お店を開けているので、すぐ壊れそう。",
              answer: "ZEAS Connect の無償修理は、24時間運転のエアコンも対象です。修理の相談も24時間365日受け付けています。",
              check: "対象の機種・形",
              sourceIds: ["dk-lease", "dk-shop"],
            },
          ],
        },
      ],
    },

    // ===== 13 営業：言ってはいけない =====
    {
      id: "dk-donts",
      audience: "sales",
      kind: "donts",
      title: "聞いてはいけない・言ってはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "目安価格・参考月額を言い切らない。根拠のない「専業No.1」なども言わない",
      blocks: [
        {
          type: "donts",
          items: [
            ...AC_COMMON_DONTS,
            { text: "「50〜60万円で付きます」と言い切る", why: "成約の集計の目安で、配管・置き場・クレーンなどで変わる。税込・税抜も公式に書かれていない", instead: "「ダイキンの目安ではこの価格帯です。お店の金額は見積で出します」" },
            { text: "「月9,200円で使えます」とだけ言う", why: "機器＋工事50万円のときの参考で、審査があり、据付の状況で変わる", instead: "「50万円の工事のときの参考です」と条件を添える" },
            { text: "「空調専業No.1」「シェアトップ」", why: "公式のページに根拠が見つからない（公式は「空調専業メーカー」「1951年に日本初の業務用パッケージ型エアコンを開発」と書いている）", instead: "「1951年に日本で初めて業務用のパッケージエアコンを作った空調専業メーカーで、修理の相談を24時間365日受けています」と公式の事実で話す" },
          ],
        },
      ],
    },

    // ===== 14 営業：商談前の確認 =====
    acPrepChapter("dk", {
      title: "ダイキンで確かめること",
      items: [
        "買う・リース・ZEAS Connect のどれを望むか",
        "ZEAS Connect の対象の馬力・室内機の形か（改装のときは対象外の場合あり）",
        "寒い地域ならスゴ暖ZEAS、個室が多いなら machiマルチ",
        "目安価格と参考月額の最新（公式ページの日付）",
        "現場調査が無料の地域か",
      ],
    }),
  ],
};
