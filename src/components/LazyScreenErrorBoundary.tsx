import React from "react";

type Props = {
  children: React.ReactNode;
  /** タブ切替などで値が変わったら、失敗状態を解除して再表示を試みる */
  resetKey?: string;
};

type State = { hasError: boolean };

/**
 * lazy 読み込みの失敗（圏外や、デプロイ後に古いチャンクが 404 になる場合）で
 * 画面全体が白くならないようにする。下部ナビは外側（AppShell）に残す。
 */
export class LazyScreenErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: Props) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="space-y-3 rounded-card border border-line bg-surface p-5 text-center"
        >
          <p className="text-sm font-extrabold text-ink">読み込めませんでした</p>
          <p className="text-xs font-medium leading-relaxed text-sub">
            通信状況を確認するか、再読み込みしてください。
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-[44px] w-full rounded-control bg-main text-sm font-extrabold text-white"
          >
            再読み込み
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
