import { useEffect, useState } from 'react';
import { clearDownloadedRecipes } from '../data/db';
import { clearImageCache, getImageLimitMb, IMAGE_LIMITS_MB, imageCacheBytes, setImageLimitMb } from '../data/imageCache';
import type { StoredRecipe } from '../data/types';
import { fill, Language, TRANSLATIONS } from '../utils/translations';
import { Dialog } from './Dialog';

interface Props {
  lang: Language;
  setLang: (l: Language) => void;
  recipes: StoredRecipe[];
  onRecipesChanged: () => Promise<void>;
  onClose: () => void;
  showToast: (message: string, type?: 'success' | 'error') => void;
}

export function SettingsDialog({ lang, setLang, recipes, onRecipesChanged, onClose, showToast }: Props) {
  const t = TRANSLATIONS[lang];
  const downloaded = recipes.filter((r) => r.origin_set === 'downloaded').length;
  const [bytes, setBytes] = useState(0);
  const [limit, setLimit] = useState(50);

  useEffect(() => {
    void imageCacheBytes().then(setBytes);
    void getImageLimitMb().then(setLimit);
  }, []);

  const removeRecipes = async () => {
    await clearDownloadedRecipes();
    await onRecipesChanged();
    showToast(t.downloadsCleared);
  };
  const removeImages = async () => {
    await clearImageCache();
    setBytes(0);
    showToast(t.imagesCleared);
  };
  const changeLimit = async (mb: number) => {
    setLimit(mb);
    await setImageLimitMb(mb);
    setBytes(await imageCacheBytes());
  };

  const choice = (on: boolean) => `flex-1 py-3 rounded-xl font-bold text-sm cursor-pointer ${on ? 'bg-[#5a5a40] text-white' : 'bg-[#f0f0e8] text-[#5a5a40]'}`;
  const action = 'w-full py-3 rounded-xl font-bold text-sm border border-[#d9d9d0] cursor-pointer disabled:opacity-50 disabled:cursor-default';

  return (
    <Dialog title={t.settings} closeLabel={t.close} onClose={onClose}>
      <div className="space-y-7">
        <section>
          <h3 className="font-bold mb-2">{t.language}</h3>
          <div className="flex gap-2">
            <button type="button" aria-pressed={lang === 'ms'} onClick={() => setLang('ms')} className={choice(lang === 'ms')} lang="ms">Bahasa Melayu</button>
            <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')} className={choice(lang === 'en')} lang="en">English</button>
          </div>
        </section>
        <section className="space-y-3">
          <h3 className="font-bold">{t.storageHeading}</h3>
          <p className="flex justify-between text-sm"><span>{t.storageRecipes}</span><strong>{fill(t.showingRecipes, { count: downloaded })}</strong></p>
          <button type="button" className={action} disabled={!downloaded} onClick={removeRecipes}>{t.clearDownloads}</button>
          <p className="flex justify-between text-sm pt-2"><span>{t.storageImages}</span><strong>{(bytes / 1024 / 1024).toFixed(1)} MB</strong></p>
          <button type="button" className={action} disabled={!bytes} onClick={removeImages}>{t.clearImages}</button>
          <p className="text-sm pt-2">{t.storageLimit}</p>
          <div className="flex gap-2">
            {IMAGE_LIMITS_MB.map((mb) => <button key={mb} type="button" aria-pressed={limit === mb} onClick={() => changeLimit(mb)} className={choice(limit === mb)}>{mb} MB</button>)}
          </div>
          <p className="text-sm text-[#5c5c4e] leading-relaxed">{t.storageNote}</p>
        </section>
        <section>
          <h3 className="font-bold mb-2">{t.aboutHeading}</h3>
          <p className="text-sm text-[#5c5c4e] leading-relaxed">{t.aboutText}</p>
        </section>
      </div>
    </Dialog>
  );
}
