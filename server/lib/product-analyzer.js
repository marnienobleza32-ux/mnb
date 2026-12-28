/**
 * Product Image Analyzer.
 *
 * Two honest paths:
 *   1. AI vision (Google AI Studio / local OpenAI-compatible endpoint) when configured.
 *   2. Built-in local path: pixel measurements computed in the browser (dominant
 *      colours, dimensions/orientation, file format) + text you typed (hint, notes,
 *      file names) + category playbooks. Every field carries a provenance label so
 *      nothing inferred is passed off as seen.
 *
 * The uploaded image always remains the authoritative source of appearance; the
 * profile only *describes* it.
 */

import { getCategory, detectCategory } from './catalog.js';
import { callProviderJson } from './ai.js';

export const PROVENANCE = {
  VISION: 'AI vision analysis of your uploaded image',
  MEASURED: 'Measured from your uploaded image pixels (in-browser sampling)',
  NOTES: 'From the notes / hint you typed',
  FILENAME: 'From the uploaded file name',
  PLAYBOOK: 'Category playbook checklist — confirm against the image',
  NEEDS_CONFIRM: 'Needs confirmation — not visible to the local engine'
};

const TEXTURE_WORDS = ['matte', 'glossy', 'gloss', 'satin', 'textured', 'smooth', 'grain', 'grained', 'pebbled', 'ribbed', 'knit', 'woven', 'mesh', 'canvas', 'velvet', 'fleece', 'rubberized', 'embossed'];
const MATERIAL_WORDS = ['leather', 'faux leather', 'pu leather', 'genuine leather', 'cotton', 'polyester', 'nylon', 'canvas', 'denim', 'linen', 'silk', 'satin', 'wool', 'fleece', 'silicone', 'rubber', 'plastic', 'abs', 'metal', 'steel', 'aluminum', 'aluminium', 'wood', 'bamboo', 'glass', 'ceramic', 'stainless', 'mesh', 'spandex', 'lycra', 'neoprene', 'jersey', 'corduroy'];
const STITCH_WORDS = ['stitch', 'stitching', 'stitched', 'double stitch', 'single stitch', 'topstitch', 'top-stitch', 'cross stitch', 'seam', 'seams', 'sewn', 'welted', 'welt'];
const LOGO_WORDS = ['logo', 'brand', 'label', 'badge', 'emblem', 'print', 'printed', 'patch', 'embroidery', 'embroidered', 'wordmark', 'monogram'];
const SHAPE_WORDS = ['round', 'square', 'rectangular', 'rectangle', 'curved', 'arched', 'tapered', 'slim', 'chunky', 'flat', 'boxy', 'cylindrical', 'oval', 'triangular', 'folded', 'wide', 'narrow', 'compact'];

function findPhrase(text, words) {
  const lower = String(text || '').toLowerCase();
  const hits = [];
  for (const word of words) {
    const idx = lower.indexOf(word);
    if (idx !== -1) {
      const start = Math.max(0, lower.lastIndexOf(' ', idx));
      const snippet = String(text).slice(start, Math.min(String(text).length, idx + word.length + 28)).trim();
      hits.push(snippet);
    }
  }
  return hits.slice(0, 2);
}

export function colorNameFromHex(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
  if (!m) return 'unknown colour';
  const int = parseInt(m[1], 16);
  const r = (int >> 16) & 255;
  const g = (int >> 8) & 255;
  const b = int & 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const light = (max + min) / 2 / 255;
  const sat = max === min ? 0 : (max - min) / 255 / (1 - Math.abs(2 * light - 1));
  let hue = 0;
  if (max !== min) {
    const d = max - min;
    if (max === r) hue = ((g - b) / d) % 6;
    else if (max === g) hue = (b - r) / d + 2;
    else hue = (r - g) / d + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  if (sat < 0.08) {
    if (light < 0.12) return 'black';
    if (light < 0.32) return 'dark grey';
    if (light < 0.7) return 'grey';
    if (light < 0.92) return 'light grey';
    return 'white';
  }
  const names = [
    [15, 'red'], [45, 'orange'], [70, 'yellow'], [160, 'green'], [200, 'cyan / teal'],
    [255, 'blue'], [290, 'purple'], [335, 'pink / magenta'], [360, 'red']
  ];
  let base = 'neutral';
  for (const [limit, name] of names) {
    if (hue <= limit) { base = name; break; }
  }
  const tone = light < 0.28 ? 'dark ' : light > 0.78 ? 'light ' : '';
  const muted = sat < 0.28 ? 'muted ' : '';
  return `${tone}${muted}${base}`;
}

function cleanName(value) {
  return String(value || '').replace(/\.[a-z0-9]+$/i, '').replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * @param {{images?: Array<{name?:string,facts?:object}>, hint?:string, notes?:string}} input
 */
export function buildLocalProfile({ images = [], hint = '', notes = '' }) {
  const typed = [hint, notes].filter(Boolean).join(' • ');
  const names = images.map((img) => cleanName(img?.name)).filter(Boolean).join(' ');
  const detection = detectCategory(`${typed} ${names}`);
  const category = detection.category;
  const provenance = {};

  // --- product name ---
  let productName = '';
  let productNameSource = PROVENANCE.NEEDS_CONFIRM;
  if (hint && hint.trim().length > 1) {
    productName = hint.trim().slice(0, 120);
    productNameSource = PROVENANCE.NOTES;
  } else if (cleanName(images[0]?.name)) {
    productName = cleanName(images[0]?.name).replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 120);
    productNameSource = PROVENANCE.FILENAME;
  } else {
    productName = `${category.label} product (rename me)`;
  }

  // --- pixel measurements from the browser ---
  const facts = images[0]?.facts || {};
  const colorFacts = Array.isArray(facts.colors) ? facts.colors : [];
  const colors = colorFacts.slice(0, 4).map((c) => `${colorNameFromHex(c.hex)} (${c.hex})`);
  provenance.colors = colors.length ? PROVENANCE.MEASURED : PROVENANCE.NEEDS_CONFIRM;

  const ratio = Number(facts.aspectRatio) > 0 ? Number(facts.aspectRatio) : null;
  let shape = '';
  const shapeHits = findPhrase(typed, SHAPE_WORDS);
  if (shapeHits.length) {
    shape = shapeHits.join('; ');
    provenance.shape = PROVENANCE.NOTES;
  } else if (ratio) {
    const orientation = ratio > 1.25 ? 'wider than tall' : ratio < 0.8 ? 'taller than wide' : 'roughly square';
    shape = `Silhouette fills a ${orientation} frame (image ${facts.width || '?'}×${facts.height || '?'}px). Describe the exact outline (curved, tapered, boxy…)`;
    provenance.shape = PROVENANCE.MEASURED;
  } else {
    shape = 'Describe the outline and proportions from the reference image';
    provenance.shape = PROVENANCE.NEEDS_CONFIRM;
  }

  const materialHits = findPhrase(typed, MATERIAL_WORDS);
  const textureHits = findPhrase(typed, TEXTURE_WORDS);
  const stitchHits = findPhrase(typed, STITCH_WORDS);
  const logoHits = findPhrase(typed, LOGO_WORDS);

  const material = materialHits.length ? materialHits.join('; ') : 'Identify the material from the reference image (do not guess)';
  provenance.material = materialHits.length ? PROVENANCE.NOTES : PROVENANCE.NEEDS_CONFIRM;

  const texture = textureHits.length ? textureHits.join('; ') : 'Identify the surface finish from the reference image (matte, glossy, pebbled…)';
  provenance.texture = textureHits.length ? PROVENANCE.NOTES : PROVENANCE.NEEDS_CONFIRM;

  const stitching = stitchHits.length ? stitchHits.join('; ') : 'Copy the stitch pattern, spacing and thread colour visible in the reference image';
  provenance.stitching = stitchHits.length ? PROVENANCE.NOTES : PROVENANCE.NEEDS_CONFIRM;

  const logos = logoHits.length ? logoHits.join('; ') : 'Only the logo, label or print visible in the reference image — nothing added';
  provenance.logos = logoHits.length ? PROVENANCE.NOTES : PROVENANCE.NEEDS_CONFIRM;

  const construction = (category.features || []).slice(0, 6);
  provenance.construction = PROVENANCE.PLAYBOOK;

  const typedLower = typed.toLowerCase();
  const featureCandidates = (category.features || []).map((f) => {
    const key = f.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3)[0];
    return { feature: f, confirmed: key ? typedLower.includes(key) : false };
  });
  const features = featureCandidates.filter((f) => f.confirmed).map((f) => f.feature);
  const featuresToConfirm = featureCandidates.filter((f) => !f.confirmed).map((f) => f.feature);
  provenance.features = features.length ? PROVENANCE.NOTES : PROVENANCE.PLAYBOOK;

  const sellingPoints = (category.motivations || []).slice(0, 4);
  provenance.sellingPoints = PROVENANCE.PLAYBOOK;

  const needConfirmation = [];
  if (!colors.length) needConfirmation.push('Dominant colours were not measured — confirm colour names against the image.');
  if (!materialHits.length) needConfirmation.push('Material / texture were not described in your notes — confirm them from the image.');
  if (!shapeHits.length) needConfirmation.push('Shape and proportions were not described — confirm the outline from the image.');
  if (!stitchHits.length) needConfirmation.push('Stitching detail was not described — confirm seam type, spacing and thread colour from the image.');
  if (!logoHits.length) needConfirmation.push('Logo / label placement was not confirmed — verify what branding is actually visible.');
  if (!hint) needConfirmation.push('Product name came from the file name or category — rename it so prompts and hashtags stay specific.');
  if (!typed) needConfirmation.push('You added no notes, so the local engine could not confirm material, texture or features. Add a short description or connect an AI vision model.');

  return {
    id: `prof_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    productName,
    category: { key: category.key, label: category.label },
    categoryLabel: category.label,
    subcategory: detection.subcategory || null,
    categoryDetection: {
      matchedKeyword: detection.matchedKeyword,
      ambiguous: detection.ambiguous,
      source: typed ? 'your hint / notes' : 'file name (or defaulted)'
    },
    colors,
    dominantColors: colorFacts.slice(0, 4),
    shape,
    material,
    texture,
    stitching,
    logos,
    construction,
    features: features.length ? features : featuresToConfirm.slice(0, 4),
    featuresToConfirm,
    sellingPoints,
    targetAudience: (category.audience || []).slice(0, 3),
    buyerMotivations: (category.motivations || []).slice(0, 4),
    provenance,
    productNameSource,
    needConfirmation,
    imageFacts: {
      count: images.length,
      width: facts.width || null,
      height: facts.height || null,
      aspectRatio: ratio,
      format: facts.format || null,
      sizeKB: facts.sizeKB || null,
      names: images.map((i) => i.name).filter(Boolean)
    }
  };
}

function asStringArray(value, fallback, limit = 8) {
  if (Array.isArray(value)) {
    const list = value.map((v) => String(v || '').trim()).filter(Boolean).slice(0, limit);
    if (list.length) return list;
  }
  if (typeof value === 'string' && value.trim()) return [value.trim()];
  return fallback;
}

/**
 * Normalise a vision-model payload onto the local profile so every field is
 * present, typed and labeled with its provenance.
 */
export function normalizeProfile(raw, base) {
  const safe = raw && typeof raw === 'object' ? raw : {};
  const category = getCategory(safe.categoryKey) || base.category;
  const usedCategory = safe.categoryKey && getCategory(safe.categoryKey)?.key === safe.categoryKey
    ? { key: category.key, label: category.label }
    : base.category;

  const pick = (value, fallback, provenanceKey, key) => {
    const text = typeof value === 'string' ? value.trim() : '';
    if (text && text.length > 1) {
      provenance[provenanceKey] = PROVENANCE.VISION;
      return text.slice(0, 400);
    }
    provenance[provenanceKey] = base.provenance[provenanceKey] || PROVENANCE.NEEDS_CONFIRM;
    return fallback;
  };

  const provenance = {};
  const colorsFromModel = asStringArray(safe.colors, [], 5);
  const colors = colorsFromModel.length ? colorsFromModel : base.colors;
  provenance.colors = colorsFromModel.length ? PROVENANCE.VISION : base.provenance.colors;

  const profile = {
    ...base,
    id: base.id,
    createdAt: base.createdAt,
    productName: pick(safe.productName, base.productName, 'productName', 'productName'),
    subcategory: typeof safe.subcategory === 'string' && safe.subcategory.trim() ? safe.subcategory.trim() : base.subcategory,
    category: usedCategory,
    categoryLabel: usedCategory.label,
    colors,
    dominantColors: base.dominantColors,
    shape: pick(safe.shape, base.shape, 'shape'),
    material: pick(safe.material, base.material, 'material'),
    texture: pick(safe.texture, base.texture, 'texture'),
    stitching: pick(safe.stitching, base.stitching, 'stitching'),
    logos: pick(safe.logos, base.logos, 'logos'),
    construction: asStringArray(safe.construction, base.construction, 8),
    features: asStringArray(safe.features, base.features, 8),
    sellingPoints: asStringArray(safe.sellingPoints, base.sellingPoints, 6),
    targetAudience: asStringArray(safe.targetAudience, base.targetAudience, 5),
    buyerMotivations: asStringArray(safe.buyerMotivations, base.buyerMotivations, 6),
    provenance
  };

  for (const key of ['construction', 'features', 'sellingPoints', 'targetAudience', 'buyerMotivations']) {
    if (!provenance[key]) provenance[key] = Array.isArray(safe[key]) && safe[key].length ? PROVENANCE.VISION : base.provenance[key];
  }
  profile.provenance = provenance;
  profile.needConfirmation = Array.isArray(safe.needConfirmation)
    ? safe.needConfirmation.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 8)
    : base.needConfirmation.filter((item) => !/material|shape|stitch|logo/i.test(item) || !provenance.material);
  return profile;
}

const ANALYZE_SYSTEM = `You are a meticulous product-photography analyst for a Philippine affiliate marketing workflow.
You receive product reference image(s) and the user's own notes.
Return ONLY a JSON object with exactly these keys:
{
  "productName": string,
  "categoryKey": string,   // one of: footwear-shoes, footwear-sandals, bags, wallets, clothing, electronics, accessories, home-living, beauty, food-beverage, other
  "subcategory": string,
  "colors": string[],      // e.g. "warm tan (leather)"
  "shape": string,
  "material": string,
  "texture": string,
  "stitching": string,
  "logos": string,
  "construction": string[],   // visible construction parts, seams, joints
  "features": string[],       // visible features only
  "sellingPoints": string[],  // grounded in visible quality
  "targetAudience": string[],
  "buyerMotivations": string[],
  "needConfirmation": string[]
}
Rules: describe ONLY what is visible in the image. If something is not visible, write "not clearly visible in the reference image" instead of guessing. Never invent specs, port counts, capacity or brand names you cannot read. Be concrete about what a camera must preserve (colour names, finish, stitch pattern, logo placement).`;

/**
 * @returns {Promise<{profile:object, engine:object, aiError:string|null, aiUsed:boolean}>}
 */
export async function analyzeProduct({ images = [], hint = '', notes = '', config }) {
  const base = buildLocalProfile({ images, hint, notes });
  const engine = { mode: config.mode, model: config.model };

  if (config.mode === 'local-heuristic') {
    return { profile: base, engine, aiError: null, aiUsed: false };
  }

  const userText = [
    'Analyse the uploaded product reference image(s) and build the Product Identity Profile.',
    hint ? `User-provided product name / hint: ${hint}` : 'No product name was provided.',
    notes ? `User notes: ${notes}` : 'No extra notes were provided.',
    'Return only the JSON object. Describe only what the images show.'
  ].join('\n');

  try {
    const raw = await callProviderJson({
      config,
      systemPrompt: ANALYZE_SYSTEM,
      userText,
      images: images.slice(0, 4).map((i) => ({ dataUrl: i.dataUrl })),
      timeoutMs: 90000
    });
    const profile = normalizeProfile(raw, base);
    return { profile, engine, aiError: null, aiUsed: true };
  } catch (err) {
    return {
      profile: base,
      engine,
      aiError: `${err?.message || 'The AI vision request failed.'} Showing the built-in local analysis instead.`,
      aiUsed: false
    };
  }
}
