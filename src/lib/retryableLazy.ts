import { lazy, type ComponentType, type LazyExoticComponent } from "react";

/**
 * React.lazy は読み込み失敗（圏外・デプロイ後の 404 など）を保持し続けるため、
 * 別タブから戻っても再取得されない。失敗していたときだけ lazy コンポーネントを作り直し、
 * 次に画面を開いたときに import をやり直す。成功済みなら何もしない（再読み込みのちらつきなし）。
 */
export function createRetryableLazy<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>
): { get: () => LazyExoticComponent<T>; resetIfFailed: () => void } {
  let failed = false;
  const make = () =>
    lazy(() =>
      factory().catch((e: unknown) => {
        failed = true;
        throw e;
      })
    );
  let current = make();
  return {
    get: () => current,
    resetIfFailed: () => {
      if (!failed) return;
      failed = false;
      current = make();
    },
  };
}
