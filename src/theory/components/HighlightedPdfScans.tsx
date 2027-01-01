import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Highlighter,
  Maximize2,
  MousePointer2,
  Trash2,
  X,
} from 'lucide-react';
import { SubtopicPageRef } from '../data/helpers';
import {
  addHighlight,
  countHighlightsForUrls,
  getHighlightColorStyle,
  HIGHLIGHT_COLORS,
  HighlightColor,
  normalizeHighlightRect,
  PdfHighlight,
  PdfHighlightsMap,
  removeHighlight,
  updateHighlight,
} from '../highlights';

interface HighlightedPdfScansProps {
  subtopicLabel: string;
  scans: SubtopicPageRef[];
  highlightsMap: PdfHighlightsMap;
  onChangeHighlights: (next: PdfHighlightsMap) => void;
  onOpenZoom: (title: string, imageUrl: string, bookPageNumber?: string) => void;
  /** In Detailed mode we default to showing one readable page with tabs; in Photo PDF mode we show all pages. */
  defaultShowAll?: boolean;
  heading?: string;
  description?: string;
}

interface DragState {
  imageUrl: string;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

export function HighlightedPdfScans({
  subtopicLabel,
  scans,
  highlightsMap,
  onChangeHighlights,
  onOpenZoom,
  defaultShowAll = false,
  heading = 'Страницы вашего PDF (с выделением)',
  description = 'Включите «Маркер», чтобы выделить нужный абзац, формулу или схему прямо поверх скана — выделения сохраняются локально.',
}: HighlightedPdfScansProps) {
  const [selectedUrl, setSelectedUrl] = useState<string>(scans[0]?.imageUrl ?? '');
  const [showAll, setShowAll] = useState<boolean>(defaultShowAll);
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [tool, setTool] = useState<'view' | 'highlight'>('view');
  const [activeColor, setActiveColor] = useState<HighlightColor>('yellow');
  const [showMarks, setShowMarks] = useState<boolean>(true);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [selectedMark, setSelectedMark] = useState<{ imageUrl: string; id: string } | null>(null);
  const [noteDraft, setNoteDraft] = useState<string>('');
  const pageRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const scansKey = useMemo(() => scans.map((s) => s.key).join('|'), [scans]);

  useEffect(() => {
    setSelectedUrl(scans[0]?.imageUrl ?? '');
    setSelectedMark(null);
    setDrag(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scansKey]);

  useEffect(() => {
    setShowAll(defaultShowAll);
  }, [defaultShowAll]);

  const totalHighlights = useMemo(
    () => countHighlightsForUrls(highlightsMap, scans.map((s) => s.imageUrl)),
    [highlightsMap, scans]
  );

  const visibleScans = useMemo(() => {
    if (showAll) return scans;
    const match = scans.find((s) => s.imageUrl === selectedUrl);
    return match ? [match] : scans.slice(0, 1);
  }, [scans, showAll, selectedUrl]);

  const activeHighlight: PdfHighlight | null = useMemo(() => {
    if (!selectedMark) return null;
    const list = highlightsMap[selectedMark.imageUrl] ?? [];
    return list.find((h) => h.id === selectedMark.id) ?? null;
  }, [selectedMark, highlightsMap]);

  if (scans.length === 0) {
    return (
      <p className="text-sm text-[var(--color-ink-muted)]">
        Для этого раздела изображения страниц не прикреплены.
      </p>
    );
  }

  const getRelativePercent = (
    imageUrl: string,
    clientX: number,
    clientY: number
  ): { x: number; y: number } | null => {
    const el = pageRefs.current[imageUrl];
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * 100,
      y: ((clientY - rect.top) / rect.height) * 100,
    };
  };

  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    imageUrl: string
  ) => {
    if (tool !== 'highlight' || e.button !== 0) return;
    const point = getRelativePercent(imageUrl, e.clientX, e.clientY);
    if (!point) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setSelectedMark(null);
    setDrag({
      imageUrl,
      startX: point.x,
      startY: point.y,
      currentX: point.x,
      currentY: point.y,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag) return;
    const point = getRelativePercent(drag.imageUrl, e.clientX, e.clientY);
    if (!point) return;
    setDrag((prev) =>
      prev ? { ...prev, currentX: point.x, currentY: point.y } : null
    );
  };

  const handlePointerUp = () => {
    if (!drag) return;
    const rect = normalizeHighlightRect(
      drag.startX,
      drag.startY,
      drag.currentX,
      drag.currentY
    );
    const targetUrl = drag.imageUrl;
    setDrag(null);
    if (!rect) return;

    const newItem: PdfHighlight = {
      id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      imageUrl: targetUrl,
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
      color: activeColor,
      createdAt: new Date().toISOString(),
    };
    onChangeHighlights(addHighlight(highlightsMap, newItem));
    setShowMarks(true);
    setSelectedMark({ imageUrl: targetUrl, id: newItem.id });
    setNoteDraft('');
  };

  const handleSelectMark = (imageUrl: string, mark: PdfHighlight) => {
    setSelectedMark({ imageUrl, id: mark.id });
    setNoteDraft(mark.note ?? '');
  };

  const handleSaveNote = () => {
    if (!selectedMark) return;
    onChangeHighlights(
      updateHighlight(highlightsMap, selectedMark.imageUrl, selectedMark.id, {
        note: noteDraft.trim() || undefined,
      })
    );
    setSelectedMark(null);
  };

  const handleDeleteMark = (imageUrl: string, id: string) => {
    onChangeHighlights(removeHighlight(highlightsMap, imageUrl, id));
    if (selectedMark?.id === id) {
      setSelectedMark(null);
    }
  };

  const handleChangeMarkColor = (color: HighlightColor) => {
    if (!selectedMark) return;
    onChangeHighlights(
      updateHighlight(highlightsMap, selectedMark.imageUrl, selectedMark.id, {
        color,
      })
    );
  };

  return (
    <section className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-[var(--color-ink)]">
            {heading}
            <span className="ml-2 font-mono text-xs font-normal text-[var(--color-ink-muted)]">
              {scans.length} стр.{totalHighlights > 0 ? ` · ${totalHighlights} выд.` : ''}
            </span>
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
            {description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="inline-flex items-center gap-1 rounded-md border border-[var(--color-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] cursor-pointer shrink-0"
        >
          {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          <span>{collapsed ? 'Показать' : 'Свернуть'}</span>
        </button>
      </div>

      {!collapsed && (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 py-2">
            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex items-center gap-1 rounded-md bg-[var(--color-surface-muted)] p-0.5"
                role="tablist"
                aria-label="Режим работы со сканом"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tool === 'view'}
                  onClick={() => setTool('view')}
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    tool === 'view'
                      ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                      : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  <MousePointer2 className="h-3.5 w-3.5" />
                  <span>Просмотр</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tool === 'highlight'}
                  onClick={() => {
                    setTool('highlight');
                    setShowMarks(true);
                  }}
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    tool === 'highlight'
                      ? 'bg-[var(--color-surface)] text-[var(--color-ryoku)] shadow-xs'
                      : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  <Highlighter className="h-3.5 w-3.5" />
                  <span>Маркер</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5" role="group" aria-label="Цвет маркера">
                {HIGHLIGHT_COLORS.map((c) => {
                  const isActive = activeColor === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setActiveColor(c.id);
                        setTool('highlight');
                        setShowMarks(true);
                      }}
                      title={`Цвет маркера: ${c.label}`}
                      aria-label={`Цвет маркера: ${c.label}`}
                      aria-pressed={isActive}
                      className={`h-5 w-5 rounded-full border border-black/15 transition-transform cursor-pointer ${c.swatchClass} ${
                        isActive ? `scale-110 ring-2 ring-offset-1 ${c.ringClass}` : 'opacity-75 hover:opacity-100'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowMarks((v) => !v)}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] cursor-pointer"
              >
                {showMarks ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                <span>{showMarks ? 'Видны' : 'Скрыты'}</span>
              </button>

              {scans.length > 1 && (
                <button
                  type="button"
                  onClick={() => setShowAll((v) => !v)}
                  className="inline-flex items-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-medium text-[var(--color-ryoku)] hover:bg-[var(--color-ryoku-soft)]/50 cursor-pointer"
                >
                  {showAll ? 'По одной' : `Все (${scans.length})`}
                </button>
              )}
            </div>
          </div>

          {!showAll && scans.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Страницы учебника">
              {scans.map((scan) => {
                const count = highlightsMap[scan.imageUrl]?.length ?? 0;
                const isSelected = scan.imageUrl === (visibleScans[0]?.imageUrl ?? '');
                return (
                  <button
                    key={scan.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setSelectedUrl(scan.imageUrl);
                      setSelectedMark(null);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)]'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    <span>Стр. {scan.bookPageNumber ?? scan.pageNumber}</span>
                    {count > 0 && (
                      <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-300/70 px-1 font-mono text-[10px] font-semibold text-stone-900">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <div className="space-y-5">
            {visibleScans.map((scan) => {
              const pageMarks = highlightsMap[scan.imageUrl] ?? [];
              const activeDragRect =
                drag && drag.imageUrl === scan.imageUrl
                  ? normalizeHighlightRect(
                      drag.startX,
                      drag.startY,
                      drag.currentX,
                      drag.currentY,
                      0.2
                    )
                  : null;
              const activeStyle = getHighlightColorStyle(activeColor);

              return (
                <figure
                  key={scan.key}
                  className="rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)]/60 p-3 sm:p-4"
                >
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)]">
                    <span className="font-medium text-[var(--color-ink)]">
                      Книга стр. {scan.bookPageNumber ?? scan.pageNumber} · Часть {scan.partNumber} (PDF стр. {scan.pageNumber})
                    </span>
                    <div className="flex items-center gap-2">
                      {tool === 'highlight' && (
                        <span className="text-[11px] font-medium text-[var(--color-ryoku)]">
                          Потяните мышью, чтобы выделить область
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onOpenZoom(
                            subtopicLabel,
                            scan.imageUrl,
                            scan.bookPageNumber
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] cursor-pointer"
                      >
                        <Maximize2 className="h-3 w-3" />
                        <span>Увеличить</span>
                      </button>
                    </div>
                  </div>

                  <div
                    ref={(node) => {
                      pageRefs.current[scan.imageUrl] = node;
                    }}
                    onPointerDown={(e) => handlePointerDown(e, scan.imageUrl)}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className={`relative mx-auto w-full max-w-[660px] select-none overflow-hidden rounded border border-[var(--color-border)] bg-white shadow-xs ${
                      tool === 'highlight' ? 'cursor-crosshair touch-none' : 'cursor-default'
                    }`}
                  >
                    <img
                      src={scan.imageUrl}
                      alt={`Скан страницы книги ${scan.bookPageNumber ?? scan.pageNumber}`}
                      loading="lazy"
                      draggable={false}
                      className="block h-auto w-full pointer-events-none"
                    />

                    {showMarks &&
                      pageMarks.map((mark, idx) => {
                        const style = getHighlightColorStyle(mark.color);
                        const isPicked =
                          selectedMark !== null &&
                          selectedMark.imageUrl === scan.imageUrl &&
                          selectedMark.id === mark.id;
                        return (
                          <button
                            key={mark.id}
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectMark(scan.imageUrl, mark);
                            }}
                            title={mark.note ? `Выделение ${idx + 1}: ${mark.note}` : `Выделение ${idx + 1} (нажмите, чтобы добавить заметку или удалить)`}
                            style={{
                              left: `${mark.x}%`,
                              top: `${mark.y}%`,
                              width: `${mark.width}%`,
                              height: `${mark.height}%`,
                            }}
                            className={`absolute rounded-[3px] border mix-blend-multiply transition-shadow cursor-pointer ${style.fillClass} ${
                              isPicked ? 'ring-2 ring-[var(--color-ryoku)] shadow-sm' : 'hover:ring-1 hover:ring-black/30'
                            }`}
                          />
                        );
                      })}

                    {activeDragRect && (
                      <div
                        style={{
                          left: `${activeDragRect.x}%`,
                          top: `${activeDragRect.y}%`,
                          width: `${activeDragRect.width}%`,
                          height: `${activeDragRect.height}%`,
                        }}
                        className={`pointer-events-none absolute rounded-[3px] border border-dashed mix-blend-multiply ${activeStyle.fillClass}`}
                      />
                    )}
                  </div>

                  {activeHighlight && selectedMark?.imageUrl === scan.imageUrl && (
                    <div className="mx-auto mt-3 max-w-[660px] rounded-md border border-[var(--color-ryoku-line)] bg-[var(--color-surface)] p-3 shadow-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--color-ink)]">
                          Правка выделения
                        </span>
                        <div className="flex items-center gap-1.5">
                          {HIGHLIGHT_COLORS.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => handleChangeMarkColor(c.id)}
                              aria-label={`Сменить цвет на ${c.label}`}
                              className={`h-4 w-4 rounded-full border border-black/15 cursor-pointer ${c.swatchClass} ${
                                activeHighlight.color === c.id ? `ring-2 ring-offset-1 ${c.ringClass}` : 'opacity-70'
                              }`}
                            />
                          ))}
                          <button
                            type="button"
                            onClick={() => handleDeleteMark(scan.imageUrl, activeHighlight.id)}
                            className="ml-2 inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700 hover:bg-red-100 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Удалить</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedMark(null)}
                            aria-label="Закрыть панель выделения"
                            className="inline-flex h-6 w-6 items-center justify-center rounded text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveNote();
                          }}
                          placeholder="Короткая заметка к выделению (например: «на экзамен», «важная формула»)"
                          className="flex-1 rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 py-1.5 text-xs text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-ryoku)] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleSaveNote}
                          className="rounded-md bg-[var(--color-ryoku)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--color-ryoku-hover)] cursor-pointer shrink-0"
                        >
                          Сохранить
                        </button>
                      </div>
                    </div>
                  )}

                  {pageMarks.length > 0 && (
                    <div className="mx-auto mt-3 max-w-[660px] space-y-1.5">
                      {pageMarks.map((mark, idx) => {
                        const style = getHighlightColorStyle(mark.color);
                        return (
                          <div
                            key={mark.id}
                            className="flex items-center justify-between gap-2 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs"
                          >
                            <button
                              type="button"
                              onClick={() => handleSelectMark(scan.imageUrl, mark)}
                              className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
                            >
                              <span className={`h-2.5 w-2.5 shrink-0 rounded-full border border-black/15 ${style.swatchClass}`} />
                              <span className="truncate text-[var(--color-ink)]">
                                {mark.note ? mark.note : `Выделенный фрагмент #${idx + 1}`}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteMark(scan.imageUrl, mark.id)}
                              aria-label="Удалить выделение"
                              className="text-[var(--color-ink-muted)] hover:text-red-600 cursor-pointer shrink-0"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </figure>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
