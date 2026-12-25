// Packages recipes/extra/*.txt into the files that go to Google Drive.
//   node scripts/build-datasets.mjs
// Result: drive-upload/PantryPintar/ with the same folders as in Drive.
// After uploading, put each file's Drive id in recipes/drive.json and run this again:
// the manifest then contains the ids and is ready to upload.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { ALSO_VIRAL, checkSet, COURSE_FILES, libraryByCountry, loadFiles, loadLibrary, loadSet, together } from './build-recipes.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'drive-upload', 'PantryPintar');
const PER_FILE = 20;
const FOLDER = { MY: 'malaysia', US: 'united_states', JP: 'japan', KR: 'south_korea', CN: 'china', TH: 'thailand', IN: 'india', IT: 'italy', ID: 'indonesia' };

const read = (file, fallback) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : fallback);
const config = read(path.join(ROOT, 'recipes', 'drive.json'), { manifestId: '', files: {} });
const versionsFile = path.join(ROOT, 'recipes', 'dataset-versions.json');
const versions = read(versionsFile, {});
const images = read(path.join(ROOT, 'recipes', 'images.json'), {});

const extra = loadSet('extra');
checkSet(extra, loadSet('built-in'));
const viral = loadSet('viral');
checkSet(viral, together(loadSet('built-in'), extra));

fs.rmSync(OUT, { recursive: true, force: true });
const countries = {};
const missing = [];

/**
 * The address in a downloaded recipe is always on Wikimedia: older versions of the app accept nothing else.
 * With "online": true newer versions take the photo from our website, /photos-online/<id>.webp.
 */
function online(id) {
  if (!images[id]) return null;
  const { remote, ...image } = images[id];
  const src = remote ?? image.src;
  return src.startsWith('https://') ? { ...image, src } : null;
}

/** Writes one file and returns its line for a manifest. */
function pack(dir, file, key, recipes, driveFiles = config.files) {
  fs.mkdirSync(dir, { recursive: true });
  const part = recipes.map((r) => ({ ...r, image: online(r.id) }));
  const text = JSON.stringify(part);
  const sha256 = crypto.createHash('sha256').update(text).digest('hex');
  // The version goes up only when the content changes, so phones do not download it again for nothing.
  if (versions[key]?.sha256 !== sha256) versions[key] = { version: (versions[key]?.version ?? 0) + 1, sha256 };
  fs.writeFileSync(path.join(dir, file), text);
  const driveId = driveFiles[key]?.sha256 === sha256 ? driveFiles[key].id : '';
  if (!driveId) missing.push(key);
  return { file, version: versions[key].version, count: part.length, bytes: Buffer.byteLength(text), sha256, driveId };
}

for (const [country, recipes] of extra) {
  const folder = FOLDER[country] ?? path.join('other_countries', country.toLowerCase());
  const dir = path.join(OUT, 'datasets', folder);
  countries[country] = [];
  for (let n = 0; n * PER_FILE < recipes.length; n++) {
    const file = `recipes_${String(n + 1).padStart(3, '0')}.json`;
    countries[country].push(pack(dir, file, `${country}/${file}`, recipes.slice(n * PER_FILE, (n + 1) * PER_FILE)));
  }
}

// Viral Food has its own folder and manifest, so older versions of the app are not affected by it.
const byExtraId = new Map([...extra.values()].flat().map((r) => [r.id, r]));
const viralFiles = [];
const FILE_GROUPS = { main_dishes: ['main'], street_food: ['street', 'snack'], desserts: ['dessert', 'pastry'], drinks: ['drink'] };
for (const [name, recipes] of loadFiles('viral')) {
  const also = Object.entries(ALSO_VIRAL[name] ?? {}).map(([id, groups]) => ({ ...byExtraId.get(id), collections: { viral: groups } }));
  const all = [...recipes, ...also];
  viralFiles.push({ ...pack(path.join(OUT, 'viral_food'), `${name}.json`, `viral/${name}.json`, all), groups: FILE_GROUPS[name], ids: all.map((r) => r.id) });
}
const viralManifest = {
  format: 1,
  collection: 'viral',
  // "version" and "featured". Chosen by hand: this is not a ranking and there are no view counts behind it.
  // Raise the version after changing the list. Phones compare it.
  ...read(path.join(ROOT, 'src', 'data', 'viralFeatured.json')),
  files: viralFiles,
};
fs.writeFileSync(path.join(OUT, 'viral_food', 'manifest.json'), JSON.stringify(viralManifest, null, 2));

// The library: one file for each country and type of food, so a phone only downloads what was asked for.
checkSet(libraryByCountry(), together(loadSet('built-in'), extra, viral));
const library = {};
for (const [country, files] of Object.entries(loadLibrary())) {
  library[country] = Object.entries(files).map(([name, recipes]) => ({
    ...pack(path.join(OUT, 'countries', country), `${name}.json`, `lib/${country}/${name}.json`, recipes), course: COURSE_FILES[name],
  }));
  fs.writeFileSync(path.join(OUT, 'countries', country, 'manifest.json'), JSON.stringify({ format: 1, country, files: library[country] }, null, 2));
}
fs.writeFileSync(path.join(OUT, 'countries', 'manifest.json'), JSON.stringify({ format: 1, version: new Date().toISOString().slice(0, 10), countries: library }, null, 2));

fs.writeFileSync(versionsFile, JSON.stringify(versions, null, 2) + '\n');
const manifest = { format: 1, version: new Date().toISOString().slice(0, 10), countries };
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
fs.mkdirSync(path.join(OUT, 'dataset_versions'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'dataset_versions', `${manifest.version}.json`), JSON.stringify(manifest, null, 2));

for (const [c, files] of Object.entries(countries)) console.log(`${c}: ${files.map((f) => `${f.file} v${f.version} (${f.count})`).join(', ')}`);
console.log(`viral: ${viralFiles.map((f) => `${f.file} v${f.version} (${f.count})`).join(', ')}`);
console.log(missing.length ? `\nUpload these, then add their ids to recipes/drive.json: ${missing.join(', ')}` : '\nEvery file has a Drive id. The manifest is ready to upload.');
