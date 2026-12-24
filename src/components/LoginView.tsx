import { useState } from 'react';
import { User as UserIcon } from 'lucide-react';
import { signInWithGooglePopup } from '../firebase';
import { Language, TRANSLATIONS } from '../utils/translations';
import { Brand, btnOutline, btnPrimary, LanguageSwitch, Leaf } from './ui';

export function LoginView({ lang, setLang, onGuest }: { lang: Language; setLang: (l: Language) => void; onGuest: () => void }) {
  const t = TRANSLATIONS[lang];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<'loginFailed' | 'loginDomainBlocked' | 'loginOffline' | null>(null);

  const google = async () => {
    setBusy(true);
    setError(null);
    try {
      await signInWithGooglePopup(); // App reacts to the new session.
    } catch (e: any) {
      console.error('Google sign-in failed:', e);
      setError(e?.code === 'auth/unauthorized-domain' ? 'loginDomainBlocked' : e?.code === 'auth/network-request-failed' || navigator.onLine === false ? 'loginOffline' : 'loginFailed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-app bg-white flex flex-col">
      <header className="h-16 flex items-center px-4 border-b border-line justify-between gap-2 shrink-0">
        <Brand lang={lang} />
        <LanguageSwitch lang={lang} setLang={setLang} />
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm text-center">
          <span className="w-24 h-24 rounded-full bg-sage text-brand flex items-center justify-center mx-auto"><Leaf className="w-13 h-13" /></span>
          <h1 className="text-[1.75rem] font-bold tracking-tight mt-6">{t.loginTitle}</h1>
          <p className="text-[15px] text-muted leading-relaxed mt-2">{t.loginIntro}</p>
          <div className="mt-8 space-y-3">
            <button type="button" onClick={google} disabled={busy} className={`${btnPrimary} w-full`}>
              <svg className="w-6 h-6 bg-white rounded-full p-0.5" viewBox="0 0 24 24" aria-hidden>
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              {busy ? t.signingIn : t.loginGoogle}
            </button>
            {error && <p role="alert" className="text-sm text-danger border border-danger rounded-xl p-3.5">{t[error]}</p>}
            <p className="text-sm text-muted">{t.or}</p>
            <button type="button" onClick={onGuest} disabled={busy} className={`${btnOutline} w-full`}>
              <UserIcon className="w-5 h-5" aria-hidden /> {t.loginGuest}
            </button>
            <p className="text-sm text-muted">{t.loginGuestNote}</p>
          </div>
        </div>
      </main>
    </div>
  );
}
