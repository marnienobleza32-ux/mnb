import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import { getEngineConfig, describeEngine, ProviderError } from './lib/ai.js';
import { analyzeProduct } from './lib/product-analyzer.js';
import { generateConcepts } from './lib/concept-strategy.js';
import { generateSeo } from './lib/seo-strategy.js';
import { buildPromptPair, modeMeta } from './lib/prompts.js';
import { CATEGORIES, getCategory, movementPolicy } from './lib/catalog.js';
import { allTemplateIds, templatesForCategory } from './lib/concepts.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '30mb' }));

// Basic hardening headers. Images are sent by the browser as data URLs, so no
// remote origins are needed at runtime.
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
  );
  next();
});

const badRequest = (res, message) => res.status(400).json({ error: { code: 'bad_request', message } });

const ALLOWED_IMAGE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/;
const MAX_IMAGES = 4;
const MAX_DATA_URL_CHARS = 6 * 1024 * 1024;

function validateImages(images) {
  if (images === undefined) return { images: [] };
  if (!Array.isArray(images)) return { error: 'images must be an array.' };
  if (images.length > MAX_IMAGES) return { error: `Upload at most ${MAX_IMAGES} product reference images.` };
  const cleaned = [];
  for (const image of images) {
    if (!image || typeof image !== 'object') return { error: 'Each image must be an object with a dataUrl.' };
    const dataUrl = String(image.dataUrl || '');
    if (!ALLOWED_IMAGE.test(dataUrl)) return { error: 'Images must be PNG, JPEG, WEBP or GIF data URLs.' };
    if (dataUrl.length > MAX_DATA_URL_CHARS) return { error: 'An uploaded image is too large after compression (max ~4.5 MB).' };
    cleaned.push({
      name: typeof image.name === 'string' ? image.name.slice(0, 150) : undefined,
      dataUrl,
      facts: image.facts && typeof image.facts === 'object' ? image.facts : undefined
    });
  }
  return { images: cleaned };
}

function validateProfile(profile) {
  if (!profile || typeof profile !== 'object') return { error: 'A product identity profile is required. Analyze an image first.' };
  const name = String(profile.productName || '').trim();
  if (!name) return { error: 'The product identity profile needs a product name.' };
  const categoryKey = profile.category?.key || 'other';
  const category = getCategory(categoryKey);
  const strings = (value, limit = 10) =>
    (Array.isArray(value) ? value : []).map((v) => String(v ?? '').trim()).filter(Boolean).slice(0, limit);

  return {
    profile: {
      ...profile,
      productName: name.slice(0, 140),
      category: { key: category.key, label: category.label },
      categoryLabel: category.label,
      subcategory: profile.subcategory ? String(profile.subcategory).slice(0, 120) : null,
      colors: strings(profile.colors, 6),
      shape: String(profile.shape || '').slice(0, 300),
      material: String(profile.material || '').slice(0, 300),
      texture: String(profile.texture || '').slice(0, 300),
      stitching: String(profile.stitching || '').slice(0, 300),
      logos: String(profile.logos || '').slice(0, 300),
      construction: strings(profile.construction, 8),
      features: strings(profile.features, 8),
      sellingPoints: strings(profile.sellingPoints, 6),
      targetAudience: strings(profile.targetAudience, 5),
      buyerMotivations: strings(profile.buyerMotivations, 6)
    }
  };
}

function validateConcept(concept) {
  if (!concept || typeof concept !== 'object') return { error: 'A concept is required (generate concepts first).' };
  const p1 = Array.isArray(concept.beats?.part1) ? concept.beats.part1 : null;
  const p2 = Array.isArray(concept.beats?.part2) ? concept.beats.part2 : null;
  if (!p1?.length || !p2?.length) return { error: 'The concept is missing its storyboard beats for Clip 1 or Clip 2.' };
  const beats = (list) =>
    list.map((b) => ({
      start: Number(b.start) || 0,
      end: Number(b.end) || 0,
      action: String(b.action || '').slice(0, 600)
    }));
  return {
    concept: {
      templateId: String(concept.templateId || 'custom').slice(0, 80),
      source: concept.source === 'ai' ? 'ai' : 'template-library',
      scope: String(concept.scope || 'other').slice(0, 60),
      title: String(concept.title || 'Untitled concept').slice(0, 140),
      angle: String(concept.angle || '').slice(0, 400),
      demoFocus: (Array.isArray(concept.demoFocus) ? concept.demoFocus : []).map((f) => String(f).slice(0, 80)).slice(0, 6),
      beats: { part1: beats(p1), part2: beats(p2) }
    }
  };
}

// ---------- Read-only metadata ----------

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'ai-affiliate-content-strategist', time: new Date().toISOString() });
});

app.get('/api/engine', (_req, res) => {
  const config = getEngineConfig();
  res.json({ ...describeEngine(config), configured: config.mode !== 'local-heuristic' });
});

app.get('/api/catalog', (_req, res) => {
  res.json({
    categories: CATEGORIES.map((c) => ({
      key: c.key,
      label: c.label,
      subcategories: c.subcategories.map((s) => s.name),
      movement: c.movement,
      demoFocus: c.demoFocus
    })),
    modes: ['A', 'B', 'C'].map((m) => {
      const meta = modeMeta(m);
      return { key: m, label: meta.label };
    }),
    templateCount: allTemplateIds().length,
    examples: {
      other: templatesForCategory('other').map((t) => ({ id: t.id, title: t.title }))
    }
  });
});

app.get('/api/movement/:categoryKey', (req, res) => {
  res.json(movementPolicy(req.params.categoryKey));
});

// ---------- Product Image Analyzer ----------

app.post('/api/analyze', async (req, res, next) => {
  try {
    const { images, error } = validateImages(req.body?.images);
    if (error) return badRequest(res, error);
    if (!images.length) return badRequest(res, 'Upload at least one product reference image.');

    const hint = typeof req.body?.hint === 'string' ? req.body.hint.slice(0, 200) : '';
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.slice(0, 2000) : '';
    const config = getEngineConfig();
    const result = await analyzeProduct({ images, hint, notes, config });
    res.json({
      profile: result.profile,
      engine: describeEngine(config),
      aiUsed: result.aiUsed,
      aiError: result.aiError
    });
  } catch (err) {
    next(err);
  }
});

// ---------- Creative concepts + rotation ----------

app.post('/api/concepts', async (req, res, next) => {
  try {
    const { profile, error } = validateProfile(req.body?.profile);
    if (error) return badRequest(res, error);
    const recentTemplateIds = (Array.isArray(req.body?.recentTemplateIds) ? req.body.recentTemplateIds : []).map((v) => String(v)).slice(0, 60);
    const recentTitles = (Array.isArray(req.body?.recentTitles) ? req.body.recentTitles : []).map((v) => String(v)).slice(0, 60);
    const count = Math.max(1, Math.min(5, Number(req.body?.count) || 3));
    const seed = typeof req.body?.seed === 'string' ? req.body.seed.slice(0, 80) : '';

    const config = getEngineConfig();
    const result = await generateConcepts({ profile, recentTemplateIds, recentTitles, count, seed, config });
    res.json({ ...result, engine: describeEngine(config) });
  } catch (err) {
    next(err);
  }
});

// ---------- JSON prompt generator (two 8s clips) ----------

app.post('/api/prompts', (req, res, next) => {
  try {
    const { profile, error } = validateProfile(req.body?.profile);
    if (error) return badRequest(res, error);
    const { concept, error: conceptError } = validateConcept(req.body?.concept);
    if (conceptError) return badRequest(res, conceptError);
    const mode = ['A', 'B', 'C'].includes(String(req.body?.mode || '').toUpperCase()) ? String(req.body.mode).toUpperCase() : 'A';

    const pair = buildPromptPair({ profile, mode, concept });
    res.json(pair);
  } catch (err) {
    next(err);
  }
});

// ---------- SEO + hashtags ----------

app.post('/api/seo', async (req, res, next) => {
  try {
    const { profile, error } = validateProfile(req.body?.profile);
    if (error) return badRequest(res, error);
    const config = getEngineConfig();
    const result = await generateSeo({ profile, includeTrends: req.body?.includeTrends !== false, config });
    res.json({ ...result, engine: describeEngine(config) });
  } catch (err) {
    next(err);
  }
});

// ---------- Static client ----------

app.use('/api', (_req, res) => {
  res.status(404).json({ error: { code: 'not_found', message: 'Unknown API route.' } });
});

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { index: false, maxAge: '1h' }));
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
} else {
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
    res.status(503).type('text/plain').send('Client build not found. Run "npm run build" first.');
  });
}

app.use((err, _req, res, _next) => {
  if (err instanceof ProviderError) {
    return res.status(err.status || 502).json({ error: { code: err.code, message: err.message } });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: { code: 'payload_too_large', message: 'The upload is too large. Use smaller images (max 4 images).' } });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'bad_json', message: 'The request body was not valid JSON.' } });
  }
  console.error('[server error]', err);
  res.status(500).json({ error: { code: 'internal_error', message: 'Something went wrong while processing the request.' } });
});

app.listen(PORT, HOST, () => {
  console.log(`AI Affiliate Content Strategist listening on http://${HOST}:${PORT}`);
});
