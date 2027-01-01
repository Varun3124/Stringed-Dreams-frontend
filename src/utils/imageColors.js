import { imageUrl } from '../api/axios';

const SAMPLE_SIZE = 96;
// Darker name -> the color it usually is when it's just the shaded side of a bead
const SHADE_OF = { Maroon: 'Red', Navy: 'Blue', Teal: 'Turquoise', Gray: 'White' };

// Every name is a CSS color, so it gets a swatch (see cssSwatch)
export const colorName = (r, g, b) => {
  const max = Math.max(r, g, b);
  const chroma = max - Math.min(r, g, b);
  const value = max / 255;
  const saturation = max ? chroma / max : 0;
  if (value < 0.2) return 'Black';
  if (saturation < 0.14 || chroma < 20) {
    if (value > 0.82) return 'White';
    return value < 0.3 ? 'Black' : 'Gray';
  }

  let hue;
  if (max === r) hue = ((g - b) / chroma) * 60;
  else if (max === g) hue = ((b - r) / chroma) * 60 + 120;
  else hue = ((r - g) / chroma) * 60 + 240;
  if (hue < 0) hue += 360;

  if (hue < 15 || hue >= 345) {
    if (saturation < 0.55 && value > 0.65) return 'Pink';
    return value < 0.55 ? 'Maroon' : 'Red';
  }
  if (hue < 70) {
    if (saturation < 0.4 && value > 0.65) return 'Beige';
    if (hue < 40) return value < 0.7 ? 'Brown' : 'Orange';
    if (value < 0.45) return hue < 50 ? 'Brown' : 'Olive';
    return hue < 52 || value < 0.8 ? 'Gold' : 'Yellow';
  }
  if (hue < 160) return 'Green';
  if (hue < 195) return value < 0.65 ? 'Teal' : 'Turquoise';
  if (hue < 255) return value < 0.45 ? 'Navy' : 'Blue';
  if (hue < 295) return 'Purple';
  return value < 0.5 ? 'Purple' : 'Pink';
};

// Color names in RGBA pixel data, most likely product color first. Colors common along the
// image's edges count as background and are ignored everywhere, including inside a bracelet's loop.
// shortcut: a product the same color as its backdrop is ignored too; needs real segmentation to fix.
export const rankColors = (data, width, height) => {
  const edgeBins = new Map();
  const pixels = [];
  let edgeCount = 0;
  for (let i = 0; i < width * height; i += 1) {
    const [r, g, b, a] = data.slice(i * 4, i * 4 + 4);
    if (a < 128) continue;
    pixels.push([r, g, b]);
    const x = i % width;
    const y = Math.floor(i / width);
    if (x < 3 || y < 3 || x >= width - 3 || y >= height - 3) {
      const key = `${r >> 5},${g >> 5},${b >> 5}`;
      const bin = edgeBins.get(key) || { n: 0, r: 0, g: 0, b: 0 };
      bin.n += 1; bin.r += r; bin.g += g; bin.b += b;
      edgeBins.set(key, bin);
      edgeCount += 1;
    }
  }

  const backgrounds = [...edgeBins.values()]
    .filter((bin) => bin.n >= edgeCount * 0.12)
    .map(({ n, r, g, b }) => [r / n, g / n, b / n]);
  const product = pixels.filter(([r, g, b]) => (
    !backgrounds.some((bg) => Math.hypot(r - bg[0], g - bg[1], b - bg[2]) < 45)
  ));
  // Almost nothing left means the product blends into the background, so count everything
  const counted = product.length >= pixels.length * 0.02 ? product : pixels;

  const scores = new Map();
  let total = 0;
  counted.forEach(([r, g, b]) => {
    const name = colorName(r, g, b);
    // Shadows and highlights are neutral, so those pixels count for less
    const weight = ['Black', 'White', 'Gray'].includes(name) ? 0.4 : 1;
    scores.set(name, (scores.get(name) || 0) + weight);
    total += weight;
  });
  // When enough of the lighter color is there, its shaded side counts towards it, ranking it first
  Object.entries(SHADE_OF).forEach(([shade, lit]) => {
    const shadeScore = scores.get(shade) || 0;
    const litScore = scores.get(lit) || 0;
    if (shadeScore && litScore >= shadeScore / 4) scores.set(lit, litScore + shadeScore);
  });
  return [...scores]
    .filter(([, score]) => score >= total * 0.03)
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);
};

// [] when there is no image or it can't be read (e.g. an external host without CORS)
export const readImageColors = async (src) => {
  if (!src) return [];
  try {
    const response = await fetch(imageUrl(src));
    if (!response.ok || response.headers.get('X-Image-Placeholder')) return [];
    const bitmap = await createImageBitmap(await response.blob());
    const scale = Math.min(1, SAMPLE_SIZE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    return rankColors(context.getImageData(0, 0, width, height).data, width, height);
  } catch {
    return [];
  }
};
