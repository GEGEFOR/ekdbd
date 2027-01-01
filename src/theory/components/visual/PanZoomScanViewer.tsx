import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Move, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { VisualHotspot, VisualRegionBox } from '../../visual/types';

interface PanZoomScanViewerProps {
  imageUrl: string;
  title: string;
  sourceFile: string;
  pdfPage: number;
  bookPage: string;
  highlightRegion?: VisualRegionBox | null;
  hotspots?: VisualHotspot[];
  selectedNodeId?: string | null;
  onSelectNode?: (nodeId: string | null) => void;
  uncertaintyNote?: string;
  compact?: boolean;
}

export function PanZoomScanViewer({
  imageUrl,
  title,
  sourceFile,
  pdfPage,
  bookPage,
  highlightRegion,
  hotspots,
  selectedNodeId,
  onSelectNode,
  uncertaintyNote,
  compact = false,
}: PanZoomScanViewerProps) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [showHotspots, setShowHotspots] = useState(true);
  const dragOriginRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, [imageUrl]);

  const clampScale = (next: number) => Math.max(0.75, Math.min(4, +next.toFixed(2)));

  const handleZoomIn = () => setScale((s) => clampScale(s + 0.35));
  const handleZoomOut = () => {
    setScale((s) => {
      const next = clampScale(s - 0.35);
      if (next <= 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  };
  const handleReset = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.2 : -0.2;
    setScale((s) => {
      const next = clampScale(s + delta);
      if (next <= 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (scale <= 1) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragOriginRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragOriginRef.current) return;
    const dx = e.clientX - dragOriginRef.current.x;
    const dy = e.clientY - dragOriginRef.current.y;
    setOffset({ x: dragOriginRef.current.ox + dx, y: dragOriginRef.current.oy + dy });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragOriginRef.current = null;
  };

  const hasHotspots = Boolean(hotspots && hotspots.length > 0);
  const activeRegion =
    highlightRegion ??
    (selectedNodeId && hotspots
      ? hotspots.find((h) => h.nodeId === selectedNodeId) ?? null
      : null);

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 py-2">
        <div className="flex items-center gap-2 text-xs text-[var(--color-ink-secondary)] min-w-0">
          <Move className="h-3.5 w-3.5 shrink-0 text-[var(--color-ink-muted)]" />
          <span className="truncate">
            {hasHotspots && !compact
              ? 'Нажимайте на номера прямо на скане для синхронного разбора.'
              : 'Масштаб: колёсико или кнопки; при >100% перетаскивайте.'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {hasHotspots && (
            <button
              type="button"
              onClick={() => setShowHotspots((v) => !v)}
              aria-pressed={showHotspots}
              className={`inline-flex h-9 sm:h-8 items-center gap-1 rounded-md border px-2 text-xs font-medium whitespace-nowrap cursor-pointer ${
                showHotspots
                  ? 'border-[var(--color-ryoku)] bg-[var(--color-ryoku-soft)] text-[var(--color-ryoku)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)]'
              }`}
            >
              {showHotspots ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>Метки</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Уменьшить скан"
            className="inline-flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)] cursor-pointer"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="min-w-[46px] text-center font-mono text-xs tabular-nums text-[var(--color-ink)]">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Увеличить скан"
            className="inline-flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)] cursor-pointer"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Сбросить масштаб"
            className="inline-flex h-9 sm:h-8 items-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 text-xs font-medium text-[var(--color-ink-secondary)] hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)] whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className={compact ? 'hidden' : 'inline'}>Сброс</span>
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative flex items-center justify-center overflow-hidden rounded-lg border border-[var(--color-border)] bg-[#ECEAE2] p-2.5 select-none ${
          compact ? 'min-h-[240px] max-h-[46vh]' : 'min-h-[280px] max-h-[60vh]'
        } ${scale > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'}`}
      >
        <div
          className="relative inline-block transition-transform duration-100 ease-out"
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
            transformOrigin: 'center center',
          }}
        >
          <img
            src={imageUrl}
            alt={`Оригинал: ${title}`}
            draggable={false}
            referrerPolicy="no-referrer"
            className={`block w-auto max-w-full rounded bg-white object-contain shadow-sm ${
              compact ? 'max-h-[42vh]' : 'max-h-[54vh]'
            }`}
          />

          {/* Interactive synced hotspots on the unedited PDF scan */}
          {showHotspots &&
            hotspots
              ?.slice()
              .sort((a, b) => b.width * b.height - a.width * a.height)
              .map((hs, idx) => {
                const isSelected = selectedNodeId === hs.nodeId;
                return (
                  <button
                    key={`${hs.nodeId}-${hs.number}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectNode?.(isSelected ? null : hs.nodeId);
                    }}
                    title={`${hs.number}. ${hs.label}`}
                    aria-label={`Область ${hs.number}: ${hs.label}`}
                    style={{
                      left: `${hs.x}%`,
                      top: `${hs.y}%`,
                      width: `${hs.width}%`,
                      height: `${hs.height}%`,
                      zIndex: isSelected ? 30 : 10 + idx,
                    }}
                    className={`absolute rounded border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-2 border-[var(--color-ryoku)] bg-[var(--color-ryoku)]/20 shadow-sm'
                        : 'border-[var(--color-ryoku)]/55 bg-[var(--color-ryoku)]/5 hover:border-[var(--color-ryoku)] hover:bg-[var(--color-ryoku)]/14'
                    }`}
                  >
                    <span
                      className={`absolute -top-2.5 -left-2.5 inline-flex h-5 w-5 items-center justify-center rounded-full font-mono text-[10px] font-bold shadow-sm ${
                        isSelected
                          ? 'bg-[var(--color-ryoku)] text-white ring-2 ring-white'
                          : 'bg-white text-[var(--color-ryoku)] border border-[var(--color-ryoku)]'
                      }`}
                    >
                      {hs.number}
                    </span>
                  </button>
                );
              })}

          {/* Highlight box if no clickable hotspot matched */}
          {!showHotspots && activeRegion && (
            <div
              className="pointer-events-none absolute rounded border-2 border-[var(--color-ryoku)] bg-[var(--color-ryoku)]/15"
              style={{
                left: `${activeRegion.x}%`,
                top: `${activeRegion.y}%`,
                width: `${activeRegion.width}%`,
                height: `${activeRegion.height}%`,
              }}
            >
              {activeRegion.label && (
                <span className="absolute -top-5 left-0 whitespace-nowrap rounded bg-[var(--color-ryoku)] px-1.5 py-0.5 text-[10px] font-medium text-white">
                  {activeRegion.label}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[var(--color-ink-muted)]">
        <span className="truncate">
          <span className="font-mono text-[var(--color-ink-secondary)]">{sourceFile}</span>
          {' · '}стр. PDF {pdfPage}
          {' · '}стр. книги {bookPage}
        </span>
        <span className="text-[var(--color-ryoku)]">Оригинал сохранён без изменений</span>
      </div>

      {uncertaintyNote && (
        <p className="rounded-md border border-[var(--color-review-line)] bg-[var(--color-review-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--color-review)]">
          Примечание к оригиналу: {uncertaintyNote}
        </p>
      )}
    </div>
  );
}
