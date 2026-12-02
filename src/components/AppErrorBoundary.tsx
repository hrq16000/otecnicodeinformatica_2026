import { Component, type ErrorInfo, type ReactNode } from "react";
import { ErrorRecovery } from "@/components/ErrorRecovery";

type Props = { children: ReactNode };
type State = { hasError: boolean };

export class AppErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[app:error-boundary]", { error, info });
  }

  override render() {
    if (!this.state.hasError) return this.props.children;

    return <ErrorRecovery kind="unavailable" />;
  }
}
