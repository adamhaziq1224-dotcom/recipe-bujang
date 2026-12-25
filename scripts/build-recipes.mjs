// Turns recipes/<set>/<COUNTRY>*.txt into JSON the app can load, and refuses anything incomplete.
//   node scripts/build-recipes.mjs          build and check
//   node scripts/build-recipes.mjs --check  check only
//
// Format of one recipe (every text line is "Malay || English"):
//   = XX      country code, for files with several countries
//   @ slug | name ms | name en | cuisine | category | origin ms | origin en | servings | prep min | cook min | difficulty | contains | Wikipedia title
//   The last part can be "wikibooks:Page name" for a recipe adapted from the Wikibooks Cookbook.
//   * viral: main, street   puts the recipe in a collection, under these groups. The recipe keeps its country.
//   > about ms || about en
//   - ingredient ms || ingredient en
//   + step ms || step en
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const checkOnly = process.argv.includes('--check');

const CATEGORIES = ['rice', 'noodles', 'meat', 'seafood', 'vegetable', 'soup', 'bread', 'snack', 'dessert', 'breakfast', 'drink', 'sauce'];
/** Type of food on a country's page. The same list is in src/data/types.ts. */
export const COURSES = ['main', 'side', 'dessert', 'drink', 'snack', 'soup', 'sauce'];
const COURSE_OF = { vegetable: 'side', dessert: 'dessert', drink: 'drink', snack: 'snack', soup: 'soup', sauce: 'sauce' };
/** File names of the recipes that are downloaded from Google Drive, one file for each type of food. */
export const COURSE_FILES = { main_dishes: 'main', side_dishes: 'side', desserts: 'dessert', drinks: 'drink', snacks: 'snack', soups: 'soup', sauces: 'sauce' };
/** Collections and their groups. The same list is in src/data/types.ts. */
const COLLECTIONS = { viral: ['main', 'street', 'snack', 'dessert', 'pastry', 'drink'] };
const DIFFICULTIES = ['easy', 'medium', 'hard'];
const CONTAINS = ['egg', 'fish', 'shellfish', 'peanut', 'nuts', 'milk', 'gluten', 'soy', 'sesame'];

/**
 * RASA only has halal recipes. A recipe with one of these words is refused, also as an option or in a step.
 * Not a certificate: what a shop sells as sausage, cheese or sauce must still be checked by the cook.
 */
const NOT_HALAL = [
  /\bpork\b|bacon|\bham\b|\blard\b|pancetta|guanciale|chorizo|prosciutto|salami|pepperoni|mortadella|\bswine\b/i,
  /\bwine\b|\bbeer\b|\brum\b|brandy|\bsake\b|\bmirin\b|marsala|whiske?y|vodka|cognac|\bstout\b|\bgin\b|liqueur|kirsch|sherry|tequila|bourbon|shaoxing|champagne|vanilla extract/i,
  /(?<!halal beef )gelatine? powder|\bblood sausage|\bfrog|escargot/i,
  /\bkhinzir\b|\bbabi\b|\bwain\b|\bbir\b|\btuak\b|\btodi\b/i,
];
/** Phrases that say it is NOT in the recipe. */
const WITHOUT = /made without (?:wine|alcohol)|without (?:wine|alcohol)|tanpa (?:wain|alkohol)|alcohol-free/gi;

// Allergens are found in the English ingredient list, so a forgotten one is reported.
const ALLERGEN_WORDS = {
  egg: /\beggs?\b(?! noodle)|\begg yolks?\b|\begg whites?\b|egg noodles|mayonnaise/i,
  fish: /\bfish\b|anchov|tuna|salmon|mackerel|\bcod\b|haddock|sardine|bonito|dashi|worcestershire|stingray|herring|trout|\bskate\b/i,
  shellfish: /prawn|shrimp|belacan|crab|squid|clam|cockle|mussel|scallop|oyster(?! mushroom)|lobster|octopus/i,
  peanut: /peanut/i,
  nuts: /almond|cashew|walnut|pistachio|pecan|hazelnut|pine nut|candlenut|macadamia/i,
  milk: /(?<!coconut )(?<!soy )(?<!almond )\bmilk\b|(?<!peanut )(?<!cocoa )\bbutter\b|(?<!coconut )\bcream\b(?! of tartar)|cheese|yogurt|yoghurt|\bghee\b|parmesan|mozzarella|ricotta|mascarpone|feta|paneer|buttermilk|gruy|cheddar/i,
  gluten: /(?<!rice )(?<!tapioca )(?<!corn )(?<!gram )(?<!chickpea )(?<!glutinous rice )(?<!potato )\bflour\b(?! tortillas?\b)|flour tortilla|\bbread\b|breadcrumb|panko|spaghetti|pasta|\bpenne\b|macaroni|lasagne|wheat|yellow noodles|egg noodles|ramen|udon|soy sauce|oyster sauce|hoisin|barley|semolina|couscous|filo|puff pastry|\bbuns?\b|baguette|pita|gochujang|bulgur|\bbeer\b|dumpling wrappers|wonton wrappers|worcestershire/i,
  soy: /\bsoy\b|tofu|tempeh|miso|hoisin|oyster sauce|gochujang|doenjang|edamame|doubanjiang|black bean sauce|fermented soybean/i,
  sesame: /sesame|tahini/i,
};

// Common words that show a line is in the wrong language. Dish names are not in these lists.
const MALAY_ONLY = /\b(dan|dengan|yang|untuk|sehingga|masukkan|tumis|sudu|cawan|biji|ulas|secukup|dalam|hidangkan|panaskan|minit|garam(?! masala)|gula|telur|kacau|gaul|potong|dihiris|dicincang|bawang|atau|kemudian|selama|hingga|minyak|tepung)\b/i;
const ENGLISH_ONLY = /\b(the|and|with|until|minutes|cups?|tbsp|tsp|tablespoons?|teaspoons?|add|stir|heat|cook|serve|chopped|sliced|water|salt|sugar|into|from|boil|garlic|onions?|chicken|beef|flour|oil)\b/i;

const link = (host, title) => `https://${host}/wiki/${encodeURIComponent(title.replaceAll(' ', '_')).replaceAll('%3A', ':')}`;

const problems = [];
const fail = (where, message) => problems.push(`${where}: ${message}`);

function parseFile(file, country) {
  const recipes = [];
  let r = null;
  fs.readFileSync(file, 'utf8').split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    const where = `${path.relative(ROOT, file)}:${i + 1}`;
    if (!line || line.startsWith('#')) return;
    const mark = line[0];
    const body = line.slice(1).trim();
    if (mark === '=') {
      country = body;
      return;
    }

    if (mark === '@') {
      const f = body.split('|').map((s) => s.trim());
      if (f.length !== 13) return fail(where, `header has ${f.length} parts, needs 13`);
      const [slug, nameMs, nameEn, cuisine, category, originMs, originEn, servings, prep, cook, difficulty, contains, wiki] = f;
      r = {
        id: `${country.toLowerCase()}-${slug}`,
        country,
        cuisine,
        category,
        origin: { ms: originMs, en: originEn },
        servings: Number(servings),
        prepMin: Number(prep),
        cookMin: Number(cook),
        difficulty,
        contains: contains === 'none' ? [] : contains.split(',').map((s) => s.trim()),
        name: { ms: nameMs, en: nameEn },
        about: { ms: '', en: '' },
        ingredients: { ms: [], en: [] },
        steps: { ms: [], en: [] },
        source: wiki.startsWith('wikibooks:')
          ? { type: 'wikibooks', reference: link('en.wikibooks.org', `Cookbook:${wiki.slice(10)}`), licence: 'CC BY-SA 4.0' }
          : { type: 'original', reference: wiki ? link('en.wikipedia.org', wiki) : null },
      };
      Object.defineProperty(r, 'where', { value: where });
      Object.defineProperty(r, 'wiki', { value: wiki.startsWith('wikibooks:') ? '' : wiki });
      recipes.push(r);
      return;
    }

    if (!r) return fail(where, 'text before the first recipe');
    if (mark === '*') {
      const [name, groups = ''] = body.split(':').map((s) => s.trim());
      const list = groups.split(',').map((s) => s.trim());
      if (!COLLECTIONS[name] || !list.every((g) => COLLECTIONS[name].includes(g))) return fail(where, `unknown collection or group "${body}"`);
      r.collections = { ...r.collections, [name]: list };
      return;
    }
    const parts = body.split('||').map((s) => s.trim());
    if (parts.length !== 2 || !parts[0] || !parts[1]) return fail(where, 'needs "Malay || English"');
    const [ms, en] = parts;
    if (MALAY_ONLY.test(en)) fail(where, `Malay word "${en.match(MALAY_ONLY)[0]}" in English text`);
    if (ENGLISH_ONLY.test(ms)) fail(where, `English word "${ms.match(ENGLISH_ONLY)[0]}" in Malay text`);
    if (mark === '>') r.about = { ms, en };
    else if (mark === '-') { r.ingredients.ms.push(ms); r.ingredients.en.push(en); }
    else if (mark === '+') { r.steps.ms.push(ms); r.steps.en.push(en); }
    else fail(where, `unknown line type "${mark}"`);
  });
  return recipes;
}

function checkRecipe(r) {
  const w = `${r.where} ${r.id}`;
  if (!/^[a-z]{2,3}-[a-z0-9-]+$/.test(r.id)) fail(w, 'bad id');
  if (!CATEGORIES.includes(r.category)) fail(w, `unknown category "${r.category}"`);
  if (!DIFFICULTIES.includes(r.difficulty)) fail(w, `unknown difficulty "${r.difficulty}"`);
  if (!r.name.ms || !r.name.en || !r.about.ms || !r.about.en) fail(w, 'name or description missing');
  if (!r.origin.ms || !r.origin.en) fail(w, 'origin missing');
  if (!(r.servings > 0) || !(r.prepMin >= 0) || !(r.cookMin >= 0)) fail(w, 'bad servings or time');
  if (r.ingredients.en.length < (r.source.type === 'wikibooks' ? 3 : 4)) fail(w, `only ${r.ingredients.en.length} ingredients`);
  if (r.steps.en.length < 4) fail(w, `only ${r.steps.en.length} steps`);
  for (const c of r.contains) if (!CONTAINS.includes(c)) fail(w, `unknown allergen "${c}"`);
  const everything = [r.name, r.about].flatMap((x) => [x.ms, x.en]).concat(r.ingredients.ms, r.ingredients.en, r.steps.ms, r.steps.en).join('\n').replace(WITHOUT, '');
  for (const words of NOT_HALAL) if (words.test(everything)) fail(w, `not halal: "${everything.match(words)[0]}"`);
  const text = r.ingredients.en.join('\n');
  for (const [name, words] of Object.entries(ALLERGEN_WORDS)) {
    const found = words.test(text);
    if (found && !r.contains.includes(name)) fail(w, `ingredients include ${name} ("${text.match(words)[0]}") but it is not declared`);
    if (!found && r.contains.includes(name)) fail(w, `declares ${name} but no ingredient matches`);
  }
}

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');

export function loadSet(set) {
  const dir = path.join(ROOT, 'recipes', set);
  if (!fs.existsSync(dir)) return new Map();
  const byCountry = new Map();
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.txt')).sort()) {
    // The country is the start of the file name, or a line "= XX" inside the file.
    for (const r of parseFile(path.join(dir, file), file.match(/^[A-Z]*/)[0])) {
      byCountry.set(r.country, [...(byCountry.get(r.country) || []), r]);
    }
  }
  return byCountry;
}

/** The same recipes, but by file name instead of by country. */
export function loadFiles(set) {
  const dir = path.join(ROOT, 'recipes', set);
  return new Map(fs.readdirSync(dir).filter((f) => f.endsWith('.txt')).sort().map((f) => [f.slice(0, -4), parseFile(path.join(dir, f), '')]));
}

/** Two sets as one, for checks that need every recipe. */
export const together = (...sets) => sets.reduce((all, set) => {
  for (const [country, recipes] of set) all.set(country, [...(all.get(country) || []), ...recipes]);
  return all;
}, new Map());

/** Checks every recipe. `others` are recipes that must not be repeated. Stops the script when anything is wrong. */
export function checkSet(set, others = new Map()) {
  const ids = new Set([...others.values()].flat().map((r) => r.id));
  const before = ids.size;
  for (const [country, recipes] of set) {
    const names = new Map((others.get(country) || []).flatMap((r) => [[norm(r.name.ms), r.id], [norm(r.name.en), r.id]]));
    for (const r of recipes) {
      checkRecipe(r);
      if (ids.has(r.id)) fail(r.where, `duplicate id ${r.id}`);
      ids.add(r.id);
      for (const key of new Set([norm(r.name.ms), norm(r.name.en)])) {
        if (names.has(key)) fail(r.where, `same name as ${names.get(key)}`);
        names.set(key, r.id);
      }
    }
    console.log(`${country}: ${recipes.length}`);
  }

  if (problems.length) {
    console.error(`\n${problems.length} problem(s):\n${problems.join('\n')}`);
    process.exit(1);
  }
  console.log(`\nAll ${ids.size - before} recipes are complete in both languages.`);
}

/** Recipes from recipes/extra that are also in the Viral Food collection. They keep their id, so nothing is stored twice. */
export const ALSO_VIRAL = { drinks: { 'kr-dalgona-coffee': ['drink'] } };

const readJson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, 'recipes', file), 'utf8'));
const courses = readJson('courses.json');
const tagLists = readJson('tags.json');

/** Adds the type of food and the tags (popular, festive, cafe, traditional). Both are chosen by hand in recipes/. */
export function withMeta(r, course) {
  const tags = Object.keys(tagLists).filter((t) => tagLists[t].includes(r.id));
  if (r.collections?.viral?.includes('street') || r.cuisine === 'street-food') tags.push('street');
  return { ...r, course: courses[r.id] ?? course ?? COURSE_OF[r.category] ?? 'main', ...(tags.length ? { tags } : {}) };
}

/** Recipes for Google Drive, by country and file: { MY: { drinks: [...] } }. */
export function loadLibrary() {
  const dir = path.join(ROOT, 'recipes', 'library');
  const all = {};
  for (const country of fs.readdirSync(dir).sort()) {
    all[country] = {};
    for (const file of Object.keys(COURSE_FILES)) {
      const full = path.join(dir, country, `${file}.txt`);
      if (fs.existsSync(full)) all[country][file] = parseFile(full, country).map((r) => withMeta(r, COURSE_FILES[file]));
    }
  }
  return all;
}
export const libraryByCountry = () => new Map(Object.entries(loadLibrary()).map(([c, files]) => [c, Object.values(files).flat()]));

/** What is packed in the app: everything except the less known recipes of the library. */
export function loadPacked() {
  const tags = Object.assign({}, ...Object.values(ALSO_VIRAL));
  const extra = new Map([...loadSet('extra')].map(([c, list]) => [c, list.map((r) => (tags[r.id] ? { ...r, collections: { viral: tags[r.id] } } : r))]));
  const base = together(loadSet('built-in'), extra, loadSet('viral'));
  for (const [c, list] of base) base.set(c, list.map((r) => withMeta(r)));
  // The popular recipes of the library are in the app as well, so every type of food has something without internet.
  const popular = new Map([...libraryByCountry()].map(([c, list]) => [c, list.filter((r) => r.tags?.includes('popular'))]));
  return together(base, popular);
}

function main() {
  const builtIn = loadPacked();
  checkSet(builtIn);
  if (checkOnly) return;

  const imagesFile = path.join(ROOT, 'recipes', 'images.json');
  const images = fs.existsSync(imagesFile) ? JSON.parse(fs.readFileSync(imagesFile, 'utf8')) : {};
  const out = path.join(ROOT, 'public', 'data', 'recipes');
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const hash = crypto.createHash('sha256');
  // The recipes in Google Drive have the address of their photo on the internet. Here the packed copy is used.
  const photo = (id) => images[id] ? { ...images[id], remote: undefined, online: undefined, src: fs.existsSync(path.join(ROOT, 'public', 'photos', `${id}.webp`)) ? `/photos/${id}.webp` : images[id].src } : null;
  // Drive files that are already in the app, so "Load More" only downloads newer ones.
  const versionsFile = path.join(ROOT, 'recipes', 'dataset-versions.json');
  const packed = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(versionsFile, 'utf8'))).filter(([key]) => !key.startsWith('lib/')).map(([key, v]) => [key, v.version]));
  for (const [country, recipes] of builtIn) {
    const withImages = recipes.map((r) => ({ ...r, image: photo(r.id) }));
    const text = JSON.stringify(withImages);
    hash.update(text);
    fs.writeFileSync(path.join(out, `${country}.json`), text);
  }
  // The app copies the recipes into its database again only when this version changes.
  const countries = Object.fromEntries([...builtIn].map(([c, r]) => [c, r.length]));
  fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify({ version: hash.digest('hex').slice(0, 16), countries, packed }));
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) main();
