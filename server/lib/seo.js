/**
 * SEO + hashtag analyzer for TikTok Shop Philippines and Shopee Philippines.
 *
 * Honesty rules enforced here:
 *  - Never invent search volumes, difficulty, rankings or trend data.
 *  - Maximum 5 hashtags.
 *  - Every keyword carries an explicit origin label so generated ideas can never
 *    be mistaken for sourced data. Only the trend block can be sourced, and it
 *    states its source URL and fetch time (or why it is unavailable).
 */

import { getCategory } from './catalog.js';

export const HASHTAG_LIMIT = 5;
const TRENDS_RSS_URL = 'https://trends.google.com/trending/rss?geo=PH';

function uniqStrings(list) {
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const value = String(item || '').trim();
    if (!value) continue;
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(value);
  }
  return out;
}

export function toHashtag(text) {
  const words = String(text || '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3);
  if (words.length === 0) return null;
  const joined = words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('');
  return joined.length > 28 ? joined.slice(0, 28) : joined;
}

/** Deterministic template-based keyword set (not model-generated). */
export function localKeywordSet({ profile }) {
  const category = getCategory(profile?.category?.key);
  const name = String(profile?.productName || '').trim();
  const shortName = name.split(/\s+/).slice(0, 3).join(' ');
  const features = (profile?.features || []).filter((f) => typeof f === 'string').slice(0, 3);

  const productKeywords = uniqStrings([
    name ? name.toLowerCase() : null,
    category.label.toLowerCase(),
    `${category.label.toLowerCase()} philippines`,
    shortName ? `${shortName.toLowerCase()} price` : null,
    shortName ? `${shortName.toLowerCase()} review` : null,
    ...features.map((f) => f.toLowerCase())
  ]).map((term) => ({ term, intent: 'product / shopping research', language: 'English / mixed' }));

  const filipinoTaglish = uniqStrings(category.seo.filipino).map((term) => ({
    term,
    intent: 'local-language shopping search',
    language: 'Filipino / Taglish'
  }));

  const relatedTerms = uniqStrings(category.seo.shopee).map((term) => ({
    term,
    intent: 'related product search',
    language: 'English / mixed'
  }));

  const tiktokSearch = uniqStrings([
    ...category.seo.tiktok,
    shortName ? `${shortName.toLowerCase()} tiktok shop` : null,
    name ? `${name.toLowerCase()} philippines` : null
  ]).map((term) => ({ term, intent: 'in-app TikTok search', language: 'English / Taglish' }));

  const shopeeSearch = uniqStrings([
    ...category.seo.shopee,
    shortName ? `${shortName.toLowerCase()} shopee` : null,
    name ? `${name.toLowerCase()} official store` : null
  ]).map((term) => ({ term, intent: 'in-app Shopee search', language: 'English / Taglish' }));

  const buyerIntent = category.motivations.map((m, i) => ({
    intent: m,
    stage: i === 0 ? 'problem awareness' : i < 3 ? 'consideration' : 'purchase decision',
    language: 'Filipino / Taglish'
  }));

  return {
    productKeywords,
    filipinoTaglish,
    relatedTerms,
    tiktokSearch,
    shopeeSearch,
    buyerIntent,
    extraHashtags: []
  };
}

export function buildHashtags({ profile, extraTags = [], origin }) {
  const category = getCategory(profile?.category?.key);
  const candidates = [];

  if (profile?.productName) {
    candidates.push({ tag: toHashtag(profile.productName), rationale: 'Product-name hashtag' });
  }
  for (const tag of extraTags) {
    const normalized = String(tag || '').replace(/^#/, '');
    candidates.push({ tag: toHashtag(normalized), rationale: 'Suggested by the configured copywriter model' });
  }
  for (const tag of category.seo.hashtagSeeds || []) {
    candidates.push({ tag: tag.replace(/^#/, ''), rationale: `${category.label} category hashtag` });
  }
  candidates.push({ tag: 'TikTokShopPH', rationale: 'TikTok Shop Philippines campaign tag' });
  candidates.push({ tag: 'ShopeePH', rationale: 'Shopee Philippines campaign tag' });

  const seen = new Set();
  const picked = [];
  for (const candidate of candidates) {
    if (!candidate.tag) continue;
    const key = candidate.tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    picked.push({ tag: `#${candidate.tag}`, origin, rationale: candidate.rationale });
    if (picked.length >= HASHTAG_LIMIT) break;
  }
  return picked;
}

const TREND_BASE = {
  source: 'Google Trends daily trending searches — Philippines (geo=PH)',
  url: TRENDS_RSS_URL,
  kind: 'Sourced live data'
};

/**
 * Fetch the Google Trends PH daily trending RSS feed. Returns honest
 * availability information; never synthesises trend items.
 */
export async function fetchTrendSignals({ profile, timeoutMs = 5000 }) {
  const category = getCategory(profile?.category?.key);
  const probeTokens = uniqStrings([
    ...String(profile?.productName || '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4),
    ...(category.keywords || []).slice(0, 5)
  ]).map((t) => t.toLowerCase());

  const fetchedAt = new Date().toISOString();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(TRENDS_RSS_URL, {
      signal: controller.signal,
      headers: { accept: 'application/rss+xml, application/xml;q=0.9, */*;q=0.5' },
      redirect: 'follow'
    });

    if (!response.ok) {
      return {
        ...TREND_BASE,
        fetchedAt,
        available: false,
        reason: `Google Trends responded with HTTP ${response.status} from this environment; no trend data was retrieved.`,
        items: [],
        matched: []
      };
    }

    const xml = await response.text();
    const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/g) || [];
    const items = blocks.slice(0, 20).map((block) => {
      const title = (/<title>([\s\S]*?)<\/title>/.exec(block) || [])[1] || '';
      const traffic = (/<ht:approx_traffic>([\s\S]*?)<\/ht:approx_traffic>/.exec(block) || [])[1] || null;
      return {
        title: title.replace(/<!\[CDATA\[|\]\]>/g, '').trim(),
        approxTraffic: traffic ? traffic.trim() : null
      };
    }).filter((item) => item.title);

    const matched = items.filter((item) => {
      const lower = item.title.toLowerCase();
      return probeTokens.some((token) => token && lower.includes(token));
    });

    return {
      ...TREND_BASE,
      fetchedAt,
      available: items.length > 0,
      reason: items.length ? null : 'The feed responded but contained no trending items for geo=PH.',
      items,
      matched
    };
  } catch (err) {
    return {
      ...TREND_BASE,
      fetchedAt,
      available: false,
      reason: err?.name === 'AbortError'
        ? 'The Google Trends request timed out in this environment; no trend data was retrieved.'
        : 'Google Trends could not be reached from this environment; no trend data was retrieved.',
      items: [],
      matched: []
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Normalise an AI keyword payload into the same shape as the local set.
 * Anything the model omitted is filled from local templates; hashtags are
 * always rebuilt locally so the five-tag cap and format are guaranteed.
 */
export function normalizeKeywordSet(raw, profile) {
  const base = localKeywordSet({ profile });
  if (!raw || typeof raw !== 'object') return base;

  const asList = (value, intent) => {
    if (!Array.isArray(value)) return null;
    const list = value
      .map((item) => (typeof item === 'string' ? item : item?.term || item?.keyword || ''))
      .map((s) => String(s || '').trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 12);
    if (!list.length) return null;
    return uniqStrings(list).map((term) => ({ term, intent, language: 'English / mixed' }));
  };

  const extraHashtags = Array.isArray(raw.hashtags)
    ? raw.hashtags.map((t) => String(typeof t === 'string' ? t : t?.tag || '').replace(/^#/, '')).filter(Boolean).slice(0, 5)
    : [];

  return {
    productKeywords: asList(raw.productKeywords, 'product / shopping research') || base.productKeywords,
    filipinoTaglish: asList(raw.filipinoTaglish, 'local-language shopping search') || base.filipinoTaglish,
    relatedTerms: asList(raw.relatedTerms, 'related product search') || base.relatedTerms,
    tiktokSearch: asList(raw.tiktokSearch, 'in-app TikTok search') || base.tiktokSearch,
    shopeeSearch: asList(raw.shopeeSearch, 'in-app Shopee search') || base.shopeeSearch,
    buyerIntent: asList(raw.buyerIntent, 'buyer motivation') || base.buyerIntent,
    extraHashtags
  };
}

export async function buildSeoResult({ profile, keywordSet, originLabel, includeTrends = true }) {
  const trendSignals = includeTrends
    ? await fetchTrendSignals({ profile })
    : { ...TREND_BASE, fetchedAt: new Date().toISOString(), available: false, reason: 'Trend lookup was not requested for this run.', items: [], matched: [] };

  const tag = (list) => (list || []).slice(0, 12).map((item) => ({ ...item, origin: originLabel }));

  return {
    generatedAt: new Date().toISOString(),
    platformFocus: ['TikTok Shop Philippines', 'Shopee Philippines'],
    originLabel,
    disclaimer:
      'Keywords and hashtags below are suggestions from the labeled engine. No search volume, ranking, difficulty or CPC figures are shown because none were sourced. Only the trend block is fetched live data, and it reports its own source and fetch time.',
    productKeywords: tag(keywordSet.productKeywords),
    filipinoTaglish: tag(keywordSet.filipinoTaglish),
    buyerIntent: tag(keywordSet.buyerIntent),
    relatedTerms: tag(keywordSet.relatedTerms),
    tiktokSearch: tag(keywordSet.tiktokSearch),
    shopeeSearch: tag(keywordSet.shopeeSearch),
    hashtags: buildHashtags({ profile, extraTags: keywordSet.extraHashtags || [], origin: originLabel }),
    hashtagLimit: HASHTAG_LIMIT,
    trendSignals
  };
}
