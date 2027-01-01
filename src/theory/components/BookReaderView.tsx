import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Columns2,
  Eye,
  EyeOff,
  FileText,
  Highlighter,
  Maximize2,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { TheoryKnowledgeBase } from '../types';
import { BOOK_CHAPTER_JUMPS, BookPageEntry, buildBookPages } from '../data/helpers';
import {
  addHighlight,
  getHighlightColorStyle,
  HIGHLIGHT_COLORS,
  HighlightColor,
  normalizeHighlightRect,
  PdfHighlight,
  PdfHighlightsMap,
  removeHighlight,
  updateHighlight,
} from '../highlights';

const BOOK_PAGE_STORAGE_KEY = 'ryoku.book_reader.page.v1';

interface BookReaderViewProps {
  kb: TheoryKnowledgeBase;
  highlightsMap: PdfHighlightsMap;
  onChangeHighlights: (next: PdfHighlightsMap) => void;
  onOpenZoom: (title: string, imageUrl: string, bookPageNumber?: string) => void;
  onOpenSubtopic: (topicId: string, subtopicId: string) => void;
  onExitBookMode: () => void;
}

function loadSavedBookPage(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(BOOK_PAGE_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

export function BookReaderView({
  kb,
  highlightsMap,
  onChangeHighlights,
  onOpenZoom,
  onOpenSubtopic,
  onExitBookMode,
}: BookReaderViewProps) {
  const allPages = useMemo<BookPageEntry[]>(() => buildBookPages(), []);
  const [pageIndex, setPageIndex] = useState<number>(() =>
    Math.min(loadSavedBookPage(), Math.max(0, buildBookPages().length - 1))
  );
  const [spreadMode, setSpreadMode] = useState(false);
  const [tool, setTool] = useState<'view' | 'mark'>('view');
  const [color, setColor] = useState<HighlightColor>('yellow');
  const [showMarks, setShowMarks] = useState(true);
  const [selectedMark, setSelectedMark] = useState<{ imageUrl: string; id: string } | null>(null);
  const [pageInput, setPageInput] = useState<string>(
    String(allPages[Math.min(loadSavedBookPage(), Math.max(0, allPages.length - 1))]?.bookPageNumber ?? 4)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOK_PAGE_STORAGE_KEY, String(pageIndex));
    } catch {
      // Ignore quota errors
    }
    const current = allPages[pageIndex];
    if (current) setPageInput(String(current.bookPageNumber));
    setSelectedMark(null);
  }, [pageIndex, allPages]);

  const step = spreadMode ? 2 : 1;

  const goPrev = () => {
    setPageIndex((i) => Math.max(0, i - step));
  };

  const goNext = () => {
    setPageIndex((i) => Math.min(allPages.length - 1, i + step));
  };

  const jumpToBookPage = (bookPage: number) => {
    const found = allPages.findIndex((p) => p.bookPageNumber === bookPage);
    if (found >= 0) {
      setPageIndex(found);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
      if (inInput) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const visiblePages = useMemo(() => {
    if (!spreadMode) return [allPages[pageIndex]].filter(Boolean);
    return [allPages[pageIndex], allPages[pageIndex + 1]].filter(Boolean);
  }, [allPages, pageIndex, spreadMode]);

  const currentPage = allPages[pageIndex];

  // Match the subtopic in kb that covers the current book page number
  const matchedSubtopic = useMemo(() => {
    if (!currentPage) return null;
    const bp = currentPage.bookPageNumber;
    for (const topic of kb.topics) {
      for (const sub of topic.subtopics) {
        const hasPage = sub.blocks.some((b) => {
          const ref = b.trace.bookPageNumber;
          if (!ref) return false;
          const nums = ref.match(/\d+/g)?.map(Number) ?? [];
          if (nums.length === 1) return nums[0] === bp;
          if (nums.length >= 2) {
            return bp >= Math.min(...nums) && bp <= Math.max(...nums);
          }
          return false;
        });
        if (hasPage) {
          return {
            topicId: topic.id,
            subtopicId: sub.id,
            number: sub.number,
            label: `${sub.number} ${sub.title}`,
          };
        }
      }
    }
    return null;
  }, [currentPage, kb.topics]);

  const selectedMarkObj: PdfHighlight | null = useMemo(() => {
    if (!selectedMark) return null;
    return (highlightsMap[selectedMark.imageUrl] ?? []).find((h) => h.id === selectedMark.id) ?? null;
  }, [selectedMark, highlightsMap]);

  const handlePageInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(pageInput);
    if (!Number.isFinite(num)) return;
    const clamped = Math.max(4, Math.min(127, Math.round(num)));
    jumpToBookPage(clamped);
  };

  return (
    <div className="animate-ryoku-enter mx-auto max-w-[1200px] space-y-5">
      {/* Панель управления книгой */}
      <header className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen className="h-5 w-5 shrink-0 text-[var(--color-ryoku)]" />
            <div className="min-w-0">
              <h1 className="font-serif text-lg font-semibold leading-tight text-[var(--color-ink)] sm:text-xl">
                Чтение учебника (PDF-сканы)
              </h1>
              <p className="truncate text-xs text-[var(--color-ink-muted)]">
                {currentPage?.chapterLabel} · стр.{' '}
                <span className="font-mono tabular-nums text-[var(--color-ink)]">
                  {visiblePages.length === 2
                    ? `${visiblePages[0].bookPageNumber}–${visiblePages[1].bookPageNumber}`
                    : currentPage?.bookPageNumber}
                </span>{' '}
                из 127
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {matchedSubtopic && (
              <button
                type="button"
                onClick={() => onOpenSubtopic(matchedSubtopic.topicId, matchedSubtopic.subtopicId)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)] px-3 text-xs font-medium text-[var(--color-ryoku)] hover:border-[var(--color-ryoku)] whitespace-nowrap cursor-pointer"
                title={`Открыть конспект: ${matchedSubtopic.label}`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Конспект: п. {matchedSubtopic.number}</span>
                <span className="sm:hidden">Конспект</span>
              </button>
            )}
            <button
              type="button"
              onClick={onExitBookMode}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 text-xs font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>К теории</span>
            </button>
          </div>
        </div>

        {/* Инструменты листания, главы и маркера */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--color-border)] pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={currentPage ? BOOK_CHAPTER_JUMPS.reduce((acc, j) => (currentPage.bookPageNumber >= j.bookPage ? j.bookPage : acc), 4) : 4}
              onChange={(e) => jumpToBookPage(Number(e.target.value))}
              aria-label="Перейти к главе"
              className="min-h-[38px] rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 text-xs text-[var(--color-ink)]"
            >
              {BOOK_CHAPTER_JUMPS.map((jump) => (
                <option key={jump.bookPage} value={jump.bookPage}>
                  {jump.label}
                </option>
              ))}
            </select>

            <form onSubmit={handlePageInputSubmit} className="flex items-center gap-1.5 text-xs text-[var(--color-ink-muted)]">
              <span>Стр.</span>
              <input
                type="number"
                min={4}
                max={127}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                aria-label="Номер страницы книги"
                className="h-[38px] w-16 rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-2 text-center font-mono text-xs tabular-nums text-[var(--color-ink)]"
              />
              <button
                type="submit"
                className="h-[38px] rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-ryoku)] cursor-pointer"
              >
                Перейти
              </button>
            </form>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 1 стр. / Разворот (только на широких экранах) */}
            <div
              className="hidden items-center gap-0.5 rounded-md bg-[var(--color-surface-muted)] p-0.5 lg:inline-flex"
              role="tablist"
              aria-label="Макет книги"
            >
              <button
                type="button"
                role="tab"
                aria-selected={!spreadMode}
                onClick={() => setSpreadMode(false)}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  !spreadMode
                    ? 'bg-[var(--color-surface)] text-[var(--color-ryoku)] shadow-xs'
                    : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                <Square className="h-3.5 w-3.5" />
                <span>1 стр.</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={spreadMode}
                onClick={() => setSpreadMode(true)}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  spreadMode
                    ? 'bg-[var(--color-surface)] text-[var(--color-ryoku)] shadow-xs'
                    : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                <Columns2 className="h-3.5 w-3.5" />
                <span>Разворот</span>
              </button>
            </div>

            {/* Переключатель маркера (синхронный с Подробно и Фото PDF) */}
            <div
              className="inline-flex items-center gap-0.5 rounded-md bg-[var(--color-surface-muted)] p-0.5"
              role="tablist"
              aria-label="Инструмент выделения в книге"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tool === 'view'}
                onClick={() => setTool('view')}
                className={`rounded px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  tool === 'view'
                    ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                    : 'text-[var(--color-ink-secondary)]'
                }`}
              >
                Листать
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tool === 'mark'}
                onClick={() => setTool('mark')}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  tool === 'mark'
                    ? 'bg-[var(--color-surface)] text-[var(--color-ryoku)] shadow-xs'
                    : 'text-[var(--color-ink-secondary)]'
                }`}
              >
                <Highlighter className="h-3.5 w-3.5" />
                <span>Маркер</span>
              </button>
            </div>

            {tool === 'mark' && (
              <div className="inline-flex items-center gap-1" role="group" aria-label="Цвет маркера">
                {HIGHLIGHT_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-label={`Цвет: ${c.label}`}
                    aria-pressed={color === c.id}
                    onClick={() => setColor(c.id)}
                    className={`h-6 w-6 rounded-full border transition-transform cursor-pointer ${c.swatchClass} ${
                      color === c.id ? `scale-110 border-[var(--color-ink)] ring-2 ${c.ringClass}/40` : 'border-[var(--color-border-strong)]'
                    }`}
                  />
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowMarks((v) => !v)}
              className="inline-flex h-[34px] items-center gap-1 rounded-md border border-[var(--color-border)] px-2.5 text-xs text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] cursor-pointer"
              title={showMarks ? 'Скрыть выделения' : 'Показать выделения'}
            >
              {showMarks ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Поле чтения страниц */}
      <div
        className={`grid gap-4 ${
          spreadMode && visiblePages.length === 2 ? 'lg:grid-cols-2' : 'mx-auto max-w-[720px]'
        }`}
      >
        {visiblePages.map((page) => (
          <BookPageCanvas
            key={page.imageUrl}
            page={page}
            tool={tool}
            color={color}
            showMarks={showMarks}
            marks={highlightsMap[page.imageUrl] ?? []}
            selectedMarkId={
              selectedMark?.imageUrl === page.imageUrl ? selectedMark.id : null
            }
            onSelectMark={(id) =>
              setSelectedMark(id ? { imageUrl: page.imageUrl, id } : null)
            }
            onAddMark={(rect) => {
              const created: PdfHighlight = {
                id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                imageUrl: page.imageUrl,
                color,
                createdAt: new Date().toISOString(),
                ...rect,
              };
              onChangeHighlights(addHighlight(highlightsMap, created));
              setSelectedMark({ imageUrl: page.imageUrl, id: created.id });
            }}
            onOpenZoom={() =>
              onOpenZoom(
                `Учебник — страница ${page.bookPageNumber}`,
                page.imageUrl,
                String(page.bookPageNumber)
              )
            }
          />
        ))}
      </div>

      {/* Редактор выбранного выделения */}
      {selectedMarkObj && selectedMark && (
        <div className="mx-auto max-w-[720px] rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--color-ink)]">
              Выделение на странице (синхронизировано с «Подробно» и «Фото PDF»)
            </span>
            <button
              type="button"
              onClick={() => setSelectedMark(null)}
              aria-label="Закрыть панель выделения"
              className="rounded p-1 text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <textarea
            rows={2}
            value={selectedMarkObj.note ?? ''}
            onChange={(e) =>
              onChangeHighlights(
                updateHighlight(highlightsMap, selectedMark.imageUrl, selectedMark.id, {
                  note: e.target.value,
                })
              )
            }
            placeholder="Добавьте короткую заметку к выделенному фрагменту…"
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 py-2 text-xs text-[var(--color-ink)]"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {HIGHLIGHT_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() =>
                    onChangeHighlights(
                      updateHighlight(highlightsMap, selectedMark.imageUrl, selectedMark.id, {
                        color: c.id,
                      })
                    )
                  }
                  className={`h-6 w-6 rounded-full border cursor-pointer ${c.swatchClass} ${
                    selectedMarkObj.color === c.id ? 'border-[var(--color-ink)] scale-110' : 'border-[var(--color-border-strong)]'
                  }`}
                  aria-label={`Сменить цвет на ${c.label}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                onChangeHighlights(
                  removeHighlight(highlightsMap, selectedMark.imageUrl, selectedMark.id)
                );
                setSelectedMark(null);
              }}
              className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-[#8F2D1E] hover:bg-[#FDF4F2] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Удалить</span>
            </button>
          </div>
        </div>
      )}

      {/* Нижняя навигация со слайдером */}
      <footer className="mx-auto max-w-[900px] rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            disabled={pageIndex === 0}
            onClick={goPrev}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-4 text-sm font-medium text-[var(--color-ink)] hover:border-[var(--color-ryoku)] disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Предыдущая</span>
          </button>

          <div className="flex flex-1 flex-col items-center gap-1 px-2">
            <input
              type="range"
              min={0}
              max={allPages.length - 1}
              value={pageIndex}
              onChange={(e) => setPageIndex(Number(e.target.value))}
              aria-label="Бегунок страниц учебника"
              className="w-full accent-[var(--color-ryoku)]"
            />
            <span className="font-mono text-[11px] text-[var(--color-ink-muted)] tabular-nums">
              Книга стр. {currentPage?.bookPageNumber} / 127 · клавиши ← →
            </span>
          </div>

          <button
            type="button"
            disabled={pageIndex >= allPages.length - 1}
            onClick={goNext}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md bg-[var(--color-ryoku)] px-4 text-sm font-medium text-white hover:bg-[var(--color-ryoku-hover)] disabled:opacity-40 cursor-pointer"
          >
            <span>Следующая</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </footer>
    </div>
  );
}

interface BookPageCanvasProps {
  page: BookPageEntry;
  tool: 'view' | 'mark';
  color: HighlightColor;
  showMarks: boolean;
  marks: PdfHighlight[];
  selectedMarkId: string | null;
  onSelectMark: (id: string | null) => void;
  onAddMark: (rect: { x: number; y: number; width: number; height: number }) => void;
  onOpenZoom: () => void;
}

function BookPageCanvas({
  page,
  tool,
  color,
  showMarks,
  marks,
  selectedMarkId,
  onSelectMark,
  onAddMark,
  onOpenZoom,
}: BookPageCanvasProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{
    startX: number;
    startY: number;
    currX: number;
    currY: number;
  } | null>(null);

  const getRel = (clientX: number, clientY: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * 100,
      y: ((clientY - rect.top) / rect.height) * 100,
    };
  };

  const previewRect = drag
    ? {
        x: Math.min(drag.startX, drag.currX),
        y: Math.min(drag.startY, drag.currY),
        width: Math.abs(drag.currX - drag.startX),
        height: Math.abs(drag.currY - drag.startY),
      }
    : null;

  return (
    <figure className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-sm">
      <figcaption className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] bg-[var(--color-canvas)] px-3.5 py-2 text-xs text-[var(--color-ink-muted)]">
        <span className="font-mono tabular-nums">
          Стр. {page.bookPageNumber} · Ч.{page.partNumber} (PDF {page.pdfPageNumber})
        </span>
        <button
          type="button"
          onClick={onOpenZoom}
          className="inline-flex items-center gap-1 font-medium text-[var(--color-ryoku)] hover:underline cursor-pointer"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>Увеличить</span>
        </button>
      </figcaption>

      <div
        ref={frameRef}
        className={`relative select-none ${tool === 'mark' ? 'cursor-crosshair touch-none' : ''}`}
        onPointerDown={(e) => {
          if (tool !== 'mark') return;
          if ((e.target as HTMLElement).dataset.highlightId) return;
          const pt = getRel(e.clientX, e.clientY);
          if (!pt) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setDrag({ startX: pt.x, startY: pt.y, currX: pt.x, currY: pt.y });
          onSelectMark(null);
        }}
        onPointerMove={(e) => {
          if (!drag) return;
          const pt = getRel(e.clientX, e.clientY);
          if (!pt) return;
          setDrag((prev) => (prev ? { ...prev, currX: pt.x, currY: pt.y } : null));
        }}
        onPointerUp={() => {
          if (!drag) return;
          const normalized = normalizeHighlightRect(
            drag.startX,
            drag.startY,
            drag.currX,
            drag.currY
          );
          setDrag(null);
          if (normalized) onAddMark(normalized);
        }}
      >
        <img
          src={page.imageUrl}
          alt={`Страница учебника ${page.bookPageNumber}`}
          draggable={false}
          className="block w-full h-auto"
        />

        {showMarks &&
          marks.map((mark) => {
            const isSelected = selectedMarkId === mark.id;
            const style = getHighlightColorStyle(mark.color);
            return (
              <button
                key={mark.id}
                type="button"
                data-highlight-id={mark.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectMark(mark.id);
                }}
                aria-label={`Выделение: ${mark.note || style.label}`}
                style={{
                  left: `${mark.x}%`,
                  top: `${mark.y}%`,
                  width: `${mark.width}%`,
                  height: `${mark.height}%`,
                }}
                className={`absolute mix-blend-multiply rounded-[2px] border transition-shadow cursor-pointer ${style.fillClass} ${
                  isSelected ? 'ring-2 ring-[var(--color-ink)]' : 'hover:ring-1 hover:ring-[var(--color-ink)]/50'
                }`}
              />
            );
          })}

        {previewRect && (
          <div
            style={{
              left: `${previewRect.x}%`,
              top: `${previewRect.y}%`,
              width: `${previewRect.width}%`,
              height: `${previewRect.height}%`,
            }}
            className={`pointer-events-none absolute mix-blend-multiply rounded-[2px] border ${getHighlightColorStyle(color).fillClass}`}
          />
        )}
      </div>
    </figure>
  );
}
