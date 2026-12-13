import { MapPin, Volume2 } from "lucide-react";
import { QDecor, Q_CARD, qPill } from "./QDecor";

/**
 * メニュータブの「端末の設定の案内」。
 * - ロープレの声：iPhone・iPad の「拡張」の声を入れると自然になる（アプリが自動で使う）。
 * - 位置情報：毎回聞かれないように「許可」にしておく。
 * どちらも端末の設定を案内するだけで、アプリからは何も変えない。
 */
export function DeviceSetupGuide() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className={`${Q_CARD} p-4`}>
        <QDecor tone="accent" icon={Volume2} />
        <h2 className={`mb-2 ${qPill("accent")}`}>ロープレの声をもっと自然に</h2>
        <p className="mb-2 text-xs font-medium leading-relaxed text-sub">
          iPhone・iPad では、端末に「拡張」の声を入れると、ロープレのお店の人の声がなめらかになります。無料で、最初に1回だけです。
        </p>
        <ol className="list-decimal space-y-1.5 pl-5 text-xs font-medium text-sub">
          <li>「設定」アプリを開く</li>
          <li>「アクセシビリティ」→「読み上げコンテンツ」→「声」→「日本語」</li>
          <li>「Kyoko（拡張）」（女性）と「Otoya（拡張）」（男性）を押してダウンロード</li>
        </ol>
        <p className="mt-2 text-xs font-medium leading-relaxed text-sub">
          入れたあとはアプリが自動で使います。男性のお店の人は Otoya、女性は Kyoko で話します。Wi-Fi のときに入れるのがおすすめです。
        </p>
      </section>

      <section className={`${Q_CARD} p-4`}>
        <QDecor tone="appo" icon={MapPin} />
        <h2 className={`mb-2 ${qPill("appo")}`}>位置情報を毎回聞かれないように</h2>
        <p className="mb-2 text-xs font-medium leading-relaxed text-sub">
          店舗タブで近くのお店を出すのに現在地を使います。「許可」にしておくと、開くたびに聞かれません。
        </p>
        <p className="mb-1 text-xs font-semibold text-ink">iPhone・iPad（Safari）</p>
        <ol className="list-decimal space-y-1.5 pl-5 text-xs font-medium text-sub">
          <li>「設定」→「プライバシーとセキュリティ」→「位置情報サービス」をオン</li>
          <li>同じ画面の「Safari の Web サイト」を「App の使用中」にし、「正確な位置情報」をオン</li>
          <li>「設定」→「アプリ」→「Safari」→「位置情報」を「許可」にする（古い iOS は「設定」→「Safari」）</li>
        </ol>
        <p className="mb-1 mt-3 text-xs font-semibold text-ink">パソコン・Android（Chrome）</p>
        <ol className="list-decimal space-y-1.5 pl-5 text-xs font-medium text-sub">
          <li>アドレスバーの左のマークを押す</li>
          <li>「サイトの設定」→「位置情報」を「許可」にする</li>
        </ol>
        <p className="mt-2 text-xs font-medium leading-relaxed text-sub">
          Web のアプリなので「常に」は選べませんが、「許可」にすれば使うたびに聞かれません。前に「許可しない」を選んだときも、ここから直せます。
        </p>
      </section>
    </div>
  );
}
