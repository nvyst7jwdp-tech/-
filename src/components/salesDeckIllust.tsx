// 商談モードのイラスト（アイコンの組み合わせ）。文のキーワードと商材の種類から絵を選ぶ。
// iPad/iPhone Safari で fixed 要素が浮くため、transform は使わない（位置は top/left で決める）。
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

/** 商材の種類（productId の番号）から表紙の絵を選ぶ */
export function deckIcon(productIds: string[], productName: string): LucideIcon {
  const id = productIds[0] ?? "";
  const byId: [RegExp, LucideIcon][] = [
    [/^prod-1-/, Bike],
    [/^prod-2-/, Store],
    [/^prod-3-1$/, Zap],
    [/^prod-3-[23]$/, Wifi],
    [/^prod-3-4$/, CreditCard],
    [/^prod-3-[56]$/, Music],
    [/^prod-4-/, Wifi],
    [/^prod-5-/, AirVent],
    [/^prod-6-/, CreditCard],
    [/^prod-7-/, Zap],
    [/^prod-8-1$/, Umbrella],
    [/^prod-8-/, House],
    [/^prod-9-/, Smartphone],
    [/^prod-10-1$/, Laptop],
    [/^prod-10-3$/, Droplets],
    [/^prod-10-5$/, Landmark],
  ];
  for (const [re, icon] of byId) if (re.test(id)) return icon;
  return pickIcon(productName, Store);
}

/** 大きな絵：うすい丸の上に主役のアイコン、まわりに小さな飾り */
export function Illust({ icon: Icon, size = "lg" }: { icon: LucideIcon; size?: "lg" | "md" | "sm" }) {
  // 画面の高さに合わせて大きくする（スマホは画面の約3割、iPad はもっと大きく）
  const box =
    size === "lg"
      ? "h-[min(30vh,62vw)] w-[min(30vh,62vw)] md:h-[min(46vh,26rem)] md:w-[min(46vh,26rem)]"
      : size === "md"
        ? "h-[min(26vh,56vw)] w-[min(26vh,56vw)] md:h-[min(42vh,22rem)] md:w-[min(42vh,22rem)]"
        : "h-[min(20vh,44vw)] w-[min(20vh,44vw)] md:h-[min(28vh,16rem)] md:w-[min(28vh,16rem)]";
  return (
    <div aria-hidden="true" className={`relative mx-auto shrink-0 ${box}`}>
      <div className="sd-breathe absolute inset-0 rounded-full bg-[#D2461B]/10" />
      <div className="absolute inset-[14%] rounded-full bg-[#D2461B]/15" />
      <div className="absolute inset-[27%]">
        <Icon className="sd-draw h-full w-full text-[#D2461B]" strokeWidth={1.6} />
      </div>
      <Sparkles className="sd-twinkle absolute right-[3%] top-[5%] h-[14%] w-[14%] text-[#6D4FE8]/60" strokeWidth={1.8} />
      <span className="sd-twinkle-late absolute bottom-[10%] left-[6%] h-3 w-3 rounded-full bg-[#6D4FE8]/40" />
      <span className="sd-twinkle absolute bottom-[2%] right-[18%] h-2 w-2 rounded-full bg-[#D2461B]/50" />
    </div>
  );
}

/** 小さな丸つきアイコン（リストの頭に付ける） */
export function Badge({ icon: Icon, tone = "accent", big = false }: { icon: LucideIcon; tone?: "accent" | "brown"; big?: boolean }) {
  const cls = tone === "accent" ? "bg-[#D2461B]/10 text-[#D2461B]" : "bg-[#6D4FE8]/10 text-[#6D4FE8]";
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full ${big ? "h-14 w-14 md:h-28 md:w-28" : "h-12 w-12 md:h-16 md:w-16"} ${cls}`}
    >
      <Icon className={big ? "h-8 w-8 md:h-14 md:w-14" : "h-7 w-7 md:h-9 md:w-9"} strokeWidth={1.8} />
    </span>
  );
}

