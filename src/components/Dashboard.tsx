import { ReactNode, useState } from 'react';
import { ArrowRight, BookOpen, Bookmark, ChevronRight, CircleCheck, CookingPot, Download, Gauge, LogOut, LucideIcon, Settings, X } from 'lucide-react';
import { useApp } from '../appContext';
import { signInWithGooglePopup } from '../firebase';
import { isLow } from '../logic/pantry';
import { Dialog } from './Dialog';
import { AppName, btnOutline, btnPrimary, GoogleMark, Leaf } from './ui';

function Row({ icon, title, sub, onClick }: { icon: ReactNode; title: string; sub?: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="w-full min-h-15 py-1.5 flex items-center gap-3.5 text-left">
      <span className="w-11 h-11 shrink-0 rounded-full bg-sage text-brand-dark font-bold flex items-center justify-center overflow-hidden">{icon}</span>
      <span className="flex-1 min-w-0"><span className="block text-base font-semibold leading-snug">{title}</span>{sub && <span className="block text-[13px] text-muted leading-snug truncate">{sub}</span>}</span>
      <ChevronRight className="w-5 h-5 text-muted shrink-0" aria-hidden />
    </button>
  );
}

function Account({ onClose }: { onClose: () => void }) {
  const { t, user, isGuest, logout, showToast } = useApp();
  const [busy, setBusy] = useState(false);
  const google = async () => {
    setBusy(true);
    try {
      await signInWithGooglePopup(); // App reacts to the new session.
      onClose();
    } catch (error) {
      console.error('Google sign-in failed:', error);
      showToast(navigator.onLine ? t.loginFailed : t.loginOffline, 'error');
      setBusy(false);
    }
  };
  return (
    <Dialog title={t.myAccount} closeLabel={t.close} onClose={onClose}>
      <p className="font-semibold text-base break-words">{isGuest ? t.guestName : user.name}</p>
      <p className="text-sm text-muted break-words">{isGuest ? t.guestStatus : user.email}</p>
      {isGuest && <p className="mt-3 text-[15px] leading-relaxed">{t.accountHint}</p>}
      <div className="mt-5 space-y-2.5">
        {isGuest && <button type="button" disabled={busy} onClick={() => void google()} className={`${btnPrimary} w-full`}><GoogleMark /> {busy ? t.signingIn : t.loginGoogle}</button>}
        <button type="button" disabled={busy} onClick={() => { onClose(); logout(); }} className={`${btnOutline} w-full`}><LogOut className="w-5 h-5" aria-hidden /> {t.logout}</button>
      </div>
    </Dialog>
  );
}

/** Opens from the RASA logo: numbers from the user's own kitchen on top, account and settings at the bottom. */
export function Dashboard({ onClose }: { onClose: () => void }) {
  const { t, user, isGuest, recipes, matchOf, pantry, saved, setPantryUi, goTab, push } = useApp();
  const [account, setAccount] = useState(false);
  const name = isGuest ? t.guestName : user.name;
  const ready = pantry.items.length ? recipes.filter((r) => { const m = matchOf(r); return m.have > 0 && !m.missing.length; }).length : 0;
  const go = (work: () => void) => () => { onClose(); work(); };
  const stats: { Icon: LucideIcon; count: number; label: string; run: () => void }[] = [
    { Icon: CircleCheck, count: ready, label: t.readyNow, run: () => { setPantryUi({ manage: false, place: 'all' }); goTab('pantry'); } },
    { Icon: CookingPot, count: pantry.items.length, label: t.inMyPantry, run: () => { setPantryUi({ manage: false }); goTab('pantry'); } },
    { Icon: Bookmark, count: saved.length, label: t.savedRecipesTitle, run: () => goTab('saved') },
    { Icon: Gauge, count: pantry.items.filter(isLow).length, label: t.runningLow, run: () => { setPantryUi({ manage: true, group: 'low' }); goTab('pantry'); } },
  ];
  if (account) return <Account onClose={onClose} />;
  return (
    <Dialog drawer title={t.dashboard} closeLabel={t.close} onClose={onClose} footer={
      <div className="bg-white rounded-t-[1.75rem] shadow-soft px-5 pt-2 pb-4">
        <Row icon={user.avatar ? <img src={user.avatar} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" /> : name.charAt(0).toUpperCase()} title={t.myAccount} sub={isGuest ? t.guestStatus : user.email} onClick={() => setAccount(true)} />
        <Row icon={<Settings className="w-5 h-5" aria-hidden />} title={t.settings} sub={t.settingsSub} onClick={go(() => push({ kind: 'settings' }))} />
      </div>
    }>
      {(close) => (
        <div className="px-5 pt-5 pb-6">
          <div className="flex items-center justify-between text-brand">
            <span className="flex items-center gap-2.5"><Leaf className="w-8 h-8" /><span className="text-2xl font-extrabold tracking-wide text-ink"><AppName /></span></span>
            <button type="button" onClick={close} aria-label={t.close} className="w-12 h-12 -mr-2 flex items-center justify-center text-ink"><X className="w-6 h-6" aria-hidden /></button>
          </div>
          <h2 className="mt-3 text-2xl font-extrabold tracking-[-0.03em]">{t.dashboard}</h2>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {stats.map(({ Icon, count, label, run }) => (
              <button key={label} type="button" onClick={go(run)} className="bg-white rounded-3xl shadow-soft p-4 text-left flex flex-col">
                <Icon className="w-5 h-5 text-brand" aria-hidden />
                <span className="mt-2 text-[1.7rem] leading-none font-extrabold tracking-tight tabular-nums">{count}</span>
                <span className="mt-1.5 text-[13px] leading-snug text-muted">{label}</span>
              </button>
            ))}
          </div>
          <div className="mt-4">
            <Row icon={<Download className="w-5 h-5" aria-hidden />} title={t.downloadsHeading} sub={t.downloadsSub} onClick={go(() => push({ kind: 'downloads' }))} />
            <Row icon={<BookOpen className="w-5 h-5" aria-hidden />} title={t.aboutHeading} onClick={go(() => push({ kind: 'settings', open: 'credits' }))} />
          </div>
          {!pantry.items.length && <button type="button" onClick={go(() => push({ kind: 'add', to: 'pantry' }))} className={`${btnPrimary} w-full mt-3`}>{t.addIngredients} <ArrowRight className="w-5 h-5" aria-hidden /></button>}
        </div>
      )}
    </Dialog>
  );
}
