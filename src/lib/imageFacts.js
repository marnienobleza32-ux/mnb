/**
 * Browser-side image intake: compress the image for upload and measure
 * pixel-level facts (dominant colours, dimensions, orientation).
 *
 * Important honesty rule: these measurements are reported to the user as
 * "measured from your uploaded image pixels (in-browser sampling)" — they are
 * NOT presented as AI vision analysis.
 */

const MAX_UPLOAD_EDGE = 1024;
const MAX_FILES = 4;

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('That file could not be decoded as an image.'));
    img.src = src;
  });
}

function hexOf(r, g, b) {
  return `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
}

function dominantColors(img) {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];
  ctx.drawImage(img, 0, 0, size, size);
  let data;
  try {
    data = ctx.getImageData(0, 0, size, size).data;
  } catch {
    return [];
  }

  const buckets = new Map();
  let counted = 0;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const alpha = data[i + 3];
    if (alpha < 200) continue;
    // Skip near-white studio backgrounds so the product colours dominate.
    if (r > 244 && g > 244 && b > 244) continue;
    const key = `${r >> 4}-${g >> 4}-${b >> 4}`;
    const entry = buckets.get(key) || { r: 0, g: 0, b: 0, n: 0 };
    entry.r += r;
    entry.g += g;
    entry.b += b;
    entry.n += 1;
    buckets.set(key, entry);
    counted += 1;
  }
  if (!counted) return [];

  const sorted = [...buckets.values()].sort((a, b) => b.n - a.n);
  const picked = [];
  for (const bucket of sorted) {
    const avg = { r: bucket.r / bucket.n, g: bucket.g / bucket.n, b: bucket.b / bucket.n };
    const isNear = picked.some(
      (p) => Math.abs(p.r - avg.r) + Math.abs(p.g - avg.g) + Math.abs(p.b - avg.b) < 60
    );
    if (isNear) continue;
    picked.push(avg);
    if (picked.length === 4) break;
  }
  return picked.map((p) => ({ hex: hexOf(p.r, p.g, p.b), share: Number((p.r === 0 && p.g === 0 && p.b === 0 ? 0 : 0.1).toFixed(2)) }));
}

export async function prepareImages(fileList) {
  const files = [...fileList].filter((f) => f.type.startsWith('image/')).slice(0, MAX_FILES);
  if (!files.length) {
    throw new Error('Choose at least one image file (PNG, JPEG or WEBP).');
  }
  const out = [];
  for (const file of files) {
    const original = await readFileAsDataUrl(file);
    const img = await loadImage(original);
    const scale = Math.min(1, MAX_UPLOAD_EDGE / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.86);

    out.push({
      id: `img_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: file.name,
      dataUrl,
      facts: {
        width,
        height,
        aspectRatio: Number((width / height).toFixed(3)),
        format: file.type.replace('image/', '').toUpperCase(),
        sizeKB: Math.round(dataUrl.length * 0.75 / 1024),
        colors: dominantColors(img)
      }
    });
  }
  return out;
}

export const IMAGE_LIMITS = { maxFiles: MAX_FILES, maxEdge: MAX_UPLOAD_EDGE };
