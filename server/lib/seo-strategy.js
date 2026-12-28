/**
 * SEO strategy: combines the local keyword templates with the optional model,
 * then builds the labeled SEO result (max 5 hashtags, sourced trend block).
 */

import { getCategory } from './catalog.js';
import { callProviderJson } from './ai.js';
import { localKeywordSet, normalizeKeywordSet, buildSeoResult } from './seo.js';

const SEO_SYSTEM = `You are a search behaviour researcher for Philippine social commerce (TikTok Shop PH and Shopee PH).
Return ONLY JSON with keys: productKeywords, filipinoTaglish, relatedTerms, tiktokSearch, shopeeSearch, buyerIntent, hashtags.
Each keyword list is an array of short search phrases (strings). buyerIntent is an array of short buyer motivations/questions.
hashtags is an array of at most 5 hashtags (with #).
Rules:
- Suggest realistic phrases real Filipino shoppers would type, including Filipino/Taglish variants (e.g. "murang", "matibay", "pang opisina", "sulit ba").
- NEVER include search volume, ranking, difficulty, CPC numbers or claims that data was measured. If a list cannot be grounded, keep it short.
- Hashtags must be relevant to the specific product, not generic spam.`;

function seoUserPrompt({ profile, count }) {
  const category = getCategory(profile.category?.key);
  return [
    `Product name: ${profile.productName}`,
    `Category: ${category.label}${profile.subcategory ? ` / ${profile.subcategory}` : ''}`,
    `Visible features: ${JSON.stringify(profile.features || [])}`,
    `Buyer motivations: ${JSON.stringify(profile.buyerMotivations || [])}`,
    `Category playbook keywords (for reference, may be adapted): ${JSON.stringify(category.seo)}`,
    'Produce up to 8 phrases per list and at most 5 hashtags. Return only JSON.'
  ].join('\n');
}

export async function generateSeo({ profile, includeTrends = true, config }) {
  const engineOrigin =
    config.mode === 'google-ai-studio'
      ? `AI-generated suggestion (Google AI Studio · ${config.model})`
      : config.mode === 'local-openai-compatible'
        ? `AI-generated suggestion (local model · ${config.model})`
        : 'Built-in template suggestion (no AI model connected)';

  let keywordSet;
  let aiError = null;
  let source = config.mode === 'local-heuristic' ? 'local-templates' : 'ai-model';

  if (config.mode === 'local-heuristic') {
    keywordSet = localKeywordSet({ profile });
  } else {
    try {
      const raw = await callProviderJson({
        config,
        systemPrompt: SEO_SYSTEM,
        userText: seoUserPrompt({ profile }),
        timeoutMs: 45000
      });
      keywordSet = normalizeKeywordSet(raw, profile);
    } catch (err) {
      keywordSet = localKeywordSet({ profile });
      source = 'local-templates';
      aiError = `${err?.message || 'The keyword request failed.'} Built-in template suggestions are shown instead.`;
    }
  }

  const result = await buildSeoResult({ profile, keywordSet, originLabel: engineOrigin, includeTrends });
  return { ...result, source, aiError, engine: { mode: config.mode, model: config.model } };
}
