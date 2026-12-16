import LZString from 'lz-string';
import { FemaleChibiDNA } from './chibiDna';

export interface GiftPayload {
  p: string; // player name
  g: 'male' | 'female'; // player gender
  r: string; // partner name
  m: string; // custom secret letter in chest
  q?: string[]; // optional custom 14 questions
  d?: FemaleChibiDNA; // compact female Chibi DNA (no raw base64 photos)
  ad?: string; // anniversary date YYYY-MM-DD
  cp?: string[]; // 4 custom love coupons
  ph?: string[]; // 3-5 photo URLs for tree Polaroid ornaments
}

export function isValidTreePhotoSource(url: string): boolean {
  const trimmed = url.trim();
  return (
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith('/') ||
    /^data:image\/(webp|jpeg|jpg|png|gif|avif);base64,[a-z0-9+/=\s]+$/i.test(
      trimmed
    )
  );
}

export function encodeGiftLink(payload: GiftPayload): string {
  const cleanPhotos = payload.ph
    ?.map((u) => u.trim())
    .filter(isValidTreePhotoSource)
    .slice(0, 5);

  const cleanCoupons = payload.cp
    ?.map((c) => c.trim())
    .filter(Boolean)
    .slice(0, 4);

  const cleanPayload: GiftPayload = {
    p: payload.p.trim() || 'Anh',
    g: payload.g === 'female' ? 'female' : 'male',
    r: payload.r.trim() || 'Em',
    m: payload.m,
    ...(payload.q && payload.q.length > 0 ? { q: payload.q } : {}),
    ...(payload.d ? { d: payload.d } : {}),
    ...(payload.ad?.trim() ? { ad: payload.ad.trim() } : {}),
    ...(cleanCoupons && cleanCoupons.length > 0 ? { cp: cleanCoupons } : {}),
    ...(cleanPhotos && cleanPhotos.length > 0 ? { ph: cleanPhotos } : {}),
  };
  const json = JSON.stringify(cleanPayload);
  const compressed = LZString.compressToEncodedURIComponent(json);
  const baseUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '';
  return `${baseUrl}#gift=${compressed}`;
}

export function decodeGiftFromHash(hash?: string): GiftPayload | null {
  try {
    const rawHash =
      hash ?? (typeof window !== 'undefined' ? window.location.hash : '');
    if (!rawHash || !rawHash.includes('gift=')) return null;

    const match = rawHash.match(/gift=([^&]+)/);
    if (!match || !match[1]) return null;

    const decompressed = LZString.decompressFromEncodedURIComponent(match[1]);
    if (!decompressed) return null;

    const parsed = JSON.parse(decompressed) as Partial<GiftPayload>;
    if (!parsed || typeof parsed !== 'object') return null;

    return {
      p: typeof parsed.p === 'string' && parsed.p.trim() ? parsed.p.trim() : 'Anh',
      g: parsed.g === 'female' ? 'female' : 'male',
      r: typeof parsed.r === 'string' && parsed.r.trim() ? parsed.r.trim() : 'Em',
      m: typeof parsed.m === 'string' ? parsed.m : '',
      q: Array.isArray(parsed.q)
        ? parsed.q.filter((item): item is string => typeof item === 'string')
        : undefined,
      d: parsed.d && typeof parsed.d === 'object' ? parsed.d : undefined,
      ad: typeof parsed.ad === 'string' ? parsed.ad : undefined,
      cp: Array.isArray(parsed.cp)
        ? parsed.cp.filter((item): item is string => typeof item === 'string')
        : undefined,
      ph: Array.isArray(parsed.ph)
        ? parsed.ph
            .filter(
              (item): item is string =>
                typeof item === 'string' && isValidTreePhotoSource(item)
            )
            .slice(0, 5)
        : undefined,
    };
  } catch {
    return null;
  }
}
