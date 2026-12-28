/**
 * SEO + hashtag analyzer for TikTok Shop Philippines and Shopee Philippines.
 *
 * Hard rules enforced here:
 *  - Never invent search volumes, difficulty scores, rankings or trend data.
 *  - Maximum five hashtags.
 *  - Every keyword carries an explicit origin label so generated ideas are never
 *    confused with sourced data. The only sourced block is trendSignals, which
 *    is either fetched live (and reported with its URL + timestamp) or marked
 *    unavailable.
 */

import { getCategory } from './catalog.js';

export const HASHTAG_LIMIT = 5;

const TRENDS_RSS_URL = 'https://trends.google.com/trending/rss?geo=PH';

function uniq(list) {
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const key = String(item).toLowerCase().trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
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
  const tag = `#${words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('')}`;
  return tag.length > 30 ? tag.slice(0, 30) : tag;
}

/**
 * Build the hashtag set: max 5, product-specific first, then category seeds,
 * then the platform campaign tags.
 */
export function buildHashtags({ profile, extraTags = [], origin }) {
  const category = getCategory(profile.category?.key);
  const candidates = [];

  if (profile.productName) {
    candidates.push({ tag: toHashtag(profile.productName), rationale: 'Product name hashtag' });
    const firstTwo = profile.productName.split(/\s+/).slice(0, 2).join(' ');
    if (firstTwo && firstTwo !== profile.productName) {
      candidates.push({ tag: toHashtag(firstTwo), rationale: 'Short product-name hashtag' });
    }
  }
  for (const tag of extraTags) candidates.push({ tag, rationale: 'Suggested by the copywriter model' });
  for (const tag of category.seo.hashtagSeeds || []) candidates.push({ tag, rationale: `${category.label} category hashtag` });
  if (profile.category?.key && profile.category.key !== 'other') {
    candidates.push({ tag: toHashtag(category.label.replace(/&.*$/, '')), rationale: 'Category hashtag' });
  }
  candidates.push({ tag: '#TikTokShopPH', rationale: 'TikTok Shop Philippines campaign tag' });
  candidates.push({ tag: '#ShopeePH', rationale: 'Shopee Philippines campaign tag' });

  const seen = new Set();
  const picked = [];
  for (const c of candidates) {
    if (!c.tag || !/^#[A-Za-z0-9]+$/.test(c.tag)) continue;
    const key = c.tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    picked.push({ tag: c.tag, origin, rationale: c.rationale });
    if (picked.length >= HASHTAG_LIMIT) break;
  }
  return picked;
}

/** Deterministic local keyword suggestions (template-based, not model-generated). */
export function localKeywords({ profile }) {
  const category = getCategory(profile.category?.key);
  const name = (profile.productName || '').trim();
  const shortName = name.split(/\s+/).slice(0, 3).join(' ');

  const productKeywords = uniq([
    name ? name.toLowerCase() : null,
    shortName ? `${shortName.toLowerCase()} price philippines` : null,
    shortName ? `${shortName.toLowerCase()} review` : null,
    `${category.label.toLowerCase()} philippines`,
    ...(profile.features || []).slice(0, 3).map((f) => String(f).toLowerCase())
  ]).map((term) => ({ term, intent: 'product / shopping research' }));

  return {
    productKeywords,
    filipinoTaglish: category.seo.filipino.map((term) => ({ term, intent: 'local-language shopping search' })),
    relatedTerms: category.seo.shopee.map((term) => ({ term, intent: 'related product search' })),
    tiktokSearch: uniq([
      ...category.seo.tiktok,
      name ? `${shortName.toLowerCase()} tiktok shop` : null
    ]).map((term) => ({ term, intent: 'in-app TikTok search' })),
    shopeeSearch: uniq([
      ...category.seo.shopee,
      name ? `${shortName.toLowerCase()} shopee` : null
    ]).map((term) => ({ term, intent: 'in-app Shopee search' })),
    buyerIntent: category.motivations.map((m) => ({ intent: m, stage: 'consideration' })),
    extraHashtags: []
  };
}

/**
 * Fetch Google Trends daily trending searches for the Philippines (RSS).
 * Honest about failure: returns available:false with a reason and no items.
 */
export async function fetchTrendSignals({ profile, timeoutMs = 6000 }) {
  const category = getCategory(profile.category?.key);
  const probeTokens = uniq([
    ...(profile.productName || '').toLowerCase().split(/\s+/).filter((w) => w.length > 3),
    ...(category.keywords || []).slice(0, 6)
  ]);

  const base = {
    source: 'Google Trends — daily trending searches, Philippines (geo=PH)',
    url: TRENDS_RSS_URL,
    fetchedAt: new Date().toISOString(),
    kind: 'Sourced trend signal (live fetch)',
    note: 'This feed lists what is trending in the Philippines today. It does not contain search volume for your keywords, and trending topics are not a prediction of sales.'
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(TRENDS_RSS_URL, {
      signal: controller.signal,
      headers: { accept: 'application/rss+xml, application/xml;q=0.9, text/xml;q=0.8' }
    });
    if (!response.ok) {
      return { ...base, available: false, reason: `Google Trends returned HTTP ${response.status}.`, items: [], matched: [] };
    }
    const xml = await response.text();
    const itemBlocks = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
    const items = itemBlocks.slice(0, 20).map((block) => {
      const title = (/<title>([\s\S]*?)<\/title>/.exec(block) || [])[1] || '';
      const traffic = (/<ht:approx_traffic>([\s\S]*?)<\/ht:approx_traffic>/.exec(block) || [])[1] || null;
      return {
        title: title.replace(/<!\[CDATA\[|\]\]>/g, '').trim(),
        approxTraffic: traffic ? traffic.trim() : null
      };
    }).filter((i) => i.title);

    const matched = items.filter((item) => {
      const lower = item.title.toLowerCase();
      return probeTokens.some((token) => token && lower.includes(token));
    });

    return {
      ...base,
      available: items.length > 0,
      reason: items.length === 0 ? 'The feed responded but contained no trending items.' : null,
      items,
      matched,
      matchingNote: matched.length
        ? 'These trending topics share words with your product keywords — treat them as topical signals only.'
        : 'None of today’s PH trending topics mention your product keywords.'
    };
  } catch (err) {
    return {
      ...base,
      available: false,
      reason: err?.name === 'AbortError' ? 'The Google Trends request timed out.' : 'Google Trends could not be reached from this environment.',
      items: [],
      matched: []
    };
  } finally {
    clearTimeout(timer);
  }
}

/** Assemble the SEO response with explicit origin labels. */
export async function buildSeoResult({ profile, keywordSet, originLabel, includeTrends = true }) {
  const trendSignals = includeTrends ? await fetchTrendSignals({ profile }) : {
    source: 'Google Trends — daily trending searches, Philippines (geo=PH)',
    url: TRENDS_RSS_URL,
    fetchedAt: new Date().toISOString(),
    kind: 'Sourced trend signal (live fetch)',
    available: false,
    reason: 'Trend lookup was not requested for this run.',
    items: [],
    matched: []
  };

  const withOrigin = (list) => (list || []).slice(0, 12).map((item) => ({ ...item, origin: originLabel }));

  return {
    generatedAt: new Date().toISOString(),
    originLabel,
    platformFocus: ['TikTok Shop Philippines', 'Shopee Philippines'],
    disclaimer: 'Every keyword and hashtag below is a suggestion produced by the labeled engine. No search volume, ranking, difficulty or CPC figures are shown because none were sourced — only the trend block is real fetched data, and it is marked with its source and fetch time.',
    productKeywords: withOrigin(keywordSet.productKeywords),
    filipinoTaglish: withOrigin(keywordSet.filipinoTaglish),
    buyerIntent: withOrigin(keywordSet.buyerIntent),
    relatedTerms: withOrigin(keywordSet.relatedTerms),
    tiktokSearch: withOrigin(keywordSet.tiktokSearch),
    shopeeSearch: withOrigin(keywordSet.shopeeSearch),
    hashtags: buildHashtags({ profile, extraTags: keywordSet.extraHashtags || [], origin: originLabel }),
    hashtagLimit: HASHTAG_LIMIT,
    trendSignals
  };
}
