const ACCEPTED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const MAX_RAW_FILE_BYTES = 10 * 1024 * 1024; // 10 MB upload guard
const TARGET_SQUARE_PX = 512;
const MAX_DATA_URL_CHARS = 180_000; // Keeps snapshot well below 1 MB ceiling

function loadImageElement(objectUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode the selected image file.'));
    img.src = objectUrl;
  });
}

/**
 * Validates, center-crops to a 1:1 square, and compresses an uploaded photo
 * into a crisp print-ready JPEG data URL suitable for A4 preview, PDF, and DOCX.
 */
export async function processResumePhoto(file: File): Promise<string> {
  if (!file) {
    throw new Error('No image file selected.');
  }

  if (!ACCEPTED_IMAGE_MIME_TYPES.has(file.type.toLowerCase())) {
    throw new Error('Please upload a JPG, PNG, or WebP image.');
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('Image exceeds the 10 MB upload limit.');
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImageElement(objectUrl);
    const naturalWidth = img.naturalWidth || img.width;
    const naturalHeight = img.naturalHeight || img.height;

    if (!naturalWidth || !naturalHeight) {
      throw new Error('Selected image has invalid dimensions.');
    }

    const cropSize = Math.min(naturalWidth, naturalHeight);
    const sx = Math.floor((naturalWidth - cropSize) / 2);
    const sy = Math.floor((naturalHeight - cropSize) / 2);

    const outputSize = Math.min(TARGET_SQUARE_PX, Math.max(192, cropSize));
    const canvas = document.createElement('canvas');
    canvas.width = outputSize;
    canvas.height = outputSize;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas is unavailable for image processing.');
    }

    // White backdrop ensures transparent PNGs render cleanly as formal 2x2 ID photos.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, outputSize, outputSize);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, outputSize, outputSize);

    const qualitySteps = [0.88, 0.78, 0.68, 0.58];
    for (const quality of qualitySteps) {
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      if (dataUrl.length <= MAX_DATA_URL_CHARS) {
        return dataUrl;
      }
    }

    // Final fallback at reduced resolution for unusually complex images
    const compactSize = 360;
    canvas.width = compactSize;
    canvas.height = compactSize;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, compactSize, compactSize);
    ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, compactSize, compactSize);

    const compactDataUrl = canvas.toDataURL('image/jpeg', 0.72);
    if (compactDataUrl.length > MAX_DATA_URL_CHARS) {
      throw new Error('Processed photo is too large. Please choose a simpler or smaller image.');
    }

    return compactDataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

const SAFE_IMAGE_DATA_URL_RE = /^data:image\/(jpeg|jpg|png);base64,([A-Za-z0-9+/=]+)$/i;
const MAX_SAFE_PHOTO_CHARS = 250_000;

/**
 * Validates and sanitizes an embedded photo URL so untrusted imports or storage
 * entries can only supply bounded inline base64 JPEG/PNG images (never remote URLs or SVG scripts).
 */
export function sanitizePhotoDataUrl(raw?: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_SAFE_PHOTO_CHARS) return undefined;
  return SAFE_IMAGE_DATA_URL_RE.test(trimmed) ? trimmed : undefined;
}

/**
 * Decodes a base64 image data URL into raw bytes + DOCX-supported format.
 * Works identically in browser runtimes and Node.js test scripts.
 */
export function dataUrlToImageBytes(
  dataUrl?: string
): { bytes: Uint8Array; type: 'jpg' | 'png' } | null {
  const safeUrl = sanitizePhotoDataUrl(dataUrl);
  if (!safeUrl) return null;

  const match = safeUrl.match(SAFE_IMAGE_DATA_URL_RE);
  if (!match) return null;

  const mimeSubtype = match[1].toLowerCase();
  const base64 = match[2];

  try {
    let bytes: Uint8Array;
    if (typeof atob === 'function') {
      const binary = atob(base64);
      bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
    } else if (typeof Buffer !== 'undefined') {
      bytes = new Uint8Array(Buffer.from(base64, 'base64'));
    } else {
      return null;
    }

    return {
      bytes,
      type: mimeSubtype === 'png' ? 'png' : 'jpg',
    };
  } catch {
    return null;
  }
}
