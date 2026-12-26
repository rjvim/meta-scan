import { Component, type ComponentChildren } from "preact";

interface Props {
  children: ComponentChildren;
  /** When this value changes, the boundary tries to render its children again. */
  resetKey?: unknown;
}

interface State {
  failed: boolean;
  resetKey: unknown;
}

/** Shows one plain line when the panel body fails to render. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false, resetKey: this.props.resetKey };

  static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    return props.resetKey !== state.resetKey
      ? { failed: false, resetKey: props.resetKey }
      : null;
  }

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true };
  }

  componentDidCatch(error: unknown): void {
    console.error("MetaScan could not render", error);
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="p-3 text-xs text-gray-600 dark:text-gray-300" role="alert">
          MetaScan could not show this page&apos;s data.
        </div>
      );
    }
    return this.props.children;
  }
}
