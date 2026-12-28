/**
 * Creative concept strategy with rotation.
 *
 * Local path: deterministic template rotation (concepts.js).
 * AI path: the model proposes concepts that avoid the recently used titles; beats
 * are forced onto the fixed 8-second timing grid locally so Clip 1 and Clip 2
 * always total exactly 8.0s each.
 */

import { selectConcepts } from './concepts.js';
import { movementPolicy, getCategory } from './catalog.js';
import { callProviderJson } from './ai.js';

export const PART1_TIMES = [
  [0, 2],
  [2, 4],
  [4, 6.5],
  [6.5, 8]
];
export const PART2_TIMES = [
  [0, 2.5],
  [2.5, 5.5],
  [5.5, 8]
];

function slug(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function buildAiConcepts(raw, { categoryKey, scope, avoidTitles }) {
  const list = Array.isArray(raw?.concepts) ? raw.concepts : [];
  const avoid = new Set(avoidTitles.map((t) => String(t).toLowerCase()));
  const concepts = [];

  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const title = String(item.title || '').trim();
    const angle = String(item.angle || '').trim();
    const p1 = Array.isArray(item.part1Actions) ? item.part1Actions.map((a) => String(a || '').trim()).filter(Boolean) : [];
    const p2 = Array.isArray(item.part2Actions) ? item.part2Actions.map((a) => String(a || '').trim()).filter(Boolean) : [];
    if (!title || !angle || p1.length !== PART1_TIMES.length || p2.length !== PART2_TIMES.length) continue;
    if (avoid.has(title.toLowerCase())) continue;

    concepts.push({
      templateId: `ai-${slug(title)}`,
      source: 'ai',
      scope,
      title: title.slice(0, 120),
      angle: angle.slice(0, 320),
      demoFocus: (Array.isArray(item.demoFocus) ? item.demoFocus : []).map((v) => String(v || '').trim()).filter(Boolean).slice(0, 6),
      beats: {
        part1: p1.map((action, i) => ({ start: PART1_TIMES[i][0], end: PART1_TIMES[i][1], action: action.slice(0, 400) })),
        part2: p2.map((action, i) => ({ start: PART2_TIMES[i][0], end: PART2_TIMES[i][1], action: action.slice(0, 400) }))
      }
    });
  }
  return concepts;
}

function conceptSystemPrompt() {
  return `You are a creative director for photorealistic affiliate product videos (faceless, hands-only, vertical 9:16) shot in a single continuous take split into two 8-second clips for Google Flow Omni Flash 1.2.
Return ONLY JSON: {"concepts":[{"title":string,"angle":string,"demoFocus":string[],"part1Actions":[a,b,c,d],"part2Actions":[e,f,g]}]}
Rules you must obey:
- Each concept is a unique silent POV demonstration. Avoid the titles listed as recently used.
- part1Actions has exactly 4 actions for 0-2s, 2-4s, 4-6.5s, 6.5-8s. part2Actions has exactly 3 actions for 0-2.5s, 2.5-5.5s, 5.5-8s (continuing the same take from the final frame of clip 1).
- Hands only, two hands maximum, no faces, no voices.
- Every action must be physically plausible for the product's real construction and obey the category movement policy below.
- Never invent ports, buttons, capacities, straps or features the product may not have; phrase actions so they apply to whatever the reference image shows (e.g. "open the flap using the existing closure", not "unzip the hidden pocket").
- Prioritise visible quality: stitching, material texture, structure, seams, hardware, finish.
- The 8s clip 1 must end on a stable, continuation-ready composition.`;
}

function conceptUserPrompt({ profile, policy, recentTitles, count }) {
  const category = getCategory(profile.category?.key);
  return [
    `Product: ${profile.productName}`,
    `Category: ${category.label}${profile.subcategory ? ` / ${profile.subcategory}` : ''}`,
    `Identity profile (authoritative details to showcase honestly): ${JSON.stringify({
      colors: profile.colors,
      shape: profile.shape,
      material: profile.material,
      texture: profile.texture,
      stitching: profile.stitching,
      logos: profile.logos,
      construction: profile.construction,
      features: profile.features
    })}`,
    `Category movement policy — ALLOWED: ${JSON.stringify(policy.allowed)}`,
    `Category movement policy — FORBIDDEN: ${JSON.stringify(policy.forbidden)}`,
    `Category handling notes: ${JSON.stringify(policy.handling)}`,
    `Recently used concept titles to avoid: ${JSON.stringify(recentTitles.slice(0, 12))}`,
    `Produce exactly ${count} concepts.`
  ].join('\n');
}

/**
 * @returns {Promise<{concepts:Array, source:'template-library'|'ai-model', avoided:string[], usedFallback:boolean, aiError:string|null, engine:object}>}
 */
export async function generateConcepts({ profile, recentTemplateIds = [], recentTitles = [], count = 3, seed = '', config }) {
  const categoryKey = profile?.category?.key || 'other';
  const wanted = Math.max(1, Math.min(5, Number(count) || 3));
  const local = selectConcepts({ categoryKey, productName: profile.productName, recentTemplateIds, count: wanted, seed });
  const engine = { mode: config.mode, model: config.model };

  if (config.mode === 'local-heuristic') {
    return {
      concepts: local.concepts.map((c) => ({ ...c, source: 'template-library' })),
      source: 'template-library',
      avoided: recentTemplateIds.filter((id) => !local.concepts.some((c) => c.templateId === id)),
      usedFallback: local.usedFallback,
      aiError: null,
      engine
    };
  }

  const policy = movementPolicy(categoryKey);
  try {
    const raw = await callProviderJson({
      config,
      systemPrompt: conceptSystemPrompt(),
      userText: conceptUserPrompt({ profile, policy, recentTitles: [...recentTitles, ...recentTemplateIds], count: wanted }),
      timeoutMs: 60000
    });
    const aiConcepts = buildAiConcepts(raw, { categoryKey, scope: categoryKey, avoidTitles: [...recentTitles, ...recentTemplateIds] });
    if (aiConcepts.length) {
      const filled = [...aiConcepts];
      // Top up with untaken template concepts if the model returned fewer.
      const takenIds = new Set([...recentTemplateIds, ...filled.map((c) => c.templateId)]);
      if (filled.length < wanted) {
        const more = selectConcepts({ categoryKey, productName: profile.productName, recentTemplateIds: [...takenIds], count: wanted - filled.length, seed });
        for (const c of more.concepts) filled.push({ ...c, source: 'template-library' });
      }
      return {
        concepts: filled.slice(0, wanted),
        source: 'ai-model',
        avoided: [...recentTemplateIds, ...recentTitles].slice(0, 20),
        usedFallback: false,
        aiError: aiConcepts.length < wanted ? 'The AI model returned fewer valid concepts than requested; the rest came from the local template library.' : null,
        engine
      };
    }
    return {
      concepts: local.concepts.map((c) => ({ ...c, source: 'template-library' })),
      source: 'template-library',
      avoided: recentTemplateIds,
      usedFallback: local.usedFallback,
      aiError: 'The AI model returned concepts that did not match the required 4 + 3 beat structure, so the local template library was used instead.',
      engine
    };
  } catch (err) {
    return {
      concepts: local.concepts.map((c) => ({ ...c, source: 'template-library' })),
      source: 'template-library',
      avoided: recentTemplateIds,
      usedFallback: local.usedFallback,
      aiError: `${err?.message || 'The concept request failed.'} The local template library was used instead.`,
      engine
    };
  }
}
