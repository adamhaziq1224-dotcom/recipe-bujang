// Collects openly licensed photo candidates from Wikimedia for a person to check.
//   node scripts/find-photos.mjs <output folder> <COUNTRY> [COUNTRY ...]
// Nothing is used in the app until it is approved in recipes/photo-choices.json.
//
// Dishes are looked up 50 at a time, because the service allows only a few requests a minute.
import fs from 'node:fs';
import path from 'node:path';
import { loadSet } from './build-recipes.mjs';

const [out, ...countries] = process.argv.slice(2);
const HEADERS = { 'User-Agent': 'RecipeImageTool/1.0' };
const FREE = /^(cc0|public domain|pd|cc by(-sa)? [\d.]+)/i;
const MAX = 4;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

const next = { api: 0, file: 0 };
async function get(url, kind) {
  const pause = kind === 'api' ? 12000 : 350;
  for (let attempt = 1; attempt <= 8; attempt++) {
    await wait(Math.max(0, next[kind] - Date.now()));
    const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(30000) }).catch(() => null);
    next[kind] = Date.now() + pause;
    if (res?.ok) return res;
    if (res && res.status !== 429 && res.status < 500) return null;
    await wait((Number(res?.headers.get('retry-after')) || 5 * attempt) * 1000 + 500);
  }
  return null;
}

// Answers are kept on disk, so nothing is asked twice when the script is run again.
const cacheFile = path.join(out, 'answers.json');
fs.mkdirSync(out, { recursive: true });
const answers = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : {};
async function ask(url) {
  if (!answers[url]) {
    const body = await (await get(url, 'api'))?.json().catch(() => null);
    if (!body || body.error) return null;
    answers[url] = body;
    fs.writeFileSync(cacheFile, JSON.stringify(answers));
    console.log(`${Object.keys(answers).length} answers`);
  }
  return answers[url];
}

/** Runs a query and follows "continue" until everything has been returned. */
async function api(host, params, rounds = 12) {
  const pages = new Map();
  const redirects = new Map();
  let more = {};
  for (let round = 0; round < rounds; round++) {
    const query = new URLSearchParams({ format: 'json', formatversion: '2', action: 'query', ...params, ...more });
    const body = await ask(`https://${host}/w/api.php?${query}`);
    if (!body?.query) break;
    for (const r of [...(body.query.normalized || []), ...(body.query.redirects || [])]) redirects.set(r.from, r.to);
    for (const p of body.query.pages || []) {
      const old = pages.get(p.title);
      pages.set(p.title, old ? { ...old, ...p, images: [...(old.images || []), ...(p.images || [])] } : p);
    }
    if (!body.continue) break;
    more = body.continue;
  }
  const resolve = (title) => {
    let t = title;
    for (let i = 0; i < 3 && redirects.has(t); i++) t = redirects.get(t);
    return pages.get(t);
  };
  return { pages, resolve };
}

const groups = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));
const plain = (html) => (html || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#?\w+;/g, ' ').replace(/\s+/g, ' ').trim();
const words = (text) => text.toLowerCase().normalize('NFD').replace(/\(.*?\)/g, '').replace(/\p{M}/gu, '').match(/[a-z]{3,}/g) || [];

const searchesFile = path.resolve(import.meta.dirname, '../recipes/photo-searches.json');
const searches = fs.existsSync(searchesFile) ? JSON.parse(fs.readFileSync(searchesFile, 'utf8')) : {};
const savedFile = path.join(out, 'candidates.json');
fs.mkdirSync(out, { recursive: true });
const result = fs.existsSync(savedFile) ? JSON.parse(fs.readFileSync(savedFile, 'utf8')) : {};
const recipes = [...loadSet('built-in'), ...loadSet('extra')]
  .filter(([c]) => countries.includes(c)).flatMap(([, r]) => r).filter((r) => !result[r.id]);

const namesOf = (r) => searches[r.id] || [r.name.en.replace(/\(.*?\)/g, '').trim(), r.name.ms];
/** 1 when every word of a dish name is in the file name. */
const score = (r, file) => {
  const f = words(file);
  return Math.max(...namesOf(r).map((n) => {
    const w = words(n);
    return w.length ? w.filter((x) => f.some((y) => y.startsWith(x.slice(0, Math.max(4, x.length - 1))))).length / w.length : 0;
  }));
};

// 1. Files used in each dish's Wikipedia article, and its main photo.
const files = new Map(recipes.map((r) => [r.id, new Map()]));
const note = (r, file, bonus = 0) => {
  if (!/\.(jpe?g|png|webp)$/i.test(file)) return;
  const s = score(r, file) + bonus;
  if (s > 0.3) files.get(r.id).set(file, Math.max(files.get(r.id).get(file) || 0, s));
};
const titles = [...new Set(recipes.flatMap((r) => [r.wiki, ...namesOf(r)]).filter(Boolean))];
for (const group of groups(titles, 50)) {
  const { resolve } = await api('en.wikipedia.org', {
    prop: 'images|pageimages', piprop: 'name', pilimit: '50', imlimit: '500', titles: group.join('|'), redirects: '1',
  });
  for (const r of recipes) {
    for (const t of new Set([r.wiki, ...namesOf(r)])) {
      if (!group.includes(t)) continue;
      const page = resolve(t);
      if (page?.pageimage) note(r, page.pageimage.replaceAll('_', ' '), 0.6);
      (page?.images || []).forEach((i) => note(r, i.title.replace(/^File:/, '')));
    }
  }
}

// 2. Commons category of the dish, only while there are too few photos named after it.
for (const r of recipes) {
  for (const name of new Set([...namesOf(r), r.wiki].filter(Boolean))) {
    if ([...files.get(r.id).values()].some((s) => s >= 1)) break;
    const { pages } = await api('commons.wikimedia.org', {
      generator: 'categorymembers', gcmtitle: `Category:${name}`, gcmtype: 'file', gcmlimit: '100', prop: 'info',
    }, 1);
    // People filed these under the dish by hand.
    [...pages.values()].forEach((p) => note(r, p.title.replace(/^File:/, ''), 0.4));
  }
}

// 3. Licence and address, 50 files at a time.
const wanted = new Map(recipes.map((r) => [r.id, [...files.get(r.id)].sort((a, b) => b[1] - a[1]).slice(0, MAX + 4).map(([f]) => f)]));
const info = new Map();
for (const group of groups([...new Set([...wanted.values()].flat())], 50)) {
  const { resolve } = await api('commons.wikimedia.org', {
    prop: 'imageinfo', iiprop: 'url|extmetadata|size|mime', iiurlwidth: '500',
    iiextmetadatafilter: 'LicenseShortName|LicenseUrl|Artist', titles: group.map((f) => `File:${f}`).join('|'),
  });
  for (const f of group) {
    const i = resolve(`File:${f}`)?.imageinfo?.[0];
    const licence = plain(i?.extmetadata?.LicenseShortName?.value);
    if (!i || i.width < 500 || !/jpeg|png|webp/.test(i.mime) || !FREE.test(licence)) continue;
    info.set(f, {
      file: f, page: i.descriptionurl, url: i.thumburl || i.url,
      author: plain(i.extmetadata?.Artist?.value).slice(0, 120) || 'Unknown',
      licence, licenceUrl: i.extmetadata?.LicenseUrl?.value || null,
    });
  }
}

// 4. Small copies to look at.
for (const r of recipes) {
  const list = wanted.get(r.id).map((f) => info.get(f)).filter(Boolean).slice(0, MAX);
  for (const [n, c] of list.entries()) {
    const res = await get(c.url, 'file');
    if (res) fs.writeFileSync(path.join(out, `${r.id}__${n}.img`), Buffer.from(await res.arrayBuffer()));
    else c.failed = true;
  }
  result[r.id] = list;
  fs.writeFileSync(savedFile, JSON.stringify(result, null, 1));
}

console.log(`${recipes.length} recipes. Without candidates: ${recipes.filter((r) => !result[r.id].length).map((r) => r.id).join(', ') || 'none'}`);
console.log(`Failed downloads: ${Object.values(result).flat().filter((c) => c.failed).length}`);
