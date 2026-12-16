export interface CompressedPhotoResult {
  dataUrl: string;
  approxKB: number;
  width: number;
  height: number;
  mimeType: string;
}

interface LoadedBitmapSource {
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}

async function loadImageSource(file: File): Promise<LoadedBitmapSource> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement below
    }
  }

  const objectUrl = URL.createObjectURL(file);
  return new Promise<LoadedBitmapSource>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Không thể đọc tệp ảnh này.'));
    };
    img.src = objectUrl;
  });
}

function estimateDataUrlKB(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx < 0) return 0;
  const base64Len = dataUrl.length - commaIdx - 1;
  return Math.max(1, Math.round((base64Len * 3) / 4 / 1024));
}

function encodeCanvasBest(
  canvas: HTMLCanvasElement,
  quality: number
): { dataUrl: string; mimeType: string } {
  const webpUrl = canvas.toDataURL('image/webp', quality);
  if (webpUrl.startsWith('data:image/webp')) {
    return { dataUrl: webpUrl, mimeType: 'image/webp' };
  }
  const jpegUrl = canvas.toDataURL('image/jpeg', quality);
  return { dataUrl: jpegUrl, mimeType: 'image/jpeg' };
}

/**
 * Resize and compress a local image file to a lightweight WebP/JPEG Data URL
 * optimized for embedding inside `#gift=...` share links and Three.js textures.
 */
export async function compressTreePhoto(
  file: File,
  options?: { maxSide?: number; quality?: number; maxKB?: number }
): Promise<CompressedPhotoResult> {
  const maxSide = options?.maxSide ?? 512;
  const initialQuality = options?.quality ?? 0.72;
  const maxKB = options?.maxKB ?? 36;

  const loaded = await loadImageSource(file);
  try {
    const srcW = Math.max(1, loaded.width);
    const srcH = Math.max(1, loaded.height);
    const scale = Math.min(1, maxSide / Math.max(srcW, srcH));
    const width = Math.max(1, Math.round(srcW * scale));
    const height = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Trình duyệt không hỗ trợ xử lý ảnh Canvas.');
    }

    // Fill white background so transparent PNGs degrade cleanly if JPEG fallback is used
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(loaded.source, 0, 0, width, height);

    const qualities = [initialQuality, 0.62, 0.52];
    let encoded = encodeCanvasBest(canvas, qualities[0]);
    let approxKB = estimateDataUrlKB(encoded.dataUrl);

    for (let i = 1; i < qualities.length && approxKB > maxKB; i++) {
      encoded = encodeCanvasBest(canvas, qualities[i]);
      approxKB = estimateDataUrlKB(encoded.dataUrl);
    }

    return {
      dataUrl: encoded.dataUrl,
      approxKB,
      width,
      height,
      mimeType: encoded.mimeType,
    };
  } finally {
    loaded.cleanup();
  }
}
