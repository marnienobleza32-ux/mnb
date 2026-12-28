/**
 * Product Identity Lock Engine.
 * Produces the strict preservation instructions embedded in every prompt.
 */

const HARD_FORBIDDEN = [
  'Product redesign, restyling, restyling variants or product substitution of any kind',
  'Warping, morphing, stretching or organic breathing of the product’s geometry',
  'Flickering, popping, shimmering or changing texture, material or weave between frames',
  'Any change in colour, tint, saturation, logo colour or printed label between frames or between Clip 1 and Clip 2',
  'Any change in dimensions, proportions, thickness or component count between frames',
  'Missing, hidden, merged, duplicated, extra or invented components, ports, buttons, logos, straps or parts',
  'Extra hands, extra fingers, missing fingers, extra arms or a third hand entering frame',
  'Duplicate products, reflections that look like a second product, or cutlery/appliance doubles',
  'Unrealistic object interactions: fingers sinking into surfaces, objects floating, impossible grips, intersecting geometry',
  'Physical stress that contradicts the product’s real construction (bending, crushing, twisting, over-stretching)',
  'Any text, watermark, subtitle, UI element, logo overlay or caption burned into the video frame'
];

/**
 * @param {object} profile normalized product identity profile
 */
export function buildIdentityLock(profile) {
  const {
    productName,
    categoryLabel,
    colors = [],
    shape,
    material,
    texture,
    stitching,
    logos,
    construction = [],
    features = []
  } = profile;

  const immutableAttributes = [
    productName ? `Product name as identified: ${productName}` : 'Product identity exactly as shown in the uploaded reference image',
    categoryLabel ? `Category: ${categoryLabel}` : null,
    colors.length ? `Colour(s): ${colors.join(', ')} — identical in every frame and both clips` : 'Colour: identical to the reference image in every frame',
    shape ? `Shape / silhouette: ${shape}` : 'Shape / silhouette: identical proportions to the reference image',
    material ? `Material: ${material}` : 'Material: identical to the reference image, no invented finish',
    texture ? `Texture: ${texture}` : 'Texture: identical surface grain to the reference image',
    stitching ? `Stitching: ${stitching}` : 'Stitching: same stitch pattern, spacing and thread colour as the reference image',
    logos ? `Logo / branding: ${logos}` : 'Logo / branding: only what is visible in the reference image, nothing added',
    construction.length ? `Construction: ${construction.join('; ')}` : 'Construction: same seams, joints and component layout as the reference image',
    features.length ? `Visible features that must stay identical: ${features.join(', ')}` : 'Visible features: exactly those in the reference image'
  ].filter(Boolean);

  return {
    authoritative_source: 'The uploaded product reference image(s). Where this prompt and the reference image disagree, the reference image wins.',
    immutable_attributes: immutableAttributes,
    preservation_rules: [
      'Every frame is redrawn from the reference image — never from memory of the product name.',
      'The product is the hero: it stays fully inside the frame, in focus, and unchanged in scale within each shot.',
      'Use the reference image as the visual anchor for shape, colour, texture, stitching, logo and component layout.',
      'Hands touch the product only in physically plausible ways; fingers wrap around edges, never through the body.',
      'Clip 2 starts from the exact final frame of Clip 1 plus the original reference image, so identity, hands, lighting, camera and environment carry over unchanged.',
      'Keep one consistent lighting direction, colour temperature, white balance and exposure across all 8 seconds and across both clips.'
    ],
    never_allow: HARD_FORBIDDEN
  };
}

export { HARD_FORBIDDEN };
