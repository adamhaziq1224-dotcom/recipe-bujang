// Packages recipes/extra/*.txt into the files that go to Google Drive.
//   node scripts/build-datasets.mjs
// Result: drive-upload/PantryPintar/ with the same folders as in Drive.
// After uploading, put each file's Drive id in recipes/drive.json and run this again:
// the manifest then contains the ids and is ready to upload.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { checkSet, loadSet } from './build-recipes.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'drive-upload', 'PantryPintar');
const PER_FILE = 20;
const FOLDER = { MY: 'malaysia', US: 'united_states', JP: 'japan', KR: 'south_korea', CN: 'china', TH: 'thailand', IN: 'india', IT: 'italy', ID: 'indonesia' };

const read = (file, fallback) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : fallback);
const config = read(path.join(ROOT, 'recipes', 'drive.json'), { manifestId: '', files: {} });
const versionsFile = path.join(ROOT, 'recipes', 'dataset-versions.json');
const versions = read(versionsFile, {});
const images = read(path.join(ROOT, 'recipes', 'images.json'), {});
// Photos found after the files were uploaded travel with the app, so the files in Drive do not have to change.
const inApp = read(path.join(ROOT, 'src', 'data', 'extraPhotos.json'), {});

const extra = loadSet('extra');
checkSet(extra, loadSet('built-in'));

fs.rmSync(OUT, { recursive: true, force: true });
const countries = {};
const missing = [];
for (const [country, recipes] of extra) {
  const folder = FOLDER[country] ?? path.join('other_countries', country.toLowerCase());
  const dir = path.join(OUT, 'datasets', folder);
  fs.mkdirSync(dir, { recursive: true });
  countries[country] = [];
  for (let n = 0; n * PER_FILE < recipes.length; n++) {
    const file = `recipes_${String(n + 1).padStart(3, '0')}.json`;
    const part = recipes.slice(n * PER_FILE, (n + 1) * PER_FILE).map((r) => ({ ...r, image: (!inApp[r.id] && images[r.id]) || null }));
    const text = JSON.stringify(part);
    const sha256 = crypto.createHash('sha256').update(text).digest('hex');
    const key = `${country}/${file}`;
    // The version goes up only when the content changes, so phones do not download it again for nothing.
    if (versions[key]?.sha256 !== sha256) versions[key] = { version: (versions[key]?.version ?? 0) + 1, sha256 };
    fs.writeFileSync(path.join(dir, file), text);
    const driveId = config.files[key]?.sha256 === sha256 ? config.files[key].id : '';
    if (!driveId) missing.push(key);
    countries[country].push({ file, version: versions[key].version, count: part.length, bytes: Buffer.byteLength(text), sha256, driveId });
  }
}
fs.writeFileSync(versionsFile, JSON.stringify(versions, null, 2) + '\n');
const manifest = { format: 1, version: new Date().toISOString().slice(0, 10), countries };
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
fs.mkdirSync(path.join(OUT, 'dataset_versions'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'dataset_versions', `${manifest.version}.json`), JSON.stringify(manifest, null, 2));

for (const [c, files] of Object.entries(countries)) console.log(`${c}: ${files.map((f) => `${f.file} v${f.version} (${f.count})`).join(', ')}`);
console.log(missing.length ? `\nUpload these, then add their ids to recipes/drive.json: ${missing.join(', ')}` : '\nEvery file has a Drive id. The manifest is ready to upload.');
