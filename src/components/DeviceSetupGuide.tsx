/**
 * メニュータブの「使い方」に出す、位置情報の許可の案内の中身。
 * - 位置情報：毎回聞かれないように「許可」にしておく。
 * 端末の設定を案内するだけで、アプリからは何も変えない。
 * 2つの手順は iPad・PC では横に2つ、スマホでは縦に並べる。
 */
export function DeviceSetupBody() {
  return (
    <div>
      <p className="hm-note mb-3 text-[13px] leading-relaxed">
        店舗タブで近くのお店を出すのに現在地を使います。「許可」にしておくと、開くたびに聞かれません。
      </p>
      <div className="grid grid-cols-1 gap-x-8 gap-y-4 trw:grid-cols-2">
        <div>
          <p className="hm-h mb-1.5 text-[13px] text-ink">iPhone・iPad（Safari）</p>
          <ol className="list-decimal space-y-1.5 pl-5 text-[13px] leading-relaxed text-sub">
            <li>「設定」→「プライバシーとセキュリティ」→「位置情報サービス」をオン</li>
            <li>同じ画面の「Safari の Web サイト」を「App の使用中」にし、「正確な位置情報」をオン</li>
            <li>
              「設定」→「アプリ」→「Safari」→「位置情報」を「許可」にする（古い iOS は「設定」→「Safari」）
            </li>
          </ol>
        </div>
        <div>
          <p className="hm-h mb-1.5 text-[13px] text-ink">パソコン・Android（Chrome）</p>
          <ol className="list-decimal space-y-1.5 pl-5 text-[13px] leading-relaxed text-sub">
            <li>アドレスバーの左のマークを押す</li>
            <li>「サイトの設定」→「位置情報」を「許可」にする</li>
          </ol>
        </div>
      </div>
      <p className="hm-note mt-3 text-[13px] leading-relaxed">
        Web のアプリなので「常に」は選べませんが、「許可」にすれば使うたびに聞かれません。前に「許可しない」を選んだときも、ここから直せます。
      </p>
    </div>
  );
}
