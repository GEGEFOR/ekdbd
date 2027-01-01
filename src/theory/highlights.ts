export type HighlightColor = 'yellow' | 'green' | 'blue' | 'pink';

export interface PdfHighlight {
  id: string;
  imageUrl: string;
  /** Left edge in percentage (0..100) of the scan image width */
  x: number;
  /** Top edge in percentage (0..100) of the scan image height */
  y: number;
  /** Width in percentage (0..100) of the scan image width */
  width: number;
  /** Height in percentage (0..100) of the scan image height */
  height: number;
  color: HighlightColor;
  note?: string;
  createdAt: string;
}

export type PdfHighlightsMap = Record<string, PdfHighlight[]>;

export const HIGHLIGHT_STORAGE_KEY = 'ryoku.theory.pdf_highlights.v1';

export const HIGHLIGHT_COLORS: Array<{
  id: HighlightColor;
  label: string;
  swatchClass: string;
  fillClass: string;
  ringClass: string;
}> = [
  {
    id: 'yellow',
    label: 'Жёлтый',
    swatchClass: 'bg-amber-300',
    fillClass: 'bg-amber-300/45 border-amber-500/70',
    ringClass: 'ring-amber-500',
  },
  {
    id: 'green',
    label: 'Зелёный',
    swatchClass: 'bg-emerald-300',
    fillClass: 'bg-emerald-300/40 border-emerald-600/65',
    ringClass: 'ring-emerald-600',
  },
  {
    id: 'blue',
    label: 'Синий',
    swatchClass: 'bg-sky-300',
    fillClass: 'bg-sky-300/40 border-sky-600/65',
    ringClass: 'ring-sky-600',
  },
  {
    id: 'pink',
    label: 'Розовый',
    swatchClass: 'bg-rose-300',
    fillClass: 'bg-rose-300/40 border-rose-500/65',
    ringClass: 'ring-rose-500',
  },
];

export function getHighlightColorStyle(color: HighlightColor) {
  return HIGHLIGHT_COLORS.find((c) => c.id === color) ?? HIGHLIGHT_COLORS[0];
}

export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value * 100) / 100));
}

export function normalizeHighlightRect(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  minSizePercent = 1.2
): { x: number; y: number; width: number; height: number } | null {
  const x1 = clampPercent(startX);
  const y1 = clampPercent(startY);
  const x2 = clampPercent(endX);
  const y2 = clampPercent(endY);

  const x = Math.min(x1, x2);
  const y = Math.min(y1, y2);
  const width = Math.round(Math.abs(x2 - x1) * 100) / 100;
  const height = Math.round(Math.abs(y2 - y1) * 100) / 100;

  if (width < minSizePercent || height < minSizePercent) {
    return null;
  }

  return { x, y, width, height };
}

export function addHighlight(
  map: PdfHighlightsMap,
  highlight: PdfHighlight
): PdfHighlightsMap {
  const existing = map[highlight.imageUrl] ?? [];
  return {
    ...map,
    [highlight.imageUrl]: [...existing, highlight],
  };
}

export function updateHighlight(
  map: PdfHighlightsMap,
  imageUrl: string,
  highlightId: string,
  patch: Partial<Pick<PdfHighlight, 'color' | 'note'>>
): PdfHighlightsMap {
  const existing = map[imageUrl];
  if (!existing) return map;
  return {
    ...map,
    [imageUrl]: existing.map((h) => (h.id === highlightId ? { ...h, ...patch } : h)),
  };
}

export function removeHighlight(
  map: PdfHighlightsMap,
  imageUrl: string,
  highlightId: string
): PdfHighlightsMap {
  const existing = map[imageUrl];
  if (!existing) return map;
  const next = existing.filter((h) => h.id !== highlightId);
  if (next.length === 0) {
    const rest = { ...map };
    delete rest[imageUrl];
    return rest;
  }
  return {
    ...map,
    [imageUrl]: next,
  };
}

export function countHighlightsForUrls(map: PdfHighlightsMap, urls: string[]): number {
  let total = 0;
  for (const url of urls) {
    total += map[url]?.length ?? 0;
  }
  return total;
}

export function loadPdfHighlights(key: string = HIGHLIGHT_STORAGE_KEY): PdfHighlightsMap {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return {};
    }
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    return parsed as PdfHighlightsMap;
  } catch {
    return {};
  }
}

export function savePdfHighlights(
  map: PdfHighlightsMap,
  key: string = HIGHLIGHT_STORAGE_KEY
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(key, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors gracefully.
  }
}
