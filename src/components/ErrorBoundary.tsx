import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface State { hasError: boolean }

class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled UI error:", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main id="main-content" className="flex min-h-screen items-center justify-center bg-background px-6">
        <div role="alert" className="max-w-md text-center">
          <h1 className="font-heading text-2xl font-semibold text-foreground">Something went wrong</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            This page hit an unexpected problem. Please go back to the homepage and try again.
          </p>
          <Button asChild className="mt-6">
            <a href="/">Back to home</a>
          </Button>
        </div>
      </main>
    );
  }
}

export default ErrorBoundary;
