// Every automatic check in one go: npm test
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { checkSet, libraryByCountry, loadPacked, loadSet, together } from './build-recipes.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
const errors = [];
const notes = [];

// 1. Recipes: complete, both languages, no duplicates. Stops here if not.
const builtIn = loadSet('built-in');
const extra = loadSet('extra');
checkSet(builtIn);
checkSet(extra, builtIn);
const viral = loadSet('viral');
checkSet(viral, together(builtIn, extra));

// 2. Every listed country has enough recipes, and every recipe belongs to a listed country.
const TARGETS = { MY: 50, US: 20, JP: 20, KR: 20, CN: 15, TH: 15, IN: 15, IT: 15, ID: 20 };
const listed = [...fs.readFileSync(path.join(ROOT, 'src/data/countries.ts'), 'utf8').matchAll(/^  country\('([A-Z]+)'/gm)].map((m) => m[1]);
for (const id of listed) {
  const have = builtIn.get(id)?.length ?? 0;
  const need = TARGETS[id] ?? 5;
  if (have < need) errors.push(`${id} has ${have} recipes, needs ${need}`);
}
for (const id of [...builtIn.keys(), ...extra.keys(), ...viral.keys()]) if (!listed.includes(id)) errors.push(`${id} has recipes but is not in countries.ts`);

// 3. Photos: credited, present, and never shared by two dishes.
const library = libraryByCountry();
checkSet(library, together(builtIn, extra, viral));
const all = [...builtIn.values(), ...extra.values(), ...viral.values(), ...library.values()].flat();
// Types of food: Malaysia has its targets, and every pairing and tag points to a recipe that exists.
const everyId = new Set(all.map((r) => r.id));
const typed = new Map([...loadPacked().values()].flat().concat([...library.values()].flat()).map((r) => [r.id, r]));
const malaysia = {};
for (const r of typed.values()) if (r.country === 'MY') malaysia[r.course] = (malaysia[r.course] ?? 0) + 1;
for (const [course, need] of Object.entries({ main: 50, side: 25, dessert: 20, drink: 20, snack: 15, soup: 10, sauce: 10 })) if ((malaysia[course] ?? 0) < need) errors.push(`Malaysia has ${malaysia[course] ?? 0} in "${course}", needs ${need}`);
notes.push(`Malaysia: ${JSON.stringify(malaysia)}`);
for (const [id, list] of Object.entries(read('src/data/pairings.json'))) for (const x of [id, ...list]) if (!everyId.has(x)) errors.push(`pairing with unknown recipe ${x}`);
for (const [tag, list] of Object.entries(read('recipes/tags.json'))) for (const x of list) if (!everyId.has(x)) errors.push(`tag ${tag} on unknown recipe ${x}`);
for (const x of Object.keys(read('recipes/courses.json'))) if (!everyId.has(x)) errors.push(`course for unknown recipe ${x}`);
const images = fs.existsSync(path.join(ROOT, 'recipes/images.json')) ? read('recipes/images.json') : {};
const used = new Map();
const packedIds = new Set([...[...loadPacked().values()].flat().map((r) => r.id), ...Object.keys(read('src/data/extraPhotos.json'))]);
for (const [id, image] of Object.entries(images)) {
  if (!all.some((r) => r.id === id)) errors.push(`photo for unknown recipe ${id}`);
  if (!image.author || !image.licence || !/^https:\/\/(commons\.wikimedia\.org|www\.flickr\.com)\//.test(image.page)) errors.push(`${id}: photo credit is incomplete`);
  if (used.has(image.page)) errors.push(`${id} and ${used.get(image.page)} use the same photo`);
  used.set(image.page, id);
  if (image.src.startsWith('/') && packedIds.has(id) && !fs.existsSync(path.join(ROOT, 'public', image.src))) errors.push(`${id}: ${image.src} is missing`);
}
// A card photo and a sharp one for every credited photo. Newer countries ("online": true) have them on the website, and only the card photo of a packed recipe is in the app.
for (const id of Object.keys(images).filter((x) => packedIds.has(x) || images[x].online)) {
  const files = images[id].online
    ? [`photos-online/${id}.webp`, `photos-online/large/${id}.webp`, ...(packedIds.has(id) ? [`public/photos/${id}.webp`] : [])]
    : [`public/photos/${id}.webp`, `public/photos/large/${id}.webp`];
  if (images[id].online && fs.existsSync(path.join(ROOT, `public/photos/large/${id}.webp`))) errors.push(`${id}: the sharp photo is on the website and must not be packed in the app too`);
  for (const file of files) if (!fs.existsSync(path.join(ROOT, file))) errors.push(`${file} is missing. Run scripts/build-large-photos.py`);
}
const without = all.filter((r) => !images[r.id]);
notes.push(`${all.length - without.length} of ${all.length} recipes have a checked photo. The rest show the placeholder.`);

// Viral Food: at least 50 recipes, every group filled, and the home page works without internet.
const tagged = all.filter((r) => r.collections?.viral);
const viralCount = tagged.length + 1; // Dalgona Coffee is in recipes/extra and gets its tag in build-datasets.mjs.
if (viralCount < 50) errors.push(`Viral Food has ${viralCount} recipes, needs 50`);
for (const g of ['main', 'street', 'snack', 'dessert', 'pastry', 'drink']) if (!tagged.some((r) => r.collections.viral.includes(g))) errors.push(`Viral Food has nothing in "${g}"`);
const inApp = new Set([...builtIn.values()].flat().map((r) => r.id));
for (const id of read('src/data/viralFeatured.json').featured) if (!inApp.has(id) || !images[id]) errors.push(`featured recipe ${id} must be inside the app and have a photo`);
notes.push(`Viral Food: ${viralCount} recipes, ${tagged.filter((r) => images[r.id]).length + 1} with a photo.`);

// 4. The word-by-word translator must not come back.
const code = fs.readdirSync(path.join(ROOT, 'src'), { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f));
for (const f of code) {
  const text = fs.readFileSync(path.join(ROOT, 'src', f), 'utf8');
  if (/lang\s*===\s*'(en|ms)'\s*\?\s*['"`][A-Z]/.test(text)) errors.push(`${f}: screen text outside translations.ts`);
}

// 5. Types. This also proves that both languages have every interface text.
execFileSync(process.execPath, [path.join(ROOT, 'node_modules/typescript/bin/tsc'), '--noEmit'], { cwd: ROOT, stdio: 'inherit' });

console.log(`\n${notes.join('\n')}`);
if (errors.length) {
  console.error(`\n${errors.length} problem(s):\n${errors.join('\n')}`);
  process.exit(1);
}
console.log('All checks passed.');
