import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled application error:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F7F9] text-[#0D1829] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#D4D8E2] p-8 rounded-sm">
            <h1 className="font-display text-2xl font-medium mb-3">
              Something interrupted your visit
            </h1>
            <p className="text-sm text-[#4A576B] mb-6 leading-relaxed">
              We caught an unexpected error while loading this view. You can refresh to resume safely.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium bg-[#10233F] text-[#F7F7F9] hover:bg-[#091528] transition-colors rounded-sm"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
