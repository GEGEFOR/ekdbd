import { ContentBlock, SourceLabel, SourceTrace, VerificationStatus } from '../types';

export const SUBJECT_ID = 'subj-transport-networks';

export const PART1_SOURCE_ID = 'src-main-pdf-part-1';
export const PART1_FILE_NAME = 'Evernote__7_-part-1_f5c1930f.pdf';
export const PART1_ASSET_PATH = '/assets/aistudio/Evernote__7_-part-1_f5c1930f.pdf';

export const PART2_SOURCE_ID = 'src-main-pdf-part-2';
export const PART2_FILE_NAME = 'Evernote__7_-part-1__1__61df6a60.pdf';
export const PART2_ASSET_PATH = '/assets/aistudio/Evernote__7_-part-1__1__61df6a60.pdf';

interface TraceOptions {
  status?: VerificationStatus;
  sourceLabel?: SourceLabel;
  confidenceNote?: string;
  originalText?: string;
}

/**
 * Возвращает путь к очищенному скриншоту страницы из объединённого PDF.
 * Дубликаты стыка (Ч.2 стр. 1–3 = книга стр. 63–65) автоматически ссылаются на Ч.1 стр. 61–63.
 */
export function getPageImageUrl(partNumber?: number, pageNumber?: number): string | undefined {
  if (!partNumber || !pageNumber) return undefined;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (partNumber === 1) {
    if (pageNumber < 2 || pageNumber > 63) return undefined;
    return `/assets/pdf-pages/p1/page-${pad(pageNumber)}.jpg`;
  }
  if (partNumber === 2) {
    if (pageNumber >= 1 && pageNumber <= 3) {
      return `/assets/pdf-pages/p1/page-${pad(pageNumber + 60)}.jpg`;
    }
    if (pageNumber < 4 || pageNumber > 65) return undefined;
    return `/assets/pdf-pages/p2/page-${pad(pageNumber)}.jpg`;
  }
  return undefined;
}

export interface SubtopicPageRef {
  key: string;
  partNumber: number;
  pageNumber: number;
  bookPageNumber?: string;
  imageUrl: string;
}

export function getSubtopicPageImages(blocks: ContentBlock[]): SubtopicPageRef[] {
  const seen = new Set<string>();
  const result: SubtopicPageRef[] = [];

  for (const block of blocks) {
    const part = block.trace.partNumber;
    const page = block.trace.pageNumber;
    const url = block.trace.originalImageUrl ?? getPageImageUrl(part, page);
    if (!url || !part || !page) continue;
    if (seen.has(url)) continue;
    seen.add(url);
    result.push({
      key: `${part}-${page}`,
      partNumber: part,
      pageNumber: page,
      bookPageNumber: block.trace.bookPageNumber,
      imageUrl: url,
    });
  }

  return result;
}

export interface BookPageEntry {
  index: number; // 0-based sequential index
  bookPageNumber: number; // 4..127
  partNumber: 1 | 2;
  pdfPageNumber: number;
  imageUrl: string;
  chapterLabel: string;
}

function getChapterLabelForBookPage(bookPage: number): string {
  if (bookPage <= 5) return 'Введение';
  if (bookPage <= 19) return 'Глава 1 · Цифровые способы передачи';
  if (bookPage <= 44) return 'Глава 2 · PDH';
  if (bookPage <= 89) return 'Глава 3 · SDH';
  if (bookPage <= 125) return 'Глава 4 · WDM и OTN';
  return 'Литература и оглавление';
}

/**
 * Возвращает полный последовательный список всех страниц учебника (книга стр. 4–127)
 * без дубликатов стыка между Частью 1 и Частью 2.
 */
export function buildBookPages(): BookPageEntry[] {
  const pages: BookPageEntry[] = [];
  const pad = (n: number) => String(n).padStart(2, '0');

  // Часть 1: PDF стр. 2..63 -> книга стр. 4..65
  for (let pdfPage = 2; pdfPage <= 63; pdfPage++) {
    const bookPage = pdfPage + 2;
    pages.push({
      index: pages.length,
      bookPageNumber: bookPage,
      partNumber: 1,
      pdfPageNumber: pdfPage,
      imageUrl: `/assets/pdf-pages/p1/page-${pad(pdfPage)}.jpg`,
      chapterLabel: getChapterLabelForBookPage(bookPage),
    });
  }

  // Часть 2: пропускаем дубликаты стыка (PDF стр. 1..3 = книга 63..65), продолжаем PDF стр. 4..65 -> книга стр. 66..127
  for (let pdfPage = 4; pdfPage <= 65; pdfPage++) {
    const bookPage = pdfPage + 62;
    pages.push({
      index: pages.length,
      bookPageNumber: bookPage,
      partNumber: 2,
      pdfPageNumber: pdfPage,
      imageUrl: `/assets/pdf-pages/p2/page-${pad(pdfPage)}.jpg`,
      chapterLabel: getChapterLabelForBookPage(bookPage),
    });
  }

  return pages;
}

export const BOOK_CHAPTER_JUMPS = [
  { label: 'Введение (стр. 4)', bookPage: 4 },
  { label: 'Глава 1 · ИКМ (стр. 6)', bookPage: 6 },
  { label: 'Глава 2 · PDH (стр. 20)', bookPage: 20 },
  { label: 'Глава 3 · SDH (стр. 45)', bookPage: 45 },
  { label: 'Глава 4 · WDM и OTN (стр. 90)', bookPage: 90 },
  { label: 'Литература и оглавление (стр. 126)', bookPage: 126 },
];


export function traceP1(
  pdfPage: number,
  bookPage: string,
  opts: TraceOptions = {}
): SourceTrace {
  return {
    sourceId: PART1_SOURCE_ID,
    fileName: PART1_FILE_NAME,
    partNumber: 1,
    pageNumber: pdfPage,
    bookPageNumber: bookPage,
    sourceLabel: opts.sourceLabel ?? (opts.status === 'needs_review' ? 'needs_review' : 'main_pdf'),
    originalImageUrl: getPageImageUrl(1, pdfPage),
    status: opts.status ?? 'verified',
    confidenceNote: opts.confidenceNote,
    originalText: opts.originalText,
    revisions: [],
  };
}

export function traceP2(
  pdfPage: number,
  bookPage: string,
  opts: TraceOptions = {}
): SourceTrace {
  return {
    sourceId: PART2_SOURCE_ID,
    fileName: PART2_FILE_NAME,
    partNumber: 2,
    pageNumber: pdfPage,
    bookPageNumber: bookPage,
    sourceLabel: opts.sourceLabel ?? (opts.status === 'needs_review' ? 'needs_review' : 'main_pdf'),
    originalImageUrl: getPageImageUrl(2, pdfPage),
    status: opts.status ?? 'verified',
    confidenceNote: opts.confidenceNote,
    originalText: opts.originalText,
    revisions: [],
  };
}
