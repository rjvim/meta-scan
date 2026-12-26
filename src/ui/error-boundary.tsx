import { Component, type ComponentChildren } from "preact";

interface State {
  failed: boolean;
}

/** Shows one plain line when the panel body fails to render. */
export class ErrorBoundary extends Component<{ children: ComponentChildren }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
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
