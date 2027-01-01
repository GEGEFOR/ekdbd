import { useEffect, useState } from 'react';
import { RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { DiagramVersion } from '../types';
import { DiagramSvgCanvas } from './DiagramCard';

interface DiagramLightboxProps {
  title: string;
  figureNumber: string;
  version: DiagramVersion | null;
  onClose: () => void;
}

export function DiagramLightbox({ title, figureNumber, version, onClose }: DiagramLightboxProps) {
  const [zoom, setZoom] = useState(1);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [mode, setMode] = useState<'original' | 'vector'>(
    version?.originalImageUrl ? 'original' : 'vector'
  );

  useEffect(() => {
    setZoom(1);
    setSelectedNodeId(null);
    setMode(version?.originalImageUrl ? 'original' : 'vector');
  }, [version]);

  useEffect(() => {
    if (!version) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(2.4, +(z + 0.2).toFixed(1)));
      if (e.key === '-') setZoom((z) => Math.max(0.8, +(z - 0.2).toFixed(1)));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [version, onClose]);

  if (!version) return null;

  const hasOriginal = Boolean(version.originalImageUrl);
  const hasVector = version.nodes.length > 0;
  const selectedNode = version.nodes.find((n) => n.id === selectedNodeId) ?? null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181C1A]/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={`${figureNumber}. ${title}`}
      onClick={onClose}
    >
      <div
        className="animate-ryoku-enter flex max-h-[92vh] w-full max-w-6xl flex-col rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] px-5 py-3.5">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-[var(--color-ink)]">
              {figureNumber}. {title}
            </h3>
            <p className="text-xs text-[var(--color-ink-muted)]">{version.label}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {hasOriginal && hasVector && (
              <div className="inline-flex items-center gap-1 rounded-md bg-[var(--color-surface-muted)] p-1">
                <button
                  type="button"
                  onClick={() => setMode('original')}
                  className={`rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    mode === 'original'
                      ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                      : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  Скан PDF
                </button>
                <button
                  type="button"
                  onClick={() => setMode('vector')}
                  className={`rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    mode === 'vector'
                      ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                      : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  Вектор
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.2).toFixed(1)))}
              aria-label="Уменьшить масштаб"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--color-border)] text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="min-w-[3.2rem] text-center font-mono text-xs tabular-nums text-[var(--color-ink-secondary)]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.2).toFixed(1)))}
              aria-label="Увеличить масштаб"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--color-border)] text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Сбросить масштаб"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--color-border)] text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть просмотр схемы"
              className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--color-border)] text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-[var(--color-canvas)] p-5 sm:p-6">
          {mode === 'original' && version.originalImageUrl ? (
            <div className="flex justify-center">
              <img
                src={version.originalImageUrl}
                alt={`${figureNumber}. ${title}`}
                style={{ width: zoom === 1 ? undefined : `${Math.round(zoom * 600)}px`, maxWidth: zoom === 1 ? '100%' : 'none' }}
                className="h-auto max-h-[72vh] w-auto rounded border border-[var(--color-border)] bg-white p-2 object-contain shadow-sm transition-all duration-150"
              />
            </div>
          ) : (
            <DiagramSvgCanvas
              version={version}
              selectedNodeId={selectedNodeId}
              onSelectNode={setSelectedNodeId}
              zoom={zoom}
            />
          )}
        </div>

        <div className="border-t border-[var(--color-border)] px-5 py-3.5">
          {mode === 'vector' && selectedNode ? (
            <div className="text-sm text-[var(--color-ink)]">
              <span className="font-semibold text-[var(--color-ryoku)]">{selectedNode.label}:</span>{' '}
              <span className="text-[var(--color-ink-secondary)]">
                {selectedNode.detail ?? selectedNode.sublabel ?? 'Нажмите на другой элемент, чтобы посмотреть пояснение.'}
              </span>
            </div>
          ) : (
            <p className="text-xs text-[var(--color-ink-secondary)]">
              {version.caption}{' '}
              {hasOriginal && hasVector
                ? '· Переключайтесь между оригинальным сканом PDF и интерактивной схемой.'
                : ''}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
