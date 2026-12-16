import type { ImagePickerAsset } from 'expo-image-picker';
import { Platform } from 'react-native';

const MAX_DIMENSION = 1200;
const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;
const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function parseDataUrl(dataUrl: string): { base64: string; mime: string } | null {
  const match = dataUrl.match(/^data:([^;]+);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  return { mime: match[1], base64: match[2] };
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode selected photo.'));
    img.src = src;
  });
}

async function compressOnWeb(uri: string): Promise<{ base64: string; mime: string } | null> {
  if (typeof document === 'undefined' || typeof window === 'undefined') return null;
  try {
    const img = await loadHtmlImage(uri);
    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (!width || !height) return null;

    const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const webp = parseDataUrl(canvas.toDataURL('image/webp', 0.82));
    if (webp && webp.mime === 'image/webp') return webp;

    const jpeg = parseDataUrl(canvas.toDataURL('image/jpeg', 0.84));
    if (jpeg && jpeg.mime === 'image/jpeg') return jpeg;
    return null;
  } catch {
    return null;
  }
}

async function readUriAsBase64(uri: string): Promise<{ base64: string; mime: string } | null> {
  if (typeof FileReader === 'undefined') return null;
  const response = await fetch(uri);
  const blob = await response.blob();
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read photo file.'));
    reader.readAsDataURL(blob);
  });
  return parseDataUrl(dataUrl);
}

/** Resize/compress selected photos on web and validate upload size before sending to the API. */
export async function prepareImageUpload(asset: ImagePickerAsset): Promise<{ base64: string; mime: string }> {
  let payload: { base64: string; mime: string } | null = null;

  if (Platform.OS === 'web' && asset.uri) {
    payload = (await compressOnWeb(asset.uri)) || (await readUriAsBase64(asset.uri));
  }

  if (!payload && asset.base64) {
    payload = {
      base64: asset.base64,
      mime: asset.mimeType && ALLOWED_MIMES.has(asset.mimeType) ? asset.mimeType : 'image/jpeg',
    };
  }

  if (!payload || !ALLOWED_MIMES.has(payload.mime)) {
    throw new Error('Choose JPEG, PNG, or WebP photos.');
  }
  if (payload.base64.length * 0.75 > MAX_UPLOAD_BYTES) {
    throw new Error('Each photo must be under 3 MB.');
  }
  return payload;
}
