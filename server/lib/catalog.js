/**
 * Category catalog: detection keywords, movement policy, audience/motivation
 * defaults, Taglish voiceover lines and SEO phrase seeds.
 *
 * IMPORTANT DESIGN RULE: nothing in here is presented as an observed fact about
 * a specific product. Catalog entries are *policies and prompts* ("what to show",
 * "what to never do", "phrases to consider"). Observed product facts come only
 * from the uploaded reference images, the pixel sampler, or user-entered text.
 */

const GENERIC_MOVEMENT = {
  allowed: [
    'Hold the product still in a natural two-handed or single-handed grip while the camera moves',
    'Slow controlled 15–30° rotations around the vertical axis',
    'Gentle tilt toward the light to reveal surface texture',
    'Short, slow push-ins toward a single visible detail',
    'One clean, reversible action the product is built to perform (open, unzip, press, pour)'
  ],
  forbidden: [
    'Bending, folding, crushing, twisting or compressing the product body',
    'Stretching, tearing or re-shaping any component',
    'Forcing a mechanism past the range shown in the reference image',
    'Demonstrating a function that is not visibly present on the product',
    'Throwing, dropping, spinning fast or any motion that risks deformation'
  ],
  handling: [
    'Keep exactly two hands in frame, natural skin tone, short clean nails, no watches or rings that would change between clips',
    'Never let fingers pass through the product body',
    'Keep the product clean, dry and free of dust or labels that are not in the reference image'
  ]
};

export const CATEGORIES = [
  {
    key: 'footwear-shoes',
    label: 'Shoes',
    keywords: [
      'shoe', 'shoes', 'sneaker', 'sneakers', 'boot', 'boots', 'heels', 'oxford', 'loafer',
      'footwear', 'rubber shoes', 'running shoes', 'kicks', 'sapatos', 'high cut'
    ],
    subcategories: [
      { name: 'Sneakers', keywords: ['sneaker', 'rubber shoes', 'running', 'training', 'walking', 'kicks', 'high cut'] },
      { name: 'Boots', keywords: ['boot', 'boots', 'combat'] },
      { name: 'Heels', keywords: ['heel', 'heels', 'pumps', 'stiletto'] },
      { name: 'Loafers / dress shoes', keywords: ['loafer', 'oxford', 'dress', 'formal', 'derby'] }
    ],
    movement: {
      allowed: [
        'Hold the shoe flat on an open palm (sole down) and let the camera move around it',
        'Slow side-profile rotation showing the outer side, then the inner side',
        'Tilt the shoe to present the outsole and tread straight to camera',
        'Hold the shoe upright and gently part the tongue or strap to show the collar opening',
        'Slow push-in on stitching, logo, laces or the sole edge'
      ],
      forbidden: [
        'NEVER bend, fold, crush, twist, or flex the shoe body in any direction',
        'NEVER press the shoe’s heel or toe cap against a surface',
        'NEVER squeeze the shoe between fingers to demonstrate softness',
        'NEVER bend the sole or pull the toe box',
        'NEVER put a foot inside the shoe (faceless hands-only video)',
        'NEVER stack weight on the shoe or let it collapse'
      ],
      handling: [
        'Always support the whole sole from underneath with an open palm; the shoe keeps its rigid shape',
        'Keep the toe pointing away from camera during wide shots so the profile stays readable',
        'Two hands only: one flat palm under the sole, one steadying the heel'
      ]
    },
    demoFocus: [
      'side profile silhouette and stiffness',
      'outsole tread pattern',
      'stitching and panel seams',
      'lace, strap or tongue detail',
      'material texture and finish',
      'logo / brand mark placement'
    ],
    features: ['outsole tread', 'panel stitching', 'collar padding', 'lace or strap system', 'toe box shape', 'side logo'],
    audience: [
      'Students and young professionals in Metro Manila looking for everyday shoes',
      'Commuters who walk long distances daily',
      'Sneaker buyers comparing budget alternatives for office or gala outfits'
    ],
    motivations: [
      'Looks presentable for work and gala without a big spend',
      'Comfortable on long walks and commutes',
      'Matibay (durable) construction that survives rainy Philippine streets',
      'Fits the current outfit trend'
    ],
    voice: {
      hook: [
        'Sapatos na mukhang mamahalin pero hindi masakit sa bulsa',
        'Ilang beses mo na bang pinag-isipang bilhin ’tong sapatos na ’to?'
      ],
      pitch: [
        'Tignan mo ’yung tahi, swabe at pantay, hindi natatanggal kahit araw-arawin',
        'Simple lang ang design pero mukhang malinis sa kahit anong porma'
      ],
      proof: [
        'Nakikita mo ’yung kapal ng swelas at tibay ng tahi, hindi ’yung tipikal na murang sapatos',
        'Kahit buhatin lang, makikita mong buo at matigas ang porma, hindi tabingi'
      ],
      cta: [
        'Nasa yellow basket ang link, i-check out na bago maubos',
        'Nasa Shopee at TikTok Shop link ang code, sukat agad bago mawala'
      ]
    },
    seo: {
      filipino: ['sapatos na matibay', 'murang rubber shoes', 'sapatos pang porma', 'shoes para sa trabaho', 'sanay sa lakad na sapatos'],
      tiktok: ['sapatos', 'rubber shoes', 'affordable shoes philippines', 'sneakers budget', 'shoes unboxing'],
      shopee: ['rubber shoes', 'sneakers', 'shoes pang lalaki', 'shoes pang babae', 'sapatos casual'],
      hashtagSeeds: ['#SapatosPH', '#SneakersPH', '#PormaPH']
    }
  },
  {
    key: 'footwear-sandals',
    label: 'Sandals & Slippers',
    keywords: [
      'sandal', 'sandals', 'slipper', 'slippers', 'slide', 'slides', 'flip flop', 'flipflop',
      'tsinelas', 'tsinelas', 'pambahay', 'beach walk', 'strappy'
    ],
    subcategories: [
      { name: 'Slides / slippers', keywords: ['slide', 'slipper', 'flip flop', 'tsinelas', 'pambahay'] },
      { name: 'Strappy sandals', keywords: ['sandal', 'sandals', 'strappy', 'straps'] }
    ],
    movement: {
      allowed: [
        'Hold the sandal flat on an open palm, sole down, and rotate slowly to show both profiles',
        'Present the outsole straight to camera for a still, readable tread shot',
        'Gently lift one strap end to show the strap attachment point',
        'Slow push-in along the footbed, strap stitching and buckle'
      ],
      forbidden: [
        'NEVER bend, fold, twist or crush the sandal or its sole',
        'NEVER squeeze the sole between fingers',
        'NEVER stretch the straps past their natural shape',
        'NEVER pull the straps hard or twist the buckle',
        'NEVER put a foot inside the sandal'
      ],
      handling: [
        'Support the sandal flat from underneath so the footbed keeps its shape',
        'Keep straps lying in the position they naturally rest, no twisting',
        'Two hands only: one palm supports the sole, one lifts the strap'
      ]
    },
    demoFocus: [
      'footbed surface and texture',
      'strap attachment and stitching',
      'outsole tread pattern',
      'buckle or strap hardware',
      'side profile thickness'
    ],
    features: ['molded footbed', 'strap stitching', 'outsole pattern', 'buckle hardware'],
    audience: [
      'Buyers looking for everyday pambahay and panggala slippers',
      'Work-from-home and errand shoppers who want light, easy footwear',
      'Beach and outing shoppers on a budget'
    ],
    motivations: [
      'Komportable sa paa at hindi madulas',
      'Lightweight and easy to slip on for daily errands',
      'Hygienic and easy to wash',
      'Matibay ang strap at solb'
    ],
    voice: {
      hook: [
        'Hindi mo ’to aakalaing tsinelas lang — tignan mo ’yung detalle',
        'Slippers na pwede panglabas, hindi ’yung mukhang pambahay lang'
      ],
      pitch: [
        'Tignan mo ’yung strap, makapal at pantay ang dikit, hindi maluwag',
        'Malinis ang footbed at swabe ang gilid, mukhang mamahalin'
      ],
      proof: [
        'Kahit tignan mo sa gilid, buo at pantay ang swelas, walang nguso',
        'Makikita mo ’yung tahi sa strap, doon pa lang alam mong hindi mabilis malagot'
      ],
      cta: [
        'Nasa yellow basket na ang link, makuha agad bago matapos ang stock',
        'I-click lang ang link sa Shopee at TikTok Shop, sulit ang presyo'
      ]
    },
    seo: {
      filipino: ['slippers na matibay', 'tsinelas panglabas', 'sandals na komportable', 'murang sandals', 'slippers na hindi madulas'],
      tiktok: ['tsinelas', 'slippers philippines', 'sandals affordable', 'pambahay slippers'],
      shopee: ['slippers', 'slides', 'sandals', 'tsinelas pantulog'],
      hashtagSeeds: ['#TsinelasPH', '#SlippersPH', '#SandalsPH']
    }
  },
  {
    key: 'bags',
    label: 'Bags',
    keywords: [
      'bag', 'bags', 'backpack', 'handbag', 'tote', 'sling', 'pouch', 'crossbody', 'shoulder bag',
      'laptop bag', 'travel bag', 'laptop', 'bagman', 'bagwoman', 'duffel', 'clutch'
    ],
    subcategories: [
      { name: 'Backpacks', keywords: ['backpack', 'laptop bag', 'school bag', 'travel bag'] },
      { name: 'Tote / shoulder bags', keywords: ['tote', 'shoulder', 'handbag', 'duffel'] },
      { name: 'Sling / crossbody', keywords: ['sling', 'crossbody', 'pouch', 'clutch'] }
    ],
    movement: {
      allowed: [
        'Hold the bag upright by the top handle or set it standing on its base, then move the camera slowly around it',
        'Open the main zipper slowly and at a normal angle to show the interior lining',
        'Part the front pocket flap gently to show its depth',
        'Slow push-in along the stitching, zipper track and material grain',
        'Rotate the bag a quarter turn to show the side profile and base seam'
      ],
      forbidden: [
        'NEVER stuff, overfill or crush the bag to show volume',
        'NEVER bend the bag body hard or twist the handles',
        'NEVER force a zipper past its stopper or yank it open fast',
        'NEVER stretch the straps or hang the bag from a finger by one strap',
        'NEVER claim waterproof, laptop-safe size or weight unless it is written on the product'
      ],
      handling: [
        'Keep the bag standing or supported so its structure stays visible',
        'Open zippers with two slow fingers, one pull at a time',
        'Keep interior items out unless they already appear in the reference image'
      ]
    },
    demoFocus: [
      'compartments and interior lining',
      'material grain and finish',
      'stitching along seams and edges',
      'zipper track, pulls and hardware',
      'structure and overall silhouette',
      'strap attachment and adjusters'
    ],
    features: ['main zipper', 'front pocket', 'interior lining', 'strap adjuster', 'base seam', 'hardware'],
    audience: [
      'Students and office workers carrying laptop, charger and daily essentials',
      'Commuters and travelers who need hands-free carry',
      'Shoppers who want an affordable grab bag for outings'
    ],
    motivations: [
      'Fit ang laptop at tubig sa nakikitang compartments',
      'Water-resistant na tela para sa maulan na panahon sa Pilipinas',
      'Matibay ang zipper at tahi para sa araw-araw na gamit',
      'Clean design na bagay sa office at porma'
    ],
    voice: {
      hook: [
        'Isang bag pero ang daming compartments, tignan mo ’to',
        'Kung araw-araw kang may bitbit, kailangan mo ’yung ganito'
      ],
      pitch: [
        'Tignan mo ’yung loob, may lining at pocket na hiwalay sa laptop at charger',
        'Makapal ang tela pero hindi mabigat, at swabe ang zipper'
      ],
      proof: [
        'Buksan natin dahan-dahan para makita mo ’yung tahi at zipper track',
        'Makikita mo sa gilid, hindi maluwag ang tahi, tatag ang istruktura'
      ],
      cta: [
        'Nasa yellow basket ang link, i-check out na habang may stock',
        'Nasa Shopee at TikTok Shop ang link, tingnan agad ang available na kulay'
      ]
    },
    seo: {
      filipino: ['bag na matibay', 'laptop bag na mura', 'backpack pang office', 'bag na water resistant', 'sling bag na malaki loob'],
      tiktok: ['bag', 'backpack philippines', 'laptop bag', 'sling bag', 'bag unboxing'],
      shopee: ['backpack', 'tote bag', 'sling bag', 'shoulder bag', 'laptop bag'],
      hashtagSeeds: ['#BagPH', '#BackpackPH', '#LaptopBag']
    }
  },
  {
    key: 'wallets',
    label: 'Wallets & Card Holders',
    keywords: [
      'wallet', 'wallets', 'purse', 'card holder', 'cardholder', 'coin purse', 'panghawak',
      'leather wallet', 'men wallet', 'women wallet', 'long wallet', 'bifold'
    ],
    subcategories: [
      { name: 'Long wallets', keywords: ['long wallet', 'clutch wallet'] },
      { name: 'Bifold wallets', keywords: ['bifold', 'wallet', 'men wallet'] },
      { name: 'Card holders', keywords: ['card holder', 'cardholder', 'coin purse'] }
    ],
    movement: {
      allowed: [
        'Hold the wallet flat on an open palm and open it slowly at its natural hinge angle',
        'Lay the wallet closed on a clean surface and move the camera across it to show stitching',
        'Fan the card slots gently one slot at a time without pulling them open past their stitched width',
        'Turn the wallet to show interior, exterior and the fold line'
      ],
      forbidden: [
        'NEVER fold, bend or crease the wallet past its natural open angle',
        'NEVER overflex the spine or flip the wallet open fast',
        'NEVER stuff cash, cards or coins in to show capacity',
        'NEVER stretch the card slots or pull them wide',
        'NEVER twist or scrub the material to show durability'
      ],
      handling: [
        'Open to a maximum of the angle the wallet naturally rests at; never force it flat',
        'Support the spine with a thumb so the material is not stressed',
        'Keep the wallet empty — no cash, cards or coins unless they appear in the reference image'
      ]
    },
    demoFocus: [
      'card slots and stitched slot openings',
      'interior lining and bill compartment',
      'stitching along edges and spine',
      'natural opening angle',
      'material grain, edge paint or finish',
      'logo embossing placement'
    ],
    features: ['card slots', 'bill compartment', 'interior lining', 'edge stitching', 'embossed logo', 'coin pocket'],
    audience: [
      'Working professionals who want a slim everyday wallet',
      'Gift buyers looking for an affordable presentable wallet',
      'Students upgrading from a worn-out wallet'
    ],
    motivations: [
      'Kasya lahat ng cards at bills sa manipis na design',
      'Matibay ang tahi at buo ang gilid, hindi mabilis mabakbak',
      'Mukhang regalo, affordable ang presyo',
      'Pwede pang-office at pang-porma'
    ],
    voice: {
      hook: [
        'Manipis na wallet pero kasya lahat ng cards, tignan mo',
        'Regalo? Ito na ’yung pinaka-safe na bilhin'
      ],
      pitch: [
        'Tignan mo ’yung card slots, pantay ang tahi at sakto lang ang lapad',
        'Buksan natin dahan-dahan para makita mo ’yung loob at lining'
      ],
      proof: [
        'Makikita mo sa gilid, buo at pantay ang tahi, walang bakbak',
        'Hindi bumabaluktot ang spine, tatag ang porma kahit paulit-ulit buksan'
      ],
      cta: [
        'Nasa yellow basket ang link, i-check out na bago maubos',
        'Nasa Shopee at TikTok Shop ang link, piliin lang ang kulay'
      ]
    },
    seo: {
      filipino: ['wallet na matibay', 'manipis na wallet', 'wallet na pang-regalo', 'murang leather wallet', 'card holder na kasya lahat'],
      tiktok: ['wallet', 'card holder', 'wallets for men', 'wallets for women', 'wallet unboxing'],
      shopee: ['wallet', 'long wallet', 'card holder', 'coin purse', 'leather wallet'],
      hashtagSeeds: ['#WalletPH', '#CardHolder', '#GiftIdeasPH']
    }
  },
  {
    key: 'clothing',
    label: 'Clothing',
    keywords: [
      'shirt', 'shirts', 't-shirt', 'tshirt', 'polo', 'dress', 'pants', 'jeans', 'hoodie',
      'jacket', 'shorts', 'blouse', 'skirt', 'apparel', 'clothes', 'clothing', 'top', 'blazer',
      'damit', 'unisex', 'ootd'
    ],
    subcategories: [
      { name: 'Tops / t-shirts', keywords: ['shirt', 'tshirt', 't-shirt', 'polo', 'blouse', 'top'] },
      { name: 'Bottoms', keywords: ['pants', 'jeans', 'shorts', 'skirt'] },
      { name: 'Outerwear', keywords: ['hoodie', 'jacket', 'blazer', 'sweater'] },
      { name: 'Dresses', keywords: ['dress', 'damit'] }
    ],
    movement: {
      allowed: [
        'Hold the garment by the shoulders and let it hang naturally to show the drape and silhouette',
        'Slow push-in on the fabric weave, print and seam stitching',
        'Gently lift one sleeve or the hem to show the seam and print placement',
        'Turn the garment a quarter turn to show the back print or back seam',
        'One slow pinch-and-release of the fabric edge to show it returns to shape'
      ],
      forbidden: [
        'NEVER stretch the fabric hard, pull it wide, or test it like a stress test',
        'NEVER twist, wring or knot the garment',
        'NEVER shrink or compress it into a ball',
        'NEVER demonstrate stretch percentage, thickness or GSM claims that are not on the label',
        'NEVER change the print, color or graphic size between shots'
      ],
      handling: [
        'Hold by shoulders or use a hanger; keep the garment hanging naturally',
        'If a pinch test is used, pinch only the edge for under one second and release',
        'Keep the print facing camera without folding over the artwork'
      ]
    },
    demoFocus: [
      'fabric weave and texture macro',
      'seams, hem and stitching',
      'print or embroidery detail',
      'natural drape and silhouette',
      'collar, cuff or neckline construction'
    ],
    features: ['fabric weave', 'printed graphic', 'hem stitching', 'collar or neckline', 'cuff finish'],
    audience: [
      'Students and young professionals building a porma wardrobe on a budget',
      'Shoppers looking for everyday office-casual outfits',
      'Buyers who want trendy prints for outings and OOTD content'
    ],
    motivations: [
      'Komportable ang tela sa mainit na panahon',
      'Bagay sa office at porma, hindi mukhang cheap',
      'Matibay ang tahi at hindi mabilis mabitas',
      'Trending ang print at kulay'
    ],
    voice: {
      hook: [
        'Tela pa lang, alam mo nang hindi cheap — tignan mo',
        'Pang-office at pang-porma? Ito na ’yun'
      ],
      pitch: [
        'Tignan mo ’yung tahi sa hem at collar, pantay at makapal ang tela',
        'Swabe ang lapat sa katawan pero hindi masyadong manipis'
      ],
      proof: [
        'Makikita mo sa print, malinaw at hindi basag ang kulay',
        'Bitbit lang, natural ang bagsak, hindi matigas ang tela'
      ],
      cta: [
        'Nasa yellow basket ang link, piliin lang ang size bago maubos',
        'Nasa Shopee at TikTok Shop ang link, check out na agad'
      ]
    },
    seo: {
      filipino: ['t-shirt na maganda tela', 'pang-office na damit', 'murang porma outfit', 'damit na hindi manipis', 'ootd pang outing'],
      tiktok: ['ootd', 't-shirt philippines', 'office outfit', 'porma outfit', 'fashion haul'],
      shopee: ['t-shirt', 'polo shirt', 'blouse', 'pants', 'hoodie', 'dress'],
      hashtagSeeds: ['#OOTDPH', '#PormaPH', '#TelaCheck']
    }
  },
  {
    key: 'electronics',
    label: 'Electronics & Gadgets',
    keywords: [
      'earbuds', 'earphone', 'headphone', 'headset', 'powerbank', 'power bank', 'charger', 'cable',
      'smartwatch', 'speaker', 'keyboard', 'mouse', 'camera', 'tablet', 'phone', 'gadget', 'usb',
      'type-c', 'bluetooth', 'light', 'ring light', 'trimmer', 'dryer', 'fan'
    ],
    subcategories: [
      { name: 'Audio', keywords: ['earbuds', 'earphone', 'headphone', 'headset', 'speaker'] },
      { name: 'Power & charging', keywords: ['powerbank', 'power bank', 'charger', 'cable', 'usb', 'type-c'] },
      { name: 'Wearables & accessories', keywords: ['smartwatch', 'watch', 'band'] },
      { name: 'Computer peripherals', keywords: ['keyboard', 'mouse', 'webcam'] }
    ],
    movement: {
      allowed: [
        'Hold the device still and let the camera move around it; rotate slowly to show ports and edges',
        'Slow push-in on the visible ports, buttons, grille and markings',
        'A single clean plug-in and unplug action only where a port is clearly visible',
        'Slow quarter turn to show the back, logo and any indicator light'
      ],
      forbidden: [
        'NEVER invent, duplicate or add ports, buttons, slots, screens, LEDs or antennas that are not in the reference image',
        'NEVER open, disassemble or pry the housing',
        'NEVER demo a function, app screen, charge level or runtime that is not visibly supported by the reference image',
        'NEVER show liquid, drop or bend tests',
        'NEVER plug the device into something that implies a spec claim (e.g. fast charge wattage) unless it is printed on the product'
      ],
      handling: [
        'Hold with fingertips at the edges so ports and labels stay visible',
        'Keep the device switched off / screen as shown in the reference image unless the reference shows it on',
        'No cables or accessories that are not shown in the reference image'
      ]
    },
    demoFocus: [
      'visible ports and connectors',
      'buttons, switches and indicators',
      'grille, mesh and acoustic openings',
      'housing material and seam lines',
      'markings and printed labels',
      'form factor and size in hand'
    ],
    features: ['ports', 'buttons', 'indicator markings', 'housing seams', 'grille or mesh', 'printed specs'],
    audience: [
      'Students and freelancers who need reliable budget tech',
      'Commuting workers needing power and audio on the go',
      'Online sellers and content creators building a small setup'
    ],
    motivations: [
      'Sulit (worth it) ang presyo para sa araw-araw na gamit',
      'Malinis ang build at tingin, hindi mukhang murang gadget',
      'Madaling gamitin at dalhin',
      'Matibay ang housing at koneksyon'
    ],
    voice: {
      hook: [
        'Ang gadget na ’to, hindi mo aakalaing presyo lang ng load',
        'Kung laging low batt at walang sound, tignan mo ’to'
      ],
      pitch: [
        'Tignan mo ’yung build, malinis ang gilid at sakto ang lakas sa kamay',
        'Kita mo ’yung ports at button, simple lang pero kumpleto'
      ],
      proof: [
        'Makikita mo ’yung tahi ng housing, pantay at buo ang plastik',
        'Magaan lang sa kamay, madaling ipasok sa bulsa o bag'
      ],
      cta: [
        'Nasa yellow basket ang link, i-check out na bago maubos',
        'Nasa Shopee at TikTok Shop ang link, tingnan ang variant'
      ]
    },
    seo: {
      filipino: ['murang gadget', 'powerbank na matibay', 'earbuds na sulit', 'charger na matibay', 'gadget pang-online class'],
      tiktok: ['gadget', 'earbuds', 'powerbank', 'tech deals', 'budget gadget ph'],
      shopee: ['powerbank', 'earbuds', 'type-c cable', 'charger', 'smartwatch'],
      hashtagSeeds: ['#GadgetPH', '#TechDealsPH', '#SulitGadget']
    }
  },
  {
    key: 'beauty',
    label: 'Beauty & Personal Care',
    keywords: [
      'serum', 'sunscreen', 'lotion', 'lipstick', 'lip', 'cream', 'soap', 'perfume', 'makeup',
      'cosmetic', 'cosmetics', 'skincare', 'skin', 'toner', 'shampoo', 'conditioner', 'oil', 'balm',
      'foundation', 'cushion', 'powder', 'body', 'hair'
    ],
    subcategories: [
      { name: 'Skincare', keywords: ['serum', 'toner', 'sunscreen', 'cream', 'moisturizer', 'balm', 'soap'] },
      { name: 'Makeup', keywords: ['lipstick', 'lip', 'foundation', 'cushion', 'powder', 'makeup', 'blush'] },
      { name: 'Hair & body', keywords: ['shampoo', 'conditioner', 'lotion', 'body', 'perfume', 'oil'] }
    ],
    movement: {
      allowed: [
        'Hold the container upright and let the camera orbit slowly to show the label and cap',
        'Slow push-in on the printed label, cap seal and texture of the packaging',
        'One clean cap or lid gesture: unscrew slowly, show the opening, close it again',
        'Slow tilt of the container to show the liquid or gel surface if the container is transparent'
      ],
      forbidden: [
        'NEVER squeeze the tube hard or spray the product',
        'NEVER open a sealed product past its cap or show internal contents that are not visible in the reference',
        'NEVER show the product applied on skin, in the mouth or on the face',
        'NEVER invent clinical claims, SPF numbers, percentages, dermatologist-tested claims or certificates',
        'NEVER change the label, text, volume (ml/g) or cap color between clips'
      ],
      handling: [
        'Keep the container upright unless the reference image shows it lying down',
        'Handle the cap with two fingertips; keep the label facing camera',
        'Keep hands clean and dry — no product residue on fingers'
      ]
    },
    demoFocus: [
      'label printing and typography',
      'cap, lid and seal construction',
      'bottle or tube material and finish',
      'transparent liquid or gel surface (only if visible)',
      'box / boxed packaging detail'
    ],
    features: ['label printing', 'cap or lid', 'bottle or tube material', 'box packaging', 'printed volume or spec'],
    audience: [
      'Shoppers building an affordable skincare or makeup routine',
      'Gift and self-care buyers looking for small cleanliness essentials',
      'Resellers who need clean product shots for listings'
    ],
    motivations: [
      'Mukhang legit at malinis ang packaging',
      'Sulit ang presyo para sa araw-araw na routine',
      'Maluwag ang label at hindi mukhang mumurahin',
      'Pwede pang-regalo o pang-resell'
    ],
    voice: {
      hook: [
        'Tignan mo ’yung packaging, hindi mukhang mumurahin',
        'Routine essential na ’to, bago mo pa isipin ang presyo'
      ],
      pitch: [
        'Malinis ang label at buo ang seal, ganyan ang tandaan mo pagdating sa skincare',
        'Tignan mo ’yung bottle, makapal at hindi basta-basta malulusot sa bag'
      ],
      proof: [
        'Makikita mo ’yung print ng label, malinaw at hindi basag',
        'Kita mo ’yung takip at seal, maayos at buo bago pa buksan'
      ],
      cta: [
        'Nasa yellow basket ang link, i-check out na bago maubos',
        'Nasa Shopee at TikTok Shop ang link, piliin lang ang variant'
      ]
    },
    seo: {
      filipino: ['skincare na mura', 'sunscreen na hindi malagkit', 'serum na sulit', 'lipstick na matte', 'lotion na mabango'],
      tiktok: ['skincare routine', 'affordable skincare', 'lipstick swatch', 'sunscreen', 'skincare haul ph'],
      shopee: ['serum', 'sunscreen', 'lipstick', 'lotion', 'toner', 'soap'],
      hashtagSeeds: ['#SkincarePH', '#BeautyPH', '#SkincareRoutine']
    }
  },
  {
    key: 'kitchen',
    label: 'Kitchen, Home & Utility',
    keywords: [
      'pan', 'pot', 'cookware', 'tumbler', 'bottle', 'container', 'jar', 'knife', 'blender',
      'kettle', 'lunch bag', 'utensil', 'rack', 'organizer', 'kitchen', 'home', 'mop', 'broom',
      'storage', 'basket', 'hamper'
    ],
    subcategories: [
      { name: 'Cookware', keywords: ['pan', 'pot', 'cookware', 'kettle'] },
      { name: 'Food & drink storage', keywords: ['tumbler', 'bottle', 'container', 'jar', 'lunch'] },
      { name: 'Home organizers', keywords: ['rack', 'organizer', 'storage', 'basket', 'hamper', 'mop'] }
    ],
    movement: {
      allowed: [
        'Hold the item steady and orbit the camera slowly to show the profile and rim',
        'Slow push-in on the rim, seam, handle joint and printed markings',
        'One clean, gentle opening or closing of the lid, drawer or compartment',
        'Slow tilt of a transparent container to show the wall thickness'
      ],
      forbidden: [
        'NEVER fill with liquids or food, boil, heat or cook unless the reference image itself shows it in use',
        'NEVER bang, drop, scrape or stress-test the item',
        'NEVER bend its rim, handle or walls',
        'NEVER claim capacity in liters, non-stick life, or safety certifications that are not printed on the product',
        'NEVER demonstrate stacking/load bearing that would deform the item'
      ],
      handling: [
        'Keep the item empty and clean',
        'Support wide items from the base with both hands',
        'Open lids and compartments at a slow, natural angle'
      ]
    },
    demoFocus: [
      'rim, wall thickness and edge finish',
      'handle joint and attachment',
      'lid, gasket or seal construction',
      'printed markings and size',
      'surface finish and texture'
    ],
    features: ['rim finish', 'handle joint', 'lid or gasket', 'printed markings', 'wall thickness'],
    audience: [
      'Home cooks setting up a starter kitchen',
      'Families looking for affordable home organizers and drinkware',
      'Shoppers preparing for school or office lunch needs'
    ],
    motivations: [
      'Subok at matibay para sa araw-araw na gamit sa bahay',
      'Sulit ang presyo para sa set o storage',
      'Malinis at madaling hugasan',
      'Space-saving sa maliit na bahay o condo'
    ],
    voice: {
      hook: [
        'Home essential na ’to, hindi mo aakalang may ganito',
        'Kung araw-araw kang nagluluto o naglalagay, tignan mo ’to'
      ],
      pitch: [
        'Tignan mo ’yung rim at handle, pantay ang dikit at buo',
        'Simple lang ang build pero maayos ang detalye'
      ],
      proof: [
        'Makikita mo sa gilid, pantay ang kapal at walang bungi',
        'Tignan mo ’yung takip at dikit, malinis at maayos'
      ],
      cta: [
        'Nasa yellow basket ang link, i-check out na bago maubos',
        'Nasa Shopee at TikTok Shop ang link, piliin lang ang size'
      ]
    },
    seo: {
      filipino: ['pang-bahay na matibay', 'storage sa maliit na condo', 'tumbler na matibay', 'container na airtight', 'gamit sa kusina'],
      tiktok: ['home essentials', 'kitchen finds', 'tumbler', 'organizer', 'home organization ph'],
      shopee: ['tumbler', 'food container', 'frying pan', 'storage rack', 'lunch bag'],
      hashtagSeeds: ['#HomeEssentialsPH', '#KitchenFinds', '#BudolFinds']
    }
  },
  {
    key: 'accessories',
    label: 'Accessories',
    keywords: [
      'watch', 'sunglasses', 'eyewear', 'glasses', 'jewelry', 'necklace', 'ring', 'bracelet',
      'earring', 'hair', 'clip', 'cap', 'hat', 'belt', 'socks', 'scarf', 'keychain', 'accessory'
    ],
    subcategories: [
      { name: 'Watches', keywords: ['watch', 'band', 'strap'] },
      { name: 'Eyewear', keywords: ['sunglasses', 'glasses', 'eyewear'] },
      { name: 'Jewelry', keywords: ['necklace', 'ring', 'bracelet', 'earring', 'jewelry'] },
      { name: 'Headwear & small accessories', keywords: ['cap', 'hat', 'belt', 'hair', 'clip', 'keychain'] }
    ],
    movement: {
      allowed: [
        'Hold the accessory flat on an open palm and rotate slowly to show both sides',
        'Slow push-in on clasps, hinges, settings and engraving',
        'One gentle presentation of the natural action: buckle, clasp or hinge only',
        'Slow tilt in light to show the surface finish'
      ],
      forbidden: [
        'NEVER bend, flex, twist or crush metal, glass or plastic parts',
        'NEVER force clasps, hinges or buckles past their natural range',
        'NEVER stretch bands, chains or straps',
        'NEVER claim materials (gold, sterling, genuine leather) that are not printed or stamped on the product',
        'NEVER demonstrate water resistance or impact resistance'
      ],
      handling: [
        'Hold at the edges only so the finish stays clean',
        'Keep chains and straps untangled and in the position shown in the reference image',
        'Two hands only for clasps and buckles'
      ]
    },
    demoFocus: [
      'clasp, hinge and setting detail',
      'surface finish and reflections',
      'engraving or logo placement',
      'band, strap or chain construction'
    ],
    features: ['clasp', 'hinge', 'engraving', 'band or chain', 'surface finish'],
    audience: [
      'Shoppers looking for affordable finishing touches for their outfit',
      'Gift buyers needing a presentable item under a tight budget',
      'Students building a porma collection'
    ],
    motivations: [
      'Pang-porma nang hindi malaki ang gastos',
      'Regalo-ready na packaging at hitsura',
      'Bagay sa office at casual outfit',
      'Matibay ang clasp at hindi mabilis magbago ng kulay'
    ],
    voice: {
      hook: [
        'Small detail pero malaki ang impact sa porma — tignan mo',
        'Pang-regalo na hindi mukhang murang regalo'
      ],
      pitch: [
        'Tignan mo ’yung clasp at finish, malinis at hindi mukhang mumurahin',
        'Simple lang pero bagay sa kahit anong outfit'
      ],
      proof: [
        'Makikita mo sa close-up, pantay ang engraving at swabe ang gilid',
        'Sa liwanag pa lang, kita mo ang quality ng finish'
      ],
      cta: [
        'Nasa yellow basket ang link, i-check out na bago maubos',
        'Nasa Shopee at TikTok Shop ang link, piliin lang ang variant'
      ]
    },
    seo: {
      filipino: ['accessory pang-porma', 'murang regalo', 'relo na sulit', 'sunglasses na mura', 'jewelry na hindi nagbabago ng kulay'],
      tiktok: ['accessories', 'watch', 'sunglasses', 'gift ideas', 'jewelry ph'],
      shopee: ['watch', 'sunglasses', 'necklace', 'bracelet', 'cap'],
      hashtagSeeds: ['#AccessoriesPH', '#PormaPH', '#GiftIdeasPH']
    }
  },
  {
    key: 'other',
    label: 'General Merchandise',
    keywords: [],
    subcategories: [],
    movement: GENERIC_MOVEMENT,
    demoFocus: [
      'overall form and proportions',
      'largest visible selling detail',
      'texture and finish',
      'seams, joints and construction',
      'logo or printed label'
    ],
    features: ['visible components', 'surface finish', 'seams and joints', 'printed markings'],
    audience: [
      'Budget-conscious Filipino shoppers scrolling TikTok and Shopee',
      'Buyers who saw the product in a viral post and want a cheaper source',
      'Resellers looking for clean listing content'
    ],
    motivations: [
      'Sulit ang presyo para sa araw-araw na gamit',
      'Mukhang mas mahal kaysa sa totoong presyo',
      'Madaling gamitin at dalhin',
      'Matibay at maayos ang pagkakagawa'
    ],
    voice: {
      hook: [
        'May ganito pala, hindi mo aakalain sa presyo — tignan mo',
        'Viral sa TikTok? Ito na ’yung link na hinahanap mo'
      ],
      pitch: [
        'Tignan mo ’yung detalye, malinis at maayos ang pagkakagawa',
        'Simple lang pero sulit sa presyo'
      ],
      proof: [
        'Makikita mo sa close-up, pantay ang gilid at buo ang porma',
        'Buhatin lang, alam mong hindi basta-basta made-deform'
      ],
      cta: [
        'Nasa yellow basket ang link, i-check out na bago maubos',
        'Nasa Shopee at TikTok Shop ang link, tingnan agad ang variants'
      ]
    },
    seo: {
      filipino: ['sulit na budol find', 'murang gamit', 'viral sa tiktok', 'matibay at mura', 'pang araw-araw na gamit'],
      tiktok: ['budol finds', 'tiktok shop find', 'viral product', 'affordable finds ph'],
      shopee: ['affordable finds', 'sale', 'value for money', 'everyday essentials'],
      hashtagSeeds: ['#BudolFinds', '#TikTokShopPH', '#SulitDeal']
    }
  }
];

/** Platform-level hashtags that are genuine, well-known PH affiliate campaign tags. */
export const PLATFORM_HASHTAGS = ['#TikTokShopPH', '#ShopeePH'];

export function getCategory(key) {
  return CATEGORIES.find((c) => c.key === key) || CATEGORIES[CATEGORIES.length - 1];
}

/**
 * Detect a category from any available text (file name, user hint, notes).
 * Returns { category, subcategory, matchedKeyword, ambiguous } — a detection
 * hint, never presented as an observed image fact.
 */
export function detectCategory(text = '') {
  const haystack = ` ${String(text).toLowerCase().replace(/[_\-./]+/g, ' ')} `;
  let best = null;

  for (const category of CATEGORIES) {
    for (const keyword of category.keywords) {
      const needle = ` ${keyword.toLowerCase()} `;
      if (haystack.includes(needle) || haystack.includes(` ${keyword.toLowerCase()}s `)) {
        const score = keyword.length;
        if (!best || score > best.score) best = { category, keyword, score };
      }
    }
  }

  if (!best) {
    return {
      category: getCategory('other'),
      subcategory: null,
      matchedKeyword: null,
      ambiguous: true
    };
  }

  let subcategory = null;
  for (const sub of best.category.subcategories) {
    if (sub.keywords.some((k) => haystack.includes(` ${k.toLowerCase()} `) || haystack.includes(k.toLowerCase()))) {
      subcategory = sub.name;
      break;
    }
  }

  return {
    category: best.category,
    subcategory,
    matchedKeyword: best.keyword,
    ambiguous: false
  };
}

export function movementPolicy(categoryKey) {
  const category = getCategory(categoryKey);
  return {
    categoryKey: category.key,
    categoryLabel: category.label,
    allowed: category.movement.allowed,
    forbidden: category.movement.forbidden,
    handling: category.movement.handling,
    demoFocus: category.demoFocus
  };
}
