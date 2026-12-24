// Second, wider photo search, for recipes that still have no approved photo.
//   node scripts/find-photos-wide.mjs <output folder>
// Uses the full search of Wikimedia Commons and adds its results after the ones find-photos.mjs found.
// A person must still look at every photo before it goes into recipes/photo-choices.json.
import fs from 'node:fs';
import path from 'node:path';
import { loadSet } from './build-recipes.mjs';

const out = process.argv[2];
const HEADERS = { 'User-Agent': 'RecipeImageTool/1.0' };
const FREE = /^(cc0|public domain|pd|cc by(-sa)? [\d.]+)/i;
const PER_DISH = 8;
const API = 'https://commons.wikimedia.org/w/api.php?format=json&formatversion=2&action=query';
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const plain = (html) => (html || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#?\w+;/g, ' ').replace(/\s+/g, ' ').trim();

async function get(url) {
  for (let attempt = 1; attempt <= 6; attempt++) {
    const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(30000) }).catch(() => null);
    if (res?.ok) return res;
    if (res && res.status !== 429 && res.status < 500) return null;
    await wait((Number(res?.headers.get('retry-after')) || 8 * attempt) * 1000);
  }
  return null;
}

/** The service can answer 200 with an error inside, such as "search is too busy". That is not the same as "nothing found". */
async function search(url) {
  for (let attempt = 1; attempt <= 10; attempt++) {
    const body = await (await get(url))?.json().catch(() => null);
    if (body && !body.error) return body;
    await wait(4000 + 2000 * attempt);
  }
  return null;
}

const root = path.resolve(import.meta.dirname, '..');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const approved = read(path.join(root, 'recipes/photo-choices.json'));
const own = read(path.join(root, 'recipes/photo-searches-wide.json'));
const savedFile = path.join(out, 'candidates.json');
const doneFile = path.join(out, 'wide-done.json');
const result = fs.existsSync(savedFile) ? read(savedFile) : {};
const done = fs.existsSync(doneFile) ? read(doneFile) : {};
const used = new Set(Object.entries(approved).map(([id, n]) => result[id]?.[n]?.file));

const recipes = [...loadSet('built-in'), ...loadSet('extra'), ...loadSet('viral')].flatMap(([, r]) => r).filter((r) => !(r.id in approved) && !done[r.id]);
console.log(`${recipes.length} recipes to search`);
for (const r of recipes) {
  const list = (result[r.id] ||= []);
  const seen = new Set(list.map((c) => c.file));
  let added = 0;
  let answered = true;
  for (const words of own[r.id] || [r.name.en.replace(/\(.*?\)/g, '').trim()]) {
    if (added >= PER_DISH) break;
    // Two small requests: one large one is refused as "too busy" much more often.
    const hits = await search(`${API}&list=search&srnamespace=6&srlimit=15&srsearch=${encodeURIComponent(`filetype:bitmap ${words}`)}`);
    await wait(1500);
    if (!hits) { answered = false; continue; }
    const titles = (hits.query?.search || []).map((h) => h.title);
    if (!titles.length) continue;
    const body = await search(`${API}&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=500&iiextmetadatafilter=LicenseShortName|LicenseUrl|Artist&titles=${encodeURIComponent(titles.join('|'))}`);
    await wait(1000);
    if (!body) { answered = false; continue; }
    const pages = (body.query?.pages || []).sort((x, y) => titles.indexOf(x.title) - titles.indexOf(y.title));
    for (const p of pages) {
      if (added >= PER_DISH) break;
      const file = p.title.replace(/^File:/, '');
      const i = p.imageinfo?.[0];
      const licence = plain(i?.extmetadata?.LicenseShortName?.value);
      if (!i || seen.has(file) || used.has(file) || i.width < 500 || !/jpeg|png|webp/.test(i.mime) || !FREE.test(licence)) continue;
      seen.add(file);
      const c = {
        file, page: i.descriptionurl, url: i.thumburl || i.url, author: plain(i.extmetadata?.Artist?.value).slice(0, 120) || 'Unknown',
        licence, licenceUrl: i.extmetadata?.LicenseUrl?.value || null,
      };
      const img = await get(c.url);
      if (img) fs.writeFileSync(path.join(out, `${r.id}__${list.length}.img`), Buffer.from(await img.arrayBuffer()));
      else c.failed = true;
      list.push(c);
      added++;
      await wait(350);
    }
  }
  if (answered) done[r.id] = added || -1;
  fs.writeFileSync(savedFile, JSON.stringify(result, null, 1));
  fs.writeFileSync(doneFile, JSON.stringify(done));
  console.log(new Date().toISOString().slice(11, 19), r.id, added, answered ? '' : 'NO ANSWER');
}
