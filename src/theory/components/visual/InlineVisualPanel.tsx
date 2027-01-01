import { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Columns2,
  Image as ImageIcon,
  Maximize2,
  PlayCircle,
  SlidersHorizontal,
} from 'lucide-react';
import { VisualExplanationSpec } from '../../visual/types';
import { AnimatedDiagramPlayer } from './AnimatedDiagramPlayer';
import { InteractiveFormulaLab } from './InteractiveFormulaLab';
import { PanZoomScanViewer } from './PanZoomScanViewer';

export type InlineVisualMode = 'interactive' | 'compare' | 'original' | 'formula';

interface InlineVisualPanelProps {
  spec: VisualExplanationSpec;
  defaultMode?: InlineVisualMode;
  onExpandModal?: (blockId: string) => void;
  onInspectSource?: () => void;
  /** Render slightly tighter chrome (e.g., inside exam answer cards) */
  compact?: boolean;
  /** Optional override title */
  captionOverride?: string;
}

/**
 * Renders any VisualExplanationSpec immediately inline (no modal gate required):
 * interactive SVG reconstruction, side-by-side PDF comparison, original scan with hotspots,
 * and linked formula/graph lab when present.
 */
export function InlineVisualPanel({
  spec,
  defaultMode,
  onExpandModal,
  onInspectSource,
  compact = false,
  captionOverride,
}: InlineVisualPanelProps) {
  const hasInteractive = spec.nodes.length > 0;
  const hasFormula = Boolean(spec.formulaLabId);
  const hasOriginal = Boolean(spec.originalImageUrl);

  const initialMode: InlineVisualMode =
    defaultMode &&
    ((defaultMode === 'interactive' && hasInteractive) ||
      (defaultMode === 'compare' && hasInteractive && hasOriginal) ||
      (defaultMode === 'formula' && hasFormula) ||
      (defaultMode === 'original' && hasOriginal))
      ? defaultMode
      : hasInteractive
      ? 'interactive'
      : hasFormula
      ? 'formula'
      : 'original';

  const [mode, setMode] = useState<InlineVisualMode>(initialMode);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);

  const selectedNode = useMemo(
    () => spec.nodes.find((n) => n.id === selectedNodeId) ?? null,
    [spec.nodes, selectedNodeId]
  );

  const tabs: Array<{ id: InlineVisualMode; label: string; icon: typeof PlayCircle }> = [];
  if (hasInteractive) {
    tabs.push({ id: 'interactive', label: 'Схема', icon: PlayCircle });
    if (hasOriginal) {
      tabs.push({ id: 'compare', label: 'Сравнить', icon: Columns2 });
    }
  }
  if (hasOriginal) {
    tabs.push({ id: 'original', label: 'Оригинал PDF', icon: ImageIcon });
  }
  if (hasFormula) {
    tabs.push({ id: 'formula', label: 'Формула / график', icon: SlidersHorizontal });
  }

  return (
    <figure
      data-testid={`inline-visual-${spec.id}`}
      className={`rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] ${
        compact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] font-medium text-[var(--color-ryoku)]">
            <span>{spec.figureLabel}</span>
            <span aria-hidden="true" className="text-[var(--color-ink-muted)]">
              ·
            </span>
            <span className="font-normal text-[var(--color-ink-muted)]">
              {spec.sourceFile}, PDF стр. {spec.pdfPage}, книга стр. {spec.bookPage}
            </span>
          </div>
          <h4 className={`mt-0.5 font-semibold text-[var(--color-ink)] ${compact ? 'text-sm' : 'text-base'}`}>
            {spec.title}
          </h4>
          {spec.shortSummary && (
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
              {captionOverride ?? spec.shortSummary}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onExpandModal && (
            <button
              type="button"
              onClick={() => onExpandModal(spec.blockId)}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:border-[var(--color-ryoku)] hover:text-[var(--color-ryoku)] whitespace-nowrap cursor-pointer"
              title="Открыть на весь экран с проверкой понимания"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">На весь экран</span>
            </button>
          )}
          {onInspectSource && (
            <button
              type="button"
              onClick={onInspectSource}
              className="inline-flex min-h-[34px] items-center rounded-md px-2 py-1 text-xs font-medium text-[var(--color-ink-muted)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)] whitespace-nowrap cursor-pointer"
            >
              Источник
            </button>
          )}
        </div>
      </div>

      {/* Mode tabs */}
      {tabs.length > 1 && (
        <div
          role="tablist"
          aria-label={`Режимы отображения: ${spec.figureLabel}`}
          className="mt-3 flex flex-wrap items-center gap-1 rounded-md bg-[var(--color-surface-muted)] p-1 w-fit max-w-full"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[var(--color-surface)] text-[var(--color-ryoku)] shadow-xs'
                    : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Content — immediately visible inline */}
      <div className="mt-3">
        {mode === 'interactive' && hasInteractive && (
          <AnimatedDiagramPlayer
            spec={spec}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
            compact={compact}
          />
        )}

        {mode === 'compare' && hasInteractive && hasOriginal && (
          <div className="grid gap-3.5 lg:grid-cols-2 items-start">
            <div className="space-y-1.5">
              <div className="text-[11.5px] font-semibold text-[var(--color-ink-secondary)]">
                Оригинал из PDF
              </div>
              <PanZoomScanViewer
                imageUrl={spec.originalImageUrl}
                title={spec.title}
                sourceFile={spec.sourceFile}
                pdfPage={spec.pdfPage}
                bookPage={spec.bookPage}
                highlightRegion={selectedNode?.scanRegion ?? null}
                hotspots={spec.hotspots}
                selectedNodeId={selectedNodeId}
                onSelectNode={setSelectedNodeId}
                uncertaintyNote={spec.uncertaintyNote}
                compact
              />
            </div>
            <div className="space-y-1.5">
              <div className="text-[11.5px] font-semibold text-[var(--color-ryoku)]">
                Интерактивная реконструкция
              </div>
              <AnimatedDiagramPlayer
                spec={spec}
                selectedNodeId={selectedNodeId}
                onSelectNode={setSelectedNodeId}
                compact
              />
            </div>
          </div>
        )}

        {mode === 'original' && hasOriginal && (
          <PanZoomScanViewer
            imageUrl={spec.originalImageUrl}
            title={spec.title}
            sourceFile={spec.sourceFile}
            pdfPage={spec.pdfPage}
            bookPage={spec.bookPage}
            highlightRegion={selectedNode?.scanRegion ?? null}
            hotspots={spec.hotspots}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
            uncertaintyNote={spec.uncertaintyNote}
            compact={compact}
          />
        )}

        {mode === 'formula' && spec.formulaLabId && (
          <InteractiveFormulaLab labId={spec.formulaLabId} />
        )}
      </div>

      {/* Expandable 9-section deep guide directly inline */}
      {spec.deepGuide && (
        <div className="mt-3 rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)]/60 overflow-hidden">
          <button
            type="button"
            onClick={() => setGuideOpen((v) => !v)}
            aria-expanded={guideOpen}
            className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]/60 cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-[var(--color-ryoku)]" />
              <span>Подробный разбор схемы (9 разделов)</span>
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[var(--color-ink-muted)] transition-transform ${
                guideOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {guideOpen && (
            <div className="grid gap-3 border-t border-[var(--color-border)] px-3 py-3 text-xs leading-relaxed sm:grid-cols-2">
              <div>
                <h5 className="font-semibold text-[var(--color-ink)]">1. Что изображено</h5>
                <p className="mt-0.5 text-[var(--color-ink-secondary)]">{spec.deepGuide.whatIsShown}</p>
              </div>
              <div>
                <h5 className="font-semibold text-[var(--color-ink)]">2. Зачем это нужно</h5>
                <p className="mt-0.5 text-[var(--color-ink-secondary)]">{spec.deepGuide.whyNeeded}</p>
              </div>
              <div>
                <h5 className="font-semibold text-[var(--color-ink)]">3. Из чего состоит</h5>
                <ul className="mt-0.5 list-disc pl-4 space-y-0.5 text-[var(--color-ink-secondary)]">
                  {spec.deepGuide.componentsSummary.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h5 className="font-semibold text-[var(--color-ink)]">4. Как всё связано</h5>
                <p className="mt-0.5 text-[var(--color-ink-secondary)]">{spec.deepGuide.howConnected}</p>
              </div>
              <div>
                <h5 className="font-semibold text-[var(--color-ink)]">5. Как это работает</h5>
                <ul className="mt-0.5 space-y-0.5 text-[var(--color-ink-secondary)]">
                  {spec.deepGuide.howItWorks.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h5 className="font-semibold text-[var(--color-ink)]">6. Если изменить условия</h5>
                <ul className="mt-0.5 list-disc pl-4 space-y-0.5 text-[var(--color-ink-secondary)]">
                  {spec.deepGuide.whatIfChanged.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h5 className="font-semibold text-[var(--color-ink)]">7. Важные мелочи</h5>
                <ul className="mt-0.5 list-disc pl-4 space-y-0.5 text-[var(--color-ink-secondary)]">
                  {spec.deepGuide.detailsToNotice.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h5 className="font-semibold text-[var(--color-ink)]">8. Что запомнить</h5>
                <ul className="mt-0.5 list-disc pl-4 space-y-0.5 text-[var(--color-ink-secondary)]">
                  {spec.deepGuide.keyTakeaways.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-md border border-[var(--color-ryoku-line)] bg-[var(--color-ryoku-soft)]/50 p-2.5 sm:col-span-2">
                <h5 className="font-semibold text-[var(--color-ryoku)]">9. Как объяснить на экзамене</h5>
                <p className="mt-0.5 text-[var(--color-ink)]">{spec.deepGuide.examPitch}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {spec.simplificationNote && (
        <figcaption className="mt-2.5 text-[11px] leading-relaxed text-[var(--color-ink-muted)]">
          {spec.simplificationNote}
        </figcaption>
      )}
    </figure>
  );
}
