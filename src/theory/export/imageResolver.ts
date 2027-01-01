export interface ResolvedExportImage {
  dataUrl: string;
  bytes: Uint8Array;
  width: number;
  height: number;
  mimeType: 'image/png' | 'image/jpeg';
  fileName: string;
}

const IMAGE_CACHE = new Map<string, ResolvedExportImage | null>();

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

async function measureImage(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') {
      resolve({ width: 800, height: 480 });
      return;
    }
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || 800,
        height: img.naturalHeight || 480,
      });
    };
    img.onerror = () => resolve({ width: 800, height: 480 });
    img.src = dataUrl;
  });
}

/**
 * Loads an image URL (e.g. original PDF diagram crop) and returns its bytes,
 * data URL, and natural dimensions so both HTML copy and DOCX export keep exact proportions.
 */
export async function resolveExportImage(imageUrl: string): Promise<ResolvedExportImage | null> {
  if (!imageUrl || typeof fetch === 'undefined') return null;
  if (IMAGE_CACHE.has(imageUrl)) {
    return IMAGE_CACHE.get(imageUrl) ?? null;
  }

  try {
    const res = await fetch(imageUrl);
    if (!res.ok) {
      IMAGE_CACHE.set(imageUrl, null);
      return null;
    }
    const buf = await res.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const isPng =
      imageUrl.toLowerCase().endsWith('.png') ||
      (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47);
    const mimeType: 'image/png' | 'image/jpeg' = isPng ? 'image/png' : 'image/jpeg';
    const dataUrl = `data:${mimeType};base64,${bytesToBase64(bytes)}`;
    const { width, height } = await measureImage(dataUrl);

    const resolved: ResolvedExportImage = {
      dataUrl,
      bytes,
      width,
      height,
      mimeType,
      fileName: imageUrl.split('/').pop() ?? 'diagram.jpg',
    };
    IMAGE_CACHE.set(imageUrl, resolved);
    return resolved;
  } catch {
    IMAGE_CACHE.set(imageUrl, null);
    return null;
  }
}

/**
 * Fits an image into a maximum bounding box (in px for DOCX) while preserving aspect ratio.
 */
export function fitImageDimensions(
  naturalW: number,
  naturalH: number,
  maxW: number,
  maxH: number
): { width: number; height: number } {
  const safeW = naturalW > 0 ? naturalW : 800;
  const safeH = naturalH > 0 ? naturalH : 480;
  const ratio = Math.min(maxW / safeW, maxH / safeH, 1);
  return {
    width: Math.max(80, Math.round(safeW * ratio)),
    height: Math.max(50, Math.round(safeH * ratio)),
  };
}
