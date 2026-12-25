import { ReactNode, useEffect, useState } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Bell, BookOpen, Check, ChevronRight, Download, Globe, Image, Info, LogOut, LucideIcon, ShieldCheck, Vibrate } from 'lucide-react';
import { useApp } from '../appContext';
import { getCountry } from '../data/countries';
import { getPreference, setPreference } from '../data/db';
import { clearImageCache, IMAGE_LIMITS_MB, setImageLimitMb } from '../data/imageCache';
import { AlertSettings, DEFAULT_ALERTS } from '../logic/alarm';
import { hapticsOn, setHaptics } from '../native/haptics';
import { megabytes, useStorage } from '../logic/useStorage';
import { fill } from '../utils/translations';
import { Confirm, Dialog } from './Dialog';
import { Brand, btn, btnOutline, card, Chip, Flag, Page, Toggle } from './ui';

function Row({ Icon, title, sub, onClick, disabled }: { Icon: LucideIcon; title: string; sub: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`${card} w-full text-left p-4 flex items-center gap-4 hover:bg-surface disabled:opacity-60 disabled:cursor-default`}>
      <Icon className="w-6 h-6 text-brand shrink-0" aria-hidden />
      <span className="flex-1 min-w-0"><span className="block text-base font-semibold">{title}</span><span className="block text-sm text-muted leading-snug">{sub}</span></span>
      <ChevronRight className="w-5 h-5 text-muted shrink-0" aria-hidden />
    </button>
  );
}
const Head = ({ Icon, title, sub }: { Icon: LucideIcon; title: string; sub: string }) => (
  <div className="flex items-start gap-4"><Icon className="w-6 h-6 text-brand shrink-0 mt-0.5" aria-hidden /><div><h2 className="text-lg font-semibold leading-snug">{title}</h2><p className="text-sm text-muted">{sub}</p></div></div>
);
const Text = ({ children }: { children: ReactNode }) => <p className="text-[15px] leading-relaxed">{children}</p>;

export function SettingsView({ start }: { start?: 'credits' }) {
  const { t, lang, setLang, user, isGuest, logout, recipes, push, showToast } = useApp();
  const { images, limitMb, recipeBytes, downloaded, refresh } = useStorage();
  const [open, setOpen] = useState<'images' | 'alerts' | 'credits' | 'privacy' | 'about' | null>(start ?? null);
  const [alerts, setAlerts] = useState<AlertSettings>(DEFAULT_ALERTS);
  const [version, setVersion] = useState('');
  const [touch, setTouch] = useState(hapticsOn());

  useEffect(() => {
    void getPreference('timerAlerts', DEFAULT_ALERTS).then(setAlerts, () => {});
    if (Capacitor.isNativePlatform()) void CapacitorApp.getInfo().then((i) => setVersion(i.version), () => {});
  }, []);

  const attempt = async (work: () => Promise<unknown>, done?: string) => {
    try {
      await work();
      if (done) showToast(done);
    } catch (error) {
      console.error('Setting not changed:', error);
      showToast(t.actionFailed, 'error');
    }
    await refresh();
  };
  const changeAlerts = (part: Partial<AlertSettings>) => {
    const next = { ...alerts, ...part };
    setAlerts(next);
    void attempt(() => setPreference('timerAlerts', next));
  };

  const close = () => setOpen(null);
  const versionText = version ? fill(t.appVersion, { version }) : t.webVersion;
  const photos = recipes.filter((r) => r.image);
  const countries = new Set(recipes.filter((r) => r.origin_set === 'built-in').map((r) => r.country)).size;
  const extra = [...new Set(downloaded.map((r) => r.country))];
  const share = Math.min(100, (images / 1024 / 1024 / limitMb) * 100);

  return (
    <Page title={t.settings} narrow>
      <h1 className="sr-only">{t.settings}</h1>
      <div className="space-y-3">
        <section className="bg-sage rounded-3xl p-4">
          <Head Icon={Globe} title={t.language} sub={t.languageSub} />
          <div className="grid grid-cols-2 gap-2 mt-3">
            {([['en', 'English (EN)'], ['ms', 'Bahasa Melayu (BM)']] as const).map(([id, name]) => (
              <button key={id} type="button" lang={id} aria-pressed={lang === id} onClick={() => setLang(id)} className={`${btn} px-1 gap-1 text-[13px]! ${lang === id ? 'bg-brand text-white' : 'bg-white'}`}>{lang === id && <Check className="w-4 h-4 shrink-0" aria-hidden />}{name}</button>
            ))}
          </div>
        </section>

        <section className={`${card} p-4`}>
          <Head Icon={Download} title={t.downloadsHeading} sub={t.downloadsSub} />
          <dl className="mt-3 divide-y divide-line text-[15px]">
            <div className="py-3"><dt className="font-medium">{t.offlineCuisines}</dt><dd className="text-sm text-muted">{fill(t.offlineCuisinesValue, { count: countries, recipes: recipes.length - downloaded.length })}</dd></div>
            {extra.map((id) => {
              const country = getCountry(id);
              return country && <div key={id} className="py-3 flex items-center gap-3"><Flag country={country} /><dt className="flex-1 font-medium">{country.name[lang]}</dt><dd className="text-sm text-muted">{fill(t.downloadedCount, { count: downloaded.filter((r) => r.country === id).length })}</dd></div>;
            })}
          </dl>
          {!extra.length && <p className="text-sm text-muted leading-relaxed">{t.noDownloads}</p>}
          <h3 className="mt-3 text-[15px] font-medium">{t.storageUsed}</h3>
          <div className="my-2 h-2 rounded-full bg-sage overflow-hidden" role="progressbar" aria-label={t.storageUsed} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share)}><div className="h-full bg-brand rounded-full" style={{ width: `${share}%` }} /></div>
          <p className="text-sm text-muted">{fill(t.storageOfImages, { size: megabytes(images), limit: `${limitMb} MB` })}</p>
          <p className="text-sm text-muted">{fill(t.storageOfRecipes, { size: megabytes(recipeBytes) })}</p>
          <button type="button" onClick={() => push({ kind: 'downloads' })} className="mt-1 -mb-2 w-full min-h-12 flex items-center justify-between text-brand font-medium text-[15px]">{t.manageDownloads} <ChevronRight className="w-5 h-5" aria-hidden /></button>
        </section>

        <Row Icon={Image} title={t.clearImages} sub={fill(t.clearImagesSub, { size: megabytes(images) })} disabled={!images} onClick={() => setOpen('images')} />
        <section className={`${card} p-4`}>
          <h2 className="text-[15px] font-medium mb-2">{t.storageLimit}</h2>
          <div className="flex gap-2">{IMAGE_LIMITS_MB.map((mb) => <Chip key={mb} on={limitMb === mb} onClick={() => void attempt(() => setImageLimitMb(mb))}>{mb} MB</Chip>)}</div>
        </section>
        <section className={`${card} px-4 py-2 flex items-center gap-4`}>
          <Vibrate className="w-6 h-6 text-brand shrink-0" aria-hidden />
          <div className="flex-1 min-w-0"><Toggle label={t.touchFeedback} on={touch} onChange={(on) => { setTouch(on); void attempt(() => setHaptics(on)); }} /><p className="text-sm text-muted leading-snug pb-2">{t.touchFeedbackSub}</p></div>
        </section>
        <Row Icon={Bell} title={t.notifications} sub={t.notificationsSub} onClick={() => setOpen('alerts')} />
        <Row Icon={BookOpen} title={t.aboutHeading} sub={fill(t.creditsCount, { count: photos.length })} onClick={() => setOpen('credits')} />
        <Row Icon={ShieldCheck} title={t.privacy} sub={t.privacySub} onClick={() => setOpen('privacy')} />
        <Row Icon={Info} title={t.aboutApp} sub={versionText} onClick={() => setOpen('about')} />

        <section className={`${card} p-4 flex items-center gap-3`}>
          {user.avatar ? <img src={user.avatar} alt="" referrerPolicy="no-referrer" className="w-11 h-11 rounded-full object-cover" /> : <span className="w-11 h-11 rounded-full bg-sage text-brand-dark font-semibold flex items-center justify-center shrink-0" aria-hidden>{(isGuest ? t.guestName : user.name).charAt(0).toUpperCase()}</span>}
          <div className="flex-1 min-w-0"><h2 className="font-semibold truncate"><span className="sr-only">{t.account}: </span>{isGuest ? t.guestName : user.name}</h2><p className="text-sm text-muted truncate">{isGuest ? t.guestStatus : user.email}</p></div>
          <button type="button" onClick={logout} className={`${btnOutline} px-4 shrink-0`}><LogOut className="w-5 h-5" aria-hidden /> {t.logout}</button>
        </section>
      </div>

      {open === 'images' && <Confirm title={t.clearImages} text={t.clearImagesText} yes={t.deleteBtn} no={t.cancel} closeLabel={t.close} onNo={close} onYes={() => { close(); void attempt(clearImageCache, t.imagesCleared); }} />}
      {open === 'alerts' && (
        <Dialog title={t.notifications} closeLabel={t.close} onClose={close}>
          <p className="text-sm text-muted mb-2">{t.notificationsSub}</p>
          <Toggle label={t.timerSound} on={alerts.sound} onChange={(sound) => changeAlerts({ sound })} />
          <Toggle label={t.timerVibrate} on={alerts.vibrate} onChange={(vibrate) => changeAlerts({ vibrate })} />
        </Dialog>
      )}
      {open === 'credits' && (
        <Dialog title={t.aboutHeading} closeLabel={t.close} onClose={close}>
          <div className="space-y-3"><Text>{t.halalNote}</Text><Text>{t.aboutText}</Text><p className="text-sm text-muted">{t.fontCredit}</p></div>
          <ul className="mt-4 divide-y divide-line">
            {photos.map((r) => (
              <li key={r.id}><a href={r.image!.page} target="_blank" rel="noopener noreferrer" className="block py-3"><span className="block text-[15px] font-medium">{r.name[lang]}</span><span className="block text-[13px] text-muted underline break-words">{fill(t.photoBy, { author: r.image!.author, licence: r.image!.licence })}</span></a></li>
            ))}
          </ul>
        </Dialog>
      )}
      {open === 'privacy' && (
        <Dialog title={t.privacy} closeLabel={t.close} onClose={close}>
          <ul className="list-disc pl-5 space-y-3 text-[15px] leading-relaxed">{[t.privacy1, t.privacy2, t.privacy3, t.privacy4].map((line) => <li key={line}>{line}</li>)}</ul>
        </Dialog>
      )}
      {open === 'about' && <Dialog title={t.aboutApp} closeLabel={t.close} onClose={close}><div className="space-y-3"><Brand /><Text>{t.aboutAppText}</Text><p className="text-sm text-muted">{versionText}</p></div></Dialog>}
    </Page>
  );
}
