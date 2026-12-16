import {
  AccessoryType,
  DEFAULT_FEMALE_DNA,
  FemaleChibiDNA,
  HairStyle,
  SKIN_TONE_SWATCHES,
} from './chibiDna';

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
  );
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function sampleRegionAverage(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  x0Frac: number,
  x1Frac: number,
  y0Frac: number,
  y1Frac: number,
  preferVivid = false
): [number, number, number] {
  const x0 = Math.floor(width * x0Frac);
  const x1 = Math.floor(width * x1Frac);
  const y0 = Math.floor(height * y0Frac);
  const y1 = Math.floor(height * y1Frac);

  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let weightSum = 0;

  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const idx = (y * width + x) * 4;
      const a = data[idx + 3];
      if (a < 128) continue;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
      const w = preferVivid ? 0.4 + sat * 2.2 : 1.0;

      rSum += r * w;
      gSum += g * w;
      bSum += b * w;
      weightSum += w;
    }
  }

  if (weightSum <= 0) return [180, 120, 110];
  return [rSum / weightSum, gSum / weightSum, bSum / weightSum];
}

function closestSkinTone(rgb: [number, number, number]): string {
  let best = SKIN_TONE_SWATCHES[1];
  let bestDist = Infinity;
  for (const swatch of SKIN_TONE_SWATCHES) {
    const [sr, sg, sb] = hexToRgb(swatch);
    const d =
      (rgb[0] - sr) * (rgb[0] - sr) +
      (rgb[1] - sg) * (rgb[1] - sg) +
      (rgb[2] - sb) * (rgb[2] - sb);
    if (d < bestDist) {
      bestDist = d;
      best = swatch;
    }
  }
  return best;
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export async function analyzePhotoOffline(file: File): Promise<FemaleChibiDNA> {
  try {
    const img = await loadImageFromFile(file);
    const size = 120;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return { ...DEFAULT_FEMALE_DNA };

    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    const hairRgb = sampleRegionAverage(data, size, size, 0.25, 0.75, 0.05, 0.26);
    const skinRgb = sampleRegionAverage(data, size, size, 0.35, 0.65, 0.3, 0.55);
    const outfitRgb = sampleRegionAverage(
      data,
      size,
      size,
      0.22,
      0.78,
      0.66,
      0.95,
      true
    );

    const hairColor = rgbToHex(hairRgb[0], hairRgb[1], hairRgb[2]);
    const skinTone = closestSkinTone(skinRgb);
    const outfitColor = rgbToHex(outfitRgb[0], outfitRgb[1], outfitRgb[2]);

    return {
      hairStyle: 'long',
      hairColor,
      skinTone,
      outfitColor,
      accessory: 'santaHat',
      hasGlasses: false,
    };
  } catch {
    return { ...DEFAULT_FEMALE_DNA };
  }
}

async function fileToResizedJpegBase64(file: File): Promise<string> {
  const img = await loadImageFromFile(file);
  const maxDim = 384;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, w, h);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
  return dataUrl.split(',')[1] ?? '';
}

const VALID_HAIR: HairStyle[] = ['long', 'short', 'ponytail', 'twintails', 'bun'];
const VALID_ACC: AccessoryType[] = ['bow', 'santaHat', 'beret', 'earmuffs'];

function sanitizeDna(raw: Partial<FemaleChibiDNA>, fallback: FemaleChibiDNA): FemaleChibiDNA {
  const isHex = (v: unknown): v is string =>
    typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v.trim());

  return {
    hairStyle: VALID_HAIR.includes(raw.hairStyle as HairStyle)
      ? (raw.hairStyle as HairStyle)
      : fallback.hairStyle,
    hairColor: isHex(raw.hairColor) ? raw.hairColor.trim() : fallback.hairColor,
    skinTone: isHex(raw.skinTone) ? raw.skinTone.trim() : fallback.skinTone,
    outfitColor: isHex(raw.outfitColor) ? raw.outfitColor.trim() : fallback.outfitColor,
    accessory: VALID_ACC.includes(raw.accessory as AccessoryType)
      ? (raw.accessory as AccessoryType)
      : fallback.accessory,
    hasGlasses: typeof raw.hasGlasses === 'boolean' ? raw.hasGlasses : fallback.hasGlasses,
  };
}

export async function analyzePhotoWithOptionalGemini(
  file: File,
  manualApiKey?: string
): Promise<{ dna: FemaleChibiDNA; source: 'gemini' | 'offline' }> {
  const offlineDna = await analyzePhotoOffline(file);
  const apiKey = (
    manualApiKey?.trim() ||
    (import.meta.env.VITE_GEMINI_API_KEY as string | undefined) ||
    ''
  ).trim();

  if (!apiKey) {
    return { dna: offlineDna, source: 'offline' };
  }

  try {
    const base64Data = await fileToResizedJpegBase64(file);
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: 'Analyze the person in this photo and return ONLY valid JSON (no markdown) matching: {"hairStyle":"long|short|ponytail|twintails|bun","hairColor":"#rrggbb","skinTone":"#rrggbb","outfitColor":"#rrggbb","accessory":"bow|santaHat|beret|earmuffs","hasGlasses":boolean}.',
                },
                {
                  inline_data: {
                    mime_type: 'image/jpeg',
                    data: base64Data,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    if (!resp.ok) {
      return { dna: offlineDna, source: 'offline' };
    }

    const json = (await resp.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    const parsed = JSON.parse(rawText) as Partial<FemaleChibiDNA>;
    return {
      dna: sanitizeDna(parsed, offlineDna),
      source: 'gemini',
    };
  } catch {
    return { dna: offlineDna, source: 'offline' };
  }
}
