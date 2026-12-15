import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "お客さん用Wi-Fiは業務用と分け、WPA2以上・端末間通信の禁止・管理パスワードの変更を基本にする（総務省の手引き）",
  groups: [
    {
      title: "分けること（業務用とお客さん用）",
      rows: [
        { label: "業務用ネットワークの分離", value: "業務用のネットワークで公衆Wi-Fiを出すのは避ける。物理的に分けるか、VLANなどで論理的に分ける", sourceIds: ["tebiki"] },
        { label: "分けない危険", value: "業務用のパソコンなどに公衆Wi-Fiからアクセスされ、不正アクセスの被害を受けるおそれ", sourceIds: ["tebiki"] },
        { label: "端末どうしの通信", value: "公衆Wi-Fiでは接続した端末どうしの相互通信がセキュリティの問題になりうる。ルーターの「プライバシーセパレータ」などで禁止する", sourceIds: ["tebiki"] },
        { label: "SSID（ネットワーク名）", value: "お店が出しているWi-Fiだと分かる名前にする", sourceIds: ["tebiki"] },
      ],
    },
    {
      title: "暗号化とパスワード",
      rows: [
        { label: "暗号化の方式", value: "WPA2かWPA3で暗号化する。WPA3に対応していればWPA3も有効にする。WEPは短時間で解読できるので使わない", sourceIds: ["tebiki"] },
        { label: "暗号化キーの掲示", value: "WPA2パーソナルで暗号化キーを掲示して誰でも知れる状態にすると、暗号化の目的を十分に果たせない。必要な人に個別に渡す・定期的に変えるなどの工夫", sourceIds: ["tebiki"] },
        { label: "暗号化しないとき", value: "暗号化キーを伝えにくい場合は暗号化しないことも現状ではやむを得ないことがある。その場合は利用者にリスクを適切に知らせる", sourceIds: ["tebiki"] },
        { label: "管理用パスワード", value: "初期設定のまま使わず、安全な管理用パスワードにして厳重に管理する（第三者に設定を書き換えられたりログを盗まれたりする危険）", sourceIds: ["tebiki"] },
        { label: "ファームウェア", value: "最新の状態に保ち、運用中も更新が出ていないか定期的に確かめる。サポートが終わった機器は更新されない", sourceIds: ["tebiki"] },
      ],
    },
    {
      title: "利用者への案内・記録",
      rows: [
        { label: "知らせること", value: "提供者と利用条件（料金・利用時間など）、セキュリティ対策の有無と内容（暗号化方式・認証方法など）", sourceIds: ["tebiki"] },
        { label: "利用者の確認・認証", value: "メール認証・SNSアカウントでの認証などを入れておくと、事件や事故のときに利用者を確かめやすい", sourceIds: ["tebiki"] },
        { label: "アクセスログ", value: "いつ・どこにアクセスしたかの記録は、業務上必要な場合だけ記録・保存できる。利用者の意に反する使い方はできない", sourceIds: ["tebiki"] },
        { label: "偽の公衆Wi-Fi", value: "同じSSIDの偽のWi-Fiを置き、偽の認証画面でIDやパスワードを盗む手口がある", sourceIds: ["tebiki"] },
        { label: "災害時の00000JAPAN", value: "災害や大規模な障害のときに、SSID「00000JAPAN」でWi-Fiが無料開放される（認証なし・暗号化なし）", sourceIds: ["tebiki"] },
      ],
    },
  ],
  toConfirm: [
    "お店のルーターでゲスト用ネットワーク（SSIDの分離）や端末間通信の禁止ができるか：機種ごとに違うため、ルーターの説明書で確かめる。",
    "決済端末・レジをWi-Fiでつなぐときの推奨：決済会社ごとに決まりがあるため、各社の案内で確かめる。",
    "「Wi-Fiあり」でお客さんが増えるか：公式の数字はないため、お店ごとに様子を見る。",
  ],
  sources: [
    { id: "tebiki", label: "総務省 公衆Wi-Fi提供者向け セキュリティ対策の手引き（令和7年2月版）", url: "https://www.soumu.go.jp/main_content/000990289.pdf", checkedDate: "2026-12-15" },
  ],
};
