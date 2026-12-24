import { useState } from 'react';
import { User as UserIcon } from 'lucide-react';
import { signInWithGooglePopup } from '../firebase';
import { Language, TRANSLATIONS } from '../utils/translations';
import { Brand, btnOutline, btnPrimary, GoogleMark, LanguageSwitch, Leaf } from './ui';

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
    <div className="min-h-app bg-paper flex flex-col">
      <header className="h-16 flex items-center px-4 justify-between gap-2 shrink-0">
        <Brand />
        <LanguageSwitch lang={lang} setLang={setLang} />
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm text-center">
          <span className="w-24 h-24 rounded-full bg-sage text-brand flex items-center justify-center mx-auto"><Leaf className="w-13 h-13" /></span>
          <h1 className="text-[2rem] font-extrabold tracking-[-0.03em] mt-6">{t.loginTitle}</h1>
          <p className="text-base font-medium text-brand mt-1">{t.tagline}</p>
          <p className="text-[15px] text-muted leading-relaxed mt-3">{t.loginIntro}</p>
          <div className="mt-8 space-y-3">
            <button type="button" onClick={google} disabled={busy} className={`${btnPrimary} w-full`}>
              <GoogleMark />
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
