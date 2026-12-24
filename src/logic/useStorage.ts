import { useCallback, useEffect, useState } from 'react';
import { useApp } from '../appContext';
import { getImageLimitMb, imageCacheBytes } from '../data/imageCache';

export const megabytes = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/** What downloads really use on this device. */
export function useStorage() {
  const { recipes } = useApp();
  const [images, setImages] = useState(0);
  const [limitMb, setLimitMb] = useState(50);
  const refresh = useCallback(async () => {
    setImages(await imageCacheBytes());
    setLimitMb(await getImageLimitMb());
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  const downloaded = recipes.filter((r) => r.origin_set === 'downloaded');
  const recipeBytes = downloaded.length ? new Blob([JSON.stringify(downloaded)]).size : 0;
  return { images, limitMb, recipeBytes, downloaded, refresh };
}
