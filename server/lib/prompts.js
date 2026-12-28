/**
 * JSON video prompt generator for Google Flow Omni Flash 1.2.
 * Produces two separate 8-second prompts (Part 1 and Part 2) plus copy-ready
 * natural-language Flow prompt text for each part.
 */

import { buildIdentityLock, HARD_FORBIDDEN } from './identity.js';
import { getCategory, movementPolicy } from './catalog.js';

export const CLIP_SECONDS = 8;
export const MODEL_TARGET = 'Google Flow Omni Flash 1.2';

const MODE_META = {
  A: {
    key: 'A',
    label: 'Mode A · Faceless POV Showcase',
    audio: 'No dialogue, no voiceover, no lip-sync. Ambient room tone only, or silence. Optional soft natural foley (fabric rustle, light click) kept subtle and consistent.',
    wordsPerClip: null
  },
  B: {
    key: 'B',
    label: 'Mode B · Filipino Affiliate Ad (Taglish VO)',
    audio: 'Natural Filipino / Taglish voiceover with warm, conversational delivery. No on-screen talent, no lip-sync — the voice speaks over the faceless hands-only footage.',
    wordsPerClip: null
  },
  C: {
    key: 'C',
    label: 'Mode C · AI Creative Concept (silent POV)',
    audio: 'No dialogue, no voiceover. Ambient room tone plus subtle natural foley only.',
    wordsPerClip: null
  }
};

export function modeMeta(mode) {
  return MODE_META[String(mode || 'A').toUpperCase()] || MODE_META.A;
}

const ENV_PRESETS = {
  A: {
    setting: 'Clean minimal tabletop studio set — matte off-white or light grey surface, soft neutral wall behind, nothing else in frame',
    lighting: 'Soft large-source key light from camera-left at 45°, gentle fill from the right, soft natural falloff, no hard shadows, no coloured gels',
    style: 'Photorealistic commercial product photography, shot on a 35mm-equivalent lens at f/4, natural depth of field, subtle film grain, 9:16 vertical, 30 fps',
    palette: 'Neutral, low-distraction palette so all attention stays on the product'
  },
  B: {
    setting: 'Bright everyday Filipino home surface — clean light-wood or white table, soft window light from the side, one or two neutral props pushed softly out of focus in the background',
    lighting: 'Natural window daylight from camera-left, soft diffusion, warm neutral white balance, even exposure on the product, no colour casts',
    style: 'Photorealistic UGC-style affiliate footage, hand-held 35mm-equivalent feel with very gentle micro-movement, natural depth of field, 9:16 vertical, 30 fps',
    palette: 'Bright, warm, familiar Philippine home palette — creams, light wood, soft daylight'
  },
  C: {
    setting: 'Stylised but real neutral set — seamless matte backdrop with one soft gradient of light behind the product, clean surface, zero clutter',
    lighting: 'Single large soft key from camera-right with a subtle rim light from behind-left to separate the product edge, gentle contrast, no colour wash',
    style: 'Photorealistic editorial product cinematography, 50mm-equivalent lens at f/2.8, controlled highlights, cinematic but natural, 9:16 vertical, 30 fps',
    palette: 'Restrained neutral base with one subtle tonal accent that never touches the product’s true colour'
  }
};

function formatTC(seconds) {
  return `${seconds.toFixed(1)}s`;
}

function storyboardFromBeats(beats, profile) {
  return beats.map((beat) => ({
    time: `${formatTC(beat.start)}–${formatTC(beat.end)}`,
    action: beat.action,
    product_state: profile.productName
      ? `${profile.productName} remains identical to the uploaded reference image`
      : 'Product remains identical to the uploaded reference image'
  }));
}

const CONTINUITY_RULES_BASE = [
  'Lighting direction, intensity, colour temperature, white balance and exposure stay identical from the first frame to the last.',
  'Hands stay the same: same skin tone, same natural shape, same five fingers, short clean nails, no watches, rings or bracelets. Exactly two hands maximum in frame at any time.',
  'Camera lens, height and distance change only slowly; no whip pans, no zoom punches, no cut edits inside the 8 seconds.',
  'Background and props stay fixed — nothing appears, disappears or shifts in the background.',
  'Product scale stays consistent: the product never grows, shrinks or changes proportions mid-shot.',
  'No text, captions, stickers, logos, watermarks or UI overlays are added to the frame.'
];

const STRICT_REQUIREMENTS_BASE = [
  'Generate exactly one continuous 8.00-second clip, 9:16 vertical, 30 fps, photorealistic live-action look.',
  'The product in every frame must be visually anchored to the uploaded reference image — shape, colour, material, texture, stitching, logo and component count identical.',
  'The product is the only hero: it is always fully visible and in sharp focus (macro detail shots excepted).',
  'Movement is slow, deliberate and physically plausible; every grip must be mechanically possible.',
  'No on-screen person, no face, no torso — hands and forearms only.',
  'Do not render any text, captions, labels or graphics that are not physically printed on the product.'
];

export function negativeConstraints(profile, mode) {
  const policy = movementPolicy(profile.category.key);
  const additional = [];

  if (String(mode).toUpperCase() === 'B') {
    additional.push('No on-screen lip movement, no talking head, no subtitles burned into the frame');
  }
  if (String(mode).toUpperCase() === 'A') {
    additional.push('No voiceover, no dialogue, no on-screen text');
  }

  return [
    ...HARD_FORBIDDEN,
    ...policy.forbidden,
    'Warped, melted, rubbery or plastic-skin hands; six fingers; thumbs bending backward',
    'Blurry product, missed focus on the hero, heavy motion blur during detail shots',
    'Flickering highlights, jittery texture, "boiling" edges or temporal morphing',
    'Over-saturated colours, HDR halos, cartoon or CGI-looking shading, plastic-looking material',
    'Cuts, transitions, camera shakes, sudden zooms or speed ramps',
    'Extra props, extra products, background people or clutter',
    ...additional
  ];
}

function cameraAndMovement(profile, concept, partIndex) {
  const policy = movementPolicy(profile.category.key);
  const p1 = partIndex === 1;
  return {
    shot_type: p1 ? 'Medium shot opening → gentle push-in → stable hold' : 'Continues from clip 1 final frame → slow glide → pull-back → stable end frame',
    lens: p1 ? '35mm-equivalent, f/4, natural depth of field' : 'Same lens and focal length as clip 1, unchanged',
    camera_motion: p1
      ? [
          'Single continuous slow camera move — dolly or arc only, speed under ~10% of frame width per second.',
          'The final two seconds ease to a full stop so the composition is stable for the next clip.'
        ]
      : [
          'Camera starts matching the exact last frame of clip 1 (same height, same distance, same direction of motion).',
          'One slow continuous move, then ease to a full stop on the final hero composition.'
        ],
    hand_movement: [
      'Hands move slower than feels natural — roughly half speed — with clear pauses at each presented angle.',
      'Every grip supports the product from underneath or around the edges; no finger ever passes through the product.',
      ...policy.handling
    ],
    allowed_product_movement: policy.allowed,
    forbidden_product_movement: policy.forbidden,
    concept_focus: concept ? concept.demoFocus : policy.demoFocus
  };
}

function buildVoiceover(profile, concept) {
  const category = getCategory(profile.category.key);
  const voice = category.voice;
  const seed = `${concept.templateId}|${profile.productName}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 33 + seed.charCodeAt(i)) % 9973;
  const pick = (arr, salt = 0) => arr[(hash + salt) % arr.length];

  const clip1Lines = [pick(voice.hook, 0), pick(voice.pitch, 1)];
  const clip2Lines = [pick(voice.proof, 2), pick(voice.cta, 3)];

  const words = (lines) => lines.join(' ').split(/\s+/).filter(Boolean).length;
  const WPS = 3.0; // estimated fast Taglish affiliate pacing, 3 words per second

  const clip1Words = words(clip1Lines);
  const clip2Words = words(clip2Lines);

  const cues = [
    { time: '0.0–3.0s', line: clip1Lines[0] },
    { time: '3.0–8.0s', line: clip1Lines[1] },
    { time: '0.0–3.5s', line: clip2Lines[0] },
    { time: '3.5–8.0s', line: clip2Lines[1] }
  ];

  const advisories = [];
  if (clip1Words / WPS > 8) advisories.push(`Clip 1 voiceover is ${clip1Words} words (~${(clip1Words / WPS).toFixed(1)}s at 3 words/sec) — trim before recording to stay inside 8 seconds.`);
  if (clip2Words / WPS > 8) advisories.push(`Clip 2 voiceover is ${clip2Words} words (~${(clip2Words / WPS).toFixed(1)}s at 3 words/sec) — trim before recording to stay inside 8 seconds.`);

  return {
    language: 'Filipino / Taglish',
    delivery: 'Warm, conversational, confident; natural Taglish code-switching; slight upward lift in the hook; calm and clear on the CTA',
    pacing_assumption: `Estimated at ${WPS} words per second (fast affiliate pacing). Word counts are shown so you can verify against your own read.`,
    clip1: { lines: clip1Lines, word_count: clip1Words, estimated_seconds: Number((clip1Words / WPS).toFixed(1)) },
    clip2: { lines: clip2Lines, word_count: clip2Words, estimated_seconds: Number((clip2Words / WPS).toFixed(1)) },
    total_seconds: CLIP_SECONDS * 2,
    cues,
    advisories,
    product_mention: profile.productName || null
  };
}

/**
 * Build the two 8-second prompts + natural language Flow prompts.
 * @param {{profile:object, mode:string, concept:object}} input
 */
export function buildPromptPair({ profile, mode, concept }) {
  const modeKey = String(mode || 'A').toUpperCase();
  const meta = modeMeta(modeKey);
  const env = ENV_PRESETS[modeKey] || ENV_PRESETS.A;
  const identity = buildIdentityLock(profile);
  const category = getCategory(profile.category.key);
  const policy = movementPolicy(profile.category.key);
  const beats = concept.beats;

  const shared = {
    model_target: MODEL_TARGET,
    duration_seconds: CLIP_SECONDS,
    aspect_ratio: '9:16 vertical',
    resolution: '1080x1920',
    frame_rate: 30,
    mode: meta.label,
    product_name: profile.productName || 'product as shown in the uploaded reference image',
    category: category.label,
    concept_title: concept.title,
    concept_angle: concept.angle,
    reference_images: {
      primary: 'Uploaded product reference image (authoritative for all appearance decisions)',
      ...(modeKey === 'B' ? { extra: 'Same uploaded product reference image — do not substitute' } : {})
    }
  };

  const environmentAndStyle = {
    environment: env.setting,
    lighting: env.lighting,
    style: env.style,
    colour_palette: env.palette,
    product_hero_framing: 'The product is the only subject; it stays fully inside the frame and in sharp focus.',
    realism_priority: 'Photorealistic, polished, physically plausible, product-focused commercial advertising. It must look like real footage, not CGI.'
  };

  const part1 = {
    meta: { ...shared, clip: 'PART 1 OF 2', clip_index: 1, start_source: 'Uploaded product reference image' },
    'ENVIRONMENT & STYLE': environmentAndStyle,
    'PRODUCT IDENTITY LOCK': identity,
    STORYBOARD: storyboardFromBeats(beats.part1, profile),
    'CONTINUITY RULES': [
      ...CONTINUITY_RULES_BASE,
      `End frame is the hand-off frame: the product sits at a stable, centred, fully-lit composition that clip 2 will resume from.`
    ],
    'STRICT REQUIREMENTS': [
      ...STRICT_REQUIREMENTS_BASE,
      `Exactly ${CLIP_SECONDS}.0 seconds, single continuous take.`,
      'Clip 1 starts from the uploaded product reference image: the first frame matches the reference product exactly, in the opening environment described above.'
    ],
    'CAMERA AND MOVEMENT': cameraAndMovement(profile, concept, 1),
    'NEGATIVE CONSTRAINTS': negativeConstraints(profile, modeKey),
    ...(modeKey === 'B' ? { 'AUDIO & VOICEOVER': { type: 'Filipino / Taglish voiceover, no on-screen talent', clip1_cues: [] } } : {})
  };

  const part2 = {
    meta: {
      ...shared,
      clip: 'PART 2 OF 2',
      clip_index: 2,
      start_source: 'Original uploaded product reference image + the extracted final frame of Part 1',
      continuation_of: 'PART 1 OF 2'
    },
    'ENVIRONMENT & STYLE': {
      ...environmentAndStyle,
      environment: `${env.setting} — identical set, props, surface and background position as the last frame of Part 1`,
      lighting: `${env.lighting} — identical direction, intensity and colour temperature as the last frame of Part 1`
    },
    'PRODUCT IDENTITY LOCK': identity,
    STORYBOARD: storyboardFromBeats(beats.part2, profile),
    'CONTINUITY RULES': [
      ...CONTINUITY_RULES_BASE,
      'The first frame of Clip 2 must be visually continuous with the exact final frame of Clip 1 — same product orientation, same hand position, same camera height and distance, same background alignment.',
      'Resume the motion from Clip 1 at the same slow speed; never restart the shot or reset the scene.',
      'The same product instance carries over: identical wear, sheen, colour, dirt-free surface and component count.'
    ],
    'STRICT REQUIREMENTS': [
      ...STRICT_REQUIREMENTS_BASE,
      `Exactly ${CLIP_SECONDS}.0 seconds, single continuous take.`,
      'Clip 2 is fed with the original product reference image AND the extracted final frame of Part 1; both must agree on product, hands, camera, lighting and environment.',
      'End Clip 2 on a clean, stable, fully-lit hero composition of the product.'
    ],
    'CAMERA AND MOVEMENT': cameraAndMovement(profile, concept, 2),
    'NEGATIVE CONSTRAINTS': negativeConstraints(profile, modeKey),
    ...(modeKey === 'B' ? { 'AUDIO & VOICEOVER': { type: 'Filipino / Taglish voiceover, no on-screen talent', clip2_cues: [] } } : {})
  };

  let voiceover = null;
  if (modeKey === 'B') {
    voiceover = buildVoiceover(profile, concept);
    part1['AUDIO & VOICEOVER'] = {
      type: 'Filipino / Taglish voiceover (no on-screen talent, no lip-sync)',
      delivery: voiceover.delivery,
      clip_script: voiceover.clip1,
      cues: voiceover.cues.slice(0, 2),
      timing_rule: 'Voiceover for this clip must finish inside 8.0 seconds.'
    };
    part2['AUDIO & VOICEOVER'] = {
      type: 'Filipino / Taglish voiceover (no on-screen talent, no lip-sync)',
      delivery: voiceover.delivery,
      clip_script: voiceover.clip2,
      cues: voiceover.cues.slice(2),
      timing_rule: 'Voiceover for this clip must finish inside 8.0 seconds. Total ad length is exactly 16.0 seconds.',
      total_ad_seconds: CLIP_SECONDS * 2
    };
  }

  const flowPrompts = {
    part1: renderFlowPrompt(part1, concept, policy),
    part2: renderFlowPrompt(part2, concept, policy)
  };

  return {
    mode: modeKey,
    modeLabel: meta.label,
    concept,
    part1,
    part2,
    flowPrompts,
    voiceover,
    movementPolicy: policy,
    totalSeconds: modeKey === 'B' ? CLIP_SECONDS * 2 : null
  };
}

function bulletList(items, indent = '  ') {
  return items.map((i) => `${indent}- ${i}`).join('\n');
}

/** Copy-ready natural-language Flow prompt for a single clip. */
export function renderFlowPrompt(part, concept, policy) {
  if (!part) return '';
  const env = part['ENVIRONMENT & STYLE'];
  const lock = part['PRODUCT IDENTITY LOCK'];
  const cam = part['CAMERA AND MOVEMENT'];
  const audio = part['AUDIO & VOICEOVER'];
  const m = part.meta;

  const lines = [];

  lines.push(`${m.clip} — ${m.mode} | ${m.model_target}`);
  lines.push(`${m.product_name} (${m.category}) · Concept: ${m.concept_title} · Exactly ${m.duration_seconds}.0 seconds · ${m.aspect_ratio} · ${m.frame_rate} fps`);
  lines.push('');
  lines.push(`START FRAME: ${m.clip_index === 1 ? 'Begin from the uploaded product reference image. The product, its colour, material, texture, stitching, logo and component count are read directly from that image.' : 'Begin from the original uploaded product reference image AND the extracted final frame of Part 1. The first frame must match the last frame of Part 1 exactly — same product orientation, same hand position, same camera, same lighting, same background.'}`);
  lines.push('');
  lines.push('ENVIRONMENT & STYLE');
  lines.push(`  Setting: ${env.environment}`);
  lines.push(`  Lighting: ${env.lighting}`);
  lines.push(`  Style: ${env.style}`);
  lines.push(`  Palette: ${env.colour_palette}`);
  lines.push(`  Framing: ${env.product_hero_framing}`);
  lines.push('');
  lines.push('PRODUCT IDENTITY LOCK');
  lines.push(`  Source of truth: ${lock.authoritative_source}`);
  lines.push('  Immutable attributes:');
  lines.push(bulletList(lock.immutable_attributes, '    '));
  lines.push('  Preservation rules:');
  lines.push(bulletList(lock.preservation_rules, '    '));
  lines.push('');
  lines.push(`STORYBOARD (${m.duration_seconds}.0 seconds total)`);
  for (const beat of part.STORYBOARD) {
    lines.push(`  ${beat.time}: ${beat.action}`);
  }
  lines.push('');
  lines.push('CAMERA AND MOVEMENT');
  lines.push(`  Shot: ${cam.shot_type} · Lens: ${cam.lens}`);
  lines.push('  Camera motion:');
  lines.push(bulletList(cam.camera_motion, '    '));
  lines.push('  Hand movement:');
  lines.push(bulletList(cam.hand_movement, '    '));
  lines.push('  Allowed product movement:');
  lines.push(bulletList(cam.allowed_product_movement, '    '));
  lines.push('  Forbidden product movement:');
  lines.push(bulletList(cam.forbidden_product_movement, '    '));
  lines.push(`  Demo focus: ${(cam.concept_focus || policy.demoFocus).join(', ')}`);
  lines.push('');
  lines.push('CONTINUITY RULES');
  lines.push(bulletList(part['CONTINUITY RULES'], '  '));
  lines.push('');
  lines.push('STRICT REQUIREMENTS');
  lines.push(bulletList(part['STRICT REQUIREMENTS'], '  '));
  if (audio) {
    lines.push('');
    lines.push('AUDIO');
    lines.push(`  Type: ${audio.type}`);
    lines.push(`  Delivery: ${audio.delivery}`);
    for (const cue of audio.cues) {
      lines.push(`  ${cue.time}: "${cue.line}"`);
    }
    lines.push(`  ${audio.timing_rule}`);
  } else {
    lines.push('');
    lines.push('AUDIO');
    lines.push('  No dialogue, no voiceover. Ambient room tone only, with optional subtle natural foley.');
  }
  lines.push('');
  lines.push('NEGATIVE CONSTRAINTS (never render any of these)');
  lines.push(bulletList(part['NEGATIVE CONSTRAINTS'], '  '));

  return lines.join('\n');
}
