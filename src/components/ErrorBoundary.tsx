import React from 'react';
import { TRANSLATIONS } from '../utils/translations';
import { ChefHat } from 'lucide-react';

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
        <div className="min-h-screen w-full bg-[#f5f5f0] flex items-center justify-center p-6 font-sans text-[#2d2d2a]">
          <div className="bg-white rounded-[32px] p-8 max-w-md w-full border border-[#e5e5df] shadow-xl text-center space-y-4">
            <div className="w-14 h-14 bg-[#5a5a40] rounded-2xl flex items-center justify-center text-white mx-auto">
              <ChefHat className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-serif font-bold italic text-[#3a3a2a]">
              {t.crashTitle}
            </h2>
            <p className="text-xs text-[#8e8e8e] break-words">
              {t.crashText}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-[#5a5a40] text-white py-3 rounded-xl font-bold text-sm hover:bg-[#4a4a35] transition-colors cursor-pointer"
            >
              {t.reload}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
