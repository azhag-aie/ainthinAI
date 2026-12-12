'use client';

import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Short name of the guarded region, used in the fallback copy. */
  region?: string;
  fallback?: (error: Error, retry: () => void) => ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Guards a UI region so a rendering failure (e.g. a WebGL/Three.js throw)
 * degrades to a retryable panel instead of blanking the whole app.
 */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Keep the stack visible in the console for debugging; no telemetry.
    console.error(`[ErrorBoundary:${this.props.region ?? 'region'}]`, error, info);
  }

  private retry = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (this.props.fallback) return this.props.fallback(error, this.retry);
    return (
      <div
        role="alert"
        className="flex h-full w-full items-center justify-center bg-surface p-8 text-center"
      >
        <div className="max-w-md border border-line bg-surface-elevated p-6">
          <h2 className="font-display text-2xl font-semibold text-ink">
            {this.props.region ?? 'This view'} failed to render
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            {process.env.NODE_ENV === 'development' && error.message
              ? error.message
              : 'An unexpected rendering error occurred. Try reloading this view.'}
          </p>
          <button
            type="button"
            onClick={this.retry}
            className="mt-4 min-h-[44px] border border-line-strong bg-surface px-4 text-xs font-medium text-ink transition-colors hover:border-accent"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
}
