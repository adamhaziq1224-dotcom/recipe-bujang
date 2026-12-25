import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import 'dotenv/config';

const PORT = Number(process.env.PORT) || 3000;

// Pages inside the Android app have this origin.
const ANDROID_APP_ORIGIN = 'https://localhost';

function getGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

/** Words that must not be in an AI recipe. Things such as "wine vinegar", "ginger beer" and "beef bacon" are refused too, to be on the safe side. */
const NOT_HALAL = /\b(pork|bacon|ham|lard|pancetta|prosciutto|chorizo|pepperoni|salami|wine|beer|rum|brandy|mirin|sake(?! of)|whisk(?:e)?y|vodka|liqueur|sherry|shaoxing|khinzir|babi|wain|bir|tuak)\b/i;

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// The server is public once hosted, so cap AI requests to protect the Gemini quota.
// Counts are kept in memory and start again when the server restarts.
const DAY_MS = 24 * 60 * 60 * 1000;
const CLIENT_WINDOW_MS = 10 * 60 * 1000;
const CLIENT_LIMIT = 10;
const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT) || 200;

let daily = { count: 0, resetAt: 0 };
const clients = new Map<string, { count: number; resetAt: number }>();

function limitRecipeRequests(req: express.Request, res: express.Response, next: express.NextFunction) {
  const now = Date.now();
  if (now >= daily.resetAt) daily = { count: 0, resetAt: now + DAY_MS };
  for (const [id, entry] of clients) {
    if (now >= entry.resetAt) clients.delete(id);
  }

  // Behind a host's proxy the first address is the visitor. It can be faked,
  // so the daily limit is what really protects the quota.
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const id = forwarded || req.ip || 'unknown';
  const client = clients.get(id) || { count: 0, resetAt: now + CLIENT_WINDOW_MS };

  const dailyFull = daily.count >= DAILY_LIMIT;
  if (dailyFull || client.count >= CLIENT_LIMIT) {
    const en = req.body?.lang === 'en';
    res.set('Retry-After', String(Math.ceil(((dailyFull ? daily : client).resetAt - now) / 1000)));
    res.status(429).json({
      error: dailyFull
        ? en
          ? 'AI recipes have reached their limit for today. Please try again tomorrow.'
          : 'Had resepi AI untuk hari ini telah dicapai. Sila cuba lagi esok.'
        : en
          ? 'Too many AI recipes in a short time. Please try again in a few minutes.'
          : 'Terlalu banyak resepi AI dalam masa singkat. Sila cuba lagi beberapa minit lagi.',
    });
    return;
  }

  client.count++;
  clients.set(id, client);
  daily.count++;
  next();
}

// ---------------------------------------------------------------------------
// "Load More Recipes": the app asks this server, and the server reads the files
// from Google Drive. The files are shared as "anyone with the link can view", so
// no Google account, key or token is needed here or in the app.
// ---------------------------------------------------------------------------
interface DriveFile {
  file: string;
  version: number;
  count: number;
  bytes: number;
  sha256: string;
  driveId: string;
}
interface DriveManifest {
  format: number;
  version: string;
  countries: Record<string, DriveFile[]>;
}

const DRIVE_ID = /^[\w-]{20,80}$/;
const MANIFEST_MS = 10 * 60 * 1000;
const MAX_DATASET_BYTES = 5 * 1024 * 1024;

/** Viral Food has its own folder and manifest. Its files belong to the collection, not to a country. */
interface ViralManifest {
  format: number;
  collection: string;
  version: number;
  featured: string[];
  files: (DriveFile & { groups: string[]; ids: string[] })[];
}

type ManifestName = 'manifestId' | 'viralManifestId' | 'libraryManifestId';

function manifestDriveId(name: ManifestName): string {
  const own = { manifestId: process.env.DRIVE_MANIFEST_ID, viralManifestId: process.env.DRIVE_VIRAL_MANIFEST_ID, libraryManifestId: process.env.DRIVE_LIBRARY_MANIFEST_ID }[name];
  if (own) return own;
  try {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'recipes/drive.json'), 'utf8'))[name] || '';
  } catch {
    return '';
  }
}

async function readDriveFile(id: string): Promise<Buffer> {
  if (!DRIVE_ID.test(id)) throw new Error('Drive file id is missing or invalid');
  const res = await fetch(`https://drive.google.com/uc?export=download&id=${id}`, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`Drive answered ${res.status}`);
  // A sign-in or warning page instead of the file means it is not shared by link.
  if ((res.headers.get('content-type') || '').includes('text/html')) throw new Error('Drive file is not shared by link');
  const data = Buffer.from(await res.arrayBuffer());
  if (data.length > MAX_DATASET_BYTES) throw new Error('Drive file is too large');
  return data;
}

/** For testing on this PC: LOCAL_DATASETS=drive-upload/PantryPintar reads the packaged files instead of Drive. */
const LOCAL_DATASETS = process.env.NODE_ENV === 'production' ? '' : process.env.LOCAL_DATASETS || '';

function readLocalDataset(sha256: string): Buffer {
  const files = fs.readdirSync(LOCAL_DATASETS, { recursive: true, encoding: 'utf8' });
  for (const name of files.filter((n) => n.endsWith('.json'))) {
    const data = fs.readFileSync(path.join(LOCAL_DATASETS, name));
    if (crypto.createHash('sha256').update(data).digest('hex') === sha256) return data;
  }
  throw new Error('Local dataset not found');
}

const datasetCopies = new Map<string, Buffer>();

/** Reads a manifest and keeps it for ten minutes. When Drive does not answer, the last good copy is used. */
function manifestReader<T extends { format: number }>(name: ManifestName, local: string, looksRight: (data: T) => boolean): () => Promise<T> {
  let copy: { data: T; readAt: number } | null = null;
  return async () => {
    if (copy && Date.now() - copy.readAt < MANIFEST_MS) return copy.data;
    try {
      const raw = LOCAL_DATASETS ? fs.readFileSync(path.join(LOCAL_DATASETS, local)) : await readDriveFile(manifestDriveId(name));
      const data: T = JSON.parse(raw.toString('utf8'));
      if (typeof data.format !== 'number' || !looksRight(data)) throw new Error(`${local} has the wrong shape`);
      copy = { data, readAt: Date.now() };
      return data;
    } catch (error) {
      if (copy) return copy.data;
      throw error;
    }
  };
}
/** Recipes by country and type of food. */
interface LibraryManifest {
  format: number;
  version: string;
  countries: Record<string, (DriveFile & { course: string })[]>;
}
const readLibrary = manifestReader<LibraryManifest>('libraryManifestId', 'countries/manifest.json', (m) => !!m.countries);
const readManifest = manifestReader<DriveManifest>('manifestId', 'manifest.json', (m) => !!m.countries);
const readViral = manifestReader<ViralManifest>('viralManifestId', 'viral_food/manifest.json', (m) => Array.isArray(m.files) && Array.isArray(m.featured));

/** Sends one listed file, after comparing it with the manifest. */
async function sendDataset(entry: DriveFile | undefined, res: express.Response) {
  if (!entry) {
    res.status(404).json({ error: 'not-found' });
    return;
  }
  let data = datasetCopies.get(entry.sha256);
  if (!data) {
    data = LOCAL_DATASETS ? readLocalDataset(entry.sha256) : await readDriveFile(entry.driveId);
    if (crypto.createHash('sha256').update(data).digest('hex') !== entry.sha256) throw new Error(`${entry.file} does not match the manifest`);
    if (datasetCopies.size >= 40) datasetCopies.delete(datasetCopies.keys().next().value!);
    datasetCopies.set(entry.sha256, data);
  }
  res.type('application/json').send(data);
}

const withoutDriveId = <T extends DriveFile>({ driveId, ...rest }: T) => rest;

function addDatasetRoutes(app: express.Express) {
  app.get('/api/datasets/manifest', async (_req, res) => {
    try {
      const manifest = await readManifest();
      const countries = Object.fromEntries(
        Object.entries(manifest.countries).map(([id, files]) => [id, files.map(withoutDriveId)])
      );
      res.json({ format: manifest.format, version: manifest.version, countries });
    } catch (error) {
      console.error('Recipe manifest:', error);
      res.status(503).json({ error: 'datasets-unavailable' });
    }
  });

  app.get('/api/datasets/:country/:file', async (req, res) => {
    try {
      const { country, file } = req.params;
      const manifest = await readManifest();
      // Only files listed in the manifest can be requested.
      const files = Object.hasOwn(manifest.countries, country) ? manifest.countries[country] : [];
      await sendDataset(files.find((f) => f.file === file), res);
    } catch (error) {
      console.error('Recipe dataset:', error);
      res.status(503).json({ error: 'datasets-unavailable' });
    }
  });

  app.get('/api/library/manifest', async (_req, res) => {
    try {
      const { countries, ...rest } = await readLibrary();
      res.json({ ...rest, countries: Object.fromEntries(Object.entries(countries).map(([id, files]) => [id, files.map(withoutDriveId)])) });
    } catch (error) {
      console.error('Recipe library:', error);
      res.status(503).json({ error: 'datasets-unavailable' });
    }
  });

  app.get('/api/library/:country/:file', async (req, res) => {
    try {
      const { countries } = await readLibrary();
      const files = Object.hasOwn(countries, req.params.country) ? countries[req.params.country] : [];
      await sendDataset(files.find((f) => f.file === req.params.file), res);
    } catch (error) {
      console.error('Recipe library file:', error);
      res.status(503).json({ error: 'datasets-unavailable' });
    }
  });

  app.get('/api/collections/viral/manifest', async (_req, res) => {
    try {
      const { files, ...rest } = await readViral();
      res.json({ ...rest, files: files.map(withoutDriveId) });
    } catch (error) {
      console.error('Viral Food manifest:', error);
      res.status(503).json({ error: 'datasets-unavailable' });
    }
  });

  app.get('/api/collections/viral/:file', async (req, res) => {
    try {
      await sendDataset((await readViral()).files.find((f) => f.file === req.params.file), res);
    } catch (error) {
      console.error('Viral Food file:', error);
      res.status(503).json({ error: 'datasets-unavailable' });
    }
  });
}

// ---------------------------------------------------------------------------
// Links to one recipe, /r/<id>. The page is the normal app. Only the name, text and photo
// that WhatsApp and other apps show in a preview are filled in here.
// ---------------------------------------------------------------------------
interface SharedRecipe {
  name: Record<'ms' | 'en', string>;
  about: Record<'ms' | 'en', string>;
  image: { src: string } | null;
}
let sharedRecipes: Map<string, SharedRecipe> | null = null;

/** The recipes that are packed in the app and the website. */
function recipesOnDisk(): Map<string, SharedRecipe> {
  if (!sharedRecipes) {
    const dir = path.resolve(process.cwd(), process.env.NODE_ENV === 'production' ? 'dist' : 'public', 'data', 'recipes');
    const files = fs.readdirSync(dir).filter((f) => /^[A-Z]+\.json$/.test(f));
    sharedRecipes = new Map(files.flatMap((f) => (JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as (SharedRecipe & { id: string })[])
      .map(({ id, name, about, image }) => [id, { name, about, image }] as const)));
  }
  return sharedRecipes;
}

/** The AI cannot make pictures on the free plan. It chooses the dish in the app that looks most like its recipe instead. */
function pictureTask(): string {
  const ids = [...recipesOnDisk()].filter(([, r]) => r.image).map(([id]) => id);
  return `similar_dish: choose ONE id from the list below, the dish whose finished plate would LOOK most like your recipe: the same kind of food first (rice, noodles, soup, curry, fried pieces, cake, drink), then colour and main ingredient. The kind must match: a cake for a cake, not a chocolate bar. The start of an id is a country code. Write "none" only when nothing is even roughly alike.\nIds: ${ids.join(' ')}`;
}

function sharedPage(req: express.Request, distPath: string): string | null {
  try {
    const recipe = recipesOnDisk().get(req.params.id);
    if (!recipe) return null;
    const lang = req.query.l === 'en' ? 'en' : 'ms';
    const safe = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
    // Render gives its public address. The address in the request can be faked, so it is only used on a PC.
    const site = process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`;
    const tags = [
      ['og:type', 'article'], ['og:site_name', 'RASA'], ['og:title', `${recipe.name[lang]} | RASA`], ['og:description', recipe.about[lang]],
      ['og:url', `${site}/r/${req.params.id}${lang === 'en' ? '?l=en' : ''}`],
      ...(recipe.image?.src.startsWith('/') ? [['og:image', site + recipe.image.src], ['og:image:width', '640'], ['og:image:height', '480']] : []),
    ].map(([k, v]) => `<meta property="${k}" content="${safe(v)}" />`).join('\n    ');
    return fs.readFileSync(path.join(distPath, 'index.html'), 'utf8')
      .replace(/\s*<meta (property="og:|name="description")[^>]*>/g, '')
      .replace('</head>', () => `  ${tags}\n  </head>`);
  } catch (error) {
    console.error('Shared recipe:', error);
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use('/api', (req, res, next) => {
    res.vary('Origin');
    if (req.headers.origin === ANDROID_APP_ORIGIN) {
      res.set({
        'Access-Control-Allow-Origin': ANDROID_APP_ORIGIN,
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type',
      });
    }
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/generate-recipe', limitRecipeRequests, async (req, res) => {
    const { ingredientsText, countryName, lang } = req.body || {};
    const activeLang = lang === 'en' ? 'en' : 'ms';

    try {
      if (typeof ingredientsText !== 'string' || !ingredientsText.trim()) {
        res.status(400).json({ error: 'Ingredients are required.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error:
            activeLang === 'en'
              ? 'Gemini API key is not set. Please select an active API key in Settings > Secrets.'
              : 'Kunci API Gemini belum ditetapkan. Sila pilih kunci API yang aktif di Settings > Secrets.',
        });
        return;
      }

      const cleanIngredients = ingredientsText.trim().slice(0, 500);
      const cleanCountry =
        typeof countryName === 'string' ? countryName.trim().slice(0, 100) : '';

      const countryContext = cleanCountry
        ? activeLang === 'en'
          ? `Primary cuisine style: Authentic ${cleanCountry}. Create an authentic or inspired ${cleanCountry} recipe.`
          : `Gaya masakan utama: Khas ${cleanCountry}. Cipta resepi autentik atau inspirasi asli ${cleanCountry}.`
        : '';

      const systemInstruction =
        activeLang === 'en'
          ? `You are a friendly culinary assistant helping home cooks prepare practical, delicious dishes from their available ingredients.
STRICT LANGUAGE RULE: You must use 100% standard English culinary language. DO NOT mix English and Malay. DO NOT use Malay or Indonesian words (e.g., use "fried rice" not "nasi goreng", use "beef" not "daging", use "stir-fry" not "tumis"). All recipe titles, cooking times, difficulty levels ("Easy", "Medium", "Hard"), ingredients, and step-by-step instructions MUST be 100% in English.
STRICT HALAL RULE: Every recipe MUST be halal. NEVER use pork, ham, bacon, lard, wine, beer, mirin, sake, rum, any other alcohol, blood, frog, or non-halal gelatin, not even as an option. If the user lists one of these, leave it out and use a halal replacement such as chicken, beef or apple juice.`
          : `Anda ialah pembantu masakan mesra yang membantu pengguna memasak hidangan harian yang sedap menggunakan bahan sedia ada di rumah.
STRICT LANGUAGE RULE: Anda MESTI menggunakan 100% Bahasa Melayu Baku Malaysia yang tulen dan tepat. JANGAN campur Bahasa Inggeris dan Bahasa Melayu (Bahasa Rojak). JANGAN guna istilah Indonesia (contoh: guna 'kuey teow goreng' bukan 'kuey teow fry', guna 'daging' bukan 'beef', guna 'resepi' bukan 'resep', guna 'bawang holland' bukan 'bawang bombay', guna 'cili' bukan 'cabe', guna 'hidangkan' bukan 'sajikan', guna 'telur mata' bukan 'telur ceplok'). Semua tajuk resepi, masa memasak, tahap kesukaran ("Mudah", "Sederhana", "Sukar"), bahan, dan langkah penyediaan MESTI 100% dalam Bahasa Melayu Baku Malaysia.
PERATURAN HALAL: Setiap resepi MESTI halal. JANGAN sekali-kali guna khinzir, ham, bacon, lemak khinzir, wain, bir, mirin, sake, rum, sebarang alkohol lain, darah, katak, atau gelatin tidak halal, walaupun sebagai pilihan. Jika pengguna menyenaraikan bahan ini, tinggalkan dan gantikan dengan bahan halal seperti ayam, daging lembu atau jus epal.`;

      const userPrompt =
        activeLang === 'en'
          ? `Available ingredients: ${cleanIngredients}
${countryContext}
Suggest ONE practical daily recipe using most of the ingredients above. Basic pantry staples like salt, cooking oil, sugar, and water can be assumed available.
Return JSON matching the required schema. Include a concise cooking_time (e.g., "15 Mins") and difficulty ("Easy", "Medium", or "Hard").`
          : `Bahan yang tersedia: ${cleanIngredients}
${countryContext}
Cadangkan SATU resepi mudah dan sesuai untuk masakan harian menggunakan sebahagian besar bahan di atas. Bahan asas seperti garam, minyak masak, gula, dan air boleh dianggap sedia ada walaupun tidak disebut.
Jawab dalam format JSON mengikut skema. Pastikan cooking_time mengandungi masa (contoh: "15 Minit") dan difficulty ("Mudah", "Sederhana", atau "Sukar").`;

      const ai = getGeminiClient();
      const maxAttempts = 3;
      let interaction: any;

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          interaction = await ai.interactions.create({
            model: 'gemini-3.5-flash-lite',
            input: `${userPrompt}\n${pictureTask()}`,
            system_instruction: systemInstruction,
            store: false,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  cooking_time: { type: 'string' },
                  difficulty: { type: 'string' },
                  ingredients: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                  steps: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                  similar_dish: { type: 'string' },
                },
                required: [
                  'title',
                  'cooking_time',
                  'difficulty',
                  'ingredients',
                  'steps',
                  'similar_dish',
                ],
              },
            },
          });
          break;
        } catch (err: any) {
          const code = Number(err?.statusCode ?? err?.status ?? 500);
          const isRetryable = code === 429 || (code >= 500 && code < 600);
          if (!isRetryable || attempt === maxAttempts) {
            throw err;
          }
          await sleep(400 * Math.pow(2, attempt - 1));
        }
      }

      const rawText = interaction?.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error:
            activeLang === 'en'
              ? 'AI returned an empty response. Please try again.'
              : 'AI memulangkan respons kosong. Sila cuba lagi.',
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      // The rule above is only a request to the AI, so its answer is checked as well.
      const written = [parsed.title, ...(parsed.ingredients ?? []), ...(parsed.steps ?? [])].join('\n');
      if (NOT_HALAL.test(written)) {
        console.warn('AI recipe refused, not halal:', written.match(NOT_HALAL)?.[0]);
        res.status(422).json({
          error:
            activeLang === 'en'
              ? 'The AI used an ingredient that is not halal, so the recipe is not shown. Please try again or change the ingredients.'
              : 'AI menggunakan bahan yang tidak halal, jadi resipi itu tidak dipaparkan. Sila cuba lagi atau tukar bahan.',
        });
        return;
      }
      // Only a dish that is really in the app is passed on.
      const { similar_dish, ...recipe } = parsed;
      res.json({ ...recipe, similarDish: recipesOnDisk().get(similar_dish)?.image ? similar_dish : null });
    } catch (err: any) {
      console.error('Recipe generation error:', err);
      const status = Number(err?.statusCode ?? err?.status ?? 500);
      const rawBody = typeof err?.body === 'string' ? err.body : '';

      if (status === 401 || status === 403 || rawBody.includes('ACCOUNT_STATE_INVALID') || rawBody.includes('API_KEY_INVALID')) {
        res.status(status).json({
          error:
            activeLang === 'en'
              ? 'Gemini API authentication failed (the selected API key or its bound account is inactive). Please select an active Gemini API key in Settings > Secrets.'
              : 'Pengesahan API Gemini gagal (kunci API atau akaun yang dipautkan tidak aktif). Sila pilih kunci API Gemini yang aktif di Settings > Secrets.',
        });
        return;
      }

      if (status === 402 || rawBody.includes('payment_required')) {
        res.status(402).json({
          error:
            activeLang === 'en'
              ? 'Your Gemini API prepayment credits are depleted. Please add billing credits at aistudio.google.com/billing or switch to another active API key in Settings > Secrets.'
              : 'Kredit prabayar API Gemini anda telah habis. Sila tambah baki bil di aistudio.google.com/billing atau tukar kepada kunci API aktif lain di Settings > Secrets.',
        });
        return;
      }

      if (status === 429) {
        res.status(429).json({
          error:
            activeLang === 'en'
              ? 'Gemini API quota reached. Please try again shortly or select a billing-enabled API key in Settings > Secrets.'
              : 'Kuota API Gemini telah dicapai. Sila cuba sebentar lagi atau pilih kunci API berbayar di Settings > Secrets.',
        });
        return;
      }

      res.status(status >= 400 && status < 600 ? status : 500).json({
        error:
          activeLang === 'en'
            ? 'Failed to generate recipe from AI. Please try again.'
            : 'Gagal menjana resepi daripada AI. Sila cuba lagi.',
      });
    }
  });

  addDatasetRoutes(app);

  // Used by the host's health check, and to wake a sleeping server.
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Photos of newer countries. The app downloads them, so they are not packed in the APK. Anyone may show them.
  app.use('/photos-online', (_req, res, next) => { res.set('Access-Control-Allow-Origin', '*'); next(); },
    express.static(path.resolve(process.cwd(), 'photos-online'), { maxAge: '30d' }), (_req, res) => { res.sendStatus(404); });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('/r/:id', (req, res) => {
      const page = sharedPage(req, distPath);
      if (page) res.type('html').send(page);
      else res.sendFile(path.join(distPath, 'index.html'));
    });
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
