import React from 'react';
import { TRANSLATIONS } from '../utils/translations';
import { TriangleAlert } from 'lucide-react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  declare props: Readonly<{ children: React.ReactNode }>;
  state: State = { hasError: false, errorMessage: '' };

  constructor(props: { children: React.ReactNode }) {
    super(props);
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected application error.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      const t = TRANSLATIONS[localStorage.getItem('pantry_lang') === 'en' ? 'en' : 'ms'];
      return (
        <div className="min-h-app bg-white text-ink flex flex-col items-center justify-center p-6 text-center" role="alert">
          <span className="w-20 h-20 rounded-full bg-sage text-brand flex items-center justify-center"><TriangleAlert className="w-9 h-9" aria-hidden /></span>
          <h1 className="mt-4 text-xl font-semibold">{t.crashTitle}</h1>
          <p className="mt-1 text-[15px] text-muted">{t.crashText}</p>
          <button type="button" onClick={() => window.location.reload()} className="mt-6 min-h-12 px-6 rounded-xl bg-brand text-white font-medium">{t.reload}</button>
        </div>
      );
    }

    return this.props.children;
  }
}
