import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Unhandled error caught by ErrorBoundary", error, info);
  }

  reset = () => this.setState({ error: null });

  render(): ReactNode {
    const { error } = this.state;
    const { children, fallback } = this.props;

    if (!error) return children;
    if (fallback) return fallback(error, this.reset);

    return (
      <div role="alert" className="min-h-screen flex items-center justify-center p-6 bg-background">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-2xl font-bold">Nešto nije u redu</h1>
          <p className="text-muted-foreground">
            Došlo je do neočekivane greške. Pokušajte da osvežite stranicu.
          </p>
          <pre className="text-xs text-left bg-muted p-3 rounded overflow-auto max-h-40">
            {error.message}
          </pre>
          <div className="flex gap-2 justify-center">
            <Button onClick={this.reset}>Pokušaj ponovo</Button>
            <Button variant="outline" onClick={() => window.location.reload()}>
              Osveži stranicu
            </Button>
          </div>
        </div>
      </div>
    );
  }
}
