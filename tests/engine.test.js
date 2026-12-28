import test from 'node:test';
import assert from 'node:assert/strict';

import { buildLocalProfile } from '../server/lib/product-analyzer.js';
import { generateConcepts } from '../server/lib/concept-strategy.js';
import { buildPromptPair, CLIP_SECONDS, MODEL_TARGET } from '../server/lib/prompts.js';
import { generateSeo } from '../server/lib/seo-strategy.js';
import { HASHTAG_LIMIT, buildHashtags } from '../server/lib/seo.js';
import { localConfig } from '../server/lib/ai.js';

// --- helpers ---------------------------------------------------------------

const sampleFacts = {
  count: 1,
  width: 900,
  height: 900,
  format: 'JPEG',
  colors: [{ hex: '#1c1c1e' }, { hex: '#c9a24d' }]
};

function sampleProfile() {
  return buildLocalProfile({
    images: [{ name: 'black-leather-wallet-reference.jpg', facts: sampleFacts }],
    hint: 'Black leather bifold wallet with card slots',
    notes: 'stitching, matte texture, gold logo'
  });
}

const local = localConfig();
local.mode = 'local-heuristic';

// --- analyzer --------------------------------------------------------------

test('local profile detection creates a verifiable identity profile', () => {
  const profile = sampleProfile();
  assert.ok(profile.profile, 'wrapper-free profile');
  const p = profile.profile || profile;
  assert.equal(typeof p.productName, 'string');
  assert.ok(p.productName.length > 0);
  assert.equal(p.category.key, 'wallets');
  assert.equal(p.categoryLabel, 'Wallets');
  assert.ok(Array.isArray(p.features));
  assert.ok(Array.isArray(p.targetAudience));
  assert.ok(Array.isArray(p.buyerMotivations));
});

// --- concepts & rotation ---------------------------------------------------

test('concept generation avoids recently used template IDs', async () => {
  const profile = sampleProfile().profile;
  const first = await generateConcepts({ profile, count: 3, seed: 's1', config: local });
  assert.equal(first.concepts.length, 3);
  const usedIds = first.concepts.map((c) => c.templateId);
  for (const c of first.concepts) {
    assert.equal(c.beats.part1.length, 4);
    assert.equal(c.beats.part2.length, 3);
    // beats must sit on an 8 second grid
    const last1 = c.beats.part1[c.beats.part1.length - 1];
    const last2 = c.beats.part2[c.beats.part2.length - 1];
    assert.equal(Number(last1.end), CLIP_SECONDS);
    assert.equal(Number(last2.end), CLIP_SECONDS);
  }
  const second = await generateConcepts({ profile, recentTemplateIds: usedIds, count: 2, seed: 's2', config: local });
  for (const c of second.concepts) {
    assert.ok(!usedIds.includes(c.templateId), `template ${c.templateId} should not repeat a recent one`);
  }
});

// --- prompt generator ------------------------------------------------------

test('prompt pair produces two 8s Flow prompts with identity lock and continuity', () => {
  const profile = sampleProfile().profile;
  const concept = {
    templateId: 'test-concept',
    title: 'Edge-to-edge stitch check',
    angle: 'Slow close-up of the stitching',
    demoFocus: ['stitching'],
    beats: {
      part1: [
        { start: 0, end: 2, action: 'Hands bring the wallet into frame' },
        { start: 2, end: 4, action: 'Turn to show front edge' },
        { start: 4, end: 6, action: 'Slow tilt across stitching' },
        { start: 6, end: 8, action: 'Settle centred for hand-off' }
      ],
      part2: [
        { start: 0, end: 3, action: 'Open the wallet flap slowly' },
        { start: 3, end: 6, action: 'Show card slots' },
        { start: 6, end: 8, action: 'Return to hero composition' }
      ]
    }
  };

  const pair = buildPromptPair({ profile, mode: 'A', concept });
  assert.equal(pair.part1.meta.duration_seconds, 8);
  assert.equal(pair.part2.meta.duration_seconds, 8);
  assert.equal(pair.part1.meta.model_target, MODEL_TARGET);

  const requiredSections = [
    'ENVIRONMENT & STYLE',
    'PRODUCT IDENTITY LOCK',
    'STORYBOARD',
    'CONTINUITY RULES',
    'STRICT REQUIREMENTS',
    'CAMERA AND MOVEMENT',
    'NEGATIVE CONSTRAINTS'
  ];
  for (const section of requiredSections) {
    assert.ok(pair.part1[section], `part1 missing ${section}`);
    assert.ok(pair.part2[section], `part2 missing ${section}`);
  }

  assert.match(pair.part2.meta.start_source, /final frame of Part 1/i);
  assert.ok(pair.flowPrompts.part1.length > 50);
  assert.ok(pair.flowPrompts.part2.length > 50);
  assert.equal(pair.voiceover, null);
  assert.equal(pair.totalSeconds, null);
});

test('mode B adds a 16 second total Filipino/Taglish voiceover script', () => {
  const profile = sampleProfile().profile;
  const concept = {
    templateId: 'test-b',
    title: 'Everyday carry check',
    angle: 'Show how the wallet fits a pocket',
    demoFocus: [],
    beats: {
      part1: [
        { start: 0, end: 2, action: 'a' },
        { start: 2, end: 4, action: 'b' },
        { start: 4, end: 6, action: 'c' },
        { start: 6, end: 8, action: 'd' }
      ],
      part2: [
        { start: 0, end: 3, action: 'e' },
        { start: 3, end: 6, action: 'f' },
        { start: 6, end: 8, action: 'g' }
      ]
    }
  };
  const pair = buildPromptPair({ profile, mode: 'B', concept });
  assert.equal(pair.totalSeconds, 16);
  assert.ok(pair.voiceover);
  assert.ok(pair.part1['AUDIO & VOICEOVER']);
  assert.ok(pair.part2['AUDIO & VOICEOVER']);
  assert.equal(pair.part2['AUDIO & VOICEOVER'].total_ad_seconds, 16);
});

// --- SEO + hashtags --------------------------------------------------------

test('SEO output labels the source honestly and caps hashtags at five', async () => {
  const profile = sampleProfile().profile;
  const seo = await generateSeo({ profile, includeTrends: false, config: local });
  assert.equal(seo.hashtags.length <= HASHTAG_LIMIT, true);
  assert.equal(seo.hashtags.length, 5);
  for (const h of seo.hashtags) {
    assert.match(h.tag || h, /^#/);
  }
  assert.equal(seo.source, 'local-templates');
  assert.match(seo.originLabel, /template suggestion/i);
  assert.ok(seo.trendSignals && seo.trendSignals.available === false);
  assert.ok(Array.isArray(seo.filipinoTaglish));
  assert.ok(seo.filipinoTaglish.length > 0);
});

test('hashtag builder never returns more than the limit even with extra tags', () => {
  const profile = sampleProfile().profile;
  const tags = buildHashtags({
    profile,
    extraTags: ['#alpha', '#beta', '#gamma', '#delta', '#epsilon', '#zeta', '#eta'],
    origin: 'test'
  });
  assert.equal(tags.length, HASHTAG_LIMIT);
});
