import { Eye, Layers, PlayCircle, SlidersHorizontal } from 'lucide-react';
import { VisualExplanationSpec } from '../../visual/types';

interface SubtopicVisualSummaryProps {
  subtopicNumber: string;
  specs: VisualExplanationSpec[];
  onOpenVisual: (blockId: string) => void;
}

export function SubtopicVisualSummary({
  subtopicNumber,
  specs,
  onOpenVisual,
}: SubtopicVisualSummaryProps) {
  if (specs.length === 0) return null;

  return (
    <section
      aria-label={`Наглядные пояснения по теме ${subtopicNumber}`}
      className="rounded-lg border border-[var(--color-ryoku-line)] bg-[var(--color-surface)] p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink)]">
            <Layers className="h-4 w-4 text-[var(--color-ryoku)]" />
            <span>Наглядные пояснения по теме {subtopicNumber}</span>
          </h3>
          <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
            Каждая схема, формула и таблица раздела разбирается отдельно — выберите нужный элемент.
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-[var(--color-ryoku)]">
          {specs.length} {specs.length === 1 ? 'разбор' : specs.length < 5 ? 'разбора' : 'разборов'}
        </span>
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {specs.map((spec) => {
          const hasDiagram = spec.nodes.length > 0;
          const hasLab = Boolean(spec.formulaLabId);
          return (
            <button
              key={spec.id}
              type="button"
              onClick={() => onOpenVisual(spec.blockId)}
              className="group flex flex-col items-start justify-between gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)]/70 p-3.5 text-left transition-colors hover:border-[var(--color-ryoku)] hover:bg-[var(--color-ryoku-soft)]/45 cursor-pointer"
            >
              <div className="flex w-full items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--color-ryoku)]">
                  {hasDiagram ? (
                    <PlayCircle className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{spec.figureLabel}</span>
                </div>
                <Eye className="h-3.5 w-3.5 shrink-0 text-[var(--color-ink-muted)] transition-colors group-hover:text-[var(--color-ryoku)]" />
              </div>

              <div>
                <div className="text-xs font-semibold leading-snug text-[var(--color-ink)] group-hover:text-[var(--color-ryoku)]">
                  {spec.title}
                </div>
                <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-[var(--color-ink-secondary)]">
                  {spec.shortSummary}
                </p>
              </div>

              <div className="text-[11px] text-[var(--color-ink-muted)]">
                {[
                  hasDiagram ? 'схема и анимация' : null,
                  hasLab ? 'график и формула' : null,
                  'оригинал PDF',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
