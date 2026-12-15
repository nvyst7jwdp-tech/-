import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "Instagramは無料で使え、お店は無料でビジネスアカウント（プロアカウント）に切り替えられる。広告は別にお金がかかる。",
  groups: [
    {
      title: "料金・使える条件",
      rows: [
        { label: "利用料", value: "無料。そのかわり、利用者は広告の配信を受けることに同意する（利用規約）", sourceIds: ["terms"] },
        { label: "年齢", value: "13歳以上", sourceIds: ["terms"] },
        { label: "広告", value: "プロアカウントから広告を出せる。支払いは Meta の広告アカウントで行う（広告費はかかる。金額は自分で決める）", sourceIds: ["ads", "pro"] },
        { label: "1回にログインできる数", value: "Instagramアカウントは10個まで", sourceIds: ["pro"] },
      ],
    },
    {
      title: "プロアカウント（ビジネス・クリエイター）",
      rows: [
        { label: "種類", value: "ビジネスアカウントとクリエイターアカウントの2つ。ビジネスはお店・地域のビジネス・ブランドなどに向く", sourceIds: ["pro"] },
        { label: "できること", value: "インサイト（見た人の数など）の確認、広告の作成、メッセージの管理など、成長を把握する機能が使える", sourceIds: ["pro"] },
        { label: "切り替え方（アプリ）", value: "プロフィール →［設定とアクティビティ］→［アカウントの種類とツール］→［プロアカウントに切り替える］→ カテゴリを選ぶ →［ビジネス］", sourceIds: ["pro"] },
        { label: "連絡先", value: "お店の連絡先を入れてプロフィールに出せる。カテゴリラベルや連絡先は表示・非表示を選べる", sourceIds: ["pro"] },
        { label: "Facebookページとのリンク", value: "任意。リンクすると、Facebookへのシェアや広告・ショッピングの機能が使いやすくなる", sourceIds: ["pro"] },
        { label: "非公開のアカウント", value: "プロアカウントに切り替えると公開になり、承認待ちのフォローリクエストは自動で承認される", sourceIds: ["pro"] },
        { label: "元に戻す", value: "いつでも個人用アカウントに戻したり、ビジネス・クリエイターを切り替えたりできる", sourceIds: ["pro"] },
      ],
    },
    {
      title: "広告の支払い",
      rows: [
        { label: "広告アカウント", value: "プロアカウントを Meta の広告アカウントにリンクすると、Facebookでの支払い方法と広告設定がそのまま使える", sourceIds: ["ads"] },
        { label: "リンクしない場合", value: "リンクしなくても広告アカウントは作って使える（プロアカウントとは別のアカウント）", sourceIds: ["ads"] },
        { label: "設定の場所", value: "プロフィールのメニュー →［プロフェッショナル向け］→［広告の支払い］", sourceIds: ["ads"] },
      ],
    },
    {
      title: "決まり（利用規約）",
      rows: [
        { label: "なりすまし", value: "他人へのなりすましや不正確な情報を出すことは禁止", sourceIds: ["terms"] },
        { label: "人の権利", value: "他人の個人情報を無断で載せることや、著作権・商標などを侵害することは禁止。投稿するものに必要な権利を持っている必要がある", sourceIds: ["terms"] },
        { label: "投稿の持ち主", value: "投稿した写真・動画の所有権は投稿した人のまま（Instagramは所有権を主張しない）", sourceIds: ["terms"] },
        { label: "ユーザーネーム", value: "他人の知的財産を侵害する・なりすましなどの場合、Instagram がユーザーネームを変えたり取り消したりすることがある", sourceIds: ["terms"] },
      ],
    },
  ],
  toConfirm: [
    "広告の最低予算・課金のしかた：Instagramのヘルプでは確かめられなかった。Meta の広告マネージャーの画面で確かめる。",
    "ビジネスアカウントで使える音楽の範囲：Instagram の公式ヘルプで確かめられなかった（アプリの画面で確かめる）。",
    "リールの長さ・ストーリーズの表示期間などの仕様：変わることが多いので、アプリの最新の画面で確かめる。",
  ],
  sources: [
    { id: "pro", label: "Instagramプロアカウントを設定する（Instagram ヘルプセンター）", url: "https://help.instagram.com/502981923235522", checkedDate: "2026-12-15" },
    { id: "ads", label: "InstagramプロアカウントをMeta広告アカウントにリンクする方法（Instagram ヘルプセンター）", url: "https://help.instagram.com/282255443132789", checkedDate: "2026-12-15" },
    { id: "terms", label: "Instagram 利用規約（Instagram ヘルプセンター）", url: "https://help.instagram.com/581066165581870", checkedDate: "2026-12-15" },
  ],
};
