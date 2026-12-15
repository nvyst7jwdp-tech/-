// 研修の章の絵（アイコン）。文のキーワードから絵を選ぶ。
import {
  AirVent,
  Bike,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  Droplets,
  Gift,
  Headset,
  House,
  Landmark,
  Laptop,
  Leaf,
  Music,
  PiggyBank,
  Plane,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Timer,
  TrendingUp,
  Umbrella,
  Users,
  Wifi,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

/** キーワード → 絵。上から順に見て、最初に当たったものを使う */
const KEYWORDS: [RegExp, LucideIcon][] = [
  [/配達|デリバリー|出前/, Bike],
  [/音楽|BGM|ミュージック/, Music],
  [/エアコン|空調|冷房|暖房|暖|猛暑|寒冷|空気/, AirVent],
  [/ウォーター|天然水|お水|水を/, Droplets],
  [/保険|保障/, Umbrella],
  [/不動産|物件|土地|売却|査定|売りたい|家・/, House],
  [/決済|カード|キャッシュレス|支払|請求書/, CreditCard],
  [/銀行|口座|振込/, Landmark],
  [/パソコン|PC/, Laptop],
  [/携帯|スマホ|通話|電話/, Smartphone],
  [/旅行|空港|出張|ラウンジ/, Plane],
  [/再生可能|グリーン|Green|環境/, Leaf],
  [/電気|電力|動力|kWh|省エネ/, Zap],
  [/回線|Wi-Fi|WiFi|ネット|光|通信|ルーター/, Wifi],
  [/ポイント|マイル|還元|特典|プレゼント/, Gift],
  [/最短|すぐ|スピード|翌日|待つ|時間/, Timer],
  [/サポート|相談|FP|弁護士|コンシェルジュ|アドバイス|修理/, Headset],
  [/売上|集客|リピート|もう一度/, TrendingUp],
  [/お客|来店|スタッフ|会員/, Users],
  [/安心|セキュリティ|品質|審査|ウソ|口コミ|清潔|いたずら/, ShieldCheck],
  [/比べ|比較|探|見つか|わからない|わかりにく/, Search],
  [/管理|まとめ|経費|分け/, ClipboardList],
  [/無料|0円|安く|割引|コスト|節約|おトク|お得|費用|料金|手数料|電気代|負担|高い/, PiggyBank],
  [/かんたん|手続き|申し込み|お申し込み|入力|書類|工事|手間|面倒/, ClipboardCheck],
  [/お店|店舗|事務所|オフィス/, Store],
];

export function pickIcon(text: string, fallback: LucideIcon = Sparkles): LucideIcon {
  for (const [re, icon] of KEYWORDS) if (re.test(text)) return icon;
  return fallback;
}
