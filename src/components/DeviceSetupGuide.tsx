import { MapPin } from "lucide-react";
import { QDecor, Q_CARD, qPill } from "./QDecor";

/**
 * メニュータブの「端末の設定の案内」。
 * - 位置情報：毎回聞かれないように「許可」にしておく。
 * 端末の設定を案内するだけで、アプリからは何も変えない。
 */
export function DeviceSetupGuide() {
  return (
    <section className={`${Q_CARD} p-4`}>
      <QDecor tone="appo" icon={MapPin} />
      <h2 className={`mb-2 ${qPill("appo")}`}>
        位置情報を毎回聞かれないように
      </h2>
      <p className="mb-2 text-xs font-medium leading-relaxed text-sub">
        店舗タブで近くのお店を出すのに現在地を使います。「許可」にしておくと、開くたびに聞かれません。
      </p>
      <div className="grid gap-x-6 gap-y-3 md:grid-cols-2">
        <div>
          <p className="mb-1 text-xs font-semibold text-ink">
            iPhone・iPad（Safari）
          </p>
          <ol className="list-decimal space-y-1.5 pl-5 text-xs font-medium text-sub">
            <li>
              「設定」→「プライバシーとセキュリティ」→「位置情報サービス」をオン
            </li>
            <li>
              同じ画面の「Safari の Web サイト」を「App
              の使用中」にし、「正確な位置情報」をオン
            </li>
            <li>
              「設定」→「アプリ」→「Safari」→「位置情報」を「許可」にする（古い
              iOS は「設定」→「Safari」）
            </li>
          </ol>
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold text-ink">
            パソコン・Android（Chrome）
          </p>
          <ol className="list-decimal space-y-1.5 pl-5 text-xs font-medium text-sub">
            <li>アドレスバーの左のマークを押す</li>
            <li>「サイトの設定」→「位置情報」を「許可」にする</li>
          </ol>
        </div>
      </div>
      <p className="mt-2 text-xs font-medium leading-relaxed text-sub">
        Web
        のアプリなので「常に」は選べませんが、「許可」にすれば使うたびに聞かれません。前に「許可しない」を選んだときも、ここから直せます。
      </p>
    </section>
  );
}
