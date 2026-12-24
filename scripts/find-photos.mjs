// Collects openly licensed photo candidates from Wikimedia Commons for a person to check.
//   node scripts/find-photos.mjs <COUNTRY> <output folder>
// Nothing is used in the app until it is approved in recipes/photo-choices.json.
import fs from 'node:fs';
import path from 'node:path';
import { loadSet } from './build-recipes.mjs';

const [country, out] = process.argv.slice(2);
const HEADERS = { 'User-Agent': 'RecipeImageTool/1.0' };
const FREE = /^(cc0|public domain|pd|cc by(-sa)? [\d.]+)/i;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

// One request at a time with a pause between them, and wait as long as the site asks.
const PAUSE_MS = 700;
let last = 0;
async function get(url) {
  for (let attempt = 1; attempt <= 6; attempt++) {
    await wait(Math.max(0, last + PAUSE_MS - Date.now()));
    const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(25000) }).catch(() => null);
    last = Date.now();
    if (res?.ok) return res;
    if (res && res.status !== 429 && res.status < 500) return null;
    await wait((Number(res?.headers.get('retry-after')) || 5 * attempt) * 1000);
  }
  return null;
}

async function api(host, params) {
  const url = `https://${host}/w/api.php?` + new URLSearchParams({ format: 'json', formatversion: '2', action: 'query', ...params });
  for (let attempt = 1; attempt <= 4; attempt++) {
    const body = await (await get(url))?.json().catch(() => null);
    if (body && !body.error) return body.query || {};
    await wait(5000 * attempt);
  }
  throw new Error(`No answer from ${host}`);
}

const INFO = {
  prop: 'imageinfo',
  iiprop: 'url|extmetadata|size|mime',
  iiurlwidth: '640',
  iiextmetadatafilter: 'LicenseShortName|LicenseUrl|Artist',
};
const plain = (html) => (html || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

function toCandidate(page) {
  const i = page.imageinfo?.[0];
  if (!i || !/jpeg|png|webp/.test(i.mime) || i.width < 500) return null;
  const licence = plain(i.extmetadata?.LicenseShortName?.value);
  if (!FREE.test(licence)) return null;
  return {
    file: page.title.replace(/^File:/, ''),
    page: i.descriptionurl,
    url: i.thumburl || i.url,
    author: plain(i.extmetadata?.Artist?.value).slice(0, 120) || 'Unknown',
    licence,
    licenceUrl: i.extmetadata?.LicenseUrl?.value || null,
  };
}

const sets = [...loadSet('built-in'), ...loadSet('extra')];
const recipes = sets.filter(([c]) => c === country).flatMap(([, r]) => r);
const searchesFile = path.resolve(import.meta.dirname, '../recipes/photo-searches.json');
const searches = fs.existsSync(searchesFile) ? JSON.parse(fs.readFileSync(searchesFile, 'utf8')) : {};
fs.mkdirSync(out, { recursive: true });
const MAX = 4;
// Finished recipes are kept, so the script can be stopped and started again.
const saved = path.join(out, 'candidates.json');
const result = fs.existsSync(saved) ? JSON.parse(fs.readFileSync(saved, 'utf8')) : {};

// Commons search is often overloaded, so photos come from the dish's Wikipedia articles and
// Commons categories. Files named after the dish are put first.
const words = (text) => text.toLowerCase().normalize('NFD').replace(/\(.*?\)/g, '').match(/[a-z]{3,}/g) || [];

async function handle(r) {
  const names = searches[r.id] || [r.name.en.replace(/\(.*?\)/g, '').trim(), r.name.ms];
  const found = new Map();
  const add = (pages) => (pages || []).forEach((p) => {
    const c = toCandidate(p);
    if (c && !found.has(c.file)) found.set(c.file, c);
  });
  const score = (c) => {
    const file = words(c.file);
    return Math.max(...names.map((n) => { const w = words(n); return w.length ? w.filter((x) => file.some((f) => f.startsWith(x))).length / w.length : 0; }));
  };
  const enough = () => [...found.values()].filter((c) => score(c) === 1).length >= MAX;

  let lead = null;
  if (r.wiki) {
    const page = await api('en.wikipedia.org', { prop: 'pageimages', piprop: 'name', titles: r.wiki, redirects: '1' });
    lead = page.pages?.[0]?.pageimage?.replaceAll('_', ' ') || null;
    add((await api('en.wikipedia.org', { ...INFO, generator: 'images', titles: r.wiki, redirects: '1', gimlimit: '50' })).pages);
  }
  for (const name of new Set([...names, r.wiki].filter(Boolean))) {
    if (enough()) break;
    add((await api('commons.wikimedia.org', { ...INFO, generator: 'categorymembers', gcmtitle: `Category:${name}`, gcmtype: 'file', gcmlimit: '30' })).pages);
  }
  for (const host of ['ms.wikipedia.org', 'id.wikipedia.org']) {
    if (enough() || !['MY', 'ID', 'SG'].includes(r.country)) break;
    add((await api(host, { ...INFO, generator: 'images', titles: r.name.ms, redirects: '1', gimlimit: '30' })).pages);
  }
  const ranked = [...found.values()].map((c) => ({ c, s: score(c) + (c.file.replaceAll('_', ' ') === lead ? 0.6 : 0) }))
    .filter((x) => x.s > 0.3).sort((a, b) => b.s - a.s);
  const list = ranked.slice(0, MAX).map((x) => x.c);
  for (const [n, c] of list.entries()) {
    const res = await get(c.url);
    if (res) fs.writeFileSync(path.join(out, `${r.id}__${n}.img`), Buffer.from(await res.arrayBuffer()));
    else c.failed = true;
  }
  result[r.id] = list;
  fs.writeFileSync(saved, JSON.stringify(result, null, 1));
}

for (const r of recipes) {
  if (result[r.id]) continue;
  await handle(r).catch((error) => console.log(`${r.id}: ${error.message}`));
}
const all = Object.values(result).flat();
console.log(`${recipes.length} recipes, without candidates: ${recipes.filter((r) => !result[r.id]?.length).map((r) => r.id).join(', ') || 'none'}`);
console.log(`failed downloads: ${all.filter((c) => c.failed).length} of ${all.length}`);
