import { Component, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { PUBLIC_SITE_COPY } from '@/data';

export interface ErrorBoundaryProps {
  readonly children: ReactNode;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
  readonly errorMessage: string;
}

function getBoundaryLanguage(): 'en' | 'hi' {
  if (typeof document !== 'undefined' && document.documentElement.lang === 'hi') {
    return 'hi';
  }
  return 'en';
}

/**
 * Application-level React error boundary providing accessible bilingual error recovery.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected rendering error occurred.',
    };
  }

  private readonly handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  public override render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const copy = PUBLIC_SITE_COPY[getBoundaryLanguage()].errorBoundary;

    return (
      <div
        role="alert"
        className="mx-auto my-10 max-w-xl rounded-xl border border-status-danger-border bg-status-danger-bg p-6 text-status-danger-text shadow-card"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="space-y-3">
            <h1 className="text-lg font-semibold">{copy.title}</h1>
            <p className="text-sm leading-relaxed">{copy.body}</p>
            <p className="rounded-md bg-surface-card px-3 py-2 font-mono text-xs text-ink-secondary">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-ink-inverse hover:bg-brand-800"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {copy.retryButton}
            </button>
          </div>
        </div>
      </div>
    );
  }
}
