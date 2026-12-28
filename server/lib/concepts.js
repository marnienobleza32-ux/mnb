/**
 * Creative concept templates + rotation engine.
 *
 * Rotation rule: a template id that appears in the recent creative history is
 * never selected again while an unused template exists for that category pool.
 */

const P1 = (a, b, c, d) => [
  { start: 0, end: 2, action: a },
  { start: 2, end: 4, action: b },
  { start: 4, end: 6.5, action: c },
  { start: 6.5, end: 8, action: d }
];

const P2 = (a, b, c) => [
  { start: 0, end: 2.5, action: a },
  { start: 2.5, end: 5, action: b },
  { start: 5, end: 8, action: c }
];

const GENERIC_TEMPLATES = [
  {
    id: 'gen-01-first-look',
    scope: 'generic',
    title: 'First-look table reveal',
    angle: 'Clean reveal on a neutral tabletop, product lifted and presented',
    demoFocus: ['overall silhouette', 'surface finish', 'single hero detail'],
    part1: P1(
      'The product rests on a clean matte tabletop in the same position as the uploaded reference image; the camera starts on a medium shot and pushes in slightly.',
      'Two hands enter from the lower frame and lift the product straight up without rotating it, fingers only on the edges.',
      'The hands rotate the product slowly toward the camera to present the primary visible detail in a soft key light.',
      'The product is held steady in a clean three-quarter composition, centred, fully inside frame, with a stable hold ready for continuation.'
    ),
    part2: P2(
      'Opening on the exact final frame of Part 1: the same hold, same lighting, same tabletop, the hands continue the same slow rotation.',
      'The camera glides slowly to the opposite side to show the remaining visible detail while the hands keep the product supported.',
      'The hands lower the product back to its original resting position and release, ending on a clean product-only hero frame.'
    )
  },
  {
    id: 'gen-02-detail-macro',
    scope: 'generic',
    title: 'Detail macro tour',
    angle: 'Macro-level look at the visible craftsmanship details',
    demoFocus: ['texture close-up', 'seam or joint', 'printed label or logo'],
    part1: P1(
      'Extreme close-up opening on the largest visible detail of the product while hands hold it steady; shallow depth of field, soft directional light.',
      'The camera glides across the surface to the next adjacent detail, following the hand’s slow tilt.',
      'A second small tilt brings a third visible detail into focus, revealing texture and edge finish.',
      'The camera pulls back to a medium close-up of the product held upright, stable and centred for continuation.'
    ),
    part2: P2(
      'Opening on the exact final frame of Part 1: the same medium close-up, hands, lighting and background.',
      'The camera pushes back in slowly to the detail the first clip did not reach, holding focus on its edge and finish.',
      'The camera pulls back out to the clean medium close-up hold and settles, ending the sequence on a stable product frame.'
    )
  },
  {
    id: 'gen-03-quarter-turn-profile',
    scope: 'generic',
    title: 'Quarter-turn profile check',
    angle: 'Slow controlled rotation that proves shape and proportion',
    demoFocus: ['front profile', 'side profile', 'back profile'],
    part1: P1(
      'Medium shot of the product held upright at chest height against a softly blurred neutral background; the front faces camera exactly as in the reference image.',
      'The hands rotate the product a slow 45 degrees, keeping it fully supported and centred.',
      'The rotation continues to a clean side profile while the light rakes across the surface to show dimension.',
      'The hands settle at the side-profile angle and hold perfectly still for one beat, ready for continuation.'
    ),
    part2: P2(
      'Opening on the exact final frame of Part 1 at the side profile, identical hold, light and background.',
      'The slow rotation resumes to the back, then to the opposite side, each angle held for a beat.',
      'The product returns to the original front-facing angle and the camera eases back slightly, ending on a stable hero composition.'
    )
  },
  {
    id: 'gen-04-size-in-hand',
    scope: 'generic',
    title: 'Size and proportion in hand',
    angle: 'Shows real-world scale using the hands as the only reference',
    demoFocus: ['scale in hand', 'grip position', 'overall proportions'],
    part1: P1(
      'Wide-ish medium shot: the product sits on a neutral surface, hands enter and take it in a natural, correct grip.',
      'The hands lift it to chest height and hold it steady, palms facing camera so the scale reads clearly.',
      'The hands rotate the product slowly a quarter turn while the camera pushes in slightly.',
      'The product is held centred and steady, filling a comfortable portion of the frame, ready for continuation.'
    ),
    part2: P2(
      'Opening on the exact final frame of Part 1: same hold, scale, camera distance and lighting.',
      'One hand moves away from frame while the other keeps the product supported, revealing the side that was hidden before.',
      'Both hands return to the natural grip and the product is placed back on the surface, ending on a clean front-facing hero shot.'
    )
  },
  {
    id: 'gen-05-light-sweep-texture',
    scope: 'generic',
    title: 'Light sweep texture reveal',
    angle: 'Raking light reveals material grain and finish without touching the product',
    demoFocus: ['texture', 'material finish', 'edge highlight'],
    part1: P1(
      'The product stands on a dark neutral surface with a soft light source at the side; the camera frames a medium close-up.',
      'The camera arcs slowly around the product while the key light rakes across the surface, revealing material grain and edge highlights.',
      'A slow push-in moves to the surface area where the finish reads strongest.',
      'The camera settles on a stable three-quarter medium shot, product unchanged and fully in frame.'
    ),
    part2: P2(
      'Opening on the exact final frame of Part 1: same three-quarter angle, same light direction, same background.',
      'The camera arcs in the opposite direction so the light sweeps across a fresh area of the surface.',
      'The camera eases back to a centred hero frame and holds still, closing the sequence on the untouched product.'
    )
  },
  {
    id: 'gen-06-two-beat-reveal',
    scope: 'generic',
    title: 'Two-beat detail reveal',
    angle: 'Product stays static on a surface; all motion is camera only',
    demoFocus: ['top surface', 'second largest detail', 'overall form'],
    part1: P1(
      'The product lies untouched on a clean surface, lit softly from above; the camera opens on a top-down medium shot.',
      'The camera slides laterally in a smooth dolly to reveal the first visible detail in a three-quarter view.',
      'The camera continues the same slide and arcs gently down to show the second detail.',
      'The camera stops in a stable low three-quarter composition with the product centred.'
    ),
    part2: P2(
      'Opening on the exact final frame of Part 1: same camera position, product placement and lighting.',
      'The camera dollies slowly along the opposite edge of the product, revealing the side the first clip never showed.',
      'The camera rises back to the opening top-down angle and holds, closing on a clean static hero frame.'
    )
  }
];

const CATEGORY_TEMPLATES = {
  'footwear-shoes': [
    {
      id: 'shoes-01-side-profile-stitch',
      title: 'Side-profile stitch & sole tour',
      angle: 'Rigid hand-held profile rotation that keeps the shoe’s shape untouched',
      demoFocus: ['side profile and silhouette', 'panel stitching', 'outsole tread'],
      part1: P1(
        'The shoe rests flat on its sole on a neutral tabletop; a medium shot frames the side profile with the toe pointing left.',
        'One open palm slides under the sole and lifts the shoe straight up, keeping it perfectly flat; the other hand steadies the heel.',
        'The camera pushes in slowly along the side panel to show the stitching line and side logo, while the shoe stays rigid.',
        'The shoe is held flat on the palm at a clean side profile, centred, steady, ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same flat palm hold, same side profile, same light.',
        'The hand tilts the shoe slowly so the outsole faces camera directly; the camera holds still and lets the tread pattern read.',
        'The shoe returns flat to the palm and is lowered back to the tabletop on its sole, ending on a static hero profile.'
      )
    },
    {
      id: 'shoes-02-sole-tread-presentation',
      title: 'Outsole tread presentation',
      angle: 'Slow roll of the rigid shoe to present the sole and edge build',
      demoFocus: ['outsole tread pattern', 'sole edge thickness', 'toe box shape'],
      part1: P1(
        'The shoe sits on a clean dark surface with soft rim light; camera opens on a low three-quarter angle.',
        'Two hands lift the shoe upright and slowly roll it so the outsole faces camera, supporting the whole sole from underneath.',
        'The camera pushes in slightly on the tread pattern while the shoe stays rigid and fully visible.',
        'The outsole faces camera in a clean centred composition, steady hold, ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same outsole-facing hold, same lighting and distance.',
        'The hands roll the shoe slowly back to a side profile and then slightly toward the heel so the sole edge thickness reads.',
        'The shoe is set back down upright on the surface and both hands leave frame, closing on a static product hero.'
      )
    },
    {
      id: 'shoes-03-closure-detail',
      title: 'Lace / strap closure detail',
      angle: 'Close detail on the closure system with the shoe kept rigid on a palm',
      demoFocus: ['lace or strap system', 'collar opening', 'tongue stitching'],
      part1: P1(
        'Close-up of the shoe resting flat on an open palm, camera framing the closure area from above at 45 degrees.',
        'One hand gently lifts the tongue or strap edge to reveal the collar opening without flexing the shoe body.',
        'The camera slides along the lacing or strap run, keeping the stitching and eyelets in sharp focus.',
        'The shoe is held steady at a clean three-quarter top view, ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same top-view hold, same palm support, same light.',
        'One fingertip slowly traces beside the lace or strap line to point the eye along the row (no pulling, no tightening).',
        'The hand lowers the shoe back to the surface and leaves frame, ending on a clean static hero shot.'
      )
    }
  ],
  'footwear-sandals': [
    {
      id: 'sandals-01-footbed-strap',
      title: 'Footbed & strap detail',
      angle: 'Flat palm presentation of the footbed surface and strap attachment',
      demoFocus: ['footbed texture', 'strap stitching', 'sole thickness'],
      part1: P1(
        'The sandal rests flat on a neutral surface; the camera opens on a top-down medium shot of the footbed.',
        'One palm slides under the sole and lifts the sandal flat; the second hand gently lifts one strap end to show the attachment.',
        'The camera pushes in on the strap stitching and hardware, sandal still flat and rigid.',
        'The sandal is held flat on the palm at a clean three-quarter angle, steady, ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same flat hold, same strap position, same light.',
        'The palm tilts slowly so the sandal’s side profile and sole thickness read clearly while the straps keep their natural shape.',
        'The sandal is laid back on the surface and released, ending on a clean static hero frame.'
      )
    },
    {
      id: 'sandals-02-outsole-check',
      title: 'Outsole grip pattern check',
      angle: 'Outsole held straight to camera, motion comes from the camera only',
      demoFocus: ['outsole pattern', 'sole edge', 'strap silhouette'],
      part1: P1(
        'The sandal lies on its straps on a dark surface; camera opens low and films the outsole from a steep angle.',
        'Two hands lift the sandal and present the outsole squarely to the lens, flat and motionless.',
        'The camera pushes in over the tread pattern and slowly pulls back, the sandal never flexing.',
        'The outsole faces camera in a centred stable composition, ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: identical outsole hold, lighting and camera distance.',
        'The camera arcs slowly to a three-quarter view so the strap silhouette and sole edge thickness appear together.',
        'The sandal is set down straps-up and both hands leave the frame, closing on a static hero shot.'
      )
    }
  ],
  'bags': [
    {
      id: 'bags-01-compartment-reveal',
      title: 'Compartment reveal',
      angle: 'Slow, gentle opening of the visible compartments to show real structure',
      demoFocus: ['interior lining', 'main zipper track', 'front pocket depth'],
      part1: P1(
        'The bag stands upright on a neutral tabletop, front facing camera exactly as in the reference image.',
        'Two hands hold the bag steady while the camera orbits slowly to the side, keeping the silhouette clear.',
        'One hand opens the main zipper slowly from one end to the other at a natural angle, revealing the lining.',
        'The zipper is fully open and the bag stands steady with the opening facing camera, ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same bag position, open zipper, same light and camera side.',
        'One hand gently parts the front pocket flap to show its depth while the camera pushes in slightly.',
        'The main zipper is closed slowly and both hands leave frame, ending on a clean upright hero shot.'
      )
    },
    {
      id: 'bags-02-hardware-stitch-macro',
      title: 'Hardware & stitching macro',
      angle: 'Macro push on zipper, hardware, strap joint and seam stitching',
      demoFocus: ['zipper pull and track', 'strap adjuster', 'seam stitching', 'material grain'],
      part1: P1(
        'Extreme close-up of the bag’s top edge and zipper area, bag standing on a neutral surface.',
        'The camera glides along the zipper track to the pull and hardware, keeping the grain in sharp focus.',
        'The camera arcs up to the strap joint and adjuster, slowly and steadily.',
        'The camera settles on a medium close-up of the bag’s top half, stable and ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same angle, same bag position and lighting.',
        'The camera glides down the front seam and across the base seam, showing the stitch line and edge finish.',
        'The camera pulls back to a full upright three-quarter shot and holds, closing on a clean hero frame.'
      )
    },
    {
      id: 'bags-03-structure-profile',
      title: 'Structure & strap attachment',
      angle: 'Camera-only orbit proving the bag holds its own structure',
      demoFocus: ['side profile structure', 'strap attachment', 'base seam'],
      part1: P1(
        'The bag stands on its base on a clean surface, camera opens on the front three-quarter view.',
        'The camera orbits slowly around the bag to the side profile while the bag stays untouched, structure clearly holding.',
        'The camera pushes in on the strap attachment point and base seam.',
        'The bag is framed at a clean side profile, centred and steady, ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same side profile, same lighting and distance.',
        'The camera completes the orbit to the back of the bag, keeping the same height and speed.',
        'The camera continues to the front and settles on a clean static hero frame.'
      )
    }
  ],
  'wallets': [
    {
      id: 'wallets-01-card-slot-fan',
      title: 'Card-slot stitch fan',
      angle: 'Closed wallet opened to its natural angle, slots shown one at a time',
      demoFocus: ['card slot stitching', 'natural opening angle', 'interior lining'],
      part1: P1(
        'The wallet lies closed on a clean surface; camera opens top-down at a slight angle.',
        'One hand steadies the wallet spine while the other opens it slowly to the angle it naturally rests at.',
        'The camera pushes in on the card slots, one fingertip gently indicating each slot opening in turn without pulling.',
        'The wallet stays open at its natural angle, centred, ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same open angle, same hands, same light.',
        'The camera glides across the bill compartment and interior lining, then to the opposite row of slots.',
        'The wallet is closed slowly back to flat and the hand leaves frame, ending on a static closed hero shot.'
      )
    },
    {
      id: 'wallets-02-edge-stitch-macro',
      title: 'Edge stitch & fold spine macro',
      angle: 'Macro tour of edge stitching, spine and embossed logo',
      demoFocus: ['edge stitching', 'spine fold', 'embossed logo', 'material grain'],
      part1: P1(
        'Extreme close-up of the closed wallet’s edge stitching under soft raking light.',
        'The camera glides along the stitch line to the corner and continues slowly around the spine.',
        'The camera tilts up to the embossed logo or stamp on the exterior.',
        'The camera pulls back to a clean medium close-up of the closed wallet, stable and ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same wallet placement, angle and light.',
        'One hand opens the wallet slowly to its natural angle while the camera holds, showing the interior lining.',
        'The wallet closes back to flat and the hand leaves frame, closing on a static hero shot.'
      )
    }
  ],
  'clothing': [
    {
      id: 'clothing-01-drape-silhouette',
      title: 'Drape & silhouette hang',
      angle: 'Garment held on a hanger, natural drape and slow camera arc',
      demoFocus: ['natural drape', 'silhouette', 'collar or neckline'],
      part1: P1(
        'The garment hangs from a clean hanger against a soft neutral background, front facing camera exactly as in the reference image.',
        'The camera arcs slowly to a three-quarter angle so the drape and side seam read naturally.',
        'The camera pushes in gently on the collar or neckline construction.',
        'The garment hangs centred and still in a clean front view, ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same hanger, same garment position and lighting.',
        'The garment is turned slowly to the back so the back seam and any back print are visible.',
        'The garment is turned back to the front and the camera holds on a static hero frame.'
      )
    },
    {
      id: 'clothing-02-print-fabric-macro',
      title: 'Print & fabric weave macro',
      angle: 'Macro close-up of print sharpness and fabric weave',
      demoFocus: ['fabric weave', 'print detail', 'hem stitching'],
      part1: P1(
        'Extreme close-up of the print or main fabric area, garment hanging flat and undisturbed.',
        'The camera glides slowly across the print so its edges and colour sharpness read.',
        'The camera moves up to the fabric weave and hem stitching in macro.',
        'The camera pulls back to a medium close-up of the hanging garment, stable and ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same hang, same light, same distance.',
        'The camera continues the macro glide across the cuff or hem, then back to the collar stitching.',
        'The camera pulls back to the full front view and holds, closing on a clean static hero frame.'
      )
    }
  ],
  'electronics': [
    {
      id: 'electronics-01-port-button-tour',
      title: 'Port & button tour',
      angle: 'Camera-only orbit over the visible ports, buttons and grille',
      demoFocus: ['visible ports', 'buttons', 'grille or mesh', 'housing seams'],
      part1: P1(
        'The device sits on a clean matte surface at the exact angle shown in the reference image; medium close-up opening.',
        'The camera glides slowly along the edge that carries the visible ports, holding each one in focus without plugging anything in.',
        'The camera arcs to the face with the buttons and indicators, keeping the device untouched.',
        'The camera settles on a clean three-quarter view of the device, stable and ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same device position, angle and lighting.',
        'The camera arcs around the remaining side of the device to show the seam lines and printed markings.',
        'The camera returns to the opening angle and holds, closing on a clean static product frame.'
      )
    },
    {
      id: 'electronics-02-in-hand-scale',
      title: 'In-hand scale & form factor',
      angle: 'Device held at the edges, rotated slowly to prove size and build',
      demoFocus: ['form factor in hand', 'housing seams', 'printed labels'],
      part1: P1(
        'Medium shot of the device resting on a neutral surface; two hands enter and grip it only at the edges.',
        'The hands lift the device to chest height and rotate it slowly a quarter turn, keeping ports visible.',
        'The camera pushes in slightly on the housing seam and any printed label.',
        'The device is held steady at a clean three-quarter angle, ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same hold, same lighting and distance.',
        'The hands continue the slow rotation to show the opposite edge, keeping the device switched off and unchanged.',
        'The device is placed back on the surface and the hands leave frame, ending on a static hero shot.'
      )
    }
  ],
  'beauty': [
    {
      id: 'beauty-01-label-seal-check',
      title: 'Label & seal check',
      angle: 'Upright container presented without squeezing or spraying',
      demoFocus: ['label printing', 'cap and seal', 'container material'],
      part1: P1(
        'The container stands upright on a clean surface, label facing camera exactly as in the reference image.',
        'The camera orbits slowly to a three-quarter angle while the container stays upright and untouched.',
        'The camera pushes in on the printed label and typography, keeping it sharp.',
        'The container is centred upright in a clean medium shot, stable and ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same container position, angle and light.',
        'The camera arcs to the side that was hidden, showing the cap and seal construction in a slow push-in.',
        'The camera eases back to the front label angle and holds, closing on a clean static hero shot.'
      )
    },
    {
      id: 'beauty-02-cap-gesture',
      title: 'Cap gesture & packaging detail',
      angle: 'One slow cap gesture plus packaging and seal close-ups',
      demoFocus: ['cap and lid construction', 'box packaging', 'bottle finish'],
      part1: P1(
        'Close-up of the container standing upright on a neutral surface next to its box if one is shown in the reference image.',
        'Two fingertips unscrew or lift the cap slowly and hold it just above the opening — no squeezing, no product shown.',
        'The camera pushes in on the cap thread and rim of the opening.',
        'The container stays open and upright, centred, ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same open container, same hand position and light.',
        'The cap is replaced slowly and closed, then the camera glides to the box packaging detail.',
        'The camera pulls back to the upright front label shot and holds, ending on a static hero frame.'
      )
    }
  ],
  'kitchen': [
    {
      id: 'kitchen-01-rim-handle-check',
      title: 'Rim & handle check',
      angle: 'Profile and rim presentation with the item kept empty',
      demoFocus: ['rim finish', 'handle joint', 'wall thickness'],
      part1: P1(
        'The item sits empty on a clean surface, angled exactly as in the reference image; medium shot opening.',
        'Two hands lift it and rotate it slowly to a clean side profile, keeping it empty and supported from the base.',
        'The camera pushes in on the rim and handle joint, showing the finish and attachment.',
        'The item is held in a clean side profile, centred, ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same hold, same light, same distance.',
        'The camera arcs over the rim to a top view so the wall thickness and interior finish read.',
        'The item is lowered back to the surface and released, ending on a clean static hero shot.'
      )
    },
    {
      id: 'kitchen-02-lid-compartment',
      title: 'Lid & compartment gesture',
      angle: 'One clean lid or drawer opening that shows gasket and closure',
      demoFocus: ['lid or gasket', 'printed markings', 'surface finish'],
      part1: P1(
        'Close-up of the item on a neutral surface, lid or compartment closed and facing camera.',
        'Two hands open the lid or compartment slowly at a natural angle, showing the gasket or seal line.',
        'The camera pushes in on the closure edge and any printed markings.',
        'The item stays open and steady, centred, ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same open state, same hands and lighting.',
        'The camera arcs around the open item to show the interior surface and wall thickness.',
        'The lid is closed slowly and the hands leave frame, closing on a clean static hero frame.'
      )
    }
  ],
  'accessories': [
    {
      id: 'accessories-01-clasp-finish',
      title: 'Clasp & finish macro',
      angle: 'Macro on clasp, hinge and finish with no forced action',
      demoFocus: ['clasp or hinge', 'surface finish', 'engraving'],
      part1: P1(
        'Extreme close-up of the accessory resting on a clean surface, soft light raking across the finish.',
        'The camera glides slowly along the surface to the clasp or hinge, showing its construction without forcing it.',
        'One fingertip tilts the accessory slightly to catch the finish in the light.',
        'The accessory is centred in a clean medium close-up, stable and ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same tilt, same light direction, same distance.',
        'The camera arcs to the opposite side to reveal the engraving or logo and the band, chain or strap construction.',
        'The accessory is set flat back on the surface and the hand leaves frame, ending on a static hero shot.'
      )
    },
    {
      id: 'accessories-02-flatlay-rotate',
      title: 'Flat-lay palm rotation',
      angle: 'Accessory rotated flat on an open palm to show both faces',
      demoFocus: ['front face', 'back face', 'band or strap'],
      part1: P1(
        'The accessory rests on an open palm, camera top-down at a slight angle, soft even light.',
        'The palm rotates slowly, keeping the accessory flat, bringing the front face square to camera.',
        'The camera pushes in on the front detail and the finish highlight.',
        'The accessory stays centred on the palm, stable and ready for continuation.'
      ),
      part2: P2(
        'Opening on the exact final frame of Part 1: same palm position, same light and distance.',
        'The palm continues the slow rotation to present the back face and the band, chain or strap construction.',
        'The palm lowers the accessory to the surface and leaves frame, closing on a clean static hero shot.'
      )
    }
  ]
};

const ALL_TEMPLATES = [
  ...GENERIC_TEMPLATES,
  ...Object.values(CATEGORY_TEMPLATES).flat()
];

export function templatesForCategory(categoryKey) {
  return [
    ...GENERIC_TEMPLATES,
    ...(CATEGORY_TEMPLATES[categoryKey] || [])
  ];
}

function hashString(value) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) % 1000003;
  }
  return hash;
}

/**
 * Select up to `count` unique concepts for a product, avoiding recently used templates.
 * @param {{categoryKey:string, productName?:string, recentTemplateIds?:string[], count?:number, seed?:string}} input
 */
export function selectConcepts(input) {
  const { categoryKey, productName = '', recentTemplateIds = [], count = 3, seed = '' } = input;
  const pool = templatesForCategory(categoryKey);
  const recent = new Set(recentTemplateIds);
  const fresh = pool.filter((t) => !recent.has(t.id));
  const recycled = pool.filter((t) => recent.has(t.id));

  const ordered = [...fresh, ...recycled];
  if (ordered.length === 0) return { concepts: [], usedFallback: false, avoided: [] };

  // Deterministic-but-varied start offset inside the FRESH pool only, so a run
  // never repeats a recent template while unused templates remain.
  const offset = fresh.length ? Math.abs(hashString(`${productName}|${seed}|${categoryKey}`)) % fresh.length : 0;
  const rotated = [
    ...fresh.slice(offset),
    ...fresh.slice(0, offset),
    ...recycled
  ];

  const picked = rotated.slice(0, Math.min(count, rotated.length));
  const usedFallback = picked.length > fresh.length;

  return {
    avoided: picked.slice(0, fresh.length).map((t) => t.id).filter((id) => recent.has(id)),
    usedFallback,
    concepts: picked.map((template) => ({
      templateId: template.id,
      scope: template.scope || categoryKey,
      title: template.title,
      angle: template.angle,
      demoFocus: template.demoFocus,
      beats: { part1: template.part1, part2: template.part2 }
    }))
  };
}

export function allTemplateIds() {
  return ALL_TEMPLATES.map((t) => t.id);
}
